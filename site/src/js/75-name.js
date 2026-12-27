/* ---------- your name, written by the teacher's marker ---------- */
let PEN_T = typeof PEN_INLINE !== 'undefined' ? PEN_INLINE : null, penP = null;
const loadPen = () => PEN_T ? Promise.resolve(PEN_T) : (penP || (penP = fetch(__PEN_URL__).then(r => { if (!r.ok) throw new Error('pen'); return r.json(); }).then(j => (PEN_T = j)).catch(e => { penP = null; throw e; })));
const penOf = () => UI.name && PEN_T ? penName(UI.name, PEN_T) : null;
const NOT_NAMES = new Set('105rz8i 109ghg9 10p7m41 15h2qfh 1763175 17q8yj5 17vqxk2 18nzakn 19z85tm 1a56kt2 1cvkf7e 1dd2ewy 1e30knb 1eohc9v 1ewjaq6 1fc7sx1 1g6wmlu 1g9hlte 1gqla13 1ipcla7 1iyxm07 1jws87q 1kkua5p 1l4wwgc 1pcfwo4 1piqjjo 1qyf9ug 1r8q3au 1slmsio 1sq9l7w 1tqmijl 1u38b4c 1uboiha 1ugq9tr 1v52u0c 1v9ugzy 1vk8doz 1xy3yh7 1y54pvr 29kevj 2oey29 2q1j27 30dee1 38iykn 39o573 3gf84e 3zq846 475bg1 4nx9gd 5akgk3 5p7iim 5sd1ig 6hfk1v 7ww9mk 81g1wz 826dxw 82g7ql 8yrsjh afq6fe b6om39 brfqc8 d5yvie dj4ulx edx3tw f14pap fm4qya g3g45x gm69ah h9uqu3 jjjdce jo0b6m l2a0e2 migk1 o06w5d o3j529 oardtd op9ybp p45q65 pb3dtp pukct pze2v4 rkbze4 rl6af1 rzfgpv ug6ent uib0yj ulzd6w uq60cs utgkcw uzwe6x vpob96 wsw7jq wuixqf x11owr x82flj xscx25 yy6i0g zp4e2c zpr3cz zrmlsj'.split(' '));
const plainAr = t => normAr(t).replace(/[ۀە]/g, 'ه').replace(/گ|ک/g, 'ك').replace(/[یێ]/g, 'ي').replace(/(.)\1+/g, '$1');
/* one name, Arabic letters, short enough to be written well */
function cleanName(raw) {
  const t = String(raw || '').normalize('NFC').replace(/[ً-ْٰـ\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim();
  if (!t) return { name: '', err: 'اكتب اسمك أول.' };
  if (/[a-z]/i.test(t)) return { err: 'اكتبه بالحروف العربية حتى يكتبه الأستاذ.' };
  if (!/^[ء-غف-يٱپچڤژگکیێڵڕۆەھ ]+$/.test(t)) return { err: 'حروف بس، بدون أرقام ورموز.' };
  if (t.replace(/ /g, '').length < 2) return { err: 'اكتب اسمك كامل.' };
  if (t.length > 16 || t.split(' ').length > 3) return { err: 'اسمك الأول يكفي.' };
  const w = t.split(' ').flatMap(x => [x, x.replace(/^(ال|يا|ابن|بن|ابو|أبو|ام|أم|اخو|اخت)/, '')]).concat(t.replace(/ /g, '')).map(plainAr);
  if (w.some(x => NOT_NAMES.has(hash(x).split('.')[0]))) return { err: 'اكتب اسمك الأول بس.' };
  return { name: t };
}
function applyName() {
  $$('[data-nm]').forEach(e => { e.textContent = NM[e.dataset.nm](UI.name); });
  ROOT.classList.toggle('named', !!UI.name);
  const f = $('#namer'); if (!f) return;
  f.hidden = !!UI.name && !UI.nmEdit; $('#nm-acts').hidden = !UI.name || !!UI.nmEdit;
  $('#nm-say').textContent = UI.name ? `${UI.name}، مكتوب بقلم الأستاذ` : '';
}
function setName(n) {
  UI.name = n; UI.nmEdit = false; if (n) store.set(NKEY, n); else store.del(NKEY);
  applyName(); if (INK && INK.write) INK.write();
}
function nameEdit() {
  UI.nmEdit = true; applyName(); const i = $('#nm-in'); i.value = UI.name; i.focus(); i.select();
}
function bindNamer() {
  const f = $('#namer'); if (!f) return;
  const i = $('#nm-in'), er = $('#nm-err'), b = $('button', f), say = t => { er.textContent = t || ''; if (t) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); };
  i.addEventListener('focus', () => { loadPen().catch(() => {}); }, { once: true });
  i.addEventListener('input', () => say(''));
  i.addEventListener('keydown', e => { if (e.key === 'Escape' && UI.nmEdit) { UI.nmEdit = false; say(''); applyName(); $('#nm-acts button').focus(); } });
  f.addEventListener('submit', async e => {
    e.preventDefault();
    if (UI.name && !i.value.trim()) { setName(''); return; }
    const r = cleanName(i.value); say(r.err); if (r.err) { i.focus(); return; }
    b.disabled = true;
    try { await loadPen(); } catch (x) { say('ما وصل القلم. تأكد من الإنترنت وجرّب مرة ثانية.'); b.disabled = false; return; }
    b.disabled = false; i.blur(); setName(r.name);
    const z = $('#nm-space').getBoundingClientRect(); if (z.top < navH() || z.bottom > innerHeight) W.scrollTo({ top: Math.max(0, z.top + W.scrollY - navH() - 40), behavior: RM.matches ? 'auto' : 'smooth' });
    const a = $('#nm-acts button'); if (a) a.focus({ preventScroll: true });
  });
  if (UI.name && !PEN_T) loadPen().then(() => { if (INK && INK.queue) INK.queue(); }).catch(() => {});
}

/* ---------- the story card: drawn on the visitor's own device, 1080 x 1920 ---------- */
function paintCard(cv, name) {
  const c = cv.getContext('2d'), Y = '#FCD904', V = '#052046', F = '"Readex Pro",sans-serif';
  let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  c.fillStyle = V; c.fillRect(0, 0, 1080, 1920);
  let g = c.createRadialGradient(540, 620, 0, 540, 620, 760); g.addColorStop(0, 'rgba(226,86,107,.34)'); g.addColorStop(.6, 'rgba(226,86,107,.09)'); g.addColorStop(1, 'rgba(226,86,107,0)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1500);
  for (let i = 0; i < 150; i++) { c.beginPath(); c.arc(r() * 1080, r() * 1500, r() < .08 ? 3.4 : 1 + r() * 1.3, 0, 7); c.fillStyle = r() < .14 ? Y : `rgba(255,255,255,${(.25 + r() * .55).toFixed(2)})`; c.fill(); }
  /* the sun he stands for */
  g = c.createLinearGradient(0, 1430, 0, 1920); g.addColorStop(0, '#FFE34A'); g.addColorStop(1, '#EFCB00'); c.fillStyle = g; c.beginPath(); c.arc(540, 2290, 860, 0, 7); c.fill();
  c.save(); c.setLineDash([.1, 13]); c.lineCap = 'round'; c.lineWidth = 3.4; c.strokeStyle = 'rgba(252,217,4,.55)'; c.beginPath(); c.arc(540, 2290, 900, 0, 7); c.stroke(); c.restore();
  const dOf = id => $(id + ' path').getAttribute('d'), icon = new Path2D(dOf('#e-icon')), word = new Path2D(dOf('#e-word2'));
  const logo = (x, y, h, col) => { const k = h / 164.42; c.save(); c.translate(x - 415.43 * k / 2, y); c.scale(k, k); c.fillStyle = col; c.save(); c.translate(251.01, 0); c.scale(164.42 / 285.67, 164.42 / 285.67); c.fill(icon); c.restore(); c.translate(0, 14.66); c.fill(word); c.restore(); };
  logo(540, 226, 106, Y);
  /* the 100, with one seat taken */
  const u = 62, ox = 540 - u * 7.5, oy = 838, at = ([a, b]) => [ox + (b + .5) * u, oy + (a + .5) * u], seat = at(DOTS[DOTS.length - 1]);
  DOTS.slice(0, -1).forEach(d => { const [x, y] = at(d); c.fillStyle = Y; c.beginPath(); c.arc(x, y, 25, 0, 7); c.fill(); c.save(); c.translate(x - 14, y - 14); c.scale(28 / 285.67, 28 / 285.67); c.fillStyle = V; c.fill(icon); c.restore(); });
  /* the line: in from the side, under the name, through it, and around the seat; the letters are heavier than the line that joins them */
  const p = penName(name, PEN_T), k = Math.min(.31, 800 / (p.w + 60)), X = 540 + p.w * k / 2, B = 622 + (.31 - k) * 60, low = B + 112;
  const xy = z => [X + z[0] * k, B - z[1] * k], S = xy(p.s[0][0]), body = p.s.filter(z => !z.dot), last = body[body.length - 1], z = last[last.length - 1], E = xy(Array.isArray(z[0]) ? z[2] : z);
  const J = [curve([[-30, low + 34], [250, low + 7], [X - 70, low + 1], [X + 8, low - 9], [X + 52, low - 46], [X + 58, (low + S[1]) / 2 - 8], [S[0] + 16, S[1] - 12], S])], D0 = p.s.map(q => penD(q, k, X, B));
  J.push(curve([E, [E[0] - 40, E[1] + 26], [Math.max(34, E[0] - 104), (E[1] + low) / 2 + 26], [Math.max(60, E[0] - 60), oy - 66], [Math.max(ox + u * 6, E[0] + 90), oy - 52], [seat[0] - 150, oy - 62], ...ringPts(seat[0], seat[1], 47, 45, -2.4, Math.PI * 2.05, .1), [seat[0] + 130, oy - 74], [ox + u * 15 + 40, oy + 60], [1120, oy + 210]]));
  c.lineCap = c.lineJoin = 'round';
  const pen = (l, w, col) => l.forEach(d => { c.strokeStyle = col; c.lineWidth = w; c.stroke(new Path2D(d)); });
  pen(J, 24, 'rgba(252,217,4,.13)'); pen(D0, 42, 'rgba(252,217,4,.16)'); pen(J, 6.5, Y); pen(D0, 15, Y);
  c.fillStyle = '#fff'; c.beginPath(); c.arc(seat[0], seat[1], 34, 0, 7); c.fill();
  c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  const tx = (t, y, w, z, col) => { c.font = `${w} ${z}px ${F}`; c.fillStyle = col; c.fillText(t, 540, y); };
  c.font = `700 27px ${F}`; c.fillStyle = V; c.fillText('آني', seat[0], seat[1] + 8);
  tx('مكاني بالـ100 محجوز', 1360, 700, 74, '#fff');
  const n = examInfo(data()).days, nick = data().site.nick || '';
  if (n > 0) tx(`باقي ${data().site.examApprox ? 'تقريبًا ' : ''}${n} ${dayWord(n)} على الوزاري`, 1530, 600, 42, V);
  tx(`${data().site.name}${nick ? '، ' + nick : ''}`, 1594, 500, 34, V);
  c.direction = 'ltr'; tx(__SITE__, 1656, 600, 32, V);
}
async function openCard() {
  const el = D.createElement('div'); el.className = 'dlg card-d';
  el.innerHTML = `<div role="dialog" aria-modal="true" aria-labelledby="cd-t"><h3 id="cd-t">بطاقتك للستوري</h3><canvas width="1080" height="1920" role="img" aria-label="بطاقة عليها اسم ${esc(UI.name)} بخط قلم الأستاذ، ومكان محجوز بالـ100"></canvas><div class="acts"><button class="btn y" type="button" data-c="share" hidden>${ic('share')}شاركها</button><button class="btn g" type="button" data-c="save" disabled>${ic('down2')}نزّلها</button><button class="btn g" type="button" data-c="x">سكّر</button></div><p class="note" role="status">تنعمل بجهازك، وما تنرفع لأي مكان.</p></div>`;
  const back = D.activeElement, cv = $('canvas', el), name = UI.name; let file = null;
  const off = () => { el.remove(); D.removeEventListener('keydown', key, true); if (back && back.isConnected) back.focus({ preventScroll: true }); };
  const close = () => { off(); ovDrop(off); };
  const key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } else trapTab(e, el); };
  const save = () => { const a = D.createElement('a'), u = URL.createObjectURL(file); a.href = u; a.download = 'esam-100-card.png'; D.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); };
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-c]'); if (!b) { if (e.target === el) close(); return; }
    if (b.dataset.c === 'x') close();
    else if (!file) return;
    else if (b.dataset.c === 'save') save();
    else navigator.share({ files: [file] }).catch(x => { if (x && x.name !== 'AbortError') save(); });
  });
  D.addEventListener('keydown', key, true); D.body.appendChild(el); ovPush(off); $('[data-c=x]', el).focus();
  try {
    await Promise.all([loadPen(), D.fonts ? Promise.all([D.fonts.load('700 74px "Readex Pro"', 'مكاني 100'), D.fonts.load('600 42px "Readex Pro"', 'باقي abc')]).catch(() => {}) : 0]);
    paintCard(cv, name);
    const blob = await new Promise(r => cv.toBlob(r, 'image/png')); file = new File([blob], 'esam-100-card.png', { type: 'image/png' }); $('[data-c=save]', el).disabled = !__PATHS__; if (!__PATHS__) $('.note', el).textContent = 'التنزيل والمشاركة يشتغلن بالموقع المنشور، مو بنسخة التعديل.';
    if (navigator.canShare && navigator.canShare({ files: [file] })) $('[data-c=share]', el).hidden = false;
  } catch (x) { $('.note', el).textContent = 'ما اكتملت البطاقة. تأكد من الإنترنت وجرّب مرة ثانية.'; }
}
