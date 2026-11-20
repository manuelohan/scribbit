import { router } from 'expo-router';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { todaysLesson } from '../../content/catalogue';
import { Art, type ArtName } from '../../design/art';
import { Icon } from '../../design/icons';
import { useLayout } from '../../design/layout';
import { PressableScale, Txt } from '../../design/primitives';
import { colors } from '../../design/tokens';

export type Tab = 'home' | 'draw' | 'drawings' | 'stickers';

const TABS: { id: Tab; art?: ArtName; label: string }[] = [
  { id: 'home', label: 'tabs.home' },
  { id: 'draw', art: 'pencil', label: 'tabs.draw' },
  { id: 'drawings', art: 'camera', label: 'tabs.drawings' },
  { id: 'stickers', art: 'medal', label: 'tabs.stickers' },
];

/** Height the floating bar takes from the bottom of the screen (for scroll padding). */
export function tabBarSpace(isTablet: boolean, s: (n: number) => number, bottomInset: number) {
  return (isTablet ? s(92) + s(22) : 76 + 10) + bottomInset;
}

/**
 * Floating white tab bar: Home / Draw (today's drawing) / Drawings (the sketchbook of snapped
 * drawings) / Stickers, with 3D icons. The active tab sits on a honey pad.
 */
export function TabBar({ active, testPrefix = 'home' }: { active: Tab; testPrefix?: string }) {
  const { t } = useTranslation();
  const L = useLayout();
  const insets = useSafeAreaInsets();
  const h = L.isTablet ? L.s(92) : 76;
  const icon = L.isTablet ? L.s(52) : 42;

  const go = (tab: Tab) => {
    if (tab === active) return;
    if (tab === 'home') router.dismissTo('/');
    else if (tab === 'draw') router.push(`/lesson/${todaysLesson().id}`);
    else if (active === 'home') router.push(tab === 'drawings' ? '/sketchbook' : '/stickers');
    else router.replace(tab === 'drawings' ? '/sketchbook' : '/stickers');
  };
  const ids: Record<Tab, string> = {
    home: `${testPrefix}-home`, draw: 'tab-draw', drawings: 'sketchbook-entry', stickers: 'stickers-entry',
  };

  return (
    <View
      style={[styles.bar, { height: h, borderRadius: L.isTablet ? L.s(36) : 30, left: L.gutter, right: L.gutter, bottom: (L.isTablet ? L.s(22) : 10) + insets.bottom }]}
      accessibilityRole="tablist"
    >
      {TABS.map((tab) => {
        const on = tab.id === active;
        return (
          <PressableScale
            key={tab.id}
            onPress={() => go(tab.id)}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={t(tab.label)}
            testID={ids[tab.id]}
            style={styles.item}
          >
            <View style={[styles.pad, { width: icon * 1.46, height: icon }, on && { backgroundColor: colors.honeyPad }]}>
              {tab.art ? <Art name={tab.art} size={on ? icon * 0.82 : icon} style={{ opacity: on ? 1 : 0.85 }} /> : <Icon name="home" size={icon * 0.5} />}
            </View>
            <Txt variant="label" style={{ fontSize: L.isTablet ? L.s(15) : 14 }} numberOfLines={1} fit>{t(tab.label)}</Txt>
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute', backgroundColor: colors.white, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around',
    shadowColor: colors.clay, shadowOpacity: 0.18, shadowRadius: 20, shadowOffset: { width: 0, height: 14 },
  },
  item: { flex: 1, alignItems: 'center', gap: 2, paddingHorizontal: 4 },
  pad: { borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
