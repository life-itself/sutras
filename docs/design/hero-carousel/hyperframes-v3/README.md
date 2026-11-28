# Sutras ring v3 (2026-11-28)

Mockup. Live from 2026-11-29 as `ring.html` (built by `scripts/ring/build.py`), faster (drift 0.035 turns/s, was 0.02) and below the hero. Artifact: https://claude.ai/artifact/LywgCuWrRQtm7dAaQo4SK5 (bead sutras-wof). Earlier rounds keep their own folders and pages: `../hyperframes-v1/`, `../hyperframes/` (v2).

- Version B only: picture, title and author (cards from `cards-src.py`, as v2).
- Framing and size from v1's B: circle-3 controls with spacing 70 (cards bunched as in HyperFrames' reference), size by depth 140/50, depth angle −6, card scale 62, fitBox 1500, crop 2000 square (dy 40), in a square stage up to 640 px.
- Handling from v2 (`driver.js`): drift, drag 1:1 with inertia, horizontal wheel, hover holds, click opens and a drag never does, Tab and arrows bring a card to the front, Enter opens it. No instruction text, no version switch.
- Spacing 70 leaves a gap in the ring; drag, wheel and keys still turn it predictably (the gap just travels round), so v1's 70 is kept.
- `verify.js`: 12 checks pass (drift, hover hold, drag 1:1, drag doesn't open, click opens, wheel, arrows + Enter, 390 px, touch drag, vertical swipe).
- Build: `python3 build.py` → `index.html` (Artifact) and `preview.html` (local).
