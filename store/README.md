# Scribbit store package

Everything App Store Connect and Google Play need, generated from the real app (UI v2). Specs and sources: `SPECS.md`.

| What | Where | Made by |
|---|---|---|
| App name, subtitle, keywords, promotional text, description, What's New (en-US, en-GB, en-AU, en-CA, de-DE, ja-JP) | `metadata/<locale>/*.txt`, rationale and keyword evidence in `aso/<locale>.md`, all in one place in `../APP_STORE.md` | ASO pass, 2026-11-24 |
| In-app purchase names and descriptions | `../APP_STORE.md` (bottom), local test config `Products.storekit` | |
| Screenshots, iPhone 6.9" (1320 x 2868), 7 per locale, one continuous panorama | `screenshots/<locale>/iphone69/` | `npm run screenshots`, then `uv run --with pillow --with numpy tools/screenshots/panorama.py` |
| Screenshots, iPad 13" (2064 x 2752), 7 per locale | `screenshots/<locale>/ipad13/` | same |
| Screenshots, Google Play phone (1080 x 1920, 9:16) | `screenshots/<locale>/play-phone/` | same |
| Product page header (3840 x 1646, PNG) and search results image (3840 x 2560) per locale | `listing/<locale>/header.png`, `listing/<locale>/search-results.png` | `uv run --with pillow tools/screenshots/listing_art.py` |
| Google Play feature graphic (1024 x 500) and icon (512 x 512) | `play/` | same |
| App Preview videos (iPad 1200 x 1600, iPhone 886 x 1920; 15 to 30 s, 30 fps, H.264 level 4.0, captions) and poster frames | `preview/<locale>-<device>.mp4`, `-poster.png` | `tools/preview/record.sh <lang> <device>`, cut list in `build/preview/<device>/<lang>/cuts.txt`, then `python3 tools/preview/edit.py <lang> <device>` |
| App Review notes | `REVIEW_NOTES.md` | |
| Privacy policy text (Data Not Collected) | `PRIVACY.md`, published at flyme.click/scribbit/privacy/ | |
| Store setup steps for the browser agent | `../DOCS/CHROME-AGENT-PROMPT-store-setup.md` | |

Screenshot order (Apple 4.3: the differences show in 1 to 3): 1 each step draws itself, 2 draw on real paper, 3 your drawing comes alive, 4 colour and dance, 5 stars and stickers without pressure, 6 sixty drawings in six worlds, 7 one-time purchases, no ads, no accounts.

Before submitting (Manuel's rule 39): the header and search-results images must be uploaded in App Store Connect (Asset Library) and approved or submitted with the version, and every submission needs his explicit "submit".
