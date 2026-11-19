import { applyGlobal, globalMotion, LOCAL_CAP, localOffset, makeGrid, type RigInput } from '../rig';

const fox: RigInput = {
  rig: 'quadruped',
  box: { x: 100, y: 100, width: 400, height: 600 },
  eyes: [[250, 250], [350, 250]],
  ears: [[220, 140], [380, 140]],
  tail: [460, 600],
  feet: [[250, 690], [350, 690]],
};

test('local deformation never exceeds 4% of the figure size', () => {
  const size = 600;
  let worst = 0;
  for (const r of [fox, { ...fox, rig: 'fish' as const }, { ...fox, rig: 'blob' as const, flame: [300, 680] as [number, number] }]) {
    for (let t = 0; t < 4000; t += 37) {
      for (let x = 100; x <= 500; x += 25) {
        for (let y = 100; y <= 700; y += 25) {
          const [dx, dy] = localOffset(r, x, y, t);
          worst = Math.max(worst, Math.hypot(dx, dy));
        }
      }
    }
  }
  expect(worst).toBeLessThanOrEqual(size * LOCAL_CAP + 1e-6);
  expect(worst).toBeGreaterThan(1); // it does move
});

test('points far from every anchor barely move', () => {
  const [dx, dy] = localOffset(fox, 300, 420, 700);
  expect(Math.hypot(dx, dy)).toBeLessThan(2);
});

test('still motion is the identity; the feet line stays put while breathing', () => {
  const still = globalMotion(fox, 'still', 1234, 0);
  expect(applyGlobal(fox, still, 321, 456)).toEqual([321, 456]);
  const idle = globalMotion(fox, 'idle', 750, 0);
  const [, fy] = applyGlobal(fox, idle, 300, 700);
  expect(Math.abs(fy - 700)).toBeLessThan(3);
});

test('the grid has (n+1)^2 vertices and 6n^2 indices', () => {
  const { rest, indices } = makeGrid(100, 200, 16);
  expect(rest).toHaveLength(17 * 17);
  expect(indices).toHaveLength(6 * 16 * 16);
  expect(Math.max(...indices)).toBe(17 * 17 - 1);
});
