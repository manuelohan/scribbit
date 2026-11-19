import { Image } from 'expo-image';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';

import { stickerSource } from '../../content/stickers';
import { Icon, type IconName } from '../../design/icons';
import { liftShadow, PressableScale } from '../../design/primitives';
import { colors, radii, space, touch } from '../../design/tokens';
import type { Motion } from '../../engine/alive/rig';
import { SWATCHES, TOOLS, type Tool } from './tools';

const CELL = touch.child;

function Cell({ selected, label, onPress, children, testID, bg }: {
  selected: boolean; label: string; onPress: () => void; children: React.ReactNode; testID?: string; bg?: string;
}) {
  return (
    <PressableScale
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      testID={testID}
      onPress={onPress}
      style={[styles.cell, { backgroundColor: bg ?? colors.paper }, selected && styles.selected, liftShadow('rest')]}
    >
      {children}
    </PressableScale>
  );
}

/** Lays children out as a grid (tablet side rails) or a horizontal scroller (phones, portrait). */
function Rail({ columns, horizontal, children }: { columns: number; horizontal: boolean; children: React.ReactNode }) {
  if (horizontal) {
    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {children}
      </ScrollView>
    );
  }
  return <View style={[styles.grid, { width: columns * (CELL + space.sm) }]}>{children}</View>;
}

export function ToolRail({ tool, onTool, onUndo, canUndo, horizontal }: {
  tool: Tool; onTool: (t: Tool) => void; onUndo: () => void; canUndo: boolean; horizontal: boolean;
}) {
  const { t } = useTranslation();
  return (
    <Rail columns={2} horizontal={horizontal}>
      {TOOLS.map((x) => (
        <Cell key={x.id} selected={tool === x.id} label={t(x.labelKey)} onPress={() => onTool(x.id)} testID={`tool-${x.id}`}>
          <Icon name={x.icon} size={44} color={tool === x.id ? 'coral' : 'ink'} />
        </Cell>
      ))}
      <Cell selected={false} label={t('tool.undo')} onPress={onUndo} testID="tool-undo" bg={canUndo ? colors.paper : colors.cream}>
        <Icon name="undo" size={44} color={canUndo ? 'coral' : 'pencil'} />
      </Cell>
    </Rail>
  );
}

export function SwatchRail({ color, onColor, horizontal }: { color: string; onColor: (c: string) => void; horizontal: boolean }) {
  const { t } = useTranslation();
  return (
    <Rail columns={3} horizontal={horizontal}>
      {SWATCHES.map((c, i) => (
        <PressableScale
          key={c}
          accessibilityLabel={`${t('color.pick')} ${i + 1}`}
          accessibilityState={{ selected: color === c }}
          testID={`swatch-${i}`}
          onPress={() => onColor(c)}
          style={[styles.swatch, { backgroundColor: c }, color === c && styles.swatchOn]}
        />
      ))}
    </Rail>
  );
}

export function StickerRail({ stickers, selected, onPick, horizontal }: {
  stickers: string[]; selected: string; onPick: (s: string) => void; horizontal: boolean;
}) {
  const { t } = useTranslation();
  return (
    <Rail columns={3} horizontal={horizontal}>
      {stickers.map((s) => (
        <Cell key={s} selected={selected === s} label={t('tool.sticker')} onPress={() => onPick(s)}>
          <Image source={stickerSource(s)} style={{ width: CELL - 18, height: CELL - 18 }} contentFit="contain" />
        </Cell>
      ))}
    </Rail>
  );
}

const DANCES: { id: Motion; icon: IconName; labelKey: string }[] = [
  { id: 'bounce', icon: 'dance', labelKey: 'dance.bounce' },
  { id: 'sway', icon: 'music', labelKey: 'dance.sway' },
  { id: 'spin', icon: 'sparkles', labelKey: 'dance.spin' },
];

export function DanceRail({ motion, onMotion, horizontal }: { motion: Motion; onMotion: (m: Motion) => void; horizontal: boolean }) {
  const { t } = useTranslation();
  return (
    <Rail columns={1} horizontal={horizontal}>
      {DANCES.map((d) => (
        <Cell key={d.id} selected={motion === d.id} label={t(d.labelKey)} onPress={() => onMotion(d.id)} testID={`dance-${d.id}`} bg={colors.lilacSoft}>
          <Icon name={d.icon} size={44} color={motion === d.id ? 'lilac' : 'ink'} />
        </Cell>
      ))}
    </Rail>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, justifyContent: 'center' },
  row: { flexDirection: 'row', gap: space.sm, paddingHorizontal: space.md, paddingVertical: space.xs },
  cell: { width: CELL, height: CELL, borderRadius: radii.sm, alignItems: 'center', justifyContent: 'center' },
  selected: { borderWidth: 4, borderColor: colors.coral },
  swatch: { width: CELL, height: CELL, borderRadius: CELL / 2, borderWidth: 4, borderColor: colors.paper },
  swatchOn: { borderColor: colors.ink, transform: [{ scale: 1.06 }] },
});
