// Renders lessons to PNG for QA: one strip per lesson (every step, previous strokes grey,
// new strokes coral) and one contact sheet per theme in QA/lessons/.
// Usage: tsx tools/lessons/render.ts [theme ...] [--only <lessonId>]
import fs from 'node:fs';
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';

import type { Lesson } from '../../src/content/schema';
import { boundsOf, fillRatio } from '../../src/content/geometry';
import { loadThemes, toLessons } from './build';

const ROOT = path.resolve(__dirname, '../..');
const OUT = path.join(ROOT, 'QA/lessons');
const CELL = 240;
const GREY = '#9C958E';
const CORAL = '#FF6B57';

function stepSvg(lesson: Lesson, upTo: number, x: number, y: number, size: number): string {
  const s = size / 1000;
  const parts: string[] = [];
  lesson.steps.slice(0, upTo + 1).forEach((step, i) => {
    const isNew = i === upTo;
    for (const d of step.strokes) {
      parts.push(
        `<path d="${d}" fill="none" stroke="${isNew ? CORAL : GREY}" stroke-width="${isNew ? 14 : 10}" stroke-linecap="round" stroke-linejoin="round"/>`,
      );
    }
  });
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect width="1000" height="1000" rx="40" fill="#FFFFFF"/>${parts.join('')}</g>`;
}

function finalSvg(lesson: Lesson, x: number, y: number, size: number): string {
  const s = size / 1000;
  const all = lesson.steps.flatMap((st) => st.strokes);
  const paths = all
    .map((d) => `<path d="${d}" fill="none" stroke="#2B2520" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`)
    .join('');
  const a = lesson.anchors;
  const dots = [...a.eyes, ...(a.ears ?? []), ...(a.feet ?? []), ...(a.fins ?? []), ...(a.wheels ?? []), ...(a.arms ?? []), ...(a.tail ? [a.tail] : []), ...(a.flame ? [a.flame] : [])]
    .map(([ax, ay]) => `<circle cx="${ax}" cy="${ay}" r="14" fill="#4FB3FF" fill-opacity="0.7"/>`)
    .join('');
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect width="1000" height="1000" rx="40" fill="#FFFDF8"/>${paths}${dots}</g>`;
}

function label(text: string, x: number, y: number, size = 22, color = '#2B2520'): string {
  const safe = text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return `<text x="${x}" y="${y}" font-family="Helvetica, Arial" font-size="${size}" font-weight="700" fill="${color}">${safe}</text>`;
}

function lessonRow(lesson: Lesson, y: number, cols: number): string {
  const box = boundsOf(lesson.steps.flatMap((s) => s.strokes));
  const fill = Math.round(fillRatio(box) * 100);
  let out = label(`${lesson.id} · ${lesson.level} · ${lesson.rig}${lesson.free ? ' · FREE' : ''} · fill ${fill}%`, 16, y + 26);
  lesson.steps.forEach((_, i) => {
    out += stepSvg(lesson, i, 16 + i * (CELL + 12), y + 40, CELL);
    out += label(String(i + 1), 26 + i * (CELL + 12), y + 70, 20, '#9C958E');
  });
  out += finalSvg(lesson, 16 + cols * (CELL + 12), y + 40, CELL);
  return out;
}

function render(svg: string, file: string, width: number) {
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: width }, font: { loadSystemFonts: true } }).render().asPng();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, png);
}

function main() {
  const args = process.argv.slice(2);
  const onlyIdx = args.indexOf('--only');
  const only = onlyIdx >= 0 ? args[onlyIdx + 1] : undefined;
  const wanted = args.filter((a, i) => !a.startsWith('--') && (onlyIdx < 0 || i !== onlyIdx + 1));
  const themes = loadThemes(wanted);
  const cols = 8;
  const width = 32 + (cols + 1) * (CELL + 12);
  const rowH = CELL + 64;

  for (const src of themes) {
    const lessons = toLessons(src).filter((l) => !only || l.id === only);
    for (const lesson of lessons) {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${rowH + 16}"><rect width="100%" height="100%" fill="#FFF7EC"/>${lessonRow(lesson, 0, cols)}</svg>`;
      render(svg, path.join(OUT, src.theme, `${lesson.id}.png`), width);
    }
    if (!only) {
      const rows = lessons.map((l, i) => lessonRow(l, 60 + i * rowH, cols)).join('');
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${80 + lessons.length * rowH}"><rect width="100%" height="100%" fill="#FFF7EC"/>${label(`Scribbit · ${src.theme} · contact sheet`, 16, 40, 30)}${rows}</svg>`;
      render(svg, path.join(OUT, `${src.theme}-contact-sheet.png`), width);
    }
    console.log(`rendered ${src.theme} (${lessons.length})`);
  }
}

if (require.main === module) main();

export { main as renderMain };
