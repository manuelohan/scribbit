import { isUnlocked, packProductId } from '../entitlements';

const free = { free: true, theme: 'space' };
const paid = { free: false, theme: 'space' };

test('free lessons are always unlocked', () => {
  expect(isUnlocked(free, [])).toBe(true);
});

test('a pack unlocks only its own theme', () => {
  expect(isUnlocked(paid, [packProductId('space')])).toBe(true);
  expect(isUnlocked(paid, [packProductId('ocean')])).toBe(false);
});

test('everything unlocks every theme, including future ones', () => {
  expect(isUnlocked(paid, ['click.flyme.scribbit.everything'])).toBe(true);
  expect(isUnlocked({ free: false, theme: 'halloween' }, ['click.flyme.scribbit.everything'])).toBe(true);
});
