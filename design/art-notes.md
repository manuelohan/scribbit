# Art notes (generated art, 2026-11-20)

- Source of truth: `tools/art/manifest.json` (prompt id, both candidates, winner, key settings). Rebuild everything with `uv run --with pillow --with numpy tools/art/build.py --qa <dir>`; key one file with `tools/art/key.py`.
- Mascot (`assets/content/art/mascot/`): transparent, trimmed with an 8 px margin. Animation frames share their base pose's canvas exactly (idle/idle-blink/idle-ear 407x753, wave/wave-blink 517x781, point/point-blink 557x813), so they can be cross-faded in place with no offset. think and jump have no blink frames.
- Theme cards (`assets/content/art/themes/`): ink `#2B2520` lines only, transparent interiors, padded to a square canvas; render with `contentFit="contain"` on the theme-colour card.
- Lesson stickers (`assets/content/stickers/lessons/<lessonId>.png`): 60, transparent, max 512 px, same subject and pose as the lesson's finished drawing.
- Stickers (`assets/content/stickers/universal/`): transparent outside the white die-cut border, trimmed, 385 to 817 px on the long side (heart is the smallest).
- `assets/brand/splash-bunny.png` is the wave pose. `assets/brand/screenshot-bg-1..3.png` are 2752x1536 opaque PNGs for store screenshots only; do not bundle them in the app.
- Losing candidates are mirrored under `assets/_candidates/` with the same relative path and are not referenced by code.
