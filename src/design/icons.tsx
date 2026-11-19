import { Canvas, Group, Path, Skia } from '@shopify/react-native-skia';
import React, { useMemo } from 'react';

import { colors, type ColorName } from './tokens';

/**
 * House icons: chunky rounded pencil strokes on a 48×48 grid.
 * `fill` entries are solid shapes (eye dots, play triangles).
 */
const ICONS = {
  back: { stroke: ['M 28 12 L 16 24 L 28 36', 'M 17 24 L 38 24'] },
  next: { stroke: ['M 20 12 L 32 24 L 20 36', 'M 31 24 L 10 24'] },
  replay: { stroke: ['M 12 24 A 12 12 0 1 0 17 14', 'M 17 7 L 17 15 L 25 15'], fill: ['M 21 18 L 31 24 L 21 30 Z'] },
  speaker: { stroke: ['M 9 19 L 16 19 L 25 11 L 25 37 L 16 29 L 9 29 Z', 'M 31 18 Q 35 24 31 30', 'M 36 13 Q 44 24 36 35'] },
  mute: { stroke: ['M 9 19 L 16 19 L 25 11 L 25 37 L 16 29 L 9 29 Z', 'M 32 19 L 41 29', 'M 41 19 L 32 29'] },
  lock: { stroke: ['M 12 22 L 36 22 Q 38 22 38 24 L 38 38 Q 38 40 36 40 L 12 40 Q 10 40 10 38 L 10 24 Q 10 22 12 22 Z', 'M 16 22 L 16 16 A 8 8 0 0 1 32 16 L 32 22'], fill: ['M 24 28 m -3 0 a 3 3 0 1 0 6 0 a 3 3 0 1 0 -6 0'] },
  camera: { stroke: ['M 8 16 L 16 16 L 19 11 L 29 11 L 32 16 L 40 16 Q 42 16 42 18 L 42 36 Q 42 38 40 38 L 8 38 Q 6 38 6 36 L 6 18 Q 6 16 8 16 Z', 'M 24 20 A 7 7 0 1 1 23.9 20 Z'] },
  paper: { stroke: ['M 12 6 L 30 6 L 38 14 L 38 42 L 12 42 Z', 'M 30 6 L 30 14 L 38 14', 'M 17 24 Q 22 19 26 25 Q 30 31 33 26'] },
  tablet: { stroke: ['M 12 6 L 36 6 Q 39 6 39 9 L 39 39 Q 39 42 36 42 L 12 42 Q 9 42 9 39 L 9 9 Q 9 6 12 6 Z', 'M 15 28 Q 20 18 24 26 Q 28 33 33 22'] },
  book: { stroke: ['M 24 12 Q 16 7 7 9 L 7 38 Q 16 36 24 40 Q 32 36 41 38 L 41 9 Q 32 7 24 12 Z', 'M 24 12 L 24 40'] },
  sticker: { stroke: ['M 24 6 A 18 18 0 1 0 42 24 L 30 24 Q 24 24 24 18 Z', 'M 24 6 L 24 18 Q 24 24 30 24 L 42 24'] },
  bucket: { stroke: ['M 10 18 L 14 40 L 32 40 L 36 18 Z', 'M 10 18 Q 23 12 36 18', 'M 36 22 Q 42 24 41 32'] },
  crayon: { stroke: ['M 30 8 L 40 18 L 18 40 L 8 40 L 8 30 Z', 'M 25 13 L 35 23', 'M 8 30 L 18 40'] },
  glitter: { stroke: ['M 8 40 L 28 20', 'M 32 6 L 34 12 L 40 14 L 34 16 L 32 22 L 30 16 L 24 14 L 30 12 Z', 'M 40 26 L 41 29 L 44 30 L 41 31 L 40 34 L 39 31 L 36 30 L 39 29 Z'] },
  rainbow: { stroke: ['M 6 36 A 18 18 0 0 1 42 36', 'M 13 36 A 11 11 0 0 1 35 36', 'M 20 36 A 4 4 0 0 1 28 36'] },
  star: { stroke: ['M 24 6 L 29 18 L 42 19 L 32 27 L 35 40 L 24 33 L 13 40 L 16 27 L 6 19 L 19 18 Z'] },
  undo: { stroke: ['M 14 18 L 30 18 A 10 10 0 0 1 30 38 L 18 38', 'M 20 10 L 12 18 L 20 26'] },
  check: { stroke: ['M 10 25 L 20 35 L 38 13'] },
  close: { stroke: ['M 13 13 L 35 35', 'M 35 13 L 13 35'] },
  restore: { stroke: ['M 38 24 A 14 14 0 1 1 33 13', 'M 35 6 L 34 14 L 26 14'] },
  globe: { stroke: ['M 24 6 A 18 18 0 1 1 23.9 6 Z', 'M 6 24 L 42 24', 'M 24 6 Q 13 24 24 42', 'M 24 6 Q 35 24 24 42'] },
  print: { stroke: ['M 14 18 L 14 8 L 34 8 L 34 18', 'M 10 18 L 38 18 Q 41 18 41 21 L 41 32 L 34 32', 'M 14 32 L 7 32 L 7 21 Q 7 18 10 18', 'M 14 28 L 34 28 L 34 41 L 14 41 Z'] },
  share: { stroke: ['M 24 30 L 24 6', 'M 15 14 L 24 6 L 33 14', 'M 16 22 L 10 22 L 10 42 L 38 42 L 38 22 L 32 22'] },
  save: { stroke: ['M 24 8 L 24 30', 'M 15 22 L 24 31 L 33 22', 'M 9 32 L 9 40 L 39 40 L 39 32'] },
  shield: { stroke: ['M 24 6 L 39 11 Q 40 30 24 42 Q 8 30 9 11 Z', 'M 17 24 L 22 29 L 31 19'] },
  music: { stroke: ['M 18 34 L 18 10 L 38 6 L 38 30', 'M 18 14 L 38 10'], fill: ['M 18 34 m -6 0 a 6 5 0 1 0 12 0 a 6 5 0 1 0 -12 0', 'M 38 30 m -6 0 a 6 5 0 1 0 12 0 a 6 5 0 1 0 -12 0'] },
  dance: { stroke: ['M 24 12 A 4 4 0 1 1 23.9 12 Z', 'M 24 17 L 22 30 L 14 40', 'M 22 30 L 31 38', 'M 12 18 L 23 21 L 34 14'] },
  info: { stroke: ['M 24 6 A 18 18 0 1 1 23.9 6 Z', 'M 24 22 L 24 34'], fill: ['M 24 15 m -2.5 0 a 2.5 2.5 0 1 0 5 0 a 2.5 2.5 0 1 0 -5 0'] },
  heart: { stroke: ['M 24 40 Q 6 28 7 17 Q 9 8 18 9 Q 22 10 24 15 Q 26 10 30 9 Q 39 8 41 17 Q 42 28 24 40 Z'] },
  home: { stroke: ['M 7 23 L 24 8 L 41 23', 'M 12 19 L 12 40 L 36 40 L 36 19', 'M 20 40 L 20 29 L 28 29 L 28 40'] },
  certificate: { stroke: ['M 8 8 L 40 8 L 40 32 L 8 32 Z', 'M 14 16 L 34 16', 'M 14 23 L 26 23', 'M 30 28 A 5 5 0 1 1 29.9 28 Z', 'M 27 32 L 25 42 L 30 39 L 35 42 L 33 32'] },
  sparkles: { stroke: ['M 18 8 L 21 18 L 31 21 L 21 24 L 18 34 L 15 24 L 5 21 L 15 18 Z', 'M 35 26 L 37 32 L 43 34 L 37 36 L 35 42 L 33 36 L 27 34 L 33 32 Z'] },
  pencil: { stroke: ['M 32 6 L 42 16 L 16 42 L 6 42 L 6 32 Z', 'M 27 11 L 37 21', 'M 6 32 L 16 42'] },
} as const;

export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 40, color = 'ink', strokeWidth = 4.2 }: {
  name: IconName; size?: number; color?: ColorName; strokeWidth?: number;
}) {
  const paths = useMemo(() => {
    const def = ICONS[name] as { stroke: readonly string[]; fill?: readonly string[] };
    return {
      stroke: def.stroke.map((d) => Skia.Path.MakeFromSVGString(d)!).filter(Boolean),
      fill: (def.fill ?? []).map((d) => Skia.Path.MakeFromSVGString(d)!).filter(Boolean),
    };
  }, [name]);
  const s = size / 48;
  return (
    <Canvas style={{ width: size, height: size }} pointerEvents="none">
      <Group transform={[{ scale: s }]}>
        {paths.stroke.map((p, i) => (
          <Path key={`s${i}`} path={p} style="stroke" strokeWidth={strokeWidth} strokeCap="round" strokeJoin="round" color={colors[color]} />
        ))}
        {paths.fill.map((p, i) => (
          <Path key={`f${i}`} path={p} color={colors[color]} />
        ))}
      </Group>
    </Canvas>
  );
}

export const ICON_NAMES = Object.keys(ICONS) as IconName[];
