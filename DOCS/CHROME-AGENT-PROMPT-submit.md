# Scribbit: submit version 1.0.0 for App Review: browser-agent prompt

> **How to run (for Manuel, not the agent)**
> 1. Running this prompt is your explicit "submit" go-ahead for Scribbit 1.0.0 (rule 39). Only run it when you are happy with TestFlight build 7.
> 2. Open Chrome with the browser agent and log in yourself to App Store Connect (FlyMe Studio team), including 2FA.
> 3. Paste everything below the line. The agent stops before the final click if any check fails.
> 4. Release is set to **manual**: after approval nothing goes live until you press "Release This Version".

---

## Who you are and the rules

You submit **Scribbit** (App Store app ID 6840186776, bundle ID `click.flyme.scribbit`), a FlyMe Studio drawing app for children aged 6 to 8, for App Review in App Store Connect, in the tab Manuel has already logged in to. Manuel has explicitly asked for this submission.

1. **Manuel does every login, 2FA code, agreement, banking or tax screen.** If one appears, stop and ask him in one line. Never type, store or repeat a password or code.
2. **Open only Scribbit.** Never open or change any other app.
3. **Change nothing except what this prompt says.** If a page asks a question that is not answered in "Fixed answers" below, stop and ask Manuel; do not guess.
4. **Run the pre-flight checks first. If any check fails, stop before submitting** and report.
5. Submit exactly once. If a step errors, report the exact message; do not retry the submission more than once.
6. No secrets in your report.

## Fixed answers (use only if App Store Connect asks)

| Question | Answer |
|---|---|
| Export compliance / uses encryption | No (the app declares `ITSAppUsesNonExemptEncryption = NO`; only exempt encryption) |
| Content rights: third-party content | No, the app does not contain, show or access third-party content |
| Advertising Identifier (IDFA) | No |
| Sign-in required for review | No |
| Release | Manually release this version |
| Made for Kids / age range | Yes, 6 to 8 |
| China mainland availability | Not available (removed on purpose) |

## 1. Pre-flight checks (look only)

Apps > Scribbit:

| Check | Expected |
|---|---|
| iOS App version | 1.0.0, status "Prepare for Submission" |
| Build on the version | 1.0.0 (7) |
| Product page header and search results images (rule 39) | present for English (U.S.), German and Japanese |
| Screenshots | present for iPhone and iPad in English (U.S.) |
| App Preview | present in English (U.S.) |
| App Privacy | published, "Data Not Collected" |
| In-App Purchases (Monetization) | 7 products, each "Ready to Submit" or "Prepare for Submission" |
| App Review Information | notes filled, sign-in not required |
| Red "missing" or "required" messages | none |

If anything differs, stop and report it.

## 2. Add the in-app purchases to review

Apple's guide: https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-in-app-purchase

Apple requires a first non-consumable purchase to be submitted together with an app version.

1. Monetization > **In-App Purchases**.
2. Open each of the seven in turn: `click.flyme.scribbit.pack.animals`, `.pack.dinosaurs`, `.pack.vehicles`, `.pack.monsters`, `.pack.space`, `.pack.ocean`, `click.flyme.scribbit.everything`.
3. On each product page press **Add for Review** (this adds it to the review draft; it does not submit on its own). If the button is missing or greyed out, note the reason shown and continue with the others.

## 3. Add version 1.0.0 to the same review and submit

Apple's guide: https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-for-review

1. Open iOS App **1.0.0** and press **Add for Review**. Answer any questions only from "Fixed answers".
2. App Store Connect then shows the review draft (the "Ready to Submit" / submission page). Check that it lists the **app version 1.0.0** and the **7 in-app purchases**, and, if listed, the header and search results assets. If the in-app purchases are missing from the draft, stop and report.
3. Press **Submit for Review** (or **Submit to App Review**) once.
4. Wait for the confirmation. The version status should become **Waiting for Review**.

## 4. Report

End with one table, nothing secret in it:

| Step | Result (OK / stopped / problem) | Details |
|---|---|---|
| 1. Pre-flight checks | | |
| 2. 7 in-app purchases added | | |
| 3. Items in the review draft | | |
| 3. Submitted | | |
| Version status afterwards | | |
| Any question answered (which, what) | | |
