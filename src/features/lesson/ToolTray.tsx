import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming,
} from 'react-native-reanimated';

import { Art, type ArtName } from '../../design/art';
import { useLayout } from '../../design/layout';
import { softTap, springs } from '../../design/motion';
import { Txt } from '../../design/primitives';
import { colors } from '../../design/tokens';
import { PENCIL_COLOURS, type InkTool } from '../../engine/draw/ink';

/** "paper" = the child draws on real paper (and snaps it); the rest draw on the screen. */
export type TrayTool = 'paper' | InkTool;

const ITEMS: { id: TrayTool; art: ArtName; label: string; testID: string }[] = [
  { id: 'paper', art: 'paper', label: 'lesson.onPaper', testID: 'mode-paper' },
  { id: 'pencil', art: 'pencil', label: 'tool.pencil', testID: 'mode-screen' },
  { id: 'crayon', art: 'crayon', label: 'tool.crayon', testID: 'tool-crayon' },
  { id: 'brush', art: 'brush', label: 'tool.brush', testID: 'tool-brush' },
  { id: 'eraser', art: 'eraser', label: 'tool.eraser', testID: 'tool-eraser' },
];

/** One tray slot: the selected tool lifts −14 pt and tilts −8° on a honey pad. */
function Slot({ art, selected, w, h, label, testID, onPress }: {
  art: ArtName; selected: boolean; w: number; h: number; label: string; testID: string; onPress: () => void;
}) {
  const reduce = useReducedMotion();
  const lift = useSharedValue(selected ? 1 : 0);
  useEffect(() => {
    lift.value = reduce ? withTiming(selected ? 1 : 0, { duration: 150 }) : withSpring(selected ? 1 : 0, springs.card);
  }, [selected, reduce, lift]);
  const anim = useAnimatedStyle(() => ({
    transform: [
      { translateY: -14 * (h / 92) * lift.value },
      { rotate: `${-8 * lift.value}deg` },
      { scale: 1 + 0.2 * lift.value },
    ],
  }));
  return (
    <Pressable
      onPress={() => {
        softTap();
        onPress();
      }}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      testID={testID}
      style={[styles.slot, { width: w, height: h, borderRadius: h * 0.26 }, selected && styles.slotOn]}
    >
      <Animated.View style={anim}>
        <Art name={art} size={h * 0.76} />
      </Animated.View>
    </Pressable>
  );
}

/** Paper or one of four on-screen tools. */
export function ToolSlots({ tool, onTool }: { tool: TrayTool; onTool: (t: TrayTool) => void }) {
  const { t } = useTranslation();
  const L = useLayout();
  const w = L.isTablet ? L.s(78) : 54;
  const h = L.isTablet ? L.s(92) : 62;
  return (
    <View style={[styles.slots, { gap: L.isTablet ? 6 : 4 }]} accessibilityRole="radiogroup">
      {ITEMS.map((it) => (
        <Slot key={it.id} art={it.art} selected={tool === it.id} w={w} h={h} label={t(it.label)} testID={it.testID} onPress={() => onTool(it.id)} />
      ))}
    </View>
  );
}

/** The four pencil colours (graphite, coral, sky, mint); the chosen one gets a white and cocoa ring. */
export function PencilColours({ color, onColor, compact }: { color: string; onColor: (c: string) => void; compact?: boolean }) {
  const { t } = useTranslation();
  const L = useLayout();
  const d = compact ? 30 : L.isTablet ? L.s(40) : 34;
  return (
    <View style={styles.colours}>
      <View style={[styles.colourRow, { gap: compact ? 6 : L.isTablet ? 10 : 8 }]} accessibilityRole="radiogroup">
        {PENCIL_COLOURS.map((c, i) => {
          const on = c === color;
          return (
            <Pressable
              key={c}
              onPress={() => {
                softTap();
                onColor(c);
              }}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              accessibilityLabel={`${t('lesson.pencilColour')} ${i + 1}`}
              testID={`pencil-colour-${i}`}
              hitSlop={6}
              style={[
                { width: d, height: d, borderRadius: d / 2, backgroundColor: c },
                on ? { borderWidth: 4, borderColor: colors.white, outlineWidth: 3, outlineColor: colors.cocoa, outlineStyle: 'solid' } : styles.colourOff,
              ]}
            />
          );
        })}
      </View>
      {!compact && <Txt variant="small" color="cocoaSoft" style={{ marginTop: 6 }}>{t('lesson.pencilColour')}</Txt>}
    </View>
  );
}

const styles = StyleSheet.create({
  slots: { flexDirection: 'row', alignItems: 'flex-end' },
  slot: { alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 4 },
  slotOn: { backgroundColor: colors.honeyPad, borderWidth: 4, borderColor: colors.honeyDeep },
  colours: { alignItems: 'center' },
  colourRow: { flexDirection: 'row', alignItems: 'center' },
  colourOff: { shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 0, shadowOffset: { width: 0, height: 3 } },
});
