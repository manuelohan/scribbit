#!/usr/bin/env bash
# Records one continuous take on the iPad 13" simulator and writes event markers (seconds from the
# start of the recording) so tools/preview/edit.py can cut out the Maestro start-up gaps.
set -uo pipefail
cd "$(dirname "$0")/../.."
export JAVA_HOME=${JAVA_HOME:-/opt/homebrew/opt/openjdk@17}; export PATH="$JAVA_HOME/bin:$PATH"
U=${UDID:-5ACDA8DE-3017-4513-8FA5-646AD048D6BA}
LANG_CODE=${1:-en}
OUT=build/preview/$LANG_CODE; rm -rf "$OUT"; mkdir -p "$OUT"
tools/e2e-prep.sh "$U" success "$LANG_CODE" >/dev/null
DATA=$(xcrun simctl get_app_container "$U" click.flyme.scribbit data); touch "$DATA/Documents/qa-colour"
xcrun simctl status_bar "$U" override --time "9:41" --batteryState charged --batteryLevel 100 --wifiBars 3 >/dev/null 2>&1
timeout 120 maestro --device "$U" test e2e/flows/_launch.yaml >/dev/null 2>&1
timeout 120 maestro --device "$U" test e2e/shots/2-lesson.yaml >/dev/null 2>&1
xcrun simctl io "$U" recordVideo --codec h264 --force "$OUT/take.mp4" >/dev/null 2>&1 &
REC=$!
sleep 1.5
T0=$(python3 -c 'import time;print(time.time())')
mark() { python3 -c "import time;print('$1', round(time.time()-$T0,2))" >> "$OUT/markers.txt"; }
step() { timeout 90 maestro --device "$U" test "$1" >>"$OUT/maestro.log" 2>&1; }
step e2e/util/tap-next.yaml; mark step4; sleep 3
step e2e/util/tap-next.yaml; mark step5; sleep 3
step e2e/util/tap-next.yaml; mark step6; sleep 2.5
step e2e/preview/snap.yaml; mark shutter; sleep 5
step e2e/shots/5-dance.yaml; mark dance; sleep 5.5
mark end
kill -INT $REC; wait $REC 2>/dev/null
cat "$OUT/markers.txt"
