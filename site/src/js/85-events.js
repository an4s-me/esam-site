/* ---------- global events ---------- */
const menuOff = () => { const m = $('#menu'), b = $('#tabs [data-act="menu"]'); m.classList.remove('open'); $('#scrim').classList.remove('open'); b.setAttribute('aria-expanded', 'false'); if (m.contains(D.activeElement)) b.focus({ preventScroll: true }); };
function openMenu() { $('#menu').classList.add('open'); $('#scrim').classList.add('open'); $('#tabs [data-act="menu"]').setAttribute('aria-expanded', 'true'); const a = $('#menu a'); if (a) a.focus({ preventScroll: true }); ovPush(menuOff); }
function closeMenu() { const m = $('#menu'); if (!m || !m.classList.contains('open')) return; menuOff(); ovDrop(menuOff); }
function onClick(e) {
  const pl = e.target.closest('.pl[data-pl]');
  if (pl && !RM.matches && D.startViewTransition) { UI.vt = pl.dataset.pl; const b = $('.pb', pl); if (b) b.style.viewTransitionName = 'planet'; }
  const sun = e.target.closest('.sun');
  if (sun && !RM.matches && D.startViewTransition) { UI.vt = 'about'; sun.style.viewTransitionName = 'planet'; }
  const gt = e.target.closest('a[data-goto]'); if (gt) UI.goto = gt.dataset.goto;
  const link = e.target.closest('a[href]'); if (link) follow(e, link);
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act;
  if (a === 'view') openViewer(b.dataset.col, b.dataset.id, b.dataset.pg);
  else if (a === 'read') openReader(b.dataset.id);
  else if (a === 'ed-sw') { const c = b.closest('.pair'); c.dataset.on = b.dataset.ed; $$('[data-act="ed-sw"]', c).forEach(x => x.setAttribute('aria-pressed', x === b)); }
  else if (a === 'year-go') { UI.yResults = b.dataset.y; }
  else if (a === 'gb-more') { const bx = $('#gb-box'), on = !bx.classList.contains('all'); bx.classList.toggle('all', on); bx.classList.toggle('open', on); b.setAttribute('aria-expanded', on); b.textContent = on ? 'صغّر القائمة' : `اعرض كل الأسماء (${b.dataset.n})`; if (!on) bx.scrollIntoView({ block: 'start', behavior: RM.matches ? 'auto' : 'smooth' }); }
  else if (a === 'hmonth') { UI.hMonth = b.dataset.m; renderMain(true); const nb = $(`[data-act="hmonth"][data-m="${b.dataset.m}"]`); if (nb) nb.focus({ preventScroll: true }); }
  else if (a === 'year') { if (b.dataset.col === 'stars') UI.yStars = b.dataset.y; else if (b.dataset.col === 'mags') UI.yMag = b.dataset.y; else UI.yResults = b.dataset.y; renderMain(true); const nb = $(`[data-act="year"][data-col="${b.dataset.col}"][data-y="${b.dataset.y}"]`); if (nb) nb.focus({ preventScroll: true }); }
  else if (a === 'track') setTrack(b.dataset.t);
  else if (a === 'lec') lecSeen(b.dataset.id);
  else if (a === 'lec-reset') lecReset();
  else if (a === 'menu') { if ($('#menu').classList.contains('open')) closeMenu(); else openMenu(); }
  else if (a === 'menu-close') closeMenu();
  else if (a === 'skip') { e.preventDefault(); const m = $('#main h1') || $('#main'); m.focus(); m.scrollIntoView({ block: 'center' }); }
  else if (a === 'copy-msg') copyMsg();
  else if (a === 'snd') SND.toggle(b);
  else if (a === 'nm-edit') nameEdit();
  else if (a === 'card') openCard();
  else if (a === 'wipe') { [NKEY, SEEN].forEach(k => store.del(k)); sess.del(RKEY); store.del('esam-site-reg-v1'); UI.name = ''; toast('انمسح كل شي محفوظ بهذا الجهاز'); }
  else if (__EDITOR__ && ED.on) edAction(a, b, e);
}
function onKey(e) {
  const v = $('#vw');
  if (v && !v.hidden && v.classList.contains('open')) {
    if (e.key === 'Tab') { trapTab(e, v); return; }
    if (e.target && e.target.matches && e.target.matches('input') && e.key !== 'Escape') return;
    if (e.key === 'Escape') { e.preventDefault(); closeViewer(); }
    else if (e.key === 'ArrowLeft') vwStep(1);
    else if (e.key === 'ArrowRight') vwStep(-1);
    else if (e.key === '+' || e.key === '=') vwZoom(VW.z * 1.4);
    else if (e.key === '-') vwZoom(VW.z / 1.4);
    return;
  }
  const m = $('#menu'); if (m && m.classList.contains('open')) { if (e.key === 'Escape') { e.preventDefault(); closeMenu(); return; } trapTab(e, m); }
  if (__EDITOR__ && e.key === 'Escape' && ED.on && $('#drawer') && $('#drawer').classList.contains('open') && !$('.dlg')) edToggle(false);
}
/* a picture that did not arrive leaves its place tidy instead of a broken icon */
const badImg = im => { im.classList.add('gone'); const f = im.closest('.face,.dot,.who'); if (f && !$('svg.alt', f)) im.insertAdjacentHTML('afterend', '<svg class="alt" viewBox="0 0 285.67 285.67" aria-hidden="true"><use href="#e-icon"/></svg>'); };
