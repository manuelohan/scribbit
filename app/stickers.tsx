import { Image } from 'expo-image';
import { router } from 'expo-router';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { stickerSource } from '@/content/stickers';
import { useLayout } from '@/design/layout';
import { useEnter } from '@/design/motion';
import { ScreenBackground } from '@/design/paper';
import { Button, Card, SpeechBubble, Txt } from '@/design/primitives';
import { colors } from '@/design/tokens';
import { Challenges } from '@/features/home/Challenges';
import { TabBar, tabBarSpace } from '@/features/home/TabBar';
import { Mascot } from '@/features/mascot/Mascot';
import { useApp } from '@/store/useApp';

/** The sticker collection, with today's gentle challenges on top. */
export default function Stickers() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const L = useLayout();
  const enter = useEnter();
  const owned = useApp((s) => s.stickers);
  const innerW = Math.min(L.isTablet ? L.s(820) - L.gutter * 2 : L.width, L.width - L.gutter * 2);
  const cols = L.isTablet ? (L.isLandscape ? 6 : 5) : 3;
  const gap = L.isTablet ? L.s(16) : 12;
  const cell = (innerW - gap * (cols - 1)) / cols;

  return (
    <View style={styles.screen}>
      <ScreenBackground name="sticker" />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + (L.isTablet ? L.s(12) : 8), paddingBottom: tabBarSpace(L.isTablet, L.s, insets.bottom) + 20, alignItems: 'center' }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ width: innerW, gap: L.isTablet ? L.s(22) : 18 }}>
          <View style={styles.top}>
            <Txt variant="title" style={{ flex: 1 }} numberOfLines={1} fit>{t('stickers.title')}</Txt>
            <Mascot pose="cheer" size={L.isTablet ? L.s(110) : 80} style={{ marginBottom: -12 }} />
          </View>
          <Challenges />
          {owned.length === 0 ? (
            <View style={styles.empty}>
              <SpeechBubble tail="none" style={{ maxWidth: 460 }}>
                <Txt variant="subheading" align="center">{t('stickers.empty')}</Txt>
              </SpeechBubble>
              <Button label={t('home.letsDraw')} onPress={() => router.dismissTo('/')} />
            </View>
          ) : (
            <View style={[styles.grid, { gap }]}>
              {[...owned].reverse().map((s, i) => (
                <Animated.View key={s} entering={enter(i)}>
                  <Card radius={L.isTablet ? 26 : 20} style={[styles.cell, { width: cell, height: cell }]}>
                    <Image source={stickerSource(s)} style={{ width: cell * 0.8, height: cell * 0.8 }} contentFit="contain" />
                  </Card>
                </Animated.View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
      <TabBar active="stickers" testPrefix="stickers" />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  top: { flexDirection: 'row', alignItems: 'flex-end' },
  empty: { alignItems: 'center', gap: 20, paddingVertical: 24 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { alignItems: 'center', justifyContent: 'center' },
});
