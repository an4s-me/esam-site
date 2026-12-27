/* ---------- registration: the page writes the message, the visitor sends it from WhatsApp ---------- */
const REG = ['rg-name', 'rg-phone', 'rg-note', 'rg-grade', 'rg-mode'];
const regKind = () => { const r = $('input[name="rg-kind"]:checked'); return r ? r.value : 'reg'; };
const latin = t => String(t || '').replace(/[٠-٩]/g, c => c.charCodeAt(0) - 1632).replace(/[۰-۹]/g, c => c.charCodeAt(0) - 1776);
/* 07xx…, +9647xx… or 009647xx… */
const iqPhone = t => { const d = latin(t).replace(/[\s\-().]/g, '').replace(/^(\+|00)964/, '0').replace(/^964(?=7)/, '0').replace(/^00/, '0'); return /^07[3-9]\d{8}$/.test(d) ? d.replace(/^(\d{4})(\d{3})(\d{4})$/, '$1 $2 $3') : ''; };
function regMsg() {
  const g = id => ($('#' + id) ? $('#' + id).value.trim() : ''), ask = regKind() === 'ask', ph = g('rg-phone');
  const l = ask
    ? ['مرحبا أستاذ عصام،', 'عندي استفسار:', g('rg-note') || '…', '', `الاسم: ${g('rg-name') || '…'}`, `المنهج: ${g('rg-grade')}`]
    : ['مرحبا أستاذ عصام،', 'أريد أسجل ويا حضرتك بالفيزياء.', '', `الاسم: ${g('rg-name') || '…'}`, `المنهج: ${g('rg-grade')}`, `الدوام: ${g('rg-mode')}`];
  if (ph) l.push(`رقم الهاتف: ${iqPhone(ph) || latin(ph)}`);
  if (!ask && g('rg-note')) l.push(`ملاحظة: ${g('rg-note')}`);
  return l.join('\n');
}
/* returns the first field that needs attention */
function regCheck() {
  const ask = regKind() === 'ask', bad = [];
  const set = (id, t) => { const el = $('#' + id); $('#' + id + '-e').textContent = t; if (t) { el.setAttribute('aria-invalid', 'true'); bad.push(el); } else el.removeAttribute('aria-invalid'); };
  set('rg-name', $('#rg-name').value.trim().length < 2 ? 'اكتب اسمك أول.' : '');
  const ph = $('#rg-phone').value.trim(); set('rg-phone', ph && !iqPhone(ph) ? 'الرقم ناقص أو بيه غلط. مثال: 0770 123 4567' : '');
  set('rg-note', ask && !$('#rg-note').value.trim() ? 'اكتب سؤالك أول.' : '');
  return bad[0];
}
function bindReg() {
  const f = $('#regf'); if (!f) return;
  const saved = sess.get(RKEY) || {}, wa = waIntl(data().site.whatsapp), st = $('#rg-st');
  REG.forEach(id => { const el = $('#' + id); if (saved[id] && (el.tagName !== 'SELECT' || Array.from(el.options).some(o => o.value === saved[id]))) el.value = saved[id]; });
  if (saved.kind === 'ask') $('input[value=ask]', f).checked = true;
  if (!$('#rg-name').value && UI.name) $('#rg-name').value = UI.name + ' ';
  const upd = e => {
    const ask = regKind() === 'ask';
    $('#rg-modef').hidden = ask;
    $('#rg-notel').textContent = ask ? 'سؤالك' : 'ملاحظة، إذا عندك';
    $('#rg-kindl').textContent = ask ? 'رسالة استفسار' : 'رسالة تسجيل';
    const m = regMsg();
    $('#rg-msg').textContent = m;
    $('#rg-send').href = `https://wa.me/${wa}?text=${encodeURIComponent(m)}`;
    if (e) { const s = { kind: regKind() }; REG.forEach(id => { s[id] = $('#' + id).value; }); sess.set(RKEY, s); if (e.target.getAttribute && e.target.getAttribute('aria-invalid')) regCheck(); st.textContent = ''; }
  };
  f.addEventListener('input', upd); f.addEventListener('change', upd);
  f.addEventListener('submit', e => { e.preventDefault(); $('#rg-send').click(); });
  $('#rg-phone').addEventListener('blur', () => { const p = $('#rg-phone'); if (iqPhone(p.value)) p.value = iqPhone(p.value); if (p.value.trim()) regCheck(); });
  $('#rg-send').addEventListener('click', e => {
    const bad = regCheck(); if (bad) { e.preventDefault(); bad.focus(); return; }
    st.textContent = 'رسالتك بعدها ما وصلت. اضغط إرسال داخل الواتساب حتى تروح للأستاذ. إذا ما انفتح الواتساب، انسخ الرسالة ودزها على الرقم.';
  });
  upd();
}
function copyMsg() {
  const m = regMsg(), ok = () => toast('انسخت الرسالة'), no = () => { const r = D.createRange(), s = W.getSelection(); r.selectNodeContents($('#rg-msg')); s.removeAllRanges(); s.addRange(r); toast('حددتها لك، انسخها بإيدك', true); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(m).then(ok, no); else no();
}
