import { File, Paths } from 'expo-file-system';

import { EVERYTHING_PRODUCT_ID, THEMES } from '../content/themes';
import i18n from '../i18n';
import { useEntitlements } from './entitlements';
import type { StoreAdapter } from './iap';

type MockMode = 'success' | 'pending' | 'fail' | 'cancel';

/**
 * Dev-only StoreKit stand-in for automated tests on the simulator (StoreKit testing only works
 * when Xcode launches the app). Enabled by Documents/qa-store.json: {"mode":"success","owned":[]}.
 * Never active in release builds.
 */
export function mockStore(): StoreAdapter | null {
  if (!__DEV__) return null;
  let cfg: { mode: MockMode; owned?: string[] } | null = null;
  try {
    const f = new File(Paths.document, 'qa-store.json');
    if (f.exists) cfg = JSON.parse(f.textSync());
  } catch {
    cfg = null;
  }
  if (!cfg) return null;
  const mode = cfg.mode;
  const restorable = cfg.owned ?? [];
  const dispatch = useEntitlements.getState().dispatch;
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  return {
    async connect() {},
    async products() {
      await wait(300);
      // Suggested tiers per storefront, so QA screenshots show plausible local prices.
      const lang = i18n.language ?? 'en';
      const [pack, all] = lang.startsWith('ja') ? ['¥450', '¥1,500'] : lang.startsWith('de') ? ['2,99 €', '9,99 €'] : ['$2.99', '$9.99'];
      return [
        ...THEMES.map((t) => ({ id: t.productId, displayPrice: pack, title: `${t.id} pack` })),
        { id: EVERYTHING_PRODUCT_ID, displayPrice: all, title: 'Everything' },
      ];
    },
    async buy(id) {
      dispatch({ type: 'start', id });
      await wait(600);
      if (mode === 'success') dispatch({ type: 'purchased', id });
      else if (mode === 'pending') dispatch({ type: 'pending', id });
      else if (mode === 'cancel') dispatch({ type: 'cancelled', id });
      else dispatch({ type: 'failed', id });
    },
    async restore() {
      await wait(500);
      dispatch({ type: 'sync', ids: restorable });
      return restorable.length;
    },
    async sync() {},
  };
}
