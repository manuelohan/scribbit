import { File, Paths } from 'expo-file-system';
import { router } from 'expo-router';
import { useEffect } from 'react';

/**
 * Dev-only: tools/sim.sh drops `qa-route.txt` into the app's Documents folder so QA
 * screenshots can open any screen without the system "Open in…" prompt.
 */
export function useQaRoute(ready: boolean) {
  useEffect(() => {
    if (!__DEV__ || !ready) return;
    try {
      const f = new File(Paths.document, 'qa-route.txt');
      if (!f.exists) return;
      const route = f.textSync().trim();
      f.delete();
      if (route) setTimeout(() => router.push(`/${route.replace(/^\//, '')}` as never), 300);
    } catch {
      // QA hook only; ignore.
    }
  }, [ready]);
}
