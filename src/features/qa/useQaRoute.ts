import { File, Paths } from 'expo-file-system';
import { router } from 'expo-router';
import { useEffect } from 'react';

import { useApp } from '../../store/useApp';

/**
 * Dev-only: tools/sim.sh drops `qa-route.txt` into the app's Documents folder so QA
 * screenshots can open any screen without the system "Open in…" prompt; `qa-state.json`
 * (tools/ui-v2-shots.sh) seeds progress the same way.
 */
export function useQaRoute(ready: boolean) {
  useEffect(() => {
    if (!__DEV__ || !ready) return;
    try {
      // Dev-only: `qa-state.json` seeds progress (name, stars, completed lessons) for reference screenshots.
      const state = new File(Paths.document, 'qa-state.json');
      if (state.exists) {
        useApp.setState(JSON.parse(state.textSync()));
        state.delete();
      }
    } catch {
      // QA hook only; ignore.
    }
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
