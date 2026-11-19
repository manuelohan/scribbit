#!/usr/bin/env bash
# Builds the dev client for the iOS simulator with the SDK 54-compatible Xcode.
set -euo pipefail
cd "$(dirname "$0")/.."
export DEVELOPER_DIR=${DEVELOPER_DIR:-/Applications/Xcode-26.6.0.app/Contents/Developer}
[ -d ios ] || CI=1 npx expo prebuild -p ios
(cd ios && pod install >/dev/null)
mkdir -p build
xcodebuild -workspace ios/Scribbit.xcworkspace -scheme Scribbit -configuration "${CONFIG:-Debug}" \
  -sdk iphonesimulator -destination 'generic/platform=iOS Simulator' \
  -derivedDataPath build/dd ONLY_ACTIVE_ARCH=YES ARCHS=arm64 | tail -5
echo "App: build/dd/Build/Products/${CONFIG:-Debug}-iphonesimulator/Scribbit.app"
