import { Canvas, Group, Path, Skia } from '@shopify/react-native-skia';
import React, { useEffect } from 'react';
import {
  cancelAnimation, Easing, useDerivedValue, useReducedMotion, useSharedValue, withRepeat, withTiming,
} from 'react-native-reanimated';

import { colors } from '../../design/tokens';
import type { Motion } from '../../engine/alive/rig';

const SPARKLE = Skia.Path.MakeFromSVGString('M12 0C13 7 17 11 24 12C17 13 13 17 12 24C11 17 7 13 0 12C7 11 11 7 12 0Z')!;
const ARC = Skia.Path.MakeFromSVGString('M60 10 C 30 30 30 90 60 110 M38 30 C 20 50 20 70 38 90')!;

// Positions on the 740 × 560 reference stage: x, y, size, colour.
const SPARKS: [number, number, number, string][] = [
  [110, 90, 46, colors.honeyDeep], [600, 70, 36, colors.grape], [640, 420, 52, colors.coral],
  [80, 400, 30, colors.sky], [170, 470, 22, colors.honeyDeep],
];

function Sparkle({ x, y, size, color, k, i, t }: { x: number; y: number; size: number; color: string; k: number; i: number; t: { value: number } }) {
  const tr = useDerivedValue(() => {
    const tw = 0.82 + 0.22 * Math.sin(t.value * Math.PI * 2 + i * 1.3);
    const s = (size / 24) * k * tw;
    return [{ translateX: x * k }, { translateY: y * k }, { translateX: (12 * s) }, { translateY: 12 * s }, { rotate: Math.sin(t.value * Math.PI * 2 + i) * 0.25 }, { translateX: -12 * s }, { translateY: -12 * s }, { scale: s }];
  });
  return (
    <Group transform={tr}>
      <Path path={SPARKLE} color={color} />
    </Group>
  );
}

/**
 * Sparkles and motion arcs around the drawing, drawn in Skia. They twinkle and swing with the
 * current move and rest when nothing moves (or under Reduce Motion).
 */
export function StageDecor({ width, height, motion }: { width: number; height: number; motion: Motion | null }) {
  const reduce = useReducedMotion();
  const t = useSharedValue(0);
  const moving = !!motion && motion !== 'still' && !reduce;
  useEffect(() => {
    cancelAnimation(t);
    if (!moving) {
      t.value = withTiming(0, { duration: 300 });
      return;
    }
    // One cycle per beat pair (100 bpm), like the dance itself.
    t.value = 0;
    t.value = withRepeat(withTiming(1, { duration: 1200, easing: Easing.linear }), -1, false);
  }, [moving, t]);
  const k = Math.min(width / 740, height / 560);
  const ox = (width - 740 * k) / 2;
  const oy = (height - 560 * k) / 2;
  const swing = useDerivedValue(() => (moving ? Math.sin(t.value * Math.PI * 2) * (motion === 'sway' ? 0.22 : 0.12) : 0));
  const left = useDerivedValue(() => [{ translateX: 120 * k }, { translateY: 200 * k }, { translateX: 60 * k }, { translateY: 60 * k }, { rotate: swing.value }, { translateX: -60 * k }, { translateY: -60 * k }, { scale: k }]);
  // The right arc is the left one mirrored about the stage's centre line.
  const right = useDerivedValue(() => [{ translateX: 740 * k }, { scaleX: -1 }, ...left.value]);
  const arcsOpacity = useDerivedValue(() => (moving ? 0.7 : 0));
  return (
    <Canvas style={{ position: 'absolute', left: 0, top: 0, width, height }} pointerEvents="none">
      <Group transform={[{ translateX: ox }, { translateY: oy }]}>
        <Group opacity={arcsOpacity}>
          <Group transform={left}>
            <Path path={ARC} style="stroke" strokeWidth={7} strokeCap="round" color={colors.coral} />
          </Group>
          <Group transform={right}>
            <Path path={ARC} style="stroke" strokeWidth={7} strokeCap="round" color={colors.coral} />
          </Group>
        </Group>
        {SPARKS.map(([x, y, s, c], i) => (
          <Sparkle key={i} x={x} y={y} size={s} color={c} k={k} i={i} t={t} />
        ))}
      </Group>
    </Canvas>
  );
}
