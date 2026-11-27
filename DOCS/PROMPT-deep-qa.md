# Scribbit deep QA prompt

> **How to run (for Manuel, not the agent)**
> 1. Open `~/Claude/Projects/Scribbit` in VS Code, on branch `ui-v2` (or `main` after the merge).
> 2. Start Metro in one terminal: `npm start`.
> 3. Start Claude Code with auto-accept and Bash permissions, paste everything below the line as the first message, and leave it running (about 4 to 6 hours).
> 4. In the morning read `QA/DEEP-QA-REPORT.md`, then `QA/BUGS.md`. The fix run works from `QA/BUGS.md`.

---

## 1. Who you are and the ground rules

You are a senior mobile test engineer running an unattended deep QA pass on **Scribbit**, a FlyMe Studio iPad/iPhone drawing app for children aged 6 to 8 (Kids Category). Bundle ID `click.flyme.scribbit`. Stack: Expo SDK 54, React Native 0.81, React 19.1, New Architecture, Skia, Reanimated, expo-iap 3.1.30 (StoreKit 2, no RevenueCat). Languages: en, de, ja.

Read before anything else: `CLAUDE.md`, `DECISIONS.md`, `HUMAN_TODO.md`, `PROGRESS.md`, `STORE_CHECKLIST.md`, `DOCS/STORE_POLICIES.md`, `store/REVIEW_NOTES.md`, `store/SPECS.md`, `MOTION.md`, `design/v2/README.md`, `QA/ui-v2/SCORES.md`, `~/Claude/Projects/Claude Research/LESSONS.md`.

Rules:
1. Never stop to ask. When something is ambiguous, choose the simplest reading, note it in the report, and continue.
2. **Never push, pull or fetch. Do not commit, stash, reset or switch branches.** Test the working tree as it is; record `git rev-parse HEAD` and `git status --short` in the report.
3. **No real purchases and no real messages.** Purchases run only against the dev-only mock store (`tools/e2e-prep.sh`) or StoreKit Testing. Never sign in to any Apple Account, never open App Store Connect, never touch production.
4. You find and report; you do not fix. Do not edit `src/`, `app/`, `modules/`, `plugins/`, `app.config.ts`, `package.json` or the lockfile. You may write under `QA/` and `build/`, and add throwaway scripts under `build/qa-scripts/`.
5. Version discipline: never upgrade Expo, React Native or any package, never `@latest`. Install missing tools with Homebrew only and record the version.
6. Facts, limits and rules come from sources you fetch in this session, each with its link in the report. Never from memory.
7. Timebox: if one problem blocks you for more than 30 minutes, record it as "not verified" with the reason and move on.
8. Simulator builds use **Xcode 26.6** (`DEVELOPER_DIR=/Applications/Xcode-26.6.0.app/Contents/Developer`, already set in `npm run ios`, `tools/build-sim.sh` and the Makefile). **Device builds for iOS 27 need Xcode 27** plus the UIScene plugin `plugins/withSceneLifecycle.js` (already in `app.config.ts`) and `IPHONEOS_DEPLOYMENT_TARGET=15.1` on the xcodebuild line (DECISIONS, 2026-11-22). Never use Xcode 27 for simulator builds.
9. Severity: **S1** crash, data loss, privacy leak or a likely App Review rejection; **S2** a feature does not work; **S3** visible flaw with a workaround; **S4** polish.

## 2. Set up the test lab

1. Record versions in the report: macOS, `node -v`, `npm -v`, both Xcodes (`xcodebuild -version` with each `DEVELOPER_DIR`), `maestro --version`, Java (`/opt/homebrew/opt/openjdk@17`), `ffmpeg -version`, `python3 --version`, `xcrun simctl list devices available`.
2. Install only what is missing (Homebrew): Maestro, OpenJDK 17, ffmpeg.
3. Simulators used by the repo scripts (from `tools/*.sh`): iPad (A16) `8C919ABD-655C-498F-8A6B-DAA7A463520C`, QA iPhone 16 Pro `FB4378F3-5BF7-4725-820B-0E364596539E`, iPad 13" `5ACDA8DE-3017-4513-8FA5-646AD048D6BA`, iPhone 6.9" `5533BE21-68D7-4320-AA38-4298F4BD66E1`. If one is missing, create the same model and note the new UDID.
4. Builds:
   - Debug dev client: `npm run build:dev` (writes `build/dd/.../Debug-iphonesimulator/Scribbit.app`).
   - Release simulator build for cold start and release-only checks: run the `xcodebuild` line from `tools/build-sim.sh` with `-configuration Release -derivedDataPath build/dd-release` (what `tools/coldstart.sh` expects).
5. Baseline checks, all must pass before exploring: `npm run check` (typecheck, lint, Jest), `npm run e2e` (needs Metro and the dev build; 6 Maestro flows: first-run-to-sketchbook, snap-fallback, purchase-unlock, ask-to-buy, restore, language-switch), `npm run store:check`. Log any failure as a bug.
6. Helpers you will use: `tools/e2e-prep.sh <ipad|iphone|udid> [store-mode] [lang] [owned-csv]` (fresh install, fixed gate 7 + 6, mock store, fixture photo), `tools/sim.sh <ipad|iphone> <lang> <out.png> [route] [wait]`, `tools/rotate.sh`, `tools/coldstart.sh <udid>`, `tools/ui-v2-shots.sh [ipad|iphone] [lang]`, `modules/paper-lift/tests/run.sh`. Take screenshots inside Maestro flows (`takeScreenshot`): when a flow ends the app goes to the background. Do not edit `src/` while a flow runs (Metro hot-reloads and breaks it).
7. Optional real device: if `xcrun devicectl list devices` shows Manuel's iPhone 13 Pro Max as available, build Release with Xcode 27 (`-destination id=<udid> -allowProvisioningUpdates CODE_SIGN_STYLE=Automatic IPHONEOS_DEPLOYMENT_TARGET=15.1`), install with `xcrun devicectl device install app`, launch with `xcrun devicectl device process launch --console` and confirm the app stays up for 30 s (LESSONS L10). If it is not reachable, skip and list device checks as "not verified".

## 3. Personas and exploratory sessions

Run each persona as a 20 to 30 minute charter on the simulator, driven by Maestro flows you write under `build/qa-scripts/`. Note every surprise.

| Persona | Device, language | Charter |
|---|---|---|
| Mia, 6, first time, cannot read | iPhone, en | First launch to a saved drawing using only pictures and narration. Does anything require reading? Can she reach anything commercial, a link or a permission without the gate? |
| Leo, 8, impatient | iPad landscape, en | Rapid taps, double taps, swiping mid-animation, leaving a lesson mid-step, rotating mid-reveal, tapping "I did it!" ten times. |
| Parent, sceptical | iPad, en | Gate, paywall, restore, Ask to Buy pending, privacy page, camera off, save/print/share, child's name. Is every price and claim honest and clear? |
| Grandparent with large text and VoiceOver | iPhone, en | Grown-ups area at the largest accessibility text size; VoiceOver through Home, lesson, gate and paywall. |
| German family | iPad and iPhone, de | Every screen for clipped or overflowing German strings and narration matching the text. |
| Japanese family | iPad and iPhone, ja | Glyph coverage (no tofu), line breaks, Noto Sans JP weights, narration. |
| Offline at Granny's | iPad, Release build (needs no Metro) with the Mac's network off | Every child feature works with no network; the paywall fails politely; owned packs stay unlocked. |

## 4. Functional and content testing

Cover each area, positive and negative paths, on iPad and iPhone, and record pass / fail per row in the report.

- **Home and worlds:** today's drawing rotation, six worlds, sticker challenges, lock badge logic (DECISIONS), tab bar.
- **Lesson:** stroke reveal, coral guide, start dots and arrows, step dots to go back, "I did it!", narration per step, Hear it again, goal card never covering the drawing (portrait iPad, landscape rail, phone).
- **On-screen drawing:** Pencil, Crayon, Brush, Eraser, pencil colours, undo, start over. **The eraser must never remove the guide** (DECISIONS 2026-11-21), including after Replay.
- **Paper loop:** gate before the first camera prompt, fixture photo (`Documents/qa-photo.jpg`), lift, retry tips, "Draw it on screen instead" after two failures, blank paper (`modules/paper-lift/tests/fixtures/neg-01-blank-paper.jpg`).
- **Alive and colour:** Dance, Wave, Jump, Spin; Fill accuracy, Crayon, Brush, Glitter, Magic, Stickers, undo; save; "Great drawing!" stars, level bar, sticker; sketchbook page turns; certificate after a finished world.
- **Rewards:** stars 1 to 3 per lesson as defined in DECISIONS, level every 10 stars, challenges never expire.
- **Purchases (mock store):** each pack, Everything, cancel, failure, Ask to Buy pending then approved, restore with owned products, entitlement persistence after relaunch and reinstall-plus-restore.
- **Grown-ups:** gate behaviour (answer 10 to 18, new question on a wrong answer, 10-minute session), every setting, language switch, child's name, camera allow / open Settings, save to Photos (add-only), print, share, privacy, Tiny Tints card.
- **Content:** all 60 lessons open and finish (script it); every lesson line has a clip in all three languages (Jest covers it: confirm); no "coming soon", lorem or placeholder text on any screen; no text inside generated images; no character resembling a commercial brand.
- **State and data:** kill during save, low storage (fill the simulator disk if practical), store migration from v1 data (`store v2`), upgrade over a v1 install if a v1 build exists in `build/`.

## 5. Performance (measure, do not guess)

- **Frame timing:** use the dev-only probe `src/features/qa/FpsProbe.tsx`. Write `Documents/qa-fps.txt` into the app's data container (line 1: seconds to record, line 2: a label), trigger the scene, then read `Documents/qa-fps-<label>.json` (UI-thread and JS-thread frame times). Measure: lesson stroke reveal, on-screen drawing, alive dancing, colour fill, sketchbook page turn, Home scroll, on iPad (A16) and iPhone. Report mean fps, p95 frame time and frames over 25 ms per thread. It is Debug only, so say so next to every number.
- **Cold start:** `tools/coldstart.sh <udid>` on the Release simulator build, three runs each on iPad and iPhone; the budget in HUMAN_TODO is < 1.8 s on an iPhone 12, so flag the simulator number as a proxy only.
- **Paper lift:** `modules/paper-lift/tests/run.sh` (22 fixtures, timings) and the in-app lift time on the simulator.
- **Memory and leaks:** `xcrun xctrace` (Allocations, Leaks) over ten lessons in a row plus five alive sessions; report growth.
- **Size:** Release `.app` size and the five largest asset folders.
- Real device numbers stay in HUMAN_TODO unless section 2 step 7 worked.

## 6. Security and privacy (OWASP MASVS)

Fetch the current MASVS (https://mas.owasp.org/MASVS/) and assess each control group that applies; mark the rest "not applicable" with a reason.

- **MASVS-STORAGE:** what is written to Documents, Library, Caches and tmp (inspect the simulator container); photos deleted after the lift if not saved; the child's name only on device; nothing sensitive in logs of the Release build (`xcrun simctl spawn <udid> log stream` while using it).
- **MASVS-NETWORK:** on the Release build, list the app's open connections during a full session (`lsof -i -a -p <pid>`); only StoreKit traffic is allowed. Grep the JS bundle and binary for `http://` and `https://` URLs and explain each.
- **MASVS-PLATFORM:** deep links (`scribbit://...`) must not bypass the gate to grown-ups, paywall, settings or any link out; camera and Photos purpose strings; pasteboard not read; share sheet only behind the gate.
- **MASVS-CODE:** `npm audit --omit=dev` (report only, never fix); confirm every dev-only QA hook is compiled out of Release: place `qa-store.json`, `qa-gate`, `qa-photo.jpg`, `qa-route.txt`, `qa-state.json`, `qa-colour` and `qa-fps.txt` in the Release build's Documents and confirm none has any effect.
- **MASVS-PRIVACY:** the privacy manifest in `app.config.ts` matches the built `PrivacyInfo.xcprivacy`; no AdSupport, AppTrackingTransparency or IDFA (also in `npm run store:check`); no analytics, ads, attribution or crash SDKs in `package.json` or `ios/Podfile.lock`; behaviour matches "Data Not Collected" and `store/PRIVACY.md`.
- **MASVS-RESILIENCE, AUTH, CRYPTO:** expected not applicable (no accounts, no secrets, on-device only); confirm no keys or tokens in the repo or bundle.

## 7. Accessibility

Use Apple's evaluation criteria pages as the bar (fetch them): VoiceOver, Larger Text, Reduced Motion, Sufficient Contrast, Differentiate Without Color Alone (https://developer.apple.com/help/app-store-connect/manage-app-accessibility/overview-of-accessibility-nutrition-labels).

- **Larger Text:** `xcrun simctl ui <udid> content_size accessibility-extra-extra-extra-large`, then screenshot the grown-ups area, gate, paywall and privacy on iPhone and iPad; nothing clipped, overlapping or unscrollable (global rule 38).
- **VoiceOver:** dump the accessibility tree with `maestro hierarchy` on Home, World, Lesson, Alive, Complete, Gate, Grown-ups and Paywall; every interactive element needs a meaningful label in en, de and ja.
- **Reduced Motion:** turn it on in the simulator's Settings app; every animation in `MOTION.md` must follow its reduced variant.
- **Contrast and colour:** check text and icon contrast from `src/design/tokens.ts` pairs against the fetched criteria; colour choices must not be the only cue (e.g. lock state, selected tool).
- **Touch targets:** child targets as specified in `DECISIONS.md` and `design/v2`; flag anything smaller.

## 8. Visual and UX review against `design/v2`

- Run `tools/ui-v2-shots.sh ipad en`, `ipad de`, `ipad ja`, `iphone en` (needs Metro and the dev build). It writes `QA/ui-v2/app/<dev>-<lang>/` and `QA/ui-v2/<screen>-ref-vs-app.png` (reference left, app right); copy the results to `QA/deep-qa/visual/` so the report links stable files.
- Score each screen 1 to 10 on layout, colour, type, 3D assets, mascot and motion, as in `QA/ui-v2/SCORES.md`, and flag any drop below 8 or any change since those scores.
- Screens without a reference (Snap, Sketchbook, Stickers, Gate, Grown-ups, Paywall, Certificate): check them against `design/v2/screens/0-Style-board.png` and `design/v2/README.md`.
- UX: no screen where a child is stuck without narration or a visible next step; no dead ends; the mascot never covers a button or the canvas; no generic flat icons for main content.

## 9. App Review pre-flight

1. `npm run store:check`, `npm run check`, `npm run e2e`: all green.
2. **Kids Category (Guideline 1.3, 5.1.4):** fetch https://developer.apple.com/app-store/review/guidelines/ and check: no links out, purchases or permission requests outside the gate; no third-party analytics or ads; privacy policy present.
3. **Spam (4.3):** the three differentiators (narrated stroke reveal, real paper, own drawing comes alive) are reachable in the first minute and shown in screenshots 1 to 3 (`store/screenshots/<locale>/{ipad13,iphone69}/`).
4. **Screenshots and preview (2.3.3, 2.3.4):** they show the current v2 app, not v1 (`store/preview/en-US-ipad13.mp4` is known to show v1); sizes, codecs and lengths match `store/SPECS.md`.
5. **Review notes:** walk `store/REVIEW_NOTES.md` step by step on the current build. It still describes v1 controls ("Drawing on paper" toggle top right, "tap Next", "Draw on screen" top right); list every line that no longer matches the v2 UI (tool tray, "I did it!").
6. **Rule 39:** the product page header and search results assets exist in `store/` at the sizes in `store/SPECS.md`; if not, this is an S1 blocker for submission.
7. **URLs:** `curl -sI` https://flyme.click/scribbit, /scribbit/support, /scribbit/privacy and /scribbit/terms must return 200 (LESSONS L9); the privacy page must match `store/PRIVACY.md` and "Data Not Collected".
8. **Build requirements:** fetch Apple's current SDK upload requirement (https://developer.apple.com/news/upcoming-requirements/) and state whether the Xcode 26.6 and Xcode 27 builds meet it.
9. Release binary: no dev menu, no FpsProbe, no QA hooks, version and build number set, `ITSAppUsesNonExemptEncryption` false.

## 10. Deliverables

1. `QA/DEEP-QA-REPORT.md`:
   - **Verdict** in one line: ready or not ready for GATE 4, with the blocking bug numbers.
   - Environment and versions; HEAD hash and `git status --short`.
   - **Findings ranked by severity** (S1 first): bug number, title, area, one-line impact.
   - One section per heading 3 to 9 above with pass / fail tables, measurements and screenshots (`QA/deep-qa/...`).
   - **Not verified** list with the reason for each (device-only, blocked, timeboxed).
   - Sources fetched, with links.
2. `QA/BUGS.md`: one row per finding, continuing the existing numbering, in the format at the top of that file (source `deep-qa`), each with reproduction steps and evidence in `QA/bugs/BUG-<n>.*`.
3. Leave the simulators shut down and Metro as you found it. Do not commit.
