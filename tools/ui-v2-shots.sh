#!/usr/bin/env bash
# tools/ui-v2-shots.sh [ipad|iphone|<udid>] [lang]
# Seeds the v2 reference state (tools/ui-v2-state.json: "Mia", stars, a challenge done), shoots the five
# v2 screens and writes QA/ui-v2/<screen>-ref-vs-app.png (reference left, app right).
# Needs Metro running and a dev build (dev-only QA hooks: qa-route, qa-state, qa-photo, qa-colour).
set -uo pipefail
cd "$(dirname "$0")/.."
export JAVA_HOME=${JAVA_HOME:-/opt/homebrew/opt/openjdk@17}
export PATH="$JAVA_HOME/bin:$PATH"
DEV=${1:-ipad}; LANG_CODE=${2:-en}; OUT=QA/ui-v2/app/$DEV-$LANG_CODE
mkdir -p "$OUT" build
UDID=$(tools/e2e-prep.sh "$DEV" success "$LANG_CODE" | tail -1)
DATA=$(xcrun simctl get_app_container "$UDID" click.flyme.scribbit data)
cp tools/ui-v2-state.json "$DATA/Documents/qa-state.json"
touch "$DATA/Documents/qa-colour"
xcrun simctl status_bar "$UDID" override --time "9:41" --batteryState charged --batteryLevel 100 >/dev/null 2>&1 || true
shot() { xcrun simctl io "$UDID" screenshot "$OUT/$1.png" >/dev/null 2>&1; echo "shot $1"; }
tools/sim.sh "$UDID" "$LANG_CODE" "$OUT/1-home.png" "" 10 >/dev/null
tools/sim.sh "$UDID" "$LANG_CODE" "$OUT/2-world.png" "theme/animals" 8 >/dev/null
tools/sim.sh "$UDID" "$LANG_CODE" "$OUT/3-lesson.png" "lesson/animals-happy-cat?step=2" 9 >/dev/null
cat > build/ui-v2-alive.yaml <<'Y'
appId: click.flyme.scribbit
---
- tapOn:
    id: exit
- extendedWaitUntil:
    visible:
      id: lesson-animals-sleepy-fox
    timeout: 15000
- tapOn:
    id: lesson-animals-sleepy-fox
- tapOn:
    id: mode-paper
- repeat:
    times: 6
    commands:
      - tapOn:
          id: step-next
- extendedWaitUntil:
    visible:
      id: shutter
    timeout: 15000
- tapOn:
    id: shutter
- extendedWaitUntil:
    visible:
      id: alive-save
    timeout: 25000
- tapOn:
    id: dance-bounce
- tapOn:
    id: tool-rainbow
- tapOn:
    id: dance-bounce
- waitForAnimationToEnd:
    timeout: 1500
- takeScreenshot: shot-4-alive
Y
# Screenshots are taken inside the flows: when a Maestro flow ends the app goes to the background.
maestro --device "$UDID" test build/ui-v2-alive.yaml >build/ui-v2-alive.log 2>&1 || echo "alive flow failed (build/ui-v2-alive.log)"
latest() { ls -t ~/.maestro/tests/*/*/takeScreenshot/"$1".png 2>/dev/null | head -1; }
cp "$(latest shot-4-alive)" "$OUT/4-alive.png" && echo "shot 4-alive"
cat > build/ui-v2-save.yaml <<'Y'
appId: click.flyme.scribbit
---
- tapOn:
    id: alive-save
- extendedWaitUntil:
    visible:
      id: complete-sketchbook
    timeout: 20000
- waitForAnimationToEnd:
    timeout: 3000
- takeScreenshot: shot-5-complete
Y
maestro --device "$UDID" test build/ui-v2-save.yaml >build/ui-v2-save.log 2>&1 || echo "save flow failed (build/ui-v2-save.log)"
cp "$(latest shot-5-complete)" "$OUT/5-complete.png" && echo "shot 5-complete"
python3 - "$OUT" "$DEV" "$LANG_CODE" <<'PY'
import sys
from PIL import Image, ImageDraw
out, dev, lang = sys.argv[1:4]
names = {'1-home': '1-Home', '2-world': '2-Animals-world', '3-lesson': '3-Lesson-step', '4-alive': '4-Alive-and-colour', '5-complete': '5-Drawing-complete'}
for key, ref in names.items():
    a = Image.open(f'design/v2/screens/{ref}.png').convert('RGB')
    try:
        b = Image.open(f'{out}/{key}.png').convert('RGB')
    except FileNotFoundError:
        continue
    h = 1600
    a = a.resize((round(a.width * h / a.height), h)); b = b.resize((round(b.width * h / b.height), h))
    sheet = Image.new('RGB', (a.width + b.width + 60, h + 60), (40, 40, 40))
    sheet.paste(a, (20, 40)); sheet.paste(b, (a.width + 40, 40))
    d = ImageDraw.Draw(sheet); d.text((24, 12), 'reference (v2)', fill=(255, 255, 255)); d.text((a.width + 44, 12), f'app ({dev}, {lang})', fill=(255, 255, 255))
    suffix = '' if (dev, lang) == ('ipad', 'en') else f'-{dev}-{lang}'
    sheet.save(f'QA/ui-v2/{key[2:]}{suffix}-ref-vs-app.png'); print('wrote', key)
PY
