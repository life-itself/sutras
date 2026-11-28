"""Render the nine name cards for version B (600x750 CSS px each): the shelf picture, then title and author, nothing else.
Run: python3 cards-src.py -> cards.html; screenshot at 1800x2250 (3x3, shelf order) and cut into cards/<slug>.jpg (see README)."""
CARDS = [
 ("faith-in-mind", "Faith in Mind", "Seng Ts’an"),
 ("shodoka", "Shodoka", "Yung-chia"),
 ("gateless-gate-mumonkan", "The Gateless Gate", "Wumen Huikai"),
 ("diamond", "The Diamond Sutra", "translated by Thich Nhat Hanh"),
 ("diamond-red-pine", "The Diamond Sutra", "translated by Red Pine"),
 ("dhammapada", "Dhammapada", "the Buddha"),
 ("tao-te-ching", "Tao Te Ching", "Laozi"),
 ("seneca-on-the-shortness-of-life", "On the Shortness of Life", "Seneca"),
 ("meditations", "Meditations", "Marcus Aurelius"),
]
F = "../../../../assets/fonts/"
css = f"""
@font-face {{ font-family: "Polyamine"; src: url("{F}Polyamine-Regular.woff2") format("woff2") }}
@font-face {{ font-family: "Restora"; src: url("{F}Restora-ExtraLight.woff2") format("woff2"); font-weight: 100 900 }}
body {{ margin:0; background:#ece9e4; width:1800px }}
.sheet {{ display:grid; grid-template-columns: repeat(3, 600px) }}
.card {{ box-sizing:border-box; width:600px; height:750px; background:#f6f4f0; display:flex; flex-direction:column; align-items:center; text-align:center; padding:0 40px; color:#5a7a8f; overflow:hidden }}
.card img {{ width:calc(100% + 80px); margin:0 -40px; height:490px; object-fit:cover; mix-blend-mode:multiply; display:block; flex:none }}
.text {{ flex:1; display:flex; flex-direction:column; justify-content:center; gap:14px }}
.title {{ font:400 52px/1 "Polyamine", Georgia, serif; text-wrap:balance }}
.by {{ font:300 28px/1.2 "Restora", Georgia, serif }}
"""
out = ["<!doctype html><meta charset=utf-8><style>", css, "</style><div class=sheet>"]
for slug, title, by in CARDS:
    out.append(f'<div class=card><img src="../../../../assets/images/{slug}.jpg"><div class=text><span class=title>{title}</span><span class=by>{by}</span></div></div>')
out.append("</div>")
open("cards.html", "w").write("".join(out))
print("\n".join(c[0] for c in CARDS))
