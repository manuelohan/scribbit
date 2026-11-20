import { Image } from 'expo-image';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat,
  withSequence, withSpring, withTiming,
} from 'react-native-reanimated';

import { springs } from '../../design/motion';

/** The six 3D bunny poses. Old names map in: idle → wave, jump/celebrate → cheer, drawing → draw. */
export type MascotPose = 'wave' | 'pencil' | 'point' | 'think' | 'cheer' | 'draw';
type LegacyPose = 'idle' | 'jump' | 'celebrate' | 'drawing';

const LEGACY: Record<LegacyPose, MascotPose> = { idle: 'wave', jump: 'cheer', celebrate: 'cheer', drawing: 'draw' };

const FRAMES: Record<MascotPose, number> = {
  wave: require('../../../assets/content/art/mascot/wave.png'),
  pencil: require('../../../assets/content/art/mascot/pencil.png'),
  point: require('../../../assets/content/art/mascot/point.png'),
  think: require('../../../assets/content/art/mascot/think.png'),
  cheer: require('../../../assets/content/art/mascot/cheer.png'),
  draw: require('../../../assets/content/art/mascot/draw.png'),
};

/** Width / height of each pose PNG. */
const ASPECT: Record<MascotPose, number> = {
  wave: 249 / 367, pencil: 282 / 367, point: 292 / 369, think: 187 / 371, cheer: 243 / 371, draw: 271 / 386,
};

/**
 * Scribbit the bunny: one pose per screen, never boxed. Idle: breathes (scale 1 → 1.02 over 3.2 s)
 * with a tiny bob. Entrance: springs up from below. `cheer` hops once per `eventKey`. Still while
 * the child draws (`frozen`). Reduce Motion: no breathing, bob, entrance or hop; the pose only swaps.
 */
export function Mascot({ pose = 'wave', size = 200, frozen = false, eventKey = 0, entrance = true, style }: {
  pose?: MascotPose | LegacyPose;
  /** Height in points. */
  size?: number;
  frozen?: boolean;
  /** Change to replay the pose's gesture (e.g. cheer again). */
  eventKey?: number | string;
  entrance?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const p: MascotPose = (LEGACY as Record<string, MascotPose>)[pose] ?? (pose as MascotPose);
  const [shown, setShown] = useState<MascotPose>(p);
  const breathe = useSharedValue(1);
  const bob = useSharedValue(0);
  const rise = useSharedValue(entrance && !reduce ? size * 0.35 : 0);
  const appear = useSharedValue(entrance && !reduce ? 0 : 1);
  const hop = useSharedValue(0);

  useEffect(() => {
    if (!entrance || reduce) return;
    rise.value = withSpring(0, { damping: 14, stiffness: 160, mass: 0.9 });
    appear.value = withTiming(1, { duration: 220 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setShown(p);
    if (p === 'cheer' && !reduce && !frozen) {
      hop.value = withSequence(withSpring(-size * 0.1, springs.tap), withSpring(0, springs.card));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p, eventKey]);

  useEffect(() => {
    if (reduce || frozen) {
      cancelAnimation(breathe);
      cancelAnimation(bob);
      breathe.value = withTiming(1, { duration: 200 });
      bob.value = withTiming(0, { duration: 200 });
      return;
    }
    const half = 1600; // 3.2 s per breath
    breathe.value = withRepeat(withTiming(1.02, { duration: half, easing: Easing.inOut(Easing.sin) }), -1, true);
    bob.value = withDelay(400, withRepeat(withTiming(-size * 0.012, { duration: half, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [reduce, frozen, breathe, bob, size]);

  const anim = useAnimatedStyle(() => ({
    opacity: appear.value,
    transform: [
      { translateY: rise.value + hop.value + bob.value },
      // Breathe from the feet: scale about the bottom edge.
      { translateY: (size * (1 - breathe.value)) / 2 },
      { scale: breathe.value },
    ],
  }));
  const w = size * ASPECT[shown];

  return (
    <View
      style={[{ width: w, height: size }, style]}
      pointerEvents="none"
      accessible
      accessibilityRole="image"
      accessibilityLabel={t('a11y.mascot')}
    >
      <Animated.View style={[{ width: w, height: size }, anim]}>
        <Image source={FRAMES[shown]} style={{ width: w, height: size }} contentFit="contain" contentPosition="bottom" transition={0} />
      </Animated.View>
    </View>
  );
}

export function mascotWidth(pose: MascotPose, size: number) {
  return size * ASPECT[pose];
}
