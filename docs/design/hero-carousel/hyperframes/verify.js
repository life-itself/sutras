const { chromium } = require("playwright-core") /* npm i playwright-core@1.57.0; run: node verify.js <chromium executable> file://…/preview.html <shots dir> */;
const exe = process.argv[2], url = process.argv[3];
const ok = (c, m) => console.log((c ? 'PASS ' : 'FAIL ') + m);
(async () => {
  const b = await chromium.launch({ executablePath: exe });
  // desktop
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage();
  const popups = []; ctx.on('page', (pg) => popups.push(pg));
  await ctx.route(/sutras\.lifeitself\.org/, (r) => r.fulfill({ body: 'stub', contentType: 'text/html' }));
  await p.goto(url); await p.waitForTimeout(800);
  await p.evaluate(() => document.getElementById('stage-a').scrollIntoView({ block: 'center' }));
  await p.waitForTimeout(400);
  // drift with the pointer away
  await p.mouse.move(5, 5);
  const d0 = await p.evaluate(() => __ring.a.pos); await p.waitForTimeout(1500); const d1 = await p.evaluate(() => __ring.a.pos);
  ok(d1 - d0 > 0.015 && d1 - d0 < 0.045, `drift ${(d1 - d0).toFixed(4)} turns in 1.5s (expect ~0.03)`);
  // hover stops drift
  const box = await p.locator('#stage-a').boundingBox();
  await p.mouse.move(box.x + 30, box.y + 30); await p.waitForTimeout(2500);
  const h0 = await p.evaluate(() => __ring.a.pos); await p.waitForTimeout(800); const h1 = await p.evaluate(() => __ring.a.pos);
  ok(Math.abs(h1 - h0) < 0.002, `hover holds the ring (moved ${(h1 - h0).toFixed(5)})`);
  // drag 1:1
  const front = await p.evaluate(() => { const r = __ring.a; const el = document.querySelectorAll('#stage-a .hfc-card')[r.front].getBoundingClientRect(); return { x: el.x + el.width / 2, y: el.y + el.height / 2, px: r.pxPerTurn(), pos: r.pos, i: r.front }; });
  await p.mouse.move(front.x, front.y); await p.mouse.down();
  for (let k = 1; k <= 12; k++) await p.mouse.move(front.x + k * 10, front.y);
  const mid = await p.evaluate((i) => { const el = document.querySelectorAll('#stage-a .hfc-card')[i].getBoundingClientRect(); return { pos: __ring.a.pos, x: el.x + el.width / 2 }; }, front.i);
  const expect = front.pos - 120 / front.px;
  ok(Math.abs(mid.pos - expect) < 2e-4, `drag 120px -> pos ${mid.pos.toFixed(5)} (expect ${expect.toFixed(5)})`);
  ok(Math.abs((mid.x - front.x) - 120) < 25, `front card followed the pointer: moved ${(mid.x - front.x).toFixed(1)}px for 120px`);
  await p.mouse.up(); await p.waitForTimeout(600);
  ok(popups.length === 0, 'drag did not open a text');
  // click opens the front card's text
  await p.waitForTimeout(1500);
  const f2 = await p.evaluate(() => { const r = __ring.a; const el = document.querySelectorAll('#stage-a .hfc-card')[r.front]; const b = el.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2, href: el.href }; });
  const pop = ctx.waitForEvent('page', { timeout: 3000 }).catch(() => null);
  await p.mouse.click(f2.x, f2.y);
  const pg = await pop; if (pg) await pg.waitForURL(/sutras/, { timeout: 3000 }).catch(() => {});
  ok(pg && pg.url() === f2.href, `click opened ${pg ? pg.url() : 'nothing'} (expect ${f2.href})`);
  // horizontal wheel
  await p.mouse.move(front.x, front.y);
  const w0 = await p.evaluate(() => __ring.a.pos); await p.mouse.wheel(100, 0); await p.waitForTimeout(100); const w1 = await p.evaluate(() => __ring.a.pos);
  ok(Math.abs((w1 - w0) - 100 / front.px) < 0.004, `wheel 100px -> ${(w1 - w0).toFixed(4)} (expect ${(100 / front.px).toFixed(4)})`);
  // keyboard: arrows move focus and bring the card to the front
  await p.mouse.move(5, 5);
  await p.evaluate(() => document.querySelectorAll('#stage-a .hfc-card')[0].focus({ focusVisible: true }));
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(1500);
  const k = await p.evaluate(() => ({ f: __ring.a.front, a: +document.activeElement.dataset.i, cap: document.querySelector('#caption .t').textContent }));
  ok(k.f === k.a, `ArrowRight: focused card ${k.a} is at the front (${k.f}); caption "${k.cap}"`);
  const pop2 = ctx.waitForEvent('page', { timeout: 3000 }).catch(() => null);
  const fh = await p.evaluate(() => document.activeElement.href); await p.keyboard.press('Enter'); const pg2 = await pop2; if (pg2) await pg2.waitForURL(/sutras/, { timeout: 3000 }).catch(() => {}); console.log('  focused href', fh);
  ok(!!pg2, 'Enter opened ' + (pg2 ? pg2.url() : 'nothing'));
  // version B
  await p.click('#v-b'); await p.waitForTimeout(500);
  const bvis = await p.evaluate(() => document.getElementById('stage-b').clientHeight > 0 && document.querySelector('#caption .t').textContent);
  ok(!!bvis, 'version B shows, caption: ' + bvis);
  await p.screenshot({ path: process.argv[4] + '/desk-b.png' });
  await p.click('#v-a'); await p.waitForTimeout(300);
  await p.evaluate(() => window.scrollTo(0, 0)); await p.screenshot({ path: process.argv[4] + '/desk-a.png', fullPage: true });

  // phone, touch
  const m = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const q = await m.newPage(); await q.goto(url); await q.waitForTimeout(800);
  await q.evaluate(() => { document.getElementById('stage-a').scrollIntoView({ block: 'center' }); __ring.a.freeze(); });
  await q.waitForTimeout(1200);
  const sw = await q.evaluate(() => document.documentElement.scrollWidth);
  ok(sw <= 390, 'no sideways scroll at 390 (scrollWidth ' + sw + ')');
  const cdp = await m.newCDPSession(q);
  const fb = await q.evaluate(() => { const r = __ring.a; const el = document.querySelectorAll('#stage-a .hfc-card')[r.front].getBoundingClientRect(); return { x: el.x + el.width / 2, y: el.y + el.height / 2, pos: r.pos, px: r.pxPerTurn() }; });
  const touch = async (pts) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pts[0]] }); for (const t of pts.slice(1)) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [t] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
  await touch(Array.from({ length: 11 }, (_, k) => ({ x: fb.x + k * 8, y: fb.y })));
  const t1 = await q.evaluate(() => __ring.a.pos);
  ok(Math.abs(t1 - (fb.pos - 80 / fb.px)) < 0.003, `touch drag 80px -> ${(t1 - fb.pos).toFixed(4)} (expect ${(-80 / fb.px).toFixed(4)})`);
  const before = await q.evaluate(() => __ring.a.pos);
  await touch(Array.from({ length: 11 }, (_, k) => ({ x: fb.x, y: fb.y - k * 12 })));
  const after = await q.evaluate(() => __ring.a.pos);
  ok(Math.abs(after - before) < 0.003, `vertical swipe leaves the ring alone (${(after - before).toFixed(4)})`);
  await q.evaluate(() => window.scrollTo(0, 0)); await q.screenshot({ path: process.argv[4] + '/phone-a.png', fullPage: true });
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
