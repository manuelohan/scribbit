/**
 * Gentle rig deformations for the child's own drawing, computed per mesh vertex on the UI thread.
 * Local motion (tail, ears, fins, arms, wheels, flame) is capped at 4% of the figure size;
 * whole-figure moves (breathing, hop, sway, spin) are applied on top.
 */
import type { Rig } from '../../content/schema';

export type Pt = [number, number];

export type RigInput = {
  rig: Rig;
  /** Drawing bounds in image pixels. */
  box: { x: number; y: number; width: number; height: number };
  eyes: Pt[];
  ears?: Pt[];
  tail?: Pt;
  feet?: Pt[];
  fins?: Pt[];
  wheels?: Pt[];
  flame?: Pt;
  arms?: Pt[];
};

/** `pulse` is the Reduce Motion dance: a gentle two-beat scale. */
export type Motion = 'still' | 'idle' | 'bounce' | 'sway' | 'jump' | 'spin' | 'pulse';

export const LOCAL_CAP = 0.04;
export const BEAT_MS = 600;

function rotateAbout(px: number, py: number, cx: number, cy: number, a: number): Pt {
  'worklet';
  const s = Math.sin(a);
  const c = Math.cos(a);
  const dx = px - cx;
  const dy = py - cy;
  return [cx + dx * c - dy * s, cy + dx * s + dy * c];
}

function falloff(px: number, py: number, ax: number, ay: number, sigma: number): number {
  'worklet';
  const d2 = (px - ax) * (px - ax) + (py - ay) * (py - ay);
  return Math.exp(-d2 / (2 * sigma * sigma));
}

/** Local, anchor-driven displacement for one point at time t (ms). */
export function localOffset(r: RigInput, x: number, y: number, t: number): Pt {
  'worklet';
  const size = Math.max(r.box.width, r.box.height);
  const cx = r.box.x + r.box.width / 2;
  const cy = r.box.y + r.box.height / 2;
  let dx = 0;
  let dy = 0;
  const swing = (ax: number, ay: number, sigma: number, amp: number, period: number, phase: number) => {
    const w = falloff(x, y, ax, ay, sigma);
    if (w < 0.01) return;
    // Pivot sits between the anchor and the body centre, so the part swings from its root.
    const pvx = ax + (cx - ax) * 0.35;
    const pvy = ay + (cy - ay) * 0.35;
    const a = amp * Math.sin((2 * Math.PI * t) / period + phase);
    const [rx, ry] = rotateAbout(x, y, pvx, pvy, a);
    dx += (rx - x) * w;
    dy += (ry - y) * w;
  };

  if (r.tail) swing(r.tail[0], r.tail[1], size * 0.13, 0.16, 1400, 0);
  r.ears?.forEach((e, i) => swing(e[0], e[1], size * 0.08, 0.1, 2300, i * 1.7));
  r.arms?.forEach((a, i) => swing(a[0], a[1], size * 0.09, 0.14, 1100, i * Math.PI));
  r.fins?.forEach((f, i) => swing(f[0], f[1], size * 0.08, 0.18, 800, i * 1.3));
  r.wheels?.forEach((wh, i) => {
    const w = falloff(x, y, wh[0], wh[1], size * 0.09);
    dy += w * size * 0.012 * Math.abs(Math.sin((2 * Math.PI * t) / 520 + i));
  });
  if (r.flame) {
    const w = falloff(x, y, r.flame[0], r.flame[1], size * 0.1);
    dy += w * size * 0.025 * Math.sin((2 * Math.PI * t) / 180);
    dx += w * size * 0.008 * Math.sin((2 * Math.PI * t) / 130);
  }
  if (r.rig === 'fish') {
    const u = (x - r.box.x) / Math.max(1, r.box.width);
    dy += size * 0.014 * Math.sin((2 * Math.PI * t) / 1200 - u * 3.2) * u;
  }
  if (r.rig === 'blob') {
    const k = 0.018 * Math.sin((2 * Math.PI * t) / 1600);
    dx += (x - cx) * k;
    dy -= (y - cy) * k;
  }

  // Never let a local part move more than 4% of the figure.
  const cap = size * LOCAL_CAP;
  const m = Math.hypot(dx, dy);
  if (m > cap) {
    dx = (dx / m) * cap;
    dy = (dy / m) * cap;
  }
  return [dx, dy];
}

export type Global = { scaleX: number; scaleY: number; rotate: number; tx: number; ty: number };

/** Whole-figure motion: breathing, the intro hop and the four moves (dance, wave, jump, spin). */
export function globalMotion(r: RigInput, motion: Motion, t: number, hop: number): Global {
  'worklet';
  const size = Math.max(r.box.width, r.box.height);
  let scaleX = 1;
  let scaleY = 1;
  let rotate = 0;
  let tx = 0;
  let ty = -hop * size * 0.08;
  if (motion === 'idle') {
    const b = 0.015 * Math.sin((2 * Math.PI * t) / 3000);
    scaleY += b;
    scaleX -= b * 0.5;
    if (r.rig === 'rocket') ty += size * 0.012 * Math.sin((2 * Math.PI * t) / 1800);
    if (r.rig === 'biped' || r.rig === 'quadruped') rotate = 0.012 * Math.sin((2 * Math.PI * t) / 3600);
  } else if (motion === 'bounce') {
    const phase = (t % BEAT_MS) / BEAT_MS;
    ty -= size * 0.06 * Math.sin(Math.PI * phase);
    const squash = 0.06 * Math.cos(2 * Math.PI * phase);
    scaleY += squash * 0.5;
    scaleX -= squash * 0.3;
  } else if (motion === 'sway') {
    const phase = (t % (BEAT_MS * 2)) / (BEAT_MS * 2);
    rotate = 0.12 * Math.sin(2 * Math.PI * phase);
    tx = size * 0.04 * Math.sin(2 * Math.PI * phase);
  } else if (motion === 'jump') {
    // One big hop every two beats: crouch, leap, squash on landing.
    const phase = (t % (BEAT_MS * 2)) / (BEAT_MS * 2);
    if (phase < 0.2) {
      const c = Math.sin((Math.PI * phase) / 0.2);
      scaleY -= 0.07 * c;
      scaleX += 0.05 * c;
    } else if (phase < 0.8) {
      const u = (phase - 0.2) / 0.6;
      ty -= size * 0.16 * Math.sin(Math.PI * u);
      scaleY += 0.04 * Math.sin(Math.PI * u);
    } else {
      const c = Math.sin((Math.PI * (phase - 0.8)) / 0.2);
      scaleY -= 0.05 * c;
      scaleX += 0.04 * c;
    }
  } else if (motion === 'pulse') {
    const b = 0.03 * (0.5 - 0.5 * Math.cos((2 * Math.PI * t) / (BEAT_MS * 2)));
    scaleX += b;
    scaleY += b;
  } else if (motion === 'spin') {
    const bar = (t % (BEAT_MS * 2)) / (BEAT_MS * 2);
    if (bar > 0.5) {
      const u = (bar - 0.5) * 2;
      scaleX = Math.cos(2 * Math.PI * u);
      ty -= size * 0.08 * Math.sin(Math.PI * u);
    } else {
      const b = 0.05 * Math.sin(2 * Math.PI * bar * 2);
      scaleY += b;
    }
  }
  return { scaleX, scaleY, rotate, tx, ty };
}

/** Applies the whole-figure transform about the feet line (bottom centre of the drawing). */
export function applyGlobal(r: RigInput, g: Global, x: number, y: number): Pt {
  'worklet';
  const fx = r.box.x + r.box.width / 2;
  const fy = r.box.y + r.box.height;
  let px = fx + (x - fx) * g.scaleX;
  let py = fy + (y - fy) * g.scaleY;
  if (g.rotate !== 0) {
    const p = rotateAbout(px, py, fx, fy, g.rotate);
    px = p[0];
    py = p[1];
  }
  return [px + g.tx, py + g.ty];
}

/** Rest grid over the image (vertices and triangle indices) for drawVertices. */
export function makeGrid(width: number, height: number, n = 16) {
  const rest: Pt[] = [];
  for (let j = 0; j <= n; j++) {
    for (let i = 0; i <= n; i++) rest.push([(i / n) * width, (j / n) * height]);
  }
  const indices: number[] = [];
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const a = j * (n + 1) + i;
      indices.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1);
    }
  }
  return { rest, indices };
}
