"""Key out a flat background from a generated art PNG.

Usage:
  uv run --with pillow --with numpy tools/art/key.py <in> <out>
      [--bg white|grey|auto] [--tol N] [--pocket-tol N] [--min-pocket N]
      [--lines] [--ink #RRGGBB] [--gain G] [--max 1024] [--margin 8]
      [--no-trim | --crop x0,y0,x1,y1]
      [--preview out.png]

Pipeline
  1. Distance of every pixel to the background colour (RGB euclidean).
  2. Label connected components of "near background" pixels (dist <= tol)
     with a run-length union-find. Components touching the image border are
     background (equivalent to a flood fill from all four borders; the dark
     pencil outline stops it).
  3. Enclosed pockets: components with dist <= pocket-tol, area >= min-pocket
     and mean brightness >= 245 (white bg) / close to grey (grey bg) are also
     background (gaps between arm and body, inside of letters-free loops).
  4. Edge matte: inside a 2 px band next to removed pixels, alpha follows the
     colour distance (soft ramp tol..2.5*tol) and the colour is un-mixed from
     the background so no light halo is left over a coloured card.
  5. Feather: Gaussian blur of the mask (radius 0.8), soft re-threshold.
  6. --lines (line art on white): alpha comes from darkness instead, colour
     is un-mixed from white, so interiors become fully transparent.
  7. Trim to content bbox + margin, LANCZOS resize to --max on the long side.
"""
from __future__ import annotations

import argparse
import sys

import numpy as np
from PIL import Image, ImageFilter

BG = {"white": (255, 255, 255), "grey": (128, 128, 128)}


def label_runs(mask: np.ndarray) -> np.ndarray:
    """Connected components (4-connectivity) of a bool mask. Returns int32 labels, 0 = off."""
    h, w = mask.shape
    parent: list[int] = [0]

    def find(x: int) -> int:
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    labels = np.zeros((h, w), dtype=np.int32)
    prev_runs: list[tuple[int, int, int]] = []
    for y in range(h):
        row = mask[y]
        if not row.any():
            prev_runs = []
            continue
        padded = np.concatenate(([0], row.view(np.int8), [0]))
        d = np.diff(padded)
        starts = np.flatnonzero(d == 1)
        ends = np.flatnonzero(d == -1)
        runs = []
        j = 0
        for s, e in zip(starts.tolist(), ends.tolist()):
            lab = 0
            while j < len(prev_runs) and prev_runs[j][1] <= s:
                j += 1
            k = j
            while k < len(prev_runs) and prev_runs[k][0] < e:
                pl = find(prev_runs[k][2])
                if lab == 0:
                    lab = pl
                elif pl != lab:
                    a, b = (lab, pl) if lab < pl else (pl, lab)
                    parent[b] = a
                    lab = a
                k += 1
            if lab == 0:
                lab = len(parent)
                parent.append(lab)
            runs.append((s, e, lab))
            labels[y, s:e] = lab
        prev_runs = runs
    lut = np.array([find(i) for i in range(len(parent))], dtype=np.int32)
    return lut[labels]


def dilate(m: np.ndarray, r: int = 1) -> np.ndarray:
    out = m.copy()
    for _ in range(r):
        o = out.copy()
        o[1:] |= out[:-1]
        o[:-1] |= out[1:]
        o[:, 1:] |= out[:, :-1]
        o[:, :-1] |= out[:, 1:]
        out = o
    return out


def key(args: argparse.Namespace) -> dict:
    src = Image.open(args.inp).convert("RGB")
    rgb = np.asarray(src).astype(np.float32)
    h, w, _ = rgb.shape

    if args.bg == "auto":
        border = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]])
        bg = np.median(border, axis=0)
    else:
        bg = np.array(BG[args.bg], dtype=np.float32)
    dist = np.sqrt(((rgb - bg) ** 2).sum(-1))
    bright = rgb.mean(-1)

    near = dist <= args.tol
    labels = label_runs(near)
    edge_labels = np.unique(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))
    edge_labels = edge_labels[edge_labels > 0]
    removed = np.isin(labels, edge_labels)

    # enclosed pockets
    pocket_tol = args.pocket_tol if args.pocket_tol is not None else min(args.tol, 14)
    pnear = (dist <= pocket_tol) & ~removed
    plabels = label_runs(pnear)
    counts = np.bincount(plabels.ravel())
    sums = np.bincount(plabels.ravel(), weights=bright.ravel())
    pockets = 0
    keep_ids = []
    for lab in np.flatnonzero(counts >= args.min_pocket):
        if lab == 0:
            continue
        mean_b = sums[lab] / counts[lab]
        ok = mean_b >= 245 if args.bg == "white" else abs(mean_b - bg.mean()) <= 12
        if args.bg == "auto":
            ok = abs(mean_b - bg.mean()) <= 10
        if ok:
            keep_ids.append(lab)
            pockets += 1
    if keep_ids:
        removed |= np.isin(plabels, np.array(keep_ids))

    if args.lines:
        # alpha from darkness relative to white, colour un-mixed from white
        dark = (255.0 - rgb).max(-1) / 255.0
        alpha = np.clip((dark - args.tol / 255.0) * args.gain, 0, 1)
        alpha[removed & (dist <= args.tol)] = 0
        if args.ink:
            ink = np.array([int(args.ink[i:i + 2], 16) for i in (1, 3, 5)], dtype=np.float32)
            rgb = np.broadcast_to(ink, rgb.shape).copy()
            bg = ink  # skip un-mixing below: colour is already the ink
    else:
        alpha = (~removed).astype(np.float32)
        band = dilate(removed, 2) & ~removed
        ramp = np.clip((dist - args.tol) / (1.5 * args.tol), 0, 1)
        alpha = np.where(band, np.minimum(alpha, ramp), alpha)
        # feather: blur then soft re-threshold
        m = Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(args.feather))
        mb = np.asarray(m).astype(np.float32) / 255.0
        soft = np.clip((mb - 0.15) / 0.6, 0, 1)
        # band keeps its colour-distance ramp (softened); interior gets the
        # feathered edge; removed pixels are always fully transparent
        alpha = np.where(band, np.minimum(alpha, np.maximum(soft, 0.0)), soft)
        alpha[removed] = 0

    # un-mix colour from bg for semi-transparent pixels (kills halo)
    a3 = np.clip(alpha, 1e-3, 1)[..., None]
    out_rgb = np.where(alpha[..., None] < 0.999, (rgb - (1 - a3) * bg) / a3, rgb)
    out_rgb = np.clip(out_rgb, 0, 255)
    rgba = np.dstack([out_rgb, alpha * 255]).astype(np.uint8)
    rgba[alpha <= 0.0] = 0
    im = Image.fromarray(rgba, "RGBA")

    if args.crop:
        im = im.crop(tuple(int(v) for v in args.crop.split(",")))
    elif not args.no_trim:
        ys, xs = np.nonzero(alpha > 0.02)
        if len(xs):
            x0 = max(0, xs.min() - args.margin)
            y0 = max(0, ys.min() - args.margin)
            x1 = min(w, xs.max() + 1 + args.margin)
            y1 = min(h, ys.max() + 1 + args.margin)
            im = im.crop((x0, y0, x1, y1))
    if max(im.size) > args.max:
        s = args.max / max(im.size)
        im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
    im.save(args.out, optimize=True)

    if args.preview:
        prev = Image.new("RGBA", im.size, (0xFF, 0x6B, 0x57, 255))
        prev.alpha_composite(im)
        prev.convert("RGB").save(args.preview)
    ys, xs = np.nonzero(alpha > 0.02)
    content_bbox = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1] if len(xs) else None
    return {"size": im.size, "bbox": content_bbox, "pockets": pockets, "removed_pct": round(float(removed.mean()) * 100, 1)}


def parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("inp")
    p.add_argument("out")
    p.add_argument("--bg", choices=["white", "grey", "auto"], default="white")
    p.add_argument("--tol", type=float, default=28)
    p.add_argument("--pocket-tol", type=float, default=None)
    p.add_argument("--min-pocket", type=int, default=400)
    p.add_argument("--lines", action="store_true", help="line art: alpha from darkness")
    p.add_argument("--gain", type=float, default=1.6)
    p.add_argument("--feather", type=float, default=0.8)
    p.add_argument("--max", type=int, default=1024)
    p.add_argument("--margin", type=int, default=8)
    p.add_argument("--no-trim", action="store_true")
    p.add_argument("--crop", default=None, help="x0,y0,x1,y1 fixed crop (aligned animation frames)")
    p.add_argument("--ink", default=None, help="--lines only: recolour lines to this hex, e.g. #2B2520")
    p.add_argument("--preview", default=None, help="also write a coral composite for QA")
    return p


def main(argv: list[str]) -> None:
    args = parser().parse_args(argv)
    info = key(args)
    print(f"{args.out}: {info}")


if __name__ == "__main__":
    main(sys.argv[1:])
