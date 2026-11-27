# Scribbit human test (about 25 minutes)

For Manuel on his iPhone 13 Pro Max (iOS 27), plus an iPad if one is to hand. Tick each line, note what you saw in the last column, and turn every problem into a bug in `QA/BUGS.md` (see the end).

Build: until the App Store Connect record exists there is no TestFlight build, so use the Release device build made with **Xcode 27** (the UIScene plugin `plugins/withSceneLifecycle.js` is in `app.config.ts`; Xcode 26.6 builds do not launch on iOS 27). After installing, launch it and confirm it stays open past the splash (LESSONS L10).

Have ready: a sheet of white paper and a pencil, a drawing by a child if possible, good room light, the volume up and the silent switch off.

## 0. Set-up (2 min)

| ✓ | Check | What I saw |
|---|---|---|
| [ ] | Delete any earlier Scribbit, install the new build, note the build number here | |
| [ ] | Developer Mode on and a Sandbox Apple Account signed in on the device (needed for section 5; Apple: https://developer.apple.com/help/app-store-connect/test-in-app-purchases/overview-of-testing-in-sandbox) | |
| [ ] | Home screen: the new 3D bunny-and-pencil icon looks sharp and reads as "drawing" | |

## 1. First launch (2 min)

| ✓ | Check | What I saw |
|---|---|---|
| [ ] | Cold launch: honey splash with the bunny emblem and "Scribbit" wordmark, then Home in under about 2 s | |
| [ ] | Home says "Hi there!", shows Today's drawing, six worlds, Today's stickers and the tab bar (Home, Draw, Drawings, Stickers); nothing clipped or overlapping | |
| [ ] | No permission prompt, sign-in, ad or price appears anywhere before the grown-ups gate | |
| [ ] | The bunny breathes and blinks gently and does not cover any button | |

## 2. Core loop on paper (6 min)

| ✓ | Check | What I saw |
|---|---|---|
| [ ] | Tap "Let's draw!": the lesson opens, says the drawing's name, and step 1 draws itself with the coral dotted guide | |
| [ ] | Narration plays each step; "Hear it again" repeats it; tapping an earlier step dot goes back | |
| [ ] | Copy every step onto paper with the Paper tool selected; "I did it!" moves on; the last step shows "Snap my drawing" | |
| [ ] | First snap: the grown-ups gate appears before the camera permission prompt; after the gate, allow the camera | |
| [ ] | Snap screen: "Your photo stays on this device", 3-2-1, then "Paper found!" and the drawing lifts in under about 1.5 s | |
| [ ] | "It's alive!": your own lines blink, move and dance; the Dance, Wave, Jump and Spin chips each work | |
| [ ] | Colour it: Fill lands exactly where you tap; Crayon, Brush, Glitter, Magic and Stickers all draw; Undo works | |
| [ ] | Save: the "Great drawing!" screen shows stars, the level bar and a new sticker | |
| [ ] | "My sketchbook" shows the new drawing, cropped and on warm paper; page turns work | |
| [ ] | Bad photo (point at the table): a friendly retry with tips; after the second failure "Draw it on screen instead" appears | |

## 3. On-screen drawing (3 min)

| ✓ | Check | What I saw |
|---|---|---|
| [ ] | Pick Pencil, Crayon and Brush in the tool tray: each draws with its own texture; the pencil colours change the ink | |
| [ ] | Eraser removes only your ink; the coral guide, start dots and arrow stay (also after Replay) | |
| [ ] | Earlier grey lines fade while you draw; the guide stays at full strength | |
| [ ] | Finger lines follow without lag; a large drawing is not hidden under the goal card | |
| [ ] | Last step "It's ready!" brings the screen drawing to life, then colour and save as in section 2 | |

## 4. Grown-ups gate and paywall (2 min)

| ✓ | Check | What I saw |
|---|---|---|
| [ ] | Grown-ups: the gate asks "What is a + b?" (answer 10 to 18); a wrong answer gives a new question, no lockout | |
| [ ] | Grown-ups area: Unlock drawings, Restore purchases, Sounds and narration, Dance music, Language, Camera, child's name, Sketchbook (Save to Photos, Print, Share), Certificates, Privacy, About | |
| [ ] | Enter a child's name: Home says "Hi, <name>!" and the complete screen says "by <name>" | |
| [ ] | Any locked lesson (desaturated card): "Ask a grown-up", then gate, then a paywall with that pack plus Everything | |
| [ ] | Paywall shows live prices, "One-time purchase · Family Sharing · No ads · No subscription"; nothing commercial is shown to the child before the gate | |
| [ ] | "From the same studio: Tiny Tints coloring" opens the App Store sheet in-app and shows Tiny Tints (confirms app id 6817941941) | |
| [ ] | Privacy page opens and reads fine offline | |
| [ ] | Save to Photos asks for add-only access; Print and Share open the system sheets | |

## 5. Purchases in the sandbox (4 min)

Needs the seven IAPs created in App Store Connect (until then this section is blocked) and a Sandbox Apple Account. Family Sharing needs a Sandbox Test Family; Ask to Buy needs a child sandbox account with Ask to Buy on.

| ✓ | Check | What I saw |
|---|---|---|
| [ ] | Buy one pack: sandbox sheet, then "Thank you! The drawings are unlocked."; its world's locked lessons open | |
| [ ] | Buy Everything: all six worlds unlock; the paywall shows "Unlocked" | |
| [ ] | Cancel a purchase: "The purchase didn't finish. You were not charged." | |
| [ ] | Delete and reinstall, then Restore purchases: everything bought comes back | |
| [ ] | Restore on a second device with the same sandbox account (iPad if available) | |
| [ ] | Family Sharing: a family member's device restores the organiser's purchase | |
| [ ] | Ask to Buy (child account): "Waiting for approval"; after approval on the parent device the drawings unlock; a decline leaves them locked | |
| [ ] | Refund or revoke a purchase with App Store Connect's sandbox tools: the pack locks again on next launch | |

## 6. Offline (1 min)

| ✓ | Check | What I saw |
|---|---|---|
| [ ] | Airplane mode on, force quit, relaunch: lessons, narration, snap, alive, colour, save and sketchbook all work | |
| [ ] | Paywall offline: "Prices are unavailable right now..." with no crash; owned packs stay unlocked | |

## 7. Interruptions (2 min)

| ✓ | Check | What I saw |
|---|---|---|
| [ ] | Incoming call (or FaceTime audio) during narration: narration stops, resumes cleanly after, no crash | |
| [ ] | Mid-lesson, open another app and come back: same step, same drawing | |
| [ ] | Lock the phone on the alive screen and unlock: still dancing, music behaves | |
| [ ] | Low Power Mode on: animations still smooth enough, nothing breaks | |
| [ ] | Camera open, then background and return: the camera recovers | |

## 8. Feel and motion (2 min)

| ✓ | Check | What I saw |
|---|---|---|
| [ ] | Haptics on button presses and the shutter; none feel excessive | |
| [ ] | Narration voice is warm and in sync with the step; sound effects and dance loop play; the Sounds and Dance music toggles silence them | |
| [ ] | Stroke reveal, dancing and page turns feel 60 fps or better (ProMotion), no hitches when a lesson opens | |
| [ ] | Reduce Motion on (Accessibility > Motion): reveals fade, dances become a gentle pulse, page turns cross-fade | |
| [ ] | System Dark Mode on: the app stays in its light look and stays readable | |

## 9. Accessibility (3 min)

| ✓ | Check | What I saw |
|---|---|---|
| [ ] | Largest Dynamic Type (Accessibility > Larger Text, slider at maximum): the grown-ups area, gate and paywall scroll, nothing clipped, overlapping or cut off | |
| [ ] | VoiceOver on Home: worlds, lesson cards ("title, N of 3 stars") and tabs are read with sensible labels | |
| [ ] | VoiceOver on the lesson, gate (keypad digits) and paywall (product, price, buy): everything reachable and labelled | |

## 10. Languages (2 min)

| ✓ | Check | What I saw |
|---|---|---|
| [ ] | Grown-ups > Language > Deutsch: UI and narration in German, no clipped words on Home, lesson, paywall | |
| [ ] | Japanese: UI and narration in Japanese, Noto Sans JP throughout, no missing glyphs (tofu boxes) | |
| [ ] | Listen to the three clips the automatic check could not confirm: ja "ぷくぷくフグ" (Ocean, pufferfish), ja Friendly Dragon step 2 (Monsters), en "Flappy Ptero" (Dinosaurs) | |
| [ ] | Switch back to English | |

## 11. iPad (if available, 3 min)

| ✓ | Check | What I saw |
|---|---|---|
| [ ] | Portrait and landscape on Home, lesson (goal card in the side rail in landscape) and alive | |
| [ ] | Pencil texture and dot paper are sharp; the tool tray is easy to reach for small hands | |
| [ ] | Paper lift with 5 real children's pencil drawings: varied light, paper sizes and faint pencil (HUMAN_TODO, BLOCKING) | |
| [ ] | Split View or Slide Over: the layout adapts without clipping | |

## 12. Measurements (HUMAN_TODO, Xcode Instruments, Release build)

| ✓ | Check | What I saw |
|---|---|---|
| [ ] | Cold start to Home (budget < 1.8 s on an iPhone 12; record the 13 Pro Max figure) | |
| [ ] | Step reveal and dancing ≥ 60 fps (Core Animation / Animation Hitches) | |
| [ ] | Paper lift < 1.5 s on an A14 iPad (if available) | |

## How to report a bug

1. Take a screenshot (side button + volume up) or a screen recording (Control Centre) and AirDrop it to the Mac into `QA/bugs/`.
2. Add a row to `QA/BUGS.md` with the next free number: one line of steps, what you expected, what happened, severity, device and language, and the file name.
3. Severity: **S1** crash, data loss or a likely App Review rejection; **S2** a feature does not work; **S3** visible flaw with a workaround; **S4** polish.
4. Put the bug number in the "What I saw" column of the line above, so the fix run can find both.
