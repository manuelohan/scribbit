import * as Haptics from 'expo-haptics';
import {
  Easing,
  FadeIn,
  FadeInDown,
  FadeOut,
  useReducedMotion,
  type WithSpringConfig,
  type WithTimingConfig,
} from 'react-native-reanimated';

/** The three house springs (MOTION.md). */
export const springs = {
  tap: { damping: 14, stiffness: 420, mass: 0.6 },
  card: { damping: 16, stiffness: 260, mass: 0.8 },
  page: { damping: 20, stiffness: 180, mass: 1 },
} as const satisfies Record<string, WithSpringConfig>;

export const fade: WithTimingConfig = { duration: 220, easing: Easing.out(Easing.quad) };

export const durations = {
  fade: 220,
  stagger: 40,
  strokeMin: 900,
  strokeMax: 1600,
  replaySpeed: 0.7,
  inkDot: 350,
  settle: 300,
  fillReveal: 250,
  confetti: 1200,
  blink: 120,
  beat: 600, // 100 bpm
  pageTurn: 520,
} as const;

export const PRESS_SCALE = 0.94;

/** Reveal time for a stroke of the given length in viewBox units (MOTION.md). */
export function strokeDuration(length: number, speed = 1): number {
  const base = Math.min(durations.strokeMax, Math.max(durations.strokeMin, 900 + 45 * (length / 100)));
  return base / speed;
}

/** Staggered rise-and-fade for list items; a plain fade under Reduce Motion. */
export function useEnter() {
  const reduce = useReducedMotion();
  return (index: number) =>
    reduce
      ? FadeIn.duration(durations.fade)
      : FadeInDown.delay(Math.min(index, 8) * durations.stagger)
          .springify()
          .damping(springs.card.damping)
          .stiffness(springs.card.stiffness)
          .mass(springs.card.mass);
}

export const calmEnter = FadeIn.duration(durations.fade);
export const calmExit = FadeOut.duration(durations.fade);

export function softTap() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}

export function thud() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
}
