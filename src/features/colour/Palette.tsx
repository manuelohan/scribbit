import { Image } from 'expo-image';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';

import { stickerSource } from '../../content/stickers';
import { Art } from '../../design/art';
import { useLayout } from '../../design/layout';
import { softTap, springs } from '../../design/motion';
import { Card, ChipButton, Txt } from '../../design/primitives';
import { colors } from '../../design/tokens';
import type { Motion } from '../../engine/alive/rig';
import { SIZES, SWATCHES, TOOLS, type Tool } from './tools';

/** A colour dot that scale-pops when picked; the chosen one gets a white ring and a coral ring. */
function Swatch({ c, i, on, d, onPress }: { c: string; i: number; on: boolean; d: number; onPress: () => void }) {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const s = useSharedValue(on ? 1.08 : 1);
  useEffect(() => {
    if (reduce) s.value = withTiming(on ? 1.08 : 1, { duration: 120 });
    else s.value = on ? withSequence(withSpring(1.22, springs.tap), withSpring(1.08, springs.tap)) : withSpring(1, springs.tap);
  }, [on, reduce, s]);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <Pressable onPress={() => { softTap(); onPress(); }} accessibilityRole="radio" accessibilityState={{ selected: on }}
      accessibilityLabel={`${t('color.pick')} ${i + 1}`} testID={`swatch-${i}`} hitSlop={4}>
      <Animated.View
        style={[
          { width: d, height: d, borderRadius: d / 2, backgroundColor: c },
          on
            ? { borderWidth: Math.round(d * 0.11), borderColor: colors.white, outlineWidth: Math.round(d * 0.09), outlineColor: colors.coral, outlineStyle: 'solid' }
            : { borderBottomWidth: 5, borderBottomColor: 'rgba(0,0,0,0.12)' },
          anim,
        ]}
      />
    </Pressable>
  );
}

/** Ten colour dots and the 3D tools (selected tool on a grape pad), plus the child's stickers. */
export function PaletteCard({ color, onColor, tool, onTool, stickers, sticker, onSticker }: {
  color: string; onColor: (c: string) => void; tool: Tool | null; onTool: (t: Tool) => void;
  stickers: string[]; sticker: string; onSticker: (s: string) => void;
}) {
  const { t } = useTranslation();
  const L = useLayout();
  const d = L.isTablet ? L.s(46) : 28;
  // Seven tools share the row: the slots shrink to fit a narrow phone or the landscape rail.
  const [rowW, setRowW] = useState(0);
  const maxSlot = L.isTablet ? L.s(96) : 54;
  const slotW = rowW > 0 ? Math.min(maxSlot, Math.floor(rowW / TOOLS.length)) : maxSlot;
  const art = Math.min(L.isTablet ? L.s(70) : 44, slotW * 0.84);
  return (
    <Card radius={L.isTablet ? L.s(36) : 26} style={{ paddingVertical: L.isTablet ? L.s(22) : 14, paddingHorizontal: L.isTablet ? L.s(26) : 12 }}>
      {tool === 'sticker' ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingVertical: 2 }}>
          {stickers.map((s) => (
            <Pressable key={s} onPress={() => { softTap(); onSticker(s); }} accessibilityRole="radio" accessibilityState={{ selected: s === sticker }}
              accessibilityLabel={t('tool.sticker')} style={[styles.sticker, { width: d * 1.3, height: d * 1.3 }, s === sticker && styles.stickerOn]}>
              <Image source={stickerSource(s)} style={{ width: d * 1.1, height: d * 1.1 }} contentFit="contain" />
            </Pressable>
          ))}
        </ScrollView>
      ) : (
        <View style={styles.swatches} accessibilityRole="radiogroup">
          {SWATCHES.map((c, i) => <Swatch key={c} c={c} i={i} on={c === color} d={d} onPress={() => onColor(c)} />)}
        </View>
      )}
      <View style={[styles.tools, { marginTop: L.isTablet ? L.s(14) : 10 }]} accessibilityRole="radiogroup"
        onLayout={(e) => setRowW(e.nativeEvent.layout.width)}>
        {TOOLS.map((x) => {
          const on = tool === x.id;
          return (
            <Pressable key={x.id} onPress={() => { softTap(); onTool(x.id); }} accessibilityRole="radio" accessibilityState={{ selected: on }}
              accessibilityLabel={t(x.labelKey)} testID={`tool-${x.id}`}
              style={[styles.tool, { width: slotW, borderRadius: L.isTablet ? 24 : 16 }, on && styles.toolOn]}>
              <Art name={x.art} size={on ? art * 1.12 : art} style={on ? { transform: [{ rotate: '-10deg' }, { translateY: -4 }] } : undefined} />
              {L.isTablet && <Txt variant="label" style={{ fontSize: L.s(16) }} numberOfLines={1} fit>{t(x.labelKey)}</Txt>}
            </Pressable>
          );
        })}
      </View>
    </Card>
  );
}

/** Thin, middle and thick: three dots in the paint colour on a white pill. */
export function SizePicker({ size, onSize, color }: { size: number; onSize: (i: number) => void; color: string }) {
  const { t } = useTranslation();
  const L = useLayout();
  const slot = L.isTablet ? L.s(56) : 44;
  return (
    <View style={[styles.sizes, { height: slot, borderRadius: slot / 2, paddingHorizontal: L.isTablet ? L.s(6) : 4 }]} accessibilityRole="radiogroup">
      {SIZES.map((_, i) => {
        const on = i === size;
        const dot = slot * [0.24, 0.38, 0.56][i]!;
        return (
          <Pressable key={i} onPress={() => { softTap(); onSize(i); }} accessibilityRole="radio" accessibilityState={{ selected: on }}
            accessibilityLabel={t(['tool.sizeThin', 'tool.sizeMiddle', 'tool.sizeThick'][i]!)} testID={`size-${i}`}
            style={[styles.sizeSlot, { width: slot, height: slot, borderRadius: slot / 2 }, on && styles.sizeOn]}>
            <View style={{ width: dot, height: dot, borderRadius: dot / 2, backgroundColor: color }} />
          </Pressable>
        );
      })}
    </View>
  );
}

export const MOVES: { id: Motion; labelKey: string }[] = [
  { id: 'bounce', labelKey: 'move.dance' },
  { id: 'sway', labelKey: 'move.wave' },
  { id: 'jump', labelKey: 'move.jump' },
  { id: 'spin', labelKey: 'move.spin' },
];

/** Dance / Wave / Jump / Spin; the playing move is the cocoa chip. */
export function MoveChips({ motion, onMotion }: { motion: Motion | null; onMotion: (m: Motion) => void }) {
  const { t } = useTranslation();
  const L = useLayout();
  return (
    <View style={[styles.moves, { gap: L.isTablet ? L.s(14) : 8 }]}>
      {MOVES.map((m) => (
        <ChipButton key={m.id} label={t(m.labelKey)} selected={motion === m.id} onPress={() => onMotion(m.id)} testID={`dance-${m.id}`}
          height={L.isTablet ? L.s(56) : 46} style={L.isTablet ? undefined : { flex: 1 }} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  swatches: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tools: { flexDirection: 'row', justifyContent: 'space-between' },
  tool: { alignItems: 'center', justifyContent: 'flex-end', gap: 4, paddingTop: 8, paddingBottom: 10 },
  toolOn: { backgroundColor: colors.grapePad, borderWidth: 4, borderColor: colors.grape },
  sticker: { borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.cream },
  stickerOn: { borderWidth: 3, borderColor: colors.grape },
  moves: { flexDirection: 'row' },
  sizes: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white,
    shadowColor: '#8A5A2B', shadowOpacity: 0.18, shadowRadius: 8, shadowOffset: { width: 0, height: 3 },
  },
  sizeSlot: { alignItems: 'center', justifyContent: 'center' },
  sizeOn: { backgroundColor: colors.grapePad, borderWidth: 3, borderColor: colors.grape },
});
