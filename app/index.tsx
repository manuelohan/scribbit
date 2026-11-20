import { router } from 'expo-router';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { todaysLesson } from '@/content/catalogue';
import { THEMES } from '@/content/themes';
import { Icon } from '@/design/icons';
import { useLayout } from '@/design/layout';
import { Pill, Txt } from '@/design/primitives';
import { colors, space, touch } from '@/design/tokens';
import { ThemeCard } from '@/features/home/ThemeCard';
import { TodayCard } from '@/features/home/TodayCard';
import { Mascot } from '@/features/mascot/Mascot';

export default function Home() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const L = useLayout();
  const today = todaysLesson();

  const gutter = L.gutter;
  const innerW = L.width - gutter * 2 - insets.left - insets.right;
  const gap = L.isTablet ? space.lg : space.md;

  // Layout: landscape tablet = hero left + 3×2 grid right; portrait = hero on top; phone = 2 columns.
  const landscape = L.isTablet && L.isLandscape;
  const cols = L.isTablet ? 3 : 2;
  const heroW = landscape ? innerW * 0.36 : innerW;
  const gridW = landscape ? innerW - heroW - gap * 1.5 : innerW;
  const cardW = (gridW - gap * (cols - 1)) / cols;
  const headerH = touch.child;
  const footerH = touch.child + space.md;
  const availH = L.height - insets.top - insets.bottom - headerH - footerH - space.lg * 2;
  const heroH = landscape ? availH : L.isTablet ? Math.min(340, availH * 0.38) : 430;
  const cardH = landscape
    ? (availH - gap) / 2
    : L.isTablet
      ? Math.min(cardW * 1.15, (availH - heroH - gap * 2) / 2)
      : cardW * 1.12;

  return (
    <View style={[styles.screen, { paddingTop: insets.top + space.sm, paddingLeft: insets.left + gutter, paddingRight: insets.right + gutter }]}>
      <View style={[styles.header, { height: headerH }]}>
        <View style={styles.brand}>
          <Txt variant="title">{t('app.name')}</Txt>
          <Icon name="pencil" size={34 * L.scale} color="sun" strokeWidth={4.6} />
        </View>
        <Pill
          label={t('home.grownups')}
          icon={<Icon name="lock" size={24} />}
          minHeight={touch.grownup}
          onPress={() => router.push('/gate?next=grownups')}
          testID="grownups-entry"
        />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.body, { flexDirection: landscape ? 'row' : 'column', gap }]}
        scrollEnabled={!L.isTablet}
        showsVerticalScrollIndicator={false}
      >
        <TodayCard
          lesson={today}
          width={heroW}
          height={heroH}
          horizontal={!landscape && L.isTablet}
          onPress={() => router.push(`/lesson/${today.id}`)}
        />
        <View style={[styles.grid, { width: gridW, gap }]}>
          {THEMES.map((theme, i) => (
            <ThemeCard key={theme.id} theme={theme} index={i} width={cardW} height={cardH} onPress={() => router.push(`/theme/${theme.id}`)} />
          ))}
        </View>
      </ScrollView>

      <View style={[styles.footer, { height: footerH, marginBottom: insets.bottom + space.sm }]}>
        <Pill label={t('home.sketchbook')} icon={<Icon name="book" size={32} color="coral" />} onPress={() => router.push('/sketchbook')} testID="sketchbook-entry" />
        {/* The bunny waves from the footer, never over the cards or the hero button. */}
        {L.isTablet && (
          <View style={styles.mascot} pointerEvents="none">
            <Mascot pose="wave" size={footerH} />
          </View>
        )}
        <Pill label={t('home.stickers')} icon={<Icon name="sticker" size={32} color="lilac" />} onPress={() => router.push('/stickers')} testID="stickers-entry" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  body: { paddingVertical: space.lg, alignItems: 'flex-start' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  mascot: { alignSelf: 'flex-end', marginBottom: -space.sm },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: space.md, backgroundColor: colors.cream },
});
