'use strict';
(() => {
  const $ = s => document.querySelector(s);
  const shell = $('#vApp');
  const PAGE_SIZE = 100;
  let more = false, page = 0, mode = 'course', coursesDrawn = false, courses = [], cur = null, filter = 'fresh', qs = [], search = '', known = new Set(), pollT;

  function el(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') n.className = v; else if (k === 'text') n.textContent = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) n.append(c.nodeType ? c : document.createTextNode(String(c)));
    return n;
  }
  const svg = inner => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '2'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round'); s.innerHTML = inner; return s; };
  const I = {
    live: '<rect x="2.5" y="5" width="19" height="14" rx="4.5"/><path d="m10 9.2 5 2.8-5 2.8z" fill="currentColor"/>',
    reply: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 6 6v4"/>', hide: '<path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0 1 22 12a14 14 0 0 1-3 3.8M6.6 6.6A14 14 0 0 0 2 12s3.6 7 10 7a9.6 9.6 0 0 0 4.4-1"/>',
    show: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
    share: '<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>', back: '<path d="M9 6l6 6-6 6"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    inbox: '<path d="M3 13h5l1.5 3h5L16 13h5"/><path d="M5.5 5h13L21 13v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5z"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6"/><path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>',
    flag: '<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>',
    bad: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.01"/>', left: '<path d="M15 6l-6 6 6 6"/>', right: '<path d="M9 6l6 6-6 6"/>',
  };

  async function api(path, method = 'GET', body) {
    let r;
    try { r = await fetch('/api/admin' + path, { method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined, credentials: 'same-origin' }); }
    catch { throw new Error('ماكو اتصال بالإنترنت.'); }
    let j = {}; try { j = await r.json(); } catch { }
    if (r.status === 401 && path !== '/login') { showLogin(); throw new Error(j.error || 'سجّل دخول أول.'); }
    if (!r.ok) throw new Error(j.error || 'صار خلل.');
    return j;
  }
  let tt;
  function toast(msg, bad, undo) { const t = $('#toast'); clearTimeout(tt); t.replaceChildren(el('div', { class: bad ? 'bad' : '' }, svg(bad ? I.bad : I.check), msg, undo ? el('button', { class: 'undo', type: 'button', onclick: () => { t.replaceChildren(); undo(); } }, 'تراجع') : null)); tt = setTimeout(() => t.replaceChildren(), undo ? 6000 : 3500); }
  function ago(iso) {
    const d = new Date(iso), s = (Date.now() - d) / 1000;
    if (s < 60) return 'هسه';
    if (s < 3600) { const m = Math.floor(s / 60); return m === 1 ? 'قبل دقيقة' : m === 2 ? 'قبل دقيقتين' : `قبل ${m} دقيقة`; }
    if (s < 86400) { const h = Math.floor(s / 3600); return h === 1 ? 'قبل ساعة' : h === 2 ? 'قبل ساعتين' : `قبل ${h} ساعات`; }
    return d.toLocaleDateString('ar-IQ-u-nu-latn', { day: 'numeric', month: 'long' }) + '، ' + d.toLocaleTimeString('ar-IQ-u-nu-latn', { hour: 'numeric', minute: '2-digit' });
  }
  const linkOf = c => `${location.origin}/c/${c.slug}`;
  const norm = s => (s || '').toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');

  /* ---------- login ---------- */
  function showLogin() { clearTimeout(pollT); shell.hidden = true; $('#vLogin').hidden = false; setTimeout(() => $('#pw').focus(), 50); }
  $('#loginForm').addEventListener('submit', async e => {
    e.preventDefault(); const err = $('#loginErr'), btn = $('#loginBtn'); err.textContent = ''; btn.disabled = true;
    try { await api('/login', 'POST', { password: $('#pw').value }); $('#pw').value = ''; await start(); }
    catch (x) { err.textContent = x.message; } finally { btn.disabled = false; }
  });
  $('#logout').addEventListener('click', async () => { await api('/logout', 'POST').catch(() => { }); location.reload(); });

  async function start() {
    $('#vLogin').hidden = true; shell.hidden = false;
    try { await loadCourses(); }
    catch (e) { // first load failed: say so and offer a retry instead of an empty screen
      syncFail = true; stamp();
      $('#clist').replaceChildren(el('div', { class: 'empty-c' }, el('p', { style: 'margin:0 0 10px', text: 'ما گدرنا نحمّل الدورات. ' + e.message }), el('button', { class: 'btn sm', type: 'button', onclick: () => start() }, 'جرّب مرة ثانية')));
      return;
    }
    loadBk();
    const want = +new URLSearchParams(location.hash.slice(1)).get('c');
    if (location.hash === '#live') openGlobal('queue'); else if (location.hash === '#unread') openGlobal('unread'); else if (location.hash === '#all') openGlobal('all'); else if (want && courses.some(c => c.id === want)) openCourse(want, true); else setView('list');
    schedule();
  }
  function setView(v) { shell.dataset.view = v; if (v === 'list') { cur = null; mode = 'course'; history.replaceState(null, '', '#'); renderCourses(); $('#course').hidden = true; $('#paneEmpty').hidden = false; } }

  /* ---------- courses ---------- */
  async function loadCourses() { courses = (await api('/courses')).courses; lastOk = Date.now(); syncFail = false; renderCourses(); stamp(); }
  function ccard(c, i) {
    return el('button', { class: 'ccard', type: 'button', 'aria-current': mode === 'course' && cur?.id === c.id ? 'true' : 'false', onclick: () => openCourse(c.id), style: `--n:${i}` },
      el('b', { text: c.name }), el('small', { text: '/c/' + c.slug }),
      el('span', { class: 'meta' }, el('span', { text: `${c.counts.all} سؤال` }), c.counts.replied ? el('span', { text: `· ${c.counts.replied} رد` }) : null, !c.open ? el('span', { class: 'tag off', text: 'مسدودة' }) : null),
      c.counts.fresh ? el('span', { class: 'newb', 'aria-label': `${c.counts.fresh} سؤال جديد`, text: c.counts.fresh }) : null);
  }
  function renderCourses() {
    const act = courses.filter(c => !c.archived), arc = courses.filter(c => c.archived);
    $('#clist').classList.toggle('enter', !coursesDrawn); coursesDrawn = true;
    const un = gTotal('unread'), qn = gTotal('queue'), an = gTotal('all');
    $('#qslot').replaceChildren(
      el('button', { class: 'qbtn un', type: 'button', 'aria-current': mode === 'unread' ? 'true' : 'false', onclick: () => openGlobal('unread') }, svg(I.inbox), el('span', {}, el('b', { text: 'غير المقروءة' }), el('small', { text: un ? 'أسئلة ما رديت عليها ولا أهملتها' : 'ماكو شي ينتظرك' })), el('em', { text: un })),
      el('button', { class: 'qbtn', type: 'button', 'aria-current': mode === 'queue' ? 'true' : 'false', onclick: () => openGlobal('queue') }, svg(I.flag), el('span', {}, el('b', { text: 'قائمة أسئلة البث' }), el('small', { text: qn ? 'الأسئلة اللي حددتها حتى تجاوبها بالبث' : 'حدد أسئلة بـ «نجاوبها بالبث» وتتجمع هنا' })), el('em', { text: qn })),
      el('button', { class: 'qbtn al', type: 'button', 'aria-current': mode === 'all' ? 'true' : 'false', onclick: () => openGlobal('all') }, svg(I.inbox), el('span', {}, el('b', { text: 'الكل' }), el('small', { text: 'أسئلة كل الدورات سوية' })), el('em', { text: an })));
    $('#clist').replaceChildren(...(act.length ? act.map(ccard) : [el('div', { class: 'empty-c' }, el('p', { style: 'margin:0 0 10px', text: 'بعدك ما سويت دورة. سوّي أول دورة وانطي رابطها للطلاب.' }), el('button', { class: 'btn sm', type: 'button', onclick: newCourse }, 'دورة جديدة'))]),
      ...(arc.length ? [el('details', { class: 'arch' }, el('summary', { text: `المؤرشفة (${arc.length})` }), el('div', { class: 'clist' }, arc.map(ccard)))] : []), ...[backupCard()].filter(Boolean));
  }

  /* ---------- Google Sheets backup ---------- */
  let bk = null;
  const loadBk = () => shell.hidden ? null : api('/backup').then(j => { bk = j; renderCourses(); }).catch(() => { });
  setInterval(loadBk, 60000);
  function backupCard() {
    if (!bk) return null;
    const btn = el('button', { class: 'btn ghost sm', type: 'button', onclick: async () => {
      btn.disabled = true;
      try { const j = await api('/backup', 'POST', {}); toast(`انرسلت ${j.queued} سؤال للشيت`); loadBk(); } catch (e) { toast(e.message, true); } finally { btn.disabled = false; }
    } }, 'انسخ كل الأسئلة للشيت');
    const retry = el('button', { class: 'btn ghost sm', type: 'button', onclick: async () => { try { await api('/backup/retry', 'POST', {}); toast('دا يعيد المحاولة'); setTimeout(loadBk, 4000); } catch (e) { toast(e.message, true); } } }, 'أعد المحاولة');
    const ok = bk.on && bk.verified !== false && !bk.failing;
    const when = bk.lastOk ? ago(bk.lastOk) : '';
    return el('div', { class: 'bk' + (bk.on && !ok ? ' warn' : '') }, el('b', { text: !bk.on ? 'النسخة الاحتياطية' : ok ? 'النسخة الاحتياطية شغالة' : 'النسخة الاحتياطية تحتاج انتباه' }),
      el('small', { text: !bk.on ? 'Google Sheet مو مربوط بعد.' : 'كل سؤال ورد ينحفظ على Google Sheet، والصور على Google Drive.' + (when ? ` آخر حفظ: ${when}.` : '') }),
      bk.on && bk.pending ? el('small', { class: 'bk-wait', text: `${bk.pending} تحديث ينتظر يوصل للشيت.` }) : null,
      bk.on && !ok && bk.error ? el('small', { class: 'bk-err', text: 'السبب: ' + bk.error }) : null,
      bk.on ? el('div', { class: 'row' }, btn, bk.pending || !ok ? retry : null) : null);
  }

  /* ---------- sheets ---------- */
  function sheet(title, sub, body, onClose) {
    const back = document.activeElement;
    const close = () => { wrap.remove(); removeEventListener('keydown', key); back?.focus?.(); onClose?.(); };
    const key = e => {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') { const f = [...wrap.querySelectorAll('button,input,textarea,a[href]')].filter(x => !x.disabled && x.offsetParent); if (!f.length) return; if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); } }
    };
    const s = el('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': title }, el('h2', { text: title }), sub ? el('p', { class: 'sub', text: sub }) : null, body);
    const wrap = el('div', { class: 'sheet-wrap', onclick: e => { if (e.target === wrap) close(); } }, s);
    document.body.append(wrap); addEventListener('keydown', key);
    setTimeout(() => (s.querySelector('input,textarea') || s.querySelector('button'))?.focus(), 60);
    return close;
  }

  $('#newCourse').addEventListener('click', newCourse);
  function newCourse() {
    const name = el('input', { class: 'inp', maxlength: 80, placeholder: 'مثلاً: دورة السادس العلمي، الكورس الأول', required: true });
    const slug = el('input', { class: 'inp', maxlength: 40, dir: 'ltr', placeholder: 'sixth-2027', autocapitalize: 'off', spellcheck: 'false' });
    const prev = el('p', { class: 'url-prev', text: `${location.origin}/c/…` });
    const err = el('p', { class: 'err', role: 'alert' });
    const btn = el('button', { class: 'btn', type: 'submit' }, 'سوّي الرابط');
    slug.addEventListener('input', () => { slug.value = slug.value.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-{2,}/g, '-'); prev.textContent = `${location.origin}/c/${slug.value || '…'}`; });
    const form = el('form', { novalidate: true, style: 'display:grid;gap:12px' },
      el('label', { class: 'field' }, el('span', { text: 'اسم الدورة' }), name),
      el('label', { class: 'field' }, el('span', { text: 'اسم الرابط بالإنكليزي (اختياري)' }), slug),
      el('p', { class: 'hint', text: 'إذا تتركه فارغ، نسوّي رابط قصير تلقائي.' }), prev, err, el('div', { class: 'row' }, btn));
    const close = sheet('دورة جديدة', 'الطلاب يدخلون من رابطها ويكتبون أسئلتهم.', form);
    form.addEventListener('submit', async e => {
      e.preventDefault(); err.textContent = ''; btn.disabled = true;
      try { const j = await api('/courses', 'POST', { name: name.value, slug: slug.value }); courses.unshift(j.course); close(); await openCourse(j.course.id); shareSheet(j.course, true); }
      catch (x) { err.textContent = x.message; } finally { btn.disabled = false; }
    });
  }

  async function copy(t, msg) { try { await navigator.clipboard.writeText(t); toast(msg || 'انسخ'); } catch { toast('ما گدرت أنسخ. انسخه يدوياً.', true); } }

  function shareSheet(c, fresh) {
    const url = linkOf(c);
    const body = el('div', { style: 'display:grid;gap:12px' },
      el('div', { class: 'qr' }, el('img', { src: `/api/admin/qr/${c.id}?t=${Date.now()}`, alt: `رمز QR لرابط ${c.name}`, width: 240, height: 240 })),
      el('div', { class: 'share-link' }, el('code', { text: url }), el('button', { class: 'icon-btn', type: 'button', 'aria-label': 'انسخ الرابط', onclick: () => copy(url, 'انسخ الرابط') }, svg(I.copy))),
      el('div', { class: 'row' },
        el('a', { class: 'btn ghost sm', href: `/api/admin/qr/${c.id}`, download: `QR-${c.slug}.svg` }, 'نزّل الـ QR'),
        navigator.share ? el('button', { class: 'btn sm', type: 'button', onclick: () => navigator.share({ title: `اسأل الظاهرة · ${c.name}`, text: `اكتب سؤالك للأستاذ عصام الشمري، ${c.name}:`, url }).catch(() => { }) }, svg(I.share), 'شارك') : el('a', { class: 'btn sm', href: url, target: '_blank', rel: 'noopener' }, 'افتح الرابط')));
    sheet(fresh ? 'الرابط جاهز' : 'رابط الدورة', `انطي هذا الرابط لطلاب «${c.name}».`, body);
  }

  function settingsSheet(c) {
    const name = el('input', { class: 'inp', maxlength: 80, value: c.name });
    const slug = el('input', { class: 'inp', maxlength: 40, dir: 'ltr', value: c.slug });
    const live = el('input', { class: 'inp', type: 'url', dir: 'ltr', placeholder: 'https://youtube.com/live/…', value: c.live });
    const open = el('input', { type: 'checkbox', checked: c.open });
    const err = el('p', { class: 'err', role: 'alert' });
    const save = el('button', { class: 'btn', type: 'submit' }, 'احفظ');
    const arch = el('button', { class: 'btn ghost sm ' + (c.archived ? '' : 'danger'), type: 'button' }, c.archived ? 'رجّعها من الأرشيف' : 'أرشف الدورة');
    const form = el('form', { novalidate: true, style: 'display:grid;gap:12px' },
      el('label', { class: 'field' }, el('span', { text: 'اسم الدورة' }), name),
      el('label', { class: 'field' }, el('span', { text: 'رابط البث على يوتيوب' }), live),
      el('p', { class: 'hint', text: 'تگدر تحطه قبل البث أو بعد ما يخلص. أي سؤال تجاوبه بالبث ياخذ هذا الرابط، والأسئلة اللي جاوبتها قبل ما تحطه تاخذه هم، وطالبها يطلعله زر «شوف الجواب». قبل البث الجاي غيّر الرابط أو امسحه.' }),
      el('label', { class: 'switch' }, el('span', {}, el('b', { text: 'استقبال الأسئلة' }), el('br'), el('small', { class: 'hint', text: 'إذا تسدّه، الطلاب يشوفون ردودهم بس ما يگدرون يسألون.' })), open, el('span', { class: 'tr', 'aria-hidden': 'true' })),
      el('label', { class: 'field' }, el('span', { text: 'اسم الرابط' }), slug),
      el('p', { class: 'hint', text: 'إذا تغيّره، الرابط القديم يبقى يشتغل ويودي لنفس الدورة.' }), err,
      el('div', { class: 'row', style: 'justify-content:space-between' }, arch, save));
    const close = sheet('إعدادات الدورة', null, form);
    form.addEventListener('submit', async e => {
      e.preventDefault(); err.textContent = ''; save.disabled = true;
      try { const j = await api('/courses/' + c.id, 'PATCH', { name: name.value, slug: slug.value, live: live.value, open: open.checked }); upd(j.course); close(); toast('انحفظت الإعدادات'); }
      catch (x) { err.textContent = x.message; } finally { save.disabled = false; }
    });
    arch.addEventListener('click', async () => {
      try { const j = await api('/courses/' + c.id, 'PATCH', { archived: !c.archived }); upd(j.course); close(); toast(j.course.archived ? 'انأرشفت. رابطها بطّل يشتغل للطلاب.' : 'رجعت الدورة ورابطها يشتغل.'); }
      catch (x) { err.textContent = x.message; }
    });
  }
  function upd(c) { const i = courses.findIndex(x => x.id === c.id); if (i > -1) courses[i] = c; if (cur?.id === c.id) { cur = c; renderHead(); } renderCourses(); }

  /* ---------- course view ---------- */
  const FILTERS = [['fresh', 'غير المقروءة'], ['queue', 'نجاوبها بالبث'], ['replied', 'انرد عليها'], ['all', 'الكل']];
  async function openCourse(id, quiet) {
    cur = courses.find(c => c.id === id); if (!cur) return; mode = 'course';
    history.replaceState(null, '', '#c=' + id);
    filter = cur.counts.fresh || !cur.counts.all ? 'fresh' : 'all'; search = ''; known = new Set();
    shell.dataset.view = 'course'; $('#paneEmpty').hidden = true;
    const sec = $('#course'); sec.hidden = false;
    sec.replaceChildren(el('div', { class: 'c-head', id: 'cHead' }), el('div', { class: 'qs', id: 'qs' }));
    renderHead(); renderCourses();
    await loadQs(true).catch(e => toast(e.message, true));
    if (!quiet) scrollTo({ top: 0, behavior: 'smooth' });
  }
  function renderHead() {
    if (isGlobal()) return renderGlobalHead();
    const c = cur, h = $('#cHead'); if (!h) return;
    h.replaceChildren(
      el('div', { class: 'c-top' }, el('button', { class: 'icon-btn back', type: 'button', 'aria-label': 'رجوع للدورات', onclick: () => setView('list') }, svg(I.back)), el('h1', { text: c.name }), !c.open ? el('span', { class: 'tag off', text: 'مسدودة' }) : null, c.archived ? el('span', { class: 'tag', text: 'مؤرشفة' }) : null),
      el('div', { class: 'c-link' }, el('code', { text: linkOf(c) }),
        el('div', { class: 'c-acts' },
          el('button', { class: 'act', type: 'button', onclick: () => copy(linkOf(c), 'انسخ الرابط') }, svg(I.copy), 'انسخ'),
          el('button', { class: 'act', type: 'button', onclick: () => shareSheet(c) }, svg(I.share), 'شارك / QR'),
          el('button', { class: 'act', type: 'button', onclick: () => settingsSheet(c) }, svg(I.gear), 'الإعدادات'))),
      el('div', { class: 'chips', role: 'group', 'aria-label': 'حالة الأسئلة' }, FILTERS.map(([k, t]) => {
        const n = { fresh: c.counts.fresh, queue: c.counts.queue, live: c.counts.live, replied: c.counts.replied, all: c.counts.all, hidden: c.counts.hidden }[k];
        return el('button', { class: 'chip', type: 'button', 'aria-pressed': filter === k ? 'true' : 'false', onclick: () => { filter = k; renderHead(); loadQs(true).catch(e => toast(e.message, true)); } }, t, el('b', { text: n }));
      })),
      searchBox());
  }
  const GLOBAL = {
    unread: { path: '/unread', filter: 'fresh', hash: '#unread', title: 'غير المقروءة', count: c => c.counts.fresh, sub: 'كل سؤال ما رديت عليه ولا أهملته ولا حطيته بقائمة البث، من كل الدورات. الأقدم أول.' },
    all: { path: '/all', filter: 'all', hash: '#all', title: 'كل الأسئلة', count: c => c.counts.all, sub: 'أسئلة كل الدورات بمكان واحد، مقسّمة حسب الدورة، والأحدث أول.' },
    queue: { path: '/live-queue', filter: 'queue', hash: '#live', title: 'قائمة أسئلة البث', count: c => c.counts.queue, sub: 'مرتّبة حسب الدورة، وبكل دورة حسب ما حددتها. لما تجاوب سؤال اضغط «جاوبتها بالبث» وينشال من القائمة، والطالب يشوف إنه انجاوب.' },
  };
  const isGlobal = () => mode !== 'course';
  const gTotal = k => courses.filter(c => !c.archived).reduce((a, c) => a + (GLOBAL[k].count(c) || 0), 0);
  const openQueue = () => openGlobal('queue');
  async function openGlobal(k) {
    mode = k; cur = null; filter = GLOBAL[k].filter; search = ''; known = new Set();
    history.replaceState(null, '', GLOBAL[k].hash);
    shell.dataset.view = 'course'; $('#paneEmpty').hidden = true;
    const sec = $('#course'); sec.hidden = false;
    sec.replaceChildren(el('div', { class: 'c-head', id: 'cHead' }), el('div', { id: 'qs' }));
    renderGlobalHead(); renderCourses();
    await loadQs(true).catch(e => toast(e.message, true)); scrollTo({ top: 0, behavior: 'smooth' });
  }
  function renderGlobalHead() {
    const h = $('#cHead'); if (!h) return;
    const g = GLOBAL[mode], n = gTotal(mode);
    h.replaceChildren(
      el('div', { class: 'c-top' }, el('button', { class: 'icon-btn back', type: 'button', 'aria-label': 'رجوع للدورات', onclick: () => setView('list') }, svg(I.back)), el('h1', { text: g.title }), el('span', { class: 'tag', text: n ? `${n} سؤال` : 'فارغة' })),
      el('p', { class: 'q-sub', text: g.sub }), searchBox());
  }
  function searchBox() {
    const sIn = el('input', { class: 'inp', type: 'search', placeholder: 'دوّر باسم الطالب أو كلمة من السؤال', value: search, 'aria-label': 'بحث' });
    let sT; sIn.addEventListener('input', () => { search = sIn.value; clearTimeout(sT); sT = setTimeout(() => loadQs(true).catch(e => toast(e.message, true)), 350); });
    return el('label', { class: 'search' }, svg(I.search), sIn);
  }
  // throws on failure so callers (refresh, «more») know the list is stale
  async function loadQs(first) {
    if (!isGlobal() && !cur) return;
    const id = isGlobal() ? mode : cur.id, f = filter, sq = search.trim();
    {
      if (first) page = 0;
      const url = p => (isGlobal() ? GLOBAL[mode].path + '?' : `/courses/${id}/questions?filter=${f}&`) + 'page=' + p + (sq ? '&q=' + encodeURIComponent(norm(sq)) : '');
      const nextPage = !first && loadQs.next;
      loadQs.next = false;
      // first load: page 0. «more»: only the next page. polling: page 0 merged in, older pages kept as they are
      const j = await api(url(first ? 0 : nextPage ? page : 0));
      if ((isGlobal() ? mode : cur?.id) !== id || filter !== f || search.trim() !== sq) return;
      let list;
      if (first) { list = j.questions; more = j.more; }
      else if (nextPage) { const have = new Set(qs.map(x => x.id)); list = qs.concat(j.questions.filter(x => !have.has(x.id))); more = j.more; }
      else {
        const top = new Set(j.questions.map(x => x.id));
        const rest = qs.slice(PAGE_SIZE).filter(x => !top.has(x.id)); // pages already opened stay; page 0 is fresh
        list = page === 0 ? j.questions : j.questions.concat(rest);
        if (page === 0) more = j.more;
      }
      const fresh = first ? new Set() : new Set(list.filter(x => !known.has(x.id)).map(x => x.id));
      list.forEach(x => known.add(x.id));
      qs = list; renderQs(fresh, first);
    }
  }
  function renderQs(arrived = new Set(), enter = false) {
    const box = $('#qs'); if (!box) return;
    queueMicrotask(() => { box.querySelector(':scope > .more')?.remove(); if (more) box.append(el('div', { class: 'more' }, el('button', { class: 'btn ghost sm', type: 'button', onclick: async e => { const b = e.currentTarget; b.disabled = true; page++; loadQs.next = true; try { await loadQs(false); } catch (x) { page--; b.disabled = false; toast(x.message, true); } } }, 'عرض أسئلة أكثر'))); });
    const s = search.trim(), list = qs; // search runs on the server across all pages
    if (!list.length) {
      const msg = { unread: ['ماكو أسئلة تنتظرك', 'كل سؤال يا انرد عليه، يا انجاوب بالبث، يا انحط بقائمة البث، يا انهمل.'], queue: ['القائمة فارغة', 'على أي سؤال تريد تجاوبه بالبث، اضغط «نجاوبها بالبث» ويطلع هنا.'], fresh: ['ماكو أسئلة جديدة', 'كل الأسئلة انشافت. الأسئلة الجديدة تطلع هنا تلقائياً.'], hidden: ['ماكو أسئلة مخفية', ''], live: ['بعد ما جاوبت بالبث', 'لما تجاوب سؤال بالبث، اضغط «جاوبتها بالبث» عليه.'], replied: ['بعد ما رديت على سؤال', ''], all: ['بعد ما وصلت أسئلة', 'انطي رابط الدورة للطلاب، وأسئلتهم تطلع هنا.'] }[mode === 'unread' ? 'unread' : filter];
      box.replaceChildren(el('div', { class: 'qs-empty' }, el('h3', { text: s ? 'ماكو نتائج' : msg[0] }), s ? el('p', { text: 'جرّب كلمة ثانية.' }) : msg[1] ? el('p', { text: msg[1] }) : null));
      return;
    }
    // keep open reply editors
    const open = new Map([...box.querySelectorAll('.q[data-editing]')].map(n => [+n.dataset.id, n.querySelector('textarea')?.value]));
    if (isGlobal()) {
      const groups = [];
      list.forEach(x => { let g = groups.find(g => g.id === x.course); if (!g) groups.push(g = { id: x.course, name: x.courseName, items: [] }); g.items.push(x); });
      let n = 0;
      box.replaceChildren(...groups.map(g => el('section', { class: 'qgroup' },
        el('h2', { class: 'qg-h' }, el('span', { text: g.name }), el('b', { text: g.items.length })),
        el('div', { class: 'qs' }, g.items.map(x => qCard(x, n++, arrived.has(x.id), open.get(x.id), enter, mode === 'queue' ? g.items.indexOf(x) + 1 : 0))))));
      return;
    }
    box.replaceChildren(...list.map((x, i) => qCard(x, i, arrived.has(x.id), open.get(x.id), enter)));
  }
  function qCard(x, i, arrived, draft, enter, num) {
    const card = el('article', { class: 'q' + (enter ? ' enter' : '') + (arrived ? ' arrived' : '') + ((x.live || x.reply) && filter === 'all' ? ' done' : ''), 'data-id': x.id, style: `--n:${Math.min(i, 10)}` });
    const live = el('button', { class: 'act' + (x.live ? ' on' : ''), type: 'button', 'aria-pressed': x.live ? 'true' : 'false', onclick: () => patch(x, { live: !x.live }, x.live ? 'رجعت السؤال لغير مجاوب' : 'تمام، انجاوب بالبث', snap(x)) }, svg(x.live ? I.check : I.live), x.live ? 'انجاوبت بالبث' : 'جاوبتها بالبث');
    const que = x.live || x.reply ? null : el('button', { class: 'act' + (x.queued ? ' on' : ''), type: 'button', 'aria-pressed': x.queued ? 'true' : 'false', onclick: () => patch(x, { queued: !x.queued }, x.queued ? 'انشال من قائمة البث' : 'انضاف لقائمة أسئلة البث', snap(x)) }, svg(I.flag), x.queued ? (mode === 'queue' ? 'شيلها من القائمة' : 'بقائمة البث') : 'نجاوبها بالبث');
    const rep = el('button', { class: 'act', type: 'button', onclick: () => editor(card, x) }, svg(I.reply), x.reply ? 'عدّل الرد' : 'رد');
    const hid = el('button', { class: 'act quiet', type: 'button', onclick: () => dismiss(x) }, svg(I.trash), 'إهمال');
    card.append(...[
      el('div', { class: 'q-h' }, num ? el('span', { class: 'qn', text: num }) : null, el('span', { class: 'who', text: x.name }), el('time', { datetime: x.at, text: ago(x.at) }),
        el('span', { class: 'sts' }, x.queued && mode !== 'queue' ? el('span', {}, svg(I.flag), 'بقائمة البث') : null, x.live ? el('span', {}, svg(I.live), 'انجاوب بالبث') : null, x.reply ? el('span', { class: 'r' }, svg(I.check), x.seen ? 'مردود · شافه' : 'مردود') : null)),
      x.body ? el('p', { class: 'q-b', text: x.body }) : null,
      x.images?.length ? el('div', { class: 'thumbs' }, x.images.map((im, k) => el('button', { class: 'thumb', type: 'button', 'aria-label': `كبّر الصورة ${k + 1}`, onclick: () => lightbox(x.images, k) }, el('img', { src: '/img/' + im.id, alt: '', loading: 'lazy' })))) : null,
      x.reply ? el('div', { class: 'q-reply' }, el('div', { class: 'rh', text: 'ردّك · ' + ago(x.repliedAt) }), el('p', { text: x.reply })) : null,
      el('div', { class: 'q-acts' }, mode === 'queue' ? [live, que] : [que, live, rep, hid])].filter(Boolean));
    if (draft != null) editor(card, x, draft);
    return card;
  }
  function editor(card, x, draft) {
    if (card.querySelector('.composer-r')) { card.querySelector('textarea').focus(); return; }
    card.dataset.editing = '1';
    const ta = el('textarea', { class: 'inp', maxlength: 3000, placeholder: `ردّك على ${x.name.split(' ')[0]}…`, 'aria-label': 'الرد' }); ta.value = draft ?? x.reply ?? '';
    const err = el('p', { class: 'err', role: 'alert' });
    const send = el('button', { class: 'btn sm', type: 'button' }, x.reply ? 'احفظ الرد' : 'دزّ الرد');
    const cancel = el('button', { class: 'btn ghost sm', type: 'button' }, 'إلغاء');
    const del = x.reply ? el('button', { class: 'btn ghost sm danger', type: 'button' }, 'احذف الرد') : null;
    const box = el('div', { class: 'composer-r' }, ta, err, el('div', { class: 'row' }, send, cancel, del));
    card.querySelector('.q-acts').after(box); ta.focus();
    const done = () => { box.remove(); delete card.dataset.editing; };
    cancel.addEventListener('click', done);
    send.addEventListener('click', async () => { if (!ta.value.trim()) { err.textContent = 'اكتب الرد أول.'; return; } send.disabled = true; delete card.dataset.editing; const ok = await patch(x, { reply: ta.value }, 'وصل ردك للطالب'); if (!ok) { card.dataset.editing = '1'; send.disabled = false; } });
    del?.addEventListener('click', () => patch(x, { reply: '' }, 'انحذف الرد'));
  }
  function dismiss(x) {
    const yes = el('button', { class: 'btn sm danger-fill', type: 'button' }, svg(I.trash), 'احذف نهائياً');
    const no = el('button', { class: 'btn ghost sm', type: 'button' }, 'إلغاء');
    const err = el('p', { class: 'err', role: 'alert' });
    const close = sheet('تأكيد الحذف', `سؤال ${x.name} ينحذف نهائياً هو وصوره، ويختفي من صندوق الطالب. الحذف ما يرجع.`, el('div', { style: 'display:grid;gap:10px' }, x.body ? el('blockquote', { class: 'del-q', text: x.body.length > 220 ? x.body.slice(0, 220) + '…' : x.body }) : null, err, el('div', { class: 'row' }, no, yes)));
    no.addEventListener('click', close);
    yes.addEventListener('click', async () => {
      yes.disabled = true;
      try {
        await api('/questions/' + x.id, 'DELETE');
        close();
        const node = document.querySelector(`.q[data-id="${x.id}"]`);
        if (node && node.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) await node.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.94)', filter: 'blur(4px)' }], { duration: 360, easing: 'cubic-bezier(.16,1,.3,1)' }).finished;
        qs = qs.filter(q => q.id !== x.id); renderQs(); toast('انحذف السؤال'); refreshCounts();
      } catch (e) { err.textContent = e.message; yes.disabled = false; }
    });
  }
  const snap = x => ({ restore: { queuedAt: x.queuedAt || null, liveAt: x.live || null, liveUrl: x.rawLiveUrl || null } });
  async function patch(x, body, msg, undo) {
    try {
      const j = await api('/questions/' + x.id, 'PATCH', body);
      const i = qs.findIndex(q => q.id === x.id);
      const stays = { unread: q => !q.hidden && !q.live && !q.reply && !q.queued, queue: q => !q.hidden && q.queued, fresh: q => !q.hidden && !q.live && !q.reply && !q.queued, live: q => !q.hidden && q.live, replied: q => !q.hidden && q.reply, all: q => !q.hidden, hidden: q => q.hidden }[mode === 'unread' ? 'unread' : filter](j.question);
      const node = document.querySelector(`.q[data-id="${x.id}"]`);
      if (!stays && node && node.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        await node.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(-40px) scale(.97)' }], { duration: 380, easing: 'cubic-bezier(.16,1,.3,1)' }).finished;
      }
      if (stays) qs[i] = j.question; else qs.splice(i, 1);
      renderQs(); toast(msg, false, undo ? async () => { try { await api('/questions/' + x.id, 'PATCH', undo); toast('رجع مثل ما چان'); await loadQs(false); refreshCounts(); } catch (e) { toast(e.message, true); } } : null); refreshCounts();
      return true;
    } catch (e) { toast(e.message, true); return false; }
  }
  async function refreshCounts(strict) { try { const j = await api('/courses'); courses = j.courses; if (cur) cur = courses.find(c => c.id === cur.id) || cur; renderCourses(); const s = $('.search input'); const had = document.activeElement === s; isGlobal() ? renderGlobalHead() : renderHead(); if (had) { const n = $('.search input'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); } } catch (e) { if (strict) throw e; } }
  let busyRefresh = false, lastOk = 0, syncFail = false;
  function schedule() { clearTimeout(pollT); pollT = setTimeout(async () => { await refresh(); schedule(); }, 15000); }
  function stamp() {
    const s = $('#sync'); if (!s) return;
    const age = (Date.now() - lastOk) / 1000;
    const bad = syncFail || (lastOk && age > 45);
    s.dataset.state = bad ? 'stale' : !lastOk ? 'wait' : 'ok';
    s.textContent = bad ? 'مو محدّث، تأكد من النت' : !lastOk ? 'يتصل…' : 'محدّث';
  }
  setInterval(stamp, 5000);
  async function refresh() {
    if (document.hidden || shell.hidden || busyRefresh) return;
    busyRefresh = true;
    try { await doRefresh(); lastOk = Date.now(); syncFail = false; } catch { syncFail = true; } finally { busyRefresh = false; stamp(); }
  }
  async function doRefresh() {
    const before = courses.reduce((a, c) => a + c.counts.fresh, 0);
    await refreshCounts(true);
    const after = courses.reduce((a, c) => a + c.counts.fresh, 0);
    if ((cur || isGlobal()) && !document.querySelector('.q[data-editing]')) await loadQs(false);
    if (after > before) toast(after - before === 1 ? 'وصل سؤال جديد' : `وصلت ${after - before} أسئلة جديدة`);
    document.title = (after ? `(${after}) ` : '') + 'لوحة اسأل الظاهرة';
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh().then(schedule); });

  function lightbox(imgs, k) {
    const back = document.activeElement, img = el('img', { alt: '' });
    const set = () => { img.src = '/img/' + imgs[k].id; img.alt = `الصورة ${k + 1} من ${imgs.length}`; };
    const close = () => { lb.remove(); removeEventListener('keydown', key); back?.focus(); };
    const go = d => { k = (k + d + imgs.length) % imgs.length; set(); };
    const key = e => { if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') go(1); else if (e.key === 'ArrowRight') go(-1); };
    const lb = el('div', { class: 'lb', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'الصورة', onclick: e => { if (e.target === lb) close(); } }, img,
      el('button', { class: 'x', type: 'button', 'aria-label': 'سد', onclick: close }, svg(I.x)),
      imgs.length > 1 ? el('div', { class: 'nav' }, el('button', { type: 'button', 'aria-label': 'السابقة', onclick: () => go(-1) }, svg(I.right)), el('button', { type: 'button', 'aria-label': 'التالية', onclick: () => go(1) }, svg(I.left))) : null);
    set(); document.body.append(lb); addEventListener('keydown', key); lb.querySelector('.x').focus();
  }

  (async () => { let j = {}; try { const r = await fetch('/api/admin/me'); j = await r.json(); } catch { } if (j.admin) await start(); else showLogin(); })();
})();
