import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import Animated, {
  useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming,
} from 'react-native-reanimated';

import { Icon } from '../../design/icons';
import { springs } from '../../design/motion';
import { Pill } from '../../design/primitives';

/** Small bar that pulses when a locked lesson is tapped. It only ever opens the gate. */
export function AskGrownUpBar({ pulseKey, onPress }: { pulseKey: number; onPress: () => void }) {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const s = useSharedValue(1);
  const o = useSharedValue(0.85);
  useEffect(() => {
    if (pulseKey === 0) return;
    if (reduce) {
      o.value = withSequence(withTiming(1, { duration: 150 }), withTiming(0.85, { duration: 600 }));
    } else {
      s.value = withSequence(withSpring(1.12, springs.tap), withSpring(1, springs.card));
      o.value = withSequence(withTiming(1, { duration: 100 }), withTiming(0.85, { duration: 900 }));
    }
  }, [pulseKey, reduce, s, o]);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: s.value }], opacity: o.value }));
  return (
    <Animated.View style={anim}>
      <Pill label={t('locked.ask')} icon={<Icon name="lock" size={26} />} color="sunSoft" onPress={onPress} testID="ask-grownup" />
    </Animated.View>
  );
}
