#!/usr/bin/env bash
# tools/sim.sh <ipad|iphone> <lang> <screenshot.png> [deeplink-path] [wait-seconds]
# Boots the simulator, installs the dev client, launches it in <lang> against the local Metro,
# optionally routes to <deeplink-path> (dev-only Documents/qa-route.txt), waits and saves a screenshot.
set -euo pipefail
cd "$(dirname "$0")/.."
case "$1" in
  ipad) UDID=8C919ABD-655C-498F-8A6B-DAA7A463520C ;;   # iPad (A16), stands in for iPad 10th gen
  iphone) UDID=FB4378F3-5BF7-4725-820B-0E364596539E ;; # QA iPhone 16 Pro
  *) UDID="$1" ;;
esac
LANG_CODE=$2; OUT=$3; LINK=${4:-}; WAIT=${5:-12}
APP=build/dd/Build/Products/Debug-iphonesimulator/Scribbit.app
xcrun simctl boot "$UDID" 2>/dev/null || true
xcrun simctl bootstatus "$UDID" -b >/dev/null
xcrun simctl install "$UDID" "$APP"
xcrun simctl terminate "$UDID" click.flyme.scribbit 2>/dev/null || true
case "$LANG_CODE" in ja) LOC=ja_JP ;; de) LOC=de_DE ;; *) LOC=en_US ;; esac
xcrun simctl spawn "$UDID" defaults write click.flyme.scribbit AppleLanguages -array "$LANG_CODE"
xcrun simctl spawn "$UDID" defaults write click.flyme.scribbit AppleLocale "$LOC"
xcrun simctl spawn "$UDID" defaults write click.flyme.scribbit EXDevMenuIsOnboardingFinished -bool YES
# Dev-only QA hook: the app reads Documents/qa-route.txt on start (src/features/qa).
DATA=$(xcrun simctl get_app_container "$UDID" click.flyme.scribbit data)
mkdir -p "$DATA/Documents"
if [ -n "$LINK" ]; then printf '%s' "$LINK" > "$DATA/Documents/qa-route.txt"; else rm -f "$DATA/Documents/qa-route.txt"; fi
xcrun simctl launch "$UDID" click.flyme.scribbit --initialUrl "http://127.0.0.1:8081" >/dev/null
sleep "$WAIT"
mkdir -p "$(dirname "$OUT")"
xcrun simctl io "$UDID" screenshot "$OUT" >/dev/null 2>&1
echo "$OUT"
