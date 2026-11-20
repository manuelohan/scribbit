"""Exits non-zero if any character in the ja strings is missing from the subset Noto Sans JP fonts."""
import json, os, sys
from fontTools.ttLib import TTFont
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
need = set()
for p in ['src/i18n/locales/ja.json', 'src/i18n/locales/lessons/ja.json']:
    for v in json.load(open(os.path.join(ROOT, p))).values():
        need.update(c for c in v if not c.isspace())
bad = []
for w in ['500Medium', '700Bold', '900Black']:
    cmap = TTFont(os.path.join(ROOT, f'assets/fonts/NotoSansJP_{w}.ttf')).getBestCmap()
    bad += [c for c in need if ord(c) not in cmap]
if bad:
    print('missing glyphs:', ''.join(sorted(set(bad))))
    sys.exit(1)
print(f'{len(need)} ja characters covered')
