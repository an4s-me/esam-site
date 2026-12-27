/* ---------- orrery ---------- */
let ORR = null;
function stopOrrery() { if (ORR) { ORR.stop(); ORR = null; } }
/* physics symbols floating behind the teacher: they drift away from the pointer and show their law when tapped */
const SYMS = [
  { f: 'C = Q / ΔV', t: 'المتسعة', g: '<path d="M3 12h7M14 12h7M10 4.5v15M14 4.5v15"/>' },
  { f: 'ε = εmax sin ωt', t: 'التيار المتناوب', g: '<circle cx="12" cy="12" r="9.5"/><path d="M5.5 12c1.6-4.4 3.3-4.4 4.9 0s3.3 4.4 4.9 0c.8-2.2 1.6-3.3 2.6-3.3"/>' },
  { f: 'E = hf', t: 'طاقة الفوتون', g: '<path d="M1.5 13c1.4-4.2 2.8-4.2 4.2 0s2.8 4.2 4.2 0 2.8-4.2 4.2 0"/><path d="M15.5 13h7M19.8 10.2l2.7 2.8-2.7 2.8"/>' },
  { f: 'V = I R', t: 'قانون أوم', g: '<path d="M1.5 12h4l1.6-4.5 3.2 9 3.2-9 3.2 9 1.6-4.5h4"/>' },
  { f: 'E = mc²', t: 'تكافؤ الكتلة والطاقة', x: 'E=mc²' },
  { f: 'ε = −N ΔΦ / Δt', t: 'قانون فراداي', g: '<path d="M2 15h3.5M18.5 15H22"/><path d="M5.5 15c0-5 3.2-5 3.2 0s3.2 5 3.2 0 3.2-5 3.2 0 3.2 5 3.2 0"/><path d="M9 5.5h6M12 2.5v6" stroke-opacity=".7"/>' },
  { f: 'R = V / I', t: 'المقاومة', x: 'Ω' },
  { f: 'F = q E', t: 'المجال الكهربائي', g: '<circle cx="12" cy="12" r="4.2"/><path d="M12 10v4M10 12h4M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4M4.6 4.6l2.8 2.8M16.6 16.6l2.8 2.8M19.4 4.6l-2.8 2.8M7.4 16.6l-2.8 2.8"/>' },
  { f: 'v = f λ', t: 'الموجات', x: 'λ' },
  { f: 'P = I V', t: 'القدرة الكهربائية', g: '<path d="M13.5 2 5 13.5h6L9.5 22 19 9.5h-6.2z"/>' }
];
const SYM_POS = { d: [[.07, .08], [.3, .02], [.72, .03], [.94, .2], [.04, .3], [.95, .34], [.13, .7], [.86, .66], [.6, .1], [.1, .9]], m: [[.08, .06], [.9, .08], [.06, .34], [.94, .38], [.12, .8], [.88, .78]] };
function startOrrery() {
  const el = $('#orr'); if (!el) return;
  const back = $('svg.back', el), front = $('svg.front', el), pls = $$('.pl', el);
  const fig = $('.fig', el), sunc = $('.sunc', el), spark = $('.spark', el);
  const face = data().site.heroFace || { x: .5, y: .15 };
  const tilt = -16 * Math.PI / 180, ct = Math.cos(tilt), st = Math.sin(tilt);
  let geo = null, off = 0, last = 0, raf = 0, hold = false, seen = true, alive = true, panel = null, ptr = null;
  const symEl = $('.sym', el), syms = [];
  const ell = (cx, cy, o, half) => {
    const pt = a => { const ex = o.rx * Math.cos(a), ey = o.ry * Math.sin(a); return [(cx + ex * ct - ey * st).toFixed(1), (cy + ex * st + ey * ct).toFixed(1)]; };
    if (!half) return `<ellipse cx="${cx}" cy="${cy}" rx="${o.rx.toFixed(1)}" ry="${o.ry.toFixed(1)}" transform="rotate(-16 ${cx} ${cy})"/>`;
    const [x1, y1] = pt(0), [x2, y2] = pt(Math.PI);
    return `<path d="M${x1} ${y1}A${o.rx.toFixed(1)} ${o.ry.toFixed(1)} -16 0 1 ${x2} ${y2}"/>`;
  };
  const layout = () => {
    const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
    const q = unit(), mob = w < 560 * q, hasFig = !!fig;
    const m = (mob ? 40 : 52) * q, rx = w / 2 - m, k = hasFig ? (mob ? .62 : .6) : (mob ? .64 : .58);
    const fr = hasFig ? [.7, 1] : (mob ? [.6, 1] : [.52, .76, 1]);
    let cx = w / 2, cy = h / 2;
    const pw = Math.round(clamp(34 * q, rx * (mob ? .19 : .14), 64 * q));
    if (hasFig) {
      const im = $('img', fig), ar = (im.naturalWidth && im.naturalHeight) ? im.naturalWidth / im.naturalHeight : ((data().site.hero.w || 1102) / (data().site.hero.h || 1300));
      cy = h * (mob ? .4 : .37);
      let fc = cy - h * .055, fh = Math.max(h * (mob ? 1.0 : 1.03), (h - fc) / (1 - face.y) + 4);
      /* a tall, narrow place: he gets smaller and stands on the frame instead of losing his hand at the edge */
      const cap = w * (mob ? 1.2 : 1.12) / ar; if (fh > cap) { fh = cap; fc = h + 4 - fh * (1 - face.y); cy = fc + h * .055; }
      const fw = fh * ar, fx = cx - face.x * fw, fy = fc - face.y * fh;
      fig.style.cssText = `left:${fx.toFixed(1)}px;top:${fy.toFixed(1)}px;width:${fw.toFixed(1)}px;height:${fh.toFixed(1)}px`;
      const topY = fy + (face.y + .105) * fh, pL = Math.max(mob ? 6 : 0, fx + (mob ? .04 : .03) * fw), pR = Math.min(w - (mob ? 6 : 0), fx + .965 * fw);
      sunc.style.cssText = `left:${pL.toFixed(1)}px;top:${topY.toFixed(1)}px;width:${(pR - pL).toFixed(1)}px;height:${(h - topY + 1).toFixed(1)}px`;
      /* head and hand are free above the frame; below its top edge he stays inside it, round corners included */
      const cr = clamp(30 * q, innerWidth * .04, 56 * q), L0 = pL - fx, R0 = pR - fx, T0 = topY - fy + 1, B0 = h - fy;
      fig.style.clipPath = `path("M-60 -60H${f1(fw + 60)}V${f1(T0)}H${f1(R0)}V${f1(B0 - cr)}Q${f1(R0)} ${f1(B0)} ${f1(R0 - cr)} ${f1(B0)}H${f1(L0 + cr)}Q${f1(L0)} ${f1(B0)} ${f1(L0)} ${f1(B0 - cr)}V${f1(T0)}H-60Z")`;
      panel = { l: pL, r: pR, t: topY };
      const pb = $('.pen-btn', el); if (pb) pb.style.setProperty('--pl', (pL + 28 * q).toFixed(0) + 'px');
      geo = { w, h, mob, pw, cx, cy, orbs: fr.map(f => ({ rx: rx * f, ry: rx * f * k })) };
      if (spark && face.tx != null) {
        const tx = fx + face.tx * fw, ty = fy + face.ty * fh;
        spark.style.cssText = `left:${tx.toFixed(1)}px;top:${ty.toFixed(1)}px`;
        geo.tip = { x: tx, y: ty };
        if (data().site.hero.lay) geo.solid = [[.553, .2, .128, .175], [.245, .31, .12, .115]].map(e => [fx + e[0] * fw, fy + e[1] * fh, e[2] * fw, e[3] * fh]);
      }
    } else {
      geo = { w, h, mob, pw, cx, cy, orbs: fr.map(f => ({ rx: rx * f, ry: rx * f * k })) };
      const R = rx * (mob ? .25 : .2);
      el.style.setProperty('--sun', (2 * R / w * 100) + '%');
      el.style.setProperty('--gw', (R * 4.4 / w * 100) + '%');
    }
    el.style.setProperty('--pw', pw + 'px');
    el.style.setProperty('--dw', (2 * rx * 1.22 / w * 100) + '%');
    el.style.setProperty('--dh', (2 * rx * k * 1.3 / h * 100) + '%');
    el.style.setProperty('--dy', (cy / h * 100) + '%'); el.classList.add('set');
    const sty = 'fill="none" stroke="#FCD904" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="0 7"';
    back.setAttribute('viewBox', `0 0 ${w} ${h}`);
    back.innerHTML = `<g ${sty} stroke-opacity=".5">${geo.orbs.map(o => ell(cx, cy, o)).join('')}</g>`;
    if (front) { front.setAttribute('viewBox', `0 0 ${w} ${h}`); front.innerHTML = `<g ${sty} stroke-opacity=".7">${geo.orbs.map(o => ell(cx, cy, o, true)).join('')}</g>`; }
    pls.forEach(p => { p._lw = $('.pll', p).offsetWidth; });
    if (symEl && panel) {
      const pos = SYM_POS[mob ? 'm' : 'd'];
      if (syms.length !== pos.length) {
        symEl.innerHTML = pos.map((_, i) => { const S = SYMS[i % SYMS.length]; return `<span class="sy" data-i="${i}">${S.x ? `<b dir="ltr">${S.x}</b>` : `<svg viewBox="0 0 24 24">${S.g}</svg>`}<span class="tip"><b dir="ltr">${S.f}</b>${S.t}</span></span>`; }).join('');
        syms.length = 0; $$('.sy', symEl).forEach(n => syms.push({ n, x: 0, y: 0, vx: 0, vy: 0, ph: Math.random() * 6.28 }));
      }
      const sz = Math.round(clamp(36 * q, w * .062, 58 * q));
      symEl.style.setProperty('--sz', sz + 'px');
      syms.forEach((o, i) => {
        const [rx, ry] = pos[i]; o.hx = rx * w; o.hy = ry * h;
        o.n.style.left = (o.hx - sz / 2).toFixed(1) + 'px'; o.n.style.top = (o.hy - sz / 2).toFixed(1) + 'px';
        o.n.classList.toggle('on', o.hy > panel.t && o.hx > panel.l && o.hx < panel.r);
        o.n.classList.toggle('tl', o.hx < w * .3); o.n.classList.toggle('tb', o.hy < h * .25); o.n.classList.toggle('tr', o.hx > w * .7);
      });
    }
  };
  const drift = (now, dt) => {
    if (!syms.length) return;
    const R = geo && geo.mob ? 90 : 150 * unit();
    for (const o of syms) {
      let tx = 0, ty = 0;
      if (ptr) { const dx = o.hx + o.x - ptr.x, dy = o.hy + o.y - ptr.y, d = Math.hypot(dx, dy) || 1; if (d < R) { const f = (1 - d / R) * (R * .55); tx = dx / d * f; ty = dy / d * f; } }
      ty += Math.sin(now / 1400 + o.ph) * 5; tx += Math.cos(now / 1900 + o.ph) * 3;
      const k = 34, c = 9, ax = (tx - o.x) * k - o.vx * c, ay = (ty - o.y) * k - o.vy * c;
      o.vx += ax * dt; o.vy += ay * dt; o.x += o.vx * dt; o.y += o.vy * dt;
      o.n.style.translate = `${o.x.toFixed(1)}px ${o.y.toFixed(1)}px`;
    }
  };
  const place = () => {
    if (!geo) return;
    const { w, h, pw, mob, cx, cy } = geo;
    for (const p of pls) {
      const c = PL[p.dataset.pl][mob ? 'm' : 'd'], o = geo.orbs[Math.min(c[0], geo.orbs.length - 1)];
      const a = (c[1] + off) * Math.PI / 180, ex = o.rx * Math.cos(a), ey = o.ry * Math.sin(a);
      const x = cx + ex * ct - ey * st, y = cy + ex * st + ey * ct;
      const dz = Math.sin(a), s = .84 + .22 * (dz + 1) / 2;
      const lw = p._lw || 60, half = lw / 2;
      const lx = Math.min(Math.max(x, half + 4), w - half - 4) - x;
      p.style.setProperty('--lx', lx.toFixed(1) + 'px');
      p.style.transform = `translate(${(x - pw / 2).toFixed(1)}px,${(y - pw / 2).toFixed(1)}px) scale(${s.toFixed(3)})`;
      p.classList.toggle('back', dz < 0);
      if (geo.solid) { const ly = y + pw * s * .5 + 16; p.classList.toggle('mute', dz < 0 && geo.solid.some(e => { const u = Math.max(0, Math.abs(x + lx - e[0]) - half * .8) / e[2], v = Math.max(0, Math.abs(ly - e[1]) - 8) / e[3]; return u * u + v * v < 1; })); }
    }
  };
  const tick = now => {
    if (!alive) return;
    const dt = last ? Math.min(.05, (now - last) / 1000) : 0;
    if (!hold && seen && last) off = (off + dt * 3) % 360;
    last = now; if (seen) { place(); drift(now, dt); }
    raf = requestAnimationFrame(tick);
  };
  layout(); place();
  if (fig) { const im = $('img', fig); if (!im.complete) im.addEventListener('load', () => { if (alive) { layout(); place(); if (INK) INK.queue(); } }, { once: true }); }
  const ro = new ResizeObserver(() => { layout(); place(); if (INK) INK.queue(); }); ro.observe(el);
  const io = new IntersectionObserver(es => { seen = es[0].isIntersecting; }); io.observe(el);
  const on = () => { hold = true; }, offH = () => { hold = false; };
  el.addEventListener('pointerenter', on); el.addEventListener('pointerleave', e => { offH(); ptr = null; });
  let ht = 0;
  el.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { hold = true; clearTimeout(ht); ht = setTimeout(() => { hold = false; }, 2500); } });
  el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); ptr = { x: e.clientX - r.left, y: e.clientY - r.top }; });
  if (symEl) symEl.addEventListener('click', e => {
    const n = e.target.closest('.sy'); if (!n) return;
    $$('.sy.show', symEl).forEach(x => { if (x !== n) x.classList.remove('show'); });
    n.classList.remove('spin'); void n.offsetWidth; n.classList.add('spin', 'show');
    clearTimeout(n._t); n._t = setTimeout(() => n.classList.remove('show'), 2800);
    const o = syms[+n.dataset.i]; if (o && !RM.matches) { o.vy -= 260; o.vx += (Math.random() - .5) * 200; }
  });
  el.addEventListener('focusin', on); el.addEventListener('focusout', offH);
  if (!RM.matches) raf = requestAnimationFrame(tick);
  ORR = { tip: () => geo && geo.tip, panel: () => panel, stop() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); } };
}

