#!/usr/bin/env bash
# Records the app-preview take (iPad 13" or iPhone 6.9" simulator): one Maestro flow, one continuous video.
# Usage: tools/preview/record.sh <lang> [ipad13|iphone69]
set -uo pipefail
cd "$(dirname "$0")/../.."
export JAVA_HOME=${JAVA_HOME:-/opt/homebrew/opt/openjdk@17}; export PATH="$JAVA_HOME/bin:$PATH"
LANG_CODE=${1:-en}; DEV=${2:-ipad13}
source tools/sims.sh; U=$(sim_udid "$DEV")
OUT=build/preview/$DEV/$LANG_CODE; rm -rf "$OUT"; mkdir -p "$OUT"
tools/e2e-prep.sh "$U" success "$LANG_CODE" >/dev/null
DATA=$(xcrun simctl get_app_container "$U" click.flyme.scribbit data); touch "$DATA/Documents/qa-colour"; cp tools/ui-v2-state.json "$DATA/Documents/qa-state.json"
xcrun simctl terminate "$U" click.flyme.scribbit 2>/dev/null; xcrun simctl launch "$U" click.flyme.scribbit --initialUrl "http://127.0.0.1:${METRO_PORT:-8081}" >/dev/null
xcrun simctl status_bar "$U" override --time "9:41" --batteryState charged --batteryLevel 100 --wifiBars 3 >/dev/null 2>&1
timeout 300 maestro --device "$U" test e2e/preview/setup.yaml > "$OUT/setup.log" 2>&1
xcrun simctl io "$U" recordVideo --codec h264 --force "$OUT/take.mp4" >/dev/null 2>&1 &
REC=$!
sleep 2
timeout 480 maestro --device "$U" test e2e/preview/take.yaml > "$OUT/take.log" 2>&1
echo "flow exit $?"
sleep 1
kill -INT $REC; wait $REC 2>/dev/null
ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/take.mp4"
