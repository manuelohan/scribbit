import { boundsOf } from '../../../content/geometry';
import { lessonById } from '../../../content/catalogue';
import { alignAnchors, apply, templateToDrawing } from '../align';

test('template corners map exactly onto the drawing box', () => {
  const t = templateToDrawing({ minX: 200, minY: 100, maxX: 800, maxY: 900 }, { x: 50, y: 40, width: 300, height: 400 });
  expect(apply(t, [200, 100])).toEqual([50, 40]);
  expect(apply(t, [800, 900])).toEqual([350, 440]);
  expect(apply(t, [500, 500])).toEqual([200, 240]);
});

test('anchors of a real lesson land inside the detected drawing box', () => {
  const lesson = lessonById('animals-sleepy-fox')!;
  const box = { x: 120, y: 80, width: 420, height: 610 };
  const { anchors } = alignAnchors(lesson, box);
  const all = [...anchors.eyes, ...(anchors.ears ?? []), ...(anchors.feet ?? []), ...(anchors.tail ? [anchors.tail] : [])];
  expect(all.length).toBeGreaterThan(2);
  for (const [x, y] of all) {
    expect(x).toBeGreaterThanOrEqual(box.x - 1);
    expect(x).toBeLessThanOrEqual(box.x + box.width + 1);
    expect(y).toBeGreaterThanOrEqual(box.y - 1);
    expect(y).toBeLessThanOrEqual(box.y + box.height + 1);
  }
});

test('eyes keep their left-right order after alignment', () => {
  const lesson = lessonById('animals-happy-cat')!;
  const tb = boundsOf(lesson.steps.flatMap((s) => s.strokes));
  const { anchors } = alignAnchors(lesson, { x: 0, y: 0, width: tb.maxX - tb.minX, height: tb.maxY - tb.minY });
  expect(anchors.eyes[0]![0]).toBeLessThan(anchors.eyes[1]![0]);
});
