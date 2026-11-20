import { GOAL_ART } from './goalRegistry';
import { LESSONS } from './registry';
import type { Lesson } from './schema';

export function lessonById(id: string): Lesson | undefined {
  return LESSONS.find((l) => l.id === id);
}

export function lessonsForTheme(theme: string): Lesson[] {
  return LESSONS.filter((l) => l.theme === theme);
}

const TODAY_ID = 'animals-sleepy-fox';

/**
 * "Today's drawing": a free lesson that changes each day, starting from the
 * Sleepy Fox. Only free lessons, so the hero button always works without a gate.
 */
export function todaysLesson(date = new Date()): Lesson {
  const free = LESSONS.filter((l) => l.free);
  const start = Math.max(0, free.findIndex((l) => l.id === TODAY_ID));
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
  const offset = ((day - 20776) % free.length + free.length) % free.length; // 20776 = 2026-11-19, the Sleepy Fox
  return free[(start + offset) % free.length] ?? LESSONS[0]!;
}

export function allStrokes(lesson: Lesson): string[] {
  return lesson.steps.flatMap((s) => s.strokes);
}

/** The lesson's coloured-pencil goal sticker (World cards, Home hero, the lesson's goal card, certificate). */
export function goalArt(lessonId: string): number | undefined {
  return GOAL_ART[lessonId];
}
