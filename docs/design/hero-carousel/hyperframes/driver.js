/* A standalone driver for the HyperFrames circle carousels (rig.js), for a web page rather than a video.
   HyperFrames renders a 6 s clip on a paused GSAP timeline; here one requestAnimationFrame loop calls the
   rig's pose maths with an ever-growing clock, so the carousel runs indefinitely without a seam.
   Two paces: "reference" is the block's own timing (fast-slow-fast swings); "calm" holds, then glides
   the ring forward one card. Cards are links; the front card (largest) is named in a caption.
   Paused on hover and focus, off screen, and still under prefers-reduced-motion. */
(function (global) {
  "use strict";
  const COMP = { width: 3840, height: 2160 };
  const REDUCED = global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // the circle path shared by circle-3 and text-circle-1 (radius 648 in a 3840 x 2160 composition)
  const CIRCLE = [
    { p: [2284.474, 432], in: [-357.877, 0], out: [357.877, 0] },
    { p: [2932.474, 1080], in: [0, -357.877], out: [0, 357.877] },
    { p: [2284.474, 1728], in: [357.877, 0], out: [-357.878, 0] },
    { p: [1636.474, 1080], in: [0, 357.877], out: [0, -357.877] },
  ];
  // "Move Carousel" keyframes, identical in circle-3 and text-circle-1
  const MOVE = [
    { time: 0, value: 0, flags: "02020000", easeIn: { speed: 0, influence: 0.333333 }, easeOut: { speed: 238.51658, influence: 0.124734 } },
    { time: 1.51667, value: 75.5, flags: "02020000", easeIn: { speed: 563.152726, influence: 0.063927 }, easeOut: { speed: 0, influence: 0.333333 } },
  ];
  const easeInOutCubic = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

  function mount(root, o) {
    const R = global.CarouselRig;
    const ctl = Object.assign({}, o.controls);
    const n = o.cards.length;
    const cx = COMP.width / 2, cy = COMP.height / 2;
    const path = R.buildPath(CIRCLE, true, 64, [cx, cy]);
    const drive = R.chainedDrive(MOVE, "accumulate");
    const slot = ctl.spacing / 100 / n; // the ring's travel for one card

    root.classList.add("hfc");
    if (REDUCED) root.classList.add("is-still");
    const scaler = document.createElement("div");
    scaler.className = "hfc-scaler";
    root.appendChild(scaler);

    let below = null, above = null;
    if (o.word) {
      [below, above] = ["below", "above"].map((cls) => {
        const d = document.createElement("div");
        d.className = "hfc-word hfc-word-" + cls;
        d.style.fontSize = o.word.size + "px";
        d.textContent = o.word.text;
        d.setAttribute("aria-hidden", "true");
        return d;
      });
      scaler.appendChild(below);
    }
    const els = o.cards.map((c, i) => {
      const k = o.fitBox / Math.max(c.w, c.h);
      const w = c.w * k, h = c.h * k;
      const a = document.createElement("a");
      a.className = "hfc-card";
      a.href = c.href;
      a.target = "_blank";
      a.rel = "noopener";
      a.setAttribute("aria-label", c.title + ", " + c.kind);
      a.style.cssText = `width:${w}px;height:${h}px;margin-left:${-w / 2}px;margin-top:${-h / 2}px;--d:${(i * 0.06).toFixed(2)}s`;
      const img = document.createElement("img");
      img.src = c.src;
      img.alt = "";
      img.decoding = "async";
      a.appendChild(img);
      scaler.appendChild(a);
      return a;
    });
    if (above) scaler.appendChild(above);

    let pace = o.pace || "calm";
    const P = o.calm || { hold: 4.2, glide: 1.6 };
    function moveAt(t) {
      if (pace === "reference") return { manual: ctl.moveCarousel + drive.at(t), u: (ctl.speed / 1000) * t };
      const step = P.hold + P.glide, k = Math.floor(t / step), r = t - k * step;
      const f = r < P.hold ? 0 : easeInOutCubic((r - P.hold) / P.glide);
      return { manual: ctl.moveCarousel + (k + f) * slot * 100, u: 0 };
    }
    let front = -1, lastKey = null, nudge = 0, nudgeTo = 0; // nudge: Previous/Next, in cards
    function render(t, force) {
      const m = moveAt(t);
      const key = pace === "calm" ? m.manual.toFixed(4) + "|" + nudge.toFixed(4) : null;
      if (!force && key && key === lastKey) return; // resting between glides: nothing to redraw
      lastKey = key;
      const c = Object.assign({}, ctl, { moveCarousel: m.manual + nudge * slot * 100 });
      const poses = R.pathRig(path, c, COMP, n, m.u);
      let best = 0;
      for (let i = 0; i < n; i++) {
        const p = poses[i];
        els[i].style.transform = `translate3d(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px,0) scale(${Math.max(p.scale, 0).toFixed(4)})`;
        els[i].style.zIndex = String(10 + Math.round(p.depth * 1000));
        els[i].style.visibility = p.scale <= 0.01 ? "hidden" : "visible";
        if (p.scale > poses[best].scale) best = i;
      }
      if (above) above.style.zIndex = "2000";
      if (best !== front) {
        front = best;
        els.forEach((e, i) => e.classList.toggle("is-front", i === best));
        if (o.caption) o.caption(o.cards[best]);
      }
    }

    function fit() {
      const W = root.clientWidth, H = root.clientHeight;
      const s = Math.min(W / o.crop.w, H / o.crop.h);
      const ox = cx + (o.crop.dx || 0), oy = cy + (o.crop.dy || 0);
      scaler.style.transform = `translate(${(W / 2 - ox * s).toFixed(2)}px,${(H / 2 - oy * s).toFixed(2)}px) scale(${s.toFixed(5)})`;
    }
    fit();
    if (global.ResizeObserver) new ResizeObserver(fit).observe(root);

    // the clock advances only while on screen, the tab is visible, nothing holds it and motion is allowed;
    // a Previous/Next nudge animates even while the clock is held
    let t = o.start || 0, last = null, raf = 0, visible = true, hover = false, focus = false, paused = !!REDUCED;
    const running = () => visible && !hover && !focus && !paused && !document.hidden;
    function frame(now) {
      raf = 0;
      if (running() && last != null) t += Math.min((now - last) / 1000, 0.1);
      last = now;
      if (Math.abs(nudgeTo - nudge) > 1e-3) nudge += (nudgeTo - nudge) * 0.12; else nudge = nudgeTo;
      render(t);
      schedule();
    }
    function schedule() {
      const moving = running() || Math.abs(nudgeTo - nudge) > 0;
      if (!moving) { last = null; return; }
      if (!raf) raf = requestAnimationFrame(frame);
    }
    const on = (ev, f) => root.addEventListener(ev, () => { f(); schedule(); });
    on("pointerenter", () => (hover = true));
    on("pointerleave", () => (hover = false));
    on("focusin", () => (focus = true));
    on("focusout", () => (focus = false));
    document.addEventListener("visibilitychange", schedule);
    if (global.IntersectionObserver)
      new IntersectionObserver((es) => { visible = es[0].isIntersecting; schedule(); }).observe(root);
    if (global.matchMedia) global.matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", (e) => { paused = e.matches; schedule(); });
    render(t, true);
    requestAnimationFrame(() => root.classList.add("is-in"));
    schedule();
    return {
      setPace(p) { pace = p; t = 0; render(t, true); },
      seek(s) { t = s; render(t, true); },
      step(d) { nudgeTo += d; schedule(); },
      toggle() { paused = !paused; schedule(); return paused; },
      get paused() { return paused; },
    };
  }
  global.HFCarousel = { mount };
})(window);
