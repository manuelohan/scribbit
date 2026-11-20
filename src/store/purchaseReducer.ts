/** Pure entitlement reducer: every StoreKit event funnels through here (unit-tested). */
export type EntState = { owned: string[]; pending: string[]; status: Record<string, PurchaseStatus> };
export type PurchaseStatus = 'idle' | 'purchasing' | 'pending' | 'failed' | 'done';

export type StoreEvent =
  | { type: 'start'; id: string }
  | { type: 'purchased'; id: string }
  | { type: 'pending'; id: string }
  | { type: 'cancelled'; id: string }
  | { type: 'failed'; id: string }
  /** Authoritative list of current entitlements from StoreKit (drops refunds and revocations). */
  | { type: 'sync'; ids: string[] };

const uniq = (a: string[]) => [...new Set(a)];

export function reduce(s: EntState, e: StoreEvent): EntState {
  switch (e.type) {
    case 'start':
      return { ...s, status: { ...s.status, [e.id]: 'purchasing' } };
    case 'purchased':
      return {
        owned: uniq([...s.owned, e.id]),
        pending: s.pending.filter((p) => p !== e.id),
        status: { ...s.status, [e.id]: 'done' },
      };
    case 'pending':
      return { ...s, pending: uniq([...s.pending, e.id]), status: { ...s.status, [e.id]: 'pending' } };
    case 'cancelled':
      return { ...s, status: { ...s.status, [e.id]: s.pending.includes(e.id) ? 'pending' : 'idle' } };
    case 'failed':
      return { ...s, status: { ...s.status, [e.id]: 'failed' } };
    case 'sync':
      return {
        owned: uniq(e.ids),
        pending: s.pending.filter((p) => !e.ids.includes(p)),
        status: s.status,
      };
  }
}
