import { Linking } from 'react-native';

import PaperLift from '../../../modules/paper-lift';

/**
 * Cross-promotion between FlyMe Studio apps. Shown only behind the grown-ups gate (Apple 1.3).
 * Tiny Tints can mirror this table to promote Scribbit back in a later update.
 */
export const STUDIO_APPS = {
  tinyTints: { appId: '6817941941', fallbackUrl: 'https://apps.apple.com/app/id6817941941' },
} as const;

/** Opens Apple's in-app App Store sheet; falls back to the App Store URL. */
export async function openStudioApp(key: keyof typeof STUDIO_APPS): Promise<void> {
  const app = STUDIO_APPS[key];
  const shown = await PaperLift?.presentStoreProduct(app.appId).catch(() => false);
  if (!shown) await Linking.openURL(app.fallbackUrl).catch(() => {});
}
