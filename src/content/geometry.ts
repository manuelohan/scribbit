import { svgPathProperties } from 'svg-path-properties';

export type Box = { minX: number; minY: number; maxX: number; maxY: number };

/** Samples points along an SVG path (every ~step units, plus both ends). */
export function samplePath(d: string, step = 6): [number, number][] {
  const props = new svgPathProperties(d);
  const len = props.getTotalLength();
  const n = Math.max(2, Math.ceil(len / step));
  const out: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const p = props.getPointAtLength((len * i) / n);
    out.push([p.x, p.y]);
  }
  return out;
}

export function pathLength(d: string): number {
  return new svgPathProperties(d).getTotalLength();
}

export function boundsOf(paths: string[]): Box {
  const box: Box = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
  for (const d of paths) {
    for (const [x, y] of samplePath(d)) {
      if (x < box.minX) box.minX = x;
      if (y < box.minY) box.minY = y;
      if (x > box.maxX) box.maxX = x;
      if (y > box.maxY) box.maxY = y;
    }
  }
  return box;
}

/** Share of the viewBox the drawing spans, by its larger side (0..1). */
export function fillRatio(box: Box, size = 1000): number {
  return Math.max(box.maxX - box.minX, box.maxY - box.minY) / size;
}

export function inside(box: Box, [x, y]: [number, number], pad = 0): boolean {
  return x >= box.minX - pad && x <= box.maxX + pad && y >= box.minY - pad && y <= box.maxY + pad;
}
