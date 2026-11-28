"""Render the nine page cards (600x750 CSS px each) as one sheet, for cutting into cards/<slug>.png.
Run: python3 cards-src.py  -> cards.html; then shoot.sh screenshots and crops it."""
CARDS = [
 ("faith-in-mind", "Zen · a poem", "Faith in Mind", "Seng Ts’an · tr. Sheng-yen with Paul Kennedy", "1",
  "<p class='v'>The Supreme Way is not difficult<br>If only you do not pick and choose.<br>Neither love nor hate,<br>And you will clearly understand.</p>", None),
 ("shodoka", "Zen · a song", "Shodoka", "Yung-chia · tr. Aitken and Shimano", "1",
  "<p class='v'>There is the leisurely one,<br>Walking the Tao, beyond philosophy,<br>Not avoiding fantasy, not seeking truth.</p>", None),
 ("gateless-gate-mumonkan", "Zen · koans", "The Gateless Gate", "Wumen Huikai · tr. Katsuki Sekida", "Case 1",
  "<p>A monk asked Jōshū, “Has a dog the Buddha Nature?” Jōshū answered, <mark>“Mu.”</mark><sup>⁕</sup></p>",
  "Mumon calls this one word the front gate to Zen."),
 ("diamond", "Mahayana · a sutra", "The Diamond Sutra", "Tr. Thich Nhat Hanh", "1",
  "<p>This is what I heard one time when the Buddha was staying in the monastery in Anathapindika’s park in the Jeta Grove near Shravasti …</p>", None),
 ("diamond-red-pine", "Mahayana · a sutra", "The Diamond Sutra", "Tr. Red Pine", "1",
  "<p>Thus have I heard: Once the Bhagavan was dwelling near Shravasti at Anathapindada Garden in Jeta Forest …</p>", None),
 ("dhammapada", "Early Buddhism · verses", "Dhammapada", "Tr. Thanissaro Bhikkhu", "1",
  "<p class='v'><mark>Phenomena are<br>&emsp;preceded by the heart,<br>&emsp;ruled by the heart,<br>&emsp;made of the heart.</mark><sup>⁕</sup></p>",
  "The whole book rests on this pair of verses."),
 ("tao-te-ching", "Taoism · a classic", "Tao Te Ching", "Laozi · tr. James Legge", "1",
  "<p><span class='zh'>道可道，非常道。</span>The Tao that can be trodden is not the enduring and unchanging Tao.</p>", None),
 ("seneca-on-the-shortness-of-life", "Stoicism · an essay", "On the Shortness of Life", "Seneca · tr. John W. Basore", "1.3",
  "<p>It is not that we have a short space of time, but that we <mark>waste much of it</mark>.</p>", None),
 ("meditations", "Stoicism · a journal", "Meditations", "Marcus Aurelius · tr. Gregory Hays", "2.1",
  "<p>When you wake up in the morning, tell yourself: The people I deal with today will be meddling, ungrateful, arrogant …</p>",
  "Marcus is writing to himself, not to us."),
]
F = "../../../../assets/fonts/"
css = f"""
@import url("https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,300..700&family=Noto+Serif+TC:wght@400&display=swap");
@font-face {{ font-family: "Polyamine"; src: url("{F}Polyamine-Regular.woff2") format("woff2") }}
@font-face {{ font-family: "Restora"; src: url("{F}Restora-ExtraLight.woff2") format("woff2"); font-weight: 100 900 }}
@font-face {{ font-family: "Apfel Grotezk"; src: url("{F}ApfelGrotezk-Mittel.otf") format("opentype"); font-weight: 500 }}
:root {{ --ink:#3c586b; --ink2:#4b687b; --muted:#7c919d; --rule:#c9d3d9; --slate:#5a7a8f; --accent:#ee8a70; --accent-ink:#c45a3e; --hair:#e4b5a3 }}
body {{ margin:0; background:#ece9e4; width:1800px }}
.sheet {{ display:grid; grid-template-columns: repeat(3, 600px) }}
.card {{ box-sizing:border-box; width:600px; height:750px; background:#f6f4f0; display:flex; flex-direction:column; gap:10px; padding:0 48px 44px; color:var(--slate); overflow:hidden; position:relative }}
.card img {{ width:calc(100% + 96px); margin:0 -48px 18px; height:300px; object-fit:cover; mix-blend-mode:multiply; display:block }}
.kind {{ font:500 15px/1.2 "Apfel Grotezk", system-ui, sans-serif; letter-spacing:.09em; text-transform:uppercase; color:var(--accent-ink) }}
.title {{ font:400 50px/1 "Polyamine", Georgia, serif; color:var(--slate); text-wrap:balance }}
.by {{ font:300 22px/1.25 "Restora", Georgia, serif; color:var(--slate) }}
.body {{ position:relative; margin-top:14px; padding-top:18px; border-top:1px solid var(--rule); font:400 21px/1.5 "Bricolage Grotesque", system-ui, sans-serif; color:var(--ink) }}
.body p {{ margin:0 }}
.body .v {{ font:300 25px/1.45 "Restora", Georgia, serif }}
.body .zh {{ display:block; font:400 24px/1.4 "Noto Serif TC", serif; color:var(--ink2); margin-bottom:6px; letter-spacing:.08em }}
.n {{ position:absolute; right:0; top:-12px; transform:translateY(-100%); font:500 14px/1 "Apfel Grotezk", sans-serif; letter-spacing:.08em; color:var(--accent-ink) }}
mark {{ background:rgba(238,138,112,.22); color:inherit }}
sup {{ color:var(--accent-ink) }}
.note {{ margin-top:auto; font:400 16px/1.4 "Bricolage Grotesque", sans-serif; color:var(--ink2); border-left:2px solid var(--hair); padding-left:14px }}
"""
out = ["<!doctype html><meta charset=utf-8><style>", css, "</style><div class=sheet>"]
for slug, kind, title, by, n, text, note in CARDS:
    out.append(f'<div class=card><img src="../../../../assets/images/{slug}.jpg"><span class=kind>{kind}</span>'
               f'<span class=title>{title}</span><span class=by>{by}</span><div class=body><span class=n>{n}</span>{text}</div>'
               + (f'<div class=note><sup>⁕</sup> {note}</div>' if note else "") + "</div>")
out.append("</div>")
open("cards.html", "w").write("".join(out))
open("cards.txt", "w").write("\n".join(c[0] for c in CARDS))
