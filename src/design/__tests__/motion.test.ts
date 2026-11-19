import { durations, strokeDuration } from '../motion';

test('stroke reveals last 900-1600 ms and replay runs at 0.7x', () => {
  expect(strokeDuration(10)).toBe(durations.strokeMin);
  expect(strokeDuration(5000)).toBe(durations.strokeMax);
  const mid = strokeDuration(800);
  expect(mid).toBeGreaterThan(900);
  expect(mid).toBeLessThan(1600);
  expect(strokeDuration(800, 0.7)).toBeCloseTo(mid / 0.7);
});
