"""App Store product-page header, search-results banner, Google Play feature graphic and icon.
Sizes and safe areas: store/SPECS.md. Run: uv run --with pillow tools/screenshots/listing_art.py
Writes store/listing/<locale>/{header.png,search-results.png} and store/play/{feature-graphic-<lang>.png,icon-512.png}.
The wordmark and tagline are typeset (no text inside generated art)."""
import os

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
NM = os.path.join(ROOT, 'node_modules/@expo-google-fonts')
FONT = {'latin': os.path.join(ROOT, 'assets/fonts/Fredoka_600SemiBold.ttf'), 'ja': f'{NM}/noto-sans-jp/700Bold/NotoSansJP_700Bold.ttf'}
HONEY, SUN, CREAM, COCOA, CORAL, ORANGE = (255, 201, 77), (255, 229, 138), (255, 248, 230), (59, 42, 26), (255, 122, 89), (229, 144, 47)

TAGLINE = {
    'en-US': 'Draw on paper. Watch it come alive.',
    'en-GB': 'Draw on paper. Watch it come alive.',
    'de-DE': 'Auf Papier malen. Und es wird lebendig.',
    'ja-JP': '紙に描いて、絵が動き出す。',
}
WORLDS = ['animals', 'dinosaurs', 'vehicles', 'monsters', 'space', 'ocean']


def img(rel):
    return Image.open(os.path.join(ROOT, rel)).convert('RGBA')


def fit_h(im, h):
    return im.resize((round(im.width * h / im.height), round(h)), Image.LANCZOS)


def shadowed(canvas, im, x, y, blur=0.05):
    # Pad before blurring, so the soft shadow is never clipped into a hard-edged box.
    pad = round(im.height * blur * 3)
    alpha = Image.new('L', (im.width + pad * 2, im.height + pad * 2), 0)
    alpha.paste(im.getchannel('A').point(lambda a: a * 0.25), (pad, pad))
    sh = Image.new('RGBA', alpha.size, (150, 90, 20, 0))
    sh.putalpha(alpha.filter(ImageFilter.GaussianBlur(im.height * blur)))
    layer = Image.new('RGBA', canvas.size)
    layer.paste(sh, (round(x) - pad, round(y + im.height * 0.04) - pad))
    canvas.alpha_composite(layer)
    canvas.alpha_composite(im, (round(x), round(y)))


def ground(W, H):
    """Honey to sun gradient with a soft sunburst and dot paper (the app's own look)."""
    g = Image.new('RGB', (1, H))
    for y in range(H):
        t = y / H
        g.putpixel((0, y), tuple(round(SUN[i] + (HONEY[i] - SUN[i]) * t) for i in range(3)))
    c = g.resize((W, H)).convert('RGBA')
    rays = Image.new('RGBA', (W, H))
    d = ImageDraw.Draw(rays)
    import math
    cx, cy, R = W / 2, H * 0.55, max(W, H)
    for i in range(24):
        a0 = i * 2 * math.pi / 24
        a1 = a0 + math.pi / 24
        d.polygon([(cx, cy), (cx + R * math.cos(a0), cy + R * math.sin(a0)), (cx + R * math.cos(a1), cy + R * math.sin(a1))], fill=(255, 255, 255, 34))
    c.alpha_composite(rays)
    dots = Image.new('RGBA', (W, H))
    d = ImageDraw.Draw(dots)
    gap = round(min(W, H) * 0.045)
    r = max(2, round(gap * 0.07))
    for y in range(gap // 2, H, gap):
        for x in range(gap // 2, W, gap):
            d.ellipse((x - r, y - r, x + r, y + r), fill=(255, 255, 255, 70))
    c.alpha_composite(dots)
    return c


def text(canvas, s, font_path, size, cx, top, fill=(255, 255, 255), shadow=ORANGE, max_w=None):
    d = ImageDraw.Draw(canvas)
    while True:
        f = ImageFont.truetype(font_path, size)
        w = d.textlength(s, font=f)
        if max_w is None or w <= max_w or size < 20:
            break
        size -= 4
    if shadow:
        d.text((cx - w / 2, top + size * 0.07), s, font=f, fill=shadow)
    d.text((cx - w / 2, top), s, font=f, fill=fill)
    return size


def emblem():
    im = img('design/v2/assets/gen/splash-emblem-b.png')
    # Drop near-transparent keying haze so no faint square shows on the honey ground.
    a = im.getchannel('A').point(lambda v: 0 if v < 16 else v)
    im.putalpha(a)
    return im.crop(a.getbbox())


def worlds_row(canvas, xs, y, h):
    for i, wname in enumerate(WORLDS):
        if i < len(xs):
            im = fit_h(img(f'assets/content/art/themes/{wname}.png'), h)
            shadowed(canvas, im, xs[i] - im.width / 2, y)


def header(loc):
    # 21:9, 3840 x 1646; safe area 1646 x 661 at (1097, 493).
    W, H = 3840, 1646
    c = ground(W, H)
    sx, sy, sw, sh = 1097, 493, 1646, 661
    # Decoration outside the safe area: worlds on the left and right.
    worlds_row(c, [330, 760, 3080, 3510], 620, 420)
    worlds_row(c, [], 0, 0)
    for i, (x, w) in enumerate([(420, 'space'), (3420, 'ocean')]):
        im = fit_h(img(f'assets/content/art/themes/{w}.png'), 300)
        shadowed(c, im, x - im.width / 2, 1150)
    # Inside the safe area: emblem left, wordmark and tagline right.
    em = fit_h(emblem(), sh * 1.02)
    shadowed(c, em, sx + 10, sy - 8)
    lang = 'ja' if loc.startswith('ja') else 'latin'
    tx = sx + em.width + 40 + (sw - em.width - 40) / 2
    text(c, 'Scribbit', FONT['latin'], 230, tx, sy + 120, max_w=sw - em.width - 80)
    text(c, TAGLINE[loc], FONT[lang], 74, tx, sy + 400, fill=COCOA, shadow=None, max_w=sw - em.width - 60)
    return c.convert('RGB')


def search_results(loc):
    # 3:2, 3840 x 2560; safe area 2168 x 1030 at (836, 765).
    W, H = 3840, 2560
    c = ground(W, H)
    sx, sy, sw, sh = 836, 765, 2168, 1030
    worlds_row(c, [380, 3460], 900, 520)
    worlds_row(c, [], 0, 0)
    for x, y, w in [(420, 1700, 'dinosaurs'), (3420, 1700, 'vehicles'), (1200, 2150, 'monsters'), (2640, 2150, 'space')]:
        im = fit_h(img(f'assets/content/art/themes/{w}.png'), 380)
        shadowed(c, im, x - im.width / 2, y - im.height / 2)
    em = fit_h(emblem(), sh * 0.98)
    shadowed(c, em, sx + 30, sy + 4)
    lang = 'ja' if loc.startswith('ja') else 'latin'
    tx = sx + em.width + 60 + (sw - em.width - 60) / 2
    text(c, 'Scribbit', FONT['latin'], 300, tx, sy + 200, max_w=sw - em.width - 100)
    text(c, TAGLINE[loc], FONT[lang], 96, tx, sy + 590, fill=COCOA, shadow=None, max_w=sw - em.width - 80)
    return c.convert('RGB')


def feature_graphic(lang):
    W, H = 1024, 500
    c = ground(W, H)
    em = fit_h(emblem(), 430)
    shadowed(c, em, 40, 36)
    loc = {'en': 'en-US', 'de': 'de-DE', 'ja': 'ja-JP'}[lang]
    tx = 40 + em.width + (W - 40 - em.width) / 2
    text(c, 'Scribbit', FONT['latin'], 110, tx, 120, max_w=W - em.width - 100)
    text(c, TAGLINE[loc], FONT['ja' if lang == 'ja' else 'latin'], 34, tx, 270, fill=COCOA, shadow=None, max_w=W - em.width - 90)
    return c.convert('RGB')


def main():
    for loc in TAGLINE:
        d = os.path.join(ROOT, 'store/listing', loc)
        os.makedirs(d, exist_ok=True)
        header(loc).save(os.path.join(d, 'header.png'), optimize=True)
        search_results(loc).save(os.path.join(d, 'search-results.png'), optimize=True)
    for loc in ('en-AU', 'en-CA'):
        d = os.path.join(ROOT, 'store/listing', loc)
        os.makedirs(d, exist_ok=True)
        for f in ('header.png', 'search-results.png'):
            Image.open(os.path.join(ROOT, 'store/listing/en-GB', f)).save(os.path.join(d, f), optimize=True)
    p = os.path.join(ROOT, 'store/play')
    os.makedirs(p, exist_ok=True)
    for lang in ('en', 'de', 'ja'):
        feature_graphic(lang).save(os.path.join(p, f'feature-graphic-{lang}.png'), optimize=True)
    Image.open(os.path.join(ROOT, 'assets/icon.png')).convert('RGBA').resize((512, 512), Image.LANCZOS).save(os.path.join(p, 'icon-512.png'), optimize=True)
    print('listing art written')


main()
