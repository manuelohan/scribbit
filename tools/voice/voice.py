"""Scribbit narration pipeline (run with: uv run --with numpy --with pykakasi tools/voice/voice.py ...).

Speech itself is generated with the Vertex-Audio MCP tool (Gemini TTS); this script plans the
batches, splits each batch on silence, verifies every segment with a local whisper transcript,
and post-processes the clips into assets/content/audio/<lang>/<key with dots -> "__">.m4a.

  plan [--all]                 write tools/voice/plan.json (pending batches only unless --all)
  ingest <batch_id> <wav>...   split + verify + post-process one or more generated batches
  status                       count done / pending clips per language
"""
from __future__ import annotations

import difflib
import json
import os
import re
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
VOICE_DIR = ROOT / "tools" / "voice"
AUDIO_DIR = ROOT / "assets" / "content" / "audio"
STATE = VOICE_DIR / "state.json"
PLAN = VOICE_DIR / "plan.json"
LANGS = ["en", "de", "ja"]
VOICE = {"en": "Sulafat", "de": "Sulafat", "ja": "Sulafat"}
STYLE = "warm, encouraging, gentle storyteller for a 6-year-old, smiling, not too fast, with a long pause between sentences"
SEP = " ... ... ... "
# German takes with the long separator often degenerated into minutes of silence; a single one is enough there.
SEP_BY_LANG = {"de": " ... ", "ja": " ... "}
WHISPER_MODEL = Path.home() / "models" / "whisper" / "ggml-large-v3-turbo-q5_0.bin"
SR = 24000
VERBOSE = os.environ.get("VERBOSE") == "1"

UI_KEYS = [
    "snap.show", "snap.found", "snap.hold", "snap.thinking", "snap.retry", "snap.tipLight", "snap.tipFlat",
    "snap.tipFill", "snap.onScreen", "snap.noCamera", "alive.title", "alive.saved", "stickers.new",
    "stickers.empty", "sketchbook.empty", "locked.ask", "home.letsDraw", "home.today", "color.pick",
    "dance.bounce", "dance.sway", "dance.spin", "lesson.finish",
]


def flatten(d: dict, prefix: str = "") -> dict[str, str]:
    out: dict[str, str] = {}
    for k, v in d.items():
        if isinstance(v, dict):
            out.update(flatten(v, prefix + k + "."))
        else:
            out[prefix + k] = v
    return out


def required_lines(lang: str) -> dict[str, str]:
    """Ordered key -> text for every line that must have a clip in this language."""
    lessons = flatten(json.loads((ROOT / "src/i18n/locales/lessons" / f"{lang}.json").read_text()))
    ui = flatten(json.loads((ROOT / "src/i18n/locales" / f"{lang}.json").read_text()))
    out: dict[str, str] = {}
    for k, v in lessons.items():
        if k.startswith("step.") or k.startswith("lesson."):
            out[k] = v
    for k, v in ui.items():
        if k.startswith("mascot."):
            out[k] = v
    for k in UI_KEYS:
        if k not in ui:
            raise SystemExit(f"missing UI key {k} in {lang}")
        out[k] = ui[k]
    return out


def spoken(lang: str, text: str) -> str:
    # Spaces in the Japanese strings are only visual word breaks for young readers.
    return re.sub(r"[ \u3000]+", "", text) if lang == "ja" else text


def clip_path(lang: str, key: str) -> Path:
    return AUDIO_DIR / lang / (key.replace(".", "__") + ".m4a")


def load_state() -> dict:
    return json.loads(STATE.read_text()) if STATE.exists() else {lang: {} for lang in LANGS}


def save_state(state: dict) -> None:
    STATE.write_text(json.dumps(state, ensure_ascii=False, indent=1, sort_keys=True))


def needs_solo(text: str) -> bool:
    return "..." in text or "…" in text


def build_batches(lang: str, lines: dict[str, str]) -> list[dict]:
    batches: list[dict] = []
    lesson_ids = [k[len("lesson."):] for k in lines if k.startswith("lesson.")]
    for lid in lesson_ids:
        keys = [f"lesson.{lid}"] + sorted(
            [k for k in lines if k.startswith(f"step.{lid}.")], key=lambda k: int(k.rsplit(".", 1)[1])
        )
        batches.append({"id": f"{lang}-{lid}", "keys": keys})
    ui = [k for k in lines if not (k.startswith("step.") or k.startswith("lesson."))]
    regular = [k for k in ui if not needs_solo(lines[k])]
    for i in range(0, len(regular), 6):
        batches.append({"id": f"{lang}-ui{i // 6 + 1}", "keys": regular[i:i + 6]})
    for k in ui:
        if needs_solo(lines[k]):
            batches.append({"id": f"{lang}-solo-{k}", "keys": [k]})
    return batches


def cmd_plan(all_: bool, solo_keys: list[str] | None = None) -> None:
    state = load_state()
    plan = []
    for lang in LANGS:
        lines = required_lines(lang)
        for b in build_batches(lang, lines):
            pending = [k for k in b["keys"] if all_ or not is_done(state, lang, k, lines[k])]
            if not pending:
                continue
            # A lesson batch with only some lines changed is regenerated line by line.
            groups = [b["keys"]] if len(pending) == len(b["keys"]) else [[k] for k in pending]
            for g in groups:
                bid = b["id"] if g == b["keys"] else f"{lang}-solo-{g[0]}"
                plan.append({
                    "id": bid, "lang": lang, "keys": g, "voice": VOICE[lang],
                    "text": SEP_BY_LANG.get(lang, SEP).join(spoken(lang, lines[k]) for k in g),
                })
    PLAN.write_text(json.dumps(plan, ensure_ascii=False, indent=1))
    print(f"{len(plan)} batches pending -> {PLAN.relative_to(ROOT)}")


def is_done(state: dict, lang: str, key: str, text: str) -> bool:
    e = state.get(lang, {}).get(key)
    return bool(e) and e.get("text") == text and clip_path(lang, key).exists()


# ---------------------------------------------------------------- audio helpers

def decode(path: Path, sr: int = SR) -> np.ndarray:
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"],
        check=True, capture_output=True,
    ).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def frame_db(x: np.ndarray, hop: int) -> np.ndarray:
    n = len(x) // hop
    fr = x[: n * hop].reshape(n, hop)
    return 20 * np.log10(np.sqrt((fr ** 2).mean(axis=1)) + 1e-9)


def voiced_mask(x: np.ndarray, hop: int) -> np.ndarray:
    db = frame_db(x, hop)
    thr = max(-50.0, db.max() - 38.0)
    return db > thr


def find_gaps(x: np.ndarray) -> list[tuple[float, float]]:
    """Silent runs (start s, end s) strictly between the first and last voiced frame.
    Runs split only by a short blip (< 0.2 s, a breath or click) are merged."""
    hop = SR // 100
    v = voiced_mask(x, hop)
    idx = np.flatnonzero(v)
    if len(idx) == 0:
        return []
    gaps: list[list[float]] = []
    run_start = None
    for i in range(idx[0], idx[-1] + 1):
        if not v[i]:
            if run_start is None:
                run_start = i
        elif run_start is not None:
            gaps.append([run_start * hop / SR, i * hop / SR])
            run_start = None
    gaps = [g for g in gaps if g[1] - g[0] >= 0.12]
    merged: list[list[float]] = []
    for g in gaps:
        if merged and g[0] - merged[-1][1] < 0.2:
            merged[-1][1] = g[1]
        else:
            merged.append(g)
    return [(a, b) for a, b in merged if b - a >= 0.2]


def trim(x: np.ndarray, pad: float = 0.08) -> np.ndarray:
    hop = SR // 200  # 5 ms frames for tight edges
    v = voiced_mask(x, hop)
    idx = np.flatnonzero(v)
    if len(idx) == 0:
        return x
    a = max(0, idx[0] * hop - int(pad * SR))
    b = min(len(x), (idx[-1] + 1) * hop + int(pad * SR))
    y = x[a:b].copy()
    f = int(0.005 * SR)  # 5 ms micro-fades so the cut never clicks
    y[:f] *= np.linspace(0, 1, f)
    y[-f:] *= np.linspace(1, 0, f)
    return y


def write_wav(x: np.ndarray, path: Path, sr: int = SR) -> None:
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", str(path)],
        input=x.astype(np.float32).tobytes(), check=True,
    )


def measure(path: Path) -> tuple[float, float]:
    """Integrated loudness (LUFS) and true peak (dBTP) via ffmpeg ebur128."""
    err = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True, text=True,
    ).stderr
    summary = err[err.rfind("Summary:"):]
    i = float(re.search(r"I:\s+(-?[\d.]+|-inf) LUFS", summary).group(1))
    tp = float(re.search(r"Peak:\s+(-?[\d.]+|-inf) dBFS", summary).group(1))
    return i, tp


def loudnorm_encode(src: Path, dst: Path, target: float = -16.0, tp: float = -1.5, lra: float = 7.0) -> tuple[float, float]:
    """Two-pass loudnorm, mono 44.1 kHz AAC ~64 kbps; nudges once more if the encoded file drifts."""
    base = f"loudnorm=I={target}:TP={tp}:LRA={lra}"
    err = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", str(src), "-af", f"{base}:print_format=json", "-f", "null", "-"],
        capture_output=True, text=True,
    ).stderr
    m = json.loads(err[err.rfind("{"): err.rfind("}") + 1])
    second = (
        f"{base}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
        f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true"
    )
    gain = 0.0
    for _ in range(4):
        af = f"{second},aresample=44100" + (f",volume={gain:.2f}dB" if gain else "")
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-i", str(src), "-af", af, "-ac", "1", "-ar", "44100",
             "-c:a", "aac_at", "-b:a", "64k", str(dst)],
            check=True,
        )
        i, peak = measure(dst)
        if abs(i - target) <= 0.6 and peak <= -1.2:
            break
        # Too loud a peak: pull everything down a touch; loudness off: move toward the target.
        step = target - i
        if peak + step > -1.3:
            step = -1.3 - peak
        gain += step
    return measure(dst)


def limit_encode(src: Path, dst: Path, target: float = -16.0) -> tuple[float, float]:
    """For peaky clips where plain gain cannot reach the target without passing -1.5 dBTP: gain, then a
    4x-oversampled look-ahead limiter (true-peak safe), then AAC. The gain is corrected until the encoded
    file sits on target, and the ceiling is lowered if AAC overshoot still pushes the peak past -1.1 dBTP."""
    i0, _ = measure(src)
    gain, ceiling = target - i0, -2.0
    for _ in range(8):
        af = (f"volume={gain:.2f}dB,aresample=176400,alimiter=limit={10 ** (ceiling / 20):.4f}:level=false:"
              "attack=1:release=60,aresample=44100")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-af", af, "-ac", "1", "-ar", "44100",
                        "-c:a", "aac_at", "-b:a", "64k", str(dst)], check=True)
        i, tp = measure(dst)
        if abs(i - target) <= 0.4 and tp <= -1.1:
            break
        if tp > -1.1:
            ceiling -= tp + 1.4
        gain += target - i
    return measure(dst)


def normalize_encode(src: Path, dst: Path) -> tuple[float, float]:
    i, tp = loudnorm_encode(src, dst)
    if abs(i + 16) > 0.8 or tp > -1.1:
        i, tp = limit_encode(src, dst)
    return i, tp


# ---------------------------------------------------------------- verification

_kks = None
JA_READINGS = {"首長": "くびなが", "3つ目": "みつめ", "三つ目": "みつめ", "角": "つの", "1つ": "ひとつ", "一つ": "ひとつ",
               "2つ": "ふたつ", "二つ": "ふたつ", "3つ": "みっつ", "三つ": "みっつ", "4つ": "よっつ", "四つ": "よっつ",
               "5つ": "いつつ", "五つ": "いつつ"}


def norm_text(lang: str, s: str) -> str:
    global _kks
    s = s.lower()
    if lang == "de":
        s = s.replace("ß", "ss")
    if lang == "ja":
        # Counter and kanji readings pykakasi gets wrong in this vocabulary (首長 = くびなが, 角 = つの, 3つ = みっつ).
        for kanji, kana in JA_READINGS.items():
            s = s.replace(kanji, kana)
        if _kks is None:
            import pykakasi
            _kks = pykakasi.kakasi()
        s = "".join(item["hira"] for item in _kks.convert(s))
        s = s.translate(str.maketrans("ァィゥェォ", "ぁぃぅぇぉ"))
    s = re.sub(r"[^\w]+", " ", s, flags=re.UNICODE)
    s = s.replace("_", " ")
    s = re.sub(r"\s+", " " if lang != "ja" else "", s).strip()
    return s


NUM = {"en": {"3": "three", "2": "two", "1": "one"}, "de": {"3": "drei", "2": "zwei", "1": "eins"}, "ja": {"3": "さん", "2": "に", "1": "いち"}}


def similarity(lang: str, expected: str, heard: str) -> float:
    a, b = norm_text(lang, expected), norm_text(lang, heard)
    for d, w in NUM[lang].items():
        a = re.sub(rf"\b{d}\b" if lang != "ja" else d, w, a)
        b = re.sub(rf"\b{d}\b" if lang != "ja" else d, w, b)
    if not a or not b:
        return 0.0
    return difflib.SequenceMatcher(None, a, b).ratio()


def whisper_words(lang: str, wavs: list[Path], tmp: Path) -> list[list[tuple[float, float, str]]]:
    """Token/word level transcripts (start s, end s, text) for each wav, one model load for all."""
    if not wavs:
        return []
    ins = []
    for i, w in enumerate(wavs):
        p = tmp / f"wh-{os.urandom(4).hex()}-{lang}-{i}.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(w), "-ac", "1", "-ar", "16000", str(p)], check=True)
        ins.append(p)
    cmd = ["whisper-cli", "-m", str(WHISPER_MODEL), "-l", lang, "-np", "-ml", "1", "-oj", "-t", "8"]
    if lang != "ja":
        cmd.append("-sow")
    for p in ins:
        cmd += ["-f", str(p)]
    subprocess.run(cmd, check=True, capture_output=True)
    out = []
    for p in ins:
        j = Path(str(p) + ".json")
        words: list[tuple[float, float, str]] = []
        if j.exists():
            d = json.loads(j.read_bytes().decode("utf-8", "surrogateescape"))
            buf = b""
            for t in d.get("transcription", []):
                # Japanese tokens can split a UTF-8 character; join raw bytes before decoding.
                buf += t["text"].encode("utf-8", "surrogateescape")
                try:
                    txt = buf.decode("utf-8")
                except UnicodeDecodeError:
                    continue
                buf = b""
                words.append((t["offsets"]["from"] / 1000, t["offsets"]["to"] / 1000, txt))
        out.append(words)
    return out


def whisper_texts(lang: str, wavs: list[Path]) -> list[str]:
    """Plain transcript per short clip (< 10 s), one model load for all; 16 kHz mono input."""
    if not wavs:
        return []
    cmd = ["whisper-cli", "-m", str(WHISPER_MODEL), "-l", lang, "-np", "-nt", "-otxt", "-ac", "512", "-t", "8"]
    for w in wavs:
        cmd += ["-f", str(w)]
    subprocess.run(cmd, check=True, capture_output=True)
    out = []
    for w in wavs:
        t = Path(str(w) + ".txt")
        out.append(t.read_bytes().decode("utf-8", "replace").strip() if t.exists() else "")
    return out


def weight(lang: str, text: str) -> float:
    return len(norm_text(lang, text).replace(" ", "")) + 3.0


# ---------------------------------------------------------------- ingest

def choose_cuts(x: np.ndarray, weights: list[float]) -> list[float] | None:
    """Pick N-1 silent gaps: long gaps win, segment lengths should follow the text lengths."""
    import itertools
    n = len(weights)
    if n == 1:
        return []
    gaps = find_gaps(x)
    if len(gaps) < n - 1:
        return None
    cand = sorted(sorted(gaps, key=lambda g: g[1] - g[0], reverse=True)[: n + 5])
    v = voiced_mask(x, SR // 100)
    idx = np.flatnonzero(v)
    first, last = idx[0] / 100, (idx[-1] + 1) / 100
    wsum = sum(weights)
    best, best_score = None, -1e9
    for combo in itertools.combinations(cand, n - 1):
        edges = [first] + [c for g in combo for c in g] + [last]
        durs = [max(0.05, edges[2 * i + 1] - edges[2 * i]) for i in range(n)]
        total = sum(durs)
        dev = sum(abs(np.log(d / (total * w / wsum))) for d, w in zip(durs, weights))
        score = sum(min(g[1] - g[0], 1.5) for g in combo) - 0.35 * dev
        if score > best_score:
            best, best_score = combo, score
    return [(a + b) / 2 for a, b in best]


GAP = 2.5  # seconds of silence between segments in the verification file


def resample16(x: np.ndarray) -> np.ndarray:
    n = int(len(x) * 16000 / SR)
    return np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x).astype(np.float32)


def units(lang: str, text: str) -> list[str]:
    t = norm_text(lang, text)
    for d, w in NUM[lang].items():
        t = t.replace(d, w if lang == "ja" else f" {w} ")
    return list(t.replace(" ", "")) if lang == "ja" else t.split()


def align_cuts(x: np.ndarray, lang: str, texts: list[str], words: list) -> list[float] | None:
    """Cut points from a whisper alignment of the whole batch: each cut sits in the quietest
    stretch between the last heard word of one line and the first heard word of the next."""
    n = len(texts)
    if n == 1:
        return []
    exp, exp_line = [], []
    for i, t in enumerate(texts):
        u = units(lang, t)
        exp += u
        exp_line += [i] * len(u)
    heard, heard_time = [], []
    for w0, w1, txt in words:
        u = units(lang, txt)
        heard += u
        heard_time += [(w0, w1)] * len(u)
    if not heard:
        return None
    sm = difflib.SequenceMatcher(None, exp, heard, autojunk=False)
    line_of = [-1] * len(heard)
    for blk in sm.get_matching_blocks():
        for j in range(blk.size):
            line_of[blk.b + j] = exp_line[blk.a + j]
    if sum(1 for v in line_of if v >= 0) < 0.6 * len(exp):
        return None
    hop = SR // 100
    db = frame_db(x, hop)
    gaps = find_gaps(x)
    cuts = []
    for i in range(n - 1):
        before = [heard_time[j][1] for j in range(len(heard)) if 0 <= line_of[j] <= i]
        after = [heard_time[j][0] for j in range(len(heard)) if line_of[j] >= i + 1]
        if not before or not after:
            return None
        lo, hi = max(before) - 0.35, min(after) + 0.35
        if hi <= lo:
            return None
        inside = [g for g in gaps if g[1] > lo and g[0] < hi]
        if inside:
            g = max(inside, key=lambda g: g[1] - g[0])
            cuts.append((g[0] + g[1]) / 2)
        else:
            a, b = int(lo * 100), int(hi * 100)
            if b <= a:
                return None
            cuts.append((a + int(np.argmin(db[a:b]))) / 100 + 0.005)
    if any(c2 <= c1 for c1, c2 in zip(cuts, cuts[1:])):
        return None
    return cuts


def split_batch(batch: dict, wav: Path, words: list | None = None) -> tuple[list[np.ndarray] | None, str]:
    lang, keys = batch["lang"], batch["keys"]
    lines = required_lines(lang)
    x = decode(wav)
    total = len(x) / SR
    if total > 12 * len(keys) + 6:
        return None, f"degenerate output ({total:.0f} s)"
    voiced = voiced_mask(x, SR // 100).sum() / 100
    expected = sum(weight(lang, lines[k]) for k in keys) / (7.0 if lang == "ja" else 14.0)
    if voiced < 0.5 * expected:
        return None, f"degenerate output (truncated: {voiced:.1f} s of speech, ~{expected:.0f} s expected)"
    cuts = align_cuts(x, lang, [lines[k] for k in keys], words) if words else None
    if cuts is None:
        cuts = choose_cuts(x, [weight(lang, lines[k]) for k in keys])
    if cuts is None:
        return None, f"only {len(find_gaps(x))} gaps for {len(keys)} lines"
    bounds = [0.0] + cuts + [total]
    return [trim(x[int(bounds[i] * SR): int(bounds[i + 1] * SR)]) for i in range(len(keys))], ""


def edge_match(lang: str, expected: str, heard: str) -> tuple[bool, bool]:
    """(start matches, end matches) between the line and what whisper heard in its clip.
    en/de compare the first and last two words, ja the first and last three kana."""
    a, b = norm_text(lang, expected), norm_text(lang, heard)
    for d, w in NUM[lang].items():
        a, b = a.replace(d, w), b.replace(d, w)
    if not a.strip() or not b.strip():
        return False, False
    sm = lambda u, v: difflib.SequenceMatcher(None, u, v).ratio()
    if lang == "ja":
        a, b = a.replace(" ", ""), b.replace(" ", "")
        return sm(a[:3], b[:3]) >= 0.66, sm(a[-3:], b[-3:]) >= 0.66
    aw, bw = a.split(), b.split()
    k = min(2, len(aw))
    head = lambda w: "".join(w[:k])
    tail = lambda w: "".join(w[-k:])
    return sm(head(aw), head(bw)) >= 0.8, sm(tail(aw), tail(bw)) >= 0.8


def dedupe(text: str) -> str:
    """Whisper sometimes repeats a short clip's sentence twice; collapse consecutive repeats."""
    parts = [p for p in re.split(r"(?<=[.!?。！？])\s*", text.strip()) if p]
    out: list[str] = []
    for p in parts:
        if not out or norm_text("en", p) != norm_text("en", out[-1]) or not norm_text("en", p):
            out.append(p)
    t = " ".join(out)
    # whole-text repetition with a comma or nothing between ("abc, abc")
    m = re.fullmatch(r"\s*(.+?)(?:[\s,.!?、。]*\1)+[\s,.!?、。]*", t, flags=re.I)
    if m and len(m.group(1)) > 3:
        t = m.group(1)
    return t


def check_segments(lang: str, keys: list[str], segs: list[np.ndarray], heard: list[str]) -> tuple[list[bool], list[str], list[str]]:
    """A line passes when it sounds like its text; a cut is wrong only when the end of one clip and the
    start of the next both mismatch (a single misheard word, "eyes" -> "I's", does not fail a batch)."""
    lines = required_lines(lang)
    heard = [dedupe(h) for h in heard]
    n = len(keys)
    edges = [edge_match(lang, lines[k], h) for k, h in zip(keys, heard)]
    bad_cut = [False] * n
    for i in range(n - 1):
        if not edges[i][1] and not edges[i + 1][0]:
            bad_cut[i] = bad_cut[i + 1] = True
    report, good = [], []
    for i, (k, s, h) in enumerate(zip(keys, segs, heard)):
        dur = len(s) / SR
        sim = similarity(lang, lines[k], h)
        short = len(norm_text(lang, lines[k]).replace(" ", "")) <= (5 if lang == "ja" else 10)
        need = 0.3 if short else (0.65 if lang == "ja" else 0.85)
        if k.startswith("lesson."):
            need = min(need, 0.7)  # titles are made-up names whisper often mishears; cut errors still show at the boundary
        na, nb = (len("".join(units(lang, x))) for x in (lines[k], h))
        extra = not short and abs(nb - na) > 0.25 * na  # whole words added or missing
        if n == 1:  # a single line cannot be mis-cut; only check that it sounds like the text
            need = min(need, 0.7)
            extra = extra and sim < 0.9
        bad = dur < 0.4 or dur > 8.0 or sim < need or bad_cut[i] or extra
        good.append(not bad)
        e = "" if all(edges[i]) else f" edge={'S' if edges[i][0] else 's'}{'E' if edges[i][1] else 'e'}"
        report.append(f"   {'!!' if bad else 'ok'} {k} {dur:.2f}s sim={sim:.2f}{e} heard={h.strip()!r}")
    return good, report, [h.strip() for h in heard]


def cmd_ingest(pairs: list[str]) -> int:
    plan = {b["id"]: b for b in json.loads(PLAN.read_text())}
    state = load_state()
    failed: list[str] = []
    retry: set[str] = set()
    partial: dict[str, list[str]] = {}
    jobs = [(pairs[i], Path(os.path.expanduser(pairs[i + 1]))) for i in range(0, len(pairs), 2)]
    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td)
        split: dict[str, list[np.ndarray]] = {}
        # Whisper the raw batches first; the alignment places the cuts.
        raw_words: dict[str, list] = {}
        for lang in LANGS:
            mine = [(bid, w) for bid, w in jobs if bid in plan and plan[bid]["lang"] == lang
                    and len(plan[bid]["keys"]) > 1 and w.stat().st_size < 24000 * 2 * (12 * len(plan[bid]["keys"]) + 6)]
            for (bid, _), ws in zip(mine, whisper_words(lang, [w for _, w in mine], tmp)):
                raw_words[bid] = ws
        for bid, wav in jobs:
            if bid not in plan:
                print(f"?? unknown batch {bid}")
                failed.append(bid)
                continue
            try:
                segs, why = split_batch(plan[bid], wav, raw_words.get(bid))
            except Exception as e:  # noqa: BLE001
                segs, why = None, f"error {e}"
            if segs is None:
                print(f"FAIL {bid}: {why}")
                failed.append(bid)
                if why.startswith("degenerate"):
                    retry.add(bid)  # broken TTS output: regenerate the batch as is (-rN)
            else:
                split[bid] = segs
        # Verify: whisper every segment on its own (one model load per language).
        heard_by: dict[str, list[str]] = {}
        for lang in LANGS:
            mine = [bid for bid in split if plan[bid]["lang"] == lang]
            vfiles = []
            for bid in mine:
                for j, seg in enumerate(split[bid]):
                    vf = tmp / f"v-{os.urandom(3).hex()}-{j}.wav"
                    write_wav(resample16(seg), vf, 16000)
                    vfiles.append((bid, vf))
            texts = whisper_texts(lang, [vf for _, vf in vfiles])
            for (bid, _), t in zip(vfiles, texts):
                heard_by.setdefault(bid, []).append(t)
        out_jobs = []
        for bid, segs in split.items():
            b = plan[bid]
            good, report, heard = check_segments(b["lang"], b["keys"], segs, heard_by.get(bid, [""] * len(segs)))
            ok = all(good)
            print(f"{'OK  ' if ok else 'FAIL'} {bid}" + ("\n" + "\n".join(report) if (not ok or VERBOSE) else ""))
            # Lines that passed on their own are kept even when a neighbour failed; only failures go solo.
            wav = dict(jobs)[bid]
            for k, s, h, g in zip(b["keys"], segs, heard, good):
                if g:
                    out_jobs.append((b, k, s, h, wav))
            if not ok:
                failed.append(bid)
                partial[bid] = [k for k, g in zip(b["keys"], good) if not g]

        def work(job):
            b, k, s, h, wav = job
            lang = b["lang"]
            (AUDIO_DIR / lang).mkdir(parents=True, exist_ok=True)
            src = tmp / f"pp-{lang}-{k}.wav"
            write_wav(s, src)
            i, tp = normalize_encode(src, clip_path(lang, k))
            return b, k, len(s) / SR, i, tp, h, wav

        with ThreadPoolExecutor(max_workers=8) as ex:
            for b, k, dur, i, tp, h, wav in ex.map(work, out_jobs):
                state.setdefault(b["lang"], {})[k] = {
                    "text": required_lines(b["lang"])[k], "batch": b["id"], "source": wav.name,
                    "voice": b["voice"], "dur": round(dur, 2), "lufs": i, "tp": tp, "heard": h,
                }
        save_state(state)
    for bid in failed:
        b = plan.get(bid)
        if b and len(b["keys"]) > 1 and bid not in retry:
            # Batch could not be split cleanly: regenerate it line by line.
            lines = required_lines(b["lang"])
            todo = partial.get(bid, b["keys"])
            for k in todo:
                sid = f"{b['lang']}-solo-{k}"
                plan[sid] = {"id": sid, "lang": b["lang"], "keys": [k], "voice": b["voice"],
                             "text": spoken(b["lang"], lines[k])}
            print(f"   + planned {len(todo)} solo lines for {bid}")
    PLAN.write_text(json.dumps(list(plan.values()), ensure_ascii=False, indent=1))
    if failed:
        print("FAILED:", " ".join(failed))
    if retry:
        print("RETRY (regenerate batch):", " ".join(sorted(retry)))
    return 1 if failed else 0


AI_AUDIO = Path.home() / "Claude" / "Projects" / "Manuel" / "ai-audio"
TRIED = VOICE_DIR / "tried.json"


def cmd_auto() -> int:
    """Ingest every pending batch whose generated wav (scribbit-<id>[-rN].wav) exists and was not tried yet."""
    plan = json.loads(PLAN.read_text())
    state = load_state()
    tried = set(json.loads(TRIED.read_text())) if TRIED.exists() else set()
    pairs = []
    for b in plan:
        lines = required_lines(b["lang"])
        if all(is_done(state, b["lang"], k, lines[k]) for k in b["keys"]):
            continue
        cands = sorted(AI_AUDIO.glob(f"scribbit-{glob_escape(b['id'])}.wav")) + sorted(
            AI_AUDIO.glob(f"scribbit-{glob_escape(b['id'])}-r*.wav"), key=lambda p: p.stat().st_mtime)
        cands = [c for c in cands if c.name not in tried]
        if cands:
            pairs += [b["id"], str(cands[-1])]
            tried.add(cands[-1].name)
    if not pairs:
        print("nothing to ingest")
        return 0
    rc = cmd_ingest(pairs)
    TRIED.write_text(json.dumps(sorted(tried), indent=0))
    return rc


def glob_escape(s: str) -> str:
    return re.sub(r"([\\[\\]*?])", r"[\\1]", s)


def cmd_pending(lang: str | None = None) -> None:
    plan = json.loads(PLAN.read_text())
    state = load_state()
    for b in plan:
        if lang and b["lang"] != lang:
            continue
        lines = required_lines(b["lang"])
        if all(is_done(state, b["lang"], k, lines[k]) for k in b["keys"]):
            continue
        print(b["id"], "|", b["text"])


def cmd_reverify(langs: list[str]) -> int:
    """Whisper every final clip again and list the ones whose transcript strays from the text."""
    sus = 0
    with tempfile.TemporaryDirectory() as td:
        for lang in langs or LANGS:
            lines = required_lines(lang)
            keys = list(lines)
            for i in range(0, len(keys), 60):
                chunk = keys[i:i + 60]
                wavs = []
                for k in chunk:
                    w = Path(td) / f"r-{lang}-{k}.wav"
                    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(clip_path(lang, k)), "-ac", "1", "-ar", "16000", str(w)], check=True)
                    wavs.append(w)
                for k, h in zip(chunk, whisper_texts(lang, wavs)):
                    h = dedupe(h)
                    sim = similarity(lang, lines[k], h)
                    short = len(norm_text(lang, lines[k]).replace(" ", "")) <= (5 if lang == "ja" else 10)
                    need = 0.3 if short else (0.65 if lang == "ja" else 0.85)
                    if k.startswith("lesson."):
                        need = min(need, 0.7)
                    na, nb = (len("".join(units(lang, x))) for x in (lines[k], h))
                    if sim < need or (not short and abs(nb - na) > 0.25 * na):
                        sus += 1
                        print(f"?? {lang} {k} sim={sim:.2f} text={lines[k]!r} heard={h!r}")
            print(f"{lang}: checked {len(keys)}")
    print(f"{sus} suspicious")
    return 0


def cmd_renorm() -> int:
    """Re-cut and re-normalise clips whose stored loudness or peak is off, from their source take
    (same deterministic split), so no clip goes through AAC twice."""
    state = load_state()
    bad = [(lang, k, e) for lang in LANGS for k, e in state.get(lang, {}).items()
           if abs(e["lufs"] + 16) > 0.8 or e["tp"] > -1.1]
    groups: dict[tuple[str, str, str], list[str]] = {}
    for lang, k, e in bad:
        groups.setdefault((lang, e["batch"], e["source"]), []).append(k)
    print(f"{len(bad)} clips in {len(groups)} takes")
    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td)
        for (lang, bid, source), keys in groups.items():
            lines = required_lines(lang)
            if "-solo-" in bid:
                bkeys = [bid.split("-solo-", 1)[1]]
            else:
                bkeys = next(b["keys"] for b in build_batches(lang, lines) if b["id"] == bid)
            batch = {"id": bid, "lang": lang, "keys": bkeys}
            wav = AI_AUDIO / source
            words = whisper_words(lang, [wav], tmp)[0] if len(bkeys) > 1 else None
            segs, why = split_batch(batch, wav, words)
            if segs is None:
                print(f"!! {bid}: {why}")
                continue
            for k in keys:
                seg = segs[bkeys.index(k)]
                src = tmp / f"rn-{lang}-{k}.wav"
                write_wav(seg, src)
                i, tp = normalize_encode(src, clip_path(lang, k))
                old = state[lang][k]
                if abs(len(seg) / SR - old["dur"]) > 0.05:
                    print(f"?? {lang} {k}: segment length changed {old['dur']} -> {len(seg) / SR:.2f}")
                old.update({"lufs": i, "tp": tp})
                print(f"   {lang} {k}: {i:.1f} LUFS, TP {tp:.1f}")
            save_state(state)
    return 0


def cmd_status() -> None:
    state = load_state()
    for lang in LANGS:
        lines = required_lines(lang)
        done = sum(is_done(state, lang, k, t) for k, t in lines.items())
        print(f"{lang}: {done}/{len(lines)} done")


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a or a[0] == "status":
        cmd_status()
    elif a[0] == "plan":
        cmd_plan("--all" in a)
    elif a[0] == "solo":
        # Plan line-by-line regeneration for whole batches (e.g. repeatedly broken TTS output).
        plan = {b["id"]: b for b in json.loads(PLAN.read_text())}
        for bid in a[1:]:
            b = plan[bid]
            lines = required_lines(b["lang"])
            for k in b["keys"]:
                sid = f"{b['lang']}-solo-{k}"
                plan[sid] = {"id": sid, "lang": b["lang"], "keys": [k], "voice": b["voice"], "text": spoken(b["lang"], lines[k])}
        PLAN.write_text(json.dumps(list(plan.values()), ensure_ascii=False, indent=1))
    elif a[0] == "auto":
        sys.exit(cmd_auto())
    elif a[0] == "renorm":
        sys.exit(cmd_renorm())
    elif a[0] == "reverify":
        sys.exit(cmd_reverify(a[1:]))
    elif a[0] == "pending":
        cmd_pending(a[1] if len(a) > 1 else None)
    elif a[0] == "ingest":
        sys.exit(cmd_ingest(a[1:]))
    else:
        print(__doc__)
