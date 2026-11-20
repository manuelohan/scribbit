import Storage from 'expo-sqlite/kv-store';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import {
  baseFrom, dayKey, newlyDone, shouldAdvance, STAR_FOR, type Challenge, type ChallengeState,
} from '../features/rewards/progress';
import type { Language } from '../i18n';

export type SketchbookEntry = {
  id: string;
  lessonId: string;
  /** file:// URIs in the document directory. */
  linesUri: string;
  regionsUri?: string;
  /** Coloured snapshot, used for the sketchbook page, saving and printing. */
  pictureUri?: string;
  createdAt: number;
  source: 'paper' | 'screen';
};

type AppState = {
  language: Language | null;
  sounds: boolean;
  music: boolean;
  drawMode: 'paper' | 'screen';
  completed: string[];
  stickers: string[];
  sketchbook: SketchbookEntry[];
  cameraAsked: boolean;
  /** First name for "Hi, Mia!" and "by Mia"; set by a grown-up, never required. */
  childName: string;
  /** Stars per lesson, 0–3 (progress.ts). */
  stars: Record<string, number>;
  /** Every distinct colour the child has used, saves in total and per theme (for "Today's stickers"). */
  colours: string[];
  saves: number;
  savesByTheme: Record<string, number>;
  challenge: ChallengeState;
  setLanguage: (l: Language | null) => void;
  setSounds: (on: boolean) => void;
  setMusic: (on: boolean) => void;
  setDrawMode: (m: 'paper' | 'screen') => void;
  completeLesson: (lessonId: string) => { firstTime: boolean };
  addSticker: (id: string) => boolean;
  addEntry: (e: SketchbookEntry) => void;
  updateEntry: (id: string, patch: Partial<SketchbookEntry>) => void;
  setCameraAsked: () => void;
  setChildName: (name: string) => void;
  /** Raises the lesson to at least `n` stars; returns how many were gained. */
  earnStars: (lessonId: string, step: keyof typeof STAR_FOR) => number;
  /** Counts a saved drawing; returns the challenges it just completed. */
  recordSave: (lessonId: string, theme: string, colours: string[]) => Challenge[];
  /** Moves to the next challenge set when the last one was finished on an earlier day. */
  refreshChallenges: () => void;
};

const FIRST_CHALLENGE: ChallengeState = { set: 0, base: { colours: 0, saves: 0, savesByTheme: {} }, done: [], finishedOn: null };

/** Child progress and settings, persisted on device in SQLite. */
export const useApp = create<AppState>()(
  persist(
    (set, get) => ({
      language: null,
      sounds: true,
      music: true,
      drawMode: 'paper',
      completed: [],
      stickers: [],
      sketchbook: [],
      cameraAsked: false,
      childName: '',
      stars: {},
      colours: [],
      saves: 0,
      savesByTheme: {},
      challenge: FIRST_CHALLENGE,
      setLanguage: (language) => set({ language }),
      setSounds: (sounds) => set({ sounds }),
      setMusic: (music) => set({ music }),
      setDrawMode: (drawMode) => set({ drawMode }),
      completeLesson: (lessonId) => {
        const firstTime = !get().completed.includes(lessonId);
        if (firstTime) set({ completed: [...get().completed, lessonId] });
        return { firstTime };
      },
      addSticker: (id) => {
        if (get().stickers.includes(id)) return false;
        set({ stickers: [...get().stickers, id] });
        return true;
      },
      addEntry: (e) => set({ sketchbook: [e, ...get().sketchbook] }),
      updateEntry: (id, patch) =>
        set({ sketchbook: get().sketchbook.map((e) => (e.id === id ? { ...e, ...patch } : e)) }),
      setCameraAsked: () => set({ cameraAsked: true }),
      setChildName: (childName) => set({ childName: childName.trim().slice(0, 24) }),
      earnStars: (lessonId, step) => {
        const before = get().stars[lessonId] ?? 0;
        const after = Math.max(before, STAR_FOR[step]);
        if (after > before) set({ stars: { ...get().stars, [lessonId]: after } });
        return after - before;
      },
      recordSave: (_lessonId, theme, used) => {
        const s = get();
        const colours = [...new Set([...s.colours, ...used.map((c) => c.toUpperCase())])];
        const counters = { colours, saves: s.saves + 1, savesByTheme: { ...s.savesByTheme, [theme]: (s.savesByTheme[theme] ?? 0) + 1 } };
        const fresh = newlyDone(s.challenge, counters);
        const done = [...s.challenge.done, ...fresh.map((c) => c.id)];
        const finished = done.length >= 3 && s.challenge.done.length < 3;
        set({ ...counters, challenge: { ...s.challenge, done, finishedOn: finished ? dayKey() : s.challenge.finishedOn } });
        return fresh;
      },
      refreshChallenges: () => {
        const s = get();
        if (!shouldAdvance(s.challenge)) return;
        set({ challenge: { set: s.challenge.set + 1, base: baseFrom(s), done: [], finishedOn: null } });
      },
    }),
    {
      name: 'scribbit.app.v1',
      storage: createJSONStorage(() => Storage),
      version: 2,
      // v1 → v2: finished lessons already earned their three stars.
      migrate: (old, version) => {
        const o = (old ?? {}) as Partial<AppState>;
        if (version < 2) {
          const stars: Record<string, number> = {};
          for (const id of o.completed ?? []) stars[id] = 3;
          const saves = o.sketchbook?.length ?? 0;
          return { ...o, stars, saves, colours: [], savesByTheme: {}, childName: '', challenge: { ...FIRST_CHALLENGE, base: { colours: 0, saves, savesByTheme: {} } } } as AppState;
        }
        return o as AppState;
      },
    },
  ),
);
