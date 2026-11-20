# Voice, sound effects and music: notes for DECISIONS.md

## Narrator
- Engine: Vertex AI Gemini TTS through the Vertex-Audio MCP tool, model `gemini-2.5-pro-tts` ("pro"), WAV output (24 kHz mono).
- Voice: **Sulafat** for en-US, de-DE and ja-JP (one narrator for all three languages, so the mascot sounds like the same friend in every language).
- Voice audition (two sample lines per language): Sulafat, Leda and Achernar. Achernar was dropped because two of its takes degenerated into 11 minutes of silence. Leda sounded younger and was fine, but Sulafat is Google's "warm" voice, which is what the brief asks for. I could not listen, so I checked every audition take with a local whisper transcript (speaking rate and accuracy): Sulafat read all three languages correctly at an unhurried pace (about 2.5 words per second in English).
- Style prompt: `warm, encouraging, gentle storyteller for a 6-year-old, smiling, not too fast, with a long pause between sentences`. Japanese adds `natural kid-friendly Japanese intonation`. Single-line takes drop the pause clause.
- Japanese strings are sent with their visual word spaces removed (`まるくて 大きな` becomes `まるくて大きな`), so the spaces never turn into pauses.

## Batching and splitting (tools/voice/voice.py)
- One call per lesson per language: the title, then every step line, joined by a spoken pause (` ... ... ... ` in English; ` ... ` in German and Japanese, because German takes with the long separator often degenerated into minutes of silence). UI lines go in batches of six. Lines that contain an ellipsis (`snap.hold`, `snap.thinking`) are always voiced alone.
- Splitting: a local whisper.cpp transcript (large-v3-turbo, word timestamps) of the whole take is aligned to the expected lines. Each cut goes into the quietest silent gap between the last word of one line and the first word of the next. If alignment fails, the fallback picks the N-1 silent gaps that best fit the text lengths. The number of segments always equals the number of lines.
- Verification: every segment is transcribed again on its own and must match its line. The texts must be similar enough (en/de 0.85, ja 0.65 after kana conversion, titles 0.70), the first and last words must line up with the neighbouring clips, nothing may be added or missing, and the clip must last 0.4 to 8 s. Lines that pass are kept. Lines that fail are regenerated one by one (the brief's line-by-line fallback). A take that degenerates (minutes of silence, or under half the expected speech) is regenerated as a whole batch (`-r1`) first.
- This check caught real errors: words leaking across cuts, the TTS ad-libbing ("Heute malen wir große, bunte Buchstaben"), skipped titles and doubled phrases.
- Post-processing for every clip: trim the silence (keeping 80 ms), two-pass `loudnorm=I=-16:TP=-1.5:LRA=7` (linear), mono 44.1 kHz, AAC (`aac_at`) at 64 kbps. Peaky clips that plain gain could not bring to -16 LUFS under -1.5 dBTP get a 4x-oversampled look-ahead limiter at -2 dBFS before encoding (`tools/voice/voice.sh renorm`). Those were re-cut from their source take, so no clip went through AAC twice.
- State: `tools/voice/state.json` records, for each clip, the exact text it was made from, its source take, loudness, peak and whisper transcript. `voice.sh plan` re-plans only lines whose text changed, so a later copy edit regenerates just those clips.

## Regenerated
- Whole batches regenerated (`-r1`) after a degenerate take: en t-rex, mama-and-baby, fire-truck, snow-yeti, star-friend, turtle; de happy-cat, sleepy-fox, teddy-bear, jumpy-frog, brave-lion, baby-elephant, mama-and-baby, friendly-ghost, snow-yeti, little-fish, octopus, turtle; ja puppy, hatchling, starfish, parasaurolophus.
- Fully line by line (the batch failed twice): en ui2 and ui4, de hot-air-balloon and ui4, ja ui4.
- Lines regenerated alone after a failed cut or a wrong reading: en 27, de 35, ja 25 (the keys are in state.json under batches named `<lang>-solo-<key>`).

## Accepted with a note
- ja `step.monsters-friendly-dragon.2` (よこにちいさなつのをふたつ！): two independent takes both transcribe as 「横に小さな角を二く」. The audio length and rhythm are right, so I take this as whisper mishearing the devoiced 「つ」, not the narrator.
- ja titles 「くびながのきょうりゅう」 and 「みつめのピップ」 transcribe as 「首長の恐竜」 and 「3つ目のピ…」, which are correct readings that pykakasi converts wrongly. Small reading fixes (首長, 角, counters like 3つ) were added to the checker.
- en `lesson.dinosaurs-pterodactyl` ("Flappy Ptero"): whisper hears "Flappy Tateru". It is a made-up name; the take is 1.6 s and was voiced alone.

- Final re-verification (`voice.sh reverify`, every clip re-transcribed): 4 flagged. de `step.vehicles-little-car.2` had a doubled tail ("…wie zwei Lächeln. Wie zwei Lächeln.") and ja `lesson.ocean-pufferfish` sounded garbled; both were regenerated alone, and the German retake now transcribes exactly. ja `step.space-moon-rover.1` (角 read as かど) and `lesson.ocean-narwhal` (一角 = いっかく) are correct readings that the checker converts wrongly.
- ja `lesson.ocean-pufferfish` retake (ぷくぷくフグ, 1.1 s): whisper still hears 「ぷくくくすぐ」. It is a short, made-up onomatopoeic title, so I accepted the retake. Worth one human listen.

## Sound effects (tools/voice/sfx.py)
- All nine were synthesised with numpy/scipy, with no samples and no downloads: `pop`, `pencil`, `shutter`, `confetti`, `fill`, `stamp`, `page`, `happy`, `tap`. Each is under 1.2 s, normalised to -20 LUFS (short sounds are measured with silence appended so that a full 400 ms EBU block covers them), true peak at or below -1.5 dBTP, mono 44.1 kHz AAC at 96 kbps.

## Dance loop (tools/voice/music.py)
- Vertex Lyria 2 (Vertex-Audio MCP), two 30 s takes. Prompt: cheerful bouncy children's dance tune, exactly 100 BPM, 4/4, ukulele, xylophone, hand claps on 2 and 4, soft kick, instrumental. Negative prompt: vocals, distortion, heavy drums, electric guitar, tempo changes.
- Tempo by onset autocorrelation: take 1 ran at 100.06 bpm with the steadiest beat (strength 1.18 against 0.90), so it was used (stretch x0.9994). The loop starts on the strongest bar-grid position whose seam does not fall in a rest or in the take's outro (7.81 s into the take) and is cut to exactly 19.2 s (8 bars x 4 beats x 0.6 s). The 250 ms of music after bar 8 is equal-power cross-faded into the start of bar 1, so the seam is continuous. Two-pass loudnorm to -20 LUFS, stereo 44.1 kHz AAC at 128 kbps.

## Generated code
- `tools/voice/build_clips.ts` (`npx tsx tools/voice/build_clips.ts`) writes `src/audio/clips.ts` (CLIPS: language → key → require) and `src/audio/sfxFiles.ts` (SFX_FILES, MUSIC_FILES) in the existing export shape. At the lead's request it was run only once, at the very end.
- `tools/voice/audio_qa.py` (`uv run --with numpy tools/voice/audio_qa.py`) checks key coverage, loudness, true peak and duration.
- `tools/voice/voice.sh reverify` re-transcribes every final clip and lists any that stray from their text.
