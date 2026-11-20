import { Skia, type SkPath } from '@shopify/react-native-skia';

/** A child's stroke in viewBox units (0..1000), as flat x,y pairs. */
export type InkStroke = number[];

/** Smooth polyline through the points using midpoint quadratics. */
export function inkPath(points: InkStroke, into?: SkPath): SkPath {
  'worklet';
  const p = into ?? Skia.Path.Make();
  const n = points.length / 2;
  if (n === 0) return p;
  p.moveTo(points[0]!, points[1]!);
  if (n === 1) {
    p.lineTo(points[0]! + 0.1, points[1]! + 0.1);
    return p;
  }
  for (let i = 1; i < n - 1; i++) {
    const x = points[i * 2]!;
    const y = points[i * 2 + 1]!;
    const nx = points[i * 2 + 2]!;
    const ny = points[i * 2 + 3]!;
    p.quadTo(x, y, (x + nx) / 2, (y + ny) / 2);
  }
  p.lineTo(points[(n - 1) * 2]!, points[(n - 1) * 2 + 1]!);
  return p;
}

export function inkPaths(strokes: InkStroke[]): SkPath {
  const p = Skia.Path.Make();
  for (const s of strokes) inkPath(s, p);
  return p;
}

/** Ink line width in viewBox units: a soft pencil. */
export const INK_WIDTH = 11;

export type InkTool = 'pencil' | 'crayon' | 'brush' | 'eraser';
/** Tool and colour of one on-screen stroke (stored beside its points). */
export type InkStyle = { tool: InkTool; color: string };

/** Line width per tool, in viewBox units. */
export const TOOL_WIDTH: Record<InkTool, number> = { pencil: 11, crayon: 20, brush: 30, eraser: 38 };

/** The four pencil colours on the lesson screen: graphite, coral, sky, mint. */
export const PENCIL_COLOURS = ['#4A3F35', '#FF7A59', '#6EC3F5', '#5CC8A8'] as const;

export const DEFAULT_STYLE: InkStyle = { tool: 'pencil', color: PENCIL_COLOURS[0] };
