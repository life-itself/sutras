"""Build ring.html (the turning ring of texts on the home page) at the site root.
  python3 scripts/ring/build.py
Sources: page.src.html (page and texts list), rig.js (HyperFrames CarouselRig, Apache 2.0, verbatim) and driver.js (ours).
Cards: assets/images/ring/<slug>.jpg (600x750, made for ring v3; see docs/design/hero-carousel/hyperframes-v3/README.md).
To add a text: add a card image and a row to T in page.src.html, then rebuild."""
import pathlib
here = pathlib.Path(__file__).parent
js = (here / "rig.js").read_text() + "\n" + (here / "driver.js").read_text()
page = (here / "page.src.html").read_text().replace("{{JS}}", js)
out = here / "../../ring.html"
out.write_text(page)
print("ok", out.resolve(), len(page) // 1024, "KB")
