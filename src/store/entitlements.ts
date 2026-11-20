import Storage from 'expo-sqlite/kv-store';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { Lesson } from '../content/schema';
import { EVERYTHING_PRODUCT_ID } from '../content/themes';
import { reduce, type EntState, type StoreEvent } from './purchaseReducer';

export function packProductId(theme: string): string {
  return `click.flyme.scribbit.pack.${theme}`;
}

/** isUnlocked(lesson) = free ∨ ownsPack(theme) ∨ everything. Everything covers future themes by rule. */
export function isUnlocked(lesson: Pick<Lesson, 'free' | 'theme'>, owned: readonly string[]): boolean {
  return lesson.free || owned.includes(EVERYTHING_PRODUCT_ID) || owned.includes(packProductId(lesson.theme));
}

type Store = EntState & { dispatch: (e: StoreEvent) => void };

/** What the family owns, mirrored from StoreKit and kept in SQLite so the app works offline. */
export const useEntitlements = create<Store>()(
  persist(
    (set, get) => ({
      owned: [],
      pending: [],
      status: {},
      dispatch: (e) => {
        const { owned, pending, status } = get();
        set(reduce({ owned, pending, status }, e));
      },
    }),
    {
      name: 'scribbit.entitlements.v1',
      storage: createJSONStorage(() => Storage),
      version: 1,
      // Purchase progress is per session; ownership and Ask to Buy survive restarts.
      partialize: (s) => ({ owned: s.owned, pending: s.pending }),
    },
  ),
);

export function useIsUnlocked() {
  const owned = useEntitlements((s) => s.owned);
  return (lesson: Pick<Lesson, 'free' | 'theme'>) => isUnlocked(lesson, owned);
}
