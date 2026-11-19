import { Image } from 'expo-image';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { useEnter } from '../../design/motion';
import { liftShadow, PencilOutline, PressableScale, Txt } from '../../design/primitives';
import { colors, radii, space } from '../../design/tokens';
import type { ThemeDef } from '../../content/themes';

export function ThemeCard({ theme, width, height, index, onPress }: {
  theme: ThemeDef; width: number; height: number; index: number; onPress: () => void;
}) {
  const { t } = useTranslation();
  const enter = useEnter();
  const art = Math.min(width * 0.78, height * 0.6);
  return (
    <Animated.View entering={enter(index + 1)}>
      <PressableScale
        accessibilityLabel={t(theme.nameKey)}
        testID={`theme-${theme.id}`}
        onPress={onPress}
        style={[styles.card, { width, height, backgroundColor: colors[theme.card] }, liftShadow('rest')]}
      >
        <Image source={theme.art} style={{ width: art, height: art }} contentFit="contain" />
        <View style={styles.label}>
          <Txt variant="heading" align="center" fit>
            {t(theme.nameKey)}
          </Txt>
        </View>
        <PencilOutline radius={radii.md} seed={index + 4} opacity={0.3} />
      </PressableScale>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radii.md, alignItems: 'center', justifyContent: 'center', padding: space.sm },
  label: { alignSelf: 'stretch', paddingHorizontal: space.xs, marginTop: space.xs },
});
