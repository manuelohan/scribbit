"""Check that an animation frame (blink / ear twitch) aligns with its base frame.

Usage:
  uv run --with pillow --with numpy tools/art/align.py <base.png> <frame.png> [--diff out.png]

Prints the share of changed pixels (|diff| > 48 on any channel), the bbox of
the changed area, and the best integer shift (-6..6 px) between the two
images measured on the dark pencil lines. A good frame has best shift (0, 0)
and changes concentrated in the eyes or ear only.
"""
from __future__ import annotations

import argparse

import numpy as np
from PIL import Image, ImageChops


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("base")
    p.add_argument("frame")
    p.add_argument("--diff", default=None)
    a = p.parse_args()
    b = Image.open(a.base).convert("RGB")
    f = Image.open(a.frame).convert("RGB").resize(b.size, Image.LANCZOS)
    d = np.asarray(ImageChops.difference(b, f)).max(-1)
    changed = d > 48
    ys, xs = np.nonzero(changed)
    bbox = (int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())) if len(xs) else None

    # best shift on dark lines, on a 2x downscale for speed
    small = (b.width // 2, b.height // 2)
    lb = np.asarray(b.convert("L").resize(small)) < 120
    lf = np.asarray(f.convert("L").resize(small)) < 120
    best = (0, 0, -1.0)
    for dy in range(-3, 4):
        for dx in range(-3, 4):
            sh = np.roll(np.roll(lf, dy, 0), dx, 1)
            inter = (lb & sh).sum() / max(1, (lb | sh).sum())
            if inter > best[2]:
                best = (dx * 2, dy * 2, float(inter))
    print(
        f"{a.frame}: changed={changed.mean() * 100:.2f}% bbox={bbox} "
        f"best_shift=({best[0]},{best[1]}) line_IoU={best[2]:.3f}"
    )
    if a.diff:
        Image.fromarray((changed * 255).astype(np.uint8)).save(a.diff)


if __name__ == "__main__":
    main()
