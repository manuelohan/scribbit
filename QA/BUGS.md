# Scribbit bugs

One row per bug, numbered in order (BUG-001, BUG-002 ...). Both the human test (`QA/HUMAN-TEST.md`) and the deep QA run (`QA/DEEP-QA-REPORT.md`) add rows here; the fix run works from this file.

- **Severity:** S1 crash, data loss, privacy leak or a likely App Review rejection; S2 a feature does not work; S3 visible flaw with a workaround; S4 polish.
- **Source:** `human` (HUMAN-TEST line) or `deep-qa` (report section).
- **Evidence:** file in `QA/bugs/` (screenshot, recording or log), named after the bug number.
- **Status:** open, fixed (commit hash), won't fix (reason in DECISIONS.md), or can't reproduce.

| ID | Date | Sev | Source | Device / OS / lang | Steps | Expected | Actual | Evidence | Status |
|---|---|---|---|---|---|---|---|---|---|
| B1 | 2026-11-26 | Major | Manuel (TestFlight) | iPhone 13 Pro Max, iOS 27, en | Lesson on screen: trace a step | Step moves on by itself | "I did it!" was heavy and unclear for a child | chat | fixed: auto-advance when traced, coral arrow on paper |
| B2 | 2026-11-26 | Minor | Manuel | iPhone, en | Cold launch | Animated splash | Splash was static | chat | fixed: animated splash |
| B3 | 2026-11-27 | Minor | Manuel | iPhone, en | Cold launch | One background throughout | Plain orange first, then the sunburst | chat | fixed: same sunburst on the native launch screen |
| B4 | 2026-11-27 | Major | Manuel | iPhone, en | Alive: fill the egg bottom or the left eye | The area fills | Nothing happened (lines did not close) | screenshot | fixed: gap bridging in PaperLiftCore |
| B5 | 2026-11-27 | Major | Manuel | iPhone, en | Alive: colour in | Eraser, undo, pencil sizes | None of them existed | screenshot | fixed |
| B6 | 2026-11-27 | Minor | Manuel | iPhone, en | Alive screen | Bunny fully visible | Bunny cut in half at the screen edge | screenshot | fixed |
| B7 | 2026-11-28 | Minor | Manuel | iPhone, en | Home | Bunny grounded on the hero card | Bunny floated mid-card | screenshot | fixed |
| B8 | 2026-11-28 | Major | Manuel | TestFlight 1, en | Grown-ups > Unlock drawings | Prices | "Not available yet" | screenshot | fixed: the 7 IAPs created in App Store Connect (2026-12-02) |
| B9 | 2026-11-29 | Major | Manuel | TestFlight, en | Trace the last step on screen | Clear next step | Children did not find "It's ready!" | chat | fixed: finish card "Bring it to life!" |
| B10 | 2026-11-29 | Major | Manuel's daughter | TestFlight, en | Alive: add stickers, then Dance | Stickers stay put, crisp, resizable | Stickers moved with the dance, looked faded, fixed size | chat | fixed |
| B11 | 2026-11-30 | Major | Manuel | TestFlight 2, en | Alive screen | Sharp drawing | Blurry, white cut-out background | screenshot | fixed: 2048 px lift, smooth sampling, no cut-out |
| B12 | 2026-11-30 | Minor | Manuel | TestFlight 2, en | Alive: drawing blinks | Lids in the face colour | White blobs over the eyes | screenshot | fixed |
| B13 | 2026-12-02 | Minor | Manuel | TestFlight 3, en | Alive screen title | "It's alive!" readable | Title rendered a few pixels tall | screenshot | fixed (build 4) |
| B14 | 2026-12-03 | Major | Independent review | all | Last step traced on screen > Bring it to life > back > draw more > Bring it to life | The new lines come alive | The first drawing showed again (stale lift); the card reopened after every stroke | code review | fixed |
| B15 | 2026-12-03 | Minor | Independent review | all | Pinch a sticker | Resize recorded once | Parent update ran inside a state updater | code review | fixed |
| B16 | 2026-12-03 | Minor | Independent review | on-screen ink at the right edge | Fill near the right edge | Fill reaches the line | A hidden wall could wrap a row | code review | fixed |
| B17 | 2026-12-03 | Minor | Independent review | all | Print or share a large sketchbook | Works | Saved pictures up to ~2600 px (memory) | code review | fixed: capped at 1536 px |
| B18 | 2026-12-03 | Major | Manuel (TestFlight 5) | iPhone 13 Pro Max | Sketchbook: turn pages | Page turns, screen intact | Right half of the screen blank until several more turns | screenshot | fixed: 2D page turn, one turn at a time |
| B19 | 2026-12-04 | Major | Manuel (TestFlight 6) | iPhone 13 Pro Max | Sketchbook: swipe sideways to turn pages | Page turns | Half the screen blank (a half-started iOS swipe back) | chat | fixed: swipe back off, swipe turns pages |
