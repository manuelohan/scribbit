// Renders lesson drawings as soft pencil line art (transparent PNG) for the photo fixtures.
import fs from 'node:fs';
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';

import { LESSONS } from '../../../src/content/registry';

const OUT = path.join(__dirname, 'fixtures/drawings');
fs.mkdirSync(OUT, { recursive: true });
const ids = [
  'animals-happy-cat', 'animals-sleepy-fox', 'animals-teddy-bear', 'dinosaurs-hatchling', 'dinosaurs-long-neck',
  'vehicles-little-car', 'vehicles-school-bus', 'monsters-one-eye-blob', 'monsters-friendly-ghost',
  'space-rocket', 'space-little-alien', 'ocean-little-fish', 'ocean-octopus', 'ocean-crab',
];
for (const id of ids) {
  const lesson = LESSONS.find((l) => l.id === id);
  if (!lesson) throw new Error(id);
  const ds = lesson.steps.flatMap((s) => s.strokes);
  // Two slightly offset passes at partial opacity read like graphite.
  const pass = (dx: number, dy: number, o: number, w: number) =>
    ds.map((d) => `<path d="${d}" transform="translate(${dx} ${dy})" fill="none" stroke="#3a3632" stroke-opacity="${o}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 1000 1000">${pass(0, 0, 0.75, 7)}${pass(1.5, -1, 0.35, 5)}</svg>`;
  fs.writeFileSync(path.join(OUT, `${id}.png`), new Resvg(svg, { fitTo: { mode: 'width', value: 800 } }).render().asPng());
}
console.log(`rendered ${ids.length} drawings`);
