"""Audio QA for Scribbit narration (run: uv run --with numpy tools/voice/audio_qa.py).

Checks, for en/de/ja:
  - every required key (step.*, lesson.*, mascot.* and the listed child-area UI lines) has a clip,
  - integrated loudness within -16 +/- 1.5 LUFS,
  - true peak <= -1 dBTP,
  - duration 0.4-8 s.
Also reports the sound effects (-20 LUFS, < 1.2 s) and the dance loop (19.2 s, -20 LUFS).
Prints a report and exits non-zero on any failure.
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
AUDIO = ROOT / "assets" / "content" / "audio"
LANGS = ["en", "de", "ja"]
UI_KEYS = [
    "snap.show", "snap.found", "snap.hold", "snap.thinking", "snap.retry", "snap.tipLight", "snap.tipFlat",
    "snap.tipFill", "snap.onScreen", "snap.noCamera", "alive.title", "alive.saved", "stickers.new",
    "stickers.empty", "sketchbook.empty", "locked.ask", "home.letsDraw", "home.today", "color.pick",
    "dance.bounce", "dance.sway", "dance.spin",
]
SFX = ["pop", "pencil", "shutter", "confetti", "fill", "stamp", "page", "happy", "tap"]


def flatten(d: dict, prefix: str = "") -> dict[str, str]:
    out: dict[str, str] = {}
    for k, v in d.items():
        if isinstance(v, dict):
            out.update(flatten(v, prefix + k + "."))
        else:
            out[prefix + k] = v
    return out


def required(lang: str) -> list[str]:
    lessons = flatten(json.loads((ROOT / "src/i18n/locales/lessons" / f"{lang}.json").read_text()))
    ui = flatten(json.loads((ROOT / "src/i18n/locales" / f"{lang}.json").read_text()))
    keys = [k for k in lessons if k.startswith(("step.", "lesson."))]
    keys += [k for k in ui if k.startswith("mascot.")]
    keys += UI_KEYS
    return keys


def clip(lang: str, key: str) -> Path:
    return AUDIO / lang / (key.replace(".", "__") + ".m4a")


def measure(path: Path, pad: bool = False) -> tuple[float, float, float]:
    """(integrated LUFS, true peak dBTP, duration s). pad=True appends silence so very short
    effects fill at least one 400 ms EBU R128 block (silence is gated out of the measurement)."""
    af = ("apad=whole_dur=1.5," if pad else "") + "ebur128=peak=true"
    err = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af", af, "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    s = err[err.rfind("Summary:"):]
    i = re.search(r"I:\s+(-?[\d.]+|-inf) LUFS", s)
    tp = re.search(r"Peak:\s+(-?[\d.]+|-inf) dBFS", s)
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                                str(path)], capture_output=True, text=True).stdout.strip() or 0)
    return (float(i.group(1)) if i else -99.0), (float(tp.group(1)) if tp else 99.0), dur


def main() -> int:
    failures: list[str] = []
    print("Scribbit audio QA\n")
    for lang in LANGS:
        keys = required(lang)
        missing = [k for k in keys if not clip(lang, k).exists()]
        present = [k for k in keys if clip(lang, k).exists()]
        with ThreadPoolExecutor(max_workers=8) as ex:
            results = list(ex.map(lambda k: (k, *measure(clip(lang, k))), present))
        lufs = np.array([r[1] for r in results]) if results else np.array([0.0])
        tps = np.array([r[2] for r in results]) if results else np.array([0.0])
        durs = np.array([r[3] for r in results]) if results else np.array([0.0])
        bad = []
        for k, i, tp, d in results:
            why = []
            if abs(i + 16) > 1.5:
                why.append(f"loudness {i:.1f} LUFS")
            if tp > -1.0:
                why.append(f"true peak {tp:.1f} dBTP")
            if not 0.4 <= d <= 8.0:
                why.append(f"duration {d:.2f} s")
            if why:
                bad.append(f"{lang}/{k}: " + ", ".join(why))
        extra = sorted({p.stem.replace("__", ".") for p in (AUDIO / lang).glob("*.m4a")} - set(keys))
        print(f"[{lang}] {len(present)}/{len(keys)} clips | LUFS {lufs.min():.1f}..{lufs.max():.1f} "
              f"(mean {lufs.mean():.1f}) | TP max {tps.max():.1f} dBTP | {durs.min():.2f}..{durs.max():.2f} s")
        if extra:
            print(f"  note: {len(extra)} clip(s) without a required key (not bundled by key lookups): {', '.join(extra[:5])}")
        for k in missing:
            failures.append(f"{lang}/{k}: missing clip")
        failures += bad

    print()
    for name in SFX:
        p = AUDIO / "sfx" / f"{name}.m4a"
        if not p.exists():
            failures.append(f"sfx/{name}: missing")
            continue
        i, tp, d = measure(p, pad=True)
        ok = abs(i + 20) <= 1.5 and tp <= -1.0 and d < 1.2
        print(f"[sfx] {name:9s} {i:6.1f} LUFS  TP {tp:5.1f}  {d:.2f} s  {'ok' if ok else 'FAIL'}")
        if not ok:
            failures.append(f"sfx/{name}: {i:.1f} LUFS, TP {tp:.1f}, {d:.2f} s")
    p = AUDIO / "music" / "dance.m4a"
    if p.exists():
        i, tp, d = measure(p)
        ok = abs(i + 20) <= 1.5 and tp <= -1.0 and abs(d - 19.2) < 0.06
        print(f"[music] dance  {i:6.1f} LUFS  TP {tp:5.1f}  {d:.3f} s  {'ok' if ok else 'FAIL'}")
        if not ok:
            failures.append(f"music/dance: {i:.1f} LUFS, TP {tp:.1f}, {d:.3f} s")
    else:
        failures.append("music/dance: missing")

    print()
    if failures:
        print(f"FAIL: {len(failures)} problem(s)")
        for f in failures[:200]:
            print("  " + f)
        return 1
    print("PASS: all narration clips, effects and the dance loop meet the spec")
    return 0


if __name__ == "__main__":
    sys.exit(main())
