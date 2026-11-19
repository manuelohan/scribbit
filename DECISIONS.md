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
