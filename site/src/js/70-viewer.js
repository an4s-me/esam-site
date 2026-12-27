/* ---------- viewer (lightbox with zoom) ---------- */
const VW = { list: [], i: 0, z: 1, x: 0, y: 0, base: 1, ptrs: new Map(), start: null, back: null };
function showViewer(list, i, read) {
  if (!list.length) return;
  const v = $('#vw'), jp = $('#vw-jump');
  VW.list = list; VW.i = clamp(0, i, list.length - 1); VW.read = read || null; VW.back = D.activeElement;
  v.classList.toggle('reading', !!read); v.setAttribute('aria-label', read ? 'معاينة ' + (read.title || 'الملزمة') : 'عارض الصور');
  jp.hidden = !read || list.length < 8; $('input', jp).max = list.length; $('input', jp).value = '';
  v.hidden = false; requestAnimationFrame(() => v.classList.add('open'));
  ROOT.style.overflow = 'hidden'; vwShow(); $('[data-vw="close"]', v).focus(); ovPush(vwOff);
}
const pgList = (pg, cap, badge) => pg.map((x, k) => ({ src: imgSrc(x), w: x.w, h: x.h, cap: `${cap}، صفحة ${k + 1} من ${pg.length}`, badge: badge(k) }));
function openViewer(col, id, pgi) {
  if (col === 'honor') { const h = vis(data().honor).find(x => x.id === id); if (h) showViewer(pgList(honorPages(h), `لوحة التميز، ${mName(h)}`, k => k ? '' : nStu((h.names || []).length)), +pgi || 0); return; }
  const list = listFor(col === 'stars' ? 'stars' : 'results'), sel = col === 'stars' ? UI.yStars : UI.yResults;
  let shown = route === col && sel !== 'all' ? list.filter(i => String(i.year) === sel) : list;
  if (!shown.some(i => i.id === id)) shown = list;
  if (col === 'stars') shown = orderStars(shown);
  const one = col === 'results' && list.find(i => i.id === id), pg = one ? (one.pages || []).filter(x => imgSrc(x)) : [];
  if (pg.length > 1) { showViewer(pgList(pg, one.title || 'قائمة درجات', () => +one.n100 ? one.n100 + ' جابوا 100' : ''), pgi != null ? +pgi || 0 : Math.max(0, pg.findIndex(x => imgSrc(x) === imgSrc(one.img)))); return; }
  /* names without a picture have nothing to enlarge */
  shown = shown.filter(it => imgSrc(it.card) || imgSrc(it.img));
  showViewer(shown.map(it => { const im = (isStu(it) && imgSrc(it.card) ? it.card : it.img) || {}; return isStu(it)
    ? { src: imgSrc(im), w: im.w, h: im.h, cap: [it.name, it.avg ? 'معدل ' + fmtAvg(it.avg) : '', it.school].filter(Boolean).join('، '), badge: it.rank || '' }
    : { src: imgSrc(im), w: im.w, h: im.h, cap: col === 'stars' ? (it.caption || '') : [it.title, [it.year, it.round].filter(Boolean).join('، ')].filter(Boolean).join('، '), badge: col === 'stars' ? it.badge : (+it.n100 ? it.n100 + ' جابوا 100' : '') }; }), Math.max(0, shown.findIndex(i => i.id === id)));
}
function openReader(id) {
  const b = vis(data().booklets).find(x => x.id === id); if (!b) return;
  showViewer((b.preview || []).filter(x => imgSrc(x)).map(x => ({ src: imgSrc(x), w: x.w, h: x.h, cap: b.title })), 0, b);
}
function vwOff() {
  const v = $('#vw'); v.classList.remove('open'); ROOT.style.overflow = '';
  setTimeout(() => { if (!v.classList.contains('open')) { v.hidden = true; v.classList.remove('reading'); $('#vw-img').removeAttribute('src'); } }, 320);
  if (VW.back && VW.back.isConnected) VW.back.focus({ preventScroll: true });
}
function closeViewer() { vwOff(); ovDrop(vwOff); }
function vwShow() {
  const it = VW.list[VW.i], img = $('#vw-img'), st = $('#vw-stage'), n = VW.i;
  VW.z = 1; VW.x = 0; VW.y = 0; st.classList.add('wait'); st.classList.remove('bad');
  const ready = () => { if (n !== VW.i) return; st.classList.remove('wait'); vwFit(); [n + 1, n - 1].forEach(k => { if (VW.list[k]) new Image().src = VW.list[k].src; }); };
  img.onload = ready; img.onerror = () => { if (n === VW.i) { st.classList.remove('wait'); st.classList.add('bad'); } };
  img.src = it.src; img.alt = it.cap || '';
  $('#vw-ct').textContent = VW.read ? `صفحة ${VW.i + 1} من ${VW.list.length}` : VW.list.length > 1 ? `${VW.i + 1} من ${VW.list.length}` : '';
  $('#vw-cap').innerHTML = VW.read ? `<b>${esc(VW.read.title || '')}</b>، معاينة فقط${safeUrl(VW.read.url) ? ` <a class="btn y sm" href="${esc(safeUrl(VW.read.url))}" target="_blank" rel="noopener">${ic(/t\.me\//i.test(VW.read.url) ? 'telegram' : 'ext')}اطلبها</a>` : ''}` : (it.badge ? `<b>${esc(it.badge)}</b>${it.cap ? '، ' : ''}` : '') + esc(it.cap || '');
  $('[data-vw="prev"]').disabled = VW.i === 0;
  $('[data-vw="next"]').disabled = VW.i >= VW.list.length - 1;
  if (img.complete && img.naturalWidth) ready();
}
function vwFit() {
  const img = $('#vw-img'), st = $('#vw-stage');
  const nw = img.naturalWidth || 1, nh = img.naturalHeight || 1;
  VW.base = Math.min((st.clientWidth - 24) / nw, (st.clientHeight - 24) / nh, 1.6);
  img.style.width = nw * VW.base + 'px'; img.style.height = nh * VW.base + 'px';
  vwApply();
}
function vwClamp() {
  const img = $('#vw-img'), st = $('#vw-stage');
  const mx = Math.max(0, (img.offsetWidth * VW.z - st.clientWidth) / 2), my = Math.max(0, (img.offsetHeight * VW.z - st.clientHeight) / 2);
  VW.x = Math.min(mx, Math.max(-mx, VW.x)); VW.y = Math.min(my, Math.max(-my, VW.y));
}
function vwApply() { vwClamp(); $('#vw-img').style.transform = `translate(-50%,-50%) translate(${VW.x}px,${VW.y}px) scale(${VW.z})`; }
function vwZoom(z, px = 0, py = 0) {
  const nz = Math.min(5, Math.max(1, z)), f = nz / VW.z;
  VW.x = px - (px - VW.x) * f; VW.y = py - (py - VW.y) * f; VW.z = nz; vwApply();
}
function vwStep(d) { const n = VW.i + d; if (n < 0 || n >= VW.list.length) return; VW.i = n; vwShow(); }
function bindViewer() {
  const v = $('#vw'), st = $('#vw-stage');
  v.addEventListener('click', e => {
    const b = e.target.closest('[data-vw]'); if (!b) return;
    const a = b.dataset.vw;
    if (a === 'close') closeViewer(); else if (a === 'prev') vwStep(-1); else if (a === 'next') vwStep(1);
    else if (a === 'zin') vwZoom(VW.z * 1.6); else if (a === 'zout') vwZoom(VW.z / 1.6);
  });
  st.addEventListener('wheel', e => { e.preventDefault(); const r = st.getBoundingClientRect(); vwZoom(VW.z * (e.deltaY < 0 ? 1.18 : 1 / 1.18), e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2); }, { passive: false });
  st.addEventListener('dblclick', e => { const r = st.getBoundingClientRect(); vwZoom(VW.z > 1 ? 1 : 2.6, e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2); });
  st.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    st.setPointerCapture(e.pointerId); VW.ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (VW.ptrs.size === 1) VW.start = { x: e.clientX, y: e.clientY, ox: VW.x, oy: VW.y, t: Date.now() };
    if (VW.ptrs.size === 2) { const [a, b] = [...VW.ptrs.values()]; VW.pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: VW.z }; }
    st.classList.add('drag');
  });
  st.addEventListener('pointermove', e => {
    if (!VW.ptrs.has(e.pointerId)) return;
    VW.ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (VW.ptrs.size === 2 && VW.pinch) { const [a, b] = [...VW.ptrs.values()]; vwZoom(VW.pinch.z * Math.hypot(a.x - b.x, a.y - b.y) / VW.pinch.d); return; }
    if (VW.start && VW.z > 1) { VW.x = VW.start.ox + e.clientX - VW.start.x; VW.y = VW.start.oy + e.clientY - VW.start.y; vwApply(); }
  });
  const up = e => {
    if (!VW.ptrs.has(e.pointerId)) return;
    VW.ptrs.delete(e.pointerId); st.classList.remove('drag');
    if (VW.ptrs.size < 2) VW.pinch = null;
    if (VW.start && VW.z === 1 && VW.ptrs.size === 0) {
      const dx = e.clientX - VW.start.x, dy = e.clientY - VW.start.y;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4) vwStep(dx > 0 ? 1 : -1);
    }
    if (VW.ptrs.size === 0) VW.start = null;
  };
  st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
  W.addEventListener('resize', () => { if (!v.hidden) vwFit(); });
  v.addEventListener('contextmenu', e => { if (v.classList.contains('reading')) e.preventDefault(); });
  v.addEventListener('dragstart', e => { if (v.classList.contains('reading')) e.preventDefault(); });
  const ji = $('#vw-jump input');
  const go = () => { const n = Math.round(+ji.value); if (n >= 1 && n <= VW.list.length) { VW.i = n - 1; vwShow(); } };
  ji.addEventListener('change', go); ji.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go(); ji.blur(); } });
  D.addEventListener('keydown', e => { if (v.classList.contains('reading') && v.classList.contains('open') && (e.ctrlKey || e.metaKey) && /^[sp]$/i.test(e.key)) e.preventDefault(); }, true);
}

