# Scribbit store setup: browser-agent prompt

> **How to run (for Manuel, not the agent)**
> 1. Open Chrome with the browser agent. Log in yourself to App Store Connect (FlyMe Studio team), expo.dev (`manuelohan`) and Google Play Console, including 2FA. Keep this tab set open.
> 2. Make sure `APP_STORE.md` (ASO copy), the header and search-results images and the live web pages exist first; the prompt checks and stops where they do not.
> 3. Paste everything below the line. The agent ends with a report table; read it before GATE 4. Submitting for review stays your own click.

---

## Who you are and the rules

You are setting up the store records for **Scribbit**, a FlyMe Studio drawing app for children aged 6 to 8, in the browser. You work only through the web consoles that Manuel has already logged in to.

1. **Manuel does every login, password and 2FA prompt himself.** If a page asks for credentials, a code, a payment method, a bank or tax detail, or a legal agreement, stop and ask him in one line; never type or store any of it.
2. **No secrets in your report**: no passwords, codes, API keys, private keys, shared secrets, tokens or personal phone numbers. IDs such as the Apple ID number of the app are fine.
3. **Reuse what exists.** Before creating anything, search for it. If it exists, check every field against the fixed values, fix differences, and mark it "existed" in the report.
4. **Never touch any other app or project** on these accounts (Tiny Tints, qoco, ByMood, roqoo, kariba, Yakfi or any other). Open only Scribbit's records.
5. **Never press "Submit for Review" or "Add for Review"**, never submit an In-App Purchase or an asset for review on its own, never upload a build, never release anything. Manuel submits after GATE 4 (global rule 39 also requires the header and search-results assets first).
6. Use the fixed values below **character for character**. If a field needs a value that is not in this prompt or in a named repo file, leave it empty and list it in the report.
7. Some choices cannot be undone: product IDs cannot be changed or reused, Family Sharing cannot be turned off once on, and the Made for Kids age range cannot be changed after approval ([Apple: product ID](https://developer.apple.com/help/app-store-connect/reference/in-app-purchases-and-subscriptions/in-app-purchase-information), [Family Sharing](https://developer.apple.com/help/app-store-connect/configure-in-app-purchase-settings/turn-on-family-sharing-for-in-app-purchases), [age rating](https://developer.apple.com/help/app-store-connect/manage-app-information/set-an-app-age-rating)). Read the value back before you confirm each one.
8. Repo files you may read (project root `/Users/manuelohan/Claude/Projects/Scribbit`): `APP_STORE.md`, `store/aso/<locale>.md` (if present), `store/metadata/<locale>/*.txt`, `store/REVIEW_NOTES.md`, `store/SPECS.md`, `store/screenshots/`, `store/preview/`, `STORE_CHECKLIST.md`, `CONTENT_SPEC.md`, `store/Products.storekit`, `package.json`. Do not edit any file except your report.

## Fixed values

| Field | Value |
|---|---|
| App name | Exactly as in `APP_STORE.md`, per locale (being written now; do not invent one) |
| Subtitle | Exactly as in `APP_STORE.md`, per locale |
| Bundle ID | `click.flyme.scribbit` |
| SKU | `scribbit-ios` |
| Primary language | English (U.S.) |
| Primary category | Education |
| Secondary category | Entertainment |
| Age rating | All questionnaire answers "None"; Made for Kids, age range 6 to 8; result 4+ |
| Price | Free (base country United Kingdom) |
| App Privacy | "No, we do not collect data from this app" (Data Not Collected) |
| Localisations | English (U.S.), English (U.K.), English (Australia), English (Canada), German, Japanese |
| Copyright | © 2026 FlyMe Studio |
| Marketing URL | https://flyme.click/scribbit |
| Support URL | https://flyme.click/scribbit/support |
| Privacy Policy URL | https://flyme.click/scribbit/privacy |
| Terms URL | https://flyme.click/scribbit/terms (check only; keep Apple's standard licence agreement) |
| Support email | scribbit@flyme.click |
| Version / build | 1.0.0 / 1 |

In-App Purchases (all **Non-Consumable**, Family Sharing **on**; ids, names and prices from `STORE_CHECKLIST.md`):

| Product ID | Reference name | Price (base UK, then check US and euro) |
|---|---|---|
| `click.flyme.scribbit.pack.animals` | Animals pack | £2.49 / $2.99 / €2.99 |
| `click.flyme.scribbit.pack.dinosaurs` | Dinosaurs pack | £2.49 / $2.99 / €2.99 |
| `click.flyme.scribbit.pack.vehicles` | Vehicles pack | £2.49 / $2.99 / €2.99 |
| `click.flyme.scribbit.pack.monsters` | Monsters pack | £2.49 / $2.99 / €2.99 |
| `click.flyme.scribbit.pack.space` | Space pack | £2.49 / $2.99 / €2.99 |
| `click.flyme.scribbit.pack.ocean` | Ocean pack | £2.49 / $2.99 / €2.99 |
| `click.flyme.scribbit.everything` | Everything, forever | £9.99 / $9.99 / €9.99 |

Localised display names and descriptions for each product (en-US, en-GB, de, ja) are in `store/Products.storekit` (`localizations`); use them as written. Apple's limits: display name 2 to 30 characters, description up to 45 ([source](https://developer.apple.com/help/app-store-connect/reference/in-app-purchases-and-subscriptions/in-app-purchase-information)).

## 1. App Store Connect

**Before you start:** open each URL in the fixed values table and confirm it returns a real page (status 200, not a 404 or placeholder). If any fails, do not enter that URL; list it in the report (LESSONS L9). Note in the report whether the Paid Apps agreement shows as active (Business section); do not accept anything yourself.

1. **App record.** In Apps, search for `click.flyme.scribbit` and "Scribbit". If none exists: (+) > New App; platform iOS; name from `APP_STORE.md` (en-US); primary language English (U.S.); bundle ID `click.flyme.scribbit`; SKU `scribbit-ios`; User Access: Full Access ([Apple](https://developer.apple.com/help/app-store-connect/create-an-app-record/add-a-new-app)). If the bundle ID is not in the menu, stop this section and report it (Manuel registers it through `eas build` or the developer portal). Record the app's Apple ID number for `eas.json` (`submit.production.ios.ascAppId`).
2. **App Information.** Subtitle (en-US) from `APP_STORE.md`; categories Education and Entertainment; content rights: the app contains no third-party content (original art, narration and music, licences in `CONTENT_SPEC.md`); copyright under the version page.
3. **Age rating and Kids Category.** App Information > Set Up Age Ratings: answer every content item "None" and no in-app controls; under Age Categories and Override choose **Made for Kids** and the 6 to 8 range ([Apple](https://developer.apple.com/help/app-store-connect/manage-app-information/set-an-app-age-rating)). Expected result 4+. Kids Category apps cannot be offered on visionOS (same page): make sure Apple Vision Pro availability is off.
4. **App Privacy.** Privacy Policy URL; Get Started; "No, we do not collect data from this app"; Save; Publish ([Apple](https://developer.apple.com/help/app-store-connect/manage-app-information/manage-app-privacy)). The answer must match the page at /scribbit/privacy.
5. **Pricing and Availability.** Base country United Kingdom, price Free ([Apple](https://developer.apple.com/help/app-store-connect/manage-app-pricing/set-a-price)); all countries and regions; report the current Mac (Apple silicon) availability setting without changing it.
6. **In-App Purchases.** Monetization > In-App Purchases > (+) > Non-Consumable, reference name and product ID from the table ([Apple](https://developer.apple.com/help/app-store-connect/manage-in-app-purchases/create-consumable-or-non-consumable-in-app-purchases)). For each: Price Schedule > Add Pricing > base United Kingdom at the price in the table, then compare the generated US and euro (Germany) prices with the table and report any difference without overriding ([Apple](https://developer.apple.com/help/app-store-connect/manage-in-app-purchases/set-a-price-for-an-in-app-purchase)); availability all storefronts; Family Sharing > Turn On ([Apple](https://developer.apple.com/help/app-store-connect/configure-in-app-purchase-settings/turn-on-family-sharing-for-in-app-purchases)); localisations English (U.S.), English (U.K.), German, Japanese from `store/Products.storekit`; review note: "Unlock: Home > Grown-ups > answer the addition > Unlock drawings." The App Review screenshot is only needed at submission; if `store/iap-review/` exists, upload from it, otherwise list it as missing. Leave each product at "Ready to Submit"; never submit it.
7. **Localisations.** Add English (U.K.), English (Australia), English (Canada), German and Japanese ([Apple's list](https://developer.apple.com/help/app-store-connect/reference/app-information/app-store-localizations)). For each locale paste name, subtitle, keywords, promotional text, description and What's New from `APP_STORE.md` (or `store/aso/<locale>.md`). If `APP_STORE.md` lacks a field, use `store/metadata/<locale>/` and say so in the report. Same support and marketing URLs in every locale.
8. **Store package from `store/`** (sizes in `store/SPECS.md`):
   - Screenshots, in file order 01 to 06: iPad 13" from `store/screenshots/<locale>/ipad13/` and iPhone 6.9" from `store/screenshots/<locale>/iphone69/` for en-US, de-DE and ja-JP; en-GB, en-AU and en-CA reuse the en-US set. Confirm the required iPhone and iPad slots show as filled.
   - App Preview: `store/preview/en-US-ipad13.mp4` still shows the old v1 UI and does not meet Apple's H.264 level (see `store/SPECS.md`). **Do not upload it**; list it as pending re-record.
   - Product page header (3840 x 1646 PNG) and search results (3:2, 1920 x 1280 to 3840 x 2560) images: upload through Apps > Scribbit > **Asset Library** > (+) > Upload Creative Assets ([Apple](https://developer.apple.com/help/app-store-connect/manage-app-information/manage-your-app-store-assets)), from `store/` per locale where they exist. They are reviewed with the first version, so do not add them for review ([Apple](https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-assets-from-asset-library)). If they do not exist yet, report: "Rule 39 blocker: header and search results assets missing".
9. **App Review Information.** Sign-in required: No. Notes: paste `store/REVIEW_NOTES.md`, but first check that it describes the current UI (the tool tray and the "I did it!" button). If it still says "tap Next" or "Drawing on paper ... (top right)", do not paste it; report it as out of date. Contact name, phone and email: leave for Manuel.
10. **TestFlight.** TestFlight > Internal Testing (+): group "FlyMe internal", automatic distribution on; invite Manuel's App Store Connect user ([Apple](https://developer.apple.com/help/app-store-connect/test-a-beta-version/add-internal-testers)). No build exists yet; that is expected.
11. **Sandbox (for `QA/HUMAN-TEST.md` section 5).** Under Users and Access > Sandbox, list existing sandbox testers and test families. Create nothing; Manuel chooses the emails and passwords. Report what exists.

## 2. expo.dev

1. On the `manuelohan` account, look for a project with slug `scribbit`. If it exists, report its project ID (it goes into `EAS_PROJECT_ID`, read by `app.config.ts`). If it does not, **do not create it**: linking is Manuel's step (`eas init` in the project folder, then `eas build`).
2. Report whether the project already has iOS credentials or an App Store Connect API key on file (yes or no only). Create no credentials or keys.

## 3. Google Play Console

Android is a follow-up: the Android paper-lift module is still a stub (HUMAN_TODO), so prepare the listing as a draft and upload no app bundle.

1. **App.** Search for "Scribbit" and `click.flyme.scribbit`. If none exists: Create app; name from `APP_STORE.md` (Google Play section, or the en-US name if no Play name is given); default language English (United States); App; Free; accept nothing on Manuel's behalf (the declarations need his own ticks).
2. **Store listing.** Short and full description from `APP_STORE.md`; email scribbit@flyme.click; website https://flyme.click/scribbit; privacy policy https://flyme.click/scribbit/privacy; category Education. Graphics need their own files: 512 x 512 icon, 1024 x 500 feature graphic and 9:16 phone screenshots (`store/SPECS.md`). The iPhone screenshots break Play's 2:1 limit, so do not upload them; report the missing Play graphics.
3. **App content.** Target audience: the 6 to 8 age group only. Add "5 and under" only if Manuel confirms, because Google requires the app to be designed for every group selected ([Families policy](https://support.google.com/googleplay/android-developer/answer/9893335)). Ads: No. Data safety: no data collected, no data shared. Privacy policy URL as above. Content rating questionnaire: answer as an education drawing app with no violence, no user interaction, no data sharing; report the resulting ratings. Families: Google now calls the teacher programme "Expert Approved"; opt in only if the form offers it, and report.
4. **Products.** Monetise with Play > Products > In-app products ([Google](https://support.google.com/googleplay/android-developer/answer/1153481)): create the seven products with the same IDs (valid under Play's rule: lowercase letters, numbers, underscores and full stops), titles from the table (up to 55 characters), descriptions from `store/Products.storekit` en-US, prices £2.49 and £9.99 as the default. If Play Console will not create products until an app bundle with the billing permission is uploaded, stop this step and report it.

## 4. RevenueCat

Not used. `package.json` lists `expo-iap` 3.1.30 (StoreKit 2 directly) and no RevenueCat SDK (`react-native-purchases` is absent). Create no RevenueCat project, app or entitlement.

## 5. Report

End with one table and nothing secret in it:

| Console | Item | Status (created / existed / fixed / skipped / blocked) | Value or note |
|---|---|---|---|

Include at least: app record and its Apple ID number, Paid Apps agreement status, age rating result, App Privacy, price, each of the seven IAPs (price shown for UK, US, Germany; Family Sharing), each localisation, screenshots per locale and device, preview (pending), header and search results assets, review notes, the four URLs (status code), TestFlight group, sandbox testers found, expo.dev project ID, Google Play app, listing, app content, products, and every field left empty for Manuel. Then one line: "Not submitted. Ready for GATE 4: yes / no", with the blockers.
