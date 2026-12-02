import {
  AlphaType, Canvas, ColorType, Group, Path, Rect, Shadow, Skia, useClock, type SkImage,
} from '@shopify/react-native-skia';
import React, { useMemo, useRef, useState } from 'react';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import {
  Easing, runOnJS, useDerivedValue, useReducedMotion, useSharedValue, withSequence, withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { colors } from '../../design/tokens';
import { FigureLayers, SHEET, StickerLayer, type FillUniforms, type PlacedSticker, type ToolStroke } from '../../engine/alive/FigureLayers';
import { MeshFigure } from '../../engine/alive/MeshFigure';
import type { Motion, RigInput } from '../../engine/alive/rig';
import { inkPath } from '../../engine/draw/ink';
import { isStrokeTool, STICKER_MAX, STICKER_MIN, type Tool } from '../colour/tools';

export type StageMode = 'colour' | 'alive';

type Props = {
  width: number;
  height: number;
  image: { width: number; height: number; lines: SkImage; regions: SkImage; palette: SkImage };
  /** Composed figure for the mesh (alive/dance). */
  texture: SkImage | null;
  mode: StageMode;
  rig: RigInput;
  motion: SharedValue<Motion>;
  hop: SharedValue<number>;
  lift: SharedValue<number>;
  eyeRadius: number;
  strokes: ToolStroke[];
  stickers: PlacedSticker[];
  fills: Record<number, string>;
  tool: Tool;
  color: string;
  toolWidth: number;
  onFill: (region: number, prev: string | undefined) => void;
  onStroke: (points: number[]) => void;
  onStickerTap: (x: number, y: number) => void;
  /** A two-finger pinch on a sticker (sticker tool) settled on a new size. */
  onStickerResize: (key: string, size: number) => void;
  onFigureTap: (viewX: number, viewY: number) => void;
};

/** Fits the drawing (not the whole photo) into the stage with breathing room. */
function fitBox(rig: RigInput, w: number, h: number) {
  const k = Math.min((w * 0.66) / rig.box.width, (h * 0.7) / rig.box.height);
  return {
    k,
    ox: w / 2 - (rig.box.x + rig.box.width / 2) * k,
    oy: h * 0.5 - (rig.box.y + rig.box.height / 2) * k,
  };
}

export function AliveStage(p: Props) {
  const reduce = useReducedMotion();
  const clock = useClock();
  const { k, ox, oy } = useMemo(() => fitBox(p.rig, p.width, p.height), [p.rig, p.width, p.height]);

  // Fill reveal: the newest fill spreads from the tap point.
  const animCenter = useSharedValue([0, 0]);
  const animRadius = useSharedValue(1e6);
  const animId = useSharedValue(-1);
  const animPrev = useSharedValue([0, 0, 0, 0]);
  const wiggle = useSharedValue(0);
  const uniforms = useDerivedValue<FillUniforms>(() => ({
    animCenter: animCenter.value,
    animRadius: animRadius.value,
    animId: animId.value,
    animPrev: animPrev.value,
  }));

  const live = useSharedValue<number[]>([]);
  const livePath = useDerivedValue(() => inkPath(live.value, Skia.Path.Make()));

  const toImage = (x: number, y: number) => [(x - ox) / k, (y - oy) / k] as const;

  const fillAt = (vx: number, vy: number) => {
    const [ix, iy] = toImage(vx, vy);
    const px = Math.round(ix);
    const py = Math.round(iy);
    if (px < 0 || py < 0 || px >= p.image.width || py >= p.image.height) return;
    const bytes = p.image.regions.readPixels(px, py, {
      width: 1, height: 1, colorType: ColorType.RGBA_8888, alphaType: AlphaType.Unpremul,
    });
    if (!bytes || bytes[3]! < 128) return;
    const id = bytes[0]! + bytes[1]! * 256;
    const prev = p.fills[id];
    const pc = prev ? Skia.Color(prev) : null;
    animPrev.value = pc ? [pc[0]!, pc[1]!, pc[2]!, 1] : [0, 0, 0, 0];
    animId.value = id;
    animCenter.value = [ix, iy];
    if (reduce) {
      animRadius.value = 1e6;
    } else {
      animRadius.value = 0;
      animRadius.value = withTiming(Math.hypot(p.image.width, p.image.height), { duration: 250, easing: Easing.out(Easing.quad) });
      wiggle.value = withSequence(withTiming(0.035, { duration: 75 }), withTiming(-0.035, { duration: 150 }), withTiming(0, { duration: 75 }));
    }
    p.onFill(id, prev);
  };

  // Pinch (sticker tool): the sticker under the fingers, or the newest one, grows or shrinks live.
  const [pinched, setPinched] = useState<{ key: string; size: number } | null>(null);
  const pinchFrom = useRef<{ key: string; size: number } | null>(null);
  const pinchSize = useRef(0);
  const side = Math.max(p.rig.box.width, p.rig.box.height);
  const pinch = Gesture.Pinch()
    .enabled(p.mode === 'colour' && p.tool === 'sticker' && p.stickers.length > 0)
    .runOnJS(true)
    .onStart((e) => {
      const [fx, fy] = toImage(e.focalX, e.focalY);
      const near = [...p.stickers].reverse().find((st) => Math.hypot(st.x - fx, st.y - fy) < st.size * 0.75);
      const st = near ?? p.stickers[p.stickers.length - 1]!;
      pinchFrom.current = { key: st.key, size: st.size };
      pinchSize.current = st.size;
      setPinched({ key: st.key, size: st.size });
    })
    .onUpdate((e) => {
      const from = pinchFrom.current;
      if (!from) return;
      const size = Math.min(side * STICKER_MAX, Math.max(side * STICKER_MIN, from.size * e.scale));
      pinchSize.current = size;
      setPinched({ key: from.key, size });
    })
    .onFinalize(() => {
      const from = pinchFrom.current;
      const size = pinchSize.current;
      pinchFrom.current = null;
      setPinched(null);
      if (from && Math.abs(size - from.size) > 1) p.onStickerResize(from.key, size);
    });
  const stickers = pinched ? p.stickers.map((st) => (st.key === pinched.key ? { ...st, size: pinched.size } : st)) : p.stickers;

  const drawing = p.mode === 'colour' && isStrokeTool(p.tool);
  const tap = Gesture.Tap()
    .maxDuration(400)
    .onEnd((e) => {
      if (p.mode === 'colour' && p.tool === 'fill') runOnJS(fillAt)(e.x, e.y);
      else if (p.mode === 'colour' && p.tool === 'sticker') {
        runOnJS(p.onStickerTap)((e.x - ox) / k, (e.y - oy) / k);
      } else if (p.mode === 'alive') runOnJS(p.onFigureTap)(e.x, e.y);
    });
  const pan = Gesture.Pan()
    .enabled(drawing)
    .minDistance(0)
    .maxPointers(1)
    .onBegin((e) => {
      live.value = [(e.x - ox) / k, (e.y - oy) / k];
    })
    .onUpdate((e) => {
      const x = (e.x - ox) / k;
      const y = (e.y - oy) / k;
      const a = live.value;
      const lx = a[a.length - 2] ?? x;
      const ly = a[a.length - 1] ?? y;
      if ((x - lx) * (x - lx) + (y - ly) * (y - ly) < 9) return;
      live.modify((arr) => {
        'worklet';
        arr.push(x, y);
        return arr;
      });
    })
    .onFinalize(() => {
      const pts = live.value;
      live.value = [];
      if (pts.length >= 2) runOnJS(p.onStroke)(pts);
    });
  const gesture = Gesture.Race(pinch, Gesture.Exclusive(pan, tap));

  const figureTransform = useDerivedValue(() => {
    const s = p.lift.value;
    const cx = p.rig.box.x + p.rig.box.width / 2;
    const cy = p.rig.box.y + p.rig.box.height / 2;
    return [
      { translateX: ox },
      { translateY: oy },
      { scale: k },
      { translateX: cx },
      { translateY: cy },
      { scale: s },
      { rotate: wiggle.value },
      { translateX: -cx },
      { translateY: -cy },
    ];
  });
  const liveColor = p.tool === 'glitter' ? colors.sun : p.tool === 'rainbow' ? colors.sky : p.color;
  const paperSide = Math.min(Math.max(p.rig.box.width, p.rig.box.height) * k * 1.32, p.width * 0.86, p.height * 0.96);
  const paperCx = ox + (p.rig.box.x + p.rig.box.width / 2) * k;
  const paperCy = oy + (p.rig.box.y + p.rig.box.height / 2) * k;

  return (
    <GestureDetector gesture={gesture}>
      <Canvas style={{ width: p.width, height: p.height }}>
        {/* The child's sheet of paper, tilted −4°, under the drawing (drawn straight on it, no cut-out edge). */}
        <Group transform={[{ translateX: paperCx }, { translateY: paperCy }, { rotate: -0.07 }]}>
          <Rect x={-paperSide / 2} y={-paperSide / 2} width={paperSide} height={paperSide} color={SHEET}>
            <Shadow dx={0} dy={6} blur={10} color="rgba(120,80,30,0.18)" />
          </Rect>
        </Group>
        <Group transform={figureTransform}>
          {p.mode === 'alive' && p.texture ? (
            <MeshFigure
              texture={p.texture}
              width={p.image.width}
              height={p.image.height}
              rig={p.rig}
              motion={p.motion}
              hop={p.hop}
              eyeRadius={p.eyeRadius}
            />
          ) : null}
          {/* Stickers stay put while the figure dances: stuck on the page, crisp, never warped. */}
          {p.mode === 'alive' && p.texture ? <StickerLayer stickers={stickers} clock={reduce ? undefined : clock} /> : null}
          {p.mode === 'alive' && p.texture ? null : (
            <FigureLayers
              width={p.image.width}
              height={p.image.height}
              lines={p.image.lines}
              regions={p.image.regions}
              palette={p.image.palette}
              uniforms={uniforms}
              strokes={p.strokes}
              stickers={stickers}
              liveStroke={
                p.tool === 'eraser' ? (
                  <Path path={livePath} style="stroke" strokeWidth={p.toolWidth} strokeCap="round" strokeJoin="round" color="#000000" blendMode="dstOut" />
                ) : (
                  <Path path={livePath} style="stroke" strokeWidth={p.toolWidth} strokeCap="round" strokeJoin="round" color={liveColor} opacity={0.85} />
                )
              }
            />
          )}
        </Group>
      </Canvas>
    </GestureDetector>
  );
}
