# Scribbit: project rules for Claude Code

Scribbit is a FlyMe Studio iPad/iPhone app for children aged 5–9 (core 6–8). Kids follow narrated, animated step-by-step lessons and draw on real paper, then photograph the drawing and watch it come alive on screen. The full build spec is `DOCS/CLAUDE-CODE-PROMPT-scribbit.md`; the business case is `DOCS/scribbit-business-case.html`; visual direction is in the `DOCS/*.png` mockups.

## Always
- Expo SDK 54 / React Native 0.81 / React 19.1 / New Architecture. Install Expo packages with `npx expo install`. Never upgrade the SDK.
- Bundle ID `click.flyme.scribbit`. Publisher "FlyMe Studio".
- Languages: English (US voice, US spelling in-app), German, Japanese. Nothing else ships.
- Kids Category (Apple 1.3): no ads, no analytics, crash-reporting or attribution SDKs, no IDFA, no accounts. Prices, purchases, restore, links, permission requests, save/print/share and the Tiny Tints card live behind the grown-ups gate only.
- One-time purchases only (expo-iap, StoreKit 2): six theme packs and "Everything". No subscriptions.
- Photos are processed on device and never leave it.
- Every animation honours Reduce Motion. The mascot animates subtly: idle breathing and blink, gestures on events only, never while the child draws.
- Follow `DOCS/STORE_POLICIES.md` (Apple 4.3, Google Play spam rules) for every screen, asset and store text.
- Original art only: never name, trace or resemble a commercial character or brand.
- Log every deviation in `DECISIONS.md`, everything a human must do in `HUMAN_TODO.md`, and progress in `PROGRESS.md`.

## Never
- Never stop to ask during the overnight run: decide, log and continue.
- Never commit secrets (`.env`, credentials JSON).
- Never push to a remote.
- Never copy Tiny Tints' brand, colours, fonts or copy. Reuse its code patterns only.
