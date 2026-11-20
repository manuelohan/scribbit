import { Image } from 'expo-image';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';

import type { ThemeDef } from '../../content/themes';
import { Icon } from '../../design/icons';
import { useLayout } from '../../design/layout';
import { useEnter } from '../../design/motion';
import { Clay, PressableScale, Txt } from '../../design/primitives';
import { colors } from '../../design/tokens';

/** A tinted world tile with its 3D theme art. A locked world shows only a small white lock badge. */
export function WorldTile({ theme, width, height, index, count, locked, onPress }: {
  theme: ThemeDef; width: number; height: number; index: number; count: number; locked: boolean; onPress: () => void;
}) {
  const { t } = useTranslation();
  const L = useLayout();
  const enter = useEnter();
  const art = Math.min(height * 0.58, width * 0.62);
  const badge = L.isTablet ? L.s(40) : 34;
  return (
    <Animated.View entering={enter(index + 1)}>
      <PressableScale
        accessibilityLabel={locked ? t('a11y.lockedWorld', { name: t(theme.nameKey) }) : t(theme.nameKey)}
        testID={`theme-${theme.id}`}
        onPress={onPress}
      >
        <Clay level="tile" radius={L.isTablet ? L.s(30) : 26} bg={colors[theme.tile]} style={[styles.tile, { width, height, paddingBottom: L.isTablet ? L.s(16) : 12 }]}>
          <Image source={theme.art} style={[styles.art, { top: L.isTablet ? L.s(10) : 8, width: art * 1.25, height: art, marginLeft: -art * 0.625 }]} contentFit="contain" />
          <Txt variant="subheading" align="center" numberOfLines={1} fit style={{ alignSelf: 'stretch', paddingHorizontal: 10 }}>
            {t(theme.nameKey)}
          </Txt>
          <Txt variant="small" color="cocoaSoft" align="center" style={{ marginTop: 2 }} numberOfLines={1} fit>
            {t('home.drawings', { count })}
          </Txt>
          {locked && (
            <Clay level="chip" radius={badge / 2} hard={3} hardColor="rgba(0,0,0,0.08)" style={[styles.badge, { width: badge, height: badge, top: 12, right: 12 }]}>
              <Icon name="lock" size={badge * 0.55} />
            </Clay>
          )}
        </Clay>
      </PressableScale>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  tile: { alignItems: 'center', justifyContent: 'flex-end' },
  art: { position: 'absolute', left: '50%' },
  badge: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
});
