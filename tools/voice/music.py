"""Turn a Lyria 2 take into the dance loop: exactly 100 bpm, 8 bars (19.2 s), seamless seam, -20 LUFS.

Run: uv run --with numpy tools/voice/music.py <take.wav> [<take2.wav> ...]
Picks the take whose tempo is steadiest, stretches it to 100 bpm, starts on a strong downbeat and
cross-fades the music that follows bar 8 into bar 1, so the loop point is inaudible.
Writes assets/content/audio/music/dance.m4a (stereo 44.1 kHz AAC 128 kbps).
"""
from __future__ import annotations

import json
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "assets" / "content" / "audio" / "music" / "dance.m4a"
SR = 44100
BPM = 100.0
BEAT = 60.0 / BPM
LOOP = 8 * 4 * BEAT  # 19.2 s
XFADE = 0.25
HOP = 256


def load(path: Path, atempo: float | None = None) -> np.ndarray:
    af = ["-af", f"atempo={atempo:.6f}"] if atempo else []
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), *af, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()


def onset_env(x: np.ndarray) -> np.ndarray:
    mono = x.mean(axis=1)
    n = (len(mono) - 1024) // HOP
    frames = np.stack([mono[i * HOP: i * HOP + 1024] * np.hanning(1024) for i in range(n)])
    mag = np.abs(np.fft.rfft(frames, axis=1))
    flux = np.maximum(np.diff(np.log1p(mag * 10), axis=0), 0).sum(axis=1)
    flux = flux - np.convolve(flux, np.ones(16) / 16, mode="same")
    return np.maximum(flux, 0)


def tempo(env: np.ndarray) -> tuple[float, float]:
    """(bpm, strength) from the autocorrelation of the onset envelope, 70-140 bpm."""
    fps = SR / HOP
    e = env - env.mean()
    ac = np.correlate(e, e, mode="full")[len(e) - 1:]
    ac /= ac[0] + 1e-9
    lags = np.arange(len(ac))
    best, strength = 0.0, -1.0
    for lag in range(int(fps * 60 / 140), int(fps * 60 / 70)):
        # include the 2x lag (one bar of half notes) so the beat, not the eighth, wins
        score = ac[lag] + 0.5 * ac[min(2 * lag, len(ac) - 1)]
        if score > strength:
            best, strength = lag, score
    # parabolic refinement
    l = best
    if 1 <= l < len(ac) - 1:
        a, b, c = ac[l - 1], ac[l], ac[l + 1]
        l = l + 0.5 * (a - c) / (a - 2 * b + c + 1e-12)
    return 60 * fps / l, strength


def usable_end(x: np.ndarray) -> float:
    """End of the steady part of the take: Lyria takes can thin out or stop in their last seconds."""
    win = SR // 4
    mono = x.mean(axis=1)
    rms = np.array([np.sqrt((mono[i:i + win] ** 2).mean()) + 1e-9 for i in range(0, len(mono) - win, win)])
    db = 20 * np.log10(rms)
    ok = np.flatnonzero(db > np.median(db) - 8)
    return (ok[-1] + 1) * win / SR - 0.5


def candidates(env: np.ndarray, length: float) -> list[float]:
    """Loop start times on the bar grid, best first (strong beats, strong downbeats)."""
    fps = SR / HOP
    latest = length - LOOP - XFADE - 0.05
    scored = []
    for t0 in np.arange(0.4, max(0.41, latest), 0.01):
        beats = t0 + np.arange(32) * BEAT
        idx = (beats * fps).astype(int)
        idx = idx[idx < len(env)]
        scored.append((env[idx].sum() + env[idx[::4]].sum(), t0 - 0.02))  # a hair before the transient
    return [t for _, t in sorted(scored, reverse=True)]


def loudnorm(src: Path, dst: Path) -> None:
    base = "loudnorm=I=-20:TP=-1.5:LRA=11"
    err = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(src), "-af", f"{base}:print_format=json",
                          "-f", "null", "-"], capture_output=True, text=True).stderr
    m = json.loads(err[err.rfind("{"): err.rfind("}") + 1])
    af = (f"{base}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
          f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,aresample={SR}")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-af", af, "-ar", str(SR), "-c:a", "aac_at",
                    "-b:a", "128k", str(dst)], check=True)


def main(takes: list[Path]) -> None:
    rated = []
    for p in takes:
        bpm, strength = tempo(onset_env(load(p)))
        print(f"{p.name}: {bpm:.2f} bpm, beat strength {strength:.3f}")
        rated.append((strength - abs(np.log(bpm / BPM)), bpm, p))
    _, bpm, take = max(rated)
    ratio = BPM / bpm
    x = load(take, ratio if abs(ratio - 1) > 0.002 else None)
    check, _ = tempo(onset_env(x))
    n, f, win = int(round(LOOP * SR)), int(XFADE * SR), int(0.15 * SR)
    rms = lambda a: 20 * np.log10(np.sqrt((a ** 2).mean()) + 1e-9)
    # Skip starts whose seam would sit in a rest or in the take's outro: both sides of the seam must play.
    for t0 in candidates(onset_env(x), min(len(x) / SR, usable_end(x))):
        a = int(t0 * SR)
        seg = x[a: a + n + f].copy()
        if len(seg) < n + f:
            continue
        whole = rms(seg[:n])
        if rms(seg[n - win: n]) > whole - 10 and rms(seg[:win]) > whole - 10 and rms(seg[n: n + f]) > whole - 10:
            break
    else:
        raise SystemExit("no clean 8-bar loop in this take")
    print(f"using {take.name}: stretched x{ratio:.4f} -> {check:.2f} bpm, loop starts at {t0:.2f} s")
    loop = seg[:n].copy()
    ramp = np.linspace(0, np.pi / 2, f)[:, None]
    # equal-power: the music after bar 8 fades out over the start of bar 1, which fades in
    loop[:f] = loop[:f] * np.sin(ramp) + seg[n:n + f] * np.cos(ramp)
    print(f"seam check: last 150 ms {rms(loop[-win:]):.1f} dB, first 100 ms {rms(loop[:win]):.1f} dB, "
          f"whole loop {rms(loop):.1f} dB")
    OUT.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", tmp.name],
                       input=loop.astype(np.float32).tobytes(), check=True)
        loudnorm(Path(tmp.name), OUT)
    print(f"wrote {OUT.relative_to(ROOT)} ({n / SR:.3f} s)")


if __name__ == "__main__":
    main([Path(a).expanduser() for a in sys.argv[1:]])
