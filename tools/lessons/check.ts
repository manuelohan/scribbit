// Validates one or more themes and renders their QA sheets, without touching shared
// generated files (safe to run in parallel). Usage: tsx tools/lessons/check.ts <theme> [...]
import { boundsOf, fillRatio, inside, pathLength } from '../../src/content/geometry';
import { STEPS_BY_LEVEL } from '../../src/content/schema';
import { loadThemes, toLessons } from './build';
import { renderMain } from './render';

const themes = process.argv.slice(2).filter((a) => !a.startsWith('--'));
if (themes.length === 0) {
  console.error('usage: tsx tools/lessons/check.ts <theme> [...]');
  process.exit(2);
}

let problems = 0;
const fail = (msg: string) => {
  problems++;
  console.log(`  ✗ ${msg}`);
};

for (const src of loadThemes(themes)) {
  console.log(`\n${src.theme}`);
  const lessons = toLessons(src); // throws on schema errors
  const count = (lv: string) => lessons.filter((l) => l.level === lv).length;
  if (lessons.length !== 10 || count('easy') !== 4 || count('medium') !== 4 || count('tricky') !== 2) {
    fail(`theme needs 4 easy + 4 medium + 2 tricky (has ${count('easy')}/${count('medium')}/${count('tricky')})`);
  }
  for (const l of lessons) {
    const srcLesson = src.lessons.find((s) => `${src.theme}-${s.slug}` === l.id)!;
    const all = l.steps.flatMap((s) => s.strokes);
    const box = boundsOf(all);
    const fill = fillRatio(box);
    if (l.steps.length !== STEPS_BY_LEVEL[l.level]) fail(`${l.id}: wrong step count`);
    l.steps.forEach((s, i) => {
      if (s.strokes.length < 1 || s.strokes.length > 3) fail(`${l.id} step ${i + 1}: ${s.strokes.length} strokes`);
      for (const d of s.strokes) if (!(pathLength(d) > 5)) fail(`${l.id} step ${i + 1}: path too short or invalid`);
      const say = srcLesson.steps[i]!.say;
      if (say.en.trim().split(/\s+/).length > 12) fail(`${l.id} step ${i + 1}: en line over 12 words`);
      if (say.de.trim().split(/\s+/).length > 12) fail(`${l.id} step ${i + 1}: de line over 12 words`);
      if ([...say.ja].length > 30) fail(`${l.id} step ${i + 1}: ja line over 30 characters`);
    });
    if (fill < 0.55 || fill > 0.85) fail(`${l.id}: fill ${Math.round(fill * 100)}% (needs 55-85)`);
    if (box.minX < 0 || box.minY < 0 || box.maxX > 1000 || box.maxY > 1000) fail(`${l.id}: leaves the viewBox`);
    const a = l.anchors;
    const pts = [...a.eyes, ...(a.ears ?? []), ...(a.feet ?? []), ...(a.fins ?? []), ...(a.wheels ?? []), ...(a.arms ?? []), ...(a.tail ? [a.tail] : []), ...(a.flame ? [a.flame] : [])];
    for (const p of pts) if (!inside(box, p as [number, number], 2)) fail(`${l.id}: anchor ${p} outside drawing`);
    console.log(`  ${l.id} ${l.level}${l.free ? ' FREE' : ''} fill ${Math.round(fill * 100)}%`);
  }
}

process.argv = [process.argv[0]!, process.argv[1]!, ...themes];
renderMain();
console.log(problems ? `\n${problems} problem(s)` : '\nall checks passed');
process.exit(problems ? 1 : 0);
