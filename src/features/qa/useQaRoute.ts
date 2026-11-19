import { router } from 'expo-router';
import { useEffect } from 'react';
import { Platform, Settings } from 'react-native';

/**
 * Dev-only: tools/sim.sh writes `qaRoute` into the app's NSUserDefaults so QA
 * screenshots can open any screen without the system "Open in…" prompt.
 */
export function useQaRoute(ready: boolean) {
  useEffect(() => {
    if (!__DEV__ || !ready || Platform.OS !== 'ios') return;
    const route = Settings.get('qaRoute') as string | undefined;
    if (route) {
      Settings.set({ qaRoute: '' });
      setTimeout(() => router.push(`/${route.replace(/^\//, '')}` as never), 300);
    }
  }, [ready]);
}
