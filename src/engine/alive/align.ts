import { boundsOf, type Box } from '../../content/geometry';
import type { Anchors, Lesson } from '../../content/schema';

export type Rect = { x: number; y: number; width: number; height: number };
export type Pt = [number, number];
export type Transform = { sx: number; sy: number; tx: number; ty: number };

/**
 * Maps the lesson template's bounds onto the bounds of the child's drawing (scale + translate),
 * so the lesson's anchors land on the child's own eyes, tail and feet.
 */
export function templateToDrawing(template: Box, drawing: Rect): Transform {
  const tw = Math.max(1, template.maxX - template.minX);
  const th = Math.max(1, template.maxY - template.minY);
  const sx = drawing.width / tw;
  const sy = drawing.height / th;
  return { sx, sy, tx: drawing.x - template.minX * sx, ty: drawing.y - template.minY * sy };
}

export function apply(t: Transform, [x, y]: Pt): Pt {
  return [x * t.sx + t.tx, y * t.sy + t.ty];
}

export type AlignedAnchors = { [K in keyof Anchors]: Anchors[K] };

export function alignAnchors(lesson: Lesson, drawing: Rect): { anchors: AlignedAnchors; transform: Transform } {
  const template = boundsOf(lesson.steps.flatMap((s) => s.strokes));
  const t = templateToDrawing(template, drawing);
  const map = (pts?: Pt[]) => pts?.map((p) => apply(t, p));
  const a = lesson.anchors;
  const anchors: AlignedAnchors = {
    eyes: map(a.eyes as Pt[])!,
    ears: map(a.ears as Pt[] | undefined),
    feet: map(a.feet as Pt[] | undefined),
    fins: map(a.fins as Pt[] | undefined),
    wheels: map(a.wheels as Pt[] | undefined),
    arms: map(a.arms as Pt[] | undefined),
    tail: a.tail ? apply(t, a.tail as Pt) : undefined,
    flame: a.flame ? apply(t, a.flame as Pt) : undefined,
  };
  return { anchors, transform: t };
}

/** Typical eye spacing in the drawing, used to size blink lids. */
export function eyeRadius(lesson: Lesson, t: Transform): number {
  const eyes = lesson.anchors.eyes;
  const base = eyes.length >= 2 ? Math.hypot(eyes[1]![0] - eyes[0]![0], eyes[1]![1] - eyes[0]![1]) * 0.28 : 40;
  return Math.max(10, Math.min(60, base)) * Math.sqrt(Math.abs(t.sx * t.sy));
}
