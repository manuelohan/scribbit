import en from '../../i18n/locales/lessons/en.json';
import de from '../../i18n/locales/lessons/de.json';
import ja from '../../i18n/locales/lessons/ja.json';
import { boundsOf, fillRatio, inside, pathLength } from '../geometry';
import { LESSONS } from '../registry';
import { lessonSchema, STEPS_BY_LEVEL } from '../schema';

const locales: Record<string, Record<string, string>> = { en, de, ja };

describe.each(LESSONS.map((l) => [l.id, l] as const))('%s', (_id, lesson) => {
  test('matches the schema', () => {
    expect(lessonSchema.safeParse(lesson).success).toBe(true);
  });

  test('has the step count for its level and 1-3 strokes per step', () => {
    expect(lesson.steps).toHaveLength(STEPS_BY_LEVEL[lesson.level]);
    for (const step of lesson.steps) {
      expect(step.strokes.length).toBeGreaterThanOrEqual(1);
      expect(step.strokes.length).toBeLessThanOrEqual(3);
    }
  });

  test('every path parses and has length', () => {
    for (const d of lesson.steps.flatMap((s) => s.strokes)) {
      expect(pathLength(d)).toBeGreaterThan(5);
    }
  });

  test('fills 55-85% of the viewBox and stays inside it', () => {
    const box = boundsOf(lesson.steps.flatMap((s) => s.strokes));
    const fill = fillRatio(box);
    expect(fill).toBeGreaterThanOrEqual(0.55);
    expect(fill).toBeLessThanOrEqual(0.85);
    expect(box.minX).toBeGreaterThanOrEqual(0);
    expect(box.minY).toBeGreaterThanOrEqual(0);
    expect(box.maxX).toBeLessThanOrEqual(1000);
    expect(box.maxY).toBeLessThanOrEqual(1000);
  });

  test('anchors sit inside the drawing bounds', () => {
    const box = boundsOf(lesson.steps.flatMap((s) => s.strokes));
    const a = lesson.anchors;
    const all = [
      ...a.eyes, ...(a.ears ?? []), ...(a.feet ?? []), ...(a.fins ?? []),
      ...(a.wheels ?? []), ...(a.arms ?? []), ...(a.tail ? [a.tail] : []), ...(a.flame ? [a.flame] : []),
    ];
    for (const p of all) expect(inside(box, p as [number, number], 2)).toBe(true);
  });

  test('title and every step line exist in en, de and ja', () => {
    for (const lang of Object.keys(locales)) {
      const dict = locales[lang]!;
      expect(dict[lesson.titleKey]).toBeTruthy();
      for (const step of lesson.steps) {
        const line = dict[step.sayKey];
        expect(line).toBeTruthy();
        if (lang === 'ja') expect([...line!].length).toBeLessThanOrEqual(30);
        else expect(line!.trim().split(/\s+/).length).toBeLessThanOrEqual(12);
      }
    }
  });
});

describe('catalogue', () => {
  const themes = [...new Set(LESSONS.map((l) => l.theme))];

  test.each(themes)('%s has 10 lessons: 4 easy, 4 medium, 2 tricky, 2 free', (theme) => {
    const ls = LESSONS.filter((l) => l.theme === theme);
    expect(ls).toHaveLength(10);
    expect(ls.filter((l) => l.level === 'easy')).toHaveLength(4);
    expect(ls.filter((l) => l.level === 'medium')).toHaveLength(4);
    expect(ls.filter((l) => l.level === 'tricky')).toHaveLength(2);
    const free = ls.filter((l) => l.free);
    expect(free.map((l) => l.level).sort()).toEqual(['easy', 'medium']);
    expect(free[0]).toBe(ls.find((l) => l.level === 'easy'));
  });

  test('lesson ids are unique', () => {
    expect(new Set(LESSONS.map((l) => l.id)).size).toBe(LESSONS.length);
  });
});
