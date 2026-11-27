#!/usr/bin/env bash
# Measures cold start (launch → home screen with theme cards visible) of the Release simulator build.
set -uo pipefail
cd "$(dirname "$0")/.."
source "$(dirname "$0")/sims.sh"; U=$(sim_udid "${1:-ipad}")
APP=build/dd-release/Build/Products/Release-iphonesimulator/Scribbit.app
xcrun simctl uninstall "$U" click.flyme.scribbit 2>/dev/null
xcrun simctl install "$U" "$APP"
xcrun simctl launch "$U" click.flyme.scribbit >/dev/null; sleep 6   # first launch warms caches like a real install
for i in 1 2 3; do
  xcrun simctl terminate "$U" click.flyme.scribbit 2>/dev/null; sleep 2
  T0=$(python3 -c 'import time;print(time.time())')
  xcrun simctl launch "$U" click.flyme.scribbit >/dev/null
  for k in $(seq 1 40); do
    xcrun simctl io "$U" screenshot /tmp/scribbit-cs.png >/dev/null 2>&1
    python3 -c "
from PIL import Image
im=Image.open('/tmp/scribbit-cs.png').convert('RGB'); w,h=im.size
hits=sum(1 for y in range(int(h*0.4),int(h*0.9),40) for x in range(0,w,40) if (lambda p:p[0]>235 and 90<p[1]<125 and p[2]<110)(im.getpixel((x,y))))
raise SystemExit(0 if hits>8 else 1)" && break
  done
  T1=$(python3 -c 'import time;print(time.time())')
  python3 -c "print('run $i: launch to home %.2f s (includes ~0.4 s screenshot polling)' % ($T1-$T0))"
done
