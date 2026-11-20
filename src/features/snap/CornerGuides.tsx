import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing, interpolateColor, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence,
  withSpring, withTiming,
} from 'react-native-reanimated';

import { springs } from '../../design/motion';
import { colors } from '../../design/tokens';

/** Four chunky corner guides that breathe, then turn mint and pulse once when paper is found. */
export function CornerGuides({ width, height, found }: { width: number; height: number; found: boolean }) {
  const reduce = useReducedMotion();
  const breathe = useSharedValue(1);
  const tint = useSharedValue(0);
  useEffect(() => {
    if (reduce || found) return;
    breathe.value = withRepeat(withTiming(1.04, { duration: 1600, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [reduce, found, breathe]);
  useEffect(() => {
    tint.value = withTiming(found ? 1 : 0, { duration: 250 });
    if (found && !reduce) breathe.value = withSequence(withSpring(1.12, springs.tap), withSpring(1, springs.card));
  }, [found, reduce, tint, breathe]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: breathe.value }] }));
  const corner = useAnimatedStyle(() => ({ borderColor: interpolateColor(tint.value, [0, 1], [colors.honey, colors.mint]) }));
  const len = Math.min(width, height) * 0.22;
  const pos = [
    { top: 0, left: 0, borderTopWidth: 22, borderLeftWidth: 22, borderTopLeftRadius: 36 },
    { top: 0, right: 0, borderTopWidth: 22, borderRightWidth: 22, borderTopRightRadius: 36 },
    { bottom: 0, left: 0, borderBottomWidth: 22, borderLeftWidth: 22, borderBottomLeftRadius: 36 },
    { bottom: 0, right: 0, borderBottomWidth: 22, borderRightWidth: 22, borderBottomRightRadius: 36 },
  ];
  return (
    <Animated.View pointerEvents="none" style={[{ width, height }, style]}>
      {pos.map((p, i) => (
        <Animated.View key={i} style={[styles.corner, { width: len, height: len }, p, corner]} />
      ))}
      <View />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  corner: { position: 'absolute' },
});
