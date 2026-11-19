"""Composes synthetic phone photos of pencil drawings on paper (with perspective, table,
shadows, blur and noise) plus negative cases. Writes fixtures/*.jpg and fixtures/expected.json.
Run: uv run --with pillow --with numpy modules/paper-lift/tests/make_fixtures.py"""
import json, math, os, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
FIX = os.path.join(HERE, 'fixtures')
DRAW = os.path.join(FIX, 'drawings')
W, H = 1600, 1200
rng = random.Random(7)

def paper_texture(pw, ph, tone=246):
    a = np.full((ph, pw), tone, np.float32)
    a += np.random.default_rng(rng.randint(0, 9999)).normal(0, 2.2, (ph, pw))
    img = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).convert('RGB')
    warm = Image.new('RGB', (pw, ph), (255, 250, 238))
    return Image.blend(img, warm, 0.25)

def table(kind):
    base = {'wood': (176, 132, 92), 'grey': (120, 122, 126), 'blue': (88, 120, 150), 'dark': (60, 52, 46)}[kind]
    a = np.zeros((H, W, 3), np.float32) + base
    if kind == 'wood':
        ys = np.arange(H)[:, None]
        a += (np.sin(ys / 9.0 + np.sin(np.arange(W)[None, :] / 140.0) * 3) * 10)[..., None]
    a += np.random.default_rng(rng.randint(0, 9999)).normal(0, 4, (H, W, 1))
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))

def coeffs(src, dst):
    m = []
    for (x, y), (u, v) in zip(dst, src):
        m.append([x, y, 1, 0, 0, 0, -u * x, -u * y]); m.append([0, 0, 0, x, y, 1, -v * x, -v * y])
    A = np.array(m, np.float64); B = np.array(src, np.float64).reshape(8)
    return np.linalg.solve(A, B).tolist()

def photo(drawing, kind='wood', skew=0.08, blur=0.8, shadow=True, dark=1.0, scale=0.62, tone=246):
    pw, ph = 900, 1272  # A4 portrait
    paper = paper_texture(pw, ph, tone)
    box = None
    if drawing is not None:
        d = Image.open(os.path.join(DRAW, drawing)).convert('RGBA')
        s = int(pw * scale)
        d = d.resize((s, s), Image.LANCZOS)
        ox, oy = (pw - s) // 2 + rng.randint(-30, 30), (ph - s) // 2 + rng.randint(-60, 60)
        paper.paste(d, (ox, oy), d)
        bb = d.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
        box = [(ox + bb[0]) / pw, (oy + bb[1]) / ph, (bb[2] - bb[0]) / pw, (bb[3] - bb[1]) / ph]
    # Place the paper in the photo with a random perspective.
    cx, cy = W / 2 + rng.randint(-80, 80), H / 2 + rng.randint(-40, 40)
    hw, hh = 400, 520
    j = lambda: rng.uniform(-skew, skew) * 400
    dst = [(cx - hw + j(), cy - hh + j()), (cx + hw + j(), cy - hh + j()), (cx + hw + j(), cy + hh + j()), (cx - hw + j(), cy + hh + j())]
    src = [(0, 0), (pw, 0), (pw, ph), (0, ph)]
    warped = paper.transform((W, H), Image.PERSPECTIVE, coeffs(src, dst), Image.BICUBIC)
    mask = Image.new('L', (W, H), 0); ImageDraw.Draw(mask).polygon(dst, fill=255)
    bg = table(kind)
    if shadow:
        sh = Image.new('L', (W, H), 0); ImageDraw.Draw(sh).polygon([(x + 14, y + 18) for x, y in dst], fill=120)
        bg = Image.composite(Image.new('RGB', (W, H), (30, 24, 20)), bg, sh.filter(ImageFilter.GaussianBlur(18)))
    out = Image.composite(warped, bg, mask)
    if shadow:
        # A soft hand/phone shadow falling across one corner.
        g = np.linspace(0, 1, W)[None, :] * np.linspace(0, 1, H)[:, None]
        shade = (1 - 0.22 * np.clip(g * 1.6 - 0.6, 0, 1))[..., None]
        out = Image.fromarray(np.clip(np.asarray(out, np.float32) * shade, 0, 255).astype(np.uint8))
    if dark != 1.0:
        out = Image.fromarray(np.clip(np.asarray(out, np.float32) * dark, 0, 255).astype(np.uint8))
    out = out.filter(ImageFilter.GaussianBlur(blur))
    a = np.asarray(out, np.float32) + np.random.default_rng(rng.randint(0, 9999)).normal(0, 3, (H, W, 3))
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)), box

def main():
    drawings = sorted(f for f in os.listdir(DRAW) if f.endswith('.png'))
    kinds = ['wood', 'grey', 'blue', 'wood', 'grey']
    expected = []
    for i, d in enumerate(drawings):
        img, box = photo(d, kind=kinds[i % len(kinds)], skew=rng.uniform(0.03, 0.11), blur=rng.uniform(0.4, 1.3),
                         scale=rng.uniform(0.5, 0.75), shadow=i % 3 != 2)
        name = f'pos-{i + 1:02d}-{d[:-4]}.jpg'
        img.save(os.path.join(FIX, name), quality=88)
        expected.append({'file': name, 'pass': True, 'box': box})
    # Dim evening light: still recoverable, so it must pass.
    img, box = photo(drawings[3], kind='dark', dark=0.3, blur=1.0)
    img.save(os.path.join(FIX, 'pos-15-dim-light.jpg'), quality=88)
    expected.append({'file': 'pos-15-dim-light.jpg', 'pass': True, 'box': box})
    negatives = [
        ('neg-01-blank-paper.jpg', dict(drawing=None)),
        ('neg-02-heavy-blur.jpg', dict(drawing=drawings[0], blur=9)),
        ('neg-03-pitch-dark.jpg', dict(drawing=drawings[1], dark=0.035, blur=1.4)),
        ('neg-04-tiny-drawing.jpg', dict(drawing=drawings[2], scale=0.06)),
    ]
    for name, kw in negatives:
        img, _ = photo(**kw)
        img.save(os.path.join(FIX, name), quality=88)
        expected.append({'file': name, 'pass': False, 'box': None})
    # Table only, no paper.
    table('wood').filter(ImageFilter.GaussianBlur(0.8)).save(os.path.join(FIX, 'neg-05-table-only.jpg'), quality=88)
    expected.append({'file': 'neg-05-table-only.jpg', 'pass': False, 'box': None})
    # Busy scribble noise all over the paper (not a drawing).
    img, _ = photo(None)
    dr = ImageDraw.Draw(img)
    for _ in range(2500):
        x, y = rng.randint(420, 1180), rng.randint(120, 1080)
        dr.line([(x, y), (x + rng.randint(-14, 14), y + rng.randint(-14, 14))], fill=(70, 66, 62), width=2)
    img.save(os.path.join(FIX, 'neg-06-scribble-noise.jpg'), quality=88)
    expected.append({'file': 'neg-06-scribble-noise.jpg', 'pass': False, 'box': None})
    # Blank paper filling most of the frame with its edge and shadow inside (an off crop).
    img, _ = photo(None, skew=0.02)
    img.crop((380, 40, 1220, 1190)).resize((840, 1150)).save(os.path.join(FIX, 'neg-07-paper-edge.jpg'), quality=88)
    expected.append({'file': 'neg-07-paper-edge.jpg', 'pass': False, 'box': None})
    json.dump(expected, open(os.path.join(FIX, 'expected.json'), 'w'), indent=1)
    print(f'{len(expected)} fixtures')

main()
