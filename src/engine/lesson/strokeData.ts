import { Skia, type SkPath } from '@shopify/react-native-skia';

import { skPath } from '../paths';

export type StrokeData = {
  path: SkPath;
  length: number;
  /** Evenly spaced points along the stroke (x, y pairs), for the pencil tip. */
  samples: number[];
  /** Short dashed arrow beside the start of the stroke, showing which way to draw. */
  arrow: SkPath;
};

const SAMPLES = 48;
const cache = new Map<string, StrokeData>();

/** Measures a stroke with Skia: total length over all contours, samples and a start arrow. */
export function strokeData(d: string): StrokeData {
  const hit = cache.get(d);
  if (hit) return hit;
  const path = skPath(d);
  const contours: { len: number; m: ReturnType<ReturnType<typeof Skia.ContourMeasureIter>['next']> }[] = [];
  const iter = Skia.ContourMeasureIter(path, false, 1);
  let total = 0;
  for (let c = iter.next(); c; c = iter.next()) {
    const len = c.length();
    contours.push({ len, m: c });
    total += len;
  }
  const at = (dist: number): { x: number; y: number; tx: number; ty: number } => {
    let rest = dist;
    for (const { len, m } of contours) {
      if (rest <= len || m === contours[contours.length - 1]!.m) {
        const [pos, tan] = m!.getPosTan(Math.min(rest, len));
        return { x: pos.x, y: pos.y, tx: tan.x, ty: tan.y };
      }
      rest -= len;
    }
    return { x: 0, y: 0, tx: 1, ty: 0 };
  };
  const samples: number[] = [];
  for (let i = 0; i <= SAMPLES; i++) {
    const p = at((total * i) / SAMPLES);
    samples.push(p.x, p.y);
  }
  // Arrow: offset 26 units to the left of the first 120 units of the stroke.
  const arrow = Skia.Path.Make();
  const n = 6;
  const span = Math.min(120, total * 0.4);
  for (let i = 0; i <= n; i++) {
    const p = at((span * i) / n);
    const ox = p.x - p.ty * 26;
    const oy = p.y + p.tx * 26;
    if (i === 0) arrow.moveTo(ox, oy);
    else arrow.lineTo(ox, oy);
  }
  const end = at(span);
  const ex = end.x - end.ty * 26;
  const ey = end.y + end.tx * 26;
  const back = { x: -end.tx, y: -end.ty };
  const rot = (vx: number, vy: number, a: number) => [vx * Math.cos(a) - vy * Math.sin(a), vx * Math.sin(a) + vy * Math.cos(a)];
  const [ax, ay] = rot(back.x, back.y, 0.55);
  const [bx, by] = rot(back.x, back.y, -0.55);
  arrow.moveTo(ex + ax! * 22, ey + ay! * 22);
  arrow.lineTo(ex, ey);
  arrow.lineTo(ex + bx! * 22, ey + by! * 22);
  const data = { path, length: total, samples, arrow };
  cache.set(d, data);
  return data;
}
