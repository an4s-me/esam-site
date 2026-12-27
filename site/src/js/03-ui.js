/* ---------- small UI helpers ---------- */
/* keep Tab inside an open dialog */
function trapTab(e, root) {
  if (e.key !== 'Tab') return;
  const f = $$('button:not(:disabled),input:not(:disabled),select,textarea,a[href]', root).filter(x => x.offsetParent !== null && x.tabIndex >= 0); if (!f.length) return;
  const i = f.indexOf(D.activeElement);
  if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && (i < 0 || i === f.length - 1)) { e.preventDefault(); f[0].focus(); }
}
let toastT = 0;
function toast(msg, err) {
  const t = $('#toast'); if (!t) return;
  t.textContent = msg; t.classList.toggle('err', !!err); t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), err ? 5200 : 2800);
}
function ask(title, body, yes = 'أكيد', no = 'لا', danger = false) {
  return new Promise(res => {
    const back = D.activeElement;
    const el = D.createElement('div');
    el.className = 'dlg';
    el.innerHTML = `<div role="alertdialog" aria-modal="true" aria-labelledby="dlg-t" aria-describedby="dlg-b"><h3 id="dlg-t">${esc(title)}</h3>${body ? `<p id="dlg-b">${esc(body)}</p>` : ''}<div class="acts"><button class="btn ${danger ? 'red' : 'y'}" type="button" data-v="1">${esc(yes)}</button><button class="btn g" type="button" data-v="0">${esc(no)}</button></div></div>`;
    const done = v => { el.remove(); D.removeEventListener('keydown', onKey, true); if (back && back.focus) back.focus(); res(v); };
    const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); done(false); } else trapTab(e, el); };
    el.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) done(b.dataset.v === '1'); else if (e.target === el) done(false); });
    D.addEventListener('keydown', onKey, true);
    D.body.appendChild(el);
    $('[data-v="1"]', el).focus();
  });
}
function busy(on, msg) {
  let el = $('#busy');
  if (!on) { if (el) el.remove(); return; }
  if (!el) { el = D.createElement('div'); el.id = 'busy'; el.className = 'busy'; el.setAttribute('role', 'status'); D.body.appendChild(el); }
  el.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><g class="orbit"><ellipse cx="50" cy="50" rx="44" ry="44" fill="none" stroke="currentColor" stroke-opacity=".5" stroke-width="2" stroke-dasharray="0 7" stroke-linecap="round"/><circle cx="94" cy="50" r="6" fill="currentColor"/></g><use href="#e-icon" x="28" y="28" width="44" height="44"/></svg><span>${esc(msg)}</span>`;
}

