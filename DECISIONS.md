# Decisions

One line per decision: date, decision, reason.

- 2026-11-19 · Copied `CLAUDE.md`, `.env.example` and `DOCS/*` from `Claude Research/scribbit/` · the project folder only held the prompt.
- 2026-11-19 · Native builds use Xcode 26.6 (`DEVELOPER_DIR=/Applications/Xcode-26.6.0.app/Contents/Developer`) · Xcode 27 is newer than the toolchain Expo SDK 54 / RN 0.81 were released against; 26.x is the supported pairing and meets Apple's iOS 26 SDK upload rule.
- 2026-11-19 · Art and narration are generated through the Vertex-Image and Vertex-Audio MCP servers, not a local `.env` service account · Manuel asked for it during the run, and no `.env` exists. `tools/art` and `tools/voice` hold the prompts, manifests and post-processing (keying, loudness), so the pipeline is reproducible.
- 2026-11-19 · `expo-iap` pinned to 3.1.30 · last release line contemporary with SDK 54 (Nov 2025); newer majors target later SDKs.
- 2026-11-19 · `react-dom` pinned to 19.1.0 · an optional peer otherwise resolves to 19.3 and breaks npm's peer resolution against React 19.1.
- 2026-11-19 · `@testing-library/react-native` 13.3.3 with `react-test-renderer` 19.1.0 · v14 needs the new `test-renderer` package, not proven on RN 0.81.
- 2026-11-19 · Simulators: `iPad (A16)` stands in for iPad 10th gen and `QA iPhone 16 Pro` for iPhone 16 (iOS 26.5 runtime) · those exact models are not installed; the screen classes match.
- 2026-11-19 · iPhone is portrait-only, iPad supports all four orientations (multitasking stays on) · the spec designs iPhone portrait comps and iPad portrait + landscape.
- 2026-11-19 · Routes live in root `app/` (expo-router default) · matches §4 architecture.
- 2026-11-19 · Tiny Tints is on SDK 57; Scribbit stays on SDK 54 as specified and reuses only its patterns (gate, entitlements, fill, i18n), rewritten for the older APIs where needed.
- 2026-11-19 · The home screen shows only the 6 shipped themes · the mockup's Fairies and Yummy Food cards would be "coming soon" content, which §10 forbids.
- 2026-11-19 · The paywall says "all lessons + every new one", not "All 120 lessons" · the mockup number is wrong for v1 (60 lessons).
- 2026-11-19 · In-app English uses US spelling ("Color it"); the mockups' "Colour it" moves to the en-GB store copy only · §1 language rule.
- 2026-11-19 · Cross-promo hook: `src/features/grownups/crossPromo.ts` holds a `{ appId, fallbackUrl }` table keyed by app; Tiny Tints can add the mirror entry (`Scribbit`, app id TBD in `HUMAN_TODO.md`) behind its own gate in a later update.
- 2026-11-19 · Icon: direction A candidate 1 (more headroom under the iOS mask); candidate 2 kept in `assets/_candidates/`.
- 2026-11-20 · Grown-ups gate is the random-addition gate (answer 10–18, 0–9 keypad, shake and regenerate, no lockout) on every iOS version · iOS 26 has no public parental-gate API an app can present, and Face ID/passcode would let a child who knows the passcode through; Apple 1.3 accepts an arithmetic gate. The gate opens a 10-minute grown-ups session (`src/features/gate/session.ts`).
- 2026-11-20 · M1 "coded comps" are the real screens, built per milestone and screenshotted in `QA/<milestone>/` · avoids throwaway comp code; static data stands in until each feature lands.
- 2026-11-20 · Japanese maps each UI weight one step lighter in Noto Sans JP (900→900, 800→700, 700→500), runs 10% smaller with 12% more line height · kana at Nunito sizes read crowded.
- 2026-11-20 · Fitted text (`Txt fit`) drops its lineHeight · iOS shrinks `adjustsFontSizeToFit` text far below `minimumFontScale` when a lineHeight is set.
- 2026-11-20 · The home mascot waves from the footer (tablets only), never over the hero or cards · §7 "never covers the canvas" and the hero button.
- 2026-11-20 · "Today's drawing" rotates daily through the 12 free lessons, starting with the Sleepy Fox on 2026-11-19 · always playable without the gate.
- 2026-11-20 · QA navigation: `tools/sim.sh` launches the dev client with `--initialUrl` and an optional dev-only `qaRoute` (NSUserDefaults); Maestro drives taps · `simctl openurl` triggers an untappable "Open in Scribbit?" prompt. OpenJDK 17 installed with Homebrew for Maestro.
- 2026-11-20 · Lessons authored by six parallel theme agents (one file each in `tools/lessons/themes/`), validated with `tools/lessons/check.ts`, then built together; substitutions: ocean seahorse → pufferfish (read as a bird after two passes).
- 2026-11-20 · Theme-art, mascot and universal sticker art landed from the art agent (Vertex Nano Banana Pro). The image tool returns identical images for count 2, so each second candidate came from a separate call; blink/ear frames and screenshot backgrounds have no real alternative candidate.
- 2026-11-20 · Paper detection feedback ("Paper found!", guides turn mint) happens after the shutter, when the lift succeeds, not live in the preview · expo-camera has no frame processor on SDK 54 and a live Vision loop would need a custom camera view; the post-capture check keeps the same child-facing moment.
- 2026-11-20 · The lift core is platform-neutral Swift so it is unit-tested on macOS against rendered fixtures (`modules/paper-lift/tests/run.sh`) · an XCTest target inside an Expo module is awkward and slow to run headless.
- 2026-11-20 · Components touching the paper border and spanning > 60% of it are dropped as paper edges/shadows; lifts with no enclosed region get half confidence · the simulator's Vision returned an off quad on a blank page and its edge was lifted as a "drawing".
- 2026-11-20 · Android `paper-lift` stays a stub for now: photos fail cleanly (confidence 0 → retry → "Draw it on screen instead") · documented fallback per §3; a Kotlin port of the core is listed as follow-up in HUMAN_TODO.
- 2026-11-20 · Colour mode shows the live layer stack (no mesh) so taps hit exactly the region the child sees; the mesh, rig and blink run in alive and dance modes from a snapshot texture · fills under a moving mesh would miss their target.
- 2026-11-20 · On-screen drawings skip the photo confidence gate: any ink comes alive · the child already drew it on the device; there is no bad photo to retry.
- 2026-11-20 · Saved pictures are square crops around the drawing (28% padding) on warm paper · the full photographed sheet left the drawing tiny in the sketchbook.
- 2026-11-20 · The mascot rig is built from whole-pose frames with aligned blink/ear frames and transform-based breathing and hops, not separate body/head/ear/arm layers · image generation cannot produce separable parts that stay registered; pixel-aligned frame swaps look identical at kid-app sizes and stay on-model.
- 2026-11-20 · Purchase E2E tests run against a dev-only mock store enabled by `Documents/qa-store.json` (and a fixed gate question via `Documents/qa-gate`) · StoreKit Testing only applies when Xcode launches the app; release builds compile both hooks out (`__DEV__`). Real StoreKit is covered by `Products.storekit` in Xcode and a sandbox pass listed in HUMAN_TODO.
- 2026-11-20 · The grown-ups area offers every pack plus Everything; the paywall reached from a locked lesson offers that lesson's pack plus Everything · fewer choices for a parent who came from a specific theme.
- 2026-11-20 · Cold-start budget (< 1.8 s on iPhone 12) measured on the simulator only (≈ 1.5 s, Release); the real-device number is a HUMAN_TODO item · no device attached to this machine.
- 2026-11-20 · Noto Sans JP subset to the 910 characters the app uses (all kana, ASCII, Japanese punctuation, full-width forms, every character in the strings); `store:check` fails if new copy needs a missing glyph · 17 MB of fonts were loaded at start-up.
