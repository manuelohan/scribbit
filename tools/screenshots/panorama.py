"""Panorama store screenshots: one continuous artwork runs across all seven screenshots (honey
gradient, dot paper, the coral dotted guide winding through the gaps, 3D clay friends sitting on
the seams), with a large caption on each and a real app capture in a device frame.

Run: uv run --with pillow tools/screenshots/panorama.py
Reads store/screenshots/raw/<dev>/<lang>/<n>-<name>.png (tools/screenshots.sh) and writes
store/screenshots/<locale>/<target>/NN-<name>.png. Sizes: store/SPECS.md.
"""
import math
import os

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
RAW = os.path.join(ROOT, 'store/screenshots/raw')
OUT = os.path.join(ROOT, 'store/screenshots')
NM = os.path.join(ROOT, 'node_modules/@expo-google-fonts')
FONT = {'latin': os.path.join(ROOT, 'assets/fonts/Fredoka_600SemiBold.ttf'), 'ja': f'{NM}/noto-sans-jp/700Bold/NotoSansJP_700Bold.ttf'}

# target -> (size, raw device folder)
TARGETS = {
    'iphone69': ((1320, 2868), 'iphone69'),
    'ipad13': ((2064, 2752), 'ipad13'),
    'play-phone': ((1080, 1920), 'iphone69'),
}
LOCALES = {'en': 'en-US', 'de': 'de-DE', 'ja': 'ja-JP'}

HONEY = (255, 201, 77)
SUN = (255, 229, 138)
CREAM = (255, 248, 230)
COCOA = (59, 42, 26)
CORAL = (255, 122, 89)
DOT = (233, 220, 192)

# Order: the three differentiators first (Apple 4.3: visible in screenshots 1 to 3).
SHOTS = [
    # Short captions, the key words (between asterisks) in coral; no prices or "free" anywhere
    # (Apple 2.3.7; roqoo was rejected for it). The old ones were unreadable at search-result size.
    ('01-lesson', '2-lesson', {'en': 'Watch it *draw itself*', 'de': 'Jeder Schritt *malt sich vor*', 'ja': '線が *1本ずつ* 描かれるよ'}),
    ('02-paper', '3-paper', {'en': 'Draw on *real paper*', 'de': 'Auf *echtem Papier* malen', 'ja': '*ほんものの紙* に描こう'}),
    ('03-alive', '4-alive', {'en': 'Your drawing *comes alive!*', 'de': 'Dein Bild *wird lebendig!*', 'ja': '絵が *動き出す！*'}),
    ('04-colour-dance', '5-dance', {'en': 'Color it, *make it dance*', 'de': 'Ausmalen und *tanzen lassen*', 'ja': '色をぬって *おどらせよう*'}),
    ('05-rewards', '6-complete', {'en': 'Stars and stickers, *no pressure*', 'de': 'Sterne und Sticker, *ohne Druck*', 'ja': 'ほしと シール、*せかさない*'}),
    ('06-worlds', '1-home', {'en': '*60 drawings*, 6 worlds', 'de': '*60 Bilder*, 6 Welten', 'ja': '*60の絵*、6つの せかい'}),
    ('07-grownups', '7-grownups', {'en': '*No ads.* No accounts.', 'de': '*Keine Werbung.* Kein Konto.', 'ja': '*広告なし*。アカウント不要。'}),
]

ART = {
    'wave': 'assets/content/art/mascot/wave.png', 'cheer': 'assets/content/art/mascot/cheer.png',
    'point': 'assets/content/art/mascot/point.png', 'pencil': 'assets/content/art/mascot/pencil.png',
    'star': 'assets/ui/rw-star.png', 'crayons': 'assets/ui/rw-crayons.png', 'rainbow': 'assets/ui/rw-rainbow.png',
    'gift': 'assets/ui/rw-gift.png', 'crayon': 'assets/ui/tool-crayon.png', 'pencilTool': 'assets/ui/tool-pencil.png',
}
_cache = {}


def art(name):
    if name not in _cache:
        _cache[name] = Image.open(os.path.join(ROOT, ART[name])).convert('RGBA')
    return _cache[name]


def place(canvas, name, cx, cy, h, rot=0):
    im = art(name)
    w = round(im.width * h / im.height)
    im = im.resize((w, round(h)), Image.LANCZOS)
    if rot:
        im = im.rotate(rot, resample=Image.BICUBIC, expand=True)
    # Pad before blurring, so the soft shadow is never clipped into a hard-edged box.
    pad = round(h * 0.12)
    alpha = Image.new('L', (im.width + pad * 2, im.height + pad * 2), 0)
    alpha.paste(im.getchannel('A').point(lambda a: a * 0.22), (pad, pad))
    shadow = Image.new('RGBA', alpha.size, (150, 90, 20, 0))
    shadow.putalpha(alpha.filter(ImageFilter.GaussianBlur(h * 0.04)))
    layer = Image.new('RGBA', canvas.size)
    layer.paste(shadow, (round(cx - im.width / 2) - pad, round(cy - im.height / 2 + h * 0.05) - pad))
    canvas.alpha_composite(layer)
    canvas.alpha_composite(im, (round(cx - im.width / 2), round(cy - im.height / 2)))


def background(W, H, n):
    """The whole panorama strip: gradient, dot paper and the winding coral guide."""
    total = W * n
    strip = Image.new('RGBA', (total, H))
    grad = Image.new('RGB', (1, H))
    for y in range(H):
        t = y / H
        c = [round(SUN[i] + (CREAM[i] - SUN[i]) * min(1, t * 1.4)) for i in range(3)]
        grad.putpixel((0, y), tuple(c))
    strip.paste(grad.resize((total, H)), (0, 0))
    d = ImageDraw.Draw(strip)
    gap = round(W * 0.034)
    r = max(2, round(W * 0.0022))
    for y in range(gap // 2, H, gap):
        for x in range(gap // 2, total, gap):
            d.ellipse((x - r, y - r, x + r, y + r), fill=DOT + (150,))
    # The coral dotted guide: low under the devices, rising through each seam.
    pts = []
    for x in range(0, total, 2):
        seam = (x / W) % 1
        lift = math.cos((seam - 0.0) * 2 * math.pi) * 0.5 + 0.5  # 1 at the seams, 0 mid-panel
        y = H * (0.93 - 0.42 * lift ** 3) + math.sin(x / W * 2.3) * H * 0.012
        pts.append((x, y))
    dot_r = max(4, round(W * 0.0085))
    step = dot_r * 4.2
    acc = 0.0
    last = pts[0]
    for p in pts[1:]:
        acc += math.hypot(p[0] - last[0], p[1] - last[1])
        if acc >= step:
            acc = 0
            d.ellipse((p[0] - dot_r, p[1] - dot_r, p[0] + dot_r, p[1] + dot_r), fill=CORAL + (235,))
        last = p
    return strip


def decorate(strip, W, H):
    """3D friends on the seams (so the set reads as one artwork), drawn before the devices."""
    u = W / 1320
    items = [
        ('star', 1.0, 0.24, 120, -12), ('wave', 1.0, 0.62, 330, 0), ('crayons', 2.0, 0.40, 150, 18),
        ('star', 2.0, 0.80, 100, 14), ('cheer', 3.0, 0.62, 320, 6), ('rainbow', 4.0, 0.25, 110, 0),
        ('crayon', 4.0, 0.70, 170, -30), ('point', 5.0, 0.62, 320, 0), ('star', 5.0, 0.25, 110, -8),
        ('pencil', 6.0, 0.62, 330, 0), ('gift', 6.0, 0.25, 110, 8),
    ]
    for name, sx, sy, h, rot in items:
        place(strip, name, sx * W, sy * H, h * u, rot)


def wrap(draw, text, font, max_w):
    if draw.textlength(text, font=font) <= max_w:
        return [text]
    punct = [i + 1 for i, ch in enumerate(text) if ch in ',.。、！!' and i + 1 < len(text)]
    spaces = [i for i, ch in enumerate(text) if ch == ' ']

    def best_of(cuts, must_fit):
        best = None
        for i in sorted(set(cuts)):
            a, b = text[:i].strip(), text[i:].strip()
            if not a or not b:
                continue
            m = max(draw.textlength(a, font=font), draw.textlength(b, font=font))
            if (not must_fit or m <= max_w) and (best is None or m < best[0]):
                best = (m, [a, b])
        return best

    # Break after a comma or full stop when both halves fit, else at the most balanced point.
    best = best_of(punct, True) or best_of(spaces + punct, True) or best_of(spaces + punct, False)
    return best[1] if best else [text]


# Coral for the key words (darker than the UI coral, for contrast on honey).
CORAL_TXT = (224, 86, 52)


def caption(canvas, text, lang, top, height):
    """Big caption, at most two lines, with the words between asterisks in coral."""
    d = ImageDraw.Draw(canvas)
    W = canvas.width
    size = round(W * (0.105 if W < 1500 else 0.078))
    path = FONT['ja' if lang == 'ja' else 'latin']
    plain = text.replace('*', '')
    while True:
        font = ImageFont.truetype(path, size)
        lines = wrap(d, plain, font, W * 0.9)
        lh = round(size * 1.12)
        if (len(lines) <= 2 and lh * len(lines) <= height) or size < 40:
            break
        size -= 4
    hl, pos, on = set(), 0, False
    for ch in text:
        if ch == '*':
            on = not on
            continue
        if on:
            hl.add(pos)
        pos += 1
    y = top + (height - lh * len(lines)) // 2
    idx = 0
    for line in lines:
        start = plain.index(line, idx)
        idx = start + len(line)
        x = (W - d.textlength(line, font=font)) / 2
        for k, ch in enumerate(line):
            d.text((x, y), ch, font=font, fill=CORAL_TXT if (start + k) in hl else COCOA)
            x += d.textlength(ch, font=font)
        y += lh


def rounded(im, r):
    m = Image.new('L', im.size, 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, im.width - 1, im.height - 1], r, fill=255)
    out = Image.new('RGBA', im.size)
    out.paste(im, (0, 0), m)
    return out


def device(canvas, shot, top, bottom, max_w):
    avail = bottom - top
    s = max_w / shot.width
    sw, sh = round(shot.width * s), round(shot.height * s)
    r = round(sw * 0.07)
    bezel = max(10, round(sw * 0.024))
    frame = Image.new('RGBA', (sw + bezel * 2, sh + bezel * 2))
    ImageDraw.Draw(frame).rounded_rectangle([0, 0, frame.width - 1, frame.height - 1], r + bezel, fill=COCOA + (255,))
    frame.alpha_composite(rounded(shot.resize((sw, sh), Image.LANCZOS).convert('RGBA'), r), (bezel, bezel))
    x = (canvas.width - frame.width) // 2
    y = top
    sh_layer = Image.new('RGBA', canvas.size)
    ImageDraw.Draw(sh_layer).rounded_rectangle([x, y + round(sh * 0.012), x + frame.width, y + frame.height + round(sh * 0.012)], r + bezel, fill=(176, 116, 18, 90))
    canvas.alpha_composite(sh_layer.filter(ImageFilter.GaussianBlur(round(canvas.width * 0.02))))
    canvas.alpha_composite(frame, (x, y))


# The tablet's screen in screenshot-paper-v2.png: corners fitted to its four edges (tl, tr, br, bl).
TABLET_QUAD = [(104.9, 230.0), (542.1, 173.0), (585.9, 512.5), (158.4, 592.2)]


def _perspective_coeffs(dst, src):
    """PIL PERSPECTIVE coefficients mapping output (dst) points back to input (src) points."""
    import numpy as np
    rows, rhs = [], []
    for (x, y), (u, v) in zip(dst, src):
        rows.append([x, y, 1, 0, 0, 0, -u * x, -u * y]); rhs.append(u)
        rows.append([0, 0, 0, x, y, 1, -v * x, -v * y]); rhs.append(v)
    return np.linalg.solve(np.array(rows, float), np.array(rhs, float)).tolist()


def paper_scene(canvas, lesson_shot, top, bottom):
    """3D clay scene of a child drawing on paper, the real lesson screen warped onto the tablet so it
    follows the tablet's tilt and rounded corners (it used to be pasted as a flat rectangle)."""
    import numpy as np
    sc = Image.open(os.path.join(ROOT, 'assets/brand/screenshot-paper-v2.png')).convert('RGB')
    a = np.asarray(sc).astype(int)
    # The screen's own white pixels are the mask, so the rounded corners and bezel stay intact.
    white = (a[..., 0] > 236) & (a[..., 1] > 236) & (a[..., 2] > 236)
    poly = Image.new('L', sc.size, 0)
    ImageDraw.Draw(poly).polygon(TABLET_QUAD, fill=255)
    poly = poly.filter(ImageFilter.MaxFilter(9))
    mask = Image.fromarray((white & (np.asarray(poly) > 0)).astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    # A landscape crop of the lesson (the canvas card and its guide) at the screen's aspect ratio.
    (x0, y0), (x1, y1), (x2, y2), (x3, y3) = TABLET_QUAD
    qw = (math.hypot(x1 - x0, y1 - y0) + math.hypot(x2 - x3, y2 - y3)) / 2
    qh = (math.hypot(x3 - x0, y3 - y0) + math.hypot(x2 - x1, y2 - y1)) / 2
    lw, lh = lesson_shot.size
    crop_h = round(lw * qh / qw)
    ty = round(lh * 0.09)
    screen = lesson_shot.crop((0, ty, lw, min(lh, ty + crop_h)))
    sw0, sh0 = screen.size
    coeffs = _perspective_coeffs(TABLET_QUAD, [(0, 0), (sw0, 0), (sw0, sh0), (0, sh0)])
    warped = screen.transform(sc.size, Image.PERSPECTIVE, coeffs, Image.BICUBIC)
    sc.paste(warped, (0, 0), mask)
    W = canvas.width
    avail = bottom - top
    s = W * 0.98 / sc.width
    sw, shh = round(sc.width * s), round(sc.height * s)
    card = rounded(sc.resize((sw, shh), Image.LANCZOS).convert('RGBA'), round(sw * 0.06))
    x = (W - sw) // 2
    y = top + round(W * 0.04)
    sh_layer = Image.new('RGBA', canvas.size)
    ImageDraw.Draw(sh_layer).rounded_rectangle([x, y + 20, x + sw, y + shh + 20], round(sw * 0.06), fill=(176, 116, 18, 90))
    canvas.alpha_composite(sh_layer.filter(ImageFilter.GaussianBlur(round(W * 0.02))))
    canvas.alpha_composite(card, (x, y))


def main():
    count = 0
    for target, ((W, H), rawdev) in TARGETS.items():
        for lang, loc in LOCALES.items():
            src = os.path.join(RAW, rawdev, lang)
            missing = [raw for _, raw, _ in SHOTS if not os.path.exists(os.path.join(src, f'{raw}.png'))]
            if missing:
                print('skipped', target, lang, 'missing', missing)
                continue
            strip = background(W, H, len(SHOTS))
            dest = os.path.join(OUT, loc, target)
            os.makedirs(dest, exist_ok=True)
            dev_top, dev_bottom = round(H * 0.215), round(H * 0.97)
            max_w = W * (0.90 if target != 'ipad13' else 0.84)
            # Devices first, then the 3D friends on top of the seams, then the captions.
            for i, (name, raw, caps) in enumerate(SHOTS):
                panel = strip.crop((i * W, 0, (i + 1) * W, H))
                shot = Image.open(os.path.join(src, f'{raw}.png')).convert('RGB')
                if name == '02-paper':
                    # The scene's tablet is an iPad: show the iPad capture, which has the whole drawing card.
                    ipad = os.path.join(RAW, 'ipad13', lang, f'{raw}.png')
                    paper_scene(panel, Image.open(ipad if os.path.exists(ipad) else os.path.join(src, f'{raw}.png')).convert('RGB'), dev_top, dev_bottom)
                else:
                    device(panel, shot, dev_top, dev_bottom, max_w)
                strip.paste(panel, (i * W, 0))
            decorate(strip, W, H)
            for i, (name, raw, caps) in enumerate(SHOTS):
                panel = strip.crop((i * W, 0, (i + 1) * W, H))
                caption(panel, caps[lang], lang, round(H * 0.03), round(H * 0.16))
                panel.convert('RGB').save(os.path.join(dest, f'{name}.png'), optimize=True)
                count += 1
            strip_preview = Image.new('RGB', (W * len(SHOTS) // 4, H // 4))
            for i in range(len(SHOTS)):
                p = Image.open(os.path.join(dest, f'{SHOTS[i][0]}.png')).resize((W // 4, H // 4))
                strip_preview.paste(p, (i * W // 4, 0))
            os.makedirs(os.path.join(ROOT, 'QA/launch'), exist_ok=True)
            strip_preview.save(os.path.join(ROOT, f'QA/launch/panorama-{target}-{lang}.png'))
    print(count, 'panorama screenshots')


main()
