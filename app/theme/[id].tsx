import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { say } from '@/audio/narration';
import { lessonsForTheme } from '@/content/catalogue';
import { themeById } from '@/content/themes';
import { Icon } from '@/design/icons';
import { useLayout } from '@/design/layout';
import { ScreenBackground } from '@/design/paper';
import { Bar, Button, Card, Pill, RoundButton, Txt } from '@/design/primitives';
import { lessonMinutes } from '@/features/home/Hero';
import { LessonCard } from '@/features/home/LessonCard';
import { Mascot } from '@/features/mascot/Mascot';
import { useEntitlements, isUnlocked } from '@/store/entitlements';
import { useApp } from '@/store/useApp';

export default function ThemeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const L = useLayout();
  const theme = themeById(id ?? '');
  const lessons = lessonsForTheme(id ?? '');
  const owned = useEntitlements((s) => s.owned);
  const completed = useApp((s) => s.completed);
  const stars = useApp((s) => s.stars);
  const [asking, setAsking] = useState(false);
  if (!theme) return null;

  const drawn = lessons.filter((l) => completed.includes(l.id)).length;
  const earned = lessons.reduce((a, l) => a + (stars[l.id] ?? 0), 0);
  const next = lessons.find((l) => isUnlocked(l, owned) && !completed.includes(l.id));
  const openGate = () => router.push(`/gate?next=paywall&theme=${theme.id}`);

  const maxW = L.isTablet ? L.s(820) - L.gutter * 2 : L.width;
  const innerW = Math.min(maxW, L.width - insets.left - insets.right - L.gutter * 2);
  const cols = L.isTablet ? 3 : 2;
  const gapX = L.isTablet ? L.s(22) : 14;
  const gapY = L.isTablet ? L.s(28) : 22;
  const cardW = (innerW - gapX * (cols - 1)) / cols;
  const cardH = L.isTablet ? L.s(226) : Math.round(cardW * 1.22);
  const barH = L.isTablet ? L.s(130) : 112;
  const barSpace = barH + (L.isTablet ? L.s(28) : 12) + insets.bottom;

  const askMode = asking || !next;
  const bar = (
    <Card radius={L.isTablet ? L.s(36) : 30} style={[styles.bar, { height: barH, paddingLeft: L.isTablet ? L.s(150) : 96, paddingRight: L.isTablet ? L.s(26) : 14 }]}>
      <View style={[styles.barBunny, { left: L.isTablet ? L.s(28) : 10 }]} pointerEvents="none">
        <Mascot pose={askMode && next === undefined && drawn === lessons.length ? 'cheer' : 'think'} size={L.isTablet ? L.s(176) : 124} />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Txt variant={L.isTablet ? 'heading' : 'subheading'} numberOfLines={3} style={L.isTablet ? { fontSize: L.s(26), lineHeight: L.s(30) } : { fontSize: 17, lineHeight: 21 }}>
          {asking || !next
            ? drawn === lessons.length ? t('world.allDone') : t('world.askLine', { theme: t(theme.nameKey) })
            : t('world.nextLine', { title: t(next.titleKey) })}
        </Txt>
        {!L.isTablet ? null : (
          <Txt variant="body" color="cocoaSoft" numberOfLines={1} fit style={{ marginTop: 4 }}>
            {asking || !next ? t('world.askSub') : t('world.ready', { meta: t(`home.meta.${next.level}`, { count: next.steps.length, minutes: lessonMinutes(next) }) })}
          </Txt>
        )}
      </View>
      {asking || !next ? (
        drawn === lessons.length ? null : (
          <Button kind="secondary" label={t('locked.ask')} icon={<Icon name="lock" size={22} />} onPress={openGate} testID="ask-grownup" size={L.isTablet ? 'lg' : 'md'} />
        )
      ) : (
        <Button label={t('home.letsDraw')} onPress={() => router.push(`/lesson/${next.id}`)} testID="world-draw" size={L.isTablet ? 'lg' : 'md'} />
      )}
    </Card>
  );

  return (
    <View style={styles.screen}>
      <ScreenBackground name="world" />
      <View style={{ paddingTop: insets.top + (L.isTablet ? L.s(12) : 8), paddingHorizontal: L.gutter, alignItems: 'center' }}>
        <View style={{ width: innerW }}>
          <View style={[styles.header, { gap: L.isTablet ? L.s(18) : 10 }]}>
            <RoundButton label={t('theme.back')} onPress={() => router.back()} testID="back" size={L.isTablet ? L.s(64) : 52}>
              <Icon name="back" size={26} />
            </RoundButton>
            <Image source={theme.art} style={{ height: L.isTablet ? L.s(96) : 64, width: L.isTablet ? L.s(110) : 70, marginVertical: -12 }} contentFit="contain" />
            <View style={{ flex: 1, minWidth: 0 }}>
              <Txt variant="title" numberOfLines={1} fit style={!L.isTablet ? { fontSize: 30, lineHeight: 34 } : undefined}>{t(theme.nameKey)}</Txt>
              <Txt variant="bodyBold" color="cocoaSoft" numberOfLines={1} fit style={{ marginTop: 4 }}>
                {t('world.progress', { n: drawn, total: lessons.length, stars: earned })}
              </Txt>
            </View>
            {L.isTablet && (
              <Pill art="star" accessibilityLabel={t('world.starsA11y', { n: earned, total: lessons.length * 3 })}>
                <Txt variant="subheading">{`${earned} / ${lessons.length * 3}`}</Txt>
              </Pill>
            )}
          </View>
          <Bar value={drawn / lessons.length} height={L.isTablet ? L.s(16) : 12} style={{ marginTop: L.isTablet ? L.s(22) : 14 }} />
        </View>
      </View>

      <ScrollView
        style={{ flex: 1, marginBottom: barSpace + (L.isTablet ? L.s(10) : 8) }}
        contentContainerStyle={{ alignItems: 'center', paddingTop: L.isTablet ? L.s(40) : 28, paddingBottom: L.isTablet ? L.s(20) : 16, paddingHorizontal: L.gutter }}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.grid, { width: innerW, columnGap: gapX, rowGap: gapY }]}>
          {lessons.map((lesson, i) => (
            <LessonCard
              key={lesson.id}
              lesson={lesson}
              index={i}
              width={cardW}
              height={cardH}
              locked={!isUnlocked(lesson, owned)}
              stars={stars[lesson.id] ?? 0}
              next={!asking && lesson.id === next?.id}
              onPress={() => router.push(`/lesson/${lesson.id}`)}
              onLockedPress={() => {
                setAsking(true);
                say(['locked.ask'], i18n.language);
              }}
            />
          ))}
        </View>
      </ScrollView>

      {/* The bar has its own space: the scroll view ends above it, so it never covers a card. */}
      <View style={[styles.barWrap, { bottom: (L.isTablet ? L.s(28) : 12) + insets.bottom, left: L.gutter, right: L.gutter }]}>
        <View style={{ width: innerW }}>{bar}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  barWrap: { position: 'absolute', alignItems: 'center' },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  barBunny: { position: 'absolute', bottom: 0 },
});
