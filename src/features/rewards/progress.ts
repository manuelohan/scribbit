import type { ArtName } from '../../design/art';

/**
 * Rewards are stars, levels and stickers only: no streaks, timers or leaderboards.
 * A lesson earns up to 3 stars for doing it, never for how it looks:
 * 1 = followed every step, 2 = it came alive, 3 = saved to the sketchbook.
 */
export const STAR_FOR = { steps: 1, alive: 2, saved: 3 } as const;
export const STARS_PER_LEVEL = 10;
export const LEVEL_NAMES = 9;

export function totalStars(stars: Record<string, number>): number {
  return Object.values(stars).reduce((a, n) => a + Math.min(3, Math.max(0, n)), 0);
}

export function levelFor(total: number) {
  const level = Math.floor(total / STARS_PER_LEVEL) + 1;
  return {
    level,
    inLevel: total % STARS_PER_LEVEL,
    of: STARS_PER_LEVEL,
    nameKey: `rewards.levelName.${Math.min(level, LEVEL_NAMES)}`,
  };
}

/* ---------- Today's stickers (challenges) ---------- */

export type ChallengeKind = 'theme' | 'colours' | 'finish';
export type Challenge = { id: string; kind: ChallengeKind; target: number; theme?: string; art: ArtName };

/** Sets of three, shown one set at a time. A set stays until all three are done ("no rush"). */
export const CHALLENGE_SETS: Challenge[][] = [
  [
    { id: 'theme-animals', kind: 'theme', target: 1, theme: 'animals', art: 'crayons' },
    { id: 'colours-5', kind: 'colours', target: 5, art: 'rainbow' },
    { id: 'finish-3', kind: 'finish', target: 3, art: 'gift' },
  ],
  [
    { id: 'theme-dinosaurs', kind: 'theme', target: 1, theme: 'dinosaurs', art: 'crayons' },
    { id: 'colours-6', kind: 'colours', target: 6, art: 'rainbow' },
    { id: 'finish-2', kind: 'finish', target: 2, art: 'gift' },
  ],
  [
    { id: 'theme-vehicles', kind: 'theme', target: 1, theme: 'vehicles', art: 'crayons' },
    { id: 'colours-8', kind: 'colours', target: 8, art: 'rainbow' },
    { id: 'finish-3b', kind: 'finish', target: 3, art: 'gift' },
  ],
  [
    { id: 'theme-ocean', kind: 'theme', target: 1, theme: 'ocean', art: 'crayons' },
    { id: 'colours-4', kind: 'colours', target: 4, art: 'rainbow' },
    { id: 'finish-2b', kind: 'finish', target: 2, art: 'gift' },
  ],
  [
    { id: 'theme-monsters', kind: 'theme', target: 1, theme: 'monsters', art: 'crayons' },
    { id: 'colours-10', kind: 'colours', target: 10, art: 'rainbow' },
    { id: 'finish-4', kind: 'finish', target: 4, art: 'gift' },
  ],
  [
    { id: 'theme-space', kind: 'theme', target: 1, theme: 'space', art: 'crayons' },
    { id: 'colours-7', kind: 'colours', target: 7, art: 'rainbow' },
    { id: 'finish-3c', kind: 'finish', target: 3, art: 'gift' },
  ],
];

/** What the counters looked like when the current set began. */
export type ChallengeBase = { colours: number; saves: number; savesByTheme: Record<string, number> };
export type ChallengeState = { set: number; base: ChallengeBase; done: string[]; finishedOn: string | null };
export type Counters = { colours: string[]; saves: number; savesByTheme: Record<string, number> };

export function baseFrom(c: Counters): ChallengeBase {
  return { colours: c.colours.length, saves: c.saves, savesByTheme: { ...c.savesByTheme } };
}

export function challengeProgress(ch: Challenge, base: ChallengeBase, c: Counters): number {
  const n =
    ch.kind === 'colours' ? c.colours.length - base.colours
    : ch.kind === 'finish' ? c.saves - base.saves
    : (c.savesByTheme[ch.theme ?? ''] ?? 0) - (base.savesByTheme[ch.theme ?? ''] ?? 0);
  return Math.max(0, Math.min(ch.target, n));
}

export function currentSet(state: ChallengeState): Challenge[] {
  return CHALLENGE_SETS[state.set % CHALLENGE_SETS.length]!;
}

/** Challenges that just reached their target (not yet in `done`). */
export function newlyDone(state: ChallengeState, c: Counters): Challenge[] {
  return currentSet(state).filter((ch) => !state.done.includes(ch.id) && challengeProgress(ch, state.base, c) >= ch.target);
}

export function dayKey(d = new Date()): string {
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

/** A finished set gives way to the next one on a later day, so there is always something gentle to aim for. */
export function shouldAdvance(state: ChallengeState, today = dayKey()): boolean {
  return state.done.length >= currentSet(state).length && state.finishedOn !== null && state.finishedOn !== today;
}
