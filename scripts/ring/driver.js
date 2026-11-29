/* A direct-manipulation driver for the HyperFrames circle carousel (rig.js), for a web page rather than a video.
   The ring has one number, `pos` (turns of the circle). Nothing else moves it:
   - idle: a slow continuous drift (no steps, no swings), easing to a stop while the pointer is over the ring;
   - drag (mouse or touch): pos follows the pointer 1:1 at the front of the ring; on release, gentle inertia
     that eases back into the drift;
   - horizontal wheel / trackpad: turns the ring by the scroll distance;
   - keyboard: cards are links; Tab or the arrow keys move focus and bring the focused card to the front;
     Enter opens it.
   A click opens the card's text; a drag (pointer moved more than a few pixels) never does.
   Under prefers-reduced-motion there is no drift and no inertia; dragging still works. */
(function (global) {
  "use strict";
  const COMP = { width: 3840, height: 2160 };
  const RADIUS = 648; // of the circle path, in composition px
  const CIRCLE = [
    { p: [2284.474, 432], in: [-357.877, 0], out: [357.877, 0] },
    { p: [2932.474, 1080], in: [0, -357.877], out: [0, 357.877] },
    { p: [2284.474, 1728], in: [357.877, 0], out: [-357.878, 0] },
    { p: [1636.474, 1080], in: [0, 357.877], out: [0, -357.877] },
  ];
  const wrap01 = (x) => ((x % 1) + 1) % 1;
  const ease = (dt, tau) => 1 - Math.exp(-dt / tau);
  const mq = global.matchMedia ? global.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };

  function mount(root, o) {
    const R = global.CarouselRig;
    const ctl = Object.assign({}, o.controls);
    const n = o.cards.length;
    const cx = COMP.width / 2, cy = COMP.height / 2;
    const path = R.buildPath(CIRCLE, true, 64, [cx, cy]);
    const spc = ctl.spacing / 100, slot = spc / n;
    const DRIFT = o.drift == null ? 0.02 : o.drift; // turns per second
    let reduced = mq.matches;

    // where on the circle a card is largest: the front
    let frontPct = 0, best = -Infinity;
    for (let k = 0; k < 720; k++) {
      const pct = k / 720, q = path.pointOnPath(pct), a = (ctl.depthAngle || 0) * Math.PI / 180;
      const pr = (q[0] - cx) * Math.sin(a) + (q[1] - cy) * Math.cos(a);
      if (pr > best) { best = pr; frontPct = pct; }
    }

    root.classList.add("hfc");
    const scaler = document.createElement("div");
    scaler.className = "hfc-scaler";
    root.appendChild(scaler);
    // cards are sized in screen px (comp size x fit scale), not drawn at comp size and shrunk:
    // 1500px layers scaled down by CSS crash or blank the ring in iOS Safari
    const dims = o.cards.map((c) => { const k = o.fitBox / Math.max(c.w, c.h); return [c.w * k, c.h * k]; });
    const els = o.cards.map((c, i) => {
      const a = document.createElement("a");
      a.className = "hfc-card";
      a.href = c.href;
      a.target = o.target || "_blank";
      if (a.target === "_blank") a.rel = "noopener";
      a.draggable = false;
      a.dataset.i = i;
      a.setAttribute("aria-label", c.title + ", " + c.by);
      const img = document.createElement("img");
      img.src = c.src;
      img.alt = "";
      img.draggable = false;
      a.appendChild(img);
      scaler.appendChild(a);
      return a;
    });

    let pos = 0, vel = reduced ? 0 : DRIFT, target = null;
    let hover = false, hoverCard = -1, focusCard = -1, front = -1, shown = -1;
    let drag = null, suppressClick = false, scale = 1, tx = 0, ty = 0;

    const cardPct = (i, p) => wrap01((i / n) * spc + (ctl.phaseOffset || 0) / 100 + ctl.moveCarousel / 100 + p);
    function render() {
      const poses = R.pathRig(path, Object.assign({}, ctl, { moveCarousel: ctl.moveCarousel + pos * 100 }), COMP, n, 0);
      let b = 0;
      for (let i = 0; i < n; i++) {
        const p = poses[i];
        els[i].style.transform = `translate3d(${(tx + p.x * scale).toFixed(1)}px,${(ty + p.y * scale).toFixed(1)}px,0) scale(${Math.max(p.scale, 0).toFixed(4)})`;
        els[i].style.zIndex = String(10 + Math.round(p.depth * 1000));
        if (p.scale > poses[b].scale) b = i;
      }
      if (b !== front) { front = b; els.forEach((e, i) => e.classList.toggle("is-front", i === b)); }
      const named = hoverCard >= 0 ? hoverCard : focusCard >= 0 ? focusCard : front;
      if (named !== shown) { shown = named; if (o.caption) o.caption(o.cards[named], named === front); }
    }
    // the turn that brings card i to the front, nearest to where the ring is now
    function turnFor(i) {
      const base = pos + (frontPct - cardPct(i, pos));
      return base - Math.round(base - pos);
    }

    function fit() {
      const W = root.clientWidth, H = root.clientHeight;
      if (!W || !H) return;
      scale = Math.min(W / o.crop.w, H / o.crop.h);
      const ox = cx + (o.crop.dx || 0), oy = cy + (o.crop.dy || 0);
      tx = W / 2 - ox * scale; ty = H / 2 - oy * scale;
      root.style.setProperty("--k", scale.toFixed(5)); // for shadows and outlines drawn in comp px
      els.forEach((a, i) => { const w = dims[i][0] * scale, h = dims[i][1] * scale; Object.assign(a.style, { width: w.toFixed(1) + "px", height: h.toFixed(1) + "px", marginLeft: (-w / 2).toFixed(1) + "px", marginTop: (-h / 2).toFixed(1) + "px" }); });
      render();
    }
    const pxPerTurn = () => 2 * Math.PI * RADIUS * scale; // screen px along the circle for one full turn

    // pointer: drag to turn, click to open
    const THRESH = 6;
    let mouse = null; // last mouse position over the ring, to re-check hover as cards move under it
    root.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || drag) return; // one pointer at a time
      drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, p0: pos, moved: false, touch: e.pointerType !== "mouse", samples: [[performance.now(), e.clientX]] };
      target = null;
      vel = 0; // the ring holds still from the moment of the press, so the drag starts from where you pressed
    });
    root.addEventListener("pointermove", (e) => {
      if (e.pointerType === "mouse") mouse = [e.clientX, e.clientY];
      if (drag && e.pointerId === drag.id) {
        const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
        if (!drag.moved) {
          if (drag.touch && Math.abs(dy) > THRESH && Math.abs(dy) > Math.abs(dx)) { drag = null; return; } // a page scroll
          if (Math.hypot(dx, dy) < THRESH) return;
          drag.moved = true;
          root.setPointerCapture(e.pointerId);
          root.classList.add("is-dragging");
        }
        pos = drag.p0 - dx / pxPerTurn(); // dragging right moves the front card right
        vel = 0;
        drag.samples.push([performance.now(), e.clientX]);
        if (drag.samples.length > 6) drag.samples.shift();
        e.preventDefault();
      }
    });
    function endDrag(e) {
      if (!drag || e.pointerId !== drag.id) return;
      if (drag.moved && e.type === "pointercancel") { vel = 0; root.classList.remove("is-dragging"); }
      else if (drag.moved) {
        suppressClick = true;
        setTimeout(() => (suppressClick = false), 0);
        const s = drag.samples, a = s[0], b = s[s.length - 1], dt = (b[0] - a[0]) / 1000;
        vel = reduced || dt <= 0 || performance.now() - b[0] > 80 ? 0 : Math.max(-1.2, Math.min(1.2, -(b[1] - a[1]) / dt / pxPerTurn()));
        root.classList.remove("is-dragging");
      }
      drag = null;
    }
    root.addEventListener("pointerup", endDrag);
    root.addEventListener("pointercancel", endDrag);
    root.addEventListener("lostpointercapture", (e) => { if (e.target === root && drag && drag.moved) endDrag(e); }); // only the ring's own capture; a card's implicit touch capture also bubbles here
    global.addEventListener("pointerup", (e) => { if (drag && !drag.moved && e.pointerId === drag.id) drag = null; }); // released outside
    root.addEventListener("click", (e) => { if (suppressClick) { e.preventDefault(); e.stopPropagation(); suppressClick = false; } }, true);
    root.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") hover = true; });
    root.addEventListener("pointerleave", () => { hover = false; hoverCard = -1; mouse = null; });
    root.addEventListener("dragstart", (e) => e.preventDefault());

    // horizontal wheel / trackpad turns the ring; vertical scrolling is left to the page
    // the axis is chosen at the start of a gesture and kept until it pauses, so a diagonal swipe doesn't flip
    let wheelAxis = null, wheelTimer = 0;
    root.addEventListener("wheel", (e) => {
      if (!wheelAxis) wheelAxis = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? "x" : "y";
      clearTimeout(wheelTimer);
      wheelTimer = setTimeout(() => (wheelAxis = null), 160);
      if (wheelAxis !== "x") return;
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? root.clientWidth : 1;
      target = null;
      pos += (e.deltaX * unit) / pxPerTurn();
      vel = 0;
    }, { passive: false });

    // keyboard: focus brings a card to the front; arrows move focus along the ring
    root.addEventListener("focusin", (e) => {
      const a = e.target.closest(".hfc-card");
      if (!a) return;
      if (!a.matches(":focus-visible")) return; // a mouse click focuses the link too; only keyboard focus picks a card
      focusCard = +a.dataset.i;
      target = turnFor(focusCard);
    });
    root.addEventListener("focusout", (e) => {
      focusCard = -1;
      if (!root.contains(e.relatedTarget)) target = null;
    });
    root.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const cur = focusCard >= 0 ? focusCard : front;
      const next = (cur + (e.key === "ArrowRight" ? -1 : 1) + n) % n; // the card that sits to the right / left of it
      e.preventDefault();
      els[next].focus();
    });

    // one clock
    let last = null, visible = true;
    function frame(now) {
      const dt = last == null ? 0 : Math.min((now - last) / 1000, 0.05);
      last = now;
      if (mouse && !drag) {
        const el = document.elementFromPoint(mouse[0], mouse[1]), a = el && el.closest && el.closest(".hfc-card");
        hoverCard = a && root.contains(a) ? +a.dataset.i : -1;
      }
      if (!drag) {
        if (target != null) {
          pos += (target - pos) * ease(dt, 0.16);
          vel = 0;
          if (Math.abs(target - pos) < 1e-4) { pos = target; target = null; }
        } else {
          const want = reduced || hover || focusCard >= 0 ? 0 : DRIFT;
          vel += (want - vel) * ease(dt, 0.6);
          pos += vel * dt;
        }
      }
      render();
      raf = visible && !document.hidden ? requestAnimationFrame(frame) : 0;
      if (!raf) last = null;
    }
    let raf = 0;
    const wake = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); };
    document.addEventListener("visibilitychange", wake);
    if (global.IntersectionObserver) new IntersectionObserver((es) => { visible = es[0].isIntersecting; wake(); }).observe(root);
    if (mq.addEventListener) mq.addEventListener("change", (e) => { reduced = e.matches; if (reduced) vel = 0; });
    if (global.ResizeObserver) new ResizeObserver(fit).observe(root);
    fit();
    render();
    wake();
    return {
      get pos() { return pos; },
      set pos(v) { pos = v; vel = 0; target = null; render(); },
      get front() { return front; },
      pxPerTurn,
      freeze() { reduced = true; vel = 0; },
    };
  }
  global.HFCarousel = { mount };
})(window);
