# Content spec

## Catalogue
- 6 launch themes × 10 lessons: `animals`, `dinosaurs`, `vehicles`, `monsters`, `space`, `ocean`.
- Per theme: 4 Easy (4 steps), 4 Medium (6 steps), 2 Tricky (8 steps). Lesson order inside a theme: easy ×4, medium ×4, tricky ×2.
- Free: the first Easy and the first Medium of each theme (12 free).
- Future packs (`fairies`, `food`, `halloween`, `christmas`) are added by dropping lesson JSON into `assets/content/lessons/<theme>/`, adding a theme entry to `src/content/themes.ts` and an IAP id. No engine code changes.

## Lesson file
`assets/content/lessons/<theme>/<id>.json`, validated by `src/content/schema.ts` (zod) in Jest.
- `id`: `<theme>-<slug>`; `titleKey`: `lesson.<id>`.
- `viewBox`: always `[0, 0, 1000, 1000]`.
- `steps[]`: `{ strokes: string[], sayKey: string, hint }`; `hint` ∈ `circle | oval | curve | line | zigzag | triangle | dot | wave | loop | rectangle`.
- `anchors`: `eyes` (1–2 points), optional `ears`, `tail`, `feet`, `fins`, `wheels`, `flame`, `arms`.
- `rig`: `quadruped | biped | vehicle | fish | rocket | blob`.

## Stroke style guide (written for a 6-year-old copying with a pencil)
1. Step 1 is always the biggest shape (head or body), drawn as one closed or near-closed curve.
2. Each step adds 1–3 strokes. A stroke is one pencil movement: no lifting mid-stroke.
3. Shapes only from the kid vocabulary: circle, oval, U-curve, rainbow curve, zig-zag, rounded triangle, wavy line, dot, small loop. No ruler, no perspective tricks, no hatching.
4. Eyes come before details (stripes, spots, patterns). The face is complete by the middle of the lesson so the drawing feels alive early.
5. Front or three-quarter view, cute proportions (big head, small body), closed outline so regions can be coloured.
6. The finished drawing fills 55–85% of the 1000×1000 viewBox (checked by bbox area of the union).
7. Paths use absolute commands `M L C Q A Z` only, coordinates rounded to integers. Pupils are small filled-looking circles drawn as a tight loop.
8. Never trace, copy or resemble a commercial character. Original subjects only.

## Narration lines
- One line per step per language, max 12 words (Japanese: max 30 characters).
- Warm and encouraging, names the shape first: "Draw a big round head, like a ball!"
- German uses the informal du; Japanese uses gentle plain-polite kid speech (〜してね, 〜をかこう) and is written natively, not translated word by word.
- Keys: `step.<lessonId>.<n>` (1-based). Lesson titles: `lesson.<lessonId>`.

## Art
- Style: soft graphite and coloured-pencil line art on warm cream paper, as in `DOCS/scribbit-mascot-sheet.png`. No text in images except the logo.
- Theme cards: one or two simple subjects in dark pencil line art, placed on a flat theme-colour card.
- Stickers: one round die-cut sticker per lesson (the subject, coloured in), plus 12 universal stickers (stars, hearts, suns, rainbow, cloud, flower, crown, moon, balloon, thumbs-up pencil, paint drop, sparkle).
- All art is generated with Vertex (Gemini 3 Pro Image / Nano Banana Pro). Two candidates per asset; the winner goes to `assets/content/art|stickers`, the other to `assets/_candidates/`.

## Sound effects and music
Every sound and its licence is listed here when added.

| File | Source | Licence |
|---|---|---|
| `assets/content/audio/sfx/pop.m4a` | synthesised in tools/voice/sfx.py, original, FlyMe Studio | Original work, FlyMe Studio |
| `assets/content/audio/sfx/pencil.m4a` | synthesised in tools/voice/sfx.py, original, FlyMe Studio | Original work, FlyMe Studio |
| `assets/content/audio/sfx/shutter.m4a` | synthesised in tools/voice/sfx.py, original, FlyMe Studio | Original work, FlyMe Studio |
| `assets/content/audio/sfx/confetti.m4a` | synthesised in tools/voice/sfx.py, original, FlyMe Studio | Original work, FlyMe Studio |
| `assets/content/audio/sfx/fill.m4a` | synthesised in tools/voice/sfx.py, original, FlyMe Studio | Original work, FlyMe Studio |
| `assets/content/audio/sfx/stamp.m4a` | synthesised in tools/voice/sfx.py, original, FlyMe Studio | Original work, FlyMe Studio |
| `assets/content/audio/sfx/page.m4a` | synthesised in tools/voice/sfx.py, original, FlyMe Studio | Original work, FlyMe Studio |
| `assets/content/audio/sfx/happy.m4a` | synthesised in tools/voice/sfx.py, original, FlyMe Studio | Original work, FlyMe Studio |
| `assets/content/audio/sfx/tap.m4a` | synthesised in tools/voice/sfx.py, original, FlyMe Studio | Original work, FlyMe Studio |
| `assets/content/audio/music/dance.m4a` | generated with Vertex Lyria 2, original (looped and normalised in tools/voice/music.py) | Original, generated for FlyMe Studio |
