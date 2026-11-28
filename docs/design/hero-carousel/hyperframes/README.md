# Home ring: HyperFrames circle carousel (2026-11-28)

A mockup only; nothing here is on the site. Artifact: https://claude.ai/artifact/SNXHBCJbUGsnUF6DRDqi35 (bead sutras-wof). Rufus pointed at HyperFrames' Circle Carousel 3 (https://hyperframes.heygen.com/catalog/blocks/carousel-circle-3).

Round 2 (Rufus: covers lead, far less text, direct manipulation): the ring is a band on the home page between the hero and the catalogue. A: the nine pictures. B: the picture plus title and author. Slow continuous drift; drag (mouse, touch) turns it 1:1 with inertia; horizontal wheel turns it; hover stops it; the caption names the front card, or the one under the pointer; click opens the text, a drag never does; Tab and the arrow keys bring a card to the front, Enter opens it; reduced motion: no drift or inertia.

- `rig.js`: HyperFrames' `CarouselRig`, copied verbatim from `registry/blocks/carousel-circle-3` (HeyGen, Apache 2.0).
- `driver.js`: ours. One number (`pos`, turns of the ring) moved only by drift, drag, wheel or keyboard.
- `page.src.html` + `build.py` → `index.html` (the Artifact: fonts and scripts inlined, images at `img/` and `cards/`) and `preview.html` (open locally).
- `cards-src.py` → `cards.html`: B's nine cards (600×750). Screenshot at 1800×2250 and cut 3×3 into `cards/<slug>.jpg`, e.g. `python3 cards-src.py | while read s; do …; done` (zsh doesn't split an unquoted list).
- `verify.js`: the interaction check (playwright-core with the local Chromium): drift rate, hover hold, drag 1:1, drag doesn't open, click opens, wheel, arrows + Enter, version B, 390 px, touch drag, vertical swipe.

Round 1's jumpiness: the "calm" pace held still 4.2 s then glided a card in 1.6 s, and the clock froze while the pointer or focus was on the ring (a clicked button kept focus), so motion started on its own later; changing pace reset the clock to 0 and snapped the ring back.
