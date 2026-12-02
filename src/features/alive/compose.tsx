import { drawAsImage, Group, ImageFormat, Path, Rect, Skia, type SkImage } from '@shopify/react-native-skia';
import { Directory, File, Paths } from 'expo-file-system';
import React from 'react';
import { Image as RNImage } from 'react-native';

import { colors } from '../../design/tokens';
import { inkPath, TOOL_WIDTH, type InkStroke, type InkStyle } from '../../engine/draw/ink';
import { FigureLayers, type FillUniforms, type PlacedSticker, type ToolStroke } from '../../engine/alive/FigureLayers';

const imageCache = new Map<string, Promise<SkImage | null>>();
const INK_SCALE = 2;
const SAVED_MAX = 1536;

/** Loads a bundled asset (require id) or a file:// URI as a Skia image, cached. */
export function loadSkImage(src: number | string): Promise<SkImage | null> {
  const uri = typeof src === 'number' ? RNImage.resolveAssetSource(src).uri : src;
  let p = imageCache.get(uri);
  if (!p) {
    p = Skia.Data.fromURI(uri).then((d) => Skia.Image.MakeImageFromEncoded(d)).catch(() => null);
    imageCache.set(uri, p);
  }
  return p;
}

export type FigureSnapshot = {
  width: number;
  height: number;
  lines: SkImage;
  regions: SkImage;
  palette: SkImage;
  strokes: ToolStroke[];
  stickers: PlacedSticker[];
};

const NO_ANIM: FillUniforms = { animCenter: [0, 0], animRadius: 1e6, animId: -1, animPrev: [0, 0, 0, 0] };

/** The coloured figure with its paper cut-out edge, as one texture for the mesh. */
export function snapshotFigure(f: FigureSnapshot): Promise<SkImage> {
  return drawAsImage(
    <FigureLayers width={f.width} height={f.height} lines={f.lines} regions={f.regions} palette={f.palette}
      uniforms={NO_ANIM} strokes={f.strokes} stickers={f.stickers} />,
    { width: f.width, height: f.height },
  );
}

function sketchbookDir(): Directory {
  const d = new Directory(Paths.document, 'sketchbook');
  d.create({ intermediates: true, idempotent: true });
  return d;
}

/** Saves the finished picture (figure on warm paper) and keeps the lifted layers for later. */
export async function savePicture(
  entryId: string, f: FigureSnapshot, linesUri: string, regionsUri: string,
  box: { x: number; y: number; width: number; height: number },
) {
  // Crop to the drawing (square page, 14% breathing room), not the whole photographed sheet.
  const page = Math.max(box.width, box.height) * 1.28;
  // Capped at 1536 px: the sketchbook embeds every picture when printed or shared (the lift is 2048 px).
  const side = Math.round(Math.min(page, SAVED_MAX));
  const k = side / page;
  const w = side;
  const h = side;
  const ox = side / 2 - (box.x + box.width / 2) * k;
  const oy = side / 2 - (box.y + box.height / 2) * k;
  const img = await drawAsImage(
    <Group>
      <Rect x={0} y={0} width={w} height={h} color={colors.paper} />
      <Group transform={[{ translateX: ox }, { translateY: oy }, { scale: k }]}>
        <FigureLayers width={f.width} height={f.height} lines={f.lines} regions={f.regions} palette={f.palette}
          uniforms={NO_ANIM} strokes={f.strokes} stickers={f.stickers} />
      </Group>
    </Group>,
    { width: w, height: h },
  );
  const dir = sketchbookDir();
  const picture = new File(dir, `${entryId}.png`);
  picture.write(img.encodeToBytes(ImageFormat.PNG, 100));
  const lines = new File(dir, `${entryId}-lines.png`);
  const regions = new File(dir, `${entryId}-regions.png`);
  try {
    new File(linesUri).copy(lines);
    new File(regionsUri).copy(regions);
  } catch {
    // The picture is what matters; the layers are only kept for re-colouring.
  }
  return { pictureUri: picture.uri, linesUri: lines.uri, regionsUri: regions.uri };
}

/**
 * On-screen ink as a clean image the lift pipeline can read (flat mode, no paper detection).
 * Every line is dark whatever its colour (the lift reads lines, the child colours them next);
 * eraser strokes are white.
 */
export async function inkSnapshot(strokes: InkStroke[], styles: InkStyle[] = []): Promise<string> {
  // Drawn at 2x (the strokes live in a 1000-unit view box) so the lifted lines stay sharp on the stage.
  const img = await drawAsImage(
    <Group transform={[{ scale: INK_SCALE }]}>
      <Rect x={0} y={0} width={1000} height={1000} color="#FFFFFF" />
      {strokes.map((s, i) => {
        const st = styles[i];
        const eraser = st?.tool === 'eraser';
        return (
          <Path key={i} path={inkPath(s)} style="stroke" strokeWidth={eraser ? TOOL_WIDTH.eraser : 11} strokeCap="round" strokeJoin="round" color={eraser ? '#FFFFFF' : colors.cocoa} />
        );
      })}
    </Group>,
    { width: 1000 * INK_SCALE, height: 1000 * INK_SCALE },
  );
  const f = new File(Paths.cache, `ink-${Date.now()}.png`);
  f.write(img.encodeToBytes(ImageFormat.PNG, 100));
  return f.uri;
}
