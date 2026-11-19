import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withTiming,
} from 'react-native-reanimated';

import { allStrokes } from '../../content/catalogue';
import type { Lesson } from '../../content/schema';
import { Icon } from '../../design/icons';
import { BigButton, Sheet, Txt } from '../../design/primitives';
import { radii, space } from '../../design/tokens';
import { DrawingPreview } from '../../engine/DrawingPreview';

/** "Today's drawing" hero: the finished drawing on paper, a light sweep every 8 s. */
export function TodayCard({ lesson, width, height, horizontal, onPress }: {
  lesson: Lesson; width: number; height: number; horizontal: boolean; onPress: () => void;
}) {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const sweep = useSharedValue(-1);
  useEffect(() => {
    if (reduce) return;
    sweep.value = withRepeat(
      withSequence(withDelay(7100, withTiming(1, { duration: 900, easing: Easing.inOut(Easing.quad) })), withTiming(-1, { duration: 0 })),
      -1,
    );
  }, [reduce, sweep]);
  const shine = useAnimatedStyle(() => ({
    transform: [{ translateX: sweep.value * width * 1.2 }, { rotate: '18deg' }],
    opacity: sweep.value > -1 && sweep.value < 1 ? 0.45 : 0,
  }));
  const art = horizontal ? Math.min(height - space.lg * 2, width * 0.42) : Math.min(width - space.xl * 2, height * 0.52);

  return (
    <Sheet style={[styles.card, { width, height, flexDirection: horizontal ? 'row' : 'column' }]} seed={11}>
      <View style={[StyleSheet.absoluteFill, styles.clip]} pointerEvents="none">
        <Animated.View style={[styles.shine, { height: height * 2, top: -height / 2, left: width / 2 - 40 }, shine]} />
      </View>
      <DrawingPreview strokes={allStrokes(lesson)} size={art} color="ink" opacity={0.8} />
      <View style={[styles.text, horizontal ? { flex: 1, alignItems: 'flex-start' } : { alignItems: 'center' }]}>
        <Txt variant="label" color="inkSoft" align={horizontal ? 'left' : 'center'}>
          {t('home.today')}
        </Txt>
        <Txt variant="title" align={horizontal ? 'left' : 'center'} numberOfLines={2} style={{ marginBottom: space.md }}>
          {t(lesson.titleKey)}
        </Txt>
        <BigButton label={t('home.letsDraw')} color="sun" onPress={onPress} testID="today-draw" icon={<Icon name="pencil" size={30} />} />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', justifyContent: 'center', padding: space.lg, gap: space.md },
  clip: { borderRadius: radii.lg, overflow: 'hidden' },
  shine: { position: 'absolute', width: 80, backgroundColor: '#FFFFFF' },
  text: { justifyContent: 'center' },
});
