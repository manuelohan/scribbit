import { Image, type ImageStyle } from 'expo-image';
import React from 'react';
import type { StyleProp } from 'react-native';

/** The 3D clay objects (Vertex, cut out; design/v2/assets). Tools, rewards and tab items. */
export const ART = {
  pencil: require('../../assets/ui/tool-pencil.png'),
  crayon: require('../../assets/ui/tool-crayon.png'),
  brush: require('../../assets/ui/tool-brush.png'),
  eraser: require('../../assets/ui/tool-eraser.png'),
  bucket: require('../../assets/ui/tool-bucket.png'),
  glitter: require('../../assets/ui/tool-glitter.png'),
  wand: require('../../assets/ui/tool-wand.png'),
  camera: require('../../assets/ui/tool-camera.png'),
  paper: require('../../assets/ui/tool-paper.png'),
  home: require('../../assets/ui/tab-home.png'),
  star: require('../../assets/ui/rw-star.png'),
  starGrey: require('../../assets/ui/rw-star-grey.png'),
  trophy: require('../../assets/ui/rw-trophy.png'),
  medal: require('../../assets/ui/rw-medal.png'),
  gift: require('../../assets/ui/rw-gift.png'),
  rainbow: require('../../assets/ui/rw-rainbow.png'),
  crayons: require('../../assets/ui/rw-crayons.png'),
  bolt: require('../../assets/ui/rw-bolt.png'),
  flame: require('../../assets/ui/rw-flame.png'),
} as const;

export type ArtName = keyof typeof ART;

/** A 3D asset fitted into a box (contain), no background. */
export function Art({ name, source, size, width, height, style, dim }: {
  name?: ArtName; source?: number; size?: number; width?: number; height?: number;
  style?: StyleProp<ImageStyle>;
  /** Faded (unearned or locked). Use `starGrey` for an unearned star. */
  dim?: boolean;
}) {
  const w = width ?? size ?? 48;
  const h = height ?? size ?? 48;
  return (
    <Image
      source={source ?? (name ? ART[name] : undefined)}
      style={[{ width: w, height: h }, dim && { opacity: 0.45 }, style]}
      contentFit="contain"
      transition={0}
      accessibilityIgnoresInvertColors
    />
  );
}
