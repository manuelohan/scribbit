# Progress

Timestamped log, newest last.

## 2026-11-19 23:10 · M0 Workspace
- Expo SDK 54.0.36 / RN 0.81.5 / React 19.1.0, New Architecture, TypeScript strict, expo-router 6 with routes in `app/`.
- Installed the pinned stack with `npx expo install` (Skia 2.2.12, Reanimated 4.1, Worklets 0.5.1, Gesture Handler 2.28, camera, image, audio, haptics, sqlite, file-system, media-library, print, sharing, localization, fonts, splash, dev-client) plus `expo-iap` 3.1.30, Zustand, i18next, zod.
- `app.config.ts`: Scribbit, `click.flyme.scribbit`, scheme `scribbit`, iPad + iPhone (iPhone portrait), iOS 17.0, locales en/de/ja, only the camera and photo-add purpose strings, no microphone, privacy manifest with no tracking, Android camera-only with ad id blocked.
- `eas.json` profiles: development (simulator), development-device, preview, production.
- Local Expo module `modules/paper-lift` (Swift + Kotlin) linked; `presentStoreProduct` (SKStoreProductViewController) implemented, `liftDrawing` stubbed for M4.
- `plugins/withOpenIapPin.js` pins the `openiap` pod to 1.2.35 (newer pods break expo-iap 3.1.30).
- Scripts: `lessons`, `art`, `voice`, `typecheck`, `lint`, `test`, `e2e`, `screenshots`, `build:dev`, `build:preview`, `precheck` (+ Makefile). `tools/sim.sh` boots, installs, launches in a language and screenshots.
- Lesson tooling ready for M2/M3: zod schema, geometry checks, `tools/lessons/{build,render,check}.ts`.
- Checks: expo-doctor 18/18, tsc clean, ESLint clean, Jest green. Dev client built with Xcode 26.6 and launched on iPad (A16) en and iPhone 16 Pro ja. Screenshots in `QA/M0/`.
