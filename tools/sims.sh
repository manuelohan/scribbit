#!/usr/bin/env bash
# Shared: resolve a QA simulator by name, creating it if it is missing (simulators get cleaned up).
# Usage: source tools/sims.sh; UDID=$(sim_udid <ipad|iphone|ipad13|iphone69|iphone13pm|<udid>>)
sim_udid() {
  local name type
  case "$1" in
    ipad) name="QA iPad A16"; type=com.apple.CoreSimulator.SimDeviceType.iPad-A16 ;;
    iphone) name="QA iPhone 16 Pro"; type=com.apple.CoreSimulator.SimDeviceType.iPhone-16-Pro ;;
    ipad13) name="Store iPad 13"; type=com.apple.CoreSimulator.SimDeviceType.iPad-Pro-13-inch-M5-16GB ;;
    iphone69) name="iPhone 17 Pro Max"; type=com.apple.CoreSimulator.SimDeviceType.iPhone-17-Pro-Max ;;
    iphone13pm) name="QA 13 Pro Max"; type=com.apple.CoreSimulator.SimDeviceType.iPhone-13-Pro-Max ;;
    *) echo "$1"; return ;;
  esac
  local udid
  udid=$(xcrun simctl list devices available | grep -F "    $name (" | head -1 | grep -oE '[0-9A-F-]{36}')
  [ -z "$udid" ] && udid=$(xcrun simctl create "$name" "$type" 2>/dev/null | tail -1)
  echo "$udid"
}
