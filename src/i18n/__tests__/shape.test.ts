import { hyphenateDe, keepJaPhrases, shapeText } from '../shape';

test('Japanese phrases only break at spaces', () => {
  const out = keepJaPhrases('にこにこ ワンちゃん');
  const [a, b] = out.split(' ');
  expect(a).toBe(['に', 'こ', 'に', 'こ'].join('⁠'));
  expect(b!.replace(/⁠/g, '')).toBe('ワンちゃん');
  expect(out.replace(/⁠/g, '')).toBe('にこにこ ワンちゃん');
});

test('German long words get soft hyphens, short ones stay intact', () => {
  const out = hyphenateDe('Familienfreigabe und Kauf');
  expect(out).toContain('­');
  expect(out.replace(/­/g, '')).toBe('Familienfreigabe und Kauf');
  expect(hyphenateDe('Hallo Welt')).toBe('Hallo Welt');
});

test('English is untouched', () => {
  expect(shapeText('Draw a big round head!', 'en', { hyphenate: true })).toBe('Draw a big round head!');
});
