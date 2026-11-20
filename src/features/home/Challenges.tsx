import React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { Art } from '../../design/art';
import { Icon } from '../../design/icons';
import { useLayout } from '../../design/layout';
import { useEnter } from '../../design/motion';
import { Bar, Card, Txt } from '../../design/primitives';
import { colors } from '../../design/tokens';
import { useRewards } from '../rewards/useRewards';

/** "Today's stickers": three gentle challenges with a bar, or a mint tick when done. No deadlines. */
export function Challenges() {
  const { t } = useTranslation();
  const L = useLayout();
  const enter = useEnter();
  const { challenges } = useRewards();
  return (
    <View style={{ gap: L.isTablet ? L.s(12) : 10 }}>
      <View style={styles.title}>
        <Txt variant="heading" style={{ fontSize: L.isTablet ? L.s(26) : 22, lineHeight: L.isTablet ? L.s(30) : 26 }}>{t('challenges.title')}</Txt>
        <Txt variant="caption" color="cocoaSoft" style={{ flexShrink: 1 }}>{t('challenges.noRush')}</Txt>
      </View>
      <View style={[styles.row, { flexDirection: L.isTablet ? 'row' : 'column', gap: L.isTablet ? L.s(14) : 12 }]}>
        {challenges.map((c, i) => {
          const label =
            c.kind === 'theme' ? t(`challenges.theme.${c.theme}`)
            : c.kind === 'colours' ? t('challenges.colours', { count: c.target })
            : t('challenges.finish', { count: c.target });
          return (
            <Animated.View key={c.id} entering={enter(8 + i)} style={L.isTablet ? { flex: 1 } : undefined}>
              <Card radius={26} style={styles.card} accessible accessibilityLabel={c.done ? t('challenges.doneA11y', { label }) : t('challenges.a11y', { label, n: c.progress, of: c.target })}>
                <Art name={c.art} size={L.isTablet ? L.s(58) : 52} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Txt variant="label" numberOfLines={2} style={{ lineHeight: 21 }}>{label}</Txt>
                  <Bar value={c.done ? 1 : c.progress / c.target} height={10} style={{ marginTop: 8 }} />
                </View>
                {c.done ? (
                  <View style={styles.tick}><Icon name="check" size={20} color="white" strokeWidth={3.2} /></View>
                ) : (
                  <Txt variant="label" color="cocoaSoft">{`${c.progress}/${c.target}`}</Txt>
                )}
              </Card>
            </Animated.View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { flexDirection: 'row', alignItems: 'baseline', gap: 10, flexWrap: 'wrap', paddingHorizontal: 4 },
  row: { alignItems: 'stretch' },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingHorizontal: 16, minHeight: 86 },
  tick: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
});
