import { useMemo } from 'react';

import { useApp } from '../../store/useApp';
import { challengeProgress, currentSet, levelFor, totalStars } from './progress';

/** Stars, level and the current "Today's stickers" set, derived from the app store. */
export function useRewards() {
  const stars = useApp((s) => s.stars);
  const colours = useApp((s) => s.colours);
  const saves = useApp((s) => s.saves);
  const savesByTheme = useApp((s) => s.savesByTheme);
  const challenge = useApp((s) => s.challenge);
  return useMemo(() => {
    const total = totalStars(stars);
    const counters = { colours, saves, savesByTheme };
    const challenges = currentSet(challenge).map((c) => ({
      ...c,
      progress: challengeProgress(c, challenge.base, counters),
      done: challenge.done.includes(c.id),
    }));
    return { total, stars, ...levelFor(total), challenges };
  }, [stars, colours, saves, savesByTheme, challenge]);
}
