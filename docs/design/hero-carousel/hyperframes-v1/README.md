# Hero carousel: HyperFrames circle carousel (2026-11-28)

A mockup only; nothing here is on the site. Rufus pointed at HyperFrames' Circle Carousel 3 (https://hyperframes.heygen.com/catalog/blocks/carousel-circle-3) for the home hero. Artifact: https://claude.ai/artifact/SNXHBCJbUGsnUF6DRDqi35 (bead sutras-wof).

- `rig.js`: HyperFrames' `CarouselRig` (path sampling, pose maths, keyframe drives), copied verbatim from `registry/blocks/carousel-circle-3` (HeyGen, Apache 2.0).
- `driver.js`: ours. Runs the rig in a page rather than a video: one requestAnimationFrame clock with no seam, two paces ("calm" holds then glides one card; "reference" is the block's own swings), cards as links, the front card named in a caption, Previous / Pause / Next, paused on hover, focus, off screen and under reduced motion.
- `page.src.html` + `build.py` → `index.html` (the Artifact: fonts and scripts inlined, images at `img/` and `cards/`) and `preview.html` (open locally; `?t=5` freezes at 5 s for screenshots).
- `cards-src.py` → `cards.html`: the nine opening-page cards (600×750). Screenshot at 1800×2250 with the Playwright headless shell and cut into `cards/<slug>.jpg` (3×3 grid, shelf order).
- Variants: A covers, B opening pages (recommended), C the name "Sutras" woven through the ring (from the text-circle blocks).
