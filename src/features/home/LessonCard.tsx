import React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming,
} from 'react-native-reanimated';

import { allStrokes } from '../../content/catalogue';
import type { Lesson } from '../../content/schema';
import { Icon } from '../../design/icons';
import { springs, useEnter } from '../../design/motion';
import { liftShadow, PencilOutline, PressableScale, Txt } from '../../design/primitives';
import { colors, radii, space } from '../../design/tokens';
import { DrawingPreview } from '../../engine/DrawingPreview';

const PENCILS = { easy: 1, medium: 2, tricky: 3 } as const;

export function LessonCard({ lesson, width, index, locked, done, onPress, onLockedPress }: {
  lesson: Lesson; width: number; index: number; locked: boolean; done: boolean;
  onPress: () => void; onLockedPress: () => void;
}) {
  const { t } = useTranslation();
  const enter = useEnter();
  const reduce = useReducedMotion();
  const wobble = useSharedValue(0);
  const wobbleStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${wobble.value}deg` }] }));
  const art = width - space.lg * 2;
  const title = t(lesson.titleKey);

  const press = () => {
    if (!locked) return onPress();
    if (!reduce) {
      wobble.value = withSequence(
        withTiming(-5, { duration: 70 }), withTiming(5, { duration: 90 }),
        withTiming(-3, { duration: 80 }), withSpring(0, springs.tap),
      );
    }
    onLockedPress();
  };

  return (
    <Animated.View entering={enter(index)} style={wobbleStyle}>
      <PressableScale
        accessibilityLabel={locked ? t('a11y.lockedCard', { title }) : t('a11y.lessonCard', { title, level: t(`level.${lesson.level}`) })}
        testID={`lesson-${lesson.id}`}
        onPress={press}
        style={[styles.card, { width }, liftShadow('rest')]}
      >
        <View style={{ opacity: locked ? 0.45 : 1 }}>
          <DrawingPreview strokes={allStrokes(lesson)} size={art} strokeWidth={14} />
        </View>
        <Txt variant="label" align="center" numberOfLines={2} style={{ minHeight: 46, marginTop: space.xs }}>
          {title}
        </Txt>
        <View style={styles.pencils}>
          {Array.from({ length: PENCILS[lesson.level] }, (_, i) => (
            <Animated.View key={i} entering={reduce ? undefined : enter(index + i + 2)}>
              <Icon name="pencil" size={26} color={locked ? 'pencil' : 'coral'} strokeWidth={5} />
            </Animated.View>
          ))}
        </View>
        {locked && (
          <View style={styles.lock}>
            <Icon name="lock" size={34} color="inkSoft" />
          </View>
        )}
        {done && !locked && (
          <View style={[styles.lock, { backgroundColor: colors.mint }]} accessibilityLabel={t('a11y.done')}>
            <Icon name="check" size={30} color="paper" strokeWidth={6} />
          </View>
        )}
        <PencilOutline radius={radii.md} seed={index + 21} opacity={0.35} />
      </PressableScale>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.paper, borderRadius: radii.md, padding: space.lg, paddingBottom: space.md, alignItems: 'center' },
  pencils: { flexDirection: 'row', gap: 2, marginTop: space.xxs },
  lock: {
    position: 'absolute', top: space.sm, right: space.sm, width: 52, height: 52, borderRadius: 26,
    backgroundColor: colors.cream, alignItems: 'center', justifyContent: 'center',
  },
});
