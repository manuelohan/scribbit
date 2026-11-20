import { Skia, type SkPath } from '@shopify/react-native-skia';

import { skPath } from '../engine/paths';

/** Small deterministic noise so a given stroke always wobbles the same way. */
function wobble(seed: number, t: number): number {
  return (
    Math.sin(t * 6.283 * 1.3 + seed * 1.7) * 0.55 +
    Math.sin(t * 6.283 * 3.1 + seed * 3.1) * 0.3 +
    Math.sin(t * 6.283 * 7.7 + seed * 5.3) * 0.15
  );
}

const cache = new Map<string, SkPath>();

/**
 * A graphite pencil line as a filled outline: the width breathes like hand pressure and tapers
 * where the pencil lands and lifts, so no lesson line is a constant-width vector. Grain is added
 * when drawing (a noise layer, see `PencilLines`). `width` is in the path's own units.
 */
export function pencilStroke(d: string, width: number, seed = 1): SkPath {
  const key = `${width}|${seed}|${d}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const out = Skia.Path.Make();
  const iter = Skia.ContourMeasureIter(skPath(d), false, 1);
  let contour = 0;
  for (let c = iter.next(); c; c = iter.next()) {
    contour++;
    const len = c.length();
    if (len < 0.5) continue;
    const closed = c.isClosed();
    const n = Math.max(10, Math.ceil(len / 5));
    const left: [number, number][] = [];
    const right: [number, number][] = [];
    const taperLen = width * 2.4;
    for (let i = 0; i <= n; i++) {
      const s = (len * i) / n;
      const [pos, tan] = c.getPosTan(s);
      const taper = closed ? 1 : 0.42 + 0.58 * Math.min(1, s / taperLen, (len - s) / taperLen);
      const pressure = 0.84 + 0.16 * wobble(seed + contour * 7, s / 420);
      const w = (width / 2) * taper * pressure;
      left.push([pos.x - tan.y * w, pos.y + tan.x * w]);
      right.push([pos.x + tan.y * w, pos.y - tan.x * w]);
    }
    out.moveTo(left[0]![0], left[0]![1]);
    for (let i = 1; i < left.length; i++) out.lineTo(left[i]![0], left[i]![1]);
    for (let i = right.length - 1; i >= 0; i--) out.lineTo(right[i]![0], right[i]![1]);
    out.close();
    // Soft round ends, sized to the tapered tip.
    if (!closed) {
      const [a] = c.getPosTan(0);
      const [b] = c.getPosTan(len);
      out.addCircle(a.x, a.y, (width / 2) * 0.42 * 0.95);
      out.addCircle(b.x, b.y, (width / 2) * 0.42 * 0.95);
    }
  }
  cache.set(key, out);
  return out;
}

/** Several strokes as one filled pencil path. */
export function pencilStrokes(ds: string[], width: number, seed = 1): SkPath {
  const key = `all|${width}|${seed}|${ds.join('|')}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const p = Skia.Path.Make();
  ds.forEach((d, i) => p.addPath(pencilStroke(d, width, seed + i * 3)));
  cache.set(key, p);
  return p;
}
