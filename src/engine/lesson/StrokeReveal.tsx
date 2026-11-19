import {
  Canvas, DashPathEffect, Group, Path, RoundedRect, Skia, type SkPath,
} from '@shopify/react-native-skia';
import React, { useEffect, useMemo } from 'react';
import {
  cancelAnimation, Easing, interpolateColor, runOnJS, useDerivedValue, useReducedMotion,
  useSharedValue, withDelay, withSequence, withTiming,
} from 'react-native-reanimated';

import type { Lesson } from '../../content/schema';
import { durations, strokeDuration } from '../../design/motion';
import { colors } from '../../design/tokens';
import { combined } from '../paths';
import { strokeData } from './strokeData';

const GREY_W = 10;
const NEW_W = 14;

// A small yellow pencil, tip at (0,0), body up and to the right.
const PENCIL_BODY = Skia.Path.MakeFromSVGString('M 6 -14 L 54 -78 L 74 -63 L 26 1 Z')!;
const PENCIL_WOOD = Skia.Path.MakeFromSVGString('M 0 0 L 6 -14 L 26 1 Z')!;
const PENCIL_LEAD = Skia.Path.MakeFromSVGString('M 0 0 L 2.4 -5.6 L 10.4 0.4 Z')!;
const PENCIL_ERASER = Skia.Path.MakeFromSVGString('M 54 -78 L 62 -89 L 82 -74 L 74 -63 Z')!;

type Props = {
  lesson: Lesson;
  step: number;
  size: number;
  /** Increment to replay the current step's reveal at 0.7× speed. */
  replayToken?: number;
  /** In on-screen mode the lesson sits faintly under the child's own lines. */
  faint?: boolean;
  onRevealDone?: () => void;
};

/**
 * The lesson canvas: earlier steps in pencil grey, the new step drawing itself in coral
 * with a pencil tip riding the line and a dotted arrow showing the direction.
 */
export function StrokeReveal({ lesson, step, size, replayToken = 0, faint = false, onRevealDone }: Props) {
  const reduce = useReducedMotion();
  const current = lesson.steps[step]?.strokes ?? [];
  const settled = useMemo(() => combined(lesson.steps.slice(0, Math.max(0, step - 1)).flatMap((s) => s.strokes)), [lesson, step]);
  const previous = useMemo(() => combined(step > 0 ? lesson.steps[step - 1]!.strokes : []), [lesson, step]);
  const data = useMemo(() => current.map(strokeData), [current]);

  const progress = useSharedValue(0); // 0..data.length
  const settle = useSharedValue(1); // coral → grey for the previous step
  const arrowOpacity = useSharedValue(0);
  const fadeIn = useSharedValue(1);

  useEffect(() => {
    const speed = replayToken > 0 ? durations.replaySpeed : 1;
    cancelAnimation(progress);
    const done = () => onRevealDone?.();
    if (reduce) {
      progress.value = data.length;
      fadeIn.value = 0;
      fadeIn.value = withTiming(1, { duration: 300 }, (f) => f && runOnJS(done)());
      arrowOpacity.value = withSequence(withTiming(1, { duration: 0 }), withDelay(1000, withTiming(0, { duration: 400 })));
      settle.value = 1;
      return;
    }
    fadeIn.value = 1;
    progress.value = 0;
    settle.value = replayToken > 0 ? 1 : 0;
    settle.value = withTiming(1, { duration: durations.settle });
    const steps = data.map((s, i) =>
      withTiming(i + 1, { duration: strokeDuration(s.length, speed), easing: Easing.inOut(Easing.cubic) }),
    );
    progress.value = withDelay(250, withSequence(...(steps.length ? steps : [withTiming(0, { duration: 1 })])));
    const total = data.reduce((a, s) => a + strokeDuration(s.length, speed), 0) + 250;
    arrowOpacity.value = withSequence(withTiming(1, { duration: 200 }), withDelay(total, withTiming(0, { duration: 600 })));
    const timer = setTimeout(done, total + 100);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.id, step, replayToken, reduce, data]);

  const prevColor = useDerivedValue(() => interpolateColor(settle.value, [0, 1], [colors.coral, colors.pencil]));
  const ends = [0, 1, 2].map((i) =>
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useDerivedValue(() => Math.min(1, Math.max(0, progress.value - i))),
  );
  const samples = useMemo(() => data.map((s) => s.samples), [data]);
  const tip = useDerivedValue(() => {
    const n = samples.length;
    if (n === 0) return [{ translateX: -999 }, { translateY: -999 }];
    const p = Math.min(progress.value, n - 0.0001);
    const i = Math.floor(p);
    const f = p - i;
    const arr = samples[i]!;
    const count = arr.length / 2 - 1;
    const k = Math.min(count - 1, Math.floor(f * count));
    const t = f * count - k;
    const x = arr[k * 2]! + (arr[k * 2 + 2]! - arr[k * 2]!) * t;
    const y = arr[k * 2 + 1]! + (arr[k * 2 + 3]! - arr[k * 2 + 1]!) * t;
    return [{ translateX: x }, { translateY: y }];
  });
  const tipOpacity = useDerivedValue(() => (progress.value > 0.001 && progress.value < data.length - 0.001 ? 1 : 0));
  const arrowPath: SkPath = useMemo(() => {
    const p = Skia.Path.Make();
    if (data[0]) p.addPath(data[0].arrow);
    return p;
  }, [data]);

  const scale = size / 1000;
  const base = faint ? 0.28 : 1;
  return (
    <Canvas style={{ width: size, height: size }} pointerEvents="none">
      <RoundedRect x={0} y={0} width={size} height={size} r={0} color="transparent" />
      <Group transform={[{ scale }]} opacity={base}>
        <Path path={settled} style="stroke" strokeWidth={GREY_W} strokeCap="round" strokeJoin="round" color={colors.pencil} />
        <Path path={previous} style="stroke" strokeWidth={GREY_W} strokeCap="round" strokeJoin="round" color={prevColor} />
        <Group opacity={fadeIn}>
          {data.map((s, i) => (
            <Path key={`${step}-${i}`} path={s.path} style="stroke" strokeWidth={NEW_W} strokeCap="round" strokeJoin="round" color={colors.coral} start={0} end={ends[i]!} />
          ))}
        </Group>
        <Group opacity={arrowOpacity}>
          <Path path={arrowPath} style="stroke" strokeWidth={6} strokeCap="round" strokeJoin="round" color={colors.inkSoft}>
            <DashPathEffect intervals={[4, 16]} />
          </Path>
        </Group>
        <Group transform={tip} opacity={tipOpacity}>
          <Path path={PENCIL_BODY} color={colors.sun} />
          <Path path={PENCIL_WOOD} color="#F3D3A6" />
          <Path path={PENCIL_LEAD} color={colors.ink} />
          <Path path={PENCIL_ERASER} color={colors.coral} />
          <Path path={PENCIL_BODY} style="stroke" strokeWidth={3} color={colors.ink} opacity={0.7} strokeJoin="round" />
        </Group>
      </Group>
    </Canvas>
  );
}
