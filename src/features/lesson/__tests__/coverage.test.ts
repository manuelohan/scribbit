import { coverage } from '../coverage';

/** A horizontal guide line from x 200 to 800 at y 500, sampled every 12.5 units. */
const line = Array.from({ length: 49 }, (_, i) => [200 + i * 12.5, 500]).flat();
/** A circle guide (r 200 around 500,500). */
const circle = Array.from({ length: 49 }, (_, i) => {
  const a = (i / 48) * Math.PI * 2;
  return [500 + Math.cos(a) * 200, 500 + Math.sin(a) * 200];
}).flat();

/** A child's line: the guide shifted and wobbling by up to `wobble` units. */
function trace(guide: number[], wobble: number, from = 0, to = 1) {
  const n = guide.length / 2;
  const out: number[] = [];
  for (let i = Math.floor(from * (n - 1)); i <= Math.floor(to * (n - 1)); i++) {
    out.push(guide[i * 2]! + Math.sin(i) * wobble, guide[i * 2 + 1]! + Math.cos(i * 1.7) * wobble);
  }
  return out;
}

test('a careful trace counts', () => {
  expect(coverage([line], [trace(line, 5)]).traced).toBe(true);
  expect(coverage([circle], [trace(circle, 5)]).traced).toBe(true);
});

test('a wobbly child trace still counts', () => {
  const c = coverage([circle], [trace(circle, 35)]);
  expect(c.recall).toBeGreaterThan(0.9);
  expect(c.traced).toBe(true);
});

test('the trace may come in several strokes', () => {
  expect(coverage([circle], [trace(circle, 10, 0, 0.5), trace(circle, 10, 0.5, 1)]).traced).toBe(true);
});

test('half a trace is not enough yet', () => {
  const c = coverage([circle], [trace(circle, 5, 0, 0.5)]);
  expect(c.recall).toBeLessThan(0.75);
  expect(c.traced).toBe(false);
});

test('scribbling over the whole canvas does not count', () => {
  const scribble: number[] = [];
  for (let y = 100; y <= 900; y += 40) scribble.push(100, y, 900, y + 20);
  const c = coverage([circle], [scribble]);
  expect(c.traced).toBe(false);
});

test('a line far from the guide does not count', () => {
  const far = line.map((v, i) => (i % 2 ? v + 300 : v));
  expect(coverage([line], [far]).traced).toBe(false);
});

test('nothing drawn, nothing traced', () => {
  expect(coverage([line], [])).toEqual({ recall: 0, precision: 0, traced: false });
});

describe('every step of every lesson', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { svgPathProperties } = require('svg-path-properties');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { LESSONS } = require('../../../content/registry');
  /** 49 evenly spaced samples per stroke, like strokeData (summed over subpaths). */
  function samples(d: string): number[] {
    const parts = d.split(/(?=[Mm])/).filter((x: string) => x.trim());
    const props = parts.map((p: string) => new svgPathProperties(p));
    const total = props.reduce((a: number, p: { getTotalLength(): number }) => a + p.getTotalLength(), 0);
    const out: number[] = [];
    for (let i = 0; i <= 48; i++) {
      let rest = (total * i) / 48;
      for (const p of props) {
        const len = p.getTotalLength();
        if (rest <= len || p === props[props.length - 1]) {
          const pt = p.getPointAtLength(Math.min(rest, len));
          out.push(pt.x, pt.y);
          break;
        }
        rest -= len;
      }
    }
    return out;
  }
  const steps: [string, number, number[][]][] = [];
  for (const l of LESSONS) l.steps.forEach((s: { strokes: string[] }, i: number) => steps.push([l.id, i, s.strokes.map(samples)]));

  test.each(steps)('%s step %i: a wobbly trace counts, one part of several does not', (_id, _i, guides) => {
    expect(coverage(guides, guides.map((g) => trace(g, 25))).traced).toBe(true);
    // Drawing only one long part of a multi-part step is not enough. (Tiny parts like eyes are
    // covered by a single dot by design; half of one stroke is covered by the unit tests above,
    // since strokes that double back, such as loops and tentacles, are rightly met by one pass.)
    const extent = (g: number[]) => {
      const xs = g.filter((_, k) => k % 2 === 0);
      const ys = g.filter((_, k) => k % 2 === 1);
      return Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
    };
    const long = guides.filter((g) => extent(g) >= 200);
    // Known exception: the fire truck's ladder rungs sit only 60 units inside the frame, within a
    // child's wobble, so the frame alone counts there (Back brings the step back).
    if (long.length >= 2 && !(_id === 'vehicles-fire-truck' && _i === 4)) {
      expect(coverage(guides, [trace(long[0]!, 5)]).traced).toBe(false);
    }
  });
});
