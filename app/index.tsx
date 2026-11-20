import { router } from 'expo-router';
import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { lessonsForTheme, todaysLesson } from '@/content/catalogue';
import { THEMES } from '@/content/themes';
import { useLayout } from '@/design/layout';
import { ScreenBackground } from '@/design/paper';
import { Txt } from '@/design/primitives';
import { Challenges } from '@/features/home/Challenges';
import { Hero } from '@/features/home/Hero';
import { HomeHeader } from '@/features/home/HomeHeader';
import { TabBar, tabBarSpace } from '@/features/home/TabBar';
import { WorldTile } from '@/features/home/WorldTile';
import { isUnlocked, useEntitlements } from '@/store/entitlements';
import { useApp } from '@/store/useApp';

export default function Home() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const L = useLayout();
  const today = todaysLesson();
  const owned = useEntitlements((s) => s.owned);
  const completed = useApp((s) => s.completed);
  const refreshChallenges = useApp((s) => s.refreshChallenges);
  useEffect(() => refreshChallenges(), [refreshChallenges]);

  // Content stays one centred column (the 820 pt reference) even on a landscape iPad.
  const maxW = L.isTablet ? L.s(820) - L.gutter * 2 : L.width;
  const innerW = Math.min(maxW, L.width - insets.left - insets.right - L.gutter * 2);
  const cols = L.isTablet ? 3 : 2;
  const gap = L.isTablet ? L.s(18) : 12;
  const tileW = (innerW - gap * (cols - 1)) / cols;
  const tileH = L.isTablet ? L.s(172) : Math.round(tileW * 0.92);

  return (
    <View style={styles.screen}>
      <ScreenBackground name="home" />
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + (L.isTablet ? L.s(12) : 8),
          paddingBottom: tabBarSpace(L.isTablet, L.s, insets.bottom) + (L.isTablet ? L.s(20) : 16),
          paddingHorizontal: L.gutter,
          alignItems: 'center',
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ width: innerW }}>
          <HomeHeader />
          <View style={{ height: L.isTablet ? L.s(24) : 34 }} />
          <Hero lesson={today} onPress={() => router.push(`/lesson/${today.id}`)} />

          <Txt variant="heading" style={{ marginTop: L.isTablet ? L.s(28) : 26, marginBottom: L.isTablet ? L.s(14) : 12, marginLeft: 4 }}>
            {t('home.pickWorld')}
          </Txt>
          <View style={[styles.grid, { gap }]}>
            {THEMES.map((theme, i) => {
              const lessons = lessonsForTheme(theme.id);
              // A world counts as locked once its free drawings are all done and the rest wait for a grown-up.
              const locked = lessons.every((l) => !isUnlocked(l, owned) || completed.includes(l.id)) && lessons.some((l) => !isUnlocked(l, owned));
              return (
                <WorldTile
                  key={theme.id}
                  theme={theme}
                  index={i}
                  count={lessons.length}
                  width={tileW}
                  height={tileH}
                  locked={locked}
                  onPress={() => router.push(`/theme/${theme.id}`)}
                />
              );
            })}
          </View>

          <View style={{ height: L.isTablet ? L.s(26) : 26 }} />
          <Challenges />
        </View>
      </ScrollView>
      <TabBar active="home" />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
});
