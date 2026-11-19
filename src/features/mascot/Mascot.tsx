import { Image } from 'expo-image';
import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Animated, {
  cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence,
  withSpring, withTiming,
} from 'react-native-reanimated';

import { springs } from '../../design/motion';

export type MascotPose = 'idle' | 'wave' | 'point' | 'think' | 'jump';

const FRAMES = {
  idle: require('../../../assets/content/art/mascot/idle.png'),
  idleBlink: require('../../../assets/content/art/mascot/idle-blink.png'),
  idleEar: require('../../../assets/content/art/mascot/idle-ear.png'),
  wave: require('../../../assets/content/art/mascot/wave.png'),
  waveBlink: require('../../../assets/content/art/mascot/wave-blink.png'),
  point: require('../../../assets/content/art/mascot/point.png'),
  pointBlink: require('../../../assets/content/art/mascot/point-blink.png'),
  think: require('../../../assets/content/art/mascot/think.png'),
  jump: require('../../../assets/content/art/mascot/jump.png'),
} as const;

const BLINK: Partial<Record<MascotPose, keyof typeof FRAMES>> = { idle: 'idleBlink', wave: 'waveBlink', point: 'pointBlink' };
/** How long an event gesture shows before settling back to idle (think is held while asked). */
const EVENT_MS: Record<MascotPose, number> = { idle: 0, wave: 1200, point: 900, think: 0, jump: 900 };
const ASPECT: Record<MascotPose, number> = { idle: 407 / 753, wave: 517 / 781, point: 557 / 813, think: 408 / 802, jump: 544 / 751 };

/**
 * Scribbit the bunny: present, but not too much. Idle breathing, a blink every 4–7 s and an ear
 * twitch at most every 15 s; one event gesture at a time; still while the child draws.
 * Reduce Motion: no breathing, blink or twitch; events only swap the pose.
 */
export function Mascot({ pose = 'idle', size = 200, frozen = false, eventKey = 0 }: {
  pose?: MascotPose; size?: number; frozen?: boolean;
  /** Change to replay the same gesture (e.g. point again when a new step starts). */
  eventKey?: number | string;
}) {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const [shown, setShown] = useState<MascotPose>(pose);
  const [frame, setFrame] = useState<keyof typeof FRAMES>(pose);
  const breathe = useSharedValue(1);
  const hop = useSharedValue(0);
  const lastTwitch = useRef(0);

  // Each new pose is one event: show it, then settle back to idle (think stays while requested).
  useEffect(() => {
    setShown(pose);
    setFrame(pose);
    if (pose === 'jump' && !reduce && !frozen) {
      hop.value = withSequence(withSpring(-size * 0.12, springs.tap), withSpring(0, springs.card));
    }
    const ms = EVENT_MS[pose];
    if (!ms) return;
    const timer = setTimeout(() => {
      setShown('idle');
      setFrame('idle');
    }, ms);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pose, eventKey]);

  // Idle life: breathing, blinks, the occasional ear twitch.
  useEffect(() => {
    if (reduce || frozen) {
      cancelAnimation(breathe);
      breathe.value = withTiming(1, { duration: 200 });
      return;
    }
    breathe.value = withRepeat(withTiming(1.02, { duration: 1500, easing: Easing.inOut(Easing.sin) }), -1, true);
    let timer: ReturnType<typeof setTimeout>;
    const schedule = () => {
      timer = setTimeout(() => {
        const now = Date.now();
        const blinkFrame = BLINK[shown];
        if (shown === 'idle' && now - lastTwitch.current > 15000 && Math.random() < 0.35) {
          lastTwitch.current = now;
          setFrame('idleEar');
          timer = setTimeout(() => {
            setFrame('idle');
            schedule();
          }, 400);
          return;
        }
        if (blinkFrame) {
          setFrame(blinkFrame);
          timer = setTimeout(() => {
            setFrame(shown);
            schedule();
          }, 120);
          return;
        }
        schedule();
      }, 4000 + Math.random() * 3000);
    };
    schedule();
    return () => clearTimeout(timer);
  }, [reduce, frozen, shown, breathe]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: hop.value }, { translateY: (size * (1 - breathe.value)) / 2 }, { scaleY: breathe.value }],
  }));
  const w = size * ASPECT[shown];

  return (
    <View style={{ width: Math.max(w, size * 0.72), height: size, alignItems: 'center', justifyContent: 'flex-end' }}
      accessible accessibilityRole="image" accessibilityLabel={t('a11y.mascot')}>
      <Animated.View style={[{ width: w, height: size }, style]}>
        <Image source={FRAMES[frame]} style={{ width: w, height: size }} contentFit="contain" contentPosition="bottom" transition={0} />
      </Animated.View>
    </View>
  );
}
