import { Canvas, Group, Path, Skia } from '@shopify/react-native-skia';
import React, { useMemo } from 'react';
import { Gesture, GestureDetector, PointerType } from 'react-native-gesture-handler';
import { runOnJS, useDerivedValue, useSharedValue } from 'react-native-reanimated';

import { colors } from '../../design/tokens';
import { INK_WIDTH, inkPath, inkPaths, type InkStroke } from './ink';

type Props = {
  size: number;
  strokes: InkStroke[];
  onStroke: (s: InkStroke) => void;
  onDrawingChange?: (drawing: boolean) => void;
};

/**
 * Finger or Apple Pencil drawing. Points are collected and drawn on the UI thread, so the
 * JS thread stays idle mid-stroke. Palm rejection: once a pencil touches, fingers are ignored.
 */
export function DrawingPad({ size, strokes, onStroke, onDrawingChange }: Props) {
  const points = useSharedValue<number[]>([]);
  const stylusSeen = useSharedValue(false);
  const active = useSharedValue(false);
  const k = 1000 / size;

  const committed = useMemo(() => inkPaths(strokes), [strokes]);
  const live = useDerivedValue(() => inkPath(points.value, Skia.Path.Make()));

  const pan = Gesture.Pan()
    .minDistance(0)
    .maxPointers(1)
    .shouldCancelWhenOutside(false)
    .onBegin((e) => {
      if (e.pointerType === PointerType.STYLUS) stylusSeen.value = true;
      if (stylusSeen.value && e.pointerType !== PointerType.STYLUS) return;
      active.value = true;
      points.value = [e.x * k, e.y * k];
      if (onDrawingChange) runOnJS(onDrawingChange)(true);
    })
    .onUpdate((e) => {
      if (!active.value) return;
      const arr = points.value;
      const x = Math.min(1000, Math.max(0, e.x * k));
      const y = Math.min(1000, Math.max(0, e.y * k));
      const lx = arr[arr.length - 2] ?? x;
      const ly = arr[arr.length - 1] ?? y;
      // Skip points closer than 2 units: smoother lines, fewer vertices.
      if ((x - lx) * (x - lx) + (y - ly) * (y - ly) < 4) return;
      points.modify((a) => {
        'worklet';
        a.push(x, y);
        return a;
      });
    })
    .onFinalize(() => {
      if (!active.value) return;
      active.value = false;
      const done = points.value;
      points.value = [];
      if (done.length >= 2) runOnJS(onStroke)(done);
      if (onDrawingChange) runOnJS(onDrawingChange)(false);
    });

  return (
    <GestureDetector gesture={pan}>
      <Canvas style={{ width: size, height: size }}>
        <Group transform={[{ scale: size / 1000 }]}>
          <Path path={committed} style="stroke" strokeWidth={INK_WIDTH} strokeCap="round" strokeJoin="round" color={colors.ink} opacity={0.88} />
          <Path path={live} style="stroke" strokeWidth={INK_WIDTH} strokeCap="round" strokeJoin="round" color={colors.ink} opacity={0.88} />
        </Group>
      </Canvas>
    </GestureDetector>
  );
}
