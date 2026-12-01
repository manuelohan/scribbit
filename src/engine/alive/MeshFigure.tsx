import {
  AlphaType, ColorType, Group, ImageShader, Path, Skia, useClock, Vertices, vec, type SkImage,
} from '@shopify/react-native-skia';
import React, { useMemo } from 'react';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';

import { colors } from '../../design/tokens';
import { SHEET, SMOOTH } from './FigureLayers';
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

/**
 * The face colour around an eye, read from the texture just beside and above it, so the blink lid
 * matches a coloured face (a paper-white lid looked like a white blob on a blue face).
 */
function lidColour(texture: SkImage, [x, y]: Pt, r: number): string {
  const tries: Pt[] = [[x, y - r * 1.7], [x - r * 1.7, y], [x + r * 1.7, y], [x, y + r * 1.7]];
  for (const [px, py] of tries) {
    const ix = Math.round(px);
    const iy = Math.round(py);
    if (ix < 0 || iy < 0 || ix >= texture.width() || iy >= texture.height()) continue;
    const b = texture.readPixels(ix, iy, { width: 1, height: 1, colorType: ColorType.RGBA_8888, alphaType: AlphaType.Unpremul });
    if (!b || b[3]! < 200) continue;
    // Skip the pencil line itself (dark) and keep looking.
    if (b[0]! + b[1]! + b[2]! < 180) continue;
    return `rgb(${b[0]},${b[1]},${b[2]})`;
  }
  return SHEET;
}

/** One eye's blink: a lid in the face colour sweeps down, then the closed eye is a pencil smile. */
function Lid({ eyes, i, lid, r, color }: { eyes: SharedValue<Pt[]>; i: number; lid: SharedValue<number>; r: number; color: string }) {
  const path = useDerivedValue(() => {
    const p = Skia.Path.Make();
    const k = lid.value;
    const e = eyes.value[i];
    if (k <= 0.01 || !e) return p;
    const R = r * 1.15;
    p.addOval({ x: e[0] - R, y: e[1] - R, width: R * 2, height: R * 2 * k });
    return p;
  });
  return <Path path={path} color={color} />;
}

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
  const lidColours = useMemo(() => rig.eyes.map((e) => lidColour(texture, e, eyeRadius)), [texture, rig.eyes, eyeRadius]);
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
        <ImageShader image={texture} tx="clamp" ty="clamp" fit="none" sampling={SMOOTH} />
      </Vertices>
      {lidColours.map((c, i) => <Lid key={i} eyes={eyes} i={i} lid={lid} r={eyeRadius} color={c} />)}
      <Path path={lashPath} style="stroke" strokeWidth={Math.max(3, eyeRadius * 0.18)} strokeCap="round" color={colors.cocoa} opacity={0.85} />
    </Group>
  );
}
