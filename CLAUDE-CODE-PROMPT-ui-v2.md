# Scribbit — UI v2 overhaul (one-night, non-stop)

You are working in `~/Claude/Projects/Scribbit` (Expo SDK 54 / RN 0.81 / Skia / Reanimated 4, built through M12). The app works. **Its look does not.** It reads as generic and AI-made: flat line icons, plain pills, empty white canvases, constant-width SVG strokes. Tonight you rebuild the UI to match the approved v2 design **pixel-close**, without breaking any feature, test, narration, IAP, gate or store rule.

Work through the whole thing without stopping to ask. When you are unsure, choose the option closest to the reference PNGs and log it in `DECISIONS.md`.

---

## 0. Source of truth (read first)

| What | Where |
|---|---|
| Approved screens (PNG @2x, 820×1180 pt iPad portrait) | `design/v2/screens/1-Home.png … 5-Drawing-complete.png` |
| Same screens as HTML (exact sizes, colours, radii, shadows) | `design/v2/screens/*.html`. Open them in a browser and read the inline styles. |
| Style board: palette, type, rules, every asset | `design/v2/screens/0-Style-board.png` / `.html` |
| Final 3D assets (transparent PNG, already cut out) | `design/v2/assets/` (bunny ×6, tool ×8, theme ×6, rw ×8, lesson ×10, kid-fox.jpg) |
| Cutout scripts for new art | `design/v2/tools/key_green.py` (green screen), `key_grey.py` (grey sticker bg) |
| All 60 coloured-pencil lesson goal images | `~/Claude/Projects/Manuel/ai-images/scribbit-lesson-<theme>-<name>-a.png` |

**"Direction, not pixels" is cancelled.** These designs are the spec. Where the HTML gives a number (size, radius, colour, shadow offset), use that number, scaled by `layout.ts`.

## 1. Rules that still apply (don't regress)

- Read `CLAUDE.md`, `DECISIONS.md`, `MOTION.md`, `DOCS/STORE_POLICIES.md` before you start.
- **Kids Category:**
  - Parental gate before every link, purchase, permission and settings screen. The 🔒 button on Home opens `/gate`.
  - No third-party analytics. No network at runtime, so bundle the fonts.
- **No streaks, timers, leaderboards or "don't lose your progress" pressure.** Remove any that exist. Rewards are stars, levels and stickers only. Sticker challenges say "no rush, they wait for you".
- Lesson stroke data, narration (en/de/ja, 1,275 clips), the photo pipeline (`paper-lift`), the alive mesh, the IAP flow (expo-iap) and the Tiny Tints card behind the gate all stay functionally identical.
- en/de/ja: every new string goes through i18n. German runs ~30% longer, so test it, and never truncate a title. Japanese uses Noto Sans JP (already bundled).
- Do not touch any other project folder (qoco, ByMood, kariba, Yakfi, Tiny Tints).

## 2. Design tokens → `src/design/tokens.ts` (replace the old palette)

```
honey #FFC94D   sun #FFE58A   cream #FFF8E6   paper #FFFCF3   dotInk #E9DCC0
coral #FF7A59 (one primary action per screen)   coralShadow #D9573A
mint #5CC8A8 (done)   sky #6EC3F5   grape #C78BFA (magic)   pink #FF9EC4
cocoa #3B2A1A (all text)   graphite #4A3F35 (pencil strokes)   track #F3E6C8
world tiles: animals #FFE7CF  dinos #DDF3DF  vehicles #DCEBFF  monsters #EFE2FF  space #E3E1FF  ocean #D6F2F5
```

- **Backgrounds:** soft vertical gradients per screen, taken from the HTML (Home sun→cream, World peach→cream, Alive grape-tint→cream, Complete honey + white sunburst).
- **Cards:** white, radius 28–40, a "clay" shadow made of 2 layers: a hard bottom `0 6 0 rgba(176,116,18,.16)` and a soft `0 18 40 rgba(176,116,18,.12)`. On iOS, build the hard layer as an offset underlay view. Don't rely on `elevation`.
- **Primary button:** coral pill, height 68, Fredoka 600 26, with a 7 pt hard bottom shadow in coralShadow. When pressed it sinks 5 pt and the shadow shrinks.
- **Secondary button:** white pill with a cocoa label.
- **Type:**
  - Fredoka 600 for titles, buttons and numbers. Add `@expo-google-fonts/fredoka` and bundle the TTFs in `assets/fonts` with the OFL.
  - Nunito 700/800 for body text, 17–24 pt.
  - Minimum 15 pt anywhere a child reads.
- **Drawing surfaces:** always "dot paper" (paper colour + a 26 pt dot grid, dot r≈1.7). Draw it in Skia, not as an image.
- **Icons:** the 3D PNGs from `design/v2/assets` for tools, worlds, rewards and tab items. Keep stroke SVG icons only for small chrome (back, close, replay, speaker, lock, undo), at 2.6–2.8 stroke with round caps, in cocoa.
- Delete the old flat icon set from `src/design/icons.tsx` wherever a 3D asset replaces it.

## 3. Screens (match the PNGs)

1. **Home** (`app/index.tsx`, `features/home/*`)
   - Header: bunny avatar, "Hi, {name}!", Level pill (trophy + mini bar), star count pill, 🔒 grown-ups button.
   - Hero card for today's drawing: orange gradient with soft circles, a "TODAY'S DRAWING" chip, the lesson title in big white type, "N easy steps · about N minutes", a "Let's draw!" button, the lesson goal sticker tilted −7°, and bunny-wave overlapping the right edge.
   - "Pick a world": a 3×2 grid of tinted tiles with the 3D theme art. Locked worlds show only a white lock badge.
   - "Today's stickers": 3 small challenge cards with a progress bar, or a mint tick when done.
   - Floating white tab bar: Home (active, tinted pad) / Draw / Snap / Stickers, using 3D icons.
   - On iPhone, the grid becomes 2 columns and the hero stacks vertically. Nothing may be cropped (this was a v1 bug).
2. **World** (`app/theme/[id].tsx`)
   - Header: back button, theme art, title, "x of N drawn · y stars", star pill, progress bar.
   - Lesson cards: 3 columns, each with a dot-paper well holding the **coloured-pencil goal image**, the name and 3 stars (unearned stars greyed).
   - The next lesson gets a coral ring and a "Next" tag. Locked lessons are desaturated with a lock badge and "Ask a grown-up".
   - Bottom bar card: bunny-think, the next-lesson line, and "Let's draw!". The bar has its own space and must never cover the cards.
3. **Lesson step** (`app/lesson/[id].tsx`, `engine/lesson/*`)
   - Top: close button, step dots (current dot larger with a halo), "Step n of N · Name", replay and speaker buttons.
   - Big dot-paper canvas card.
   - Strokes from earlier steps are drawn in graphite with a pencil texture (`design/pencil.ts`): pressure-like width variation and slight grain. Use no constant-width vectors anywhere.
   - The new stroke is shown as a coral dotted guide (dash 1/20, width 10, round caps) with a numbered start dot and a small direction arrow. It animates in with `StrokeReveal`, then pulses gently.
   - "The goal" card (top right, rotated 3°) shows the lesson's goal image.
   - Bunny-point bottom-left with a speech bubble. The bubble text is the narration line.
   - 4 pencil colour dots.
   - Bottom tool tray: pencil / crayon / brush / eraser in 3D; the selected tool lifts −14 pt and tilts −8° on a honey pad. Then Undo and the "I did it!" button.
4. **It's alive + colour** (`app/alive/[id].tsx`, `features/colour/*`)
   - Title "It's alive!" with a subtitle.
   - The child's photographed drawing on a paper card, with a "Photo of your paper" chip.
   - Sparkles and motion arcs drawn in Skia that react to the current move.
   - Move chips: Dance / Wave / Jump / Spin (the selected chip is cocoa).
   - Palette card: 10 big colour dots (the selected one gets a white ring plus a coral ring) and 3D tools Fill / Crayon / Brush / Glitter / Magic (selected = grape pad).
   - Bunny-cheer peeks in from the right edge.
   - Buttons: "Draw again" (secondary) and "Save to my sketchbook" (primary).
5. **Drawing complete** (new screen, or replace the current save confirmation)
   - Rotating sunburst (very slow, 60 s per turn) with confetti.
   - "Great drawing!" in white Fredoka with a hard orange shadow.
   - 3 stars that land one by one with springs; the middle star is bigger.
   - A polaroid of the drawing tilted −3° with two tape strips and "Name by {child}".
   - Bunny-cheer.
   - Reward card: +N stars, a level bar that animates to its new value, and the new sticker.
   - Buttons: "My sketchbook" and "Keep drawing".
6. **Everything else** gets the same treatment, with no new layouts invented: Snap, Sketchbook, Stickers, Certificate, Gate, Grown-ups, Paywall.
   - Use the same backgrounds, cards, buttons, bunny poses and 3D icons.
   - **Paywall:** honey background, the 6 worlds in 3D, one coral buy button, Restore and the price shown clearly. All of it stays behind the gate.

## 4. Mascot

- Replace `assets/content/art/mascot/*` with the 3D bunny from `design/v2/assets/bunny-*.png`: wave, pencil, point, think, cheer, draw.
- **Map the old poses:**
  - idle → wave (no arm swing)
  - point → point
  - think → think
  - jump → cheer
  - celebrate → cheer
  - drawing → draw
  - holding a pencil → pencil
- **Blink and ear variants:** generate them with Vertex (Gemini 3 Pro Image) using the same prompt style, then cut them out with `key_green.py`. Each variant must be the same pose with eyes closed, or with one ear tilted. If the matches aren't close enough to swap frames without a jump, skip blink frames and use a squash-and-stretch "breath" instead.
- **Prompt template for any new 3D asset:**
  > soft 3D clay render, cute original kids-app style, rounded chunky shapes, warm soft studio light, subtle subsurface, pastel-honey palette, no text, single object centered, solid pure #00FF00 background, no shadow on background, 1:1
- After cutout, check every new PNG on a dark and on a yellow background. **Any green fringe is a fail.**
- **Mascot motion:**
  - Idle: breathes (scale 1→1.02, 3.2 s) and does a tiny bob.
  - Entrance: spring from below.
  - One pose and one speech bubble per screen.
  - The bunny is never boxed or given a background.

## 5. Lesson goal art

For every lesson in all 60 `assets/content/lessons/<theme>/*.json`:

1. Cut out `scribbit-lesson-<theme>-<name>-a.png` with `key_grey.py` (flood-fill from the edges; keep the white sticker border).
2. Save it as `assets/content/lessons/<theme>/<id>.goal.png` at max 420 px.
3. Register it in `catalogue.ts`.

Use these images on World cards, the Home hero, the lesson "goal" card and Certificate. If any image is missing, generate it with Vertex in the same coloured-pencil-sticker style and log it.

## 6. Motion (update `MOTION.md`)

- Springs (damping 14–18) for every press, card entry and star landing. Durations 200–400 ms.
- Stagger grid items by 40 ms on enter.
- Tool lift on select; colour dot scale-pop; button press sinks.
- Sunburst rotation, confetti burst, a level bar that fills, a sticker flip-in.
- Respect Reduce Motion: use fades only and no sunburst rotation.
- Keep 60 fps on an iPad 9th gen. Profile it, and move heavy decorations to Skia.

## 7. Milestones (commit after each: `ui-v2: Un …`)

| # | Work |
|---|---|
| U0 | Branch `ui-v2`. Snapshot the current UI into `QA/ui-v2/before/` (iPad + iPhone, en). |
| U1 | Tokens, fonts, clay card/button primitives, dot paper, the 3D icon component. Storybook-style `app/__dev/kit.tsx` (dev builds only). |
| U2 | Mascot swap and motion. Goal-art pipeline for all 60 lessons. |
| U3 | Home + World. |
| U4 | Lesson step (pencil-textured strokes, coral guide, tray). |
| U5 | Alive + colour, Drawing complete. |
| U6 | Remaining screens, de/ja pass, Reduce Motion, iPhone layouts. |
| U7 | QA: side-by-side images, tests, regenerate store screenshots, update PROGRESS/DECISIONS/HUMAN_TODO. |

## 8. Checks (every milestone)

- **Visual fidelity:** render each v2 screen on the iPad 13" and iPhone 6.9" simulators. Save `QA/ui-v2/<screen>-ref-vs-app.png`, with the reference on the left and the app on the right.
  - Score 1–10 on: layout, colour, type, 3D asset use, mascot, motion.
  - Every score must be **≥ 8**, or fix it and re-shoot.
  - Write the scores in `QA/ui-v2/SCORES.md`.
- **No cropping or overlap:** check every screen in en, de and ja, on iPad and iPhone. This includes the bottom bars, the hero and the lesson cards.
- `npm run check` (typecheck, lint, test) and `npm run e2e` (all Maestro flows in `e2e/flows`) must pass. Update the selectors, not the behaviour.
- Search the code for `streak` and remove it. There must be no network calls at runtime.
- Performance: Lesson and Alive hold 60 fps (log the profiler numbers).

## 9. Done when

- All 5 reference screens score ≥ 8 on every axis, and the other screens share the same look.
- No green fringe, no cropping and no overlap anywhere. Tests are green.
- Store screenshots are regenerated with `npm run screenshots` (iPad 13 + iPhone 6.9, en/de/ja), and `npm run store:check` passes.
- `HUMAN_TODO.md` lists anything that needs Manuel: new Vertex art to approve, a device check, and the TestFlight upload.
- Merge `ui-v2` into `main` only when everything above is true. Otherwise leave the branch and write down exactly what is left.
