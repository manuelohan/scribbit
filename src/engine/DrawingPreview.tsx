import { Canvas, Group, Path } from '@shopify/react-native-skia';
import React from 'react';

import { colors, type ColorName } from '../design/tokens';
import { combined } from './paths';

/** Static render of a lesson's finished line drawing, scaled into a square. */
export function DrawingPreview({ strokes, size, color = 'cocoa', strokeWidth = 11, opacity = 0.9 }: {
  strokes: string[]; size: number; color?: ColorName; strokeWidth?: number; opacity?: number;
}) {
  const path = combined(strokes);
  return (
    <Canvas style={{ width: size, height: size }} pointerEvents="none">
      <Group transform={[{ scale: size / 1000 }]}>
        <Path path={path} style="stroke" strokeWidth={strokeWidth} strokeCap="round" strokeJoin="round" color={colors[color]} opacity={opacity} />
      </Group>
    </Canvas>
  );
}
