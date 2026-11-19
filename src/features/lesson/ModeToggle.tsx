import React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Icon } from '../../design/icons';
import { useLayout } from '../../design/layout';
import { liftShadow, PressableScale, Txt } from '../../design/primitives';
import { colors, radii, space, touch } from '../../design/tokens';

/** Paper or screen. Paper is the default: Scribbit is about drawing on real paper. */
export function ModeToggle({ mode, onChange }: { mode: 'paper' | 'screen'; onChange: (m: 'paper' | 'screen') => void }) {
  const { t } = useTranslation();
  const { isTablet } = useLayout();
  const item = (m: 'paper' | 'screen', icon: 'paper' | 'tablet', label: string) => {
    const on = mode === m;
    return (
      <PressableScale
        key={m}
        accessibilityRole="radio"
        accessibilityState={{ selected: on }}
        accessibilityLabel={label}
        testID={`mode-${m}`}
        onPress={() => onChange(m)}
        style={[styles.item, on && { backgroundColor: colors.coral }]}
      >
        <Icon name={icon} size={32} color={on ? 'paper' : 'ink'} />
        {isTablet && (
          <Txt variant="label" color={on ? 'paper' : 'ink'} fit style={{ marginLeft: space.xs, maxWidth: 150 }}>
            {label}
          </Txt>
        )}
      </PressableScale>
    );
  };
  return (
    <View style={[styles.wrap, liftShadow('rest')]} accessibilityRole="radiogroup">
      {item('paper', 'paper', t('lesson.onPaper'))}
      {item('screen', 'tablet', t('lesson.onScreen'))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', backgroundColor: colors.paper, borderRadius: radii.pill, padding: 6, gap: 4 },
  item: {
    flexDirection: 'row', alignItems: 'center', minHeight: touch.child - 12, minWidth: touch.child - 12,
    paddingHorizontal: space.md, borderRadius: radii.pill, justifyContent: 'center',
  },
});
