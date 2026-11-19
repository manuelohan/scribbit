import { Skia, type SkPath } from '@shopify/react-native-skia';

const cache = new Map<string, SkPath>();

/** Parsed Skia path for an SVG `d` string, cached for the session. */
export function skPath(d: string): SkPath {
  let p = cache.get(d);
  if (!p) {
    p = Skia.Path.MakeFromSVGString(d) ?? Skia.Path.Make();
    cache.set(d, p);
  }
  return p;
}

/** One combined path for many strokes (cheap to draw in thumbnails). */
export function combined(ds: string[]): SkPath {
  const key = ds.join('|');
  let p = cache.get(key);
  if (!p) {
    p = Skia.Path.Make();
    for (const d of ds) p.addPath(skPath(d));
    cache.set(key, p);
  }
  return p;
}
