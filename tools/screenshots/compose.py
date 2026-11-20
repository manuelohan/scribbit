"""Composes App Store screenshots from raw simulator captures (store/screenshots/raw) into
store/screenshots/<locale>/<device>/NN-name.png with a localised caption.
Run: uv run --with pillow --with numpy tools/screenshots/compose.py"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
RAW = os.path.join(ROOT, 'store/screenshots/raw')
OUT = os.path.join(ROOT, 'store/screenshots')
NM = os.path.join(ROOT, 'node_modules/@expo-google-fonts')
FONTS = {'latin': os.path.join(ROOT, 'assets/fonts/Fredoka_600SemiBold.ttf'), 'ja': f'{NM}/noto-sans-jp/700Bold/NotoSansJP_700Bold.ttf'}
SIZES = {'ipad13': (2064, 2752), 'iphone69': (1320, 2868)}
LOCALES = {'en': 'en-US', 'de': 'de-DE', 'ja': 'ja-JP'}
INK = (59, 42, 26)  # v2 cocoa
CREAM = (255, 248, 230)  # v2 cream

# Order fixed by the spec: lesson, paper, alive, colour + dance, home, grown-ups.
SHOTS = [
    ('01-lesson', '2-lesson', {'en': 'Watch each step draw itself', 'de': 'Jeder Schritt malt sich vor', 'ja': '線が 1本ずつ 描かれていくよ'}),
    ('02-paper', '3-paper', {'en': 'Then draw it on real paper', 'de': 'Dann auf echtem Papier malen', 'ja': 'ほんものの 紙に 描こう'}),
    ('03-alive', '4-alive', {'en': 'Snap it, and your drawing comes alive!', 'de': 'Foto machen, und dein Bild lebt!', 'ja': '写真をとると 絵が 動き出す！'}),
    ('04-colour-dance', '5-dance', {'en': 'Color it and make it dance', 'de': 'Ausmalen und tanzen lassen', 'ja': '色をぬって おどらせよう'}),
    ('05-home', '1-home', {'en': '60 drawings in 6 themes, 12 free', 'de': '60 Bilder in 6 Themen, 12 gratis', 'ja': '6つのテーマに 60の絵。12回は 無料'}),
    ('06-grownups', '6-grownups', {'en': 'One-time purchases. No ads. No accounts.', 'de': 'Einmalkauf. Keine Werbung. Kein Konto.', 'ja': '買い切り。広告なし。アカウント不要。'}),
]

def rounded(im, r):
    m = Image.new('L', im.size, 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, im.width - 1, im.height - 1], r, fill=255)
    out = Image.new('RGBA', im.size)
    out.paste(im, (0, 0), m)
    return out

def background(size, idx):
    bgs = [os.path.join(ROOT, f'assets/brand/screenshot-bg-{i}.png') for i in (1, 2, 3)]
    bg = Image.open(bgs[idx % 3]).convert('RGB')
    w, h = size
    s = max(w / bg.width, h / bg.height)
    bg = bg.resize((int(bg.width * s) + 1, int(bg.height * s) + 1), Image.LANCZOS)
    x, y = (bg.width - w) // 2, (bg.height - h) // 2
    return bg.crop((x, y, x + w, y + h))

def wrap(draw, text, font, max_w):
    words = text.split(' ')
    if draw.textlength(text, font=font) <= max_w:
        return [text]
    # Break points: spaces, and after Japanese full stops and commas.
    cuts = [i for i, ch in enumerate(text) if ch == ' '] + [i + 1 for i, ch in enumerate(text) if ch in '。、！' and i + 1 < len(text)]
    # Two balanced lines: the split that keeps the longer line shortest.
    best = None
    for i in sorted(set(cuts)):
        a, b = text[:i].strip(), text[i:].strip()
        m = max(draw.textlength(a, font=font), draw.textlength(b, font=font))
        if m <= max_w and (best is None or m < best[0]):
            best = (m, [a, b])
    if best:
        return best[1]
    lines, cur = [], ''
    for word in words:
        t = (cur + ' ' + word).strip()
        if draw.textlength(t, font=font) <= max_w:
            cur = t
        else:
            if cur:
                lines.append(cur)
            cur = word
    if cur:
        lines.append(cur)
    return lines

def caption(canvas, text, lang, top, height):
    d = ImageDraw.Draw(canvas)
    w = canvas.width
    size = int(w * (0.064 if w > 1500 else 0.08))
    path = FONTS['ja' if lang == 'ja' else 'latin']
    while True:
        font = ImageFont.truetype(path, size)
        lines = wrap(d, text, font, w * 0.86)
        lh = int(size * 1.18)
        if len(lines) <= 2 and lh * len(lines) <= height or size < 40:
            break
        size -= 4
    y = top + (height - lh * len(lines)) // 2
    for line in lines:
        tw = d.textlength(line, font=font)
        d.text(((w - tw) / 2, y), line, font=font, fill=INK)
        y += lh

def device(canvas, shot, top, bottom):
    w = canvas.width
    avail_h = bottom - top
    s = min(w * 0.84 / shot.width, avail_h / shot.height)
    sw, sh = int(shot.width * s), int(shot.height * s)
    r = int(sw * 0.055)
    bezel = max(10, int(sw * 0.022))
    frame = Image.new('RGBA', (sw + bezel * 2, sh + bezel * 2), (0, 0, 0, 0))
    ImageDraw.Draw(frame).rounded_rectangle([0, 0, frame.width - 1, frame.height - 1], r + bezel, fill=INK + (255,))
    frame.alpha_composite(rounded(shot.resize((sw, sh), Image.LANCZOS).convert('RGBA'), r), (bezel, bezel))
    x = (w - frame.width) // 2
    y = top + (avail_h - frame.height) // 2
    shadow = Image.new('RGBA', canvas.size, (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle([x + 10, y + 30, x + frame.width + 10, y + frame.height + 30], r + bezel, fill=(90, 62, 34, 70))
    canvas.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(40)))
    canvas.alpha_composite(frame, (x, y))

def white_screen(im):
    """Finds the blank tablet screen in the paper illustration (largest near-white blob, upper half)."""
    a = np.asarray(im.convert('RGB')).astype(np.int16)
    # Neutral white only (the warm cream wall is excluded by the blue channel).
    mask = (a[..., 0] > 246) & (a[..., 1] > 246) & (a[..., 2] > 244)
    h = a.shape[0]
    lo, hi = int(h * 0.3), int(h * 0.75)
    rows = np.where(mask[lo:hi].sum(1) > a.shape[1] * 0.12)[0] + lo
    band = mask[rows.min(): rows.max()]
    cols = np.where(band.sum(0) > (rows.max() - rows.min()) * 0.6)[0]
    return cols.min() + 3, rows.min() + 3, cols.max() - 3, rows.max() - 3

def paper_scene(size, raw_shot, lang, text):
    w, h = size
    art = Image.open(os.path.join(ROOT, 'assets/brand/screenshot-paper.png')).convert('RGB')
    x0, y0, x1, y1 = white_screen(art)
    # Landscape crop of the app's paper-mode step goes into the tablet's screen.
    sw, sh = raw_shot.size
    crop_h = int(sw * (y1 - y0) / (x1 - x0))
    top = int(sh * 0.02)
    screen = raw_shot.crop((0, top, sw, min(sh, top + crop_h))).resize((x1 - x0 + 1, y1 - y0 + 1), Image.LANCZOS)
    art.paste(screen, (x0, y0))
    if w / h < 0.6:
        # Phones: the whole scene at full width, sitting on the bottom edge under a cream caption area.
        s = w * 1.2 / art.width
        art = art.resize((int(art.width * s), int(art.height * s)), Image.LANCZOS)
        cx = (art.width - w) // 2
        art = art.crop((cx, 0, cx + w, art.height))
        canvas = Image.new('RGBA', (w, h), CREAM + (255,))
        top_band = art.crop((0, 0, w, 1)).resize((w, h - art.height))
        canvas.paste(top_band, (0, 0))
        canvas.paste(art, (0, h - art.height))
    else:
        s = max(w / art.width, h / art.height)
        art = art.resize((int(art.width * s) + 1, int(art.height * s) + 1), Image.LANCZOS)
        cx = (art.width - w) // 2
        canvas = art.crop((cx, art.height - h, cx + w, art.height)).convert('RGBA')
    band = Image.new('RGBA', (w, int(h * 0.2)), CREAM + (225,))
    canvas.alpha_composite(band, (0, 0))
    caption(canvas, text, lang, int(h * 0.035), int(h * 0.13))
    return canvas

def main():
    count = 0
    for dev, size in SIZES.items():
        for lang, loc in LOCALES.items():
            src = os.path.join(RAW, dev, lang)
            if not all(os.path.exists(os.path.join(src, f'{raw}.png')) for _, raw, _ in SHOTS):
                print('incomplete raw set, skipped:', dev, lang)
                continue
            dest = os.path.join(OUT, loc, dev)
            os.makedirs(dest, exist_ok=True)
            for i, (name, raw, captions) in enumerate(SHOTS):
                shot = Image.open(os.path.join(src, f'{raw}.png')).convert('RGB')
                if name == '02-paper':
                    canvas = paper_scene(size, shot, lang, captions[lang])
                else:
                    canvas = background(size, i).convert('RGBA')
                    h = size[1]
                    caption(canvas, captions[lang], lang, int(h * 0.035), int(h * 0.12))
                    device(canvas, shot, int(h * 0.17), int(h * 0.975))
                canvas.convert('RGB').save(os.path.join(dest, f'{name}.png'), optimize=True)
                count += 1
    print(count, 'screenshots composed')

main()
