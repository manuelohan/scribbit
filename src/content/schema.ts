import { z } from 'zod';

export const THEME_IDS = ['animals', 'dinosaurs', 'vehicles', 'monsters', 'space', 'ocean'] as const;
export const LEVELS = ['easy', 'medium', 'tricky'] as const;
export const RIGS = ['quadruped', 'biped', 'vehicle', 'fish', 'rocket', 'blob'] as const;
export const HINTS = [
  'circle', 'oval', 'curve', 'line', 'zigzag', 'triangle', 'dot', 'wave', 'loop', 'rectangle',
] as const;

/** Steps per level, fixed by the content spec. */
export const STEPS_BY_LEVEL = { easy: 4, medium: 6, tricky: 8 } as const;

const point = z.tuple([z.number(), z.number()]);
const points = z.array(point).min(1).max(4);

export const stepSchema = z.object({
  strokes: z.array(z.string().min(3)).min(1).max(3),
  sayKey: z.string().regex(/^step\.[a-z0-9-]+\.\d+$/),
  hint: z.enum(HINTS),
});

export const anchorsSchema = z.object({
  eyes: points,
  ears: points.optional(),
  tail: point.optional(),
  feet: points.optional(),
  fins: points.optional(),
  wheels: points.optional(),
  flame: point.optional(),
  arms: points.optional(),
});

export const lessonSchema = z
  .object({
    id: z.string().regex(/^[a-z]+-[a-z0-9-]+$/),
    // Theme is a free string so future packs need no schema change.
    theme: z.string().regex(/^[a-z]+$/),
    level: z.enum(LEVELS),
    free: z.boolean(),
    titleKey: z.string().regex(/^lesson\.[a-z0-9-]+$/),
    viewBox: z.tuple([z.literal(0), z.literal(0), z.literal(1000), z.literal(1000)]),
    steps: z.array(stepSchema).min(4).max(8),
    anchors: anchorsSchema,
    rig: z.enum(RIGS),
  })
  .refine((l) => l.steps.length === STEPS_BY_LEVEL[l.level], {
    message: 'step count must match level (easy 4, medium 6, tricky 8)',
  })
  .refine((l) => l.id.startsWith(`${l.theme}-`), { message: 'id must start with theme' });

export type Lesson = z.infer<typeof lessonSchema>;
export type LessonStep = z.infer<typeof stepSchema>;
export type Anchors = z.infer<typeof anchorsSchema>;
export type Level = (typeof LEVELS)[number];
export type Rig = (typeof RIGS)[number];
export type ThemeId = string;
