import { Image } from 'expo-image';
import { router } from 'expo-router';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Icon } from '../../design/icons';
import { useLayout } from '../../design/layout';
import { Bar, Clay, Pill, RoundButton, Txt } from '../../design/primitives';
import { useApp } from '../../store/useApp';
import { useRewards } from '../rewards/useRewards';

const AVATAR = require('../../../assets/content/art/mascot/wave.png');

/** Bunny avatar, "Hi, {name}!", the level pill, the star count and the grown-ups lock. */
export function HomeHeader() {
  const { t } = useTranslation();
  const L = useLayout();
  const name = useApp((s) => s.childName);
  const r = useRewards();
  const av = L.isTablet ? L.s(68) : 52;
  const pillH = L.isTablet ? L.s(52) : 44;

  const hello = (
    <View style={{ flex: 1, minWidth: 0 }}>
      <Txt variant={L.isTablet ? 'heading' : 'subheading'} style={{ fontSize: L.isTablet ? L.s(34) : 26, lineHeight: L.isTablet ? L.s(38) : 30 }} numberOfLines={1} fit>
        {name ? t('home.hi', { name }) : t('home.hiThere')}
      </Txt>
      <Txt variant="caption" color="cocoaSoft" numberOfLines={1} fit>{t('home.prompt')}</Txt>
    </View>
  );
  const level = (
    <Pill art="trophy" height={pillH} accessibilityLabel={t('rewards.levelA11y', { level: r.level, n: r.inLevel, of: r.of })} testID="level-pill">
      <Txt variant="subheading" style={{ fontSize: pillH * 0.42 }} fit>{t('rewards.level', { level: r.level })}</Txt>
      <Bar value={r.inLevel / r.of} height={10} style={{ width: L.isTablet ? L.s(70) : 54 }} />
    </Pill>
  );
  const stars = (
    <Pill art="star" height={pillH} accessibilityLabel={t('rewards.starsA11y', { count: r.total })} testID="star-pill">
      <Txt variant="subheading" style={{ fontSize: pillH * 0.42 }}>{String(r.total)}</Txt>
    </Pill>
  );
  const lock = (
    <RoundButton label={t('home.grownups')} size={L.isTablet ? L.s(52) : 48} onPress={() => router.push('/gate?next=grownups')} testID="grownups-entry">
      <Icon name="lock" size={22} />
    </RoundButton>
  );
  const avatar = (
    <Clay level="chip" radius={av / 2} style={{ width: av, height: av }}>
      <View style={[StyleSheet.absoluteFill, { borderRadius: av / 2, overflow: 'hidden', alignItems: 'center' }]}>
        <Image source={AVATAR} style={{ width: av * 1.08, height: av * 1.6, marginTop: av * 0.04 }} contentFit="cover" contentPosition="top" />
      </View>
    </Clay>
  );

  if (!L.isTablet) {
    return (
      <View style={{ gap: 12 }}>
        <View style={styles.row}>
          {avatar}
          {hello}
          {lock}
        </View>
        <View style={[styles.row, { gap: 10 }]}>
          {level}
          {stars}
        </View>
      </View>
    );
  }
  return (
    <View style={[styles.row, { gap: L.s(16) }]}>
      {avatar}
      {hello}
      {level}
      {stars}
      {lock}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
