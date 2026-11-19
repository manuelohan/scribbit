#!/usr/bin/env bash
# tools/rotate.sh <left|right> : rotates the frontmost Simulator window (only one device should be booted).
DIR=$([ "${1:-left}" = right ] && echo "Rotate Right" || echo "Rotate Left")
osascript -e 'tell application "Simulator" to activate' -e 'delay 0.8' \
  -e "tell application \"System Events\" to tell process \"Simulator\" to click menu item \"$DIR\" of menu \"Device\" of menu bar 1" >/dev/null
sleep 3
