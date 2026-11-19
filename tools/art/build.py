"""Rebuild every art asset in the repo from tools/art/manifest.json.

Usage:
  uv run --with pillow --with numpy tools/art/build.py [--only substring] [--qa DIR]

For each manifest entry the chosen candidate goes to `out`, the other one to
`candidate_out`. Keyed assets use tools/art/key.py with the listed settings.
Entries that share a `group` (a pose and its blink / ear frames) are cropped
with one union bbox so the frames stay pixel aligned. With --qa, a coral
composite of every keyed output is written to DIR for visual checks.
"""
from __future__ import annotations

import argparse
import json
import os
import sys
import tempfile
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
import key as keymod  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]


def key_flags(k: dict) -> list[str]:
    flags: list[str] = []
    for name, val in k.items():
        if name == "square":
            continue
        flag = "--" + name.replace("_", "-")
        if val is True:
            flags.append(flag)
        elif val is not False and val is not None:
            flags += [flag, str(val)]
    return flags


def run_key(src: Path, out: Path, k: dict, extra: list[str], qa: Path | None) -> dict:
    out.parent.mkdir(parents=True, exist_ok=True)
    argv = [str(src), str(out)] + key_flags(k) + extra
    if qa is not None:
        argv += ["--preview", str(qa / (out.parent.name + "-" + out.stem + ".png"))]
    info = keymod.key(keymod.parser().parse_args(argv))
    if k.get("square"):
        im = Image.open(out)
        side = max(im.size)
        sq = Image.new("RGBA", (side, side), (0, 0, 0, 0))
        sq.paste(im, ((side - im.width) // 2, (side - im.height) // 2))
        sq.save(out, optimize=True)
    return info


def bbox_of(src: Path, k: dict) -> list[int]:
    with tempfile.TemporaryDirectory() as d:
        info = keymod.key(keymod.parser().parse_args([str(src), d + "/t.png", "--no-trim"] + key_flags(k)))
    return info["bbox"]


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("--only", default=None)
    p.add_argument("--qa", default=None)
    a = p.parse_args()
    man = json.loads((ROOT / "tools/art/manifest.json").read_text())
    src_dir = Path(os.path.expanduser(man["source_dir"]))
    qa = Path(a.qa) if a.qa else None
    if qa:
        qa.mkdir(parents=True, exist_ok=True)
    entries = [e for e in man["assets"] if not a.only or a.only in e["asset"]]

    # shared crop per group (winners only)
    group_box: dict[str, list[int]] = {}
    for e in man["assets"]:
        g = e.get("group")
        if not g or (a.only and not any(x.get("group") == g for x in entries)):
            continue
        b = bbox_of(src_dir / e["candidates"][e["chosen"]], e["key"])
        cur = group_box.get(g)
        group_box[g] = b if cur is None else [min(cur[0], b[0]), min(cur[1], b[1]), max(cur[2], b[2]), max(cur[3], b[3])]

    for e in entries:
        kind = e.get("type", "key")
        out = ROOT / e["out"]
        if kind == "copy":
            out.parent.mkdir(parents=True, exist_ok=True)
            Image.open(ROOT / e["from"]).save(out, optimize=True)
            print(f"copy {e['from']} -> {e['out']}")
            continue
        win = src_dir / e["candidates"][e["chosen"]]
        lose = src_dir / e["candidates"][1 - e["chosen"]]
        cand = ROOT / e["candidate_out"]
        if kind == "background":
            for s, o in ((win, out), (lose, cand)):
                o.parent.mkdir(parents=True, exist_ok=True)
                im = Image.open(s).convert("RGB")
                pct = e.get("crop_pct", 0) / 100
                if pct:
                    w, h = im.size
                    dx, dy = round(w * pct), round(h * pct)
                    im = im.crop((dx, dy, w - dx, h - dy)).resize((w, h), Image.LANCZOS)
                im.save(o, optimize=True)
            print(f"background {e['out']}")
            continue
        extra: list[str] = []
        g = e.get("group")
        if g:
            m = 8
            b = group_box[g]
            w, h = Image.open(win).size
            extra = ["--crop", f"{max(0, b[0] - m)},{max(0, b[1] - m)},{min(w, b[2] + m)},{min(h, b[3] + m)}"]
        info = run_key(win, out, e["key"], extra, qa)
        run_key(lose, cand, e["key"], [], None)
        print(f"{e['out']}: {info['size']}")


if __name__ == "__main__":
    main()
