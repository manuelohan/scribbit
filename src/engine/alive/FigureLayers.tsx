import {
  AlphaType, BlendColor, ColorType, DashPathEffect, DiscretePathEffect, FilterMode, Group, Image, ImageShader,
  LinearGradient, MipmapMode, Morphology, Paint, Path, Rect, Shader, Shadow, Skia, vec,
  type SkImage, type SkRuntimeEffect,
} from '@shopify/react-native-skia';
import React, { useMemo } from 'react';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';

import { colors } from '../../design/tokens';
import { inkPath } from '../draw/ink';

export type ToolStroke = { tool: 'crayon' | 'brush' | 'glitter' | 'rainbow' | 'eraser'; color: string; points: number[]; width: number };
export type PlacedSticker = { key: string; image: SkImage; x: number; y: number; size: number; rotate: number };

/** Region id → RGBA, as a 256×4 texture (ids up to 1023). Alpha 0 = not coloured yet. */
export const PALETTE_W = 256;
export const PALETTE_H = 4;

export function paletteImage(fills: Record<number, string>): SkImage {
  const bytes = new Uint8Array(PALETTE_W * PALETTE_H * 4);
  for (const [id, hex] of Object.entries(fills)) {
    const n = Number(id);
    if (n <= 0 || n >= PALETTE_W * PALETTE_H) continue;
    const c = Skia.Color(hex);
    const o = n * 4;
    bytes[o] = Math.round(c[0]! * 255);
    bytes[o + 1] = Math.round(c[1]! * 255);
    bytes[o + 2] = Math.round(c[2]! * 255);
    bytes[o + 3] = 255;
  }
  return Skia.Image.MakeImage(
    { width: PALETTE_W, height: PALETTE_H, alphaType: AlphaType.Unpremul, colorType: ColorType.RGBA_8888 },
    Skia.Data.fromBytes(bytes),
    PALETTE_W * 4,
  )!;
}

const FILL_SKSL = `
uniform shader regions;
uniform shader palette;
uniform float2 animCenter;
uniform float animRadius;
uniform float animId;
uniform float4 animPrev;

half4 main(float2 p) {
  half4 r = regions.eval(p);
  if (r.a < 0.5) { return half4(0); }
  float id = floor(r.r * 255.0 + 0.5) + floor(r.g * 255.0 + 0.5) * 256.0;
  half4 c = palette.eval(float2(mod(id, 256.0) + 0.5, floor(id / 256.0) + 0.5));
  if (abs(id - animId) < 0.5 && distance(p, animCenter) > animRadius) { c = half4(animPrev); }
  return half4(c.rgb * c.a, c.a);
}`;

let fillEffect: SkRuntimeEffect | null = null;
export function getFillEffect(): SkRuntimeEffect {
  if (!fillEffect) fillEffect = Skia.RuntimeEffect.Make(FILL_SKSL)!;
  return fillEffect;
}

export type FillUniforms = { animCenter: number[]; animRadius: number; animId: number; animPrev: number[] };

const NEAREST = { filter: FilterMode.Nearest, mipmap: MipmapMode.None };
/** The child's sheet of paper under the alive figure (also the colour of an unfilled face). */
export const SHEET = '#FBF7EE';
/** Smooth scaling for the pencil lines and the dance texture (nearest made them blocky when scaled). */
export const SMOOTH = { filter: FilterMode.Linear, mipmap: MipmapMode.Linear };
export const RAINBOW = ['#FF6B57', '#FFC93C', '#5ED3A0', '#4FB3FF', '#A98BFF'];

export function ToolStrokeView({ s }: { s: ToolStroke }) {
  const path = useMemo(() => inkPath(s.points), [s.points]);
  if (s.tool === 'eraser') {
    // Rubs out colour (fills and paint) only: it sits in the colour layer, under the pencil lines.
    return <Path path={path} style="stroke" strokeWidth={s.width} strokeCap="round" strokeJoin="round" color="#000000" blendMode="dstOut" />;
  }
  if (s.tool === 'glitter') {
    return (
      <Group>
        <Path path={path} style="stroke" strokeWidth={s.width} strokeCap="round" color={s.color} opacity={0.9}>
          <DashPathEffect intervals={[0.1, s.width * 1.3]} />
        </Path>
        <Path path={path} style="stroke" strokeWidth={s.width * 0.45} strokeCap="round" color="#FFFFFF" opacity={0.9}>
          <DashPathEffect intervals={[0.1, s.width * 2.1]} phase={s.width * 0.6} />
        </Path>
      </Group>
    );
  }
  if (s.tool === 'rainbow') {
    const b = path.getBounds();
    return (
      <Path path={path} style="stroke" strokeWidth={s.width} strokeCap="round" strokeJoin="round">
        <LinearGradient start={vec(b.x, b.y)} end={vec(b.x + b.width, b.y + b.height)} colors={RAINBOW} />
      </Path>
    );
  }
  if (s.tool === 'brush') {
    // A soft paint brush: wide, round and a little see-through.
    return <Path path={path} style="stroke" strokeWidth={s.width} strokeCap="round" strokeJoin="round" color={s.color} opacity={0.78} />;
  }
  return (
    <Path path={path} style="stroke" strokeWidth={s.width} strokeCap="round" strokeJoin="round" color={s.color} opacity={0.88}>
      <DiscretePathEffect length={s.width * 0.27} deviation={s.width * 0.073} />
    </Path>
  );
}

/** One sticker; with a clock it sways and breathes gently in place (its own phase, never the dance). */
function StickerItem({ st, phase, clock }: { st: PlacedSticker; phase: number; clock?: SharedValue<number> }) {
  const transform = useDerivedValue(() => {
    const t = clock ? clock.value : 0;
    const sway = clock ? 0.06 * Math.sin(t / 650 + phase) : 0;
    const breathe = clock ? 1 + 0.035 * Math.sin(t / 480 + phase * 1.7) : 1;
    return [{ translateX: st.x }, { translateY: st.y }, { rotate: st.rotate + sway }, { scale: breathe }];
  });
  return (
    <Group transform={transform}>
      <Image image={st.image} x={-st.size / 2} y={-st.size / 2} width={st.size} height={st.size} fit="contain" />
    </Group>
  );
}

/**
 * The child's stickers, on top of everything (pencil lines included) at full strength, with a soft
 * drop shadow so they read as real stickers stuck on the page. `clock` (alive mode, motion allowed)
 * gives each a small idle sway.
 */
export function StickerLayer({ stickers, clock }: { stickers: PlacedSticker[]; clock?: SharedValue<number> }) {
  if (stickers.length === 0) return null;
  const s = Math.max(...stickers.map((st) => st.size));
  return (
    <Group layer={<Paint><Shadow dx={0} dy={s * 0.03} blur={s * 0.04} color="rgba(90,62,34,0.35)" /></Paint>}>
      {stickers.map((st, i) => (
        <StickerItem key={st.key} st={st} phase={i * 1.9} clock={clock} />
      ))}
    </Group>
  );
}

type Props = {
  width: number;
  height: number;
  lines: SkImage;
  regions: SkImage;
  palette: SkImage;
  uniforms: FillUniforms | SharedValue<FillUniforms>;
  strokes: ToolStroke[];
  liveStroke?: React.ReactNode;
  stickers: PlacedSticker[];
  /** White paper cut-out border and soft shadow: the drawing lifted off the page. */
  cutout?: boolean;
};

/** The child's figure: fills under crayon under the real pencil lines, then the stickers on top. The
 * fills and paint share one layer, so the eraser rubs out colour but never a sticker or a pencil line. */
export function FigureLayers({ width, height, lines, regions, palette, uniforms, strokes, liveStroke, stickers, cutout }: Props) {
  const effect = getFillEffect();
  const border = Math.max(6, Math.round(Math.max(width, height) * 0.012));
  const content = (
    <>
      <Group layer={<Paint />}>
        <Rect x={0} y={0} width={width} height={height}>
          <Shader source={effect} uniforms={uniforms}>
            <ImageShader image={regions} tx="clamp" ty="clamp" fit="none" sampling={NEAREST} />
            <ImageShader image={palette} tx="clamp" ty="clamp" fit="none" sampling={NEAREST} />
          </Shader>
        </Rect>
        {strokes.map((s, i) => (
          <ToolStrokeView key={i} s={s} />
        ))}
        {liveStroke}
      </Group>
      <Image image={lines} x={0} y={0} width={width} height={height} fit="fill" sampling={SMOOTH} />
      <StickerLayer stickers={stickers} />
    </>
  );
  if (!cutout) return <Group>{content}</Group>;
  return (
    <Group>
      {/* Silhouette = enclosed regions + lines, grown into a white paper edge with a soft shadow. */}
      <Group
        layer={
          <Paint>
            <Shadow dx={0} dy={border * 0.8} blur={border * 1.6} color="rgba(90,62,34,0.28)" />
          </Paint>
        }
      >
        <Group
          layer={
            <Paint>
              <Morphology radius={border} operator="dilate" />
            </Paint>
          }
        >
          <Group layer={<Paint><BlendColor color={colors.paper} mode="srcIn" /></Paint>}>
            <Image image={regions} x={0} y={0} width={width} height={height} fit="fill" />
            <Image image={lines} x={0} y={0} width={width} height={height} fit="fill" />
          </Group>
        </Group>
      </Group>
      {content}
    </Group>
  );
}
