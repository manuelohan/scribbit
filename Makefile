# Scribbit tasks. `make <target>`; each target mirrors an npm script.
export DEVELOPER_DIR ?= /Applications/Xcode-26.6.0.app/Contents/Developer

.PHONY: lessons art voice typecheck lint test e2e screenshots build-dev build-preview precheck check

lessons:      ; npm run lessons
art:          ; npm run art
voice:        ; npm run voice
typecheck:    ; npm run typecheck
lint:         ; npm run lint
test:         ; npm test
e2e:          ; npm run e2e
screenshots:  ; npm run screenshots
build-dev:    ; npm run build:dev
build-preview:; npm run build:preview
precheck:     ; npm run store:check
check:        ; npm run typecheck && npm run lint && npm test
