import { Skia, type SkPath } from '@shopify/react-native-skia';

/** Small deterministic noise so a given shape always wobbles the same way. */
function wobble(seed: number, t: number): number {
  return (
    Math.sin(t * 6.283 * 3 + seed * 1.7) * 0.55 +
    Math.sin(t * 6.283 * 7 + seed * 3.1) * 0.3 +
    Math.sin(t * 6.283 * 13 + seed * 5.3) * 0.15
  );
}

/** Points around a rounded rectangle, evenly spaced by arc length (approx.). */
function roundedRectPoints(x: number, y: number, w: number, h: number, r: number, n: number) {
  const rr = Math.min(r, w / 2, h / 2);
  const straightW = w - 2 * rr;
  const straightH = h - 2 * rr;
  const arc = (Math.PI / 2) * rr;
  const total = 2 * straightW + 2 * straightH + 4 * arc;
  const segs: [number, (s: number) => [number, number]][] = [
    [straightW, (s) => [x + rr + s, y]],
    [arc, (s) => { const a = -Math.PI / 2 + s / rr; return [x + w - rr + Math.cos(a) * rr, y + rr + Math.sin(a) * rr]; }],
    [straightH, (s) => [x + w, y + rr + s]],
    [arc, (s) => { const a = s / rr; return [x + w - rr + Math.cos(a) * rr, y + h - rr + Math.sin(a) * rr]; }],
    [straightW, (s) => [x + w - rr - s, y + h]],
    [arc, (s) => { const a = Math.PI / 2 + s / rr; return [x + rr + Math.cos(a) * rr, y + h - rr + Math.sin(a) * rr]; }],
    [straightH, (s) => [x, y + h - rr - s]],
    [arc, (s) => { const a = Math.PI + s / rr; return [x + rr + Math.cos(a) * rr, y + rr + Math.sin(a) * rr]; }],
  ];
  const pts: { p: [number, number]; t: number; nx: number; ny: number }[] = [];
  for (let i = 0; i < n; i++) {
    let d = (total * i) / n;
    let k = 0;
    while (k < segs.length - 1 && d > segs[k]![0]) {
      d -= segs[k]![0];
      k++;
    }
    const [len, at] = segs[k]!;
    const s0 = Math.min(Math.max(d, 0), len);
    const p = at(s0);
    const q = s0 + 0.5 <= len ? at(s0 + 0.5) : segs[(k + 1) % segs.length]![1](0.5);
    const tx = q[0] - p[0];
    const ty = q[1] - p[1];
    const m = Math.hypot(tx, ty) || 1;
    pts.push({ p, t: i / n, nx: ty / m, ny: -tx / m });
  }
  return pts;
}

/**
 * A hand-drawn rounded rectangle: the house outline. The stroke starts a little past
 * where it ends, like a pencil line that overshoots its join.
 */
export function pencilRect(w: number, h: number, r: number, seed = 1, amp = 1.4, inset = 2): SkPath {
  const n = Math.max(24, Math.round((w + h) / 14));
  const pts = roundedRectPoints(inset, inset, w - inset * 2, h - inset * 2, r, n);
  const path = Skia.Path.Make();
  const wob = (i: number) => {
    const { p, t, nx, ny } = pts[i % pts.length]!;
    const k = wobble(seed, t) * amp;
    return [p[0] + nx * k, p[1] + ny * k] as const;
  };
  const first = wob(0);
  path.moveTo(first[0], first[1]);
  for (let i = 1; i <= pts.length + 2; i++) {
    const a = wob(i);
    const b = wob(i + 1);
    path.quadTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
  }
  return path;
}

/** A speech bubble: wobbly rounded rect with a tail pointing to `tail` side. */
export function pencilBubble(w: number, h: number, r: number, tail: 'left' | 'bottom' | 'right', seed = 3): SkPath {
  const body = pencilRect(w, h - (tail === 'bottom' ? 28 : 0), r, seed, 1.2, 3);
  const t = Skia.Path.Make();
  if (tail === 'bottom') {
    const bx = w * 0.3;
    const by = h - 30;
    t.moveTo(bx - 22, by - 2);
    t.quadTo(bx - 10, by + 18, bx - 30, by + 27);
    t.quadTo(bx + 12, by + 20, bx + 22, by - 2);
  } else {
    const sx = tail === 'left' ? 3 : w - 3;
    const dir = tail === 'left' ? -1 : 1;
    const ty = h * 0.62;
    t.moveTo(sx, ty - 20);
    t.quadTo(sx + dir * 16, ty, sx + dir * 30, ty + 18);
    t.quadTo(sx + dir * 6, ty + 14, sx, ty + 10);
  }
  body.addPath(t);
  return body;
}
