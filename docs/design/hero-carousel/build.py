"""Build the hero mockups (A live baseline, B Tao Te Ching image, C page-card carousel, C2 page screenshots).

Run from this folder: python3 build.py  (needs live-home.html: curl -s https://sutras.lifeitself.org/ > live-home.html)
Each output is the live home page with scripts stripped (so Next.js hydration doesn't wipe the edit),
a <base> so the site's CSS, fonts and images load, and the hero swapped for the variant.
"""
import re

src = open("live-home.html").read()
src = re.sub(r"<script\b.*?</script>", "", src, flags=re.S)
src = src.replace("<head>", '<head><base href="https://sutras.lifeitself.org/">', 1)
i = src.index('<div class="sd-hero">')
j = src.index('<div class="rs rs-home"')
LIVE_HERO = src[i:j]

CTA = ('<p class="sd-cta"><a href="#texts">See the texts</a></p>'
       '<p class="sd-begin">Or begin with <a href="/diamond-red-pine">the Diamond Sutra</a>, '
       '<a href="/dhammapada">the Dhammapada</a> or <a href="/seneca-on-the-shortness-of-life">Seneca</a></p>')
NAME = '<p class="sd-name">Sutras</p><p class="sd-tag">a library of wisdom texts</p>'


def page(hero, css, out):
    h = src[:i] + hero + src[j:]
    h = h.replace("</head>", "<style>" + css + "</style></head>")
    open(out, "w").write(h)


# A: the live page as it is now
page(LIVE_HERO, "", "a-live.html")

# B: the Tao Te Ching leaf, wide, beside the name
B_HERO = ('<div class="sd-hero mk-b"><img src="/assets/images/tao-te-ching.jpg" alt="" width="900" height="568">'
          '<div>' + NAME + CTA + '</div></div>\n')
B_CSS = """
.sd-hero.mk-b { max-width: 1280px; gap: clamp(32px, 4vw, 64px) }
.sd-hero.mk-b img { height: auto; width: min(52vw, 760px); max-width: none; max-height: 62svh; object-fit: contain }
@media (max-width: 700px) { .sd-hero.mk-b img { width: 100%; max-width: 360px } }
"""
page(B_HERO, B_CSS, "b-tao.html")

# C: a stack of page cards, each a miniature of the text's own page, crossfading
CARDS = [
    dict(slug="dhammapada", img="dhammapada.jpg", kind="Early Buddhism · verses", title="Dhammapada",
         by="Translated by Thanissaro Bhikkhu", n="1",
         text="<p class='v'><mark>Phenomena are<br>&emsp;&emsp;preceded by the heart,<br>&emsp;&emsp;ruled by the heart,<br>&emsp;&emsp;made of the heart.</mark><sup>⁕</sup></p>",
         note="The whole book rests on this: what you meet is shaped by the state you meet it in."),
    dict(slug="diamond-red-pine", img="diamond-red-pine.jpg", kind="Mahayana · a sutra", title="The Diamond Sutra",
         by="Translated by Red Pine", n="1",
         text="<p>Thus have I heard: Once the Bhagavan was dwelling near Shravasti at Anathapindada Garden in Jeta Forest together with the full assembly of 1250 bhikshus and a great many fearless bodhisattvas.</p>"),
    dict(slug="seneca-on-the-shortness-of-life", img="seneca-on-the-shortness-of-life.jpg", kind="Stoicism · an essay",
         title="On the Shortness of Life", by="Seneca · translated by John W. Basore", n="1",
         text="<p>It is not that we have a short space of time, but that we waste much of it.</p>"),
    dict(slug="tao-te-ching", img="tao-te-ching.jpg", kind="Taoism · a classic", title="Tao Te Ching",
         by="Laozi · translated by James Legge", n="1",
         text="<p>The Tao that can be trodden is not the enduring and unchanging Tao. The name that can be named is not the enduring and unchanging name.</p>"),
    dict(slug="faith-in-mind", img="faith-in-mind.jpg", kind="Zen · a poem", title="Faith in Mind",
         by="Translated by Master Sheng-yen", n="1",
         text="<p class='v'>The Supreme Way is not difficult<br>If only you do not pick and choose.<br>Neither love nor hate,<br>And you will clearly understand.</p>"),
]


def card(c, k):
    note = f'<aside class="mk-note"><sup>⁕</sup> {c["note"]}<span>Editors</span></aside>' if c.get("note") else ""
    return (f'<a class="mk-card" href="/{c["slug"]}" style="--k:{k}">'
            f'<img src="/assets/images/{c["img"]}" alt="">'
            f'<span class="mk-kind">{c["kind"]}</span><span class="mk-title">{c["title"]}</span>'
            f'<span class="mk-by">{c["by"]}</span>'
            f'<span class="mk-body"><span class="mk-n">{c["n"]}</span>{c["text"]}</span>{note}</a>')


N = len(CARDS)
DOTS = ('<span class="mk-dots">' + "".join(f'<i style="--k:{k}"></i>' for k in range(N)) + "</span>"
        '<span class="mk-ctl"><a href="#">Previous</a><span>1 of ' + str(N) + '</span><a href="#">Next</a></span>')
C_HERO = ('<div class="sd-hero mk-c"><div class="mk-text">' + NAME + CTA + '</div>'
          '<div class="mk-stack">' + "".join(card(c, k) for k, c in enumerate(CARDS)) + DOTS + '</div></div>\n')

# Motion: each card holds 7s then crossfades (1.2s) and rises 10px; the next card waits behind, offset
# up-right and faded, so a second page is always visible. Pure CSS, one cycle = N x 7s; paused on hover,
# still under prefers-reduced-motion (first card only). For the screenshot the animation is frozen at t=0.
STEP = 7
C_CSS = f"""
.sd-hero.mk-c {{ max-width: 1200px; gap: clamp(40px, 6vw, 112px) }}
.mk-stack {{ position: relative; width: min(34vw, 420px); aspect-ratio: 4 / 4.7; flex: none }}
.mk-card {{ position: absolute; inset: 0; display: flex; flex-direction: column; gap: 6px; padding: 26px 30px 28px; background: #f3f1ed;
  box-shadow: 0 1px 2px rgba(60,88,107,.06), 0 10px 28px -16px rgba(60,88,107,.18); color: var(--sd-slate); text-decoration: none; overflow: hidden;
  opacity: 0; animation: mk-cycle {N*STEP}s linear infinite; animation-delay: calc(var(--k) * {STEP}s - {STEP+1}s) }}
.mk-stack:hover .mk-card, .mk-stack:hover .mk-dots i {{ animation-play-state: paused }}
.mk-card img {{ max-width: none; width: calc(100% + 60px); margin: -26px -30px 14px; height: 38%; object-fit: cover; mix-blend-mode: multiply }}
.mk-kind {{ font-family: var(--sd-label); font-weight: 500; font-size: 10.5px; letter-spacing: .08em; text-transform: uppercase; color: var(--sd-accent-ink) }}
.mk-title {{ font-family: var(--sd-title); font-size: 30px; line-height: 1; color: var(--sd-slate) }}
.mk-by {{ font-family: var(--sd-voice); font-weight: 300; font-size: 15px; color: var(--sd-slate) }}
.mk-body {{ position: relative; margin-top: 14px; padding-top: 14px; border-top: 1px solid var(--sd-rule); font-family: var(--sd-text); font-size: 14px; line-height: 1.55; color: var(--sd-ink) }}
.mk-body p {{ margin: 0 }}
.mk-body .v {{ font-family: var(--sd-voice); font-size: 16px; line-height: 1.5 }}
.mk-body mark {{ background: rgba(238,138,112,.16); color: inherit }}
.mk-body sup, .mk-note sup {{ color: var(--sd-accent-ink) }}
.mk-n {{ position: absolute; left: -20px; top: 14px; font-family: var(--sd-voice); font-size: 14px; color: var(--sd-muted) }}
.mk-note {{ margin-top: auto; font-family: var(--sd-text); font-size: 11.5px; line-height: 1.45; color: var(--sd-ink2); border-left: 1px solid var(--sd-hair); padding-left: 10px }}
.mk-note span {{ display: block; font-size: 9.5px; letter-spacing: .08em; text-transform: uppercase; color: var(--sd-muted); margin-top: 2px }}
.mk-ctl {{ position: absolute; left: 0; right: 0; bottom: -40px; display: flex; gap: 18px; justify-content: center; font-family: var(--sd-label); font-size: 12.5px; color: var(--sd-muted) }}
.mk-ctl a {{ color: var(--sd-slate); text-decoration: underline; text-decoration-color: var(--sd-rule); text-underline-offset: 3px }}
.mk-dots {{ display: none !important; position: absolute; left: 0; right: 0; bottom: -28px; gap: 8px; justify-content: center }}
.mk-dots i {{ width: 5px; height: 5px; border-radius: 50%; background: var(--sd-rule); animation: mk-dot {N*STEP}s linear infinite; animation-delay: calc(var(--k) * {STEP}s - {STEP+1}s) }}
/* one card's life over the cycle: waiting behind (offset, faint), front, then fading up and away */
@keyframes mk-cycle {{
  0% {{ opacity: .3; transform: translate(18px, -16px) scale(.98); z-index: 1 }}
  {100/N*0.83:.2f}% {{ opacity: .3; transform: translate(18px, -16px) scale(.98); z-index: 1 }}
  {100/N:.2f}% {{ opacity: 1; transform: none; z-index: 2 }}
  {200/N*0.915:.2f}% {{ opacity: 1; transform: none; z-index: 2 }}
  {200/N:.2f}% {{ opacity: 0; transform: translateY(-10px); z-index: 2 }}
  100% {{ opacity: 0; z-index: 0 }}
}}
@keyframes mk-dot {{ 0%, {100/N:.2f}% {{ background: var(--sd-rule) }} {100/N+.01:.2f}%, {200/N:.2f}% {{ background: var(--sd-accent) }} {200/N+.01:.2f}%, 100% {{ background: var(--sd-rule) }} }}
@media (prefers-reduced-motion: reduce) {{ .mk-card {{ animation: none }} .mk-card[style*="--k:0"] {{ opacity: 1 }} }}
.mk-freeze .mk-card, .mk-freeze .mk-dots i {{ animation-play-state: paused }}
@media (max-width: 700px) {{
  .sd-hero.mk-c {{ gap: 36px }}
  .mk-stack {{ width: min(78vw, 300px); aspect-ratio: 4 / 4.6 }}
  .mk-card {{ padding: 18px 22px 20px; text-align: left }}
  .mk-card img {{ max-width: none; width: calc(100% + 44px); margin: -18px -22px 10px; height: 30% }}
  .mk-title {{ font-size: 24px }} .mk-note {{ display: none }}
}}
"""
page(C_HERO.replace('class="sd-hero mk-c"', 'class="sd-hero mk-c mk-freeze"'), C_CSS, "c-cards.html")
page(C_HERO, C_CSS, "c-cards-live.html")  # the moving one, for opening in a browser

# C2: the same stack, each card a screenshot of the text's own live page (top of page)
def card2(c, k):
    return (f'<a class="mk-card mk-shot" href="/{c["slug"]}" style="--k:{k}">'
            f'<img src="file:///Users/rgrp/src/life-itself/sutras/docs/design/hero-carousel/pages/{c["slug"]}.png" alt=""></a>')


C2_HERO = ('<div class="sd-hero mk-c mk-freeze"><div class="mk-text">' + NAME + CTA + '</div>'
           '<div class="mk-stack">' + "".join(card2(c, k) for k, c in enumerate(CARDS)) + DOTS + '</div></div>\n')
C2_CSS = C_CSS + """
.mk-card.mk-shot { padding: 0 } .mk-card.mk-shot img { width: 100%; height: 100%; margin: 0; object-fit: cover; object-position: top; mix-blend-mode: normal }
.mk-stack { aspect-ratio: 1280 / 900; width: min(40vw, 520px) }
@media (max-width: 700px) { .mk-stack { width: min(84vw, 320px); aspect-ratio: 1280 / 900 } }
"""
page(C2_HERO, C2_CSS, "c2-shots.html")
