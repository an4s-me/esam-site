/* ---------- boot ---------- */
ROOT.classList.add('js');
if (!__PATHS__) {
  if (sess.get('esam-intro')) ROOT.classList.add('seen');
  if (store.get(NKEY)) ROOT.classList.add('named');
  D.body.insertAdjacentHTML('afterbegin', sprite()); $('#app').innerHTML = shellHTML();
}
bindViewer();
D.addEventListener('error', e => { if (e.target && e.target.tagName === 'IMG') badImg(e.target); }, true);
$$('img').forEach(im => { if (im.complete && !im.naturalWidth && im.getAttribute('src') && im.loading !== 'lazy') badImg(im); });
D.addEventListener('click', onClick);
const FINE = W.matchMedia('(hover: hover) and (pointer: fine)');
let tiltEl = null, magEl = null;
const untilt = () => { if (tiltEl) { tiltEl.classList.remove('tilting'); tiltEl.style.removeProperty('--rx'); tiltEl.style.removeProperty('--ry'); tiltEl = null; } };
const unmag = () => { if (magEl) { magEl.classList.remove('magging'); magEl.style.removeProperty('--mx'); magEl.style.removeProperty('--my'); magEl = null; } };
D.addEventListener('pointermove', e => {
  if (!FINE.matches || RM.matches || e.pointerType !== 'mouse') return;
  const t = e.target.closest ? e.target.closest('[data-tilt]') : null;
  if (t !== tiltEl) untilt();
  if (t) { const r = t.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5, m = t.classList.contains('stu') ? 9 : 7; tiltEl = t; t.classList.add('tilting'); t.style.setProperty('--ry', (px * m * 2).toFixed(2) + 'deg'); t.style.setProperty('--rx', (-py * m * 2).toFixed(2) + 'deg'); }
  const g = e.target.closest ? e.target.closest('[data-mag]') : null;
  if (g !== magEl) unmag();
  if (g) { const r = g.getBoundingClientRect(); magEl = g; g.classList.add('magging'); g.style.setProperty('--mx', ((e.clientX - r.left - r.width / 2) * .28).toFixed(1) + 'px'); g.style.setProperty('--my', ((e.clientY - r.top - r.height / 2) * .4).toFixed(1) + 'px'); }
}, { passive: true });
D.addEventListener('pointerleave', () => { untilt(); unmag(); });
D.addEventListener('input', e => { const t = e.target; if (!t) return; if (t.id === 's-q') filterStars(t.value); else if (t.id === 'h-q') filterHonor(t.value); else if (t.id === 'g-q') filterGrades(t.value); });
D.addEventListener('keydown', onKey);
try { history.scrollRestoration = 'manual'; } catch (e) { /* not available */ }
W.addEventListener('popstate', onPop);
if (!__PATHS__) W.addEventListener('hashchange', () => { navigate(hereRoute(), UI.popY || 0); UI.popY = 0; });
W.addEventListener('pagehide', keepY);
const nav = $('#nav');
const onScroll = () => nav.classList.toggle('solid', W.scrollY > 10);
W.addEventListener('scroll', onScroll, { passive: true });
UI.name = cleanName(store.get(NKEY) || '').name || '';
{
  const st = history.state || {}, y = st.y || 0, old = decodeURIComponent(location.hash.slice(1));
  if (st.ov) setState({ ov: 0 });
  /* links from the days when pages were #addresses */
  if (__PATHS__ && routeIn(location) === 'home' && old !== 'home' && ROUTES[old]) location.replace(lk(old));
  else {
    /* without a connection the service worker answers every address with the home page: then the right page is drawn here */
    const ready = $('#main').dataset.page;
    if (ready && ready === hereRoute()) { route = ready; adoptMain(); if (y) W.scrollTo(0, y); }
    else navigate(hereRoute(), y);
  }
}
onScroll();
if (__EDITOR__) initEditor();
if (__PATHS__ && 'serviceWorker' in navigator && W.isSecureContext) W.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
