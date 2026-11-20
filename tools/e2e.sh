#!/usr/bin/env bash
# Runs every Maestro flow on the iPad simulator, each on a fresh install with its own prep.
# Needs Metro running (npm start) and a dev build (npm run build:dev).
set -uo pipefail
cd "$(dirname "$0")/.."
export JAVA_HOME=${JAVA_HOME:-/opt/homebrew/opt/openjdk@17}
export PATH="$JAVA_HOME/bin:$PATH"
DEV=${DEVICE:-ipad}
UDID=$(tools/e2e-prep.sh "$DEV" success | tail -1)
fail=0
run() { # run <flow> <prep args...>
  local flow=$1; shift
  tools/e2e-prep.sh "$DEV" "$@" >/dev/null
  if [ "$flow" = snap-fallback ]; then
    DATA=$(xcrun simctl get_app_container "$UDID" click.flyme.scribbit data)
    cp modules/paper-lift/tests/fixtures/neg-01-blank-paper.jpg "$DATA/Documents/qa-photo.jpg"
  fi
  if maestro --device "$UDID" test "e2e/flows/$flow.yaml" >"build/e2e-$flow.log" 2>&1; then
    echo "PASS $flow"
  else
    echo "FAIL $flow (build/e2e-$flow.log)"; fail=1
  fi
}
mkdir -p build
run first-run-to-sketchbook success
run snap-fallback success
run purchase-unlock success
run ask-to-buy pending
run restore success en click.flyme.scribbit.everything
run language-switch success
exit $fail
