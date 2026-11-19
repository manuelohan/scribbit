import { lessonsForTheme, todaysLesson } from '../catalogue';
import { THEMES } from '../themes';

test("today's drawing starts on the Sleepy Fox and is always free", () => {
  expect(todaysLesson(new Date(2026, 10, 19)).id).toBe('animals-sleepy-fox');
  for (let d = 0; d < 40; d++) {
    expect(todaysLesson(new Date(2026, 10, 19 + d)).free).toBe(true);
  }
});

test('ships six themes of ten lessons, 12 free in total', () => {
  expect(THEMES.map((t) => t.id)).toEqual(['animals', 'dinosaurs', 'vehicles', 'monsters', 'space', 'ocean']);
  const all = THEMES.flatMap((t) => lessonsForTheme(t.id));
  expect(all).toHaveLength(60);
  expect(all.filter((l) => l.free)).toHaveLength(12);
});
