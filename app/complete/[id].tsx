import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring, withTiming, ZoomIn,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { say } from '@/audio/narration';
import { sfx } from '@/audio/sfx';
import { lessonById } from '@/content/catalogue';
import { stickerSource } from '@/content/stickers';
import { Art } from '@/design/art';
import { useLayout } from '@/design/layout';
import { thud } from '@/design/motion';
import { Bar, Button, Card, Txt } from '@/design/primitives';
import { colors } from '@/design/tokens';
import { Confetti } from '@/engine/alive/Confetti';
import { Sunburst } from '@/features/complete/Sunburst';
import { Mascot } from '@/features/mascot/Mascot';
import { levelFor, totalStars } from '@/features/rewards/progress';
import { useApp } from '@/store/useApp';

/** One star dropping in on a spring (a fade under Reduce Motion). */
function LandingStar({ size, delay, rotate, lift }: { size: number; delay: number; rotate: number; lift: number }) {
  const reduce = useReducedMotion();
  const s = useSharedValue(0);
  useEffect(() => {
    s.value = reduce ? withDelay(delay, withTiming(1, { duration: 220 })) : withDelay(delay, withSpring(1, { damping: 14, stiffness: 180, mass: 0.9 }));
    const t = setTimeout(() => sfx('pop', 0.6), delay + 120);
    return () => clearTimeout(t);
  }, [reduce, delay, s]);
  const anim = useAnimatedStyle(() =>
    reduce
      ? { opacity: s.value }
      : { opacity: Math.min(1, s.value * 2), transform: [{ translateY: (1 - s.value) * -60 }, { scale: 0.4 + 0.6 * s.value }, { rotate: `${rotate}deg` }] },
  );
  return (
    <Animated.View style={[{ marginBottom: lift }, anim]}>
      <Art name="star" size={size} />
    </Animated.View>
  );
}

/**
 * The new sticker flips in once the stars have landed: a flat scaleX flip, not a 3D rotateY with
 * perspective, which can make neighbouring layers glitch on real iPhones.
 */
function StickerFlip({ source, size }: { source: number | undefined; size: number }) {
  const reduce = useReducedMotion();
  const f = useSharedValue(reduce ? 1 : 0);
  const o = useSharedValue(0);
  useEffect(() => {
    o.value = withDelay(1300, withTiming(1, { duration: 200 }));
    if (!reduce) f.value = withDelay(1300, withSpring(1, { damping: 15, stiffness: 160 }));
    const t = setTimeout(thud, 1350);
    return () => clearTimeout(t);
  }, [reduce, f, o]);
  const anim = useAnimatedStyle(() => ({ opacity: o.value, transform: [{ scaleX: Math.max(0.02, f.value) }] }));
  return (
    <Animated.View style={anim}>
      {source ? <Image source={source} style={{ width: size, height: size }} contentFit="contain" /> : <Art name="medal" size={size} />}
    </Animated.View>
  );
}

/**
 * Drawing complete: sunburst and confetti, three stars landing, the drawing as a taped polaroid,
 * the bunny cheering, and the reward card (+N stars, the level bar filling, the new sticker).
 */
export default function Complete() {
  const { id, gained: gainedParam, sticker, themeDone } = useLocalSearchParams<{ id: string; gained?: string; sticker?: string; themeDone?: string }>();
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const L = useLayout();
  const entry = useApp((s) => s.sketchbook.find((e) => e.id === id));
  const name = useApp((s) => s.childName);
  const stars = useApp((s) => s.stars);
  const lesson = lessonById(entry?.lessonId ?? '');
  const [confetti, setConfetti] = useState(0);
  const reduce = useReducedMotion();

  const gained = Number(gainedParam ?? 0) || 0;
  const total = totalStars(stars);
  const now = levelFor(total);
  const before = levelFor(Math.max(0, total - gained));
  const barFrom = before.level === now.level ? before.inLevel / before.of : 0;

  useEffect(() => {
    if (!reduce) setConfetti(1);
    sfx('happy');
    say(sticker ? ['mascot.great', 'stickers.new'] : ['mascot.great'], i18n.language);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Positions follow the 820 × 1180 reference, scaled to fit and centred.
  const k = L.isTablet ? Math.min(L.width / 820, L.height / 1180) : Math.min(L.width / 560, (L.height - insets.top) / 1180);
  const top = insets.top + Math.max(0, (L.height - insets.top - insets.bottom - 1180 * k) / 2) - (L.isTablet ? 0 : 6);
  const y = (n: number) => top + n * k;
  const polaroidW = 420 * k;
  const polaroidH = 470 * k;
  const cardW = Math.min(L.width - L.gutter * 2, 740 * Math.max(k, 1));
  const lessonTitle = lesson ? t(lesson.titleKey) : '';
  const stickerSrc = sticker ? stickerSource(sticker) : undefined;
  const stickerName = sticker?.startsWith('l:') ? lessonTitle : sticker ? t(`sticker.${sticker.slice(2)}`) : '';

  const toSketchbook = () => {
    const q = new URLSearchParams({ new: id ?? '' });
    if (themeDone) q.set('themeDone', themeDone);
    router.replace(`/sketchbook?${q.toString()}`);
  };

  return (
    <View style={styles.screen}>
      <Sunburst width={L.width} height={L.height} centerY={y(560)} />

      <Animated.View entering={reduce ? undefined : ZoomIn.springify().damping(12)} style={[styles.center, { top: y(46) }]}>
        <Txt
          variant="display"
          color="white"
          align="center"
          numberOfLines={1}
          fit
          style={{ fontSize: 66 * k, lineHeight: 74 * k, maxWidth: L.width - L.gutter * 2, textShadowColor: '#E5902F', textShadowOffset: { width: 0, height: 5 * k }, textShadowRadius: 0 }}
        >
          {t('complete.title')}
        </Txt>
      </Animated.View>

      <View style={[styles.center, styles.stars, { top: y(156), gap: 10 * k }]} accessible accessibilityLabel={t('rewards.starsA11y', { count: 3 })}>
        <LandingStar size={112 * k} delay={350} rotate={-12} lift={0} />
        <LandingStar size={156 * k} delay={600} rotate={0} lift={22 * k} />
        <LandingStar size={112 * k} delay={850} rotate={12} lift={0} />
      </View>

      <View style={{ position: 'absolute', top: y(372), left: L.width / 2 - polaroidW / 2, width: polaroidW, height: polaroidH, transform: [{ rotate: '-3deg' }] }}>
        <Card radius={18 * k} hard={8 * k} hardColor="rgba(176,116,18,0.25)" style={{ flex: 1, padding: 18 * k, paddingBottom: 0 }}>
          <View style={[styles.photo, { height: 380 * k, borderRadius: 10 * k }]}>
            {entry?.pictureUri ? <Image source={{ uri: entry.pictureUri }} style={StyleSheet.absoluteFill} contentFit="contain" /> : null}
          </View>
          <Txt variant="subheading" align="center" numberOfLines={1} fit style={{ marginTop: 14 * k, fontSize: Math.max(17, 24 * k) }}>
            {lessonTitle}
            {name ? <Txt variant="body" color="cocoaSoft" style={{ fontSize: Math.max(15, 18 * k) }}>{`  ${t('complete.by', { name })}`}</Txt> : null}
          </Txt>
        </Card>
        <View style={[styles.tape, { left: -30 * k, top: -14 * k, width: 120 * k, height: 36 * k, backgroundColor: 'rgba(255,236,170,0.85)', transform: [{ rotate: '-28deg' }] }]} />
        <View style={[styles.tape, { right: -30 * k, top: -14 * k, width: 120 * k, height: 36 * k, backgroundColor: 'rgba(200,230,255,0.85)', transform: [{ rotate: '28deg' }] }]} />
      </View>

      <View style={{ position: 'absolute', left: 24 * k, top: y(610) }} pointerEvents="none">
        <Mascot pose="cheer" size={250 * k} />
      </View>

      <View style={[styles.center, { top: y(878) }]}>
        <Card radius={L.isTablet ? 34 : 26} style={[styles.reward, { width: cardW, minHeight: L.isTablet ? 118 * k : 96, gap: L.isTablet ? 18 : 10, paddingHorizontal: L.isTablet ? 24 : 12 }]}>
          <View style={[styles.plus, { height: L.isTablet ? 64 * k : 52 }]} accessible accessibilityLabel={t('complete.plusA11y', { count: gained })}>
            <Art name="star" size={L.isTablet ? 48 * k : 36} />
            <Txt variant="heading" style={{ fontSize: L.isTablet ? 28 * k : 22 }}>{`+${gained}`}</Txt>
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <View style={styles.levelRow}>
              <Txt variant="label" numberOfLines={1} fit style={{ flex: 1, fontSize: L.isTablet ? 20 * k : 16 }}>
                {`${t('rewards.level', { level: now.level })} · ${t(now.nameKey)}`}
              </Txt>
              <Txt variant="label" color="cocoaSoft" style={{ fontSize: L.isTablet ? 18 * k : 15 }}>{`${now.inLevel} / ${now.of}`}</Txt>
            </View>
            <Bar value={now.inLevel / now.of} from={barFrom} height={L.isTablet ? 16 : 12} style={{ marginTop: 10 }} />
          </View>
          {stickerSrc && (
            <View style={[styles.sticker, { paddingLeft: L.isTablet ? 16 : 8 }]}>
              <StickerFlip source={stickerSrc} size={L.isTablet ? 64 * k : 46} />
              {L.isTablet && (
                <View style={{ maxWidth: 170 * k }}>
                  <Txt variant="small" color="cocoaSoft" style={{ textTransform: 'uppercase', letterSpacing: 0.6 }} numberOfLines={1} fit>{t('complete.newSticker')}</Txt>
                  <Txt variant="label" numberOfLines={2} style={{ fontSize: 19 * k }}>{stickerName}</Txt>
                </View>
              )}
            </View>
          )}
        </Card>
      </View>

      <View style={[styles.buttons, { left: L.gutter, right: L.gutter, bottom: Math.max(insets.bottom + 10, L.height - y(1180 - 46)), gap: L.isTablet ? 16 : 10 }]}>
        <Button kind="secondary" label={t('complete.sketchbook')} onPress={toSketchbook} testID="complete-sketchbook" style={{ flex: 1 }} size={L.isTablet ? 'lg' : 'md'} />
        <Button label={t('complete.keepDrawing')} onPress={() => router.dismissTo(lesson ? `/theme/${lesson.theme}` : '/')} testID="complete-keep" style={{ flex: 1.5 }} size={L.isTablet ? 'lg' : 'md'} />
      </View>

      {confetti > 0 && <Confetti trigger={confetti} width={L.width} height={L.height} />}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.honey },
  center: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  stars: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end' },
  photo: { backgroundColor: colors.paper, overflow: 'hidden' },
  tape: { position: 'absolute' },
  reward: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  plus: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 8, paddingRight: 18, borderRadius: 999, backgroundColor: colors.honeyGlow },
  levelRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  sticker: { flexDirection: 'row', alignItems: 'center', gap: 8, borderLeftWidth: 3, borderLeftColor: colors.trackDot, borderStyle: 'dashed' },
  buttons: { position: 'absolute', flexDirection: 'row' },
});
