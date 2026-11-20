import { Canvas, Circle, Group, Path, RadialGradient, Rect, Skia, vec } from '@shopify/react-native-skia';
import React, { useEffect, useMemo } from 'react';
import { StyleSheet } from 'react-native';
import {
  cancelAnimation, Easing, useDerivedValue, useReducedMotion, useSharedValue, withRepeat, withTiming,
} from 'react-native-reanimated';

import { colors } from '../../design/tokens';

const RAYS = 20; // 9° light, 9° clear, as in the reference conic gradient

// Fixed confetti (reference positions on 820 × 1180): x, y, w, h, round, colour, rotation.
const BITS: [number, number, number, number, boolean, string, number][] = [
  [341, 318, 18, 6, false, colors.coral, 18], [384, 128, 12, 6, false, colors.coral, 22], [256, 195, 18, 18, true, colors.honeyDeep, 0],
  [655, 136, 18, 18, true, colors.white, 0], [146, 603, 18, 18, true, colors.mint, 0], [115, 394, 14, 6, false, colors.grape, 140],
  [71, 431, 18, 26, false, colors.sky, 80], [725, 509, 10, 22, false, colors.mint, 134], [756, 929, 14, 6, false, colors.honeyDeep, 30],
  [785, 710, 12, 12, true, colors.pink, 0], [477, 150, 10, 22, false, colors.coral, 121], [33, 955, 14, 14, true, colors.coral, 0],
  [142, 517, 18, 18, true, colors.sky, 0], [246, 319, 10, 10, true, colors.honeyDeep, 0], [626, 755, 18, 6, false, colors.sky, 29],
  [768, 552, 18, 18, true, colors.grape, 0], [380, 310, 10, 22, false, colors.pink, 164], [758, 69, 10, 10, true, colors.pink, 0],
  [629, 715, 18, 18, true, colors.coral, 0], [24, 220, 12, 26, false, colors.coral, 40], [738, 418, 18, 8, false, colors.mint, 111],
  [140, 66, 12, 12, true, colors.white, 0], [501, 1000, 14, 14, true, colors.mint, 0], [706, 813, 18, 18, true, colors.pink, 0],
];

/**
 * Honey background with a slowly rotating sunburst (60 s per turn), a soft glow behind the stars
 * and scattered confetti. Reduce Motion: the rays hold still.
 */
export function Sunburst({ width, height, centerY }: { width: number; height: number; centerY: number }) {
  const reduce = useReducedMotion();
  const turn = useSharedValue(0);
  useEffect(() => {
    if (reduce) {
      cancelAnimation(turn);
      return;
    }
    turn.value = withRepeat(withTiming(Math.PI * 2, { duration: 60000, easing: Easing.linear }), -1, false);
  }, [reduce, turn]);
  const R = Math.hypot(width, height);
  const rays = useMemo(() => {
    const p = Skia.Path.Make();
    const step = (Math.PI * 2) / RAYS;
    for (let i = 0; i < RAYS; i++) {
      const a = i * step;
      p.moveTo(0, 0);
      p.lineTo(Math.cos(a) * R, Math.sin(a) * R);
      p.lineTo(Math.cos(a + step / 2) * R, Math.sin(a + step / 2) * R);
      p.close();
    }
    return p;
  }, [R]);
  const cx = width / 2;
  const transform = useDerivedValue(() => [{ translateX: cx }, { translateY: centerY }, { rotate: turn.value }]);
  const k = width / 820;
  return (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
      <Rect x={0} y={0} width={width} height={height} color={colors.honey} />
      <Group transform={transform}>
        <Path path={rays} color="rgba(255,255,255,0.22)" />
      </Group>
      <Circle cx={cx} cy={centerY} r={450 * k}>
        <RadialGradient c={vec(cx, centerY)} r={450 * k} colors={['rgba(255,244,200,0.95)', 'rgba(255,232,150,0.4)', 'rgba(255,201,77,0)']} positions={[0, 0.45, 0.7]} />
      </Circle>
      {BITS.map(([x, y, w, h, round, c, rot], i) => (
        <Group key={i} transform={[{ translateX: x * k + (w * k) / 2 }, { translateY: (y / 1180) * height + (h * k) / 2 }, { rotate: (rot * Math.PI) / 180 }]} opacity={0.9}>
          {round ? (
            <Circle cx={0} cy={0} r={(w * k) / 2} color={c} />
          ) : (
            <Rect x={(-w * k) / 2} y={(-h * k) / 2} width={w * k} height={h * k} color={c} />
          )}
        </Group>
      ))}
    </Canvas>
  );
}
