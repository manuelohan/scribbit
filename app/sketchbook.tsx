import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing, runOnJS, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { say } from '@/audio/narration';
import { sfx } from '@/audio/sfx';
import { lessonById } from '@/content/catalogue';
import { stickerSource } from '@/content/stickers';
import { Icon } from '@/design/icons';
import { useLayout } from '@/design/layout';
import { calmEnter, durations, springs, thud } from '@/design/motion';
import { BigButton, RoundButton, Sheet, SpeechBubble, Txt } from '@/design/primitives';
import { colors, radii, space } from '@/design/tokens';
import { Mascot } from '@/features/mascot/Mascot';
import { useApp } from '@/store/useApp';

export default function Sketchbook() {
  const { new: fresh, sticker, themeDone } = useLocalSearchParams<{ new?: string; sticker?: string; themeDone?: string }>();
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const L = useLayout();
  const reduce = useReducedMotion();
  const entries = useApp((s) => s.sketchbook);
  const [page, setPage] = useState(() => Math.max(0, entries.findIndex((e) => e.id === fresh)));
  const flip = useSharedValue(0);
  const fade = useSharedValue(1);
  const stamp = useSharedValue(sticker ? 0 : 1);

  useEffect(() => {
    if (!sticker) return;
    const t0 = setTimeout(() => {
      thud();
      sfx('stamp');
      if (reduce) stamp.value = withTiming(1, { duration: durations.fade });
      else stamp.value = withSequence(withTiming(1.4, { duration: 1 }), withSpring(0.92, springs.tap), withSpring(1, springs.tap));
      say(['stickers.new'], i18n.language);
    }, 500);
    return () => clearTimeout(t0);
  }, [sticker, reduce, stamp, i18n.language]);

  const turn = (dir: 1 | -1) => {
    const next = page + dir;
    if (next < 0 || next >= entries.length) return;
    sfx('page', 0.7);
    if (reduce) {
      fade.value = withSequence(
        withTiming(0, { duration: 110 }, () => runOnJS(setPage)(next)),
        withTiming(1, { duration: 110 }),
      );
      return;
    }
    flip.value = withTiming(dir * -90, { duration: durations.pageTurn / 2, easing: Easing.in(Easing.cubic) }, () => {
      runOnJS(setPage)(next);
      flip.value = dir * 90;
      flip.value = withTiming(0, { duration: durations.pageTurn / 2, easing: Easing.out(Easing.cubic) });
    });
  };

  const pageStyle = useAnimatedStyle(() => ({
    opacity: fade.value,
    transform: [{ perspective: 1200 }, { rotateY: `${flip.value}deg` }],
  }));
  const stampStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, stamp.value * 2),
    transform: [{ scale: stamp.value }, { rotate: `${(1 - Math.min(1, stamp.value)) * -8}deg` }],
  }));

  const entry = entries[page];
  const size = Math.min(L.width - L.gutter * 2 - (L.isTablet ? 220 : 0), L.height - insets.top - insets.bottom - 260);
  const stickerSrc = sticker ? stickerSource(sticker) : undefined;

  return (
    <View style={[styles.screen, { paddingTop: insets.top + space.sm, paddingBottom: insets.bottom + space.sm, paddingHorizontal: insets.left + L.gutter }]}>
      <View style={styles.top}>
        <RoundButton label={t('lesson.exit')} onPress={() => router.dismissTo('/')} testID="sketchbook-home">
          <Icon name="home" size={38} />
        </RoundButton>
        <Txt variant="title" style={{ flex: 1, marginLeft: space.md }} numberOfLines={1} fit>{t('sketchbook.title')}</Txt>
        {entries.length > 0 && <Txt variant="label" color="inkSoft">{t('sketchbook.page', { n: page + 1, total: entries.length })}</Txt>}
      </View>

      {!entry ? (
        <View style={styles.empty}>
          <Mascot pose="point" size={220} />
          <SpeechBubble tail="bottom" maxWidth={460}>
            <Txt variant="heading" align="center">{t('sketchbook.empty')}</Txt>
          </SpeechBubble>
          <BigButton label={t('home.letsDraw')} icon={<Icon name="pencil" size={32} />} onPress={() => router.dismissTo('/')} />
        </View>
      ) : (
        <View style={styles.book}>
          <RoundButton label={t('sketchbook.prev')} onPress={() => turn(-1)} disabled={page === 0} style={{ opacity: page === 0 ? 0.4 : 1 }} testID="page-prev">
            <Icon name="back" size={40} />
          </RoundButton>
          <Animated.View style={pageStyle}>
            <Sheet style={{ width: size, height: size, borderRadius: radii.lg, padding: space.lg }} seed={page + 3}>
              {entry.pictureUri ? (
                <Image source={{ uri: entry.pictureUri }} style={{ flex: 1 }} contentFit="contain" />
              ) : null}
              <Txt variant="label" color="inkSoft" align="center">{t(lessonById(entry.lessonId)?.titleKey ?? '')}</Txt>
            </Sheet>
          </Animated.View>
          <RoundButton label={t('sketchbook.nextPage')} onPress={() => turn(1)} disabled={page >= entries.length - 1} style={{ opacity: page >= entries.length - 1 ? 0.4 : 1 }} testID="page-next">
            <Icon name="next" size={40} />
          </RoundButton>
        </View>
      )}

      {themeDone && (
        <Animated.View entering={calmEnter} style={styles.themeDone}>
          <Txt variant="heading" align="center">{t('theme.complete', { theme: t(`theme.${themeDone}`) })}</Txt>
          <BigButton label={t('certificate.ask')} color="sun" icon={<Icon name="certificate" size={32} />}
            onPress={() => router.push(`/gate?next=certificate&theme=${themeDone}`)} testID="certificate-ask" />
        </Animated.View>
      )}

      {stickerSrc && (
        <Animated.View style={[styles.stamp, stampStyle]} pointerEvents="none">
          <Image source={stickerSrc} style={{ width: 170, height: 170 }} contentFit="contain" />
          <Txt variant="heading" color="coral" align="center">{t('stickers.new')}</Txt>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.lilacSoft },
  top: { flexDirection: 'row', alignItems: 'center' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.lg },
  book: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.md },
  stamp: { position: 'absolute', right: space.xl, bottom: space.xxl, alignItems: 'center' },
  themeDone: { alignItems: 'center', gap: space.sm, paddingBottom: space.md },
});
