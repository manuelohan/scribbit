import { useWindowDimensions } from 'react-native';

export type LayoutInfo = {
  width: number;
  height: number;
  isTablet: boolean;
  isLandscape: boolean;
  /** Type and spacing multiplier: 1 on iPad, smaller on phones. Touch targets never shrink. */
  scale: number;
  /** Side gutter for screen content. */
  gutter: number;
};

export function layoutFor(width: number, height: number): LayoutInfo {
  const isTablet = Math.min(width, height) >= 600;
  const isLandscape = width > height;
  const scale = isTablet ? (Math.min(width, height) >= 900 ? 1.08 : 1) : 0.78;
  return { width, height, isTablet, isLandscape, scale, gutter: isTablet ? 40 : 16 };
}

export function useLayout(): LayoutInfo {
  const { width, height } = useWindowDimensions();
  return layoutFor(width, height);
}
