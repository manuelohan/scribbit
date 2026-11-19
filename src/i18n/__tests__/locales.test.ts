import de from '../locales/de.json';
import en from '../locales/en.json';
import ja from '../locales/ja.json';

const placeholders = (s: string) => (s.match(/\{\{\w+\}\}/g) ?? []).sort().join(',');

test.each([['de', de], ['ja', ja]] as const)('%s has exactly the English keys and placeholders', (_lang, dict) => {
  const d = dict as Record<string, string>;
  expect(Object.keys(d).sort()).toEqual(Object.keys(en).sort());
  for (const [k, v] of Object.entries(en)) {
    expect(placeholders(d[k]!)).toBe(placeholders(v));
  }
});

test('no em dashes, lorem or "coming soon" in any UI string', () => {
  for (const dict of [en, de, ja]) {
    for (const v of Object.values(dict as Record<string, string>)) {
      expect(v).not.toMatch(/—|lorem|coming soon|TODO/i);
    }
  }
});
