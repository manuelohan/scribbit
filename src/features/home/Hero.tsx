import { Canvas, LinearGradient, Rect, vec } from '@shopify/react-native-skia';
import { Image } from 'expo-image';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { goalArt } from '../../content/catalogue';
import type { Lesson } from '../../content/schema';
import { useLayout } from '../../design/layout';
import { useEnter } from '../../design/motion';
import { Button, Clay, Txt } from '../../design/primitives';
import { colors } from '../../design/tokens';
import { Mascot } from '../mascot/Mascot';

/** Rough minutes for a lesson: a little under one per step, never less than three. */
export function lessonMinutes(lesson: Lesson) {
  return Math.max(3, Math.round(lesson.steps.length * 0.85));
}

/**
 * "Today's drawing": orange gradient with soft circles, the chip, the title in big white type,
 * steps and minutes, "Let's draw!", the goal sticker tilted −7° and the bunny waving at the edge.
 * Phones stack it vertically: art on top, words and button below.
 */
export function Hero({ lesson, onPress }: { lesson: Lesson; onPress: () => void }) {
  const { t } = useTranslation();
  const L = useLayout();
  const enter = useEnter();
  const [w, setW] = useState(0);
  const phone = !L.isTablet;
  const h = phone ? 0 : L.s(300);
  const r = phone ? 32 : L.s(40);
  const goal = goalArt(lesson.id);
  const meta = t(`home.meta.${lesson.level}`, { count: lesson.steps.length, minutes: lessonMinutes(lesson) });

  const face = (
    <View style={[StyleSheet.absoluteFill, { borderRadius: r, overflow: 'hidden' }]} pointerEvents="none">
      {w > 0 && (
        <Canvas style={StyleSheet.absoluteFill}>
          <Rect x={0} y={0} width={w} height={1000}>
            <LinearGradient start={vec(0, 0)} end={vec(w, w * 0.4)} colors={[colors.honey, '#FFA94A']} />
          </Rect>
        </Canvas>
      )}
      <View style={[styles.circle, { width: L.s(360), height: L.s(360), right: -L.s(60), top: -L.s(80), backgroundColor: 'rgba(255,255,255,0.18)' }]} />
      <View style={[styles.circle, { width: L.s(240), height: L.s(240), right: L.s(150), bottom: -L.s(120), backgroundColor: 'rgba(255,255,255,0.12)' }]} />
    </View>
  );

  const words = (
    <>
      <View style={[styles.chip, { height: phone ? 32 : L.s(36), paddingHorizontal: L.isTablet ? 16 : 14 }]}>
        <Txt variant="small" color="chipText" style={{ textTransform: 'uppercase', letterSpacing: 0.6 }} fit>{t('home.today')}</Txt>
      </View>
      <Txt
        variant="display"
        color="white"
        numberOfLines={2}
        style={{ marginTop: 14, fontSize: phone ? 40 : L.s(54), lineHeight: phone ? 44 : L.s(56), textShadowColor: 'rgba(160,80,10,0.25)', textShadowOffset: { width: 0, height: 3 }, textShadowRadius: 0 }}
      >
        {t(lesson.titleKey)}
      </Txt>
      <Txt variant="bodyBold" color="heroInk" style={{ marginTop: 6 }}>{meta}</Txt>
    </>
  );

  if (phone) {
    return (
      <Animated.View entering={enter(0)}>
        <Clay level="card" radius={r} hard={8} hardColor="#E5902F" bg={colors.honey} style={{ padding: 20, paddingTop: 0 }}>
          <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={StyleSheet.absoluteFill} pointerEvents="none" />
          {face}
          {/* The sticker on the left; the bunny stands at the right edge with her feet on the chip's
              line, so she is grounded rather than floating mid-card. */}
          <View style={styles.phoneArt}>
            {goal && <Image source={goal} style={styles.phoneGoal} contentFit="contain" />}
            <View style={styles.phoneBunny} pointerEvents="none">
              <Mascot pose="wave" size={176} />
            </View>
          </View>
          {words}
          <Button label={t('home.letsDraw')} onPress={onPress} testID="today-draw" style={{ marginTop: 18, alignSelf: 'stretch' }} />
        </Clay>
      </Animated.View>
    );
  }

  return (
    <Animated.View entering={enter(0)}>
      <Clay level="card" radius={r} hard={L.s(8)} hardColor="#E5902F" bg={colors.honey} style={{ height: h }}>
        <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={StyleSheet.absoluteFill} pointerEvents="none" />
        {face}
        <View style={{ position: 'absolute', left: L.s(40), top: L.s(38), width: Math.min(L.s(400), w * 0.52) }}>
          {words}
          <Button label={t('home.letsDraw')} onPress={onPress} testID="today-draw" style={{ marginTop: L.s(22), alignSelf: 'flex-start' }} />
        </View>
        {goal && (
          <Image
            source={goal}
            style={[styles.goal, { right: L.s(190), bottom: L.s(26), width: L.s(150) * 0.9, height: L.s(150) }]}
            contentFit="contain"
          />
        )}
        <View style={{ position: 'absolute', right: L.s(22), bottom: -L.s(6) }} pointerEvents="none">
          <Mascot pose="wave" size={L.s(330)} />
        </View>
      </Clay>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  circle: { position: 'absolute', borderRadius: 999 },
  chip: { alignSelf: 'flex-start', borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.85)', justifyContent: 'center' },
  goal: {
    position: 'absolute', transform: [{ rotate: '-7deg' }],
    shadowColor: '#783C00', shadowOpacity: 0.25, shadowRadius: 5, shadowOffset: { width: 0, height: 8 },
  },
  phoneArt: { height: 150, marginTop: 14, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', zIndex: 1 },
  phoneBunny: { marginRight: -18, marginBottom: -40 },
  phoneGoal: {
    width: 110, height: 120, marginLeft: 18, marginBottom: 6, transform: [{ rotate: '-7deg' }],
    shadowColor: '#783C00', shadowOpacity: 0.25, shadowRadius: 5, shadowOffset: { width: 0, height: 8 },
  },
});
