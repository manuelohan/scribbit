import Storage from 'expo-sqlite/kv-store';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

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
  setLanguage: (l: Language | null) => void;
  setSounds: (on: boolean) => void;
  setMusic: (on: boolean) => void;
  setDrawMode: (m: 'paper' | 'screen') => void;
  completeLesson: (lessonId: string) => { firstTime: boolean };
  addSticker: (id: string) => boolean;
  addEntry: (e: SketchbookEntry) => void;
  updateEntry: (id: string, patch: Partial<SketchbookEntry>) => void;
  setCameraAsked: () => void;
};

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
    }),
    {
      name: 'scribbit.app.v1',
      storage: createJSONStorage(() => Storage),
      version: 1,
    },
  ),
);
