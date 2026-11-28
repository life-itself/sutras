"""Build the carousel mockup page.
  python3 build.py   -> index.html (the Artifact page: fonts and scripts inlined; images at img/ and cards/)
                        preview.html (the same, for opening locally: images from the repo's assets/images)
Page cards: python3 cards-src.py, screenshot cards.html at 1800x2250 and cut into cards/<slug>.jpg (see README)."""
import base64, pathlib
here = pathlib.Path(__file__).parent
fonts = here / "../../../../assets/fonts"
def face(family, file, fmt, extra=""):
    b = base64.b64encode((fonts / file).read_bytes()).decode()
    return f'@font-face {{ font-family: "{family}"; src: url(data:font/{fmt};base64,{b}) format("{ "woff2" if fmt=="woff2" else "opentype"}"); font-display: swap; {extra} }}\n'
FONTS = (face("Polyamine", "Polyamine-Regular.woff2", "woff2", "font-weight: 400;")
         + face("Restora", "Restora-ExtraLight.woff2", "woff2", "font-weight: 100 900;")
         + face("Apfel Grotezk", "ApfelGrotezk-Regular.otf", "otf", "font-weight: 400;")
         + face("Apfel Grotezk", "ApfelGrotezk-Mittel.otf", "otf", "font-weight: 500;"))
CTA = ('<p class="cta"><a href="https://sutras.lifeitself.org/#texts" target="_blank" rel="noopener">See the texts</a></p>'
       '<p class="begin"><span>Or begin with</span> <a href="https://sutras.lifeitself.org/diamond-red-pine" target="_blank" rel="noopener">The Diamond Sutra</a> '
       '<a href="https://sutras.lifeitself.org/dhammapada" target="_blank" rel="noopener">Dhammapada</a> '
       '<a href="https://sutras.lifeitself.org/seneca-on-the-shortness-of-life" target="_blank" rel="noopener">Seneca</a></p>')
HERO_TEXT = '<div class="hero-text"><p class="name">Sutras</p><p class="tag">A library of wisdom texts</p>' + CTA + '</div>'
JS = (here / "rig.js").read_text() + "\n" + (here / "driver.js").read_text()
src = (here / "page.src.html").read_text()
page = (src.replace("{{FONTS}}", FONTS).replace("{{HERO_TEXT}}", HERO_TEXT).replace("{{CTA}}", CTA).replace("{{JS}}", JS))
(here / "index.html").write_text(page.replace("{{IMG}}", "img/").replace("{{CARDS}}", "cards/"))
(here / "preview.html").write_text('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
    + page.replace("{{IMG}}", "../../../../assets/images/").replace("{{CARDS}}", "cards/"))
print("ok", len(page) // 1024, "KB")
