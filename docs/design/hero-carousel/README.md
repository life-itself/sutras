# Home hero options (2026-11-28)

Mockups only; nothing here is live. Comparison page: https://claude.ai/artifact/DEKzKMFRtmxapZLy2Ft7vf

- A `a-live.html`: the live hero (cropped Sesshū), baseline.
- B `b-tao.html`: the Tao Te Ching leaf as the hero image.
- C `c-cards.html` (frozen) / `c-cards-live.html` (moving): a slow carousel of page cards in the site's type. Recommended.
- C2 `c2-shots.html`: the same carousel with shrunk live-page screenshots (`pages/`). Not recommended.

Rebuild: `curl -s https://sutras.lifeitself.org/ > live-home.html && python3 build.py`. Screenshots in `shots/` (1440×900, 390×844), from the Playwright headless shell with scripts stripped. Bead: sutras-wof.

- `hyperframes/`: round 2, the HyperFrames ring as a home-page band (covers / covers with names), drag to turn. See its README.
