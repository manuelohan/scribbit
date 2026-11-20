"""Synthesise Scribbit's sound effects (original, FlyMe Studio). No samples, no downloads.

Run: uv run --with numpy --with scipy tools/voice/sfx.py
Writes assets/content/audio/sfx/<name>.m4a: mono 44.1 kHz AAC, each < 1.2 s, -20 LUFS, true peak <= -1 dBTP.
"""
from __future__ import annotations

import re
import subprocess
import tempfile
from pathlib import Path

import numpy as np
from scipy import signal

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "assets" / "content" / "audio" / "sfx"
SR = 44100
rng = np.random.default_rng(7)


def t(dur: float) -> np.ndarray:
    return np.arange(int(dur * SR)) / SR


def env(dur: float, attack: float, decay: float) -> np.ndarray:
    x = t(dur)
    a = np.clip(x / max(attack, 1e-4), 0, 1)
    return a * np.exp(-np.maximum(x - attack, 0) / decay)


def band(x: np.ndarray, lo: float, hi: float, order: int = 2) -> np.ndarray:
    sos = signal.butter(order, [lo, hi], btype="band", fs=SR, output="sos")
    return signal.sosfilt(sos, x)


def lowpass(x: np.ndarray, f: float, order: int = 2) -> np.ndarray:
    return signal.sosfilt(signal.butter(order, f, fs=SR, output="sos"), x)


def sweep(f0: float, f1: float, dur: float, curve: float = 1.0) -> np.ndarray:
    x = t(dur) / dur
    f = f0 + (f1 - f0) * x ** curve
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def place(total: float, *parts: tuple[float, np.ndarray]) -> np.ndarray:
    y = np.zeros(int(total * SR))
    for at, p in parts:
        i = int(at * SR)
        n = min(len(p), len(y) - i)
        y[i:i + n] += p[:n]
    return y


def bell(freq: float, dur: float, decay: float) -> np.ndarray:
    x = t(dur)
    tone = np.sin(2 * np.pi * freq * x) + 0.35 * np.sin(2 * np.pi * freq * 2.0 * x) + 0.12 * np.sin(2 * np.pi * freq * 3.01 * x)
    return tone * env(dur, 0.004, decay)


# ---------------------------------------------------------------- the sounds

def pop() -> np.ndarray:
    d = 0.22
    body = sweep(820, 260, d, 0.5) * env(d, 0.002, 0.045)
    click = band(rng.standard_normal(int(0.01 * SR)), 1500, 5000) * np.linspace(1, 0, int(0.01 * SR)) * 0.3
    return place(d + 0.05, (0, body), (0, click))


def pencil() -> np.ndarray:
    d = 0.9
    noise = band(rng.standard_normal(int(d * SR)), 2500, 7000)
    x = t(d)
    strokes = np.clip(np.sin(2 * np.pi * 3.3 * x - 0.4), 0, None) ** 1.5  # three gentle back-and-forth strokes
    grain = 1 + 0.5 * band(rng.standard_normal(len(x)), 20, 80, 1) / 0.05
    fade = np.minimum(1, np.minimum(x / 0.03, (d - x) / 0.1))
    return noise * strokes * np.clip(grain, 0.3, 1.7) * fade * 0.5


def shutter() -> np.ndarray:
    def click(dur: float, lo: float, hi: float, amp: float) -> np.ndarray:
        n = int(dur * SR)
        return band(rng.standard_normal(n), lo, hi) * np.exp(-np.arange(n) / (0.014 * SR)) * amp

    thump = np.sin(2 * np.pi * 140 * t(0.08)) * env(0.08, 0.002, 0.025) * 0.6
    return np.tanh(2.5 * place(0.32, (0.0, click(0.04, 1800, 6000, 1.0)), (0.0, thump),
                 (0.11, click(0.05, 1200, 4500, 0.8)), (0.11, thump * 0.6)))


def confetti() -> np.ndarray:
    d = 1.05
    parts = []
    for _ in range(26):
        at = rng.uniform(0, 0.55) ** 1.3
        f = rng.uniform(2200, 5200)
        parts.append((at, bell(f, 0.35, rng.uniform(0.04, 0.09)) * rng.uniform(0.15, 0.35)))
    whoosh = band(rng.standard_normal(int(0.5 * SR)), 3000, 9000) * env(0.5, 0.03, 0.12) * 0.25
    pop_ = sweep(500, 180, 0.12, 0.5) * env(0.12, 0.002, 0.03) * 0.6
    y = place(d, (0, pop_), (0.01, whoosh), *parts)
    return y * np.minimum(1, (d - t(d)) / 0.15)


def fill() -> np.ndarray:
    d = 0.6
    n = int(0.4 * SR)
    noise = rng.standard_normal(n)
    # whoosh: noise through a low-pass that opens up, swelling then fading
    cut = np.linspace(400, 3500, n)
    y = np.zeros(n)
    state = 0.0
    for i in range(n):
        a = 1 - np.exp(-2 * np.pi * cut[i] / SR)
        state += a * (noise[i] - state)
        y[i] = state
    whoosh = y * np.sin(np.pi * np.linspace(0, 1, n)) ** 1.5 * 0.9
    blip = (np.sin(2 * np.pi * 660 * t(0.18)) * 0.6 + np.sin(2 * np.pi * 990 * t(0.18)) * 0.4) * env(0.18, 0.004, 0.05)
    return place(d, (0, whoosh), (0.34, blip * 0.7))


def stamp() -> np.ndarray:
    d = 0.4
    thud = sweep(150, 55, 0.3, 0.6) * env(0.3, 0.003, 0.07)
    body = lowpass(rng.standard_normal(int(0.08 * SR)), 900) * env(0.08, 0.001, 0.02) * 1.2
    return place(d, (0, thud), (0, body))


def page() -> np.ndarray:
    d = 0.55
    x = t(d)
    noise = band(rng.standard_normal(len(x)), 900, 6500)
    swell = np.sin(np.pi * np.clip(x / 0.45, 0, 1)) ** 2
    flutter = 1 + 0.6 * np.sin(2 * np.pi * 22 * x) * np.exp(-x / 0.25)
    snap = band(rng.standard_normal(int(0.03 * SR)), 2000, 7000) * np.linspace(1, 0, int(0.03 * SR)) * 0.6
    return place(d, (0, noise * swell * flutter * 0.6), (0.36, snap))


def happy() -> np.ndarray:
    notes = [523.25 * 2, 659.25 * 2, 783.99 * 2, 1046.5 * 2]  # C6 E6 G6 C7, a short rising chime
    parts = [(i * 0.085, bell(f, 0.7, 0.18) * (0.8 if i < 3 else 0.6)) for i, f in enumerate(notes)]
    y = place(1.1, *parts)
    return y * np.minimum(1, (1.1 - t(1.1)) / 0.2)


def tap() -> np.ndarray:
    n = int(0.012 * SR)
    click = band(rng.standard_normal(n), 2000, 6000) * np.exp(-np.arange(n) / (0.002 * SR))
    tick = (np.sin(2 * np.pi * 1800 * t(0.08)) + 0.4 * np.sin(2 * np.pi * 900 * t(0.08))) * env(0.08, 0.002, 0.022)
    return np.tanh(2.0 * place(0.14, (0, click * 0.4), (0, tick)))


SOUNDS = {"pop": pop, "pencil": pencil, "shutter": shutter, "confetti": confetti, "fill": fill,
          "stamp": stamp, "page": page, "happy": happy, "tap": tap}


# ---------------------------------------------------------------- loudness

def measure(path: Path) -> tuple[float, float]:
    """Integrated loudness and true peak. Short sounds are measured with 1 s of silence appended,
    so the 400 ms EBU R128 blocks cover them (silence is gated out)."""
    err = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af", "apad=whole_dur=1.5,ebur128=peak=true",
         "-f", "null", "-"], capture_output=True, text=True).stderr
    s = err[err.rfind("Summary:"):]
    return float(re.search(r"I:\s+(-?[\d.]+) LUFS", s).group(1)), float(re.search(r"Peak:\s+(-?[\d.]+) dBFS", s).group(1))


def write(y: np.ndarray, path: Path, gain_db: float) -> None:
    y = y * 10 ** (gain_db / 20)
    with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f64le", "-ar", str(SR), "-ac", "1", "-i", "-", tmp.name],
                       input=y.astype(np.float64).tobytes(), check=True)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp.name, "-c:a", "aac_at", "-b:a", "96k", "-ar", str(SR),
                        "-ac", "1", str(path)], check=True)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for name, fn in SOUNDS.items():
        y = fn()
        y = y / (np.abs(y).max() + 1e-9) * 0.5
        assert len(y) / SR < 1.2, name
        path = OUT / f"{name}.m4a"
        gain = 0.0
        for _ in range(6):
            write(y, path, gain)
            i, tp = measure(path)
            if abs(i + 20) <= 0.3 and tp <= -1.2:
                break
            step = -20 - i
            if tp + step > -1.5:
                step = -1.5 - tp  # a very peaky sound stays a bit quieter rather than clipping
            gain += step
        i, tp = measure(path)
        print(f"{name:9s} {len(y) / SR:.2f}s  {i:6.1f} LUFS  TP {tp:5.1f} dBTP")


if __name__ == "__main__":
    main()
