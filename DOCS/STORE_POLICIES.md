# Store policies Scribbit must pass

## Apple 4.3 Spam
- **4.3(a):** one bundle ID forever. Never ship copies of the same app per theme, country or language. Variations (themes) ship as in-app purchases inside the one app.
- **4.3(b):** don't submit an app that is indistinguishable from what is already widely available. Drawing, colouring and AR-tracing apps are crowded, so Scribbit must show a meaningfully different experience: narrated animated stroke-by-stroke lessons, drawing on real paper, and the child's own drawing coming alive (photo → on-device animation → colour and dance).
- Repeated rejected submissions can get the developer account removed. After a 4.3 rejection, reply in Resolution Center and never resubmit the same binary unchanged.

## Working checklist
- Differentiators visible to a reviewer within the first minute and in screenshots 1–3.
- Complete content on first submission: no placeholders, "coming soon" or test data.
- Final icon (direction A) and name before submission.
- `store/REVIEW_NOTES.md` lists the differentiators and how to reach each in under 30 seconds, including how to pass the grown-ups gate.
- An automated pre-submission check (lint for "coming soon"/"lorem", missing locale keys, placeholder assets).

## Apple 1.3 Kids Category
- No links out of the app, purchasing opportunities or permission requests unless they sit behind a parental gate.
- No third-party analytics or advertising. No IDFA (nothing links AdSupport or AppTrackingTransparency).
- Privacy Nutrition Label: "Data Not Collected". The privacy policy is bundled and works offline.
- Age band: 6–8.

## Google Play
- **Spam > Repetitive Content:** no app that merely provides the same experience as other apps; no copied content without original value; no multiple apps with highly similar function, content and UX.
- **Minimum Functionality:** complete, working features; no crashes, force closes or freezes.
- **Families policy:** child-directed; no ads SDKs; teacher-approved readiness notes in `STORE_CHECKLIST.md`.
