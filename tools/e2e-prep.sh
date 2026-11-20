#!/usr/bin/env bash
# tools/e2e-prep.sh <ipad|iphone> [store-mode] [lang] [owned-csv]
# Fresh install (clean data), then dev-only QA files: fixed gate (7 + 6), mock store, fixture photo.
set -euo pipefail
cd "$(dirname "$0")/.."
case "$1" in ipad) UDID=8C919ABD-655C-498F-8A6B-DAA7A463520C ;; iphone) UDID=FB4378F3-5BF7-4725-820B-0E364596539E ;; *) UDID=$1 ;; esac
MODE=${2:-success}; LANG_CODE=${3:-en}; OWNED=${4:-}
xcrun simctl boot "$UDID" 2>/dev/null || true
xcrun simctl bootstatus "$UDID" -b >/dev/null
xcrun simctl uninstall "$UDID" click.flyme.scribbit 2>/dev/null || true
xcrun simctl install "$UDID" build/dd/Build/Products/Debug-iphonesimulator/Scribbit.app
case "$LANG_CODE" in ja) LOC=ja_JP ;; de) LOC=de_DE ;; *) LOC=en_US ;; esac
xcrun simctl spawn "$UDID" defaults write click.flyme.scribbit AppleLanguages -array "$LANG_CODE"
xcrun simctl spawn "$UDID" defaults write click.flyme.scribbit AppleLocale "$LOC"
xcrun simctl spawn "$UDID" defaults write click.flyme.scribbit EXDevMenuIsOnboardingFinished -bool YES
DATA=$(xcrun simctl get_app_container "$UDID" click.flyme.scribbit data)
mkdir -p "$DATA/Documents"
touch "$DATA/Documents/qa-gate"
OWNED_JSON=$(python3 -c "import json,sys;print(json.dumps([x for x in sys.argv[1].split(',') if x]))" "$OWNED")
printf '{"mode":"%s","owned":%s}' "$MODE" "$OWNED_JSON" > "$DATA/Documents/qa-store.json"
cp modules/paper-lift/tests/fixtures/pos-02-animals-sleepy-fox.jpg "$DATA/Documents/qa-photo.jpg"
echo "$UDID"
# Launch straight into the local Metro bundle (Maestro's launch arguments do not reach the dev launcher).
xcrun simctl terminate "$UDID" click.flyme.scribbit 2>/dev/null || true
xcrun simctl launch "$UDID" click.flyme.scribbit --initialUrl "http://127.0.0.1:8081" >/dev/null
