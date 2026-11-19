import Storage from 'expo-sqlite/kv-store';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { Lesson } from '../content/schema';
import { EVERYTHING_PRODUCT_ID } from '../content/themes';

export function packProductId(theme: string): string {
  return `click.flyme.scribbit.pack.${theme}`;
}

/** isUnlocked(lesson) = free ∨ ownsPack(theme) ∨ everything. Everything covers future themes by rule. */
export function isUnlocked(lesson: Pick<Lesson, 'free' | 'theme'>, owned: readonly string[]): boolean {
  return lesson.free || owned.includes(EVERYTHING_PRODUCT_ID) || owned.includes(packProductId(lesson.theme));
}

export type PurchaseState = 'idle' | 'purchasing' | 'pending' | 'failed' | 'done';

type EntitlementState = {
  /** Product ids the family owns, mirrored from StoreKit and kept offline. */
  owned: string[];
  /** Products waiting on Ask to Buy approval. */
  pending: string[];
  grant: (ids: string[]) => void;
  revoke: (ids: string[]) => void;
  /** Replace with StoreKit's current entitlements (after a successful sync). */
  replaceAll: (ids: string[]) => void;
  setPending: (id: string, on: boolean) => void;
};

export const useEntitlements = create<EntitlementState>()(
  persist(
    (set, get) => ({
      owned: [],
      pending: [],
      grant: (ids) =>
        set({
          owned: [...new Set([...get().owned, ...ids])],
          pending: get().pending.filter((p) => !ids.includes(p)),
        }),
      revoke: (ids) => set({ owned: get().owned.filter((o) => !ids.includes(o)) }),
      replaceAll: (ids) => set({ owned: [...new Set(ids)], pending: get().pending.filter((p) => !ids.includes(p)) }),
      setPending: (id, on) =>
        set({ pending: on ? [...new Set([...get().pending, id])] : get().pending.filter((p) => p !== id) }),
    }),
    { name: 'scribbit.entitlements.v1', storage: createJSONStorage(() => Storage), version: 1 },
  ),
);

export function useIsUnlocked() {
  const owned = useEntitlements((s) => s.owned);
  return (lesson: Pick<Lesson, 'free' | 'theme'>) => isUnlocked(lesson, owned);
}
