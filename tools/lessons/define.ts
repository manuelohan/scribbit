// Authoring types for lessons. One file per theme in ./themes exports `defineTheme(...)`.
import type { Anchors, Level, Rig } from '../../src/content/schema';

export type Lang = 'en' | 'de' | 'ja';
export type Said = Record<Lang, string>;

export type StepSource = {
  hint: 'circle' | 'oval' | 'curve' | 'line' | 'zigzag' | 'triangle' | 'dot' | 'wave' | 'loop' | 'rectangle';
  strokes: string[];
  say: Said;
};

export type LessonSource = {
  slug: string;
  level: Level;
  rig: Rig;
  title: Said;
  steps: StepSource[];
  anchors: Anchors;
};

export type ThemeSource = { theme: string; lessons: LessonSource[] };

export function defineTheme(theme: string, lessons: LessonSource[]): ThemeSource {
  return { theme, lessons };
}

/** Circle as one closed stroke of two arcs, starting at the top. */
export function circle(cx: number, cy: number, r: number): string {
  return `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx} ${cy + r} A ${r} ${r} 0 1 1 ${cx} ${cy - r} Z`;
}

/** Ellipse as one closed stroke, starting at the top. */
export function oval(cx: number, cy: number, rx: number, ry: number): string {
  return `M ${cx} ${cy - ry} A ${rx} ${ry} 0 1 1 ${cx} ${cy + ry} A ${rx} ${ry} 0 1 1 ${cx} ${cy - ry} Z`;
}

/** A small filled-looking pupil: a tight spiral the pencil can scribble in one go. */
export function pupil(cx: number, cy: number, r = 16): string {
  const r2 = Math.round(r * 0.5);
  return `${circle(cx, cy, r)} M ${cx} ${cy - r2} A ${r2} ${r2} 0 1 1 ${cx} ${cy + r2} A ${r2} ${r2} 0 1 1 ${cx} ${cy - r2}`;
}
