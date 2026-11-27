import { Canvas, Group, Path, Skia } from '@shopify/react-native-skia';
import React, { useMemo } from 'react';
import { Gesture, GestureDetector, PointerType } from 'react-native-gesture-handler';
import { runOnJS, useDerivedValue, useSharedValue } from 'react-native-reanimated';

import { colors } from '../../design/tokens';
import { DEFAULT_STYLE, inkPath, TOOL_WIDTH, type InkStroke, type InkStyle } from './ink';

type Props = {
  size: number;
  strokes: InkStroke[];
  styles: InkStyle[];
  /** Tool and colour for the next stroke. */
  style: InkStyle;
  onStroke: (s: InkStroke, style: InkStyle) => void;
  onDrawingChange?: (drawing: boolean) => void;
};

function StrokePath({ path, style }: { path: ReturnType<typeof Skia.Path.Make> | ReturnType<typeof useDerivedValue<ReturnType<typeof Skia.Path.Make>>>; style: InkStyle }) {
  const eraser = style.tool === 'eraser';
  return (
    <Path
      path={path}
      style="stroke"
      strokeWidth={TOOL_WIDTH[style.tool]}
      strokeCap="round"
      strokeJoin="round"
      color={eraser ? colors.cocoa : style.color}
      // The eraser clears the child's ink back to transparent, so the lesson guide under this layer
      // always shows through (it never paints over the dotted guide).
      blendMode={eraser ? 'clear' : undefined}
      opacity={eraser ? 1 : style.tool === 'crayon' ? 0.9 : style.tool === 'brush' ? 0.85 : 0.95}
    />
  );
}

/**
 * Finger or Apple Pencil drawing with pencil, crayon, brush and eraser. Points are collected and
 * drawn on the UI thread, so the JS thread stays idle mid-stroke. Palm rejection: once a pencil
 * touches, fingers are ignored. The eraser clears only the child's own ink (it is white in the lift
 * snapshot); the lesson guide is a separate canvas underneath and is never erased.
 */
export function DrawingPad({ size, strokes, styles, style, onStroke, onDrawingChange }: Props) {
  const points = useSharedValue<number[]>([]);
  const stylusSeen = useSharedValue(false);
  const active = useSharedValue(false);
  const k = 1000 / size;

  const committed = useMemo(() => strokes.map((s) => inkPath(s)), [strokes]);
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
      if (done.length >= 2) runOnJS(onStroke)(done, style);
      if (onDrawingChange) runOnJS(onDrawingChange)(false);
    });

  return (
    <GestureDetector gesture={pan}>
      <Canvas style={{ width: size, height: size }}>
        {/* One offscreen layer for the child's ink, so 'clear' erases ink only, not what lies below. */}
        <Group transform={[{ scale: size / 1000 }]} layer>
          {committed.map((p, i) => (
            <StrokePath key={i} path={p} style={styles[i] ?? DEFAULT_STYLE} />
          ))}
          <StrokePath path={live} style={style} />
        </Group>
      </Canvas>
    </GestureDetector>
  );
}
