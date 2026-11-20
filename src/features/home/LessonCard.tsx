import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming,
} from 'react-native-reanimated';

import { goalArt } from '../../content/catalogue';
import type { Lesson } from '../../content/schema';
import { Art } from '../../design/art';
import { Icon } from '../../design/icons';
import { useLayout } from '../../design/layout';
import { springs, useEnter } from '../../design/motion';
import { DotPaper } from '../../design/paper';
import { Clay, PressableScale, Txt } from '../../design/primitives';
import { colors } from '../../design/tokens';
import { GoalImage } from './GoalImage';

/**
 * A lesson on its world page: a dot-paper well with the coloured-pencil goal, the name and
 * three stars (unearned ones grey). The next lesson wears a coral ring and a "Next" tag;
 * locked lessons are desaturated with a lock badge and "Ask a grown-up".
 */
export function LessonCard({ lesson, width, height, index, locked, stars, next, onPress, onLockedPress }: {
  lesson: Lesson; width: number; height: number; index: number; locked: boolean; stars: number; next: boolean;
  onPress: () => void; onLockedPress: () => void;
}) {
  const { t } = useTranslation();
  const L = useLayout();
  const enter = useEnter();
  const reduce = useReducedMotion();
  const wobble = useSharedValue(0);
  const wobbleStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${wobble.value}deg` }] }));
  const [well, setWell] = useState({ w: 0, h: 0 });
  const title = t(lesson.titleKey);
  const pad = L.isTablet ? L.s(12) : 10;
  const wellH = Math.round(height * 0.566);
  const star = L.isTablet ? L.s(28) : 24;
  const badge = L.isTablet ? L.s(40) : 32;

  const press = () => {
    if (!locked) return onPress();
    if (!reduce) {
      wobble.value = withSequence(
        withTiming(-4, { duration: 70 }), withTiming(4, { duration: 90 }),
        withTiming(-2, { duration: 80 }), withSpring(0, springs.tap),
      );
    }
    onLockedPress();
  };

  return (
    <Animated.View entering={enter(index)}>
      <Animated.View style={wobbleStyle}>
      <PressableScale
        accessibilityLabel={locked ? t('a11y.lockedCard', { title }) : t('a11y.lessonStars', { title, count: stars })}
        testID={`lesson-${lesson.id}`}
        onPress={press}
      >
        <Clay
          level="card"
          radius={L.isTablet ? L.s(30) : 26}
          style={[
            styles.card,
            { width, height, padding: pad, paddingBottom: pad + 2, borderRadius: L.isTablet ? L.s(30) : 26 },
            next && { outlineColor: colors.coral, outlineWidth: L.isTablet ? 5 : 4, outlineOffset: L.isTablet ? 4 : 3, outlineStyle: 'solid' },
          ]}
        >
          <View
            style={[styles.well, { height: wellH, borderRadius: L.isTablet ? L.s(22) : 18 }]}
            onLayout={(e) => setWell({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
          >
            {well.w > 0 && <DotPaper width={well.w} height={well.h} style={StyleSheet.absoluteFill} />}
            <GoalImage source={goalArt(lesson.id)} width={well.w * 0.8} height={wellH * 0.86} grey={locked} />
            {locked && (
              <Clay level="chip" radius={badge / 2} hard={3} hardColor="rgba(0,0,0,0.08)" style={[styles.badge, { width: badge, height: badge }]}>
                <Icon name="lock" size={badge * 0.55} />
              </Clay>
            )}
          </View>
          <Txt variant="subheading" align="center" numberOfLines={1} fit style={{ marginTop: L.isTablet ? L.s(10) : 8, alignSelf: 'stretch' }}>
            {title}
          </Txt>
          {locked ? (
            <Txt variant="caption" color="cocoaSoft" align="center" numberOfLines={1} fit style={{ marginTop: 4 }}>{t('locked.ask')}</Txt>
          ) : (
            <View style={styles.stars}>
              {[0, 1, 2].map((i) => (
                <Art key={i} name={i < stars ? 'star' : 'starGrey'} size={star} />
              ))}
            </View>
          )}
        </Clay>
        {next && (
          <View style={styles.tagWrap} pointerEvents="none">
            <Clay level="chip" radius={17} bg={colors.coral} hard={4} hardColor={colors.coralShadow} style={styles.tag}>
              <Txt variant="label" color="white" style={{ fontSize: L.isTablet ? L.s(17) : 15 }}>{t('world.next')}</Txt>
            </Clay>
          </View>
        )}
      </PressableScale>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center' },
  well: { alignSelf: 'stretch', overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: 10, right: 10, alignItems: 'center', justifyContent: 'center' },
  stars: { flexDirection: 'row', gap: 2, marginTop: 4 },
  tagWrap: { position: 'absolute', top: -14, left: 0, right: 0, alignItems: 'center' },
  tag: { height: 34, paddingHorizontal: 16, justifyContent: 'center' },
});
