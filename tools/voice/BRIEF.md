# Voice brief (narration, UI lines, sound effects, dance loop)

Read `DOCS/CLAUDE-CODE-PROMPT-scribbit.md` §2, §5 (narration) and §9 (voice), and `CONTENT_SPEC.md`.

## What to voice
For each language `en` (US, warm and upbeat), `de` (de-DE), `ja` (ja-JP), from `src/i18n/locales/lessons/<lang>.json` and `src/i18n/locales/<lang>.json`:
- every `step.*` key (lesson step lines, ~340 per language),
- every `lesson.*` key (lesson titles, 60 per language),
- the child-area UI lines: every `mascot.*` key, `snap.show`, `snap.found`, `snap.hold`, `snap.thinking`, `snap.retry`, `snap.tipLight`, `snap.tipFlat`, `snap.tipFill`, `snap.onScreen`, `snap.noCamera`, `alive.title`, `alive.saved`, `stickers.new`, `stickers.empty`, `sketchbook.empty`, `locked.ask`, `home.letsDraw`, `home.today`, `color.pick`, `dance.bounce`, `dance.sway`, `dance.spin`.
Speak the string exactly as written (Japanese with natural kid-friendly intonation; spaces in Japanese strings are only visual).

## How
- Only the MCP tool `mcp__Vertex-Audio__vertex_generate_speech` (load via ToolSearch). Call `mcp__Vertex-Audio__vertex_list_voices` first, test 2–3 voices on two sample lines per language, LISTEN is impossible, so judge by choosing voices known to be warm (e.g. female storyteller voices) and keep one narrator voice per language for everything. Style direction: "warm, encouraging, gentle storyteller for a 6-year-old, smiling, not too fast".
- To keep the call count sane you may batch: one call per lesson per language with the lines separated by long pauses, then split on silence with ffmpeg (`silencedetect`). The number of segments MUST equal the number of lines; if it doesn't, regenerate that lesson line by line. Verify durations are plausible (a 12-word line ≈ 2–4 s).
- Post-process every clip with ffmpeg: trim leading/trailing silence (keep 80 ms), loudness-normalise to −16 LUFS integrated (`loudnorm=I=-16:TP=-1.5:LRA=7`, two-pass is better), mono, 44.1 kHz, AAC `.m4a` at ~64 kbps. No clipping (true peak ≤ −1 dBTP).
- File layout: `assets/content/audio/<lang>/<key with dots replaced by "__">.m4a`.
- Write `tools/voice/build_clips.ts` that scans `assets/content/audio/{en,de,ja}/*.m4a` and writes `src/audio/clips.ts` exporting `CLIPS: Record<string, Record<string, number>>` (language → original key → `require(...)`), keeping the exact current export shape. Run it.
- Write `tools/voice/audio_qa.py` (run with `uv run --with numpy ...`, using ffmpeg/ffprobe) that checks: every required key has a clip in every language, integrated loudness within −16 ± 1.5 LUFS, true peak ≤ −1 dBTP, duration 0.4–8 s. It prints a report and exits non-zero on failure. Make it pass.
- Sound effects (synthesise them yourself with Python/numpy, no downloads): `pop`, `pencil` (soft scratch), `shutter`, `confetti` (sparkly burst), `fill` (soft whoosh-blip), `stamp` (soft thud), `page` (paper flip), `happy` (short rising chime), `tap` (tiny click). Gentle, not loud, child-friendly, each under 1.2 s, normalised to −20 LUFS. Save to `assets/content/audio/sfx/<name>.m4a`.
- Dance music: one cheerful instrumental loop at exactly 100 bpm for small children (ukulele, xylophone, hand claps), 8 bars, via `mcp__Vertex-Audio__vertex_generate_music` (Lyria). Trim to an exact loop length (8 bars × 4 beats × 0.6 s = 19.2 s), fade the loop seam, normalise to −20 LUFS, `assets/content/audio/music/dance.m4a`.
- Write `src/audio/sfxFiles.ts` (generated, same export shape: `SFX_FILES` name → require, `MUSIC_FILES` { dance: require }).
- Record in `CONTENT_SPEC.md` (append rows to the "Sound effects and music" table only): each sfx "synthesised in tools/voice/sfx.py, original, FlyMe Studio" and the music "generated with Vertex Lyria 2, original".
- Write voice names and settings, the batching approach and any regenerated lessons to `tools/voice/NOTES.md` (the lead copies it into DECISIONS.md).

Touch only: `assets/content/audio/`, `tools/voice/`, `src/audio/clips.ts`, `src/audio/sfxFiles.ts`, and the CONTENT_SPEC table. No git. Never stop to ask.

## Final report (under 25 lines)
Voices chosen, clip counts per language, QA result, anything regenerated or suspicious.
