import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing, runOnJS, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { sfx } from '@/audio/sfx';
import { lessonById } from '@/content/catalogue';
import { Art } from '@/design/art';
import { Icon } from '@/design/icons';
import { useLayout } from '@/design/layout';
import { calmEnter, durations } from '@/design/motion';
import { ScreenBackground } from '@/design/paper';
import { Button, Card, RoundButton, SpeechBubble, Txt } from '@/design/primitives';
import { colors } from '@/design/tokens';
import { TabBar, tabBarSpace } from '@/features/home/TabBar';
import { Mascot } from '@/features/mascot/Mascot';
import { useApp } from '@/store/useApp';

/** The child's drawings, one polaroid per page; pages turn like a book. */
export default function Sketchbook() {
  const { new: fresh, themeDone } = useLocalSearchParams<{ new?: string; themeDone?: string }>();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const L = useLayout();
  const reduce = useReducedMotion();
  const entries = useApp((s) => s.sketchbook);
  const name = useApp((s) => s.childName);
  const [page, setPage] = useState(() => Math.max(0, entries.findIndex((e) => e.id === fresh)));
  // 0 = page flat, 1 = page edge-on. A flat (2D) turn: the old page narrows to its edge, the new one
  // opens out. A 3D rotateY with perspective left half the screen unpainted on iPhone near 90 degrees.
  const flip = useSharedValue(0);
  const side = useSharedValue(1);
  const fade = useSharedValue(1);
  // One turn at a time: a second tap mid-turn used to interrupt the animation and skip pages.
  const turning = useRef(false);
  const done = () => {
    turning.current = false;
  };

  const turn = (dir: 1 | -1) => {
    const next = page + dir;
    if (turning.current || next < 0 || next >= entries.length) return;
    turning.current = true;
    sfx('page', 0.7);
    if (reduce) {
      fade.value = withSequence(
        withTiming(0, { duration: 110 }, () => runOnJS(setPage)(next)),
        withTiming(1, { duration: 110 }, () => runOnJS(done)()),
      );
      return;
    }
    side.value = dir;
    flip.value = withTiming(1, { duration: durations.pageTurn / 2, easing: Easing.in(Easing.cubic) }, () => {
      runOnJS(setPage)(next);
      side.value = -dir;
      flip.value = withTiming(0, { duration: durations.pageTurn / 2, easing: Easing.out(Easing.cubic) }, () => runOnJS(done)());
    });
  };

  // Swiping the page turns it, as children expect (right to left = next page).
  const swipe = Gesture.Pan()
    .runOnJS(true)
    .activeOffsetX([-24, 24])
    .failOffsetY([-30, 30])
    .onEnd((e) => {
      if (e.translationX < -60 || e.velocityX < -500) turn(1);
      else if (e.translationX > 60 || e.velocityX > 500) turn(-1);
    });

  const pageStyle = useAnimatedStyle(() => ({
    opacity: fade.value * (1 - flip.value * 0.25),
    transform: [
      { translateX: -side.value * flip.value * 24 },
      { scaleX: 1 - flip.value * 0.97 },
      { skewY: `${side.value * flip.value * 6}deg` },
      { rotate: '-2deg' },
    ],
  }));

  const entry = entries[page];
  const headTop = insets.top + (L.isTablet ? L.s(12) : 8);
  const bottom = tabBarSpace(L.isTablet, L.s, insets.bottom) + (themeDone ? (L.isTablet ? 110 : 96) : 0);
  const navW = L.isTablet ? L.s(64) : 52;
  const size = Math.min(
    L.width - L.gutter * 2 - (navW + 16) * 2,
    L.height - headTop - (L.isTablet ? L.s(80) : 64) - bottom - (L.isTablet ? L.s(110) : 70),
  );
  const title = entry ? t(lessonById(entry.lessonId)?.titleKey ?? '') : '';

  return (
    <View style={styles.screen}>
      <ScreenBackground name="sticker" />
      <View style={[styles.top, { paddingTop: headTop, paddingHorizontal: L.gutter }]}>
        <Txt variant="title" style={{ flex: 1 }} numberOfLines={1} fit>{t('sketchbook.title')}</Txt>
        {entries.length > 0 && <Txt variant="label" color="cocoaSoft">{t('sketchbook.page', { n: page + 1, total: entries.length })}</Txt>}
      </View>

      {!entry ? (
        <View style={[styles.empty, { paddingBottom: bottom }]}>
          <Mascot pose="pencil" size={L.isTablet ? 240 : 180} />
          <SpeechBubble tail="topLeft" style={{ maxWidth: 460 }}>
            <Txt variant="subheading" align="center">{t('sketchbook.empty')}</Txt>
          </SpeechBubble>
          <Button label={t('home.letsDraw')} onPress={() => router.dismissTo('/')} />
        </View>
      ) : (
        <GestureDetector gesture={swipe}>
        <View style={[styles.book, { paddingBottom: bottom, gap: 16 }]}>
          <RoundButton label={t('sketchbook.prev')} size={navW} onPress={() => turn(-1)} disabled={page === 0} testID="page-prev">
            <Icon name="back" size={26} />
          </RoundButton>
          <Animated.View style={pageStyle}>
            <Card radius={18} hard={8} hardColor="rgba(176,116,18,0.25)" style={{ width: size, padding: 16, paddingBottom: 12 }}>
              <View style={[styles.photo, { height: size - 32 }]}>
                {entry.pictureUri ? <Image source={{ uri: entry.pictureUri }} style={StyleSheet.absoluteFill} contentFit="contain" /> : null}
              </View>
              <Txt variant="subheading" align="center" numberOfLines={1} fit style={{ marginTop: 10 }}>
                {title}
                {name ? <Txt variant="body" color="cocoaSoft">{`  ${t('complete.by', { name })}`}</Txt> : null}
              </Txt>
            </Card>
          </Animated.View>
          <RoundButton label={t('sketchbook.nextPage')} size={navW} onPress={() => turn(1)} disabled={page >= entries.length - 1} testID="page-next">
            <Icon name="next" size={26} />
          </RoundButton>
        </View>
        </GestureDetector>
      )}

      {entry && L.isTablet && (
        <View style={{ position: 'absolute', left: L.gutter - 6, bottom: tabBarSpace(L.isTablet, L.s, insets.bottom) + 8 }} pointerEvents="none">
          <Mascot pose="draw" size={L.s(150)} />
        </View>
      )}

      {themeDone && (
        <Animated.View entering={calmEnter} style={[styles.themeDone, { left: L.gutter, right: L.gutter, bottom: tabBarSpace(L.isTablet, L.s, insets.bottom) + 12 }]}>
          <Card radius={28} style={styles.themeCard}>
            <Art name="trophy" size={56} />
            <Txt variant="label" style={{ flex: 1 }} numberOfLines={2}>{t('theme.complete', { theme: t(`theme.${themeDone}`) })}</Txt>
            <Button kind="secondary" size="md" label={t('certificate.ask')} icon={<Icon name="lock" size={20} />}
              onPress={() => router.push(`/gate?next=certificate&theme=${themeDone}`)} testID="certificate-ask" />
          </Card>
        </Animated.View>
      )}

      <TabBar active="drawings" testPrefix="sketchbook" />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20, paddingHorizontal: 24 },
  book: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  photo: { backgroundColor: colors.paper, borderRadius: 10, overflow: 'hidden' },
  themeDone: { position: 'absolute' },
  themeCard: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 16 },
});
