#!/usr/bin/env bash
# Captures raw store screenshots (iPad 13" + iPhone 6.9", en/de/ja) into store/screenshots/raw,
# then composes captioned store images with tools/screenshots/compose.py.
set -uo pipefail
cd "$(dirname "$0")/.."
export JAVA_HOME=${JAVA_HOME:-/opt/homebrew/opt/openjdk@17}
export PATH="$JAVA_HOME/bin:$PATH"
OUT=store/screenshots/raw
for dev in ${DEVS:-ipad13 iphone69}; do
  case $dev in ipad13) UDID=5ACDA8DE-3017-4513-8FA5-646AD048D6BA ;; iphone69) UDID=5533BE21-68D7-4320-AA38-4298F4BD66E1 ;; esac
  for lang in ${LANGS:-en de ja}; do
    mkdir -p "$OUT/$dev/$lang"
    tools/e2e-prep.sh "$UDID" success "$lang" >/dev/null
    DATA=$(xcrun simctl get_app_container "$UDID" click.flyme.scribbit data)
    touch "$DATA/Documents/qa-colour"
    # Dev-only: a child called Mia with some stars, as in the v2 reference (src/features/qa/useQaRoute.ts).
    cp tools/ui-v2-state.json "$DATA/Documents/qa-state.json"
    xcrun simctl terminate "$UDID" click.flyme.scribbit 2>/dev/null || true
    xcrun simctl launch "$UDID" click.flyme.scribbit --initialUrl "http://127.0.0.1:8081" >/dev/null
    xcrun simctl status_bar "$UDID" override --time "9:41" --batteryState charged --batteryLevel 100 --wifiBars 3 >/dev/null 2>&1 || true
    for step in 1-home 2-lesson 3-paper 4-alive 5-dance 6-grownups; do
      maestro --device "$UDID" test "e2e/shots/$step.yaml" >"build/shot-$dev-$lang-$step.log" 2>&1 || echo "flow failed: $dev $lang $step"
      case $step in 2-lesson|3-paper) sleep 3.5 ;; 4-alive) sleep 1.0 ;; 5-dance) sleep 1.6 ;; *) sleep 1 ;; esac
      xcrun simctl io "$UDID" screenshot "$OUT/$dev/$lang/$step.png" >/dev/null 2>&1
      echo "shot $dev $lang $step"
    done
  done
done
