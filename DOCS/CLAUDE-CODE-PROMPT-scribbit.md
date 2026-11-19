# Scribbit: one-night non-stop build prompt for Claude Code

> **How to run (for Manuel, not the agent)**
> 1. Move the ready-made folder `Claude Research/scribbit/` to `~/Claude/Projects/scribbit/`. It already contains `CLAUDE.md`, `.env.example` and `DOCS/` (this prompt, `STORE_POLICIES.md`, `scribbit-business-case.html` and the 8 mockup PNGs).
> 2. Copy `.env.example` to `.env` and fill in `VERTEX_PROJECT_ID`, `VERTEX_LOCATION`, `GOOGLE_APPLICATION_CREDENTIALS` (Vertex AI only, for images and narration) and `TINY_TINTS_DIR` (the path of your Tiny Tints repo; the agent reuses its engine *patterns*). The agent stubs anything missing and lists it in `HUMAN_TODO.md`.
> 3. Open the folder in VS Code and start Claude Code there. Turn on auto-accept for edits. Allow `npm`, `npx`, `git`, `node`, `python3`, `uv`, `xcodebuild`, `xcrun`, `maestro` and `eas`.
> 4. Paste everything below the line as the first message and leave it overnight. In the morning, read `PROGRESS.md`, `HUMAN_TODO.md` and `QA/`.

---

## 0. Mission and operating rules

You are the sole engineer, designer and producer of **Scribbit**, a step-by-step drawing app for children aged **5–9** (core 6–8), published by **FlyMe Studio**. Kids follow a narrated, animated lesson and draw on **real paper**. Then they photograph the drawing, and **their own drawing comes alive** on screen, ready to colour. Build a complete, store-ready v1 in **one continuous session** without waiting for a human.

1. **Never stop to ask.** When something is ambiguous, choose the simplest option that fits this spec, add one line to `DECISIONS.md` (date, decision, reason) and continue. There are no approval pauses in this run.
2. **If a step needs a human** (signing, App Store Connect, keys, a real device, a native-speaker check), stub it cleanly, add a precise item to `HUMAN_TODO.md` and keep going.
3. **Plan first.** Turn the milestones in §11 into a task list and work through them in order. After each milestone, run the checks in §12, fix failures, append a timestamped entry to `PROGRESS.md`, save screenshots to `QA/<milestone>/` and `git commit` (`feat:`, `fix:`, `chore:`, `content:`, `design:`). Never push.
4. **Timebox.** If one problem blocks you for more than ~30 minutes, apply its fallback from §13, log it and move on. Never commit a non-compiling app.
5. **Version discipline.** Stay on **Expo SDK 54 / React Native 0.81 / React 19.1, New Architecture**. Install Expo packages only with `npx expo install`. Pin native modules. Do not upgrade the SDK.
6. **Reuse, don't copy the brand.** If `TINY_TINTS_DIR` exists, read its `src/engine/`, `src/features/gate`, `src/store/`, `src/i18n/` and `src/design/` and reuse the **patterns** (Skia layering, fill tools, gate, StoreKit 2 entitlements, i18n). Do not reuse Tiny Tints' name, colours, fonts or copy except where §8 says so.
7. **Store rules are hard requirements** (Apple 4.3 Spam, Apple 1.3 Kids Category, Google Play Repetitive Content). Read `CLAUDE.md`, `DOCS/STORE_POLICIES.md` and §10 before M0. When a choice is unclear, pick the option that makes Scribbit look and work *less* like a generic drawing app.
8. **Privacy by design.** No accounts, no ads, no analytics, crash-reporting or attribution SDKs, no network calls at runtime except StoreKit. Photos are processed **on device** and never leave it.
9. You may use subagents for independent work (lesson authoring per theme, translations, store copy, art batches). Give each subagent §2, §5 and §6 in full.

## 1. Product

- **App name:** Scribbit. **Mascot:** Scribbit, an original pencil-drawn bunny (see `DOCS/scribbit-mascot-sheet.png`). **Icon:** direction **A** from `DOCS/scribbit-icon-directions.png`: the bunny holding a chunky yellow pencil on a sunny-yellow ground, no text.
- **Bundle ID:** `click.flyme.scribbit` · URL scheme `scribbit` · EAS owner `manuelohan` · seller FlyMe Studio (England).
- **Devices:** iPad first (landscape and portrait), iPhone supported. Minimum iOS 17.0. Android must build from the same codebase (test once on an emulator in M11).
- **Store:** Kids Category, **age band 6–8**, rated 4+. Education primary, Entertainment secondary.
- **Core loop:** pick a drawing → watch and hear each step → draw it on paper (or on screen) → next step (4–8 steps) → snap a photo → **"It's alive!"** → colour it, make it dance → it goes into the sketchbook with a sticker.
- **Languages (UI + narration + store):** **English** (US voice and US spelling in the app; store listings en-US, en-GB with UK spelling, en-AU, en-CA), **German** (de-DE) and **Japanese** (ja-JP). The i18n layer must make adding a language a data-only change, but ship only these three.

## 2. Audience rules (non-negotiable)

- Ages 5–9: big friendly type, one primary action per screen, nothing a child must *read* to progress (narration + icons carry it). Child-area touch targets ≥ 88 pt; grown-ups area ≥ 56 pt.
- No ads, no timers, no streak pressure, no "limited time", no countdowns, no red error states for the child.
- **Everything commercial or outbound sits behind the grown-ups gate:** prices, purchases, restore, settings, camera permission request, save to Photos, print, share, privacy, links and the Tiny Tints promotion (§8).
- The whole app works **offline**.
- Respect **Reduce Motion**: every animation in §7 has a calm fallback (fade or no motion).

## 3. Tech stack (pinned)

Expo SDK 54, RN 0.81, TypeScript strict, `expo-router` v6, `@shopify/react-native-skia` v2, `react-native-reanimated` v4 + `react-native-worklets`, `react-native-gesture-handler` v2, `expo-camera`, `expo-image`, `expo-audio`, `expo-haptics`, `expo-sqlite`, `expo-file-system`, `expo-media-library`, `expo-print`, `expo-sharing`, `expo-localization`, `expo-font`, `expo-splash-screen`, `expo-dev-client`, **`expo-iap` (StoreKit 2)**. Fallback: `react-native-iap` ≥ 13 with StoreKit 2 mode. Do **not** add RevenueCat or any other third-party SDK; the Kids Category forbids third-party analytics and this app needs none. State: Zustand. i18n: `i18next` + `react-i18next`. Tests: Jest + `@testing-library/react-native`, Maestro for E2E. Builds: EAS with a development client.

Fonts: **Nunito** 700/800/900 (UI, Latin) and **Noto Sans JP** 500/700/900 (Japanese), chosen per language by one `useTypography()` hook.

One **local Expo module** in Swift (`modules/paper-lift`, Expo Modules API) for the photo pipeline (§6). Android gets a Kotlin twin with the same interface, or a documented fallback to on-screen drawing.

## 4. Architecture

```
app/                     expo-router routes
src/design/              tokens.ts (generated), primitives, motion presets
src/features/            home, lesson, snap, alive, colour, sketchbook, stickers, gate, grownups, paywall, mascot
src/engine/              Skia renderer: stroke reveal, on-screen drawing, mesh-warp animation, fill
src/content/             typed lesson loaders, registry.ts (static imports), entitlements
src/audio/               preloaded players, narration queue, sfx
src/i18n/                i18next setup + locales/{en,de,ja}.json
src/store/               expo-iap wrapper, entitlement reducer
modules/paper-lift/      Swift (+ Kotlin) native module
tools/lessons/           lesson authoring + render + QA (Node/TS)
tools/art/               Vertex image pipeline (Python, uv)
tools/voice/             Vertex narration pipeline (Python, uv)
assets/content/          lessons, art, stickers, audio
design/  QA/  store/  e2e/
```

Files to create at M0: `PROGRESS.md`, `DECISIONS.md`, `HUMAN_TODO.md`, `CONTENT_SPEC.md`, `STORE_CHECKLIST.md`, `MOTION.md`.

## 5. Lessons: format and authoring

**Launch catalogue: 60 lessons in 6 themes**, 10 per theme: Animals, Dinosaurs, Vehicles, Monsters, Space, Ocean. Per theme: 4 Easy (4 steps), 4 Medium (6 steps), 2 Tricky (8 steps). **The first Easy and first Medium lesson in each theme are free (12 free).** Plan the data so Fairies, Yummy Food, Halloween and Christmas can be added later as packs without code changes.

**Format** (`assets/content/lessons/<theme>/<id>.json`, schema in `src/content/schema.ts`, validated with zod in a test):
```json
{ "id": "animals-sleepy-fox", "theme": "animals", "level": "easy", "free": true,
  "titleKey": "lesson.animals-sleepy-fox",
  "viewBox": [0, 0, 1000, 1000],
  "steps": [ { "strokes": ["M ... C ..."], "sayKey": "step.fox.1", "hint": "circle" } ],
  "anchors": { "eyes": [[420,380],[580,380]], "tail": [820,640], "feet": [[400,880],[600,880]], "ears": [[360,180],[640,180]] },
  "rig": "quadruped" }
```

**How lessons are made (overnight, automated):**
1. **You author the strokes as SVG paths** in `tools/lessons/`. Follow the style guide in `CONTENT_SPEC.md`: simple shapes a 6-year-old can copy (circles, ovals, U-curves, zig-zags, rounded triangles); each step adds 1–3 strokes; the first step is always the biggest shape (head or body); the eyes come before the details; no step needs a ruler; every drawing ends up cute, front or three-quarter view, with a closed outline.
2. Optionally ask Vertex for a reference image of the subject (§9) to guide proportions. **Never trace or copy an existing commercial character.**
3. `tools/lessons/render.ts` renders every step to PNG (previous strokes grey, new strokes coral) plus a contact sheet per theme in `QA/lessons/`. **Look at every contact sheet yourself**, fix awkward steps, and re-render until each lesson reads clearly.
4. Automated checks (Jest): 4/6/8 steps by level; 1–3 strokes per step; all paths parse; the drawing fills 55–85% of the viewBox; anchors sit inside the drawing's bounding box; every `sayKey` exists in all three locales.

**Narration:** each step gets one short spoken line per language ("Draw a big round head, like a ball!"), max 12 words, in a warm, encouraging voice. Japanese lines are natural, not literal translations. Store all lines in the locale files.

## 6. The photo pipeline ("It's alive!")

`modules/paper-lift` exposes:
```ts
liftDrawing(photoUri: string, lessonViewBox: [number, number, number, number]):
  Promise<{ linesPng: string; regionsPng: string; regionCount: number; bbox: Rect; confidence: number }>
```
- Swift: `VNDetectDocumentSegmentationRequest` (fallback `VNDetectRectanglesRequest`) → perspective correction with Core Image → grayscale → adaptive threshold → morphological close → remove specks → `linesPng` (pencil lines on transparent, keeping the child's real pencil texture by using the original luminance as alpha). Then connected components of the *non-line* area → `regionsPng` (label map) for tap-to-fill.
- `confidence` < 0.6 (no paper found, too few line pixels, heavy blur) → the bunny says "Let's try that photo again!" with tips (more light, hold flat). After the second failure, offer **"Draw it on screen instead"**, which replays the lesson in on-screen mode so the child still gets the payoff.
- **Alignment:** map the lesson template's bbox to the detected drawing bbox (scale + translate). Then the lesson's `anchors` land on the child's drawing.
- **Animation** (`src/engine/alive/`): draw `linesPng` as a texture on a Skia **mesh** (`drawVertices`, 16×16 grid). Rigs (`quadruped`, `biped`, `vehicle`, `fish`, `rocket`, `blob`) define small, gentle deformations around anchors: tail sway, ear flop, wheel wobble, fin wiggle, body squash-and-stretch, a hop. **Blink**: a soft lid in paper colour, drawn with a pencil-texture stroke, closes over each eye anchor for 120 ms every 3–5 s. **Dance**: 3 short dance loops (bounce, sway, spin-hop) on a 100 bpm beat with a bundled royalty-free loop. Everything runs on the UI thread at 60/120 fps.
- On-screen drawings (no camera) go through the same pipeline from a Skia snapshot.
- Camera permission is requested only after the grown-ups gate, the first time the child taps "Snap". Purpose string: "Scribbit uses the camera only to photograph your child's drawing. Photos stay on this device."

## 7. Motion design (use lots of animation, but stay calm)

Write `MOTION.md` first, with exact durations and springs, then implement it with Reanimated 4 and Skia. Every item honours Reduce Motion.

- **App-wide:** a shared `motion.ts` with three springs (tap 180 ms, card 320 ms, page 420 ms). Every pressable squashes to 0.94 and springs back with a soft haptic. Screens enter with a staggered rise-and-fade (40 ms per item). Shared-element transition from a theme card into its lesson list, and from a lesson thumbnail into the lesson canvas.
- **Home:** theme cards bob in on launch. "Today's drawing" has a subtle paper-flutter shine every 8 s. Difficulty pencils pop in one by one.
- **Lesson step:** the new stroke **draws itself** (path-length reveal, 900–1600 ms, ease-in-out) with a small pencil tip riding the path and a dotted direction arrow that fades out. Previous strokes settle to grey. Progress dots fill like ink. "Replay" re-runs the reveal at 0.7× speed.
- **Snap:** corner guides breathe; they turn green and pulse once when paper is found; a 3-2-1 count on the shutter ring.
- **It's alive:** the lines lift off the paper (a scale 0.9→1 overshoot with a paper-shadow grow), then the rig wakes up. Confetti 1.2 s, sparkles on taps, a happy sound.
- **Colour:** fills spread from the tap point as a radial reveal (250 ms). The drawing wiggles once per fill.
- **Sketchbook:** pages turn with a 3D-ish flip; new stickers stamp in with squash.
- **Paywall and grown-ups:** calm. Fades only, no bouncing prices.

**Mascot animation (present, but not too much):**
- Build the bunny as a small rig: body, head, ears (L/R), arm-with-pencil, eyes open/closed, mouth happy/open. Generate the parts with Vertex from `DOCS/scribbit-mascot-sheet.png` (§9), on transparent backgrounds, in the same pencil style.
- **Idle:** gentle breathing (scaleY 1.00↔1.02, 3 s), a blink every 4–7 s, an ear twitch at most every 15 s.
- **Events only:** wave on app open; point at the canvas when a new step starts; a thinking pose while the photo is processed; a jump with confetti on "It's alive!".
- **Never** moves while the child is drawing on screen. At most one mascot gesture at a time. The mascot never covers the canvas. With Reduce Motion it stays still and only swaps poses.

## 8. Money, gate and the Tiny Tints link

- **Products** (`Products.storekit` for local tests, listed in `STORE_CHECKLIST.md`): `click.flyme.scribbit.pack.<theme>` for each of the 6 themes (10 lessons, suggested £2.49 / $2.99 / €2.99) and `click.flyme.scribbit.everything` (all current and future lessons, £9.99 / $9.99 / €9.99). All **non-consumable, Family Sharing on**. Always show **live StoreKit prices**. No subscriptions anywhere.
- Entitlements are persisted in SQLite for offline use. `isUnlocked(lesson) = free ∨ ownsPack(theme) ∨ everything`. `everything` covers future themes by rule. Handle Ask to Buy (pending), interrupted purchases, restore and revocation.
- **Child area:** locked lessons show a soft padlock. Tapping one makes it wobble and pulses a small "Ask a grown-up" bar that only opens the gate.
- **Gate:** use the system parental gate where the OS offers one (iOS 26+); otherwise a random addition with an answer of 10–18 and a 0–9 keypad. Wrong answers shake and regenerate, with no lockout.
- **Grown-ups area:** Unlock (paywall), Restore, Sounds, Language, Camera access, Save/Print/Share the sketchbook, a printable certificate per finished theme, Privacy, About, plus "More from FlyMe Studio".
- **Tiny Tints promotion (Apple allows this only behind the gate):** show a "From the same studio: Tiny Tints colouring" card (1) in the grown-ups area and (2) on the gated "Print certificate" screen that appears after a child finishes a whole theme. Tapping it opens Apple's in-app App Store sheet (`SKStoreProductViewController`, via a tiny function in `modules/paper-lift` or an existing Expo-compatible module) for app id **6817941941**, with the fallback URL `https://apps.apple.com/app/id6817941941`. The child area **never** shows this card. Put the same cross-promo hook in `DECISIONS.md` so Tiny Tints can promote Scribbit back in a later update.

## 9. Generated art and voice (Vertex AI only)

- `tools/art/` (Python, uv): Vertex **Gemini 3 Pro Image** (fallback: the newest Imagen in the project). Use `DOCS/scribbit-mascot-sheet.png` as the reference image for every mascot asset. Generate:
  - mascot rig parts and the 5 poses, transparent (key out the cream background; 1 px feather);
  - 6 theme card illustrations in the home-screen style (`DOCS/scribbit-ui-1-home.png`): simple pencil line art on a flat colour card;
  - 60 small stickers (one per lesson) and 12 universal stickers (stars, hearts, suns);
  - the app icon (direction A) at 1024², plus the splash and screenshot backgrounds.
  - 2 candidates per asset; pick the best by looking at them, keep the others in `assets/_candidates/`. No text in images except the logo. Never resemble commercial characters.
- `tools/voice/` (Python, uv): narration with Vertex AI text-to-speech (Gemini TTS). One friendly narrator voice per language: **en-US** (warm, upbeat), **de-DE**, **ja-JP**. Generate ~60 lessons × ~6 steps × 3 languages ≈ 1,100 short clips, plus ~40 UI lines and mascot reactions per language. Normalise loudness to −16 LUFS and export AAC `.m4a`. Write voice names and settings to `DECISIONS.md`. If TTS is unavailable, ship with `expo-speech` behind a dev flag only and add a blocking item to `HUMAN_TODO.md`.
- Sound effects (pencil scratch, pop, shutter, confetti, fill) are synthesised or from CC0 sources; record each licence in `CONTENT_SPEC.md`.

## 10. Store rules (read before M0)

**Apple 4.3(a):** one bundle ID forever; themes are in-app packs, never separate apps or reskins.
**Apple 4.3(b):** Scribbit must not look like the many generic drawing/AR-tracing apps. The differentiators must be visible to a reviewer within the first minute *and* in screenshots 1–3:
1. animated, narrated stroke-by-stroke lessons;
2. drawing on **real paper**;
3. **your own drawing comes alive** (photo → on-device animation → colour and dance).

Ship complete content on first submission (no placeholders, no "coming soon", no test data). The final icon and name go in before submission. Write `store/REVIEW_NOTES.md` listing these differentiators and how to reach each in under 30 seconds (with the gate answer explained).
**Apple 1.3 Kids:** no links, purchases or permission prompts outside the gate; no third-party analytics or ads; no IDFA (verify nothing links AdSupport or AppTrackingTransparency); privacy label "Data Not Collected".
**Google Play:** same content and differentiators. No repetitive variants. Families policy: Teacher Approved checklist notes in `STORE_CHECKLIST.md`.

**Store metadata** (`store/metadata/`, written natively, not literal translations):
- en-US: **Scribbit: Drawing for Kids** · subtitle **Draw step by step on paper** · keywords around: how to draw for kids, drawing lessons, learn to draw, kids art, draw animals, dinosaurs.
- en-GB / en-AU / en-CA: same name, UK spelling ("colour") in the description and subtitle variants.
- de-DE: **Scribbit: Zeichnen für Kinder** · subtitle **Schritt für Schritt auf Papier** · keywords: zeichnen lernen für kinder, malen lernen, tiere zeichnen.
- ja-JP: **Scribbit：子どものお絵かき教室** · subtitle **紙に描いた絵が動き出す！** · keywords: お絵かき 子供, 絵の描き方, 動物 描き方.
- Descriptions state plainly: "12 free lessons · one-time purchases · no ads · no accounts · photos stay on your device · works offline".
- Screenshots (`make screenshots`, Maestro + `xcrun simctl`): iPad 13" and iPhone 6.9", in en-US, de-DE and ja-JP. Order: 1 lesson step with narration, 2 a child drawing on paper, 3 "It's alive!", 4 colour and dance, 5 home, 6 grown-ups ("one-time · no ads"). Add a 15–25 s **app preview video** recorded from the simulator showing paper → photo → alive.

## 11. Milestones (in order; commit after each)

- **M0 Workspace:** create-expo-app (SDK 54), dependencies, `app.config.ts` (name, bundle id, iPad + iPhone, locales en/de/ja, only the camera and photo-add purposes), EAS profiles, Makefile/npm scripts (`lessons`, `art`, `voice`, `typecheck`, `lint`, `test`, `e2e`, `screenshots`, `build:dev`, `build:preview`), docs files. The dev-client build runs on the simulator.
- **M1 Design system:** use the `frontend-design@claude-plugins-official` plugin with the six `DOCS/scribbit-ui-*.png` mockups as the visual reference. Produce tokens (cream `#FFF7EC`, ink `#2B2520`, coral `#FF6B57`, sun `#FFC93C`, sky `#4FB3FF`, mint `#5ED3A0`, lilac `#A98BFF`; radii 20/28/36; soft shadows), primitives, `MOTION.md` and `motion.ts`, and coded comps for every screen in en and ja on iPad landscape and iPhone portrait. The mockups are direction, not pixels: improve hierarchy and spacing where needed, keep the feel.
- **M2 Lessons engine:** lesson schema and loader, the stroke-reveal renderer, the lesson screen with narration queue, paper/screen toggle, replay, back/next. On-screen drawing mode with a Skia finger/pencil canvas (palm rejection, 120 Hz, JS thread idle).
- **M3 Content I:** author, render and QA Animals + Dinosaurs (20 lessons). Contact sheets in `QA/lessons/`.
- **M4 Paper-lift module:** Swift module, test fixtures (20 photos of pencil drawings you render with paper texture, perspective, shadows and blur), unit tests for confidence and bbox. The fallback path works.
- **M5 It's alive:** mesh rigs, blink, dance loops, colour tools reused from Tiny Tints patterns (fill from `regionsPng`, crayon, glitter, undo), sketchbook, stickers.
- **M6 Mascot:** generate the rig parts, build `<Scribbit />` with idle + event animations per §7, wire it into every screen.
- **M7 Content II:** Vehicles, Monsters, Space, Ocean (40 lessons) + all theme art and stickers.
- **M8 Voice:** narration for all lessons and UI in en-US, de-DE and ja-JP; audio QA (no clipping, consistent loudness, every key has a clip).
- **M9 Money and gate:** expo-iap, products, entitlements, paywall, Ask to Buy, restore, revocation, the gate, the grown-ups area, the Tiny Tints card per §8, print/save/share and certificates.
- **M10 i18n polish:** every string in en/de/ja, Japanese line breaking (no orphan kana, `lineBreakStrategyIOS: 'standard'`), German long words (auto-shrink on buttons, hyphenation in body), number and date formatting.
- **M11 QA:** Maestro flows (first run → lesson → snap fallback → alive → colour → sketchbook; locked lesson → gate → purchase → unlock; restore; Ask to Buy pending; language switch), accessibility labels in 3 languages, Reduce Motion pass, performance budgets (cold start < 1.8 s on iPhone 12; step reveal at 60 fps minimum; lift pipeline < 1.5 s on A14), Android emulator smoke test.
- **M12 Store:** metadata, screenshots, preview video, privacy label, `REVIEW_NOTES.md`, `STORE_CHECKLIST.md` complete, `eas build --profile preview --platform ios` (or a documented credentials step in `HUMAN_TODO.md`), `RELEASE_NOTES.md`.

## 12. Checks after every milestone

`npx expo-doctor` clean · `tsc --noEmit` clean · ESLint clean · Jest green · the app launches on the iPad (10th gen) and iPhone 16 simulators in **en and ja** · screenshots in `QA/<milestone>/` · `PROGRESS.md` updated · one commit.

## 13. Known risks and fallbacks

- **Paper detection is unreliable:** fall back to a simple largest-bright-quad detector. If that also fails, make on-screen drawing the default and paper optional; log it.
- **Mesh warp looks broken on messy drawings:** cap deformation to 2–4% around anchors and fall back to whole-figure squash/hop + blink.
- **Vertex image or TTS quota errors:** retry with backoff, then continue with placeholders clearly marked in `HUMAN_TODO.md`. Never ship placeholders: the definition of done fails until they are replaced.
- **SKStoreProductViewController not reachable from Expo:** use `Linking.openURL('https://apps.apple.com/app/id6817941941')` behind the gate.
- **expo-iap breaks on SDK 54:** switch to `react-native-iap` in StoreKit 2 mode and log it.
- **Lesson quality:** if a lesson still reads badly after 3 render passes, replace the subject with a simpler one in the same theme.

## 14. `HUMAN_TODO.md` must include (at minimum)

App Store Connect app record and the 7 IAP products · Paid Apps agreement and tax/banking check · Kids Category + age band 6–8 selection · a native German and a native Japanese speaker to review narration, UI and store copy · test the paper-lift with 5 real children's drawings on a real iPad · signing and `eas build` credentials · Google Play listing · a final name/trademark search for "Scribbit" · confirm the Tiny Tints app id in the live store.

## 15. Definition of done for this session

- [ ] Expo SDK 54 / RN 0.81 / New Architecture; all checks in §12 green; the dev client runs on iPad and iPhone.
- [ ] 60 lessons in 6 themes, all rendered and QA'd, 12 free; contact sheets in `QA/lessons/`.
- [ ] The stroke reveal, narration, paper/screen modes and replay work in en, de and ja.
- [ ] Photo → lift → alignment → mesh animation → blink → dance → colour works on fixtures, with the retry and on-screen fallbacks.
- [ ] Animations per `MOTION.md` everywhere; the mascot follows the "present, not too much" rules; Reduce Motion is honoured.
- [ ] Purchases, restore, Family Sharing, Ask to Buy, revocation and offline entitlements are tested; the paywall has no dark patterns; a child cannot reach a price, link, permission or the Tiny Tints card without the gate.
- [ ] The Tiny Tints card opens the App Store sheet for id 6817941941, from the grown-ups area and the gated certificate screen only.
- [ ] Store metadata (en-US, en-GB, en-AU, en-CA, de-DE, ja-JP), screenshots, preview video, review notes, privacy label and Kids checklist are complete; a preview build exists or the credential step is documented.
- [ ] `DECISIONS.md` explains every deviation; `HUMAN_TODO.md` lists everything a human must do before submission.

Begin with M0 now.
