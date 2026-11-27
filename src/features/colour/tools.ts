import type { ArtName } from '../../design/art';

export type Tool = 'fill' | 'crayon' | 'brush' | 'glitter' | 'rainbow' | 'eraser' | 'sticker';

/** Tools that paint with a finger (and so take a size). */
export const STROKE_TOOLS = ['crayon', 'brush', 'glitter', 'rainbow', 'eraser'] as const;
export type StrokeTool = (typeof STROKE_TOOLS)[number];
export const isStrokeTool = (t: Tool): t is StrokeTool => (STROKE_TOOLS as readonly string[]).includes(t);

/** Fill / Crayon / Brush / Glitter / Magic (rainbow) / Eraser in 3D, then the child's stickers. */
export const TOOLS: { id: Tool; art: ArtName; labelKey: string }[] = [
  { id: 'fill', art: 'bucket', labelKey: 'tool.fill' },
  { id: 'crayon', art: 'crayon', labelKey: 'tool.crayon' },
  { id: 'brush', art: 'brush', labelKey: 'tool.brush' },
  { id: 'glitter', art: 'glitter', labelKey: 'tool.glitter' },
  { id: 'rainbow', art: 'wand', labelKey: 'tool.magic' },
  { id: 'eraser', art: 'eraser', labelKey: 'tool.eraser' },
  { id: 'sticker', art: 'star', labelKey: 'tool.sticker' },
];

/** Ten big pencil-box colours (v2 palette card). */
export const SWATCHES = [
  '#FF7A59', '#FFC23D', '#FFE45C', '#5CC8A8', '#6EC3F5',
  '#7C8CF8', '#C78BFA', '#FF9EC4', '#A0673A', '#4A3F35',
];

/** Tool widths in lifted-image pixels (the lift is ~1024 px on its long side). */
export const WIDTHS: Record<StrokeTool, number> = { crayon: 22, brush: 44, glitter: 18, rainbow: 26, eraser: 40 };

/** Thin, middle and thick: multipliers on a tool's width. */
export const SIZES = [0.55, 1, 1.8] as const;
