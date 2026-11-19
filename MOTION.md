# Motion

All motion lives in `src/design/motion.ts`. Every animation reads `useReducedMotion()` (Reanimated) and swaps to its calm fallback. Durations are in ms.

## Springs and timings
| Name | Use | Spec | Settles in |
|---|---|---|---|
| `tap` | pressable squash and release | `{ damping: 14, stiffness: 420, mass: 0.6 }` | ~180 |
| `card` | cards, stickers, sheet content | `{ damping: 16, stiffness: 260, mass: 0.8 }` | ~320 |
| `page` | screen-level moves, shared elements | `{ damping: 20, stiffness: 180, mass: 1 }` | ~420 |
| `fade` | calm fallback, paywall, grown-ups | `timing 220, Easing.out(Easing.quad)` | 220 |

## App-wide
- **Pressable:** press-in scale 0.94 (`tap`), release back to 1 (`tap`), `Haptics.impactAsync(Light)` on press-in. Reduce Motion: opacity 0.7 on press, no scale.
- **Screen enter:** each item rises 16 pt and fades from 0, `card` spring, stagger 40 ms per item, max 8 staggered items. Reduce Motion: opacity fade 220 ms, no rise, no stagger.
- **Shared elements:** theme card → lesson list header and lesson thumbnail → lesson canvas use a measured-rect morph (`page` spring) on an overlay layer. Reduce Motion: cross-fade 220 ms.

## Home
- Theme cards bob in: translateY 40 → 0 and scale 0.9 → 1, `card` spring, stagger 60 ms.
- Today's drawing: a diagonal light sweep (Skia linear gradient, 900 ms) every 8 s. Reduce Motion: off.
- Difficulty pencils pop in: scale 0 → 1, `tap` spring, 90 ms apart, after the card lands.

## Lesson step
- New stroke reveal: path-length trim 0 → 1 over 900–1600 ms (`900 + 45 × length/100`, clamped), `Easing.inOut(Easing.cubic)`. A pencil tip rides the path end (tangent-rotated). A dotted direction arrow at the stroke start fades out over 600 ms after the reveal.
- Previous strokes settle coral → grey in 300 ms.
- Progress dots fill like ink: radial fill 0 → 1 in 350 ms.
- Replay: same reveal at 0.7× speed (duration / 0.7).
- Reduce Motion: the stroke appears with a 300 ms opacity fade; no pencil tip; arrow static for 1 s then fades.

## Snap
- Corner guides breathe: scale 1 ↔ 1.04, 1600 ms per half, `Easing.inOut(Easing.sin)`.
- Paper found: guides turn mint, one pulse 1 → 1.12 → 1 (`tap`).
- Shutter: 3-2-1 count, one digit per 700 ms, ring fills around the shutter.
- Reduce Motion: no breathing, colour change only, digits swap without scale.

## It's alive
- Lift: scale 0.9 → 1 with overshoot (`card`, damping 9), paper shadow blur 0 → 18 and offset 0 → 10 over 450 ms.
- Rig wakes 300 ms after the lift. Rig deformation ≤ 4% of the figure size around anchors.
- Confetti 1200 ms (40 Skia particles, gravity), sparkles on tap (6 particles, 500 ms), happy sound.
- Blink: lid closes over each eye for 120 ms every 3–5 s (random).
- Dance loops at 100 bpm (600 ms per beat): bounce, sway, spin-hop.
- Reduce Motion: no lift overshoot (fade 220 ms), no confetti (a static star burst), rig still, blink kept (it is tiny), dance replaced by a gentle 2-beat scale pulse.

## Colour
- Fill reveal: radial circle mask from the tap point, radius 0 → region diagonal, 250 ms, `Easing.out(Easing.quad)`.
- Drawing wiggles once per fill: rotate 0 → 2° → −2° → 0 over 300 ms.
- Reduce Motion: fill appears with a 150 ms fade, no wiggle.

## Sketchbook and stickers
- Page turn: rotateY 0 → −180° around the spine with perspective 1200, 520 ms, `Easing.inOut(Easing.cubic)`. Reduce Motion: cross-fade.
- Sticker stamp: scale 1.4 → 0.92 → 1 (`tap` spring), rotation −8° → 0, plus a soft thud haptic. Reduce Motion: fade in.

## Paywall and grown-ups
- Fades only (`fade`). No bouncing prices, no pulsing buy buttons.

## Mascot
- Idle: breathing scaleY 1.00 ↔ 1.02, 3000 ms loop, origin at feet. Blink every 4–7 s (120 ms). Ear twitch at most every 15 s (rotate 0 → 8° → 0, 400 ms).
- Events (one at a time, queued; a new event replaces a queued one): `wave` on app open (1200 ms), `point` when a step starts (900 ms), `think` while the photo is processed (held), `jump` with confetti on "It's alive!" (900 ms).
- Never moves while the child draws on screen (`mascot.freeze()` on touch start, released 1.5 s after the last stroke).
- Never overlaps the canvas rect (layout places it in the side rail; on iPhone it shrinks to a 72 pt badge).
- Reduce Motion: no breathing, blink or twitch; events swap the pose image only.
