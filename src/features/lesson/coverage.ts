/**
 * Has the child traced this step? Pure geometry in the lesson's viewBox units (0 to 1000), shared
 * by the dotted guide (`strokeData` samples) and the child's on-screen ink.
 *
 * - recall: the share of guide points with ink close by (wobbly lines welcome: the tolerance is
 *   generous for a 5-year-old's hand);
 * - precision: the share of ink points close to the guide, so scribbling over the whole canvas
 *   does not count as tracing;
 * - every part (guide stroke) at least half traced, so drawing the frame of a ladder or the head
 *   without the ears does not count.
 */
export const TOLERANCE = 50;
export const NEEDED_RECALL = 0.85;
export const NEEDED_PRECISION = 0.45;
/** Every separate part of the step (each guide stroke) must be at least this traced on its own. */
export const NEEDED_PER_PART = 0.5;

type Pt = readonly [number, number];

function distToSegment(p: Pt, a: Pt, b: Pt): number {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len2));
  const x = a[0] + t * dx - p[0];
  const y = a[1] + t * dy - p[1];
  return Math.sqrt(x * x + y * y);
}

/** Flat x,y arrays to point lists. */
function points(flat: readonly number[]): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i + 1 < flat.length; i += 2) out.push([flat[i]!, flat[i + 1]!]);
  return out;
}

/** Distance from p to the nearest segment (or point) of any polyline. */
function nearest(p: Pt, lines: Pt[][]): number {
  let best = Infinity;
  for (const line of lines) {
    if (line.length === 1) best = Math.min(best, Math.hypot(p[0] - line[0]![0], p[1] - line[0]![1]));
    for (let i = 1; i < line.length; i++) best = Math.min(best, distToSegment(p, line[i - 1]!, line[i]!));
    if (best === 0) return 0;
  }
  return best;
}

export type Coverage = { recall: number; precision: number; traced: boolean };

/**
 * @param guides each guide stroke's evenly spaced samples (flat x,y), as from `strokeData`.
 * @param ink the child's strokes drawn during this step (flat x,y; eraser strokes excluded).
 */
export function coverage(guides: readonly (readonly number[])[], ink: readonly (readonly number[])[], tolerance = TOLERANCE): Coverage {
  const guideLines = guides.map(points).filter((l) => l.length > 0);
  const inkLines = ink.map(points).filter((l) => l.length > 0);
  const guidePts = guideLines.flat();
  const inkPts = inkLines.flat();
  if (guidePts.length === 0 || inkPts.length === 0) return { recall: 0, precision: 0, traced: false };
  const hit = (p: Pt) => nearest(p, inkLines) <= tolerance;
  const recall = guidePts.filter(hit).length / guidePts.length;
  const precision = inkPts.filter((p) => nearest(p, guideLines) <= tolerance * 1.5).length / inkPts.length;
  // Per part a tighter radius, so a part that runs close to another (a ladder's rungs inside its
  // frame) still needs its own line.
  const close = (p: Pt) => nearest(p, inkLines) <= tolerance * 0.6;
  const parts = guideLines.every((l) => l.filter(close).length / l.length >= NEEDED_PER_PART);
  return { recall, precision, traced: recall >= NEEDED_RECALL && precision >= NEEDED_PRECISION && parts };
}
