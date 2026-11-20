"""Subsets Noto Sans JP to the glyphs Scribbit uses: all kana, ASCII, Japanese punctuation and
full-width forms, plus every character in the ja UI and lesson strings. Run after copy changes:
uv run --with fonttools tools/fonts/subset.py"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'node_modules/@expo-google-fonts/noto-sans-jp')
OUT = os.path.join(ROOT, 'assets/fonts')
chars = set()
for p in ['src/i18n/locales/ja.json', 'src/i18n/locales/lessons/ja.json', 'src/i18n/locales/en.json', 'src/i18n/locales/de.json']:
    for v in json.load(open(os.path.join(ROOT, p))).values():
        chars.update(v)
ranges = [(0x20, 0x7E), (0xA0, 0xFF), (0x2000, 0x206F), (0x3000, 0x303F), (0x3040, 0x309F), (0x30A0, 0x30FF), (0xFF00, 0xFFEF)]
for a, b in ranges:
    chars.update(chr(c) for c in range(a, b + 1))
text = ''.join(sorted(chars))
open('/tmp/scribbit-ja-chars.txt', 'w').write(text)
for w in ['500Medium', '700Bold', '900Black']:
    name = f'NotoSansJP_{w}.ttf'
    subprocess.run([sys.executable, '-m', 'fontTools.subset', os.path.join(SRC, w, name),
                    '--text-file=/tmp/scribbit-ja-chars.txt', f'--output-file={os.path.join(OUT, name)}',
                    '--layout-features=*', '--no-hinting'], check=True)
    print(name, os.path.getsize(os.path.join(OUT, name)) // 1024, 'KB')
print(len(text), 'characters kept')
