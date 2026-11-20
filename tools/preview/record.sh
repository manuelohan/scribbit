#!/usr/bin/env bash
# Records the app-preview take on the iPad 13" simulator: one Maestro flow, one continuous video.
set -uo pipefail
cd "$(dirname "$0")/../.."
export JAVA_HOME=${JAVA_HOME:-/opt/homebrew/opt/openjdk@17}; export PATH="$JAVA_HOME/bin:$PATH"
U=${UDID:-5ACDA8DE-3017-4513-8FA5-646AD048D6BA}
LANG_CODE=${1:-en}
OUT=build/preview/$LANG_CODE; rm -rf "$OUT"; mkdir -p "$OUT"
tools/e2e-prep.sh "$U" success "$LANG_CODE" >/dev/null
DATA=$(xcrun simctl get_app_container "$U" click.flyme.scribbit data); touch "$DATA/Documents/qa-colour"
xcrun simctl status_bar "$U" override --time "9:41" --batteryState charged --batteryLevel 100 --wifiBars 3 >/dev/null 2>&1
timeout 180 maestro --device "$U" test e2e/flows/_launch.yaml > "$OUT/setup.log" 2>&1
timeout 180 maestro --device "$U" test e2e/shots/2-lesson.yaml >> "$OUT/setup.log" 2>&1
xcrun simctl io "$U" recordVideo --codec h264 --force "$OUT/take.mp4" >/dev/null 2>&1 &
REC=$!
sleep 2
timeout 240 maestro --device "$U" test e2e/preview/take.yaml > "$OUT/take.log" 2>&1
echo "flow exit $?"
sleep 1
kill -INT $REC; wait $REC 2>/dev/null
ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/take.mp4"
