import { create } from 'zustand';

import type { LiftResult } from '../../../modules/paper-lift';
import type { InkStroke } from '../../engine/draw/ink';

/** The drawing in progress (not persisted): on-screen ink or the photo, until it reaches the sketchbook. */
type Session = {
  lessonId: string | null;
  strokes: InkStroke[];
  photoUri: string | null;
  failedSnaps: number;
  lift: LiftResult | null;
  source: 'paper' | 'screen';
  start: (lessonId: string) => void;
  addStroke: (s: InkStroke) => void;
  undo: () => void;
  clear: () => void;
  setPhoto: (uri: string | null) => void;
  snapFailed: () => number;
  setLift: (lift: LiftResult | null, source: 'paper' | 'screen') => void;
};

export const useSession = create<Session>((set, get) => ({
  lessonId: null,
  strokes: [],
  photoUri: null,
  failedSnaps: 0,
  lift: null,
  source: 'paper',
  start: (lessonId) => {
    if (get().lessonId !== lessonId) set({ lessonId, strokes: [], photoUri: null, failedSnaps: 0, lift: null });
  },
  addStroke: (s) => set({ strokes: [...get().strokes, s] }),
  undo: () => set({ strokes: get().strokes.slice(0, -1) }),
  clear: () => set({ strokes: [] }),
  setPhoto: (photoUri) => set({ photoUri }),
  snapFailed: () => {
    const n = get().failedSnaps + 1;
    set({ failedSnaps: n });
    return n;
  },
  setLift: (lift, source) => set({ lift, source }),
}));
