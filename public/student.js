'use strict';
(() => {
  const $ = s => document.querySelector(s);
  const slug = decodeURIComponent(location.pathname.split('/')[2] || '').toLowerCase();
  const KEY = 'ask:' + slug;
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  let boxDrawn = false, me = load(), course = null, questions = [], picks = [], sending = false, tab = 'ask';

  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; } }
  function save(v) { me = v; try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY); } catch { } }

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
  const svg = (inner, vb = '0 0 24 24') => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', vb); s.setAttribute('aria-hidden', 'true'); s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '2'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round'); s.innerHTML = inner; return s; };
  const bulbSvg = () => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 285.67 285.67'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<use href="/brand.svg#icon"/>'; return s; };
  const I = {
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
    live: '<rect x="2.5" y="5" width="19" height="14" rx="4.5"/><path d="m10 9.2 5 2.8-5 2.8z" fill="currentColor"/>',
    left: '<path d="M15 6l-6 6 6 6"/>', right: '<path d="M9 6l6 6-6 6"/>', bad: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.01"/>',
  };

  function upload(path, body, onProgress) {
    return new Promise((ok, no) => {
      const x = new XMLHttpRequest();
      x.open('POST', '/api/c/' + encodeURIComponent(slug) + path);
      x.setRequestHeader('Content-Type', 'application/json');
      if (me?.token) x.setRequestHeader('Authorization', 'Bearer ' + me.token);
      x.timeout = 120000;
      x.upload.onprogress = e => { if (e.lengthComputable) onProgress(e.loaded / e.total); };
      x.onload = () => { let j = {}; try { j = JSON.parse(x.responseText); } catch { } x.status < 300 ? ok(j) : no(Object.assign(new Error(j.error || 'صار خلل. جرّب مرة ثانية.'), { status: x.status })); };
      x.onerror = x.ontimeout = () => no(Object.assign(new Error('النت ضعيف وانقطع الإرسال. سؤالك محفوظ هنا، اضغط «دزّ السؤال» مرة ثانية.'), { status: 0 }));
      x.send(JSON.stringify(body));
    });
  }
  async function api(path, opts = {}) {
    const headers = { 'Content-Type': 'application/json' };
    if (me?.token) headers.Authorization = 'Bearer ' + me.token;
    let r;
    try { r = await fetch('/api/c/' + encodeURIComponent(slug) + path, { method: opts.body ? 'POST' : 'GET', headers, body: opts.body ? JSON.stringify(opts.body) : undefined }); }
    catch { throw Object.assign(new Error('ماكو اتصال بالإنترنت. تأكد من النت وجرّب مرة ثانية.'), { status: 0 }); }
    let j = {}; try { j = await r.json(); } catch { }
    if (!r.ok) throw Object.assign(new Error(j.error || 'صار خلل. جرّب مرة ثانية.'), { status: r.status });
    return j;
  }

  /* ---------- toast ---------- */
  let tt;
  function toast(msg, bad) {
    const t = $('#toast'); clearTimeout(tt); t.replaceChildren(el('div', { class: bad ? 'bad' : '' }, svg(bad ? I.bad : I.check), msg));
    tt = setTimeout(() => t.replaceChildren(), 3800);
  }

  /* ---------- time ---------- */
  function ago(iso) {
    const d = new Date(iso), s = (Date.now() - d) / 1000;
    if (s < 60) return 'هسه';
    if (s < 3600) { const m = Math.floor(s / 60); return m === 1 ? 'قبل دقيقة' : m === 2 ? 'قبل دقيقتين' : `قبل ${m} دقيقة`; }
    if (s < 86400) { const h = Math.floor(s / 3600); return h === 1 ? 'قبل ساعة' : h === 2 ? 'قبل ساعتين' : `قبل ${h} ساعات`; }
    return d.toLocaleDateString('ar-IQ-u-nu-latn', { day: 'numeric', month: 'long' }) + '، ' + d.toLocaleTimeString('ar-IQ-u-nu-latn', { hour: 'numeric', minute: '2-digit' });
  }

  /* ---------- sky ---------- */
  (function sky() {
    const s = $('#sky'), n = innerWidth < 700 ? 40 : 80;
    for (let i = 0; i < n; i++) {
      const st = el('i'); const z = Math.random();
      st.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;opacity:${.15 + z * .5};animation-delay:${-Math.random() * 4}s;width:${1 + z * 1.6}px;height:${1 + z * 1.6}px`;
      s.append(st);
    }
  })();

  /* ---------- views ---------- */
  function show(id) { for (const v of ['vLoad', 'vBad', 'vIntro', 'vApp']) $('#' + v).hidden = v !== id; }

  async function boot() {
    if (!slug) { show('vBad'); return; }
    try {
      if (me?.token) { const j = await api('/me'); course = j.course; me.name = j.name; questions = j.questions; enterApp(); return; }
      const j = await api(''); course = j.course; intro();
    } catch (e) {
      if (e.status === 401) { save(null); try { const j = await api(''); course = j.course; intro(); return; } catch (e2) { e = e2; } }
      if (e.status === 404) { $('#badMsg').textContent = e.message; show('vBad'); return; }
      show('vBad'); $('#vBad h1').textContent = 'ما گدرنا نفتح الصفحة'; $('#badMsg').textContent = e.message;
    }
  }

  function intro() {
    document.title = `اسأل الظاهرة · ${course.name}`;
    $('#courseChip').textContent = course.name;
    show('vIntro');
    setTimeout(() => { if (matchMedia('(hover:hover)').matches) $('#nameInp').focus({ preventScroll: true }); }, 900);
  }

  $('#swapBtn').addEventListener('click', () => {
    const toCode = $('#codeForm').hidden;
    $('#codeForm').hidden = !toCode; $('#joinForm').hidden = toCode;
    $('#swapBtn').textContent = toCode ? 'أول مرة تسأل؟ ادخل باسمك' : 'سألت قبل من جهاز ثاني؟ ادخل برمزك';
    (toCode ? $('#codeInp') : $('#nameInp')).focus();
  });

  async function busy(btn, fn) {
    const txt = [...btn.childNodes]; btn.disabled = true; btn.replaceChildren(el('span', { class: 'spin' }), el('span', { class: 'sr', text: 'لحظة' }));
    try { await fn(); } finally { btn.disabled = false; btn.replaceChildren(...txt); }
  }

  $('#joinForm').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#nameInp').value.trim().replace(/\s+/g, ' '), err = $('#joinErr');
    if (name.split(' ').filter(Boolean).length < 2 || name.length < 5) { err.textContent = 'اكتب اسمك الثلاثي حتى الأستاذ يعرفك.'; $('#nameInp').focus(); return; }
    err.textContent = '';
    busy($('#joinBtn'), async () => {
      try { const j = await api('/join', { body: { name } }); save({ token: j.token, code: j.code, name: j.name }); questions = []; enterApp(true); }
      catch (x) { err.textContent = x.message; }
    });
  });
  $('#codeInp').addEventListener('input', e => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); });
  $('#codeForm').addEventListener('submit', e => {
    e.preventDefault();
    const code = $('#codeInp').value, err = $('#codeErr');
    if (code.length !== 6) { err.textContent = 'الرمز 6 حروف وأرقام.'; return; }
    err.textContent = '';
    busy($('#codeBtn'), async () => {
      try { const j = await api('/login', { body: { code } }); save({ token: j.token, code: j.code, name: j.name }); const m = await api('/me'); course = m.course; questions = m.questions; enterApp(); }
      catch (x) { err.textContent = x.message; }
    });
  });

  function first(n) { return (n || '').split(' ')[0]; }
  function enterApp(isNew) {
    document.title = `اسأل الظاهرة · ${course.name}`;
    $('#hello').textContent = isNew ? `هلا ${first(me.name)}، شنو سؤالك؟` : `هلا بيك ${first(me.name)}`;
    $('#codeTxt').textContent = me.code || '';
    $('#codeChip').hidden = !me.code;
    $('#closedNote').hidden = course.open; $('#askForm').hidden = !course.open;
    show('vApp');
    renderBox();
    const unread = questions.filter(x => x.unread).length;
    setTab(unread && !isNew ? 'box' : 'ask', true);
    if (isNew) openCodeSheet();
    startPoll();
  }

  /* ---------- tabs ---------- */
  function setTab(t, quiet) {
    tab = t;
    const ask = t === 'ask';
    $('#tabAsk').setAttribute('aria-selected', ask); $('#tabBox').setAttribute('aria-selected', !ask);
    $('.seg').style.setProperty('--i', ask ? 0 : 1);
    $('#pAsk').hidden = !ask; $('#pBox').hidden = ask;
    if (!ask) markSeen();
    if (!quiet && ask && course.open && matchMedia('(hover:hover)').matches) $('#qInp').focus({ preventScroll: true });
  }
  $('#tabAsk').addEventListener('click', () => setTab('ask'));
  $('#tabBox').addEventListener('click', () => setTab('box'));
  $('.seg').addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { const t = tab === 'ask' ? 'box' : 'ask'; setTab(t); $(t === 'ask' ? '#tabAsk' : '#tabBox').focus(); } });
  $('#goAsk').addEventListener('click', () => setTab('ask'));

  // a reply counts as read only after its card has been on screen for a moment
  const seenQ = new Set(), seenTimers = new Map(); let seenT;
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => {
    es.forEach(e => {
      const id = +e.target.dataset.id;
      if (e.isIntersecting && e.intersectionRatio >= .5) {
        if (!seenTimers.has(id)) seenTimers.set(id, setTimeout(() => { seenTimers.delete(id); seenQ.add(id); io.unobserve(e.target); clearTimeout(seenT); seenT = setTimeout(flushSeen, 300); }, 1500));
      } else { clearTimeout(seenTimers.get(id)); seenTimers.delete(id); }
    });
  }, { threshold: [0, .5] }) : null;
  async function flushSeen() {
    if (tab !== 'box' || document.hidden) return;
    const ids = [...seenQ]; seenQ.clear(); if (!ids.length) return;
    try { await api('/seen', { body: { ids } }); questions.forEach(x => { if (ids.includes(x.id)) x.unread = false; }); updateBadges(); } catch { ids.forEach(i => seenQ.add(i)); }
  }
  function markSeen() {
    document.querySelectorAll('.msg.unread').forEach(m => { if (io) io.observe(m); else seenQ.add(+m.dataset.id); });
    if (!io) { clearTimeout(seenT); seenT = setTimeout(flushSeen, 1800); }
  }

  /* ---------- code sheet ---------- */
  function openCodeSheet() {
    const bc = $('#bigCode'); bc.replaceChildren(...[...(me.code || '')].map((c, i) => { const s = el('span', { text: c }); s.style.setProperty('--n', i); return s; }));
    $('#codeSheet').hidden = false; setTimeout(() => $('#codeOk').focus(), 60);
  }
  function closeSheet() { $('#codeSheet').hidden = true; if (matchMedia('(hover:hover)').matches) $('#qInp').focus({ preventScroll: true }); }
  $('#codeOk').addEventListener('click', closeSheet);
  $('#logoutBtn').addEventListener('click', async () => {
    if (!confirm('تطلع من هذا الجهاز؟ تگدر ترجع بنفس رمز الدخول.')) return;
    try { await api('/logout', { body: {} }); } catch { }
    save(null); clearDraft(); location.reload();
  });
  $('#codeSheet').addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); if (e.key === 'Tab') { const f = [$('#copyCode'), $('#codeOk')]; if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[1].focus(); } else if (!e.shiftKey && document.activeElement === f[1]) { e.preventDefault(); f[0].focus(); } } });
  async function copy(t) { try { await navigator.clipboard.writeText(t); toast('انسخ الرمز ' + t); } catch { toast('ما گدرت أنسخ. اكتب الرمز بمكان: ' + t, true); } }
  $('#copyCode').addEventListener('click', () => copy(me.code));
  $('#codeChip').addEventListener('click', () => openCodeSheet());

  /* ---------- composer ---------- */
  const qInp = $('#qInp'), DKEY = 'askdraft:' + slug;
  const newCid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(36).slice(2)).replace(/[^A-Za-z0-9_-]/g, '');
  let draft = (() => { try { return JSON.parse(localStorage.getItem(DKEY)) || {}; } catch { return {}; } })();
  if (!draft.cid) draft.cid = newCid();
  let dT;
  function saveDraft() { clearTimeout(dT); dT = setTimeout(() => { draft.text = qInp.value; try { draft.text.trim() || picks.length ? localStorage.setItem(DKEY, JSON.stringify(draft)) : localStorage.removeItem(DKEY); } catch { } }, 400); }
  function clearDraft() { draft = { cid: newCid() }; try { localStorage.removeItem(DKEY); } catch { } idb('delete'); }
  // draft images live in IndexedDB so a reloaded tab keeps them (and the same send id)
  function idb(op, val) {
    return new Promise(ok => {
      try {
        const r = indexedDB.open('ask-drafts', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('d');
        r.onerror = () => ok(null);
        r.onsuccess = () => {
          const t = r.result.transaction('d', op === 'get' ? 'readonly' : 'readwrite').objectStore('d');
          const q = op === 'get' ? t.get(slug) : op === 'put' ? t.put(val, slug) : t.delete(slug);
          q.onsuccess = () => ok(q.result ?? null); q.onerror = () => ok(null);
        };
      } catch { ok(null); }
    });
  }
  function saveImgs() { const ready = picks.filter(p => !p.busy && p.data); ready.length ? idb('put', ready.map(({ data, mime, w, h }) => ({ data, mime, w, h }))) : idb('delete'); saveDraft(); }
  idb('get').then(list => {
    if (!Array.isArray(list) || !list.length || picks.length) return;
    picks = list.map(p => ({ ...p, url: URL.createObjectURL(new Blob([Uint8Array.from(atob(p.data), c => c.charCodeAt(0))], { type: p.mime })) }));
    renderPicks(); charge();
  });
  if (draft.text) qInp.value = draft.text;
  addEventListener('beforeunload', e => { if ((qInp.value.trim() || picks.length) && !$('#vApp').hidden) { e.preventDefault(); e.returnValue = ''; } });
  function charge() {
    const n = qInp.value.trim().length;
    $('#count').textContent = n > 1700 ? `${n} / 2000` : '';
    $('#hdrBulb').style.setProperty('--glow', Math.min(1, .15 + n / 260 + picks.length * .12).toFixed(2));
    qInp.style.height = 'auto'; qInp.style.height = Math.min(qInp.scrollHeight + 2, innerHeight * .5) + 'px';
  }
  qInp.addEventListener('input', () => { charge(); saveDraft(); });

  async function compress(file) {
    if (!/^image\//.test(file.type) && !/\.(jpe?g|png|webp|heic|heif)$/i.test(file.name)) throw new Error('هذا الملف مو صورة.');
    let src;
    try { src = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
    catch { src = await new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error('ما گدرت أفتح هذه الصورة. جرّب صورة ثانية.')); im.src = URL.createObjectURL(file); }); }
    const W = src.width, H = src.height, k = Math.min(1, 1400 / Math.max(W, H));
    const c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k);
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(src, 0, 0, c.width, c.height);
    let q = .78, blob;
    for (let i = 0; i < 6; i++) { // aim for ~600 KB so weak connections can send it
      blob = await new Promise(ok => c.toBlob(ok, 'image/webp', q));
      if (!blob || blob.type !== 'image/webp') blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', q));
      if (blob.size < 600_000) break; q -= .1;
    }
    if (blob.size > 1_550_000) throw new Error('الصورة كبيرة كلش.');
    const data = await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.readAsDataURL(blob); });
    return { data, mime: blob.type, w: c.width, h: c.height, url: URL.createObjectURL(blob) };
  }

  async function addFiles(files) {
    const err = $('#askErr'); err.textContent = '';
    for (const f of [...files]) {
      if (picks.length >= 4) { err.textContent = 'أكثر شي 4 صور للسؤال.'; break; }
      const item = { busy: true }; picks.push(item); renderPicks();
      try { Object.assign(item, await compress(f), { busy: false }); }
      catch (x) { picks.splice(picks.indexOf(item), 1); err.textContent = x.message || 'ما گدرت أضيف الصورة.'; }
      renderPicks(); charge();
    }
    saveImgs();
  }
  function renderPicks() {
    $('#picks').replaceChildren(...picks.map((p, i) => el('div', { class: 'thumb pick' + (p.busy ? ' busy' : '') },
      p.url ? el('img', { src: p.url, alt: `الصورة ${i + 1}` }) : el('span', { class: 'spin', style: 'margin:30px auto' }),
      el('button', { class: 'rm', type: 'button', 'aria-label': `شيل الصورة ${i + 1}`, onclick: () => { picks.splice(i, 1); renderPicks(); charge(); saveImgs(); } }, svg(I.x)))));
    $('#attachLbl').hidden = picks.length >= 4;
  }
  $('#fileInp').addEventListener('change', e => { addFiles(e.target.files); e.target.value = ''; });
  const form = $('#askForm');
  ['dragenter', 'dragover'].forEach(t => form.addEventListener(t, e => { if ([...(e.dataTransfer?.types || [])].includes('Files')) { e.preventDefault(); form.classList.add('dragging'); } }));
  ['dragleave', 'drop'].forEach(t => form.addEventListener(t, e => { if (t === 'dragleave' && form.contains(e.relatedTarget)) return; form.classList.remove('dragging'); }));
  form.addEventListener('drop', e => { e.preventDefault(); if (e.dataTransfer?.files?.length) addFiles(e.dataTransfer.files); });
  qInp.addEventListener('paste', e => { const fs = [...(e.clipboardData?.files || [])].filter(f => f.type.startsWith('image/')); if (fs.length) { e.preventDefault(); addFiles(fs); } });

  form.addEventListener('submit', async e => {
    e.preventDefault(); if (sending) return;
    const body = qInp.value.trim(), err = $('#askErr');
    if (picks.some(p => p.busy)) { err.textContent = 'لحظة، الصورة بعدها تتجهز.'; return; }
    if (!body && !picks.length) { err.textContent = 'اكتب سؤالك أول.'; qInp.focus(); return; }
    err.textContent = ''; sending = true;
    const btn = $('#sendBtn');
    await busy(btn, async () => {
      const prog = el('span', { class: 'prog', 'aria-live': 'polite' }); if (picks.length) btn.append(prog);
      try {
        const j = await upload('/questions', { cid: draft.cid, body, images: picks.map(p => ({ data: p.data, mime: p.mime, w: p.w, h: p.h })) }, f => { prog.textContent = f < 1 ? `${Math.round(f * 100)}%` : ''; });
        if (j.repeat && questions.some(x => x.id === j.question.id)) { clearDraft(); qInp.value = ''; picks = []; renderPicks(); charge(); return; }
        await fly(body);
        picks.forEach(p => p.url && URL.revokeObjectURL(p.url));
        qInp.value = ''; picks = []; renderPicks(); charge(); clearDraft();
        j.question.fresh = true; questions.unshift(j.question); renderBox();
        toast('وصل سؤالك للأستاذ. أي رد يجيك بصندوق ردودك.');
      } catch (x) {
        if (x.status === 401) { save(null); toast(x.message, true); setTimeout(() => location.reload(), 1600); return; }
        if (x.status === 403) { course.open = false; $('#closedNote').hidden = false; form.hidden = true; }
        err.textContent = x.message;
      }
    });
    sending = false;
  });

  /* the question folds into a spark and flies into the bulb */
  async function fly(text) {
    const bulb = $('#hdrBulb');
    if (RM.matches || !form.animate) { bulb.classList.remove('flash'); void bulb.offsetWidth; bulb.classList.add('flash'); return; }
    const a = form.getBoundingClientRect(), b = bulb.getBoundingClientRect();
    const f = el('div', { class: 'flyer', 'aria-hidden': 'true' }, text.slice(0, 220) || '📷');
    Object.assign(f.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: Math.min(a.height, 260) + 'px' });
    document.body.append(f); form.style.visibility = 'hidden';
    const dx = (b.left + b.width / 2) - (a.left + a.width / 2), dy = (b.top + b.height / 2) - (a.top + Math.min(a.height, 260) / 2);
    const anim = f.animate([
      { transform: 'none', borderRadius: '30px', opacity: 1 },
      { transform: `translate(${dx * .15}px, ${-30}px) scale(.62) rotate(-3deg)`, borderRadius: '40px', opacity: 1, offset: .32 },
      { transform: `translate(${dx * .7}px, ${dy * .6 - 40}px) scale(.12) rotate(8deg)`, borderRadius: '50%', opacity: 1, offset: .78 },
      { transform: `translate(${dx}px, ${dy}px) scale(.02)`, borderRadius: '50%', opacity: 0 },
    ], { duration: 1050, easing: 'cubic-bezier(.55,0,.25,1)' });
    setTimeout(() => { form.style.visibility = ''; form.animate([{ opacity: 0, transform: 'translateY(16px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: 'cubic-bezier(.16,1,.3,1)' }); }, 650);
    await anim.finished.catch(() => { }); f.remove();
    bulb.classList.remove('flash'); void bulb.offsetWidth; bulb.classList.add('flash');
    const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
    for (let i = 0; i < 10; i++) {
      const s = el('span', { class: 'spark' }); s.style.left = cx - 4 + 'px'; s.style.top = cy - 4 + 'px'; document.body.append(s);
      const ang = i / 10 * Math.PI * 2, r = 46 + Math.random() * 30;
      s.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(ang) * r}px, ${Math.sin(ang) * r}px) scale(.2)`, opacity: 0 }], { duration: 700 + Math.random() * 300, easing: 'cubic-bezier(.16,1,.3,1)' }).finished.then(() => s.remove());
    }
  }

  /* ---------- inbox ---------- */
  function updateBadges() {
    const unread = questions.filter(x => x.unread).length, cnt = $('#boxCnt'), hb = $('#hdrBadge');
    cnt.hidden = !unread; cnt.textContent = unread;
    const was = hb.hidden ? 0 : +hb.textContent;
    hb.hidden = !unread; hb.textContent = unread;
    if (unread > was) { hb.classList.remove('pop'); void hb.offsetWidth; hb.classList.add('pop'); }
    document.querySelectorAll('.msg.unread').forEach(m => { const q = questions.find(x => x.id === +m.dataset.id); if (q && !q.unread) { m.classList.remove('unread'); const st = m.querySelector('.st.new'); if (st) st.remove(); } });
    document.title = (unread ? `(${unread}) ` : '') + `اسأل الظاهرة · ${course.name}`;
  }

  function renderBox() {
    const list = $('#msgs');
    $('#boxEmpty').hidden = questions.length > 0;
    list.classList.toggle('enter', !boxDrawn); boxDrawn = true;
    list.replaceChildren(...questions.map((x, i) => msgCard(x, i)));
    questions.forEach(x => { delete x.fresh; });
    updateBadges();
    if (tab === 'box') markSeen();
  }

  function msgCard(x, i) {
    const st = x.reply ? el('span', { class: 'st rep' }, svg(I.check), 'ردّ الأستاذ') : x.live ? el('span', { class: 'st live' }, svg(I.live), 'انجاوب بالبث') : x.queued ? el('span', { class: 'st live' }, svg(I.live), 'ينجاوب بالبث') : el('span', { class: 'st' }, 'وصل');
    const card = el('article', { class: 'msg' + (x.unread ? ' unread' : '') + (x.fresh ? ' fresh' : ''), 'data-id': x.id },
      el('div', { class: 'm-head' }, el('time', { datetime: x.at, text: ago(x.at) }), el('span', { style: 'display:flex;gap:6px' }, x.unread ? el('span', { class: 'st new', text: 'رد جديد' }) : null, st)),
      x.body ? el('p', { class: 'm-body', text: x.body }) : null,
      x.images?.length ? el('div', { class: 'thumbs' }, x.images.map((im, k) => el('button', { class: 'thumb', type: 'button', 'aria-label': `كبّر الصورة ${k + 1}`, onclick: () => lightbox(x.images, k) }, el('img', { src: '/img/' + im.id, alt: '', loading: 'lazy' })))) : null,
      el('div', { class: 'track', 'aria-label': 'حالة سؤالك' },
        el('span', { class: 'on', text: 'وصل' }), el('i'), el('span', { class: x.live || x.queued ? 'on' : '', text: 'بالبث' }), el('i'), el('span', { class: x.reply ? 'on' : '', text: 'رد' })),
      x.queued && !x.live && !x.reply ? el('div', { class: 'live-note' }, el('span', { text: 'الأستاذ اختار سؤالك حتى يجاوبه بالبث المباشر. تابع البث!' }), course.live ? el('a', { class: 'btn sm', href: course.live, target: '_blank', rel: 'noopener' }, svg(I.live), 'افتح البث') : null) : null,
      x.live && !x.reply ? el('div', { class: 'live-note' }, el('span', { text: x.liveUrl ? 'الأستاذ جاوب سؤالك بالبث المباشر.' : 'الأستاذ جاوب سؤالك بالبث المباشر. رابط البث ينضاف هنا.' }), x.liveUrl ? el('a', { class: 'btn sm', href: x.liveUrl, target: '_blank', rel: 'noopener' }, svg(I.live), 'شوف الجواب') : null) : null,
      x.reply ? el('div', { class: 'reply' }, el('div', { class: 'rh' }, bulbSvg(), 'رد الأستاذ عصام', el('time', { datetime: x.repliedAt, text: ago(x.repliedAt) })), el('p', { text: x.reply })) : null,
      x.reply && x.live && x.liveUrl ? el('div', { class: 'live-note' }, el('span', { text: 'وجاوبه هم بالبث المباشر.' }), el('a', { class: 'btn sm', href: x.liveUrl, target: '_blank', rel: 'noopener' }, svg(I.live), 'شوف الجواب')) : null);
    card.style.setProperty('--n', Math.min(i, 8));
    return card;
  }

  /* ---------- lightbox ---------- */
  function lightbox(imgs, k) {
    const back = document.activeElement;
    const img = el('img', { alt: '' });
    const set = () => { img.src = '/img/' + imgs[k].id; img.alt = `الصورة ${k + 1} من ${imgs.length}`; };
    const close = () => { lb.remove(); removeEventListener('keydown', key); back?.focus(); };
    const go = d => { k = (k + d + imgs.length) % imgs.length; set(); };
    const key = e => { if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') go(1); else if (e.key === 'ArrowRight') go(-1); };
    const lb = el('div', { class: 'lb', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'الصورة', onclick: e => { if (e.target === lb) close(); } }, img,
      el('button', { class: 'x', type: 'button', 'aria-label': 'سد', onclick: close }, svg(I.x)),
      imgs.length > 1 ? el('div', { class: 'nav' }, el('button', { type: 'button', 'aria-label': 'الصورة السابقة', onclick: () => go(-1) }, svg(I.right)), el('button', { type: 'button', 'aria-label': 'الصورة التالية', onclick: () => go(1) }, svg(I.left))) : null);
    set(); document.body.append(lb); addEventListener('keydown', key); lb.querySelector('.x').focus();
  }

  /* ---------- polling for replies ---------- */
  let pollT;
  function startPoll() { clearInterval(pollT); pollT = setInterval(poll, 30000); }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && me?.token && course) poll(); });
  async function poll() {
    if (document.hidden || !me?.token) return;
    try {
      const j = await api('/me'); const before = new Map(questions.map(x => [x.id, x]));
      const changed = j.questions.some(x => { const o = before.get(x.id); return !o || o.reply !== x.reply || !!o.live !== !!x.live || o.liveUrl !== x.liveUrl || o.queued !== x.queued || o.unread !== x.unread; }) || j.questions.length !== questions.length;
      const gotNew = j.questions.some(x => x.unread && !before.get(x.id)?.unread);
      course = j.course; questions = j.questions;
      if (course.open === $('#askForm').hidden) { $('#closedNote').hidden = course.open; $('#askForm').hidden = !course.open; }
      if (changed) renderBox();
      if (gotNew) { toast('وصلك رد من الأستاذ عصام!'); const b = $('#hdrBulb'); b.classList.remove('flash'); void b.offsetWidth; b.classList.add('flash'); if (tab === 'box') markSeen(); }
    } catch (e) { if (e.status === 401) { save(null); location.reload(); } }
  }
  $('#hdrBulb').addEventListener('click', () => { if (!$('#vApp').hidden) setTab('box'); });

  boot();
})();
