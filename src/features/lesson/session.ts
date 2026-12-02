import { create } from 'zustand';

import type { LiftResult } from '../../../modules/paper-lift';
import { DEFAULT_STYLE, type InkStroke, type InkStyle } from '../../engine/draw/ink';

/** The drawing in progress (not persisted): on-screen ink or the photo, until it reaches the sketchbook. */
type Session = {
  lessonId: string | null;
  strokes: InkStroke[];
  /** Tool and colour of each stroke, index-aligned with `strokes`. */
  styles: InkStyle[];
  photoUri: string | null;
  failedSnaps: number;
  lift: LiftResult | null;
  source: 'paper' | 'screen';
  /** The lesson's stars when this go at it began (for "+N stars" at the end). */
  starsAtStart: number;
  start: (lessonId: string, stars?: number) => void;
  addStroke: (s: InkStroke, style?: InkStyle) => void;
  undo: () => void;
  clear: () => void;
  setPhoto: (uri: string | null) => void;
  snapFailed: () => number;
  setLift: (lift: LiftResult | null, source: 'paper' | 'screen') => void;
};

const staleLift = (s: Session) => (s.lift && s.source === 'screen' ? { lift: null } : {});

export const useSession = create<Session>((set, get) => ({
  lessonId: null,
  strokes: [],
  styles: [],
  photoUri: null,
  failedSnaps: 0,
  lift: null,
  source: 'paper',
  starsAtStart: 0,
  start: (lessonId, stars = 0) => {
    if (get().lessonId !== lessonId) set({ lessonId, strokes: [], styles: [], photoUri: null, failedSnaps: 0, lift: null, starsAtStart: stars });
  },
  // Changing on-screen ink makes an earlier lift of that ink stale: the alive screen lifts again.
  addStroke: (s, style = DEFAULT_STYLE) => set({ strokes: [...get().strokes, s], styles: [...get().styles, style], ...staleLift(get()) }),
  undo: () => set({ strokes: get().strokes.slice(0, -1), styles: get().styles.slice(0, -1), ...staleLift(get()) }),
  clear: () => set({ strokes: [], styles: [], ...staleLift(get()) }),
  setPhoto: (photoUri) => set({ photoUri }),
  snapFailed: () => {
    const n = get().failedSnaps + 1;
    set({ failedSnaps: n });
    return n;
  },
  setLift: (lift, source) => set({ lift, source }),
}));
