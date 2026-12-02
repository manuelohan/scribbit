#!/usr/bin/env bash
# Archives a Release build with Xcode 27 and uploads it to App Store Connect (TestFlight), build number
# bumped by Apple. Signing: the FlyMe distribution identity goes into a throwaway keychain (the
# flyme-signing keychain no longer opens), with the login keychain kept in the search list (it holds
# Apple's WWDR intermediate) and the user list restored afterwards. API key V5XL466HW3 (Admin).
set -uo pipefail
cd "$(dirname "$0")/../.."
X=/Applications/Xcode.app/Contents/Developer/usr/bin/xcodebuild
KP=$HOME/.appstoreconnect/private_keys/AuthKey_V5XL466HW3.p8; ISS=830ae090-9c81-49c7-8197-fa862053de2e
AUTH=(-allowProvisioningUpdates -authenticationKeyPath "$KP" -authenticationKeyID V5XL466HW3 -authenticationKeyIssuerID "$ISS")
rm -rf build/Scribbit.xcarchive build/export
$X -workspace ios/Scribbit.xcworkspace -scheme Scribbit -configuration Release -destination generic/platform=iOS \
  -archivePath build/Scribbit.xcarchive -derivedDataPath build/dd-archive archive "${AUTH[@]}" \
  DEVELOPMENT_TEAM=64F5Q4A2Z5 CODE_SIGN_STYLE=Automatic IPHONEOS_DEPLOYMENT_TARGET=15.1 > build/archive.log 2>&1
grep -q "ARCHIVE SUCCEEDED" build/archive.log || { echo "archive failed (build/archive.log)"; exit 1; }
L=~/Library/Keychains; KC=$(mktemp -d)/sign.keychain-db; PW=tmp$RANDOM$RANDOM
security create-keychain -p "$PW" "$KC" && security set-keychain-settings -t 7200 "$KC" && security unlock-keychain -p "$PW" "$KC"
security import ~/keys/flyme-distribution/dist.p12 -k "$KC" -P "$(cat ~/keys/flyme-distribution/p12-pass.txt)" -T /usr/bin/codesign -T /usr/bin/security >/dev/null
security set-key-partition-list -S apple-tool:,apple:,codesign: -s -k "$PW" "$KC" >/dev/null
security list-keychains -d user -s "$KC" "$L/login.keychain-db" "$L/openvpn.keychain-db"
timeout 1500 $X -exportArchive -archivePath build/Scribbit.xcarchive -exportOptionsPlist tools/store/ExportOptions.plist \
  -exportPath build/export "${AUTH[@]}" > build/export.log 2>&1
security list-keychains -d user -s "$L/login.keychain-db" "$L/flyme-signing.keychain-db" "$L/openvpn.keychain-db"
security delete-keychain "$KC"
grep -E "Upload succeeded|EXPORT SUCCEEDED|EXPORT FAILED|error:" build/export.log | head -4
