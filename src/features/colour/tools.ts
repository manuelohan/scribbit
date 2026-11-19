import type { IconName } from '../../design/icons';

export type Tool = 'fill' | 'crayon' | 'glitter' | 'rainbow' | 'sticker';

export const TOOLS: { id: Tool; icon: IconName; labelKey: string }[] = [
  { id: 'fill', icon: 'bucket', labelKey: 'tool.fill' },
  { id: 'crayon', icon: 'crayon', labelKey: 'tool.crayon' },
  { id: 'glitter', icon: 'glitter', labelKey: 'tool.glitter' },
  { id: 'rainbow', icon: 'rainbow', labelKey: 'tool.rainbow' },
  { id: 'sticker', icon: 'star', labelKey: 'tool.sticker' },
];

/** Twelve friendly pencil-box colours (mockup 5), each with a spoken-free swatch. */
export const SWATCHES = [
  '#FFC93C', '#F7C98B', '#FF9F45', '#FF6B57',
  '#6CBF4E', '#5ED3A0', '#4FB3FF', '#C2416B',
  '#A98BFF', '#C9A7FF', '#9B6A3C', '#3B302A',
];

/** Tool widths in lifted-image pixels (the lift is ~1024 px on its long side). */
export const WIDTHS = { crayon: 22, glitter: 18, rainbow: 26 } as const;
