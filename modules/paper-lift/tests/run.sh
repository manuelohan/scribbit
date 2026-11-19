#!/usr/bin/env bash
# Compiles PaperLiftCore.swift with the macOS harness and runs it on the fixtures.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p .build
xcrun swiftc -O -o .build/paperlift-tests ../ios/PaperLiftCore.swift main.swift -framework Vision -framework CoreImage
.build/paperlift-tests fixtures
