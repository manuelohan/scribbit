# Human to-do before submission

## Before "Submit for Review" (status 4 December 2026)
App Preview videos (iPhone and iPad, English) placed on en-US, en-GB, en-AU and en-CA through the API (`tools/store/asc_preview.py`).
Done by Claude through the App Store Connect API: app record 6840186776, the 7 in-app purchases (Ready to Submit), texts in en-US, en-GB, en-AU, en-CA, de-DE and ja, categories Education and Entertainment, age rating (every item None, Made for Kids 6 to 8), content rights, copyright, free in every country, review notes and contact, version 1.0.0 with TestFlight build 7 attached (review fixes, sketchbook swipe fix), screenshots (iPhone 6.9" and iPad 13", German iPad set has 6 of 7).
Still needs Manuel:
- [x] (done 2026-12-03 by Manuel; Claude checked: all four pages return 200, App Store link id6840186776, Data Not Collected) Upload the FlyMe site package so flyme.click/scribbit/, /support/, /privacy/ and /terms/ return 200 (LESSONS L9).
- [x] (done 2026-12-04 by the Chrome agent) Create the mailbox scribbit@flyme.click (Cloudflare Email Routing). Send one test email to check it arrives.
- [ ] **BLOCKING** Run `DOCS/CHROME-AGENT-PROMPT-final-check.md`: publishes App Privacy, adds the 7 in-app purchases to version 1.0.0 and checks the version page.
- [x] (done 2026-12-04 by Claude through the App Asset Library API, `tools/store/asc_assets.py`) Header and search-results images placed on version 1.0.0 for all six languages (rule 39).
- [ ] (in the final-check prompt) The 7 in-app purchases on version 1.0.0.
- [ ] Do the human test `QA/HUMAN-TEST.md` on TestFlight build 7 (sandbox purchase, restore, Ask to Buy), and confirm prices now show.
- [ ] Native German and Japanese review of the new strings (finish card, sticker sizes, eraser).
- [ ] Press "Submit for Review" yourself (GATE 4).


Everything here needs a person (accounts, signing, devices, native speakers). Items marked **BLOCKING** fail the definition of done until resolved.

## Apple
- [x] (done 2026-11-28 by Claude: app ID 6840186776, bundle ID registered, build 1 on TestFlight, internal group "Internal") Create the App Store Connect app record for `click.flyme.scribbit` (name "Scribbit: Drawing for Kids", primary language English (U.S.), SKU `scribbit-ios`). Put its Apple ID into `eas.json` → `submit.production.ios.ascAppId`.
- [x] (done 2026-12-02 by Claude via the App Store Connect API: all 7 READY_TO_SUBMIT, Family Sharing on, GBP base £2.49 / £9.99, 175 territories, en-US/en-GB/de-DE/ja names, paywall review screenshot; they go to review with the first app version) Create the 7 non-consumable IAPs from `STORE_CHECKLIST.md` (6 theme packs + Everything), Family Sharing on, prices as listed, with review screenshot and localised display names (en-US, en-GB, de-DE, ja-JP).
- [ ] **BLOCKING** Confirm the Paid Apps agreement is active and tax and banking are complete for FlyMe Studio (England).
- [x] (done 2026-12-02 via API) In App Information choose Kids Category, age band **6–8**; age rating questionnaire → 4+; primary category Education, secondary Entertainment.
- [ ] **BLOCKING** Privacy Nutrition Label: "Data Not Collected". Privacy policy URL (the bundled policy text is in `store/PRIVACY.md`; host it at flyme.click/scribbit/privacy).
- [ ] **BLOCKING** Signing and `eas build` credentials: run `eas login` as `manuelohan`, `eas init` (sets `EAS_PROJECT_ID`), then `eas build --profile preview --platform ios` and let EAS manage the distribution certificate and provisioning profile.
- [ ] Upload the product-page Header and Search Results assets in App Store Connect before the first submission (rule 39). (Listed again at the top.)
- [ ] Confirm the Tiny Tints app id **6817941941** is the live store id.
- [ ] Final name and trademark search for "Scribbit" (UKIPO, EUIPO, USPTO, JPO, App Store and Play search).

## People
- [ ] **BLOCKING** A native German speaker reviews narration, UI and store copy (`src/i18n/locales/de.json`, `store/metadata/de-DE/`).
- [ ] **BLOCKING** A native Japanese speaker reviews narration, UI and store copy (`src/i18n/locales/ja.json`, `store/metadata/ja-JP/`).
- [ ] **BLOCKING** Test the paper-lift with 5 real children's pencil drawings on a real iPad (varied light, paper sizes, faint pencil).

## Google Play
- [ ] Create the Google Play listing (`click.flyme.scribbit`), Families programme, target audience 5–8, Teacher Approved notes in `STORE_CHECKLIST.md`.
- [ ] Create the 7 managed products with the same ids.
- [ ] Sandbox-test real StoreKit on a device (sandbox Apple Account): buy a pack, buy Everything, Ask to Buy with a child account in a Family Sharing group, restore on a second device, and a refund/revocation via App Store Connect's sandbox tools. Local Xcode runs use `ios/Products.storekit` automatically.
- [ ] Measure on real hardware: cold start < 1.8 s on an iPhone 12, step reveal ≥ 60 fps, lift < 1.5 s on an A14 iPad (Xcode Instruments, Release build).
- [ ] Android smoke test: install Android Studio (SDK 35, an API 35 emulator), then `npx expo run:android`. The Android `paper-lift` module is a stub, so photos fall back to "Draw it on screen instead"; on-screen drawing, lessons, colouring and purchases are shared code. A Kotlin port of `PaperLiftCore.swift` is the follow-up before a Play release.

## Store assets
- [ ] Review the composed screenshots in `store/screenshots/<locale>/{ipad13,iphone69}/` and the app preview in `store/preview/`, then upload them in App Store Connect (iPad 13" and iPhone 6.9" sets for en-US, de-DE, ja-JP; en-GB/en-AU/en-CA can reuse en-US images).
- [ ] Paste `store/metadata/<locale>/*.txt` into App Store Connect for en-US, en-GB, en-AU, en-CA, de-DE and ja-JP, and `store/REVIEW_NOTES.md` into App Review Information → Notes.
- [ ] Host `store/PRIVACY.md` at a public URL (e.g. flyme.click/scribbit/privacy) and set it as the Privacy Policy URL; set the support URL.
- [ ] Mirror the Tiny Tints cross-promo in Tiny Tints' grown-ups area once Scribbit has an App Store id (`src/features/grownups/crossPromo.ts` shows the shape).
- [ ] Listen to three narration clips the automatic check could not confirm: ja `lesson.ocean-pufferfish` (ぷくぷくフグ), ja `step.monsters-friendly-dragon.2`, en `lesson.dinosaurs-pterodactyl` ("Flappy Ptero"). Regenerate with `tools/voice/voice.sh` if needed.
- [ ] Run `eas init` (links the project to the `manuelohan` EAS account; it was not run automatically because it creates a project on the account), then `eas build --profile preview --platform ios`. The preview profile is internal distribution, so register test devices first (`eas device:create`) or use `--profile production` for TestFlight.

## UI v2 (branch `ui-v2`)
- [ ] **BLOCKING for merge** Look at `QA/ui-v2/*-ref-vs-app.png`, `QA/ui-v2/SCORES.md` and `QA/ui-v2/i18n/`, then approve merging `ui-v2` into `main` (rule 25: no user-facing UI change lands unseen).
- [ ] Approve the new Vertex art: hi-res bunny poses and blink frames, hi-res tools and worlds, the paper-pad tool (`design/v2/assets/gen/compare-*.png`), the app icon (candidate c; a and b are in `assets/_candidates/icon-v2/`) and the splash.
- [ ] Device check on a real iPad 9th gen and an iPhone: Lesson and Alive at 60 fps (Xcode Instruments, Release build), pencil texture and dot paper sharp at @2x/@3x, the tool tray reachable with small hands.
- [ ] German and Japanese review of the new strings (world names, "Today's stickers" challenges, level names, Drawing complete, sticker names) in `src/i18n/locales/de.json` and `ja.json`.
- [ ] Optional: the new UI lines (level names, challenges, Drawing complete) have no narration clips yet; the lesson and alive narration is unchanged.
- [ ] After approval: TestFlight upload of the v2 build (new icon and splash need a native build: `npm run build:dev` for simulators, `eas build` for devices).
- [ ] Optional: store screenshot 1 shows Sleepy Fox step 3 (small eye guides); step 5 or 6 (the big body or tail guide) would sell "watch each step draw itself" better. Change the tap counts in `e2e/shots/2-lesson.yaml` and `3-paper.yaml`, then `npm run screenshots` (about 90 minutes on this Mac).
- [ ] Note: the app preview video `store/preview/en-US-ipad13.mp4` still shows the v1 UI; re-record it (`tools/preview`) after the merge.

## Launch package (2026-11-24, overnight-idea-to-ship stage 8)
- [ ] **BLOCKING** Approve the store package: screenshots `QA/launch/panorama-*.png` (full size in `store/screenshots/<locale>/<device>/`), listing art `store/listing/<locale>/`, Play art `store/play/`, preview `store/preview/en-US-ipad13.mp4`, copy `APP_STORE.md` (the name changes to "Scribbit: How to Draw for Kids"; trademark check: "Scribbl", "Skribly" and "Scribbly" exist).
- [ ] **BLOCKING** Approve the website pages (`QA/launch/web/`, FlyMe repo branch `scribbit-pages`, not deployed), create the mailbox scribbit@flyme.click, deploy, then confirm the four URLs return 200 (they need the trailing slash).
- [ ] **BLOCKING** Create the App Store Connect record, then run `DOCS/CHROME-AGENT-PROMPT-store-setup.md`; upload the header and search-results images in Asset Library before submitting (rule 39); replace the App Store link placeholder on the website.
- [ ] Do the human test `QA/HUMAN-TEST.md` on the iPhone (TestFlight build needs the record above: archive with Xcode 27 + `IPHONEOS_DEPLOYMENT_TARGET=15.1`); log bugs in `QA/BUGS.md`. Then run `DOCS/PROMPT-deep-qa.md`.
- [ ] Optional: iPhone 6.9" App Preview (`tools/preview/record.sh en iphone69`, cut list, `python3 tools/preview/edit.py en iphone69`) and de/ja previews.

