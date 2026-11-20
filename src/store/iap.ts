import {
  ErrorCode, fetchProducts, finishTransaction, getAvailablePurchases, initConnection, purchaseErrorListener,
  purchaseUpdatedListener, requestPurchase, restorePurchases, type Product, type Purchase,
} from 'expo-iap';
import { AppState } from 'react-native';

import { EVERYTHING_PRODUCT_ID, THEMES } from '../content/themes';
import { useEntitlements } from './entitlements';
import { mockStore } from './mockStore';

export const PRODUCT_IDS = [...THEMES.map((t) => t.productId), EVERYTHING_PRODUCT_ID];

export type StoreProduct = { id: string; displayPrice: string; title: string };

export type StoreAdapter = {
  connect(): Promise<void>;
  products(): Promise<StoreProduct[]>;
  buy(id: string): Promise<void>;
  restore(): Promise<number>;
  sync(): Promise<void>;
};

const dispatch = (e: Parameters<ReturnType<typeof useEntitlements.getState>['dispatch']>[0]) =>
  useEntitlements.getState().dispatch(e);

async function handlePurchase(p: Purchase) {
  const id = p.productId;
  if (p.purchaseState === 'pending' || p.purchaseState === 'deferred') {
    dispatch({ type: 'pending', id });
    return;
  }
  if (p.purchaseState === 'purchased' || p.purchaseState === 'restored') {
    dispatch({ type: 'purchased', id });
    await finishTransaction({ purchase: p, isConsumable: false }).catch(() => {});
  }
}

let connected: Promise<void> | null = null;

/** StoreKit 2 through expo-iap: non-consumables only, live prices, Ask to Buy, restore, revocation. */
const storeKit: StoreAdapter = {
  connect() {
    if (!connected) {
      connected = (async () => {
        await initConnection();
        purchaseUpdatedListener((p) => {
          handlePurchase(p);
        });
        purchaseErrorListener((err) => {
          const id = err.productId ?? '';
          if (err.code === ErrorCode.DeferredPayment) dispatch({ type: 'pending', id });
          else if (err.code === ErrorCode.UserCancelled) dispatch({ type: 'cancelled', id });
          else dispatch({ type: 'failed', id });
        });
        // Revocations, refunds and Ask to Buy approvals show up on the next sync.
        AppState.addEventListener('change', (s) => {
          if (s === 'active') storeKit.sync().catch(() => {});
        });
      })().catch((e) => {
        connected = null;
        throw e;
      });
    }
    return connected;
  },
  async products() {
    await storeKit.connect();
    const list = ((await fetchProducts({ skus: PRODUCT_IDS, type: 'in-app' })) ?? []) as Product[];
    return list.map((p) => ({ id: p.id, displayPrice: p.displayPrice, title: p.title }));
  },
  async buy(id) {
    await storeKit.connect();
    dispatch({ type: 'start', id });
    await requestPurchase({ request: { ios: { sku: id }, android: { skus: [id] } }, type: 'in-app' }).catch(() => {});
  },
  async restore() {
    await storeKit.connect();
    await restorePurchases().catch(() => {});
    await storeKit.sync();
    return useEntitlements.getState().owned.length;
  },
  async sync() {
    await storeKit.connect();
    const purchases = await getAvailablePurchases({ onlyIncludeActiveItemsIOS: true });
    const ids = purchases
      .filter((p) => PRODUCT_IDS.includes(p.productId))
      .filter((p) => !('revocationDateIOS' in p && p.revocationDateIOS))
      .map((p) => p.productId);
    dispatch({ type: 'sync', ids });
  },
};

/** The dev-only mock (switched on by Documents/qa-store.json) lets Maestro test every purchase path. */
export function store(): StoreAdapter {
  return mockStore() ?? storeKit;
}

/** Called once at start-up: mirror StoreKit's entitlements; offline keeps the SQLite copy. */
export function syncOnLaunch() {
  store().sync().catch(() => {});
}
