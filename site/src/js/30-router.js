/* ---------- router ---------- */
let route = null;
const hereRoute = () => routeIn(location) || 'lost';
/* open layers (viewer, menu, card): the phone's back button closes the top one instead of leaving the page */
const OV = [];
const setState = (o, url) => { try { history.replaceState(Object.assign({}, history.state, o), '', url); } catch (e) { /* no history here */ } };
const keepY = () => setState({ y: Math.round(W.scrollY) });
function ovPush(close) { OV.push(close); try { history.pushState(Object.assign({}, history.state, { ov: OV.length }), ''); } catch (e) { /* no history here */ } }
function ovDrop(close) { const i = OV.indexOf(close); if (i < 0) return; OV.splice(i, 1); if (history.state && history.state.ov) history.back(); }
const ovClear = () => { const n = OV.length; while (OV.length) OV.pop()(true); return n; };

function setCurrent(r) {
  $$('[data-r]').forEach(a => { if (a.dataset.r === r) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  const more = $('#tabs [data-act="menu"]'); if (more) { if (MORE.includes(r)) more.setAttribute('aria-current', 'page'); else more.removeAttribute('aria-current'); }
  const n = data().site.name, m = PAGE_META(data())[r] || { t: `الصفحة مو موجودة | ${n}`, d: '', x: 1 };
  D.title = m.t;
  if (__PATHS__) {
    const set = (q, k, v) => { const e = $(q, D.head); if (e) e.setAttribute(k, v); };
    set('meta[name=description]', 'content', m.d); set('meta[name=robots]', 'content', m.x ? 'noindex, follow' : 'index, follow'); if (r !== 'lost') set('link[rel=canonical]', 'href', location.origin + lk(r));
  }
}
/* everything that moves or listens on a page starts here, whether the page came ready from the server or was drawn just now */
function mount() {
  const main = $('#main');
  if (route === 'home') {
    const seen = ROOT.classList.contains('seen');
    startOrrery(); startHome(seen); bindNamer();
    sess.set('esam-intro', 1); setTimeout(() => ROOT.classList.add('seen'), 2600);
  } else if (route === 'lost') startLostInk(); else startPageInk();
  if (route === 'lessons') startCourse();
  if (route === 'contact') bindReg();
  startLive(main); applyName();
}
function renderMain(keepScroll) {
  const d = data(), y = W.scrollY;
  stopOrrery(); stopInk(); stopLive(); stopCourse();
  $('#main').innerHTML = PAGES[route](d);
  $('#foot').innerHTML = footerHTML(d);
  $('#menu-soc').innerHTML = socials(d);
  setCurrent(route); mount();
  if (keepScroll) W.scrollTo(0, y);
}
/* the page is already in the document: only the day count can be older than today */
function adoptMain() {
  const x = $('[data-days]'), d = data();
  if (x && +x.dataset.days !== examInfo(d).days) x.outerHTML = homeExam(d);
  $$('[data-yr]').forEach(e => { e.textContent = new Date().getFullYear(); });
  setCurrent(route); mount();
}
function goTo() {
  const t = UI.goto && $('#' + UI.goto); UI.goto = null; if (!t) return false;
  const y = t.getBoundingClientRect().top + W.scrollY - navH() - 16;
  W.scrollTo({ top: y, behavior: RM.matches ? 'auto' : 'smooth' });
  const f = $('#rg-name', t) || $('input:not([type=radio]),select,textarea', t); if (f) setTimeout(() => f.focus({ preventScroll: true }), RM.matches ? 0 : 450);
  return true;
}
function navigate(r, y = 0) {
  if (r === route) return;
  const first = route === null;
  const swap = () => {
    route = r; renderMain(); W.scrollTo(0, y);
    if (UI.goto) goTo();
    else if (!first) { const h = $('#main h1'); if (h) h.focus({ preventScroll: true }); }
  };
  if (!first && D.startViewTransition && !RM.matches) {
    const t = D.startViewTransition(swap);
    t.ready.catch(() => {}); t.updateCallbackDone.catch(() => {});
    t.finished.finally(() => { UI.vt = null; const b = $('.phero .big'); if (b) b.style.viewTransitionName = ''; });
  } else { swap(); UI.vt = null; }
}
/* a link to one of our own pages */
function follow(e, a) {
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.origin !== location.origin || a.hasAttribute('download')) return;
  const own = __PATHS__ ? true : a.pathname === location.pathname && a.hash.length > 1; if (!own) return;
  if (a.dataset.act === 'skip') return;
  const r = routeIn(a); if (!r) return;
  const had = ovClear();
  if (r === route) { e.preventDefault(); if (!UI.goto || !goTo()) W.scrollTo({ top: 0, behavior: RM.matches ? 'auto' : 'smooth' }); if (had && history.state && history.state.ov) history.back(); return; }
  keepY();
  if (__PATHS__) { e.preventDefault(); try { history[had ? 'replaceState' : 'pushState']({}, '', lk(r)); } catch (x) { location.href = a.href; return; } navigate(r); }
  else if (had) { e.preventDefault(); location.replace(a.href); }
}
function onPop(e) {
  const s = e.state || {}, n = s.ov || 0, had = OV.length > n;
  while (OV.length > n) OV.pop()(true);
  if (had) return;
  UI.popY = s.y || 0;
  if (__PATHS__) navigate(hereRoute(), UI.popY);
}
