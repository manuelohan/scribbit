# Store asset specs (fetched 2026-11-24)

Every value below was read from the linked page on 2026-11-24. Apple has renamed its display classes: "6.9 inch" is now "iPhone with Dynamic Island (large display)" and "6.5 inch" is "iPhone with Face ID (large display)".

Sources:
- [A1] https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications
- [A2] https://developer.apple.com/help/app-store-connect/reference/app-information/app-preview-specifications
- [A3] https://developer.apple.com/help/app-store-connect/reference/app-information/creative-assets-specifications
- [A4] https://developer.apple.com/help/app-store-connect/manage-app-information/manage-your-app-store-assets
- [A5] https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-assets-from-asset-library
- [G1] https://support.google.com/googleplay/android-developer/answer/9866151
- [G2] https://developer.android.com/distribute/google-play/resources/icon-design-specifications

## App Store: screenshots

| Item | Spec | Source |
|---|---|---|
| Count and format | At least 1, up to 10 per device size; .jpeg, .jpg or .png; no alpha channel or transparency | [A1] |
| Required sizes | iPhone: at least one for "iPhone with Dynamic Island (medium display)". iPad (if the app supports iPadOS): at least one for iPad 13" | [A1] |
| Scaling chain | Medium Dynamic Island falls back to scaled Face ID (large); Face ID (large) falls back to scaled Dynamic Island (large). Upload the highest resolution and App Store Connect scales down | [A1] |
| iPhone 6.9" (Dynamic Island, large) | 1320 x 2868 portrait / 2868 x 1320 landscape; also accepted 1290 x 2796 and 1260 x 2736 | [A1] |
| iPhone 6.5" (Face ID, large) | 1284 x 2778 or 1242 x 2688 portrait (2778 x 1284, 2688 x 1242 landscape). Required only if no Dynamic Island (large) set is provided | [A1] |
| iPad 13" | 2064 x 2752 or 2048 x 2732 portrait (2752 x 2064, 2732 x 2048 landscape). Required if the app runs on iPad | [A1] |
| iPhone Duo (new) | 1398 x 2034 outer, 2007 x 2853 inner. "Starting in April 2027, screenshots will be required for any app using the iOS 27.1 SDK or later" | [A1] |
| File size, colour space | Apple's page gives no spec | [A1] |

## App Store: App Preview video

| Item | Spec | Source |
|---|---|---|
| Count | Optional; up to 3 per device size and language | [A2] |
| Length | 15 s minimum, 30 s maximum | [A2] |
| iPhone 6.9" and 6.5" (and every 19.5:9 iPhone) | Accepted: 886 x 1920 portrait / 1920 x 886 landscape | [A2] |
| iPad 13" | Accepted: 1200 x 1600 portrait / 1600 x 1200 landscape | [A2] |
| Frame rate | Maximum 30 fps | [A2] |
| Video codec | H.264: 10 to 12 Mbps target, progressive, up to High Profile Level 4.0 (.mov, .m4v, .mp4). Or ProRes 422 HQ only, ~220 Mbps VBR (.mov) | [A2] |
| Audio | Stereo, 256 kbps AAC (H.264) or PCM / 256 kbps AAC (ProRes), 44.1 or 48 kHz, all tracks enabled | [A2] |
| File size | 500 MB maximum | [A2] |
| Poster frame | Default is 5 s into the video; you choose the frame. Set in Asset Library (applies everywhere the asset is used) | [A2], [A4] |
| Processing | Up to 24 hours after upload | [A2] |
| Content rule | Screen captures of the app only (Guideline 2.3.4) | [A2] |

## App Store: product page header and search results (Asset Library)

| Placement | Aspect | Size | Art safe area | Format | Source |
|---|---|---|---|---|---|
| Product page header (image) | 21:9 | 3840 x 1646 | 1646 x 661 at x 1097, y 493 | .png only | [A3] |
| Search results (image) | 3:2 | Min 1920 x 1280, max 3840 x 2560 | Max 2168 x 1030 at x 836, y 765 | .jpeg, .jpg or .png | [A3] |
| Universal (one image for both) | 16:9 | 5244 x 2950 | 1402 x 962 at x 1921, y 660 | .png only | [A3] |
| Header / search video (optional) | 21:9 / 3:2 | Same sizes as above | Same | .mov, .m4v, .mp4; 30 or 60 fps; 5 to 30 s; muted by default, loops | [A3] |

- No alpha channel or transparency [A3]. Apple publishes downloadable templates on [A3].
- Where: Apps > Scribbit > sidebar **Asset Library** > (+) > **Upload Creative Assets** [A4]. Roles: Account Holder, Admin, App Manager or Marketing [A4].
- Review: with no approved version yet, the assets must go in the same submission as the first app version [A5].
- Apple's pages give no spec for file size, per-locale variants, or whether these assets are mandatory. The "required before submission" rule is Manuel's (global rule 39), not Apple's.

## Google Play

| Item | Spec | Source |
|---|---|---|
| Phone screenshots | JPEG or 24-bit PNG (no alpha); min side 320 px, max side 3840 px; the long side may not exceed twice the short side; up to 8 per device type; at least 2 across device types to publish | [G1] |
| Recommendation eligibility (apps) | At least 4 screenshots, 9:16 portrait at least 1080 x 1920 (or 16:9 landscape at least 1920 x 1080) | [G1] |
| Tablet / Chromebook | 1,080 to 7,680 px, 16:9 or 9:16, minimum 4 | [G1] |
| Feature graphic (required) | 1024 x 500, JPEG or 24-bit PNG (no alpha) | [G1] |
| App icon (required) | 512 x 512, 32-bit PNG with alpha, sRGB, max 1024 KB, full square (Play masks it with a radius of 30% and adds shadows) | [G1], [G2] |

## Gaps in the current `store/` package (checked 2026-11-24)

- Screenshots: iPhone 1320 x 2868 and iPad 2064 x 2752, RGB, en-US/de-DE/ja-JP, 6 each. Matches [A1]. No 6.5" set needed (scaled).
- Preview `store/preview/en-US-ipad13.mp4`: 1200 x 1600, 30 fps, 23.4 s, stereo AAC 256 kbps 44.1 kHz match [A2]; but H.264 **Level 5.0** (Apple: up to 4.0) and **0.8 Mbps** (Apple target 10 to 12 Mbps). It still shows the v1 UI. Re-encode at Level 4.0, ~10 Mbps when re-recording.
- No iPhone preview (886 x 1920) yet; optional.
- No product page header or search results asset yet. Both block submission under rule 39.
- Google Play: the iPhone screenshots (ratio 2.17) break the 2:1 rule [G1]; Play needs its own 9:16 set (for example 1080 x 1920), plus the feature graphic and 512 px icon.
