# Store checklist

## In-app purchases (all non-consumable, Family Sharing on)
| Product id | Reference name | Suggested price |
|---|---|---|
| `click.flyme.scribbit.pack.animals` | Animals pack | £2.49 / $2.99 / €2.99 |
| `click.flyme.scribbit.pack.dinosaurs` | Dinosaurs pack | £2.49 / $2.99 / €2.99 |
| `click.flyme.scribbit.pack.vehicles` | Vehicles pack | £2.49 / $2.99 / €2.99 |
| `click.flyme.scribbit.pack.monsters` | Monsters pack | £2.49 / $2.99 / €2.99 |
| `click.flyme.scribbit.pack.space` | Space pack | £2.49 / $2.99 / €2.99 |
| `click.flyme.scribbit.pack.ocean` | Ocean pack | £2.49 / $2.99 / €2.99 |
| `click.flyme.scribbit.everything` | Everything, forever | £9.99 / $9.99 / €9.99 |

The app always shows live StoreKit prices; these are only the suggested tiers.

## Apple 4.3
- [x] One bundle id (`click.flyme.scribbit`); themes ship as in-app packs.
- [x] Differentiators visible in the first minute and in screenshots 1–3 (narrated stroke reveal, real paper, own drawing comes alive).
- [x] No placeholders, "coming soon", lorem or test data (`npm run precheck`).
- [x] Final icon (direction A) and name.
- [x] `store/REVIEW_NOTES.md` complete.

## Apple 1.3 Kids
- [x] Links, purchases, restore, camera permission, save/print/share and the Tiny Tints card only behind the gate.
- [x] No third-party analytics or ads; nothing links AdSupport or AppTrackingTransparency (`npm run precheck` greps the built binary).
- [x] Privacy label "Data Not Collected"; privacy policy bundled and readable offline.
- [x] Age band 6–8, rated 4+.

## Metadata
- [x] en-US, en-GB, en-AU, en-CA, de-DE, ja-JP in `store/metadata/<locale>/` (name, subtitle, keywords, description, promo text, release notes).
- [x] Screenshots iPad 13" and iPhone 6.9" × en-US, de-DE, ja-JP, order per spec §10.
- [x] App preview video 15–25 s (paper → photo → alive).

## Google Play Families (Teacher Approved readiness)
- [ ] Target audience 5–8 only; no ads SDKs; no data collection; Data safety form: no data collected or shared.
- [ ] Age-appropriate: no violence, scary monsters are friendly, no user-generated content leaves the device.
- [ ] Delight and engagement: narrated lessons, the drawing comes alive, stickers; no timers or pressure.
- [ ] Learning value: fine motor skills, shape vocabulary, following sequenced instructions, real-paper drawing.
- [ ] Ease of use: no reading needed to progress; 88 pt child targets; grown-ups gate for everything commercial.
- [ ] Monetisation is clear and parent-facing: one-time packs, no subscriptions, no manipulative prompts to children.

## Privacy Nutrition Label (App Store Connect → App Privacy)
- "Do you or your third-party partners collect data from this app?" → **No** → label shows **Data Not Collected**.
- Privacy policy URL: host `store/PRIVACY.md` (e.g. flyme.click/scribbit/privacy). The same text is bundled in the app (Grown-ups → Privacy) and readable offline.
- `NSPrivacyTracking` false, no tracking domains, no collected data types (privacy manifest in `app.config.ts`).

## Age rating answers
All "None"; Kids Category, age band 6–8; result 4+.

## Pre-submission run
`npm run check && npm run e2e && npm run store:check` must all pass.
