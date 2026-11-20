import { File, Paths } from 'expo-file-system';
import { useEffect, useRef } from 'react';
import { runOnJS, useFrameCallback } from 'react-native-reanimated';

type Sample = { ui: number[]; js: number[] };

/**
 * Dev-only frame probe. Drop `Documents/qa-fps.txt` (contents: seconds to record, label on line 2)
 * and it records UI-thread (Reanimated frame callback) and JS-thread (requestAnimationFrame) frame
 * times, then writes `Documents/qa-fps-<label>.json`. Not mounted in release builds.
 */
export function FpsProbe() {
  const rec = useRef<{ until: number; label: string; s: Sample } | null>(null);
  const pushUi = (dt: number) => rec.current?.s.ui.push(dt);
  const frame = useFrameCallback((info) => {
    if (info.timeSincePreviousFrame != null) runOnJS(pushUi)(info.timeSincePreviousFrame);
  }, false);

  useEffect(() => {
    let raf = 0;
    let last = 0;
    const jsTick = (t: number) => {
      if (last) rec.current?.s.js.push(t - last);
      last = t;
      if (rec.current) raf = requestAnimationFrame(jsTick);
    };
    const poll = setInterval(() => {
      try {
        if (rec.current) {
          if (Date.now() < rec.current.until) return;
          const { label, s } = rec.current;
          rec.current = null;
          frame.setActive(false);
          cancelAnimationFrame(raf);
          const stats = (a: number[]) => {
            const sorted = [...a].sort((x, y) => x - y);
            const total = a.reduce((x, y) => x + y, 0);
            return {
              frames: a.length,
              fps: total ? Math.round((a.length / total) * 1000 * 10) / 10 : 0,
              p95ms: Math.round((sorted[Math.floor(sorted.length * 0.95)] ?? 0) * 10) / 10,
              over25ms: a.filter((x) => x > 25).length,
            };
          };
          new File(Paths.document, `qa-fps-${label}.json`).write(JSON.stringify({ label, ui: stats(s.ui), js: stats(s.js) }));
          return;
        }
        const trigger = new File(Paths.document, 'qa-fps.txt');
        if (!trigger.exists) return;
        const [secs, label] = trigger.textSync().trim().split('\n');
        trigger.delete();
        rec.current = { until: Date.now() + (Number(secs) || 6) * 1000, label: label || 'run', s: { ui: [], js: [] } };
        frame.setActive(true);
        last = 0;
        raf = requestAnimationFrame(jsTick);
      } catch {
        // QA hook only; ignore.
      }
    }, 500);
    return () => {
      clearInterval(poll);
      cancelAnimationFrame(raf);
    };
  }, [frame]);
  return null;
}
