# Lesson authoring brief (for theme agents)

Read first, in full: `DOCS/CLAUDE-CODE-PROMPT-scribbit.md` §2 (audience), §5 (lessons) and §6 (photo pipeline: anchors and rigs drive the animation of the child's drawing), then `CONTENT_SPEC.md`, `tools/lessons/define.ts` and the worked example `tools/lessons/themes/animals.ts` (happy-cat).

## Your job
Write `tools/lessons/themes/<theme>.ts` with exactly 10 lessons: 4 `easy` (4 steps), 4 `medium` (6 steps), 2 `tricky` (8 steps). List them in that order: the first easy and first medium become the free lessons, so make those two the most inviting. Touch no other file (no shared files, no git).

Each step: 1–3 strokes, a `hint`, and a narration line in en (US spelling, max 12 words), de (du-form, max 12 words, natural German, not a word-for-word translation) and ja (max 30 characters, gentle kid speech like 〜をかこう／〜してね, mostly hiragana with simple kanji avoided, natural, not literal). Narration names the shape and is encouraging: "Draw a big round head, like a ball!". Titles in all three languages too (short, cute: "Sleepy Fox", "Schläfriger Fuchs", "ねむいキツネ").

## Drawing rules (a 6-year-old copies these with a pencil on paper)
- viewBox is 1000×1000; y grows downward. The finished drawing must span 55–85% of the viewBox on its larger side and stay inside 0..1000. Centre it.
- Step 1 = the biggest shape (head or body). Eyes come before details. Each step adds 1–3 strokes. Every stroke is one simple pencil movement from the kid vocabulary: circle, oval, U-curve, rainbow curve, zig-zag, rounded triangle, wavy line, dot, loop. Use the helpers `circle`, `oval`, `pupil` from `../define`; write other paths with absolute `M L Q C A Z` and integer coordinates.
- Cute proportions (big head, small body), front or three-quarter view, closed outlines so regions can be coloured later. Lines that should meet must actually meet (endpoints within ~4 units of the shape they join), otherwise colouring leaks.
- Avoid overlapping strokes that cross through finished shapes (draw only the visible part; e.g. a body under a head starts and ends at the head's edge).
- Original subjects only. Never trace, copy or resemble a commercial character.
- `rig`: quadruped (four-legged animals), biped (standing two-legged creatures, people, birds, most monsters), vehicle (wheels), fish (swimming sea creatures), rocket (rockets, UFOs), blob (round creatures without clear limbs: ghosts, jellies, planets, stars).
- `anchors` (all points must lie inside the drawing's bounding box): `eyes` (centre of each eye, required), plus whichever apply: `ears`, `tail` (one point at the tail tip area), `feet`, `fins`, `wheels` (wheel centres), `flame` (rocket exhaust), `arms`. These drive gentle animation: blinking lids over the eyes, tail sway, ear flop, wheel wobble, fin wiggle. Put them where that part really is.

## Loop until good
1. `npx tsx tools/lessons/check.ts <theme>` validates the schema, step counts, word limits, fill and anchors, and renders `QA/lessons/<theme>/<id>.png` (one strip per lesson: grey = previous strokes, coral = the new step, last cell = the finished drawing with blue anchor dots) and `QA/lessons/<theme>-contact-sheet.png`.
2. LOOK at every lesson strip with the Read tool. Ask: does each step read clearly on its own? Is the new step obviously something a 6-year-old can copy? Is the final drawing cute and recognisable? Do lines meet? Are anchors on the right parts?
3. Fix and re-render. If a lesson still reads badly after 3 passes, replace the subject with a simpler one in the same theme.
4. Finish only when `check.ts <theme>` prints "all checks passed" and you have looked at every strip in its final state.

## Final report (your last message, under 25 lines)
The 10 lesson ids with level, which needed rework, any subject replaced and why, and anything you are unsure about.
