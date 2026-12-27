/* ---------- ink: one line from the teacher's marker, bent by every section ---------- */
let INK = null;
function stopInk() { if (INK) { INK.stop(); INK = null; } }
/* smooth curve through points (Catmull-Rom as beziers); continues from the first point */
function smooth(p, k = 6) {
  let s = '';
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
    s += `C${f1(b[0] + (c[0] - a[0]) / k)} ${f1(b[1] + (c[1] - a[1]) / k)} ${f1(c[0] - (e[0] - b[0]) / k)} ${f1(c[1] - (e[1] - b[1]) / k)} ${f1(c[0])} ${f1(c[1])}`;
  }
  return s;
}
/* a drawn path as points, with the length up to each one (S) and at the end of each command (E). Asking the browser for one point at a time is a hundred times slower */
function flat(d) {
  const P = [], S = [], E = []; let x = 0, y = 0;
  const add = (a, b) => { const n = P.length; S.push(n ? S[n - 1] + Math.hypot(a - P[n - 1][0], b - P[n - 1][1]) : 0); P.push([a, b]); };
  const many = (len, f) => { const n = clamp(3, Math.ceil(len / 6), 48); for (let i = 1; i <= n; i++) add(...f(i / n)); };
  d.replace(/([MLCQA])([^MLCQAZ]*)/g, (_, c, t) => {
    const v = (t.match(/-?[\d.]+/g) || []).map(Number), w = { M: 2, L: 2, C: 6, Q: 4, A: 7 }[c];
    for (let i = 0; i + w <= v.length; i += w) {
      const q = v.slice(i, i + w), ex = q[w - 2], ey = q[w - 1], X = x, Y = y;
      if (w === 2) add(ex, ey);
      else if (c === 'C') many(Math.hypot(q[0] - X, q[1] - Y) + Math.hypot(q[2] - q[0], q[3] - q[1]) + Math.hypot(ex - q[2], ey - q[3]), u => { const m = 1 - u, a = m * m * m, b = 3 * m * m * u, e = 3 * m * u * u, g = u * u * u; return [a * X + b * q[0] + e * q[2] + g * ex, a * Y + b * q[1] + e * q[3] + g * ey]; });
      else if (c === 'Q') many(Math.hypot(q[0] - X, q[1] - Y) + Math.hypot(ex - q[0], ey - q[1]), u => { const m = 1 - u; return [m * m * X + 2 * m * u * q[0] + u * u * ex, m * m * Y + 2 * m * u * q[1] + u * u * ey]; });
      else {
        let rx = q[0], ry = q[1]; const a = (X - ex) / 2, b = (Y - ey) / 2, k = Math.sqrt(a * a / (rx * rx) + b * b / (ry * ry)); if (k > 1) { rx *= k; ry *= k; }
        const den = rx * rx * b * b + ry * ry * a * a, m = Math.sqrt(Math.max(0, (rx * rx * ry * ry - den) / den)) * (q[3] === q[4] ? -1 : 1), cx = m * rx * b / ry, cy = -m * ry * a / rx;
        const t0 = Math.atan2((b - cy) / ry, (a - cx) / rx); let dt = Math.atan2((-b - cy) / ry, (-a - cx) / rx) - t0; if (q[4] && dt < 0) dt += 2 * Math.PI; if (!q[4] && dt > 0) dt -= 2 * Math.PI;
        many(Math.abs(dt) * (rx + ry) / 2, u => [cx + (X + ex) / 2 + rx * Math.cos(t0 + dt * u), cy + (Y + ey) / 2 + ry * Math.sin(t0 + dt * u)]);
      }
      x = ex; y = ey; E.push(S[S.length - 1]);
    }
    return '';
  });
  return { P, S, E, L: S.length ? S[S.length - 1] : 0 };
}
const along = (F, s) => {
  const { P, S } = F; let a = 0, b = S.length - 1; if (s <= 0) return P[0]; if (s >= F.L) return P[b];
  while (b - a > 1) { const m = (a + b) >> 1; if (S[m] <= s) a = m; else b = m; }
  const k = (s - S[a]) / ((S[b] - S[a]) || 1); return [P[a][0] + (P[b][0] - P[a][0]) * k, P[a][1] + (P[b][1] - P[a][1]) * k];
};
const mv = p => `M${f1(p[0])} ${f1(p[1])}`;
const curve = p => mv(p[0]) + smooth(p);
const lines = p => p.map(q => `L${f1(q[0])} ${f1(q[1])}`).join('');
/* a hand-drawn ring: starts at angle a0, turns by t (negative = counter-clockwise on screen), opens slightly as it goes */
const ringPts = (cx, cy, rx, ry, a0, t, open = .1) => Array.from({ length: 19 }, (_, i) => { const u = i / 18, a = a0 + t * u, r = 1 + open * u; return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; });
const starPts = (cx, cy, r) => [-18, 126, 270, 54, 198, -18].map(a => { const t = a * Math.PI / 180; return [cx + Math.cos(t) * r, cy + Math.sin(t) * r]; });
/* a ripple that starts and ends flat */
const ripple = (x1, y1, x2, y2, amp, step) => { const n = Math.max(2, Math.round(Math.abs(x2 - x1) / step)), p = []; for (let i = 0; i <= n * 6; i++) { const u = i / (n * 6), e = Math.sin(Math.PI * Math.min(1, u * 1.15 + .02)); p.push([x1 + (x2 - x1) * u, y1 + (y2 - y1) * u + Math.sin(u * n * Math.PI * 2) * amp * Math.max(0, e)]); } return p; };

const BEND = {
  plain(g, x) { return { d: [curve([[x, 0], [x + 8, g.h * .5], [x, g.h]])], out: x }; },
  /* out of the marker, through your name if you gave one, then around the 100 */
  hero(g) {
    const tp = ORR && ORR.tip && ORR.tip(), pn = ORR && ORR.panel && ORR.panel(), o = g.r('.orr'), c = g.r('.c100'), cp = g.r('.copy');
    if (!tp || !pn || !o || !c || !cp) return { d: [''], out: g.R };
    const t = [o.x + tp.x / g.q, o.y + tp.y / g.q], pr = o.x + pn.r / g.q, py = o.y + pn.t / g.q, two = o.x + o.w <= cp.x + 14;
    const pad = clamp(7, c.h * .24, 13), ring = ringPts(c.cx - 1, c.cy + 2, c.w / 2 + pad, c.h / 2 + 3, Math.PI * .97, -Math.PI * 2.02, .08);
    const nb = g.pen && g.r('.nm-space'), out = [], name = [];
    let S, E, X, yU;
    if (nb && nb.h > 20) {
      const p = g.pen, side = Math.min(34, (g.w - nb.x - nb.w) * .55), k = Math.min(nb.h / 1180, (nb.w - 30) / (p.w + 60)), Y = nb.y + nb.h * .69, xy = z => [X + z[0] * k, Y - z[1] * k];
      X = nb.x + nb.w - (side > 20 ? 6 : 24); yU = nb.y + nb.h + 1;
      p.s.forEach(s => name.push(penD(s, k, X, Y)));
      const body = p.s.filter(s => !s.dot), last = body[body.length - 1], z = last[last.length - 1];
      S = xy(p.s[0][0]); S.r = nb.x + nb.w + side; E = xy(Array.isArray(z[0]) ? z[2] : z); S.x0 = X + p.x0 * k;
    }
    /* under the name from left to right, up around its end, and into the first letter */
    const under = (from = -1e9) => { const e = S.r, d = yU - S[1], a = Math.min(e - 70, Math.max(S.x0 - 46, from)); return [[a, yU + 5], [(a + e) / 2, yU + 3], [e - 44, yU + 1], [e - 9, yU - d * .13], [e, yU - d * .5], [(e + S[0]) / 2 + 3, S[1] - 10], S]; };
    const leave = () => E[0] < c.x - 34
      ? [E, [E[0] - 17, E[1] + (yU - E[1]) * .3], [E[0] - 12, yU + 2], [(E[0] + c.x) / 2 - 22, yU + (c.cy - yU) * .62], ...ring]      /* a long name: go down outside it */
      : [E, [Math.min(E[0] - 12, (E[0] + c.x) / 2), E[1] + 7], [c.x - 26, E[1] + (c.cy - E[1]) * .56], ...ring];
    /* when the 100 is far and there is no height for a flourish, the pen lifts instead of running back beside its own line */
    const exit = tail => E[0] - c.x > 7 * (yU - E[1]) ? [curve([...ring, ...tail])] : [curve([...leave(), ...tail])];
    if (!two) {
      const y = py - 22; out.push(curve([t, [t[0] + 26, y - 6], ...ripple(t[0] + 54, y, g.w + 16, y - 8, 13, 64)]));
      if (S) out.push(curve([[-18, yU + 12], ...under()]), ...name, ...exit([])); else out.push(curve(ring));
      return { d: out, out: g.R, nm: S ? [2, 2 + name.length] : null };
    }
    const y0 = Math.min(t[1] - 24, py - 40), gap = cp.x - pr, xe = pr + Math.max(16, gap / 2), amp = clamp(11, (xe - t[0]) / 26, 25), step = clamp(74, (xe - t[0]) / 5, 116);
    const b = c.y + c.h, H = g.h - b, tail = [[c.x - 62, b + Math.min(22, H * .2)], [xe + 10, b + Math.min(112, H * .46)], [xe - 2, b + Math.max(H - 90, H * .7)], [xe - 6, b + Math.max(H - 30, H * .9)], [xe - 6, g.h]];
    if (S) {
      const u = under(xe + 58); out.push(curve([t, [t[0] + 34, y0 + 6], ...ripple(t[0] + 74, y0, xe - 34, y0, amp, step), [xe - 10 + (u[0][0] - xe) * .5, y0 + (yU - y0) * .62], ...u]), ...name, ...exit(tail));
      return { d: out, out: xe - 6, nm: [1, 1 + name.length] };
    }
    out.push(curve([t, [t[0] + 34, y0 + 6], ...ripple(t[0] + 74, y0, c.x - 60, c.cy - 4, amp, step), ...ring, ...tail]));
    return { d: out, out: xe - 6 };
  },
  exam(g, x) {
    const r = g.r('.ruler'), l = g.r('.rl-lost'); if (!r || !l) return BEND.plain(g, x);
    const y = l.cy, rx = r.x + r.w, t = g.r('.exam-t');
    const go = g.mob ? [[g.R, 0], [g.R, y - 70]] : [[x, 0], [x, 26], [x + 90, Math.max(64, t.y - 62)], [(x + rx) / 2 + 60, Math.max(70, t.y - 54)], [g.R - 40, Math.max(74, t.y - 44)], [g.R + 3, t.y + t.h * .45]];
    return { d: [curve([...go, [rx + (g.mob ? 8 : 16), y - 26], [rx, y]]) + `L${f1(r.x + 26)} ${f1(y)}` + smooth([[r.x + 26, y], [r.x + 2, y + 14], [g.L, y + (g.mob ? 56 : 84)], [g.L, g.h - 20], [g.L, g.h]])], out: g.L };
  },
  cent(g, x) {
    const b = g.r('#dots'), u = b.w / 15, at = ([r, c]) => [b.x + (c + .5) * u, b.y + (r + .5) * u];
    const one = [[1, 0], [0, 1]].map(at), down = [[2, 1], [4, 1], [5.6, 1]].map(at), z1 = DOTS_0.map(([r, c]) => at([r, c + 4])), z2 = DOTS_0.map(([r, c]) => at([r, c + 10]));
    const pts = [[x, 0], [g.L, b.y * .55], [g.L + (g.mob ? 2 : 10), b.y + u * 1.6], ...one, ...down, at([6.1, 2]), at([4.6, 3.05]), at([1.2, 3.4]), at([-.35, 4.3]), ...z1.slice(0, 15), at([.1, 6]), at([-.7, 6.6]), at([-.75, 9]), ...z2.slice(0, 15), at([0, 12])];
    return { d: [curve([...pts, at([-.8, 11.9]), at([-1, 13.6]), [g.R, b.y + u * 1.1], [g.R, b.y + b.h * .7], [g.R, g.h - 30], [g.R, g.h]])], out: g.R };
  },
  honor(g, x) {
    const s = g.r('.honor-star'), h = g.r('.honor-h'), n = g.r('.nm-rows'), v = starPts(s.cx, s.cy, s.w * .6), y = (h.y + h.h + n.y) / 2;
    return { d: [curve([[x, 0], [g.R, s.y - 10], v[0]]) + lines(v.slice(1)) + smooth([v[5], [v[5][0] + 14, v[5][1] + 40], [s.cx + s.w * .3, y - 4], [s.cx - g.w * .22, y + 6], [g.w * .3, y - 6], [g.L + 20, y + 8], [g.L, y + 90], [g.L, g.h - 30], [g.L, g.h]])], out: g.L };
  },
  lesson(g, x) {
    const y = g.r('.les-play').cy, a = g.mob ? -12 : 130, z = g.w - a;
    g.str = { y, a, z };
    return { d: [g.mob ? '' : curve([[x, 0], [g.L, y - 150], [g.L + 13, y - 42], [(g.L + a) / 2 + 8, y - 4], [a, y]]), `M${a} ${f1(y)}L${f1(z)} ${f1(y)}`, g.mob ? '' : curve([[z, y], [(z + g.R) / 2 - 8, y + 4], [g.R - 13, y + 42], [g.R, y + 150], [g.R, g.h]])], out: g.R };
  },
  results(g, x) {
    const b = g.r('#h-res b') || g.r('#h-res'), f = g.r('.fan'), y = b.y + b.h + 4;
    const end = g.mob ? [[b.x - 30, y - 3], [b.x - 110, y - 8], [g.L, y - 30], [g.L - 4, y + 60], [g.L, g.h]] : [[b.x - 26, y - 2], [Math.max(g.L + 60, b.x - 260), y + 12], [g.L, y + 90], [g.L, g.h]];
    return { d: [curve(g.mob ? [[x, 0], [g.R, f.y + f.h], [g.R, y - 40], [b.x + b.w * .7, y + 6], ...end] : [[x, 0], [g.R, f.y + f.h * .3], [f.x + f.w * .8, f.y + f.h * .72], [(f.x + b.x + b.w) / 2 + 20, y + 22], [b.x + b.w * .6, y + 3], ...end])], out: g.L };
  },
  books(g, x) {
    const s = g.r('.shelf'), y = s.y + 3, a = g.mob ? -16 : 128;
    return { d: [curve([[x, 0], [g.L, y - 160], [g.mob ? g.L : g.L + 20, y - 34], [a, y]]) + `L${f1(g.w - a)} ${f1(y)}` + smooth([[g.w - a, y], [g.mob ? g.R : g.R - 20, y + 34], [g.R, y + 150], [g.R, g.h]])], out: g.R };
  },
  cta(g, x) {
    const b = g.r('.ctas .btn'), rx = b.w / 2 + (g.mob ? 10 : 18), ry = b.h / 2 + (g.mob ? 9 : 13);
    return { d: [curve([[x, 0], [g.R, b.y - 130], [Math.min(g.R, b.x + b.w + 52), b.y - 60], ...ringPts(b.cx, b.cy, rx, ry, -.5, Math.PI * 1.94, .1)])], out: 0 };
  }
};

function startHome(seen) {
  const main = $('#main'), still = RM.matches;
  const secs = $$('[data-ink]', main).map(el => ({ el, kind: el.dataset.ink, svg: $('.ink', el) }));
  const pen = D.createElement('span'); pen.className = 'pen'; pen.setAttribute('aria-hidden', 'true'); pen.innerHTML = '<svg viewBox="0 0 40 40"><path d="M20 2C21.6 13.2 26.8 18.4 38 20 26.8 21.6 21.6 26.8 20 38 18.4 26.8 13.2 21.6 2 20 13.2 18.4 18.4 13.2 20 2Z"/></svg>';
  if (!still) main.appendChild(pen);
  let segs = [], cur = 0, goal = 0, total = 0, raf = 0, alive = true, queued = 0, last = 0, released = still || seen, heroL = 0, heroB = 0, STR = null, q = 1, nameAt = null, nameBox = null, now = null;
  const ac = new AbortController(), on = (el, t, f, o = {}) => el && el.addEventListener(t, f, Object.assign({ signal: ac.signal, passive: true }, o));

  const build = () => {
    queued = 0; if (!alive) return;
    const keep = total ? cur / total : 0, wide = mq('(min-width:1000px)'); q = unit();
    const w = main.clientWidth / q, gut = (parseFloat(getComputedStyle($('.hero')).paddingLeft) || 16) / q;
    let x = w * .58; segs = []; total = 0; heroL = 0; nameAt = null;
    for (const s of secs) {
      const b = s.el.getBoundingClientRect(), mob = !wide, off = mob ? -14 : gut * .5;
      const g = { q, w: b.width / q, h: b.height / q, mob, L: off, R: b.width / q - off, pen: s.kind === 'hero' ? penOf() : null, r: k => { const n = $(k, s.el); if (!n) return null; const z = n.getBoundingClientRect(), v = { x: (z.left - b.left) / q, y: (z.top - b.top) / q, w: z.width / q, h: z.height / q }; v.cx = v.x + v.w / 2; v.cy = v.y + v.h / 2; return v; } };
      let r; try { r = (BEND[s.kind] || BEND.plain)(g, x); } catch (e) { r = BEND.plain(g, x); }
      x = r.out; s.top = b.top + W.scrollY; if (s.kind === 'hero') heroB = s.top + b.height; if (g.str) STR = Object.assign(STR || {}, g.str, { sec: s });
      /* the drawing is laid out in 16px units and stretched with the page */
      s.svg.setAttribute('viewBox', `0 0 ${f1(g.w)} ${f1(g.h)}`); s.svg.setAttribute('preserveAspectRatio', 'none');
      while (s.svg.children.length < r.d.length) s.svg.insertAdjacentHTML('beforeend', '<g><path class="ink-g"/><path class="ink-p"/></g>');
      while (s.svg.children.length > r.d.length) s.svg.lastElementChild.remove();
      s.gs = $$('.ink-g', s.svg); s.ps = $$('.ink-p', s.svg);
      s.ps.forEach((p, i) => {
        const d = r.d[i] || '', isN = r.nm && i >= r.nm[0] && i < r.nm[1]; p.setAttribute('d', d); s.gs[i].setAttribute('d', d); p.parentNode.setAttribute('class', isN ? 'wr' : r.nm && i === r.nm[0] - 1 ? 'ld' : '');
        if (!d) return;
        const F = flat(d), L = F.L, tb = [], n = clamp(24, Math.round(L / 22), 160); let my = -1e9;
        if (s.kind !== 'hero') for (let k = 0; k <= n; k++) { my = Math.max(my, along(F, L * k / n)[1]); tb.push(my); }
        if (isN && !nameAt) nameAt = [total, 0];
        segs.push({ s, i, p, g: s.gs[i], F, L, at: total, tb, shown: -1, v: isN ? 640 : s.kind === 'hero' ? 1500 : 4200, nm: isN }); total += L; if (s.kind === 'hero') heroL = total;
        if (isN) nameAt[1] = total;
      });
    }
    if (nameAt) { const z = segs.filter(k => k.nm).map(k => k.p.getBBox()), x0 = Math.min(...z.map(k => k.x)), x1 = Math.max(...z.map(k => k.x + k.width)), y0 = Math.min(...z.map(k => k.y)), y1 = Math.max(...z.map(k => k.y + k.height)); nameBox = { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: Math.max(60, x1 - x0) }; }
    if (still) cur = total; else if (keep) cur = Math.max(released ? Math.min(heroL, cur) : 0, keep * total);
    if (seen && cur < heroL) cur = heroL;
    aim(); draw(); wake();
  };
  /* the length of line that lies above a given height of the page */
  const above = Y => {
    let t = heroL;
    for (const z of segs) {
      if (z.s.kind === 'hero') continue;
      const y = (Y - z.s.top) / q; let k = -1; while (k + 1 < z.tb.length && z.tb[k + 1] <= y) k++;
      if (k < 0) break; t = z.at + z.L * k / (z.tb.length - 1); if (k < z.tb.length - 1) break;
    }
    return t;
  };
  /* how much of the line the page has uncovered so far; it never goes back */
  const aim = () => {
    if (!total) return;
    let t = released ? above(W.scrollY + innerHeight * .7) : 0;
    /* after a quick jump down the pen carries on from the top of the screen, not from where it was left */
    if (released && !still && W.scrollY - 40 > heroB) { const past = Math.min(total, above(W.scrollY - 40)); if (past > cur) { cur = past; draw(); } }
    if (released && W.scrollY + innerHeight > D.documentElement.scrollHeight - 30) t = total;
    goal = still ? total : Math.max(goal > total ? total : goal, t);
  };
  const draw = () => {
    let head = null; now = null;
    for (const z of segs) {
      const v = clamp(0, cur - z.at, z.L);
      if (v !== z.shown) {
        z.shown = v; const full = v >= z.L - .5, da = full ? 'none' : `${f1(v)} ${f1(z.L + 20)}`;
        z.p.style.strokeDasharray = z.g.style.strokeDasharray = da; z.p.style.visibility = z.g.style.visibility = v > .5 || (full && z.L < 1) ? '' : 'hidden';
        if (full && STR && z.s === STR.sec && z.i === 1 && !STR.live) { STR.live = true; if (!still) pluck(); }
      }
      if (v > 0) head = z;
    }
    if (head && !still) {
      const [x, y] = along(head.F, cur - head.at), pt = { x, y }; now = { z: head, x, y };
      pen.style.transform = `translate(${f1(pt.x * q)}px,${f1(head.s.top - main.offsetTop + pt.y * q)}px)`; pen.classList.toggle('dark', head.s.kind === 'cta'); pen.classList.toggle('over', head.s.kind === 'cent'); pen.classList.add('on');
    }
  };
  const tick = tm => {
    raf = 0; if (!alive) return;
    const dt = Math.min(.05, last ? (tm - last) / 1000 : .016); last = tm;
    const gap = goal - cur;
    if (gap > .4) { const cap = now && now.z.nm ? 640 : cur < heroL ? 1500 : 4200; cur = Math.min(goal, cur + Math.min(cap * dt, Math.max(gap * (1 - Math.exp(-6 * dt)), 90 * dt))); draw(); }
    const s = STR && STR.busy ? string(dt) : false, b = BOARD.step(tm, dt);
    const go = goal - cur > .4; pen.classList.toggle('rest', !go);
    if (go || s || b) wake(); else last = 0;
  };
  const wake = () => { if (!raf && alive && !still) raf = requestAnimationFrame(tick); };

  /* the string in the lesson section: a real 1-D wave, fixed at both ends */
  const N = 90, u = new Float32Array(N + 1), v = new Float32Array(N + 1);
  const bead = $('#les-play');
  const string = dt => {
    const K = 170000, B = 34, n = Math.max(1, Math.ceil(dt / .0016)), h = dt / n; let e = 0;
    if (STR.hold == null) for (let s = 0; s < n; s++) {
      for (let i = 1; i < N; i++) v[i] += h * (K * (u[i - 1] - 2 * u[i] + u[i + 1]) + B * (v[i - 1] - 2 * v[i] + v[i + 1]) - 1.5 * v[i]);
      for (let i = 1; i < N; i++) u[i] += h * v[i];
    }
    let d = ''; for (let i = 0; i <= N; i++) { d += `${i ? 'L' : 'M'}${f1(STR.a + (STR.z - STR.a) * i / N)} ${f1(STR.y + u[i])}`; e = Math.max(e, Math.abs(u[i]) + Math.abs(v[i]) * .02); }
    STR.sec.ps[1].setAttribute('d', d); STR.sec.gs[1].setAttribute('d', d);
    if (bead) { const r = ((bead.offsetLeft + bead.offsetWidth / 2) / q - STR.a) / (STR.z - STR.a), k = clamp(0, Math.round(r * N), N); bead.style.translate = `0 ${f1(u[k] * q)}px`; }
    if (e < .15 && STR.hold == null) { u.fill(0); v.fill(0); STR.busy = false; return false; }
    return true;
  };
  const pluck = (at = .3, a = 34) => { const m = Math.round(N * at); for (let i = 0; i <= N; i++) { u[i] = a * (i < m ? i / m : (N - i) / (N - m)); v[i] = 0; } STR.busy = true; wake(); };
  const les = $('.hs-lesson', main);
  if (les && !still) {
    let py = null;
    const free = () => { const m = STR.hold, a = u[m]; STR.hold = null; if (Math.abs(a) > 5) SND.pluck(m / N, Math.abs(a) / 74); };
    const mvS = e => {
      if (!STR || !STR.live) return;
      const b = les.getBoundingClientRect(), x = (e.clientX - b.left) / q, y = (e.clientY - b.top) / q - STR.y, lim = e.pointerType === 'mouse' ? 74 : 48;
      const m = Math.round((x - STR.a) / (STR.z - STR.a) * N);
      if (STR.hold == null && py != null && Math.sign(py) !== Math.sign(y) && Math.abs(y - py) < 260 && m > 3 && m < N - 3) STR.hold = m;
      if (STR.hold != null) {
        if (Math.abs(y) > lim || m < 3 || m > N - 3) free();
        else { STR.hold = m; for (let i = 0; i <= N; i++) { u[i] = y * (i < m ? i / m : (N - i) / (N - m)); v[i] = 0; } }
        STR.busy = true; wake();
      }
      py = y;
    };
    on(les, 'pointermove', mvS); on(les, 'pointerdown', mvS);
    on(les, 'pointerleave', () => { py = null; if (STR && STR.hold != null) { free(); wake(); } });
    on(les, 'pointercancel', () => { py = null; if (STR) STR.hold = null; });
  }

  /* the glass board: whatever you draw comes alive; a line rings like a string, a loop turns into an orbit */
  const BOARD = (() => {
    const cv = $('#board'), hero = $('.hero', main), orr = $('#orr'), btn = $('#pen-btn');
    if (!cv || !btn || still) { if (btn) btn.hidden = true; return { step: () => false, stroke: () => null }; }
    const c = cv.getContext('2d'); let W0 = 0, H0 = 0, dpr = 1, S = [], now0 = 0, live = null, mode = false, used = false;
    const size = () => { const b = hero.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1); W0 = b.width; H0 = b.height; cv.width = W0 * dpr; cv.height = H0 * dpr; };
    const pt = e => { const b = hero.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    const prep = s => {
      const p = s.p, cum = [0]; for (let i = 1; i < p.length; i++) cum.push(cum[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
      const L = cum[cum.length - 1], n = clamp(12, Math.round(L / 7), 140), a = []; let j = 0;
      for (let i = 0; i <= n; i++) { const t = L * i / n; while (j < p.length - 2 && cum[j + 1] < t) j++; const k = (t - cum[j]) / ((cum[j + 1] - cum[j]) || 1); a.push([p[j][0] + (p[j + 1][0] - p[j][0]) * k, p[j][1] + (p[j + 1][1] - p[j][1]) * k]); }
      for (let r = 0; r < 3; r++) for (let i = 1; i < n; i++) { a[i][0] = (a[i - 1][0] + 2 * a[i][0] + a[i + 1][0]) / 4; a[i][1] = (a[i - 1][1] + 2 * a[i][1] + a[i + 1][1]) / 4; }
      s.L = L; s.q = a; s.loop = L > 170 && Math.hypot(a[0][0] - a[n][0], a[0][1] - a[n][1]) < L * .2;
      s.nm = a.map((_, i) => { const b = a[Math.max(0, i - 1)], e = a[Math.min(n, i + 1)], m = Math.hypot(e[0] - b[0], e[1] - b[1]) || 1; return [-(e[1] - b[1]) / m, (e[0] - b[0]) / m]; });
      s.t = performance.now(); s.life = s.loop ? 7500 : 3600; return s;
    };
    const trace = (a, close) => { c.beginPath(); a.forEach((z, i) => i ? c.lineTo(z[0], z[1]) : c.moveTo(z[0], z[1])); if (close) c.closePath(); };
    const ink = al => { c.lineCap = c.lineJoin = 'round'; c.strokeStyle = `rgba(5,32,70,${.55 * al})`; c.lineWidth = 10 * q; c.stroke(); c.strokeStyle = `rgba(255,255,255,${al})`; c.lineWidth = 5 * q; c.stroke(); };
    const step = (tm, dt) => {
      if (!S.length && !live) { if (now0) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); now0 = 0; } return false; }
      now0 = tm; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W0, H0);
      S = S.filter(s => tm - s.t < s.life);
      for (const s of S) {
        const t = (tm - s.t) / 1000, al = Math.min(1, (s.life - (tm - s.t)) / 900), n = s.q.length - 1;
        if (s.loop) {
          trace(s.q, true); ink(al * .9);
          const sp = 230 / s.L * n; s.o = ((s.o || 0) + dt * sp) % n;
          for (let k = 14; k >= 0; k--) { const j = ((s.o - k * .55) % n + n) % n, a = s.q[Math.floor(j)], b = s.q[(Math.floor(j) + 1) % n], m = j % 1; c.beginPath(); c.arc(a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m, (k ? 7 * (1 - k / 16) : 11) * q, 0, 7); c.fillStyle = k ? `rgba(252,217,4,${al * .28 * (1 - k / 15)})` : `rgba(252,217,4,${al})`; c.fill(); if (!k) { c.lineWidth = 2.5 * q; c.strokeStyle = `rgba(5,32,70,${al})`; c.stroke(); } }
        } else {
          const A = Math.min(20, 6 + s.L * .035) * Math.exp(-1.15 * t), w0 = 2 * Math.PI * clamp(1.6, 900 / s.L, 5);
          trace(s.q.map((a, i) => { const x = i / n * Math.PI, d = A * (Math.sin(x) * Math.cos(w0 * t) + .55 * Math.sin(2 * x) * Math.cos(2 * w0 * t) + .3 * Math.sin(3 * x) * Math.cos(3 * w0 * t)); return [a[0] + s.nm[i][0] * d, a[1] + s.nm[i][1] * d]; })); ink(al);
        }
      }
      if (live && live.p.length > 1) { trace(live.p); ink(1); }
      return true;
    };
    const start = e => { live = { p: [pt(e)], id: e.pointerId }; if (!used) { used = true; btn.classList.add('used'); } wake(); };
    const move = e => { if (!live || e.pointerId !== live.id) return; const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; (evs.length ? evs : [e]).forEach(z => { const a = pt(z), b = live.p[live.p.length - 1]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 3) live.p.push(a); }); wake(); };
    const end = e => { if (!live || (e && e.pointerId !== live.id)) return; const s = live; live = null; if (s.p.length > 5) { S.push(prep(s)); if (S.length > 6) S.shift(); } wake(); };
    on(orr, 'pointerdown', e => {
      if (e.button || e.target.closest('.pl,.sy,.pen-btn')) return;
      if (e.pointerType !== 'mouse' && !mode) return;
      if (e.cancelable) e.preventDefault(); try { orr.setPointerCapture(e.pointerId); } catch (x) { /* gone */ } start(e);
    }, { passive: false });
    on(orr, 'pointermove', move); on(orr, 'pointerup', end); on(orr, 'pointercancel', end);
    on(btn, 'click', () => {
      if (mq('(hover: none)')) { mode = !mode; orr.classList.toggle('drawing', mode); btn.setAttribute('aria-pressed', mode); $('span', btn).textContent = mode ? 'خلصت الرسم' : 'ارسم على السبورة'; if (!mode) return; }
      /* a short demo: one loop, one string */
      const o = orr.getBoundingClientRect(), h = hero.getBoundingClientRect(), x = o.left - h.left, y = o.top - h.top;
      const loop = Array.from({ length: 60 }, (_, i) => { const a = i / 58 * Math.PI * 2 - 1.2; return [x + o.width * .74 + Math.cos(a) * o.width * .13, y + o.height * .74 + Math.sin(a) * o.width * .085]; });
      S.push(prep({ p: loop })); S.push(prep({ p: Array.from({ length: 30 }, (_, i) => [x + o.width * (.1 + .36 * i / 29), y + o.height * (.88 - .03 * Math.sin(i / 29 * 3.1))]) })); used = true; btn.classList.add('used'); wake();
    });
    size(); const ro = new ResizeObserver(size); ro.observe(hero); ac.signal.addEventListener('abort', () => ro.disconnect());
    return { step, stroke: () => live && live.p.length > 2 ? [live.p[live.p.length - 1][0] - live.p[0][0], live.p[live.p.length - 1][1] - live.p[0][1]] : null };
  })();

  /* countdown ruler */
  const rg = $('#ex-r', main);
  if (rg) {
    const days = +rg.max + 1, nEl = $('#ex-n'), wEl = $('#ex-w'), mEl = $('#ex-m'), base = mEl.textContent, rl = $('#ruler'), mid = $('#ex-mid');
    const upd = () => {
      const k = +rg.value, left = days - k, dt = new Date(today().getTime() + k * 864e5), wk = Math.floor(k / 7);
      nEl.textContent = left; wEl.textContent = dayWord(left); rl.style.setProperty('--p', k / days);
      if (mid) rl.classList.toggle('late', k > +mid.dataset.b);
      const when = `${dt.getUTCDate()} ${MONTHS[dt.getUTCMonth()]}`;
      mEl.textContent = k ? `إذا تبدي من ${when}، هذا كل اللي يبقالك. ${wk ? `ضاع ${cnt(wk, 'أسبوع', 'أسبوعين', 'أسابيع', 'أسبوع')}${mid && k > +mid.dataset.b ? '، وفاتك نصف السنة' : ''}.` : ''}` : base;
      rg.setAttribute('aria-valuetext', k ? `تبدي ${when}، باقي ${left} ${dayWord(left)}` : `تبدي اليوم، باقي ${days} ${dayWord(days)}`);
    };
    on(rg, 'input', upd);
  }

  /* the 100 made of faces: one tab stop, arrows walk between the faces */
  const dots = $('#dots', main), who = $('#who', main); let cyc = 0;
  if (dots && who) {
    const list = $$('.dot[data-id]', dots), all = data().stars; let ix = 0, hov = false, inView = false;
    const set = i => { ix = (i + list.length) % list.length; const el = list[ix], it = all.find(z => z.id === el.dataset.id); list.forEach(z => { z.classList.toggle('act', z === el); z.tabIndex = z === el ? 0 : -1; }); if (it) { who.dataset.id = it.id; who.innerHTML = whoHTML(it); } };
    set(0);
    const near = e => { const t = D.elementFromPoint(e.clientX, e.clientY), b = t && t.closest && t.closest('.dot[data-id]'); if (b) { const i = list.indexOf(b); if (i !== ix) set(i); } };
    on(dots, 'pointerenter', () => { hov = true; }); on(dots, 'pointerleave', () => { hov = false; });
    on(dots, 'pointermove', near);
    on(dots, 'focusin', e => { const i = list.indexOf(e.target); if (i >= 0) { hov = true; if (i !== ix) set(i); } }); on(dots, 'focusout', () => { hov = false; });
    on(dots, 'keydown', e => {
      const d = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key], i = list.indexOf(e.target); if (!d || i < 0) return;
      e.preventDefault(); const P = list.map((_, k) => DOTS[k]), a = P[i]; let best = -1, bd = 1e9;
      P.forEach((z, k) => { const al = (z[0] - a[0]) * d[0] + (z[1] - a[1]) * d[1], sd = Math.abs((z[0] - a[0]) * d[1]) + Math.abs((z[1] - a[1]) * d[0]); if (al > 0 && al + sd * 2.2 < bd) { bd = al + sd * 2.2; best = k; } });
      if (best >= 0) { set(best); list[best].focus({ preventScroll: true }); }
    }, { passive: false });
    /* on touch the first tap picks the face, the card under the heading opens it */
    on(dots, 'click', e => { const b = e.target.closest('.dot[data-id]'); if (b && mq('(hover: none)') && e.detail) { e.stopPropagation(); e.preventDefault(); set(list.indexOf(b)); } }, { passive: false });
    const io = new IntersectionObserver(es => { inView = es[0].isIntersecting; }, { threshold: .2 }); io.observe(dots);
    if (!still) cyc = setInterval(() => { if (inView && !hov && !D.hidden && !dots.contains(D.activeElement)) set(ix + 1); }, 2600);
    ac.signal.addEventListener('abort', () => { io.disconnect(); clearInterval(cyc); });
  }

  /* names ride with the scroll, nothing moves on its own */
  const rows = $$('.nm-row', main).map(el => ({ el, p: $('p', el), k: +el.dataset.dir }));
  const ride = () => { for (const r of rows) { const b = r.el.getBoundingClientRect(); if (b.bottom < -80 || b.top > innerHeight + 80) continue; const t = 1 - (b.top + b.height) / (innerHeight + b.height), over = Math.max(0, r.p.scrollWidth - r.el.clientWidth), run = Math.min(over, innerWidth * 1.1); r.p.style.transform = `translate3d(${f1(r.k > 0 ? t * run : over * .5 + (1 - t) * run * .8)}px,0,0)`; } };
  const vio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); vio.unobserve(e.target); } }), { threshold: .22 });
  secs.forEach(s => vio.observe(s.el)); ac.signal.addEventListener('abort', () => vio.disconnect());

  on(W, 'scroll', () => { aim(); ride(); if (goal - cur > .4) wake(); });
  const queue = () => { if (!queued) queued = requestAnimationFrame(build); };
  const ro = new ResizeObserver(queue); ro.observe(main); ac.signal.addEventListener('abort', () => ro.disconnect());
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(() => { if (alive) queue(); });
  /* the line starts when his hand can move with it; a slow connection never holds it for more than a moment */
  if (!released) { let n = 0; const rel = () => { if (!alive) return; if ((rigWait || (UI.name && !PEN_T)) && n++ < 16) { setTimeout(rel, 100); return; } build(); released = true; aim(); wake(); }; setTimeout(rel, 1250); }
  INK = {
    queue,
    /* what his hand follows: your own stroke on the glass, or the name the line is writing */
    stroke: () => { const s = BOARD.stroke(); if (s) return s; if (!now || !now.z.nm || goal - cur < .5) return null; const k = 150 / nameBox.w; return [(now.x - nameBox.x) * k, (now.y - nameBox.y) * k]; },
    writing: () => cur < heroL - 1 && goal > cur && !(now && now.z.nm),
    /* write a new name: the line starts again from the marker */
    write() { released = true; seen = false; build(); if (!still) { cur = 0; goal = Math.max(goal, heroL); draw(); wake(); } },
    pluck() { if (STR && STR.live && !still) pluck(); },
    stop() { alive = false; cancelAnimationFrame(raf); cancelAnimationFrame(queued); ac.abort(); pen.remove(); }
  };
  build(); ride();
}
