// Renders each lesson's finished line drawing as a clean PNG (sticker reference art).
// Usage: tsx tools/lessons/finals.ts [outDir]
import fs from 'node:fs';
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';

import { LESSONS } from '../../src/content/registry';

const out = path.resolve(process.argv[2] ?? path.join(__dirname, '../../build/finals'));
fs.mkdirSync(out, { recursive: true });
for (const l of LESSONS) {
  const paths = l.steps.flatMap((s) => s.strokes)
    .map((d) => `<path d="${d}" fill="none" stroke="#2B2520" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000"><rect width="1000" height="1000" fill="#FFFFFF"/>${paths}</svg>`;
  fs.writeFileSync(path.join(out, `${l.id}.png`), new Resvg(svg, { fitTo: { mode: 'width', value: 768 } }).render().asPng());
}
console.log(`${LESSONS.length} finals in ${out}`);
