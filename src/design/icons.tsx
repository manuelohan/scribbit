import { Canvas, Group, Path, Skia } from '@shopify/react-native-skia';
import React, { useMemo } from 'react';

import { colors, type ColorName } from './tokens';

/**
 * Small chrome only (back, close, replay, speaker, lock, undo and the grown-ups rows): round-capped
 * strokes on a 24×24 grid. Tools, worlds, rewards and tab items use the 3D art in `art.tsx`.
 */
const ICONS = {
  back: { stroke: ['M15 5 L8 12 L15 19'] },
  next: { stroke: ['M9 5 L16 12 L9 19'] },
  close: { stroke: ['M6.5 6.5 L17.5 17.5', 'M17.5 6.5 L6.5 17.5'] },
  replay: { stroke: ['M5.2 9.2 A7.6 7.6 0 1 1 4.6 13.6', 'M4.6 4.4 L4.9 9.4 L9.8 8.9'] },
  speaker: { stroke: ['M4 9.4 L7.6 9.4 L12 5.6 L12 18.4 L7.6 14.6 L4 14.6 Z', 'M15.6 9.4 Q17.2 12 15.6 14.6', 'M18.4 6.8 Q21.6 12 18.4 17.2'] },
  mute: { stroke: ['M4 9.4 L7.6 9.4 L12 5.6 L12 18.4 L7.6 14.6 L4 14.6 Z', 'M15.6 9.6 L20.2 14.4', 'M20.2 9.6 L15.6 14.4'] },
  lock: { stroke: ['M8 11 L16 11 Q19 11 19 14 L19 18 Q19 21 16 21 L8 21 Q5 21 5 18 L5 14 Q5 11 8 11 Z', 'M8 11 L8 8 A4 4 0 0 1 16 8 L16 11'] },
  undo: { stroke: ['M9 14 L4.5 9.5 L9 5', 'M4.5 9.5 L14.5 9.5 A5.5 5.5 0 0 1 14.5 20.5 L11 20.5'] },
  check: { stroke: ['M5.5 12.5 L10 17 L18.5 7.5'] },
  home: { stroke: ['M3.5 11 L12 4 L20.5 11', 'M6 9.5 L6 20 L18 20 L18 9.5', 'M10 20 L10 14.5 L14 14.5 L14 20'] },
  restore: { stroke: ['M18.8 9.2 A7.6 7.6 0 1 0 19.4 13.6', 'M19.4 4.4 L19.1 9.4 L14.2 8.9'] },
  globe: { stroke: ['M12 3 A9 9 0 1 1 11.99 3 Z', 'M3 12 L21 12', 'M12 3 Q6.5 12 12 21', 'M12 3 Q17.5 12 12 21'] },
  print: { stroke: ['M7 9 L7 4 L17 4 L17 9', 'M5 9 L19 9 Q20.5 9 20.5 10.5 L20.5 16 L17 16', 'M7 16 L3.5 16 L3.5 10.5 Q3.5 9 5 9', 'M7 14 L17 14 L17 20.5 L7 20.5 Z'] },
  share: { stroke: ['M12 15 L12 3.5', 'M7.5 7.5 L12 3.5 L16.5 7.5', 'M8 11 L5 11 L5 20.5 L19 20.5 L19 11 L16 11'] },
  save: { stroke: ['M12 4 L12 15', 'M7.5 11 L12 15.5 L16.5 11', 'M4.5 16 L4.5 20 L19.5 20 L19.5 16'] },
  shield: { stroke: ['M12 3 L19.5 5.5 Q20 15 12 21 Q4 15 4.5 5.5 Z', 'M8.5 12 L11 14.5 L15.5 9.5'] },
  info: { stroke: ['M12 3 A9 9 0 1 1 11.99 3 Z', 'M12 11 L12 17', 'M12 7.6 L12 7.7'] },
  music: { stroke: ['M9 17 L9 5 L19 3 L19 15', 'M9 7 L19 5', 'M9 17 A2.6 2.2 0 1 1 3.8 17 A2.6 2.2 0 1 1 9 17 Z', 'M19 15 A2.6 2.2 0 1 1 13.8 15 A2.6 2.2 0 1 1 19 15 Z'] },
  camera: { stroke: ['M4 8 L8 8 L9.5 5.5 L14.5 5.5 L16 8 L20 8 Q21 8 21 9 L21 18 Q21 19 20 19 L4 19 Q3 19 3 18 L3 9 Q3 8 4 8 Z', 'M12 10 A3.5 3.5 0 1 1 11.99 10 Z'] },
  tablet: { stroke: ['M6 3 L18 3 Q19.5 3 19.5 4.5 L19.5 19.5 Q19.5 21 18 21 L6 21 Q4.5 21 4.5 19.5 L4.5 4.5 Q4.5 3 6 3 Z', 'M10.5 18 L13.5 18'] },
  plus: { stroke: ['M12 5 L12 19', 'M5 12 L19 12'] },
} as const;

export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 24, color = 'cocoa', strokeWidth = 2.6 }: {
  name: IconName; size?: number; color?: ColorName; strokeWidth?: number;
}) {
  const paths = useMemo(
    () => (ICONS[name].stroke as readonly string[]).map((d) => Skia.Path.MakeFromSVGString(d)!).filter(Boolean),
    [name],
  );
  return (
    <Canvas style={{ width: size, height: size }} pointerEvents="none">
      <Group transform={[{ scale: size / 24 }]}>
        {paths.map((p, i) => (
          <Path key={i} path={p} style="stroke" strokeWidth={strokeWidth} strokeCap="round" strokeJoin="round" color={colors[color]} />
        ))}
      </Group>
    </Canvas>
  );
}

export const ICON_NAMES = Object.keys(ICONS) as IconName[];
