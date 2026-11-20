import { Canvas, LinearGradient, Points, Rect, vec, type SkPoint } from '@shopify/react-native-skia';
import React, { useMemo } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useLayout } from './layout';
import { colors, gradients, type GradientName } from './tokens';

const DOT_GAP = 26;
const DOT_R = 1.7;

/**
 * Dot paper: every drawing surface. Paper colour with a 26 pt dot grid, drawn in Skia as a single
 * points call (no image). Fills its parent.
 */
export function DotPaper({ width, height, gap = DOT_GAP, color = colors.paper, dot = colors.dotInk, style }: {
  width: number; height: number; gap?: number; color?: string; dot?: string; style?: StyleProp<ViewStyle>;
}) {
  const points = useMemo(() => {
    const pts: SkPoint[] = [];
    // Centre the grid so the margins match on both sides.
    const ox = ((width % gap) + gap) / 2;
    const oy = ((height % gap) + gap) / 2;
    for (let y = oy; y < height; y += gap) for (let x = ox; x < width; x += gap) pts.push(vec(x, y));
    return pts;
  }, [width, height, gap]);
  return (
    <Canvas style={[{ width, height }, style]} pointerEvents="none">
      <Rect x={0} y={0} width={width} height={height} color={color} />
      <Points points={points} mode="points" color={dot} style="stroke" strokeWidth={DOT_R * 2} strokeCap="round" />
    </Canvas>
  );
}

/** The soft vertical gradient behind a screen (taken from the v2 HTML). */
export function ScreenBackground({ name }: { name: GradientName }) {
  const { width, height } = useLayout();
  const stops = gradients[name];
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Canvas style={StyleSheet.absoluteFill}>
        <Rect x={0} y={0} width={width} height={height}>
          <LinearGradient
            start={vec(0, 0)}
            end={vec(0, height)}
            colors={stops.map((s) => s[0])}
            positions={stops.map((s) => s[1])}
          />
        </Rect>
      </Canvas>
    </View>
  );
}
