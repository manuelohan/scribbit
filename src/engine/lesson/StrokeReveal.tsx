import {
  Canvas, Circle, DashPathEffect, Fill, FractalNoise, Group, Path, Skia, Text, useFont, type SkPath,
} from '@shopify/react-native-skia';
import React, { useEffect, useMemo } from 'react';
import {
  cancelAnimation, Easing, runOnJS, useDerivedValue, useReducedMotion,
  useSharedValue, withDelay, withRepeat, withSequence, withTiming,
} from 'react-native-reanimated';

import type { Lesson } from '../../content/schema';
import { durations, strokeDuration } from '../../design/motion';
import { pencilStrokes } from '../../design/pencil';
import { colors } from '../../design/tokens';
import { strokeData } from './strokeData';

/** Graphite line width in viewBox units (the lesson drawing is 1000 × 1000). */
const PENCIL_W = 11;

// A small yellow pencil, tip at (0,0), body up and to the right: rides the guide while it appears.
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
  /** In on-screen mode the earlier pencil lines sit faintly under the child's own; the guide stays bright. */
  faint?: boolean;
  /** The child traced this step on screen: the guide turns mint. */
  done?: boolean;
  onRevealDone?: () => void;
};

/** Graphite with pencil grain: the noise layer knocks speckles out of the line only. */
export function PencilLines({ path, opacity = 1 }: { path: SkPath; opacity?: number | ReturnType<typeof useDerivedValue<number>> }) {
  return (
    <Group layer opacity={opacity}>
      <Path path={path} color={colors.graphite} />
      <Fill blendMode="dstOut" opacity={0.32}>
        <FractalNoise freqX={0.55} freqY={0.55} octaves={3} />
      </Fill>
    </Group>
  );
}

/**
 * The lesson canvas: earlier steps in textured graphite pencil; the new step as a coral dotted
 * guide (dash 1/20, width 10, round caps) with a numbered start dot and a small direction arrow.
 * The guide draws itself in (`StrokeReveal`), then pulses gently. Reduce Motion: fades only.
 */
export function StrokeReveal({ lesson, step, size, replayToken = 0, faint = false, done: traced = false, onRevealDone }: Props) {
  const reduce = useReducedMotion();
  const font = useFont(require('../../../assets/fonts/Fredoka_600SemiBold.ttf'), 24);
  const scale = size / 1000;
  const settled = useMemo(() => pencilStrokes(lesson.steps.slice(0, Math.max(0, step - 1)).flatMap((s) => s.strokes), PENCIL_W, 3), [lesson, step]);
  const previous = useMemo(() => pencilStrokes(step > 0 ? lesson.steps[step - 1]!.strokes : [], PENCIL_W, 5 + step), [lesson, step]);
  const data = useMemo(() => (lesson.steps[step]?.strokes ?? []).map(strokeData), [lesson, step]);

  const progress = useSharedValue(0); // 0..data.length
  const settle = useSharedValue(1); // the previous step's pencil line fades in
  const arrowOpacity = useSharedValue(0);
  const guideOpacity = useSharedValue(1);

  useEffect(() => {
    const speed = replayToken > 0 ? durations.replaySpeed : 1;
    cancelAnimation(progress);
    cancelAnimation(guideOpacity);
    const done = () => onRevealDone?.();
    if (reduce) {
      progress.value = data.length;
      guideOpacity.value = 0;
      guideOpacity.value = withTiming(1, { duration: 300 }, (f) => f && runOnJS(done)());
      arrowOpacity.value = withTiming(1, { duration: 300 });
      settle.value = 1;
      return;
    }
    progress.value = 0;
    guideOpacity.value = 1;
    settle.value = replayToken > 0 ? 1 : 0;
    settle.value = withTiming(1, { duration: durations.settle });
    const steps = data.map((s, i) =>
      withTiming(i + 1, { duration: strokeDuration(s.length, speed), easing: Easing.inOut(Easing.cubic) }),
    );
    progress.value = withDelay(250, withSequence(...(steps.length ? steps : [withTiming(0, { duration: 1 })])));
    const total = data.reduce((a, s) => a + strokeDuration(s.length, speed), 0) + 250;
    arrowOpacity.value = withSequence(withTiming(0, { duration: 0 }), withDelay(total, withTiming(1, { duration: 300 })));
    // After the reveal the guide breathes gently, so the eye keeps finding it.
    guideOpacity.value = withDelay(total + 300, withRepeat(withTiming(0.55, { duration: 1100, easing: Easing.inOut(Easing.sin) }), -1, true));
    const timer = setTimeout(done, total + 100);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.id, step, replayToken, reduce, data]);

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

  // Guide geometry is specified in screen points (dash 1/20, width 10) and converted to viewBox units.
  const unit = 1 / scale;
  // Start dots shrink on short strokes (eyes, noses) so they never hide the line; tiny ones lose the number.
  const starts = data.map((s) => {
    const px = s.length * scale;
    const r = Math.max(6, Math.min(17, px / 7));
    return { x: s.samples[0]!, y: s.samples[1]!, r: r * unit, numbered: r >= 12, shown: px >= 120 };
  });
  const showArrow = (data[0]?.length ?? 0) * scale > 140;
  // Only the finished graphite lines fade under the child's own drawing; the coral guide, its start
  // dots and arrow always stay at full strength, so the guide never looks "erased".
  const pencilOpacity = faint ? 0.4 : 1;
  const guideColor = traced ? colors.mint : colors.coral;

  return (
    <Canvas style={{ width: size, height: size }} pointerEvents="none">
      <Group transform={[{ scale }]}>
        <Group opacity={pencilOpacity}>
          <PencilLines path={settled} />
          <PencilLines path={previous} opacity={settle} />
        </Group>
        {/* The guide in both colours; only the layers' opacity switches when the child has traced it.
            Changing the colour of a path whose `end` is animated would reset `end` and hide it. */}
        <Group opacity={guideOpacity}>
          {[colors.coral, colors.mint].map((c) => (
            <Group key={c} opacity={(c === colors.mint) === traced ? 1 : 0}>
              {data.map((s, i) => (
                <Path key={`${step}-${i}`} path={s.path} style="stroke" strokeWidth={10 * unit} strokeCap="round" color={c} start={0} end={ends[i]!}>
                  <DashPathEffect intervals={[1 * unit, 20 * unit]} />
                </Path>
              ))}
            </Group>
          ))}
        </Group>
        <Group opacity={showArrow ? arrowOpacity : 0}>
          <Path path={arrowPath} style="stroke" strokeWidth={5 * unit} strokeCap="round" strokeJoin="round" color={guideColor} opacity={0.9} />
        </Group>
        {starts.map((p, i) => p.shown && (
          <Group key={`dot-${step}-${i}`}>
            <Circle cx={p.x} cy={p.y} r={p.r + 3 * unit} color={colors.white} />
            <Circle cx={p.x} cy={p.y} r={p.r} color={guideColor} />
            {font && p.numbered && (
              <Group transform={[{ translateX: p.x }, { translateY: p.y }, { scale: unit }]}>
                <Text font={font} text={String(i + 1)} x={-font.measureText(String(i + 1)).width / 2} y={8.5} color={colors.white} />
              </Group>
            )}
          </Group>
        ))}
        <Group transform={tip} opacity={tipOpacity}>
          <Group transform={[{ scale: unit * 0.7 }]}>
            <Path path={PENCIL_BODY} color={colors.honey} />
            <Path path={PENCIL_WOOD} color="#F3D3A6" />
            <Path path={PENCIL_LEAD} color={colors.graphite} />
            <Path path={PENCIL_ERASER} color={colors.pink} />
            <Path path={PENCIL_BODY} style="stroke" strokeWidth={3} color={colors.cocoa} opacity={0.6} strokeJoin="round" />
          </Group>
        </Group>
      </Group>
    </Canvas>
  );
}
