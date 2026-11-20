import { useWindowDimensions } from 'react-native';

export type LayoutInfo = {
  width: number;
  height: number;
  isTablet: boolean;
  isLandscape: boolean;
  /** Type and spacing multiplier: 1 on an 11" iPad (the 820 pt v2 reference), smaller on phones. */
  scale: number;
  /** Side gutter for screen content (40 pt in the v2 reference). */
  gutter: number;
  /** A reference-design number scaled for this device. */
  s: (n: number) => number;
};

export function layoutFor(width: number, height: number): LayoutInfo {
  const isTablet = Math.min(width, height) >= 600;
  const isLandscape = width > height;
  const scale = isTablet ? (Math.min(width, height) >= 900 ? 1.1 : 1) : 0.78;
  const gutter = isTablet ? Math.round(40 * scale) : 18;
  return { width, height, isTablet, isLandscape, scale, gutter, s: (n: number) => Math.round(n * scale) };
}

export function useLayout(): LayoutInfo {
  const { width, height } = useWindowDimensions();
  return layoutFor(width, height);
}
