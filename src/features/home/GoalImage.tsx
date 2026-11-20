import { Canvas, ColorMatrix, Image as SkImage, useImage } from '@shopify/react-native-skia';
import { Image } from 'expo-image';
import React from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

// Luminance greyscale, lifted towards the paper so a locked drawing reads as "not yet".
const GREY = [
  0.21, 0.72, 0.07, 0, 0.12,
  0.21, 0.72, 0.07, 0, 0.11,
  0.21, 0.72, 0.07, 0, 0.09,
  0, 0, 0, 0.75, 0,
];

/** A lesson's coloured-pencil goal sticker; `grey` desaturates it (locked lessons). */
export function GoalImage({ source, width, height, grey, style }: {
  source: number | undefined; width: number; height: number; grey?: boolean; style?: StyleProp<ViewStyle>;
}) {
  const img = useImage(grey ? source : undefined);
  if (!source) return null;
  if (!grey) return <Image source={source} style={[{ width, height }, style as object]} contentFit="contain" transition={0} />;
  return (
    <Canvas style={[{ width, height }, style]} pointerEvents="none">
      {img && (
        <SkImage image={img} x={0} y={0} width={width} height={height} fit="contain">
          <ColorMatrix matrix={GREY} />
        </SkImage>
      )}
    </Canvas>
  );
}
