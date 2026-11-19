import { Image } from 'expo-image';
import { router } from 'expo-router';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { stickerSource } from '@/content/stickers';
import { Icon } from '@/design/icons';
import { useLayout } from '@/design/layout';
import { useEnter } from '@/design/motion';
import { BigButton, liftShadow, RoundButton, SpeechBubble, Txt } from '@/design/primitives';
import { colors, radii, space } from '@/design/tokens';
import { Mascot } from '@/features/mascot/Mascot';
import { useApp } from '@/store/useApp';

export default function Stickers() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const L = useLayout();
  const enter = useEnter();
  const owned = useApp((s) => s.stickers);
  const cols = L.isTablet ? (L.isLandscape ? 7 : 5) : 3;
  const cell = (L.width - L.gutter * 2 - space.md * (cols - 1)) / cols;

  return (
    <View style={[styles.screen, { paddingTop: insets.top + space.sm, paddingHorizontal: insets.left + L.gutter }]}>
      <View style={styles.top}>
        <RoundButton label={t('lesson.exit')} onPress={() => router.dismissTo('/')} testID="stickers-home">
          <Icon name="home" size={38} />
        </RoundButton>
        <Txt variant="title" style={{ flex: 1, marginLeft: space.md }} numberOfLines={1} fit>{t('stickers.title')}</Txt>
      </View>
      {owned.length === 0 ? (
        <View style={styles.empty}>
          <Mascot pose="wave" size={220} />
          <SpeechBubble tail="bottom" maxWidth={460}>
            <Txt variant="heading" align="center">{t('stickers.empty')}</Txt>
          </SpeechBubble>
          <BigButton label={t('home.letsDraw')} icon={<Icon name="pencil" size={32} />} onPress={() => router.dismissTo('/')} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={[styles.grid, { gap: space.md, paddingBottom: insets.bottom + space.xl }]}>
          {[...owned].reverse().map((s, i) => (
            <Animated.View key={s} entering={enter(i)} style={[styles.cell, { width: cell, height: cell }, liftShadow('rest')]}>
              <Image source={stickerSource(s)} style={{ width: cell * 0.82, height: cell * 0.82 }} contentFit="contain" />
            </Animated.View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.sunSoft },
  top: { flexDirection: 'row', alignItems: 'center', marginBottom: space.md },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.lg },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { backgroundColor: colors.paper, borderRadius: radii.md, alignItems: 'center', justifyContent: 'center' },
});
