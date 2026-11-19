import {
  Group, ImageShader, Path, Skia, useClock, Vertices, vec, type SkImage,
} from '@shopify/react-native-skia';
import React, { useMemo } from 'react';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';

import { colors } from '../../design/tokens';
import { applyGlobal, globalMotion, localOffset, makeGrid, type Motion, type Pt, type RigInput } from './rig';

/** Lid closes 120 ms, once in each ~4 s window at a pseudo-random moment (3–5 s apart). */
export function blinkAmount(t: number): number {
  'worklet';
  const win = 4000;
  const n = Math.floor(t / win);
  const h = Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1;
  const at = n * win + 400 + h * 2000;
  const d = t - at;
  if (d < 0 || d > 120) return 0;
  return d < 60 ? d / 60 : (120 - d) / 60;
}

type Props = {
  texture: SkImage;
  width: number;
  height: number;
  rig: RigInput;
  motion: SharedValue<Motion>;
  hop: SharedValue<number>;
  eyeRadius: number;
  /** Blink lids follow the eyes; disabled for drawings without real eyes. */
  blink?: boolean;
};

/** The child's drawing as a texture on a 16×16 mesh, deformed by the rig on the UI thread. */
export function MeshFigure({ texture, width, height, rig, motion, hop, eyeRadius, blink = true }: Props) {
  const clock = useClock();
  const { rest, indices } = useMemo(() => makeGrid(width, height, 16), [width, height]);
  const textures = useMemo(() => rest.map(([x, y]) => vec(x, y)), [rest]);

  const vertices = useDerivedValue(() => {
    const t = clock.value;
    const m = motion.value;
    const g = globalMotion(rig, m, t, hop.value);
    const out = [];
    for (let i = 0; i < rest.length; i++) {
      const p = rest[i]!;
      const [dx, dy] = m === 'still' || m === 'pulse' ? [0, 0] : localOffset(rig, p[0], p[1], t);
      const q = applyGlobal(rig, g, p[0] + dx, p[1] + dy);
      out.push(vec(q[0], q[1]));
    }
    return out;
  });

  const eyes = useDerivedValue(() => {
    const t = clock.value;
    const m = motion.value;
    const g = globalMotion(rig, m, t, hop.value);
    return rig.eyes.map((e: Pt) => {
      const [dx, dy] = m === 'still' || m === 'pulse' ? [0, 0] : localOffset(rig, e[0], e[1], t);
      return applyGlobal(rig, g, e[0] + dx, e[1] + dy);
    });
  });
  const lid = useDerivedValue(() => (blink ? blinkAmount(clock.value) : 0));
  const lidPath = useDerivedValue(() => {
    const p = Skia.Path.Make();
    const k = lid.value;
    if (k <= 0.01) return p;
    const r = eyeRadius * 1.15;
    for (const [x, y] of eyes.value) {
      // Upper lid sweeps down; the closed eye is a soft pencil smile.
      p.addOval({ x: x - r, y: y - r, width: r * 2, height: r * 2 * k });
    }
    return p;
  });
  const lashPath = useDerivedValue(() => {
    const p = Skia.Path.Make();
    if (lid.value < 0.6) return p;
    const r = eyeRadius;
    for (const [x, y] of eyes.value) {
      p.moveTo(x - r, y);
      p.quadTo(x, y + r * 0.7, x + r, y);
    }
    return p;
  });

  return (
    <Group>
      <Vertices vertices={vertices} textures={textures} indices={indices} mode="triangles">
        <ImageShader image={texture} tx="clamp" ty="clamp" fit="none" />
      </Vertices>
      <Path path={lidPath} color={colors.paperWarm} />
      <Path path={lashPath} style="stroke" strokeWidth={Math.max(3, eyeRadius * 0.18)} strokeCap="round" color={colors.ink} opacity={0.85} />
    </Group>
  );
}
