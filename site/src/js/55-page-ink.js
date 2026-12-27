/* inner pages: the same marker draws one thing per page without lifting. Touch the line and it rings; when it is finished it does what it stands for */
const PAGE_INK = {
  stars: () => ({ p: [Array.from({ length: 49 }, (_, i) => { const u = i / 48, a = -.7 - u * Math.PI * 5.1, r = 1.12 - u * .3, x = Math.cos(a) * r, y = Math.sin(a) * r * .42; return [x * .95 + y * .31, y * .95 - x * .31]; })] }),
  results: () => ({ s: [[.95, -.85], [-.18, .72], [-.72, .08]] }),
  honor: () => { const v = starPts(0, .06, 1); return { s: [v[0], v[4], v[3], v[2], v[1], v[0], v[4]], fill: 1 }; },
  lessons: () => ({ p: [Array.from({ length: 73 }, (_, i) => { const x = 1.7 - i / 72 * 3.4; return [x, Math.sin(x * 9.2) * .85 * Math.exp(-x * x * 1.25)]; })] }),
  booklets: () => ({ raw: 'L.9 -.45Q.45 -.62 0 -.2L0 .62Q.45 .22 .9 .4L.9 -.45Q.45 -.62 0 -.2Q-.45 -.62 -.9 -.45L-.9 .4Q-.45 .22 0 .62Q-.45 .22 -.9 .4', fill: [[[.9, -.45], [.45, -.62], [0, -.2]], [[0, .62], [.45, .22], [.9, .4]], [[-.9, -.45], [-.45, -.62], [0, -.2]], [[0, .62], [-.45, .22], [-.9, .4]]] }),
  about: () => ({ raw: 'L.24 .5C.24 .22 .62 .12 .62 -.32A.62 .62 0 0 0 -.62 -.32C-.62 .12 -.24 .22 -.24 .5L.24 .5L.22 .68L-.22 .68L-.18 .84L.18 .84L.14 .98L-.14 .98L-.24 .5', fill: 1, glow: -.3 }),
  contact: () => ({ raw: 'L.95 -.1A.95 .66 0 0 1 -.3 .53L-.8 .86L-.68 .37A.95 .66 0 0 1 -.95 -.1A.95 .66 0 0 1 .95 -.1A.95 .66 0 0 0 -.95 -.1', say: 1 }),
  privacy: () => ({ raw: 'L.6 .02L.6 .86L-.6 .86L-.6 .02L.6 .02L.38 .02L.38 -.3A.38 .42 0 0 0 -.38 -.3L-.38 .02L-.6 .02', fill: 1 })
};
/* a line that rings like a string when you touch it */
function ringing(svg, paths, near) {
  const N = 180, u = new Float32Array(N + 1), v = new Float32Array(N + 1), box = svg.parentElement, ac = new AbortController();
  let P = null, base = '', q = 1, raf = 0, last = 0, hold = -1, alive = true;
  const put = d => paths.forEach(p => p.setAttribute('d', d));
  const read = d => { base = d; q = unit(); const p = paths[0], L = p.getTotalLength(); P = Array.from({ length: N + 1 }, (_, i) => { const a = p.getPointAtLength(L * i / N), b = p.getPointAtLength(Math.min(L, L * i / N + 1)), c = p.getPointAtLength(Math.max(0, L * i / N - 1)), m = Math.hypot(b.x - c.x, b.y - c.y) || 1; return [a.x, a.y, -(b.y - c.y) / m, (b.x - c.x) / m]; }); u.fill(0); v.fill(0); };
  const tick = tm => {
    raf = 0; if (!alive || !P) return; const dt = Math.min(.05, last ? (tm - last) / 1000 : .016), n = Math.max(1, Math.ceil(dt / .0012)), h = dt / n; last = tm; let e = 0;
    if (hold < 0) for (let s = 0; s < n; s++) { for (let i = 1; i < N; i++) v[i] += h * (190000 * (u[i - 1] - 2 * u[i] + u[i + 1]) + 60 * (v[i - 1] - 2 * v[i] + v[i + 1]) - 2.6 * v[i]); for (let i = 1; i < N; i++) u[i] += h * v[i]; }
    for (let i = 0; i <= N; i++) e = Math.max(e, Math.abs(u[i]) + Math.abs(v[i]) * .02);
    if (e < .2 && hold < 0) { u.fill(0); v.fill(0); put(base); last = 0; return; }
    put(curve(P.map((a, i) => [a[0] + a[2] * u[i], a[1] + a[3] * u[i]]))); raf = requestAnimationFrame(tick);
  };
  const wake = () => { if (!raf && alive) raf = requestAnimationFrame(tick); };
  const at = e => { const b = box.getBoundingClientRect(), x = (e.clientX - b.left) / q, y = (e.clientY - b.top) / q; let i = -1, m = 1e9; P.forEach((a, k) => { const d = Math.hypot(a[0] - x, a[1] - y); if (d < m) { m = d; i = k; } }); return { i, m, d: clamp(-26, (x - P[i][0]) * P[i][2] + (y - P[i][1]) * P[i][3], 26) }; };
  const pull = (i, a, w = 13) => { for (let k = 1; k < N; k++) { u[k] = a * Math.max(0, 1 - Math.abs(k - i) / w); v[k] = 0; } };
  const on = (t, f) => box.addEventListener(t, f, { passive: true, signal: ac.signal });
  on('pointermove', e => { if (!P || e.pointerType !== 'mouse') return; const z = at(e); if (hold < 0 ? z.m < 9 : z.m < 34) { hold = clamp(2, z.i, N - 2); pull(hold, z.d); wake(); } else if (hold >= 0) { hold = -1; wake(); } });
  on('pointerleave', () => { if (hold >= 0) { hold = -1; wake(); } });
  on('pointerdown', e => { if (!P) return; const z = at(e); if (near(e, z.m)) { hold = -1; pull(clamp(8, z.i, N - 8), 24, 16); wake(); } });
  return { read, pluck: (f = .5, a = 24) => { if (P) { pull(Math.round(N * f), a, 16); wake(); } }, stop() { alive = false; cancelAnimationFrame(raf); ac.abort(); } };
}
function startPageInk() {
  const svg = $('.ink-page'); if (!svg) return;
  const box = svg.closest('.phero'), page = svg.dataset.page, paths = $$('path', svg), mk = PAGE_INK[page]; if (!mk) return;
  let alive = true, first = true, done = RM.matches, C = [0, 0, 1], bt = 0;
  const R1 = RM.matches ? null : ringing(svg, paths, (e, m) => { const b = box.getBoundingClientRect(), q = unit(), hit = Math.hypot((e.clientX - b.left) / q - C[0], (e.clientY - b.top) / q - C[1]) < C[2] * 1.35; if (hit && done) box.classList.toggle('off'); return done && (m < 26 || hit); });
  const build = () => {
    if (!alive) return;
    const q = unit(), bb = box.getBoundingClientRect(), w = box.clientWidth / q, h = box.clientHeight / q, mob = w < 760, nv = navH() / q;
    const hb = $('h1', box).getBoundingClientRect(), tt = (hb.top - bb.top) / q, pp = $('.is-pop', box), flat = innerHeight < 520;
    /* phones: over the title. Wider: in the free space between the title and the planet */
    const big = $('.big', box).getBoundingClientRect(), rg = D.createRange(), xs = []; $$('h1,.lede', box).forEach(n => { rg.selectNodeContents(n); xs.push(...rg.getClientRects()); }); const tl = (Math.min(...xs.map(z => z.left)) - bb.left) / q, br = (big.right - bb.left) / q;
    const pop = mob && pp, R = mob ? Math.max(20, Math.min(pop ? 36 : 52, (tt - nv) * .42)) : Math.max(34, Math.min(150, h * .26, (tl - br) * .3)), cx = pop ? w - 50 : mob ? w - 92 : clamp(br + R * 1.15, (br + tl) / 2, w * .5), cy = pop ? nv + 58 : mob ? nv + (tt - nv) * .46 : nv + (h - nv) * (flat ? .46 : .42), ye = Math.min(cy + R * .5, tt - (mob ? 6 : 26)), o = mk();
    C = [cx, cy, R];
    const kx = mob && page === 'lessons' ? .8 : 1, T = ([x, y]) => [cx + x * R * kx, cy + y * R]; let d, body = '';
    const a = [[w + 20, ye], [cx + R * (mob ? 1.4 : 2.2), Math.min(ye, cy + R * .25)]], z = [[cx - R * (mob ? 1.75 : 2.1), cy + R * (page === 'lessons' ? .12 : .35)], [w * .12, cy + R * .1], [-20, cy + R * .6]];
    if (o.p) { const s = o.p[0].map(T); d = curve([a[0], ...(o.p[0][0][0] > 1.5 ? [] : [a[1]]), s[0]]) + smooth(s) + smooth([s[s.length - 1], ...z]); }
    else if (o.s) { const s = o.s.map(T); body = mv(s[0]) + lines(s.slice(1)); d = curve([a[0], a[1], s[0]]) + lines(s.slice(1)) + smooth([s[s.length - 1], ...z]); }
    else {
      const raw = o.raw.replace(/([LQC])([^A-Z]+)|A([^A-Z]+)/g, (m, c, n, arc) => { if (arc) { const v = arc.trim().split(/[\s,]+/).map(Number); const e = T([v[5], v[6]]); return `A${f1(v[0] * R)} ${f1(v[1] * R)} 0 ${v[3]} ${v[4]} ${f1(e[0])} ${f1(e[1])}`; } const v = n.trim().split(/[\s,]+/).map(Number), out = []; for (let i = 0; i < v.length; i += 2) out.push(T([v[i], v[i + 1]]).map(f1).join(' ')); return c + out.join(' '); });
      const nums = raw.match(/-?[\d.]+ -?[\d.]+(?=[A-Z]|$)/g), last = nums[nums.length - 1].split(' ').map(Number), st = raw.match(/^L(-?[\d.]+) (-?[\d.]+)/);
      body = `M${st[1]} ${st[2]}` + raw.slice(st[0].length); d = curve([a[0], a[1], [+st[1], +st[2]]]) + raw.slice(st[0].length) + smooth([last, ...z]);
    }
    svg.setAttribute('viewBox', `0 0 ${f1(w)} ${f1(h)}`);
    paths.forEach(p => p.setAttribute('d', d)); if (R1) R1.read(d);
    $$('.xt', svg).forEach(n => n.remove());
    if (o.glow != null) svg.insertAdjacentHTML('afterbegin', `<circle class="xt glow" cx="${f1(cx)}" cy="${f1(cy + o.glow * R)}" r="${f1(R * 2.3)}"/>`);
    /* the open book is two pages; every other shape is its own outline */
    if (Array.isArray(o.fill)) { const p = o.fill.map(c => c.map(z => T(z).map(f1).join(' '))); body = `M${p[0][0]}Q${p[0][1]} ${p[0][2]}L${p[1][0]}Q${p[1][1]} ${p[1][2]}ZM${p[2][0]}Q${p[2][1]} ${p[2][2]}L${p[3][0]}Q${p[3][1]} ${p[3][2]}Z`; }
    if (o.fill) svg.insertAdjacentHTML('afterbegin', `<path class="xt fill" d="${body}"/>`);
    if (o.say) svg.insertAdjacentHTML('beforeend', `<text class="xt say" x="${f1(cx)}" y="${f1(cy - R * .02)}" font-size="${f1(R * .4)}" text-anchor="middle" direction="rtl" data-nm="hello">${esc(NM.hello(UI.name))}</text>`);
    if (first && !RM.matches) {
      const L = paths[0].getTotalLength();
      paths.forEach(p => { p.style.strokeDasharray = `${L} ${L}`; p.style.strokeDashoffset = L; void p.getBoundingClientRect(); p.style.transition = 'stroke-dashoffset 2.1s cubic-bezier(.45,.05,.2,1) .15s'; p.style.strokeDashoffset = 0; });
      bt = setTimeout(() => { if (!alive) return; paths.forEach(p => { p.style.transition = p.style.strokeDasharray = p.style.strokeDashoffset = ''; }); done = true; box.classList.add('done'); if (R1 && page === 'lessons') R1.pluck(.62, 20); }, 2350);
    } else if (done) box.classList.add('done');
    first = false;
  };
  const ro = new ResizeObserver(build); ro.observe(box); build();
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(build);
  INK = { queue() {}, stop() { alive = false; clearTimeout(bt); ro.disconnect(); if (R1) R1.stop(); } };
}
/* not found: the line writes 4 0 4, and the planet has left its orbit */
function startLostInk() {
  const svg = $('.ink-lost'); if (!svg) return;
  const box = svg.parentElement, paths = $$('path', svg); let alive = true, first = true;
  const R1 = RM.matches ? null : ringing(svg, paths, (e, m) => m < 30);
  const build = () => {
    if (!alive) return;
    const q = unit(), w = box.clientWidth / q, h = box.clientHeight / q, top = ($('.lost-in', box).getBoundingClientRect().top - box.getBoundingClientRect().top) / q, nv = navH() / q;
    const H = clamp(70, Math.min((top - nv) * .62, w * .2), 210), y = nv + (top - nv) / 2, k = H * .74, g = H * .3, x0 = w / 2 + k * 1.5 + g;
    const four = x => [[.66, -.5], [.02, .16], [1, .16], [.7, .16], [.7, -.14], [.7, .5]].map(([a, b]) => [x + a * k, y + b * H]);
    const A = four(x0 - k), B = four(x0 - k * 3 - g * 2), c = [x0 - k * 1.5 - g, y];
    const d = curve([[w + 20, y - H * .2], [x0 + 40, y - H * .36], A[0]]) + lines(A.slice(1)) + smooth([A[5], [A[5][0] - k * .5, y + H * .42], ...ringPts(c[0], c[1], k * .62, H * .46, .95, Math.PI * 2.05, .06), [B[0][0] + k * .5, y - H * .3], B[0]]) + lines(B.slice(1)) + smooth([B[5], [B[5][0] - k * .7, y + H * .6], [w * .08, y + H * .3], [-20, y + H * .44]]);
    svg.setAttribute('viewBox', `0 0 ${f1(w)} ${f1(h)}`); paths.forEach(p => p.setAttribute('d', d)); if (R1) R1.read(d);
    if (first && !RM.matches) { const L = paths[0].getTotalLength(); paths.forEach(p => { p.style.strokeDasharray = `${L} ${L}`; p.style.strokeDashoffset = L; void p.getBoundingClientRect(); p.style.transition = 'stroke-dashoffset 2.6s cubic-bezier(.45,.05,.2,1) .2s'; p.style.strokeDashoffset = 0; setTimeout(() => { if (alive) p.style.transition = p.style.strokeDasharray = ''; }, 3000); }); }
    first = false;
  };
  const ro = new ResizeObserver(build); ro.observe(box); build();
  INK = { queue() {}, stop() { alive = false; ro.disconnect(); if (R1) R1.stop(); } };
}

/* ---------- lessons: the line walks through the lectures and stays lit up to the last one you opened ---------- */
const SEEN = 'esam-site-seen-v1';
let COURSE = null;
function stopCourse() { if (COURSE) { COURSE.stop(); COURSE = null; } }
function startCourse() {
  stopCourse();
  const box = $('#path'); if (!box) return;
  const sec = $('#course'), svg = $('svg', box), [b0, g0, p0] = $$('path', svg), li = $$('li', box), as = $$('a', box);
  let alive = true, shown = RM.matches, at = [];
  const upto = () => { const s = (store.get(SEEN) || {})[sec.dataset.track] || []; let k = -1; as.forEach((a, i) => { const on = s.includes(a.dataset.id); a.classList.toggle('seen', on); if (on) k = i; }); return k; };
  const paint = () => {
    const k = upto(), L = p0.getTotalLength(), end = !shown ? 0 : k < 0 || k === as.length - 1 ? L : at[k];
    sec.classList.toggle('going', k >= 0); [p0, g0].forEach(p => { p.style.strokeDasharray = `${f1(end)} ${f1(L + 20)}`; });
    const f = $('#path-f'); f.hidden = k < 0; if (k >= 0) $('span', f).textContent = k === as.length - 1 ? 'خلصت الفصل كله.' : `وصلت للمحاضرة ${$('.bead', as[k]).textContent}: ${$('.lt-t', as[k]).textContent}.`;
  };
  const build = () => {
    if (!alive) return;
    const q = unit(), b = box.getBoundingClientRect(), c = li.map(n => { const z = $('.bead', n).getBoundingClientRect(); return [(z.left - b.left + z.width / 2) / q, (z.top - b.top + z.height / 2) / q]; }), w = b.width / q, one = c.length > 1 && Math.abs(c[1][0] - c[0][0]) < 4;
    const p = [], ix = [];
    c.forEach((a, i) => {
      const e = c[i - 1];
      if (!e) p.push(one ? [a[0], a[1] - 30] : [Math.min(w + 40, a[0] + 90), a[1] - 12]);
      else if (one) p.push([a[0] + (i % 2 ? 7 : -7), (a[1] + e[1]) / 2]);
      else if (Math.abs(a[1] - e[1]) > 20) { const out = e[0] > w / 2 ? Math.min(w - 2, e[0] + 104) : Math.max(2, e[0] - 104), dy = a[1] - e[1]; p.push([(e[0] + out) / 2, e[1] + 3], [out, e[1] + dy * .3], [out, e[1] + dy * .72], [(a[0] + out) / 2, a[1] - 3]); }
      else p.push([(a[0] + e[0]) / 2, a[1] + (i % 2 ? 7 : -7)]);
      ix.push(p.length); p.push(a);
    });
    svg.setAttribute('viewBox', `0 0 ${f1(w)} ${f1(b.height / q)}`);
    [b0, g0, p0].forEach(n => n.setAttribute('d', curve(p)));
    at = ix.map(i => { p0.setAttribute('d', i ? curve(p.slice(0, i + 1)) : mv(p[0])); return i ? p0.getTotalLength() : 0; }); p0.setAttribute('d', curve(p)); paint();
  };
  const ro = new ResizeObserver(build); ro.observe(box); build();
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(build);
  const io = new IntersectionObserver(e => { if (e[0].isIntersecting) { io.disconnect(); shown = true; sec.classList.add('on'); paint(); } }, { threshold: .08 }); io.observe(box);
  COURSE = { paint, stop() { alive = false; ro.disconnect(); io.disconnect(); } };
}
function lecSeen(id) { const s = store.get(SEEN) || {}, t = $('#course').dataset.track, l = s[t] || []; if (!l.includes(id)) l.push(id); s[t] = l; store.set(SEEN, s); if (COURSE) COURSE.paint(); }
function lecReset() { const s = store.get(SEEN) || {}; delete s[$('#course').dataset.track]; store.set(SEEN, s); if (COURSE) COURSE.paint(); const c = $('#course .chip[aria-pressed=true]'); if (c) c.focus({ preventScroll: true }); }
function setTrack(t) { UI.track = t; const c = $('#course'); if (!c) return; stopCourse(); c.outerHTML = courseHTML(data()); startCourse(); const b = $(`#course [data-t="${t}"]`); if (b) b.focus({ preventScroll: true }); }
