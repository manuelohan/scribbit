import { Canvas, Path, Skia, useClock } from '@shopify/react-native-skia';
import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';
import { useDerivedValue, useSharedValue } from 'react-native-reanimated';

import { colors } from '../../design/tokens';

const COLORS = [colors.coral, colors.honeyDeep, colors.sky, colors.mint, colors.grape];

type Particle = { x: number; y: number; vx: number; vy: number; spin: number; size: number; c: number };

function makeParticles(n: number, w: number, h: number, burst?: { x: number; y: number }): Particle[] {
  return Array.from({ length: n }, (_, i) => {
    const a = Math.random() * Math.PI * 2;
    const speed = burst ? 120 + Math.random() * 180 : 0;
    return {
      x: burst ? burst.x : Math.random() * w,
      y: burst ? burst.y : -20 - Math.random() * h * 0.3,
      vx: burst ? Math.cos(a) * speed : (Math.random() - 0.5) * 120,
      vy: burst ? Math.sin(a) * speed - 80 : 200 + Math.random() * 260,
      spin: (Math.random() - 0.5) * 12,
      size: burst ? 6 + Math.random() * 6 : 8 + Math.random() * 8,
      c: i % COLORS.length,
    };
  });
}

/**
 * Confetti rain (1.2 s) or a small sparkle burst at a point (0.5 s). Each change of `trigger`
 * starts a new burst; drawn on the UI thread as five coloured paths.
 */
export function Confetti(props: {
  trigger: number; width: number; height: number; burst?: { x: number; y: number };
}) {
  // Mount the canvas only while a burst plays: a finished, full-screen canvas left mounted keeps
  // redrawing every frame and, on a real iPhone returning from the background, can show stale
  // pixels over the views beneath it.
  const [live, setLive] = useState(0);
  const duration = props.burst ? 500 : 1200;
  useEffect(() => {
    if (props.trigger <= 0) return;
    setLive(props.trigger);
    const t = setTimeout(() => setLive(0), duration + 100);
    return () => clearTimeout(t);
  }, [props.trigger, duration]);
  if (!live) return null;
  return <ConfettiBurst {...props} />;
}

function ConfettiBurst({ trigger, width, height, burst }: {
  trigger: number; width: number; height: number; burst?: { x: number; y: number };
}) {
  const clock = useClock();
  const start = useSharedValue(-1e9);
  const duration = burst ? 500 : 1200;
  const particles = useMemo(() => (trigger > 0 ? makeParticles(burst ? 10 : 44, width, height, burst) : []), [trigger, width, height, burst]);
  useEffect(() => {
    if (trigger > 0) start.value = clock.value;
  }, [trigger, clock, start]);

  const paths = useDerivedValue(() => {
    const t = (clock.value - start.value) / 1000;
    const out = COLORS.map(() => Skia.Path.Make());
    if (t < 0 || t * 1000 > duration) return out;
    for (const p of particles) {
      const x = p.x + p.vx * t;
      const y = p.y + p.vy * t + 260 * t * t;
      const a = p.spin * t;
      const s = p.size * (burst ? 1 - t / (duration / 1000) : 1);
      const c = Math.cos(a) * s;
      const d = Math.sin(a) * s;
      const path = out[p.c]!;
      path.moveTo(x - c, y - d);
      path.lineTo(x + d, y - c);
      path.lineTo(x + c, y + d);
      path.lineTo(x - d, y + c);
      path.close();
    }
    return out;
  });
  const p0 = useDerivedValue(() => paths.value[0]!);
  const p1 = useDerivedValue(() => paths.value[1]!);
  const p2 = useDerivedValue(() => paths.value[2]!);
  const p3 = useDerivedValue(() => paths.value[3]!);
  const p4 = useDerivedValue(() => paths.value[4]!);
  return (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
      <Path path={p0} color={COLORS[0]} />
      <Path path={p1} color={COLORS[1]} />
      <Path path={p2} color={COLORS[2]} />
      <Path path={p3} color={COLORS[3]} />
      <Path path={p4} color={COLORS[4]} />
    </Canvas>
  );
}
