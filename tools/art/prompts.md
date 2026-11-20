# Scribbit art prompts

All images: Vertex `vertex_generate_image`, model `pro` (gemini-3-pro-image). Raw files land in `~/Claude/Projects/Manuel/ai-images` (`scribbit-<id>-1/-2.png` from a count-2 call, `-b.png` from a second count-1 call). `tools/art/manifest.json` maps every repo file to its prompt id, candidates, winner and key settings; `tools/art/build.py` rebuilds the repo files from it.

Note: a count-2 call returns two identical images, so the second candidate of every pose, theme card and sticker came from a separate count-1 call with the same prompt (`-b`).

## Mascot (reference image: `DOCS/scribbit-mascot-sheet.png`, 1:1)

Shared opening: "Character design, single full-body illustration of the bunny mascot from the reference sheet (same exact character: cream-white bunny, pink inner ears, one ear upright and one ear softly flopped over, small orange hair tuft between the ears, rosy pink cheeks, big dark shiny eyes with white highlights, chubby rounded body, short legs). Style: graphite pencil outline with soft coloured-pencil shading, children's picture-book feel, exactly like the reference."
Shared close: "Background: flat solid pure white (#FFFFFF), completely empty, no paper texture, no ground, no shadow under the feet, no confetti, no props other than the pencil. Character centred with generous margin on all sides, whole body visible including feet and ear tips. No text, no letters, no words, no captions anywhere."

- **mascot-idle**: "Pose: IDLE, standing upright facing the viewer, gentle closed-mouth smile, holding a chunky yellow pencil hugged in one arm against the body, other arm relaxed at the side." (idle and wave name the ears as "left ear upright and right ear softly flopped over")
- **mascot-wave**: "Pose: WAVE hello, standing facing the viewer, one arm raised high waving with an open paw, happy open-mouth smile, the other arm holding a chunky yellow pencil at its side."
- **mascot-point**: "Pose: POINT, standing in three-quarter view, body turned slightly towards the left side of the image, the free arm stretched out pointing sideways towards the LEFT edge of the image as if showing a drawing canvas, excited open-mouth smile, eyes looking left, the other arm holding a chunky yellow pencil."
- **mascot-think**: "Pose: THINK, standing facing the viewer, holding a chunky yellow pencil with the tip resting against its chin, curious thoughtful "hmm" face, eyes glancing up, small pursed mouth, slight head tilt, other arm resting on the tummy." (+ "no question mark", "no symbols")
- **mascot-jump**: "Pose: JUMP for joy, mid-air with both feet off the ground and legs tucked, both arms raised up high, eyes happily closed as upward curves, big open-mouth laugh, one paw holding a chunky yellow pencil raised high." (+ "no shadow below, no sparkles"; eye description omitted)

## Mascot frames (reference image: the chosen white-background pose only, 1:1)

- **mascot-idle-blink** (ref idle-1): "Edit this image. Return the exact same image: identical character, identical pose, identical framing, size and position, identical pencil lines, colours and white background. The ONLY change: the bunny's eyes are gently closed, drawn as soft downward-curved closed eyelid lines in the same graphite pencil, like a calm blink. Everything else, including ears, mouth, cheeks, pencil, arms and feet, stays pixel-identical. No text."
- **mascot-idle-ear** (ref idle-1): "Edit this image. Return the exact same image: identical character, identical pose, identical framing, size and position, identical pencil lines, colours and white background. The ONLY change: the softly flopped ear (the bent ear on the right side of the image) is tilted slightly further down, drooping a little more, as in a small ear twitch. The upright ear, face, eyes, body, pencil, arms and feet stay pixel-identical. No text."
- **mascot-wave-blink** (ref wave-1) and **mascot-point-blink** (ref point-1): "Edit this image. Return the exact same image: identical character, identical pose, identical framing, size and position, identical pencil lines, colours and white background. The ONLY change: the bunny's eyes are gently closed, drawn as soft curved closed eyelid lines in the same graphite pencil, like a happy blink. Everything else, including the open smiling mouth, ears, cheeks, waving paw / pointing arm, pencil and feet, stays pixel-identical. No text."

## Theme cards (no reference, 1:1)

Shared style: "Style: simple hand-drawn dark graphite pencil line art only, clean confident outlines with slightly sketchy pencil texture, NO colour, NO fill, NO shading, NO hatching, just lines, like a simple colouring-book icon for kids aged 5 to 9. Flat solid pure white (#FFFFFF) background, completely empty, no paper texture, no ground line, no shadows. Subject(s) centred with generous margin, square composition. No text, no letters, no words."

- **theme-animals**: "Children's book illustration: a cute sitting kitten and a cute puppy side by side, both facing the viewer and smiling. … Big heads, small bodies, friendly faces."
- **theme-dinosaurs**: "Children's book illustration: one friendly smiling baby T-rex dinosaur standing, three-quarter view, tiny arms, big round head, happy eyes, long tail. … Original design, not resembling any existing cartoon character."
- **theme-vehicles**: "Children's book illustration: one little rounded cartoon car, side view, two windows, two round wheels, cute and simple, no logo, no brand, no licence plate. … no road … no numbers."
- **theme-monsters** (first prompt, discarded: it rendered a photo of an open colouring book): "Children's book illustration: one friendly fuzzy monster with a single big round eye, two small horns, a wide happy grin with two little teeth, short arms and legs, round fluffy body with a few fur tufts along the outline. Not scary at all, cute. Original design, not resembling any existing film or cartoon character. …"
- **theme-monsters-r2** (used): "Flat digital line-art illustration filling the whole canvas (not a photo, not a book, not a page mockup): one friendly fuzzy monster with a single big round eye, two small horns, a wide happy grin with two little teeth, short arms and legs, round fluffy body with a few fur tufts along the outline. Cute, not scary. Original design, not resembling any existing film or cartoon character. Style: simple hand-drawn dark graphite pencil line art only, NO colour, NO fill, NO shading, just lines, like a simple colouring-book icon for kids aged 5 to 9. The entire background is flat solid pure white (#FFFFFF) edge to edge, no paper, no book, no page edges, no shadows. Subject centred with generous margin, square composition. No text, no letters, no words."
- **theme-space**: "Children's book illustration: a cute little rocket flying diagonally upwards with a round window and small flame puffs, next to a ringed planet, plus two tiny four-point stars. … No text, no letters, no flags, no words."
- **theme-ocean**: "Children's book illustration: a cute little round fish and a friendly smiling octopus with curly tentacles side by side, plus three small bubbles. … Original designs, not resembling any existing cartoon character. … no sea floor …"

## Universal stickers (no reference, 1:1)

Template: "A single cute die-cut sticker of <SUBJECT>. Style: soft coloured-pencil shading with a soft graphite pencil outline, children's picture-book feel. The sticker has a thick even white sticker border all around the shape (die-cut outline). [The sticker is large, filling about 70% of the canvas.] Background: flat solid mid-grey (#808080) everywhere outside the white sticker border, completely uniform, no shadow, no texture, no gradient. Centred, square composition. No text, no letters, no words."
(The 70% line was added from rainbow onwards; star, heart and sun say "Sticker centred with generous margin".)

- **sticker-star**: a smiling yellow five-point star with rounded points, little rosy cheeks and a tiny happy face
- **sticker-heart**: a plump red-pink heart with a tiny happy face and a small white shine mark
- **sticker-sun**: a smiling sunny-yellow sun with rounded orange rays and rosy cheeks
- **sticker-rainbow**: a small arched rainbow with soft pastel red, orange, yellow, green, blue and purple bands, each end resting on a tiny fluffy white cloud
- **sticker-cloud**: a puffy soft-blue-tinted cloud with a tiny sleepy smile and rosy cheeks (style: "soft coloured-pencil shading in light sky blue")
- **sticker-flower**: a simple flower with five round pink petals, a yellow centre with a tiny happy face, a short green stem and two leaves
- **sticker-crown**: a small golden-yellow crown with three rounded points, each topped by a little ball, and three small coloured gems (red, blue, green) on the band
- **sticker-moon**: a pale-yellow crescent moon with a sleepy closed-eye smile and a rosy cheek, with one tiny star beside it inside the same sticker shape
- **sticker-balloon**: one round sky-blue party balloon with a small white shine mark, a little knot and a short curly string (border "including the string")
- **sticker-pencil**: a chunky yellow pencil standing diagonally, with a pink eraser, a silver band, a sharpened wooden tip with a graphite point, and a tiny happy face on its body giving a little thumbs-up with one small arm (+ "no logo")
- **sticker-paint-drop**: one plump teardrop-shaped paint drop in bright coral-orange with a white shine mark and a tiny happy face
- **sticker-sparkle**: a sparkle: one big four-point twinkle star in soft lilac-purple and pale yellow with two smaller four-point twinkles joined to it in one compact sticker shape

## Store screenshot backgrounds (no reference, 16:9, image_size 2K)

- **screenshot-bg-a** (discarded: a corner scribble read as "hi"): "A soft background texture for app store screenshots: warm cream paper (#FFF7EC) with subtle natural paper grain, and faint light-grey graphite pencil doodles of small stars, swirls, loops and tiny hearts scattered only around the outer edges and corners, leaving the large centre area calm and empty. Very low contrast, gentle, children's sketchbook feel. No characters, no animals, no text, no letters, no logos. Wide 16:9 composition."
- **screenshot-bg-a-r2** (used as screenshot-bg-1): same, doodles "small five-point stars, spirals, little loops and tiny hearts", plus "Only simple shapes: no handwriting, no scribbled words, no letters, no numbers, no signatures."
- **screenshot-bg-b** (screenshot-bg-2): "… faint pencil doodles in very light pastel coloured pencil (soft yellow, sky blue, coral) of little stars, spirals, wavy lines and dots scattered only along the top and bottom edges, leaving the centre calm and empty. …"
- **screenshot-bg-c** (screenshot-bg-3): "… a faint hand-drawn pencil border of tiny swirls, sparkles, stars and little clouds running around all four edges like a sketchbook frame, the centre calm and empty. Very low contrast light graphite …"

## Lesson stickers (60, one per lesson; `lessons/<lessonId>` in the manifest)

Reference images: `build/finals/<lessonId>.png` flattened onto white (the RGBA original has a transparent background), then `DOCS/scribbit-mascot-sheet.png` for style. 1:1. Two separate count-1 calls per lesson (`scribbit-lesson-<id>-a.png` / `-b.png`).

Template ({TITLE} from `tools/art/lesson-list.txt`, sometimes with a short subject note such as "a hot-air balloon with a basket"):
"Make a cute die-cut sticker of exactly the line drawing in the first reference image ({TITLE}): keep the same shapes, proportions, pose, face and every detail of that drawing, nothing added or removed. Colour it in with soft coloured pencils in friendly, natural, clearly visible colours that suit this subject, with a soft graphite pencil outline, in the hand-drawn coloured-pencil style of the second reference image (use the second image for style only, do not draw the bunny). Thick even white sticker border around the whole shape (die-cut outline). Flat solid mid-grey (#808080) background everywhere outside the white border, uniform, no shadow, no gradient. Sticker centred, filling about 75% of the square canvas. No text, no letters."

Variations:
- happy-cat (the pilot) said "friendly natural colours"; from chick onwards "friendly, natural, clearly visible colours that suit this subject"; monsters, space and ocean say "friendly, cheerful, clearly visible colours".
- Drawings with several separate parts (mama-and-baby, ringed-planet, star-friend, rocket-launch, little-fish): "One thick even white sticker border around the whole group as a single die-cut shape."
- sleepy-fox and sleepy-moon: "nothing else added, except leave out the small "z" sleep letter(s)", because the sticker must carry no text.
- friendly-ghost: "(a soft pale lilac or pale blue tint, not plain white)"; snow-yeti: "(icy pale blue fur with a warm face, not plain white)"; friendly-shark: "smiling and gentle, not scary".
- Vehicles and space: "no logos" added; school-bus "no words on the bus"; fire-truck/airplane/helicopter/tractor/train "no numbers"; astronaut "no flags, no patches"; moon-rover "the flag is a plain single colour with no national symbol".

Key settings for all 60: `--bg auto --tol 28 --pocket-tol 8 --min-pocket 300 --max 512`.
