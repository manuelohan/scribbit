import {
  baseFrom, challengeProgress, CHALLENGE_SETS, currentSet, levelFor, newlyDone, shouldAdvance, totalStars,
  type ChallengeState,
} from '../progress';

test('stars are capped at three per lesson and summed', () => {
  expect(totalStars({ a: 3, b: 2, c: 9, d: -1 })).toBe(8);
});

test('a level every ten stars, with a name', () => {
  expect(levelFor(0)).toMatchObject({ level: 1, inLevel: 0, of: 10, nameKey: 'rewards.levelName.1' });
  expect(levelFor(38)).toMatchObject({ level: 4, inLevel: 8, nameKey: 'rewards.levelName.4' });
  expect(levelFor(500).nameKey).toBe('rewards.levelName.9');
});

test('every challenge set has three challenges with unique ids', () => {
  const ids = CHALLENGE_SETS.flat().map((c) => c.id);
  expect(new Set(ids).size).toBe(ids.length);
  for (const set of CHALLENGE_SETS) expect(set).toHaveLength(3);
});

test('progress counts only what happened since the set began, capped at the target', () => {
  const counters = { colours: ['#1', '#2', '#3', '#4', '#5', '#6', '#7'], saves: 5, savesByTheme: { animals: 2 } };
  const base = { colours: 4, saves: 4, savesByTheme: { animals: 2 } };
  const [animal, colours, finish] = CHALLENGE_SETS[0]!;
  expect(challengeProgress(animal!, base, counters)).toBe(0);
  expect(challengeProgress(colours!, base, counters)).toBe(3);
  expect(challengeProgress(finish!, base, counters)).toBe(1);
  expect(challengeProgress(colours!, baseFrom({ colours: [], saves: 0, savesByTheme: {} }), counters)).toBe(5);
});

test('a finished set waits until another day before the next one ("no rush")', () => {
  const state: ChallengeState = { set: 0, base: { colours: 0, saves: 0, savesByTheme: {} }, done: [], finishedOn: null };
  const counters = { colours: ['a', 'b', 'c', 'd', 'e'], saves: 3, savesByTheme: { animals: 1 } };
  expect(newlyDone(state, counters).map((c) => c.id)).toEqual(currentSet(state).map((c) => c.id));
  const done: ChallengeState = { ...state, done: currentSet(state).map((c) => c.id), finishedOn: '2026-11-20' };
  expect(shouldAdvance(done, '2026-11-20')).toBe(false);
  expect(shouldAdvance(done, '2026-11-21')).toBe(true);
  expect(shouldAdvance(state, '2026-11-21')).toBe(false);
});
