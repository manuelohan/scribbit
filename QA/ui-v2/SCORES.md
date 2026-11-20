# UI v2 fidelity scores

Reference: `design/v2/screens/*.png` (820 × 1180 pt). App: iPad (A16) simulator, 820 × 1180 pt, English, seeded with `tools/ui-v2-state.json` ("Mia", 35 stars, one sticker challenge done) by `tools/ui-v2-shots.sh`. Side-by-side images: `QA/ui-v2/<screen>-ref-vs-app.png` (reference left, app right). Scores 1–10; the bar is 8 on every axis.

| Screen | Layout | Colour | Type | 3D assets | Mascot | Motion | Notes |
|---|---|---|---|---|---|---|---|
| Home | 9 | 9 | 9 | 9 | 9 | 8 | Same header, hero, 3×2 world grid, sticker challenges and floating tab bar. "See all" left out on purpose; today's drawing rotates by date (Hello Hatchling on the day of the shot, not Sleepy Fox); 35 stars instead of the mock's 128 because stars now add up (Level 4 = 30–39). |
| World | 9 | 9 | 9 | 9 | 9 | 8 | Header, star pill, progress bar, 3-column dot-paper cards with goal art and stars, coral "Next" ring, desaturated locked cards with "Ask a grown-up", bottom bar with its own space. Real data: 10 lessons and only free ones unlocked, so the "Next" lesson differs from the mock. |
| Lesson step | 8 | 9 | 9 | 9 | 9 | 8 | Top bar, dot-paper canvas card, tilted goal card, bunny line, pencil colours, tool tray. Graphite pencil lines with taper and grain; coral 1/20 dotted guide with numbered start dots. The tray has a fifth slot (paper pad, the paper-first mode); the Happy Cat has 4 steps, not 6. |
| Alive + colour | 9 | 8 | 9 | 9 | 9 | 8 | Title, photo card with tilted paper and the "Photo of your paper" chip, Skia sparkles and arcs that swing with the move, Dance/Wave/Jump/Spin chips, 10 colour dots, 3D tools (plus Stickers). The QA hook colours the fixture fox with fixed test colours, hence the purple body. |
| Drawing complete | 9 | 9 | 9 | 9 | 9 | 8 | Sunburst and confetti, landing stars, taped polaroid "by Mia", cheering bunny, reward card with +N, level bar and the new sticker, both buttons. |

Motion is scored from the running simulator (springs 200–420 ms, 40 ms stagger, press sinks, tool lift, colour pop, guide reveal then breathing, star landing, sticker flip, 60 s sunburst) and the code (`MOTION.md`); real-device frame timing is a HUMAN_TODO item.

Other screens (Snap, Sketchbook, Stickers, Gate, Grown-ups, Paywall, Certificate) use the same backgrounds, clay cards, buttons, bunny poses and 3D icons. German and Japanese, iPad and iPhone: `QA/ui-v2/i18n/`.
