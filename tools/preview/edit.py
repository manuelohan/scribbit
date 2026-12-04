"""Cuts the continuous simulator take into the App Store app preview (15-30 s) with captions:
steps draw themselves → real paper → snap → it's alive → colour and dance → stars and stickers.
Output: store/preview/<locale>-<device>.mp4 (iPad 13": 1200x1600, iPhone 6.9": 886x1920),
30 fps, H.264 High level 4.0 at about 11 Mbps, AAC stereo 256 kbps (specs: store/SPECS.md).
Run: python3 tools/preview/edit.py <lang> <ipad13|iphone69>
cuts.txt (build/preview/<device>/<lang>/): one "<start|still> <duration> <caption>" per segment,
chosen by eye from a frame timeline of the take; caption is one of the keys in CAPTIONS, or none
(the paper still already carries its caption)."""
import os, subprocess, sys

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
lang = sys.argv[1] if len(sys.argv) > 1 else 'en'
dev = sys.argv[2] if len(sys.argv) > 2 else 'ipad13'
W, H = {'ipad13': (1200, 1600), 'iphone69': (886, 1920)}[dev]
loc = {'en': 'en-US', 'de': 'de-DE', 'ja': 'ja-JP'}[lang]
CAPTIONS = {
    # The same short captions as the store screenshots; the words between asterisks are coral.
    'steps': {'en': 'Watch it *draw itself*', 'de': 'Jeder Schritt *malt sich vor*', 'ja': '線が *1本ずつ* 描かれるよ'},
    'paper': {'en': 'Draw on *real paper*', 'de': 'Auf *echtem Papier* malen', 'ja': '*ほんものの紙* に描こう'},
    'alive': {'en': 'Your drawing *comes alive!*', 'de': 'Dein Bild *wird lebendig!*', 'ja': '絵が *動き出す！*'},
    'dance': {'en': 'Color it, *make it dance*', 'de': 'Ausmalen und *tanzen lassen*', 'ja': '色をぬって *おどらせよう*'},
    'stars': {'en': 'Stars and stickers, *no pressure*', 'de': 'Sterne und Sticker, *ohne Druck*', 'ja': 'ほしと シール、*せかさない*'},
}
font = os.path.join(ROOT, 'node_modules/@expo-google-fonts/noto-sans-jp/700Bold/NotoSansJP_700Bold.ttf') if lang == 'ja' \
    else os.path.join(ROOT, 'assets/fonts/Fredoka_600SemiBold.ttf')
src = os.path.join(ROOT, 'build/preview', dev, lang)
take = os.path.join(src, 'take.mp4')
cuts = [l.split(maxsplit=2) for l in open(os.path.join(src, 'cuts.txt')) if l.strip()]
still = os.path.join(ROOT, f'store/screenshots/{loc}/{dev}/02-paper.png')
music = os.path.join(ROOT, 'assets/content/audio/music/dance.m4a')
out = os.path.join(ROOT, f'store/preview/{loc}-{dev}.mp4')
os.makedirs(os.path.dirname(out), exist_ok=True)


def esc(t):
    return t.replace('\\', '\\\\').replace(':', '\\:').replace("'", "’").replace('%', '\\%')


fs = round(W * (0.088 if W < 1000 else 0.072))
band = round(H * 0.15)
COCOA, CORAL_TXT = (59, 42, 26), (224, 86, 52)


def band_png(key):
    """The caption as a cream band, up to two lines, key words in coral (this ffmpeg has no drawtext)."""
    path = os.path.join(src, f'caption-{key}.png')
    im = Image.new('RGBA', (W, band), (255, 248, 230, 240))
    d = ImageDraw.Draw(im)
    text = CAPTIONS[key][lang]
    plain = text.replace('*', '')
    hl, pos, on = set(), 0, False
    for ch in text:
        if ch == '*':
            on = not on
            continue
        if on:
            hl.add(pos)
        pos += 1
    size = fs
    while True:
        f = ImageFont.truetype(font, size)
        if d.textlength(plain, font=f) <= W * 0.9:
            lines = [plain]
        else:
            cuts = [i + 1 for i, ch in enumerate(plain) if ch in ',、。'] or [i for i, ch in enumerate(plain) if ch == ' ']
            i = min(cuts, key=lambda c: abs(c - len(plain) / 2)) if cuts else len(plain) // 2
            lines = [plain[:i].strip(), plain[i:].strip()]
        lh = round(size * 1.15)
        if (max(d.textlength(l, font=f) for l in lines) <= W * 0.9 and lh * len(lines) <= band * 0.92) or size < 24:
            break
        size -= 2
    y = (band - lh * len(lines)) / 2
    idx = 0
    for line in lines:
        start = plain.index(line, idx)
        idx = start + len(line)
        x = (W - d.textlength(line, font=f)) / 2
        for k, ch in enumerate(line):
            d.text((x, y), ch, font=f, fill=CORAL_TXT if (start + k) in hl else COCOA)
            x += d.textlength(ch, font=f)
        y += lh
    im.save(path)
    return path


V = f'scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps=30,format=yuv420p,setsar=1'
inputs, filters, labels, overlays = [], [], [], []
total = 0.0
for i, (a, b, cap) in enumerate(cuts):
    d = float(b)
    key = cap.strip()
    if key != 'none':
        overlays.append((i, band_png(key)))
    if a == 'still':
        frames = int(d * 30)
        inputs += ['-loop', '1', '-t', f'{d:.2f}', '-i', still]
        filters.append(f"[{i}:v]{V},zoompan=z='1+0.04*on/{frames}':d=1:s={W}x{H}:fps=30,trim=duration={d:.2f}[b{i}]")
    else:
        inputs += ['-ss', f'{max(0, float(a)):.2f}', '-t', f'{d:.2f}', '-i', take]
        filters.append(f'[{i}:v]{V}[b{i}]')
    labels.append(f'[v{i}]')
    total += d
n = len(cuts)
# Caption bands: one looped PNG input per captioned segment, overlaid at the bottom.
cap_of = dict(overlays)
idx = n
for i in range(n):
    if i in cap_of:
        inputs += ['-loop', '1', '-i', cap_of[i]]
        filters.append(f'[b{i}][{idx}:v]overlay=0:{H - band}:shortest=1[v{i}]')
        idx += 1
    else:
        filters.append(f'[b{i}]null[v{i}]')
assert 15 <= total <= 30, f'preview must be 15 to 30 s, got {total:.1f}'
filters.append(f"{''.join(labels)}concat=n={n}:v=1:a=0,fade=t=in:st=0:d=0.3,fade=t=out:st={total - 0.4:.2f}:d=0.4[v]")
inputs += ['-stream_loop', '-1', '-i', music]
filters.append(f'[{idx}:a]atrim=0:{total:.2f},volume=0.8,afade=t=in:d=0.5,afade=t=out:st={total - 0.8:.2f}:d=0.8,aformat=channel_layouts=stereo:sample_rates=44100[a]')
cmd = ['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', ';'.join(filters), '-map', '[v]', '-map', '[a]',
       '-c:v', 'libx264', '-profile:v', 'high', '-level:v', '4.0', '-preset', 'slow',
       '-b:v', '11M', '-maxrate', '12M', '-bufsize', '24M', '-r', '30', '-pix_fmt', 'yuv420p',
       '-c:a', 'aac', '-b:a', '256k', '-ar', '44100', '-t', f'{total:.2f}', '-movflags', '+faststart', out]
subprocess.run(cmd, check=True)
poster = out.replace('.mp4', '-poster.png')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{min(total - 1, 9):.2f}', '-i', out, '-frames:v', '1', poster], check=True)
print(out, f'{total:.1f} s', poster)
