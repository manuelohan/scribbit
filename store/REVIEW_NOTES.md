# App Review notes (paste into App Store Connect → App Review Information → Notes)

Scribbit is a Kids Category app (ages 6–8) from FlyMe Studio. Children follow narrated, animated drawing lessons, draw on real paper, then photograph the drawing, and their own drawing comes alive on screen. Everything runs on device; there are no accounts, ads, analytics or network calls except StoreKit.

## What makes Scribbit different (each reachable in under 30 seconds)

1. **Narrated, animated stroke-by-stroke lessons** (about 5 s)
   Home → tap "Let's draw!" on Today's drawing (or any theme → the first lesson). Each step draws itself with a pencil tip and is spoken aloud; tap Next for the next step, Replay to watch it again.
2. **Drawing on real paper** (about 15 s)
   In any lesson, "Drawing on paper" is selected by default (top right). The child copies each step onto paper; on the last step the button says "Snap my drawing".
3. **The child's own drawing comes alive** (about 25 s)
   On the last step tap "Snap my drawing". The first time, a grown-ups check appears before the camera permission prompt (see below). Photograph any pencil drawing on white paper: the app lifts the pencil lines on device, and the drawing blinks, moves and dances ("Make it dance"). "Color it" fills the child's own shapes; "Save to sketchbook" keeps it.
   No paper handy? Choose "Draw on screen" (top right), draw with a finger, and the last step's "It's ready!" button brings that drawing to life the same way.

## Grown-ups check (parental gate)

Prices, purchases, restore, settings, the camera permission request, saving to Photos, printing, sharing and the link to our other app all sit behind the gate. It asks a random single-digit addition with an answer between 10 and 18 (for example "What is 7 + 6?") and offers a 0–9 keypad. Type the two digits of the answer. A wrong answer shows a new question; there is no lockout.

## In-app purchases

Seven non-consumables, Family Sharing on: six theme packs (`click.flyme.scribbit.pack.<theme>`) and "Everything, forever" (`click.flyme.scribbit.everything`). 12 lessons are free (the first easy and first medium lesson of each theme). To test: Home → Grown-ups → gate → Unlock drawings. Restore is on the same screen.

## Privacy

Data Not Collected. Photos are processed on device and never leave it. No third-party SDKs for analytics, advertising, attribution or crash reporting; no IDFA (neither AdSupport nor AppTrackingTransparency is linked).

## Cross-promotion

The grown-ups area and the gated certificate screen show "From the same studio: Tiny Tints coloring", which opens Apple's in-app App Store sheet for app id 6817941941. It never appears in the child area.
