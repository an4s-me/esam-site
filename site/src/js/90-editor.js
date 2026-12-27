/* =====================================================================
   EDITOR: shown only to people who can edit this artifact.
   Content lives inside the page; saving republishes the page itself.
   ===================================================================== */
const COLS = {
  stars: { name: 'الأوائل', one: 'طالب', bulk: 1, hint: 'كل طالب: الاسم والمعدل ودرجة الفيزياء والمدرسة. إذا كتبت «الترتيب» (مثلاً: الأولى على العراق) يطلع بقسم «على العراق». الصورة تنقص دائرة، والبطاقة الأصلية تنفتح من يضغط الزائر على الطالب. «رفع عدة صور» يضيف صور تكريم بدون أسماء.', fields: [
    ['name', 'text', 'اسم الطالب', { ph: 'الاسم الثلاثي أو الرباعي' }], ['rank', 'text', 'الترتيب على العراق، اختياري', { ph: 'مثلاً: الأولى على العراق' }],
    ['avg', 'text', 'المعدل', { ph: '101.43', max: 8 }], ['phy', 'text', 'درجة الفيزياء', { ph: '100', max: 6 }], ['school', 'text', 'المدرسة', { ph: 'ثانوية البتول للمتميزات' }], ['year', 'year', 'السنة'],
    ['img', 'image', 'صورة الطالب', { max: 700 }], ['card', 'image', 'البطاقة الأصلية، اختياري', { max: 1400 }], ['quote', 'textarea', 'كلمة الطالب، اختياري'], ['note', 'text', 'ملاحظة قصيرة، اختياري', { ph: 'من طلاب الدورة الإلكترونية' }],
    ['caption', 'text', 'وصف الصورة (لصور التكريم بدون اسم)', { ph: 'مثلاً: ويا الأوائل بحفل التكريم' }], ['badge', 'text', 'شارة على الصورة', { ph: '100', max: 6 }], ['pos', 'focus', 'موضع القص'], ['list', 'bool', 'بقائمة الدرجات بس، ما يطلع بصفحة الأوائل'], ['featured', 'bool', 'يطلع بالرئيسية'], ['hidden', 'bool', 'مخفي عن الزوار']],
    title: it => it.name || it.caption || 'صورة بدون وصف', meta: it => [it.year, it.rank || (it.avg ? 'معدل ' + it.avg : ''), it.badge].filter(Boolean).join('، ') },
  results: { name: 'النتائج', one: 'قائمة', bulk: 1, hint: 'صور قوائم الدرجات. تنرفع بدقة عالية حتى تنقرا الأسماء بالتكبير.', fields: [
    ['img', 'image', 'صورة القائمة', { req: 1, max: 2600, q: .9 }], ['title', 'text', 'العنوان', { ph: 'نتائج السادس العلمي، الدور الأول' }], ['year', 'year', 'السنة'],
    ['round', 'select', 'الدور', { opts: ['', 'الدور الأول', 'الدور الثاني', 'الدور الثالث', 'نصف السنة', 'امتحان شهري', 'أخرى'] }],
    ['pages', 'pdf', 'كل صفحات القائمة، اختياري', { wm: 0, all: 1 }], ['n100', 'number', 'عدد اللي جابوا 100'], ['total', 'number', 'عدد الطلاب بالقائمة'], ['note', 'text', 'ملاحظة قصيرة', { ph: 'أعلى معدل 99.5' }],
    ['featured', 'bool', 'تطلع بالرئيسية'], ['hidden', 'bool', 'مخفية عن الزوار']],
    title: it => it.title || 'قائمة درجات', meta: it => [it.year, it.round].filter(Boolean).join('، ') },
  videos: { name: 'الدروس', one: 'درس', hint: 'الصق رابط الفيديو من يوتيوب. الدروس تتجمع حسب «القسم».', fields: [
    ['url', 'yt', 'رابط الفيديو', { req: 1, ph: 'https://youtu.be/…' }], ['title', 'text', 'العنوان', { req: 1 }], ['group', 'group', 'القسم', { ph: 'السادس العلمي، الفصل الأول' }],
    ['dur', 'text', 'المدة', { ph: '1:20:00', max: 8 }], ['track', 'select', 'محاضرة على خط الفصل؟', { opts: ['', 'ar', 'en'], labels: { '': 'لا، درس عادي', ar: 'المنهج العربي', en: 'المتميزين' } }], ['no', 'text', 'رقم المحاضرة', { ph: '1', max: 4 }], ['list', 'text', 'رمز قائمة التشغيل، اختياري', { ph: 'PL…' }],
    ['thumb', 'image', 'صورة مصغّرة، اختياري', { max: 1280 }], ['featured', 'bool', 'الدرس المميز'], ['hidden', 'bool', 'مخفي عن الزوار']],
    title: it => it.title || 'درس', meta: it => it.group || '' },
  playlists: { name: 'قوائم القناة', one: 'قائمة', hint: 'قوائم التشغيل على يوتيوب. عدد الدروس يطلع نقاط بالمدار حول الرقم.', fields: [
    ['title', 'text', 'اسم القائمة', { req: 1 }], ['grade', 'text', 'الصف', { ph: 'السادس العلمي' }], ['url', 'url', 'رابط القائمة', { req: 1, ph: 'https://www.youtube.com/playlist?list=…' }], ['count', 'number', 'عدد الدروس'], ['hidden', 'bool', 'مخفية عن الزوار']],
    title: it => it.title || 'قائمة', meta: it => [it.grade, it.count].filter(Boolean).join('، ') },
  booklets: { name: 'الملازم', one: 'ملزمة', hint: 'إذا ما رفعت غلاف، يطلع غلاف بهوية الأستاذ تلقائيًا. «اطلبها» يودّي على الرابط اللي تكتبه، وإذا تركته فارغ يفتح واتساب الأستاذ برسالة طلب جاهزة. المجلات بنفس «رمز الزوج» تطلع ببطاقة وحدة بزر عربي وEnglish. للمعاينة: ارفع ملف PDF وتتحول صفحاته لصور تنقرا داخل الموقع بدون تنزيل الملف.', fields: [
    ['title', 'text', 'اسم الملزمة', { req: 1 }], ['sub', 'text', 'التفاصيل', { ph: 'الفصول 1 إلى 3' }], ['pages', 'number', 'عدد الصفحات'], ['price', 'text', 'السعر', { ph: '12,000 دينار' }],
    ['cover', 'image', 'الغلاف', { max: 1400 }], ['url', 'url', 'رابط منشور الملزمة بالتلگرام', { ph: 'https://t.me/Esam_6/123' }], ['preview', 'pdf', 'صفحات المعاينة'], ['series', 'select', 'النوع', { opts: ['', 'mag'], labels: { '': 'ملزمة السادس', mag: 'مجلة' } }], ['grade', 'text', 'الصف (للمجلات)', { ph: 'الأول المتوسط' }], ['ed', 'select', 'النسخة', { opts: ['ar', 'en'], labels: { ar: 'عربي', en: 'English' } }], ['pair', 'text', 'رمز الزوج (نفس الرمز للعربي والإنكليزي)', { ph: 'm1' }], ['hidden', 'bool', 'مخفية عن الزوار']],
    title: it => it.title || 'ملزمة', meta: it => it.sub || '' },
  news: { name: 'الإعلانات', one: 'إعلان', hint: 'الإعلانات تطلع بالرئيسية. «يختفي بعد» يشيله تلقائيًا من التاريخ اللي تختاره.', fields: [
    ['title', 'text', 'الإعلان', { req: 1 }], ['body', 'textarea', 'التفاصيل'], ['date', 'date', 'التاريخ'], ['until', 'date', 'يختفي بعد'], ['url', 'url', 'رابط، اختياري'], ['pinned', 'bool', 'مثبّت فوق'], ['hidden', 'bool', 'مخفي عن الزوار']],
    title: it => it.title || 'إعلان', meta: it => fmtDate(it.date) },
  links: { name: 'الحسابات', one: 'حساب', hint: 'الحسابات تطلع بصفحة التواصل والقائمة والفوتر.', fields: [
    ['kind', 'select', 'النوع', { opts: Object.keys(LINK_KINDS), labels: LINK_KINDS }], ['label', 'text', 'الاسم', { req: 1 }], ['url', 'url', 'الرابط', { req: 1 }], ['hidden', 'bool', 'مخفي عن الزوار']],
    title: it => it.label || 'حساب', meta: it => handleOf(it) || 'بدون رابط' },
  honor: { name: 'لوحة التميز', one: 'شهر', hint: 'لوحة لكل شهر. اكتب الأسماء كل اسم بسطر، وترتّب حسب الحروف تلقائيًا. الطالب اللي اسمه موجود بلوحة الشهر اللي قبله ياخذ نجمة. ارفع صور اللوحة حتى تطلع «اللوحة الأصلية».', fields: [
    ['month', 'select', 'الشهر', { opts: MONTHS }], ['year', 'year', 'السنة'], ['names', 'lines', 'الأسماء، كل اسم بسطر', { req: 1 }],
    ['pages', 'pdf', 'صور اللوحة، اختياري', { wm: 0, all: 1, txt: 'ارفع صور اللوحة (الغلاف وصفحات الأسماء) أو ملف PDF.' }], ['hidden', 'bool', 'مخفية عن الزوار']],
    title: it => 'لوحة ' + mName(it), meta: it => `${(it.names || []).length} اسم` },
  faq: { name: 'الأسئلة', one: 'سؤال', fields: [['q', 'text', 'السؤال', { req: 1 }], ['a', 'textarea', 'الجواب', { req: 1 }], ['hidden', 'bool', 'مخفي عن الزوار']],
    title: it => it.q || 'سؤال', meta: () => '' }
};
const TABS = [['stars', 'الأوائل'], ['results', 'النتائج'], ['honor', 'لوحة التميز'], ['videos', 'الدروس'], ['playlists', 'قوائم القناة'], ['booklets', 'الملازم'], ['news', 'الإعلانات'], ['links', 'الحسابات'], ['faq', 'الأسئلة'], ['info', 'معلومات الأستاذ'], ['tools', 'أدوات']];
const INFO = [
  ['name', 'text', 'الاسم بالموقع', { req: 1 }], ['full', 'text', 'الاسم الكامل'], ['nick', 'text', 'اللقب', { ph: 'ظاهرة الفيزياء' }], ['slogan', 'text', 'الشعار'], ['sub', 'text', 'سطر التعريف'], ['bio', 'textarea', 'النبذة'],
  ['grades', 'lines', 'المراحل اللي يدرّسها، كل وحدة بسطر'], ['ytGrades', 'lines', 'صفوف يشرحها على يوتيوب، كل وحدة بسطر'], ['areasNote', 'text', 'عنوان الدوام'], ['areas', 'lines', 'أماكن الدوام، كل مكان بسطر'],
  ['hero', 'image', 'صورة الواجهة بالرئيسية، PNG مفرّغ والراس فوق بالنص', { max: 1600, alpha: 1 }],
  ['pill1', 'image', 'صورة الكبسولة الكحلية بصفحة الأستاذ', { max: 1000, alpha: 1 }], ['pill2', 'image', 'صورة الكبسولة الصفراء', { max: 1000, alpha: 1 }],
  ['pill3', 'image', 'صورة الكبسولة البيضاء', { max: 1000, alpha: 1 }], ['pill4', 'image', 'صورة الكبسولة السوداء', { max: 1000, alpha: 1 }],
  ['lean', 'image', 'صورة صفحة التواصل، PNG مفرّغ', { max: 1100, alpha: 1 }], ['avatar', 'image', 'صورة قناة اليوتيوب', { max: 500 }],
  ['whatsapp', 'tel', 'رقم الواتساب للتسجيل', { ph: '07xx xxx xxxx' }],
  ['examLabel', 'text', 'اسم الامتحان للعد التنازلي'], ['examDate', 'date', 'تاريخ الامتحان، يطلع عد تنازلي بالرئيسية'], ['examApprox', 'bool', 'التاريخ تقريبي، والوزارة بعدها ما معلنته'],
  ['stats', 'stats', 'الأرقام، كل رقم بسطر: الرقم | الوصف'], ['statsNote', 'text', 'مصدر الأرقام'], ['bookletsNote', 'text', 'سطر صفحة الملازم'],
  ['desc', 'textarea', 'وصف الموقع لمحركات البحث'], ['credit', 'url', 'رابط موقع SPACE EYE']
];

function edToggle(open) {
  const dr = $('#drawer'), fab = $('#fab'); if (!dr) return;
  const o = open ?? !dr.classList.contains('open');
  dr.classList.toggle('open', o); fab.setAttribute('aria-expanded', String(o));
  fab.style.visibility = o ? 'hidden' : '';
  if (o) { drawDrawer(); const t = $('.dr-tabs [aria-selected="true"]'); if (t) t.focus(); } else fab.focus();
}
function edBar() {
  const n = ED.ops, st = $('#dr-st'), fn = $('#fab-n');
  if (st) st.innerHTML = n ? `عندك <b>${n}</b> ${n === 1 ? 'تعديل' : 'تعديلات'} ما منشورة. الزوار يشوفونها بعد «نشر التعديلات».` : 'كل التعديلات منشورة.';
  if (fn) { fn.hidden = !n; fn.textContent = n; }
  $$('[data-act="ed-publish"],[data-act="ed-discard"]').forEach(b => { b.disabled = !n; });
  const u = $('[data-act="ed-undo"]'); if (u) u.disabled = !ED.hist.length;
}
function saveDraft() { store.set(DKEY, { base: PUBSIG, data: ED.draft, trash: ED.trash, ops: ED.ops, t: Date.now() }); }
function change(fn) {
  ED.hist.push(JSON.stringify({ d: ED.draft, t: ED.trash, o: ED.ops })); if (ED.hist.length > 40) ED.hist.shift();
  fn(ED.draft); ED.ops++; saveDraft(); renderMain(true); drawDrawer(); edBar();
}
function refsOf(d) {
  const s = new Set(), add = im => { if (im && im.id) s.add(im.id); };
  (d.stars || []).forEach(i => { add(i.img); add(i.card); }); (d.results || []).forEach(i => { add(i.img); (i.pages || []).forEach(add); });
  (d.videos || []).forEach(i => add(i.thumb)); (d.booklets || []).forEach(i => { add(i.cover); (i.preview || []).forEach(add); });
  ['portrait', 'hero', 'pill1', 'pill2', 'pill3', 'pill4', 'lean', 'avatar'].forEach(k => add(d.site && d.site[k]));
  return s;
}
async function delAssets(ids) {
  if (!ED.assets || !ids.length) return;
  for (const id of ids) { try { await ED.assets.delete(id); } catch (e) { /* already gone or not allowed */ } }
}
function drawDrawer() {
  const dr = $('#drawer'); if (!dr || !dr.classList.contains('open')) return;
  $$('.dr-tabs button', dr).forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === ED.tab)));
  const body = $('#dr-body');
  const keep = body.scrollTop;
  if (COLS[ED.tab]) body.innerHTML = colPanel(ED.tab);
  else if (ED.tab === 'info') body.innerHTML = infoPanel();
  else body.innerHTML = toolsPanel();
  body.scrollTop = keep;
}
function rowHTML(col, it, i, n) {
  const c = COLS[col], th = it.img || it.thumb || it.cover || (it.pages || [])[0];
  const canFeat = c.fields.some(f => f[0] === 'featured');
  return `<div class="row${it.hidden ? ' off' : ''}"><span class="th">${th && imgSrc(th) ? `<img src="${esc(imgSrc(th))}" alt="">` : ic(col === 'links' ? (KIND_ICON[it.kind] || 'link') : col === 'videos' ? 'lessons' : col === 'booklets' ? 'book' : col === 'news' ? 'cal' : col === 'faq' ? 'chat' : 'stars')}</span>
<div><b>${esc(c.title(it))}</b><span>${esc(c.meta(it) || '')}${it.hidden ? ' · مخفي' : ''}</span></div>
<div class="ra"><button type="button" data-act="ed-move" data-col="${col}" data-i="${i}" data-d="-1" aria-label="حرّك فوق"${i === 0 ? ' disabled' : ''}>${ic('up')}</button><button type="button" data-act="ed-move" data-col="${col}" data-i="${i}" data-d="1" aria-label="حرّك جوه"${i === n - 1 ? ' disabled' : ''}>${ic('down')}</button>${canFeat ? `<button type="button" class="${it.featured ? 'on' : ''}" data-act="ed-flag" data-k="featured" data-col="${col}" data-i="${i}" aria-pressed="${!!it.featured}" aria-label="مميز">${ic('star')}</button>` : ''}<button type="button" class="${it.hidden ? 'on' : ''}" data-act="ed-flag" data-k="hidden" data-col="${col}" data-i="${i}" aria-pressed="${!!it.hidden}" aria-label="${it.hidden ? 'أظهر للزوار' : 'اخفي عن الزوار'}">${ic(it.hidden ? 'eyeoff' : 'eye')}</button><button type="button" data-act="ed-edit" data-col="${col}" data-i="${i}" aria-label="عدّل">${ic('edit')}</button><button type="button" data-act="ed-del" data-col="${col}" data-i="${i}" aria-label="احذف">${ic('trash')}</button></div></div>`;
}
function colPanel(col) {
  const c = COLS[col], items = ED.draft[col] || [];
  return `${c.hint ? `<p class="dr-hint">${esc(c.hint)}</p>` : ''}<div class="dr-tools"><button class="btn y" type="button" data-act="ed-new" data-col="${col}">${ic('plus')}إضافة ${c.one}</button>${c.bulk ? `<label class="btn g filebtn">${ic('upload')}رفع عدة صور<input type="file" accept="image/*" multiple data-bulk="${col}"></label>` : ''}</div>
<div id="bulk-prog"></div>${ED.form && ED.form.col === col ? formHTML() : ''}
<div class="rows">${items.length ? items.map((it, i) => rowHTML(col, it, i, items.length)).join('') : `<p class="dr-hint">ماكو ${c.name} بعد. ابدأ من «إضافة ${c.one}».</p>`}</div>`;
}
function fieldHTML(f, val, scope) {
  const [k, t, label, o = {}] = f, id = `ef-${scope}-${k}`, req = o.req ? ' required' : '';
  const v = val ?? '';
  if (t === 'bool') return `<label class="sw" for="${id}"><span>${esc(label)}</span><input type="checkbox" id="${id}" data-k="${k}"${v ? ' checked' : ''}><span class="tr"></span></label>`;
  if (t === 'image') {
    const src = v && imgSrc(v);
    return `<div class="fld"><span>${esc(label)}${o.req ? ' *' : ''}</span><div class="imgf"><span class="pv">${src ? `<img src="${esc(src)}" alt="">` : ic('upload')}</span><div class="bt"><label class="btn g sm filebtn">${src ? 'بدّل الصورة' : 'اختار صورة'}<input type="file" accept="image/*" data-img="${k}" data-scope="${scope}"></label>${src && !o.req ? `<button class="btn g sm" type="button" data-act="ed-imgrm" data-k="${k}" data-scope="${scope}">شيلها</button>` : ''}</div></div><div class="prog" hidden id="prog-${scope}-${k}"><i></i></div></div>`;
  }
  if (t === 'pdf') {
    const n = (v || []).length;
    return `<div class="fld"><span>${esc(label)}</span><div class="pdff"><p class="dr-hint" style="margin:0">${n ? `${n} صفحة جاهزة للمعاينة.` : (o.txt || 'ارفع ملف الملزمة PDF، أو صور الصفحات.')} ${o.wm === 0 ? 'الملف نفسه ما ينرفع، بس صور صفحاته.' : 'الملف نفسه ما ينرفع، بس صور الصفحات بعلامة مائية.'}</p>
<label class="fld" style="margin:0"><span>شكد صفحة تطلع للمعاينة؟</span><select class="inp" data-pdflim><option value="10">أول 10 صفحات</option><option value="20"${o.all ? '' : ' selected'}>أول 20 صفحة</option><option value="40">أول 40 صفحة</option><option value="0"${o.all ? ' selected' : ''}>كل الصفحات</option></select></label>
<div class="bt"><label class="btn g sm filebtn">${ic('upload')}${n ? 'بدّل الصفحات' : 'اختار PDF أو صور'}<input type="file" accept="application/pdf,image/*" multiple data-pdf="${k}" data-scope="${scope}"></label>${n ? `<button class="btn g sm" type="button" data-act="ed-pdfrm" data-k="${k}">شيل الصفحات</button>` : ''}</div></div><div class="prog" hidden id="prog-${scope}-${k}"><i></i></div><p class="dr-hint" id="pdfmsg-${scope}-${k}" style="margin:6px 0 0"></p></div>`;
  }
  if (t === 'focus') return `<div class="fld"><span>${esc(label)}</span><div class="focus9" role="group" aria-label="${esc(label)}">${Object.keys(POS).map(p => `<button type="button" data-act="ed-focus" data-k="${k}" data-p="${p}" data-scope="${scope}" aria-pressed="${(v || (k === 'portraitPos' ? 't' : 'c')) === p}" aria-label="${p}"></button>`).join('')}</div></div>`;
  if (t === 'select') return `<label class="fld" for="${id}"><span>${esc(label)}</span><select class="inp" id="${id}" data-k="${k}">${o.opts.map(x => `<option value="${esc(x)}"${x === v ? ' selected' : ''}>${esc((o.labels && o.labels[x]) || x || 'بدون')}</option>`).join('')}</select></label>`;
  if (t === 'textarea' || t === 'lines' || t === 'stats') {
    const txt = t === 'lines' ? (v || []).join('\n') : t === 'stats' ? (v || []).map(s => `${s.value} | ${s.label}`).join('\n') : v;
    return `<label class="fld" for="${id}"><span>${esc(label)}${o.req ? ' *' : ''}</span><textarea class="inp" id="${id}" data-k="${k}" data-t="${t}"${req}>${esc(txt)}</textarea></label>`;
  }
  if (t === 'group') { const gs = Array.from(new Set((ED.draft.videos || []).map(x => x.group).filter(Boolean))); return `<label class="fld" for="${id}"><span>${esc(label)}</span><input class="inp" id="${id}" data-k="${k}" list="dl-groups" value="${esc(v)}" placeholder="${esc(o.ph || '')}"><datalist id="dl-groups">${gs.map(g => `<option value="${esc(g)}">`).join('')}</datalist></label>`; }
  const type = t === 'number' || t === 'year' ? 'number' : t === 'date' ? 'date' : t === 'url' ? 'url' : t === 'tel' ? 'tel' : 'text';
  return `<label class="fld" for="${id}"><span>${esc(label)}${o.req ? ' *' : ''}</span><input class="inp" id="${id}" type="${type}" data-k="${k}" data-t="${t}" value="${esc(v)}"${o.ph ? ` placeholder="${esc(o.ph)}"` : ''}${o.max && type === 'text' ? ` maxlength="${o.max}"` : ''}${t === 'year' ? ' min="2000" max="2100"' : ''}${type === 'url' || type === 'tel' ? ' dir="ltr"' : ''}${req}></label>`;
}
function formHTML() {
  const F = ED.form, c = COLS[F.col];
  return `<form class="ef" id="ef" novalidate><h3>${F.i == null ? `${c.one} جديدة` : `تعديل: ${esc(c.title(F.item))}`}</h3>${c.fields.map(f => fieldHTML(f, F.item[f[0]], 'f')).join('')}${F.err ? `<p class="err" role="alert">${esc(F.err)}</p>` : ''}<div class="acts"><button class="btn y sm" type="submit">${ic('check')}${F.i == null ? 'أضف' : 'احفظ'}</button><button class="btn g sm" type="button" data-act="ed-cancel">إلغاء</button></div></form>`;
}
function infoPanel() {
  const s = ED.info || (ED.info = Object.assign(clone(ED.draft.site), { stats: clone(ED.draft.stats || []) }));
  return `<p class="dr-hint">هاي المعلومات تطلع بالرئيسية وصفحة الأستاذ والتواصل.</p><form class="ef" id="ef-info" novalidate style="border-color:var(--hair2);background:none">${INFO.map(f => fieldHTML(f, s[f[0]], 'i')).join('')}${ED.infoErr ? `<p class="err" role="alert">${esc(ED.infoErr)}</p>` : ''}<div class="acts"><button class="btn y sm" type="submit">${ic('check')}احفظ المعلومات</button><button class="btn g sm" type="button" data-act="ed-info-reset">رجّع مثل ما كانت</button></div></form>`;
}
function toolsPanel() {
  const st = ED.stale;
  return `${st ? `<div class="banner">${ic('undo')}<span>عندك مسودة قديمة من ${new Date(st.t).toLocaleString('ar-IQ')}، والموقع تغيّر بعدها.</span><button class="btn y sm" type="button" data-act="ed-stale-use">رجّعها</button><button class="btn g sm" type="button" data-act="ed-stale-drop">احذفها</button></div>` : ''}
<div class="ef" style="border-color:var(--hair2);background:none"><label class="sw" for="tg-samples"><span>نماذج تصميم بالأقسام الفارغة، تشوفها إنت بس</span><input type="checkbox" id="tg-samples" data-tool="samples"${ED.samples ? ' checked' : ''}><span class="tr"></span></label>
<label class="sw" for="tg-visitor"><span>شوف الموقع مثل الزائر</span><input type="checkbox" id="tg-visitor" data-tool="visitor"${ED.visitor ? ' checked' : ''}><span class="tr"></span></label></div>
<p class="dr-hint">«نشر التعديلات» يبدّل الموقع لكل الزوار. قبل النشر، كل شي تسويه يبقى مسودة بجهازك بس.</p>
${ED.assets ? `<div class="ef" style="border-color:var(--hair2);background:none"><h3>الصور المرفوعة</h3><p class="dr-hint" style="margin:0">ينظّف الصور اللي انحذفت من الموقع وبقت مخزونة.</p><div class="acts"><button class="btn g sm" type="button" data-act="ed-clean">${ic('trash')}نظّف الصور غير المستعملة</button></div></div>` : ''}`;
}
function readForm(form, fields, item) {
  fields.forEach(([k, t]) => {
    const el = $(`[data-k="${k}"]`, form); if (!el || t === 'image' || t === 'focus' || t === 'pdf') return;
    if (t === 'bool') item[k] = el.checked || undefined;
    else if (t === 'number' || t === 'year') item[k] = el.value === '' ? '' : +el.value;
    else if (t === 'lines') item[k] = el.value.split('\n').map(x => x.trim()).filter(Boolean);
    else if (t === 'stats') item[k] = el.value.split('\n').map(x => x.split('|')).filter(p => p[0] && p[0].trim()).map((p, i) => ({ id: 'st' + i, value: p[0].trim(), label: (p[1] || '').trim() }));
    else item[k] = el.value.trim();
    if (item[k] === undefined || item[k] === '') delete item[k];
  });
  return item;
}
function validate(fields, item) {
  for (const [k, t, label, o = {}] of fields) {
    const v = item[k];
    if (o.req && (v == null || v === '' || (Array.isArray(v) && !v.length) || (t === 'image' && !imgSrc(v)))) return `«${label}» مطلوب.`;
    if (t === 'url' && v && !safeUrl(v)) return `«${label}» لازم يبدي بـ https://`;
    if (t === 'yt' && v && !ytId(v) && !safeUrl(v)) return 'الرابط مو رابط يوتيوب صحيح.';
  }
  if (fields === COLS.stars.fields && !item.name && !imgSrc(item.img)) return 'اكتب اسم الطالب أو ارفع صورة.';
  return '';
}
async function processImage(file, max = 1800, q = .86) {
  const bmp = await createImageBitmap(file);
  const sc = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * sc), h = Math.round(bmp.height * sc);
  const cv = D.createElement('canvas'); cv.width = w; cv.height = h;
  cv.getContext('2d').drawImage(bmp, 0, 0, w, h);
  let blob = await new Promise(r => cv.toBlob(r, 'image/webp', q));
  if (!blob || blob.type !== 'image/webp') blob = /png|webp/.test(file.type) ? await new Promise(r => cv.toBlob(r, 'image/png')) : await new Promise(r => cv.toBlob(r, 'image/jpeg', q));
  const t = D.createElement('canvas'), tw = 20, th = Math.max(1, Math.round(20 * h / w));
  t.width = tw; t.height = th; t.getContext('2d').drawImage(bmp, 0, 0, tw, th);
  const ph = t.toDataURL('image/jpeg', .5);
  if (bmp.close) bmp.close();
  return { blob, w, h, ph };
}
async function uploadImage(file, max, q, onProg) {
  if (!ED.assets) throw new Error('رفع الصور مو مفعّل بهذا الموقع');
  if (!/^image\//.test(file.type)) throw new Error(`«${file.name}» مو صورة`);
  if (onProg) onProg(.15);
  let p;
  try { p = await processImage(file, max, q); } catch (e) { throw new Error(`ما كدرت أقرا «${file.name}». حوّلها JPG أو PNG وارفعها مرة ثانية.`); }
  if (onProg) onProg(.45);
  const r = await ED.assets.upload(p.blob);
  if (onProg) onProg(1);
  return { id: r.id, src: r.url || ('/_blob/' + r.id), w: p.w, h: p.h, ph: p.ph };
}
async function bulkUpload(col, files) {
  files = Array.from(files || []).filter(f => /^image\//.test(f.type));
  if (!files.length) { toast('اختار صور بس', true); return; }
  if (!$('#drawer').classList.contains('open')) { ED.tab = col; edToggle(true); }
  else if (ED.tab !== col) { ED.tab = col; drawDrawer(); }
  const box = $('#bulk-prog'), f = COLS[col].fields.find(x => x[0] === 'img')[3];
  const made = [], errs = [];
  for (let i = 0; i < files.length; i++) {
    if (box) box.innerHTML = `<p class="dr-hint">جاري رفع ${i + 1} من ${files.length}…</p><div class="prog"><i style="width:${Math.round(i / files.length * 100)}%"></i></div>`;
    try {
      const img = await uploadImage(files[i], f.max, f.q);
      made.push(col === 'stars' ? { id: uid(), img, year: new Date().getFullYear() } : { id: uid(), img, year: new Date().getFullYear(), title: '' });
    } catch (e) { errs.push(e.message); }
  }
  if (box) box.innerHTML = '';
  if (made.length) change(d => { d[col] = made.concat(d[col] || []); });
  toast(errs.length ? `${errs[0]}${errs.length > 1 ? ` (+${errs.length - 1})` : ''}` : `انضافت ${made.length} ${made.length === 1 ? 'صورة' : 'صور'}. عدّل الوصف والسنة من القائمة.`, !!errs.length);
}
const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
const loadScript = src => new Promise((ok, no) => { const s = D.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('ما كدرت أحمّل قارئ PDF. تأكد من الإنترنت وجرّب مرة ثانية.')); D.head.appendChild(s); });
async function pdfLib() {
  if (W.pdfjsLib) return W.pdfjsLib;
  await loadScript(PDFJS + 'pdf.worker.min.js');
  await loadScript(PDFJS + 'pdf.min.js');
  return W.pdfjsLib;
}
function watermark(cv, title) {
  const g = cv.getContext('2d'), w = cv.width, h = cv.height, fs = Math.round(w / 26);
  g.save(); g.globalAlpha = .1; g.fillStyle = '#052046'; g.font = `600 ${fs}px "Readex Pro", sans-serif`; g.textAlign = 'center';
  g.translate(w / 2, h / 2); g.rotate(-Math.PI / 7);
  const txt = `معاينة، ${data().site.name || ''}`;
  const step = g.measureText(txt).width + fs * 5;
  for (let r = 0, y = -h; y < h; y += fs * 6, r++) for (let x = -w * 1.2; x < w * 1.2; x += step) g.fillText(txt, x + (r % 2 ? step / 2 : 0), y);
  g.restore();
  g.save(); g.globalAlpha = .55; g.fillStyle = '#052046'; g.font = `500 ${Math.round(fs * .62)}px "Readex Pro", sans-serif`; g.textAlign = 'center'; g.fillText(`${title || ''}، معاينة فقط`, w / 2, h - fs * .7); g.restore();
}
async function pickPages(input) {
  const files = Array.from(input.files || []); if (!files.length) return;
  const k = input.dataset.pdf, item = ED.form.item, fopt = (COLS[ED.form.col].fields.find(x => x[0] === k) || [])[3] || {};
  ED.form.item = readForm($('#ef'), COLS[ED.form.col].fields, item);
  const lim = +($('[data-pdflim]') ? $('[data-pdflim]').value : 20);
  const prog = $(`#prog-f-${k}`), bar = prog && $('i', prog), msg = $(`#pdfmsg-f-${k}`);
  const say = t => { if (msg) msg.textContent = t; };
  if (prog) prog.hidden = false;
  const made = [];
  try {
    if (!ED.assets) throw new Error('رفع الصور مو مفعّل بهذا الموقع');
    const pdf = files.find(f => f.type === 'application/pdf' || /\.pdf$/i.test(f.name));
    if (pdf) {
      say('جاري فتح الملف…');
      const lib = await pdfLib();
      const doc = await lib.getDocument({ data: new Uint8Array(await pdf.arrayBuffer()) }).promise;
      const n = lim ? Math.min(lim, doc.numPages) : doc.numPages;
      if (ED.form.col === 'booklets' && !+ED.form.item.pages) ED.form.item.pages = doc.numPages;
      for (let i = 1; i <= n; i++) {
        say(`جاري تجهيز صفحة ${i} من ${n}…`);
        const pg = await doc.getPage(i), vp0 = pg.getViewport({ scale: 1 }), sc = 1100 / vp0.width, vp = pg.getViewport({ scale: sc });
        const cv = D.createElement('canvas'); cv.width = Math.round(vp.width); cv.height = Math.round(vp.height);
        const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
        await pg.render({ canvasContext: g, viewport: vp }).promise;
        if (fopt.wm !== 0) watermark(cv, ED.form.item.title);
        let blob = await new Promise(r => cv.toBlob(r, 'image/webp', .74));
        if (!blob || blob.type !== 'image/webp') blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', .8));
        const r = await ED.assets.upload(blob);
        made.push({ id: r.id, src: r.url || ('/_blob/' + r.id), w: cv.width, h: cv.height });
        if (bar) bar.style.width = Math.round(i / n * 100) + '%';
        pg.cleanup();
      }
      doc.destroy();
    } else {
      const imgs = files.filter(f => /^image\//.test(f.type)).slice(0, lim || 999);
      for (let i = 0; i < imgs.length; i++) {
        say(`جاري رفع صفحة ${i + 1} من ${imgs.length}…`);
        made.push(await uploadImage(imgs[i], 1400, .8));
        if (bar) bar.style.width = Math.round((i + 1) / imgs.length * 100) + '%';
      }
    }
    if (!made.length) throw new Error('ما لكيت صفحات بالملف.');
    const old = (ED.form.item[k] || []).map(x => x.id).filter(x => x && ED.form.ups.includes(x));
    if (old.length) { delAssets(old); ED.form.ups = ED.form.ups.filter(x => !old.includes(x)); }
    ED.form.ups.push(...made.map(x => x.id)); ED.form.item[k] = made;
    if (ED.form.col === 'results' && !imgSrc(ED.form.item.img)) ED.form.item.img = made[Math.min(1, made.length - 1)];
    toast(`جهزت ${made.length} صفحة للمعاينة.`);
  } catch (e) {
    if (made.length) delAssets(made.map(x => x.id));
    toast(e.message || 'ما تجهزت الصفحات', true);
  }
  drawDrawer();
}
async function pickImage(input) {
  const file = input.files && input.files[0]; if (!file) return;
  const k = input.dataset.img, scope = input.dataset.scope;
  const target = scope === 'f' ? ED.form.item : ED.info;
  const fdef = (scope === 'f' ? COLS[ED.form.col].fields : INFO).find(x => x[0] === k)[3] || {};
  const prog = $(`#prog-${scope}-${k}`), bar = prog && $('i', prog);
  if (prog) prog.hidden = false;
  try {
    const img = await uploadImage(file, fdef.max || 1800, fdef.q, p => { if (bar) bar.style.width = Math.round(p * 100) + '%'; });
    const old = target[k];
    const mine = scope === 'f' ? ED.form.ups : (ED.infoUps || (ED.infoUps = []));
    if (old && old.id && mine.includes(old.id)) { delAssets([old.id]); mine.splice(mine.indexOf(old.id), 1); }
    mine.push(img.id); target[k] = img;
  } catch (e) { toast(e.message || 'ما انرفعت الصورة', true); }
  if (scope === 'f') { const keep = readForm($('#ef'), COLS[ED.form.col].fields, ED.form.item); ED.form.item = keep; }
  else readForm($('#ef-info'), INFO, ED.info);
  drawDrawer();
}
async function edAction(a, b, e) {
  const col = b.dataset.col, i = b.dataset.i == null ? null : +b.dataset.i;
  if (a === 'ed-open') { ED.tab = b.dataset.tab || 'stars'; edToggle(true); }
  else if (a === 'ed-close') edToggle(false);
  else if (a === 'ed-tab') { if (ED.form && ED.form.ups.length) await cancelForm(); ED.tab = b.dataset.tab; drawDrawer(); }
  else if (a === 'ed-new') {
    if (ED.form && ED.form.ups.length) await cancelForm();
    ED.tab = col; ED.form = { col, i: null, item: { id: uid(), year: (col === 'stars' || col === 'results' || col === 'honor') ? new Date().getFullYear() : undefined, month: col === 'honor' ? MONTHS[new Date().getMonth()] : undefined, kind: col === 'links' ? 'instagram' : undefined, date: col === 'news' ? new Date().toISOString().slice(0, 10) : undefined }, ups: [], err: '' };
    Object.keys(ED.form.item).forEach(k => ED.form.item[k] === undefined && delete ED.form.item[k]);
    if (!$('#drawer').classList.contains('open')) edToggle(true); else drawDrawer();
    const first = $('#ef input:not([type=file]), #ef select, #ef textarea'); if (first) first.focus();
  }
  else if (a === 'ed-edit') { if (ED.form && ED.form.ups.length) await cancelForm(); ED.form = { col, i, item: clone(ED.draft[col][i]), ups: [], err: '' }; drawDrawer(); $('#dr-body').scrollTop = 0; }
  else if (a === 'ed-cancel') { await cancelForm(); drawDrawer(); }
  else if (a === 'ed-move') { const d = +b.dataset.d; change(x => { const l = x[col], j = i + d; if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; }); }
  else if (a === 'ed-flag') { const k = b.dataset.k; change(x => { const it = x[col][i]; if (it[k]) delete it[k]; else it[k] = true; }); }
  else if (a === 'ed-del') {
    const it = ED.draft[col][i];
    if (!(await ask(`تحذف «${COLS[col].title(it)}»؟`, 'تنشال من الموقع بعد ما تنشر. تكدر ترجعها بـ«تراجع» قبل النشر.', 'احذف', 'لا', true))) return;
    change(x => { const [gone] = x[col].splice(i, 1); [gone.img, gone.thumb, gone.cover].forEach(im => { if (im && im.id) ED.trash.push(im.id); }); });
  }
  else if (a === 'ed-pdfrm') {
    const it = ED.form.item, mine = ED.form.ups, ids = (it.preview || []).map(x => x.id).filter(x => x && mine.includes(x));
    if (ids.length) { delAssets(ids); ED.form.ups = mine.filter(x => !ids.includes(x)); }
    ED.form.item = readForm($('#ef'), COLS[ED.form.col].fields, it); delete ED.form.item.preview; drawDrawer();
  }
  else if (a === 'ed-imgrm') {
    const scope = b.dataset.scope, k = b.dataset.k, target = scope === 'f' ? ED.form.item : ED.info;
    if (scope === 'f') readForm($('#ef'), COLS[ED.form.col].fields, ED.form.item); else readForm($('#ef-info'), INFO, ED.info);
    const old = target[k], mine = scope === 'f' ? ED.form.ups : (ED.infoUps || []);
    if (old && old.id && mine.includes(old.id)) { delAssets([old.id]); mine.splice(mine.indexOf(old.id), 1); }
    target[k] = null; drawDrawer();
  }
  else if (a === 'ed-focus') {
    const scope = b.dataset.scope;
    if (scope === 'f') { readForm($('#ef'), COLS[ED.form.col].fields, ED.form.item); ED.form.item[b.dataset.k] = b.dataset.p; }
    else { readForm($('#ef-info'), INFO, ED.info); ED.info[b.dataset.k] = b.dataset.p; }
    drawDrawer();
  }
  else if (a === 'ed-info-reset') { await delAssets((ED.infoUps || []).filter(id => !refsOf(ED.draft).has(id))); ED.info = null; ED.infoUps = []; ED.infoErr = ''; drawDrawer(); }
  else if (a === 'ed-undo') {
    const prev = ED.hist.pop(); if (!prev) return;
    const p = JSON.parse(prev); ED.draft = p.d; ED.trash = p.t; ED.ops = p.o; ED.form = null; ED.info = null;
    saveDraft(); renderMain(true); drawDrawer(); edBar(); toast('رجعت خطوة');
  }
  else if (a === 'ed-discard') {
    if (!(await ask('تلغي كل التعديلات غير المنشورة؟', 'الموقع يرجع مثل ما هو منشور هسه.', 'ألغِها', 'لا', true))) return;
    const pub = refsOf(PUB), extra = Array.from(refsOf(ED.draft)).filter(id => !pub.has(id));
    if (ED.form) extra.push(...ED.form.ups.filter(id => !pub.has(id)));
    await delAssets(extra);
    ED.draft = clone(PUB); ED.hist = []; ED.trash = []; ED.ops = 0; ED.form = null; ED.info = null; store.del(DKEY);
    renderMain(true); drawDrawer(); edBar(); toast('رجع الموقع مثل المنشور');
  }
  else if (a === 'ed-publish') publish();
  else if (a === 'ed-stale-use') { ED.draft = ED.stale.data; ED.trash = ED.stale.trash || []; ED.ops = Math.max(1, ED.stale.ops || 1); ED.stale = null; saveDraft(); renderMain(true); drawDrawer(); edBar(); toast('رجعت المسودة'); }
  else if (a === 'ed-stale-drop') { ED.stale = null; saveDraft(); drawDrawer(); }
  else if (a === 'ed-clean') {
    if (!ED.assets || !ED.assets.list) return;
    let list = [];
    try { const r = await ED.assets.list(); list = (r && (r.assets || r)) || []; } catch (er) { toast('ما كدرت أقرا الصور المرفوعة', true); return; }
    const used = new Set([...refsOf(PUB), ...refsOf(ED.draft), ...(ED.form ? ED.form.ups : []), ...(ED.infoUps || [])]);
    const extra = list.map(x => x.id || x.opaque_id).filter(id => id && !used.has(id));
    if (!extra.length) { toast('ماكو صور زايدة'); return; }
    if (!(await ask(`تحذف ${extra.length} صورة مو مستعملة؟`, 'هاي الصور مو موجودة بالموقع ولا بالمسودة.', 'احذفها', 'لا', true))) return;
    await delAssets(extra); toast('انحذفت الصور الزايدة');
  }
}
async function cancelForm() {
  if (ED.form && ED.form.ups.length) await delAssets(ED.form.ups.filter(id => !refsOf(ED.draft).has(id)));
  ED.form = null;
}
function onSubmit(e) {
  if (e.target.id === 'ef') {
    e.preventDefault();
    const F = ED.form, c = COLS[F.col];
    readForm(e.target, c.fields, F.item);
    if (F.col === 'videos' && F.item.url) { const id = ytId(F.item.url); if (id) F.item.url = id; }
    const err = validate(c.fields, F.item);
    if (err) { F.err = err; drawDrawer(); return; }
    const item = F.item, isNew = F.i == null, idx = F.i;
    const before = isNew ? null : ED.draft[F.col][idx];
    ED.form = null;
    change(d => {
      if (isNew) d[F.col] = [item].concat(d[F.col] || []);
      else {
        ['img', 'thumb', 'cover'].forEach(k => { const o = before[k], n = item[k]; if (o && o.id && (!n || n.id !== o.id)) ED.trash.push(o.id); });
        d[F.col][idx] = item;
      }
      if (item.featured && (F.col === 'videos')) d.videos.forEach(v => { if (v !== item) delete v.featured; });
    });
    toast(isNew ? 'انضافت. انشر حتى يشوفها الزوار.' : 'انحفظ التعديل');
  } else if (e.target.id === 'ef-info') {
    e.preventDefault();
    readForm(e.target, INFO, ED.info);
    const err = validate(INFO, ED.info);
    if (err) { ED.infoErr = err; drawDrawer(); return; }
    ED.infoErr = '';
    const s = clone(ED.info), stats = s.stats || []; delete s.stats;
    const old = ED.draft.site, keys = ['portrait', 'hero', 'pill1', 'pill2', 'pill3', 'pill4', 'lean', 'avatar'];
    if (s.hero && (!old.hero || imgSrc(old.hero) !== imgSrc(s.hero))) s.heroFace = { x: .5, y: .15 };
    ED.info = null; ED.infoUps = [];
    change(d => { keys.forEach(k => { const o = old[k]; if (o && o.id && (!s[k] || s[k].id !== o.id)) ED.trash.push(o.id); }); d.site = s; d.stats = stats; });
    toast('انحفظت المعلومات');
  }
}
function buildDoc(d) {
  const css = $('#app-css').textContent, js = $('#app-js').textContent;
  const json = JSON.stringify(d).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  return __SHELL__.replace('%%TITLE%%', () => esc([d.site.name || 'عصام الشمري', d.site.nick].filter(Boolean).join('، '))).replace('%%DESC%%', () => esc(d.site.desc || ''))
    .replace('%%CSS%%', () => css).replace('%%DATA%%', () => json).replace('%%JS%%', () => js);
}
W.__esamBuildDoc = buildDoc;
async function publish() {
  if (ED.busy || !ED.ops) return;
  if (ED.form) { toast('كمّل أو ألغِ النموذج المفتوح أول', true); return; }
  ED.busy = true; busy(true, 'جاري النشر…');
  try {
    const clean = clone(ED.draft);
    store.set(TKEY, { ids: ED.trash.slice(), sig: hash(JSON.stringify(clean)) });
    await ED.art.publish(buildDoc(clean));
    busy(true, 'انتشر. جاري تحديث الصفحة…');
    setTimeout(() => location.reload(), 5000);
  } catch (er) {
    busy(false); ED.busy = false;
    const code = er && (er.code || er.name || '');
    toast(code === 'conflict' ? 'أحد نشر نسخة ثانية بنفس الوقت. الصفحة راح تتحدث، ومسودتك تبقى محفوظة بالأدوات.' : `ما انتشر: ${er && er.message ? er.message : code || 'خطأ غير معروف'}`, true);
  }
}
function mountEditor() {
  D.body.insertAdjacentHTML('beforeend', `<button class="fab" id="fab" type="button" data-act="ed-open" data-tab="stars" aria-controls="drawer" aria-expanded="false">${ic('edit')}تعديل الموقع<span class="n" id="fab-n" hidden></span></button>
<aside class="drawer" id="drawer" aria-label="لوحة التعديل"><div class="dr-h"><h2>لوحة التعديل</h2><button class="ib" type="button" data-act="ed-close" aria-label="سكّر اللوحة">${ic('x')}</button></div>
<div class="dr-tabs" role="tablist" aria-label="أقسام اللوحة">${TABS.map(([k, v]) => `<button type="button" role="tab" data-act="ed-tab" data-tab="${k}" aria-selected="false">${v}</button>`).join('')}</div>
<div class="dr-body" id="dr-body"></div>
<div class="dr-f"><div class="st" id="dr-st" aria-live="polite"></div><div class="acts"><button class="btn y" type="button" data-act="ed-publish">${ic('upload')}نشر التعديلات</button><button class="btn g sm" type="button" data-act="ed-undo">${ic('undo')}تراجع</button><button class="btn g sm" type="button" data-act="ed-discard">ألغِ التعديلات</button></div></div></aside>`);
  D.addEventListener('change', e => {
    const t = e.target;
    if (t.matches('input[data-bulk]')) { const files = Array.from(t.files || []); t.value = ''; bulkUpload(t.dataset.bulk, files); }
    else if (t.matches('input[data-img]')) { pickImage(t).finally(() => { t.value = ''; }); }
    else if (t.matches('input[data-pdf]')) { pickPages(t).finally(() => { t.value = ''; }); }
    else if (t.matches('[data-tool]')) { ED[t.dataset.tool] = t.checked; ROOT.classList.toggle('is-ed', !ED.visitor); renderMain(true); }
  });
  D.addEventListener('submit', onSubmit);
  D.addEventListener('dragover', e => { const z = e.target.closest('[data-drop]'); if (z) { e.preventDefault(); z.classList.add('over'); } });
  D.addEventListener('dragleave', e => { const z = e.target.closest('[data-drop]'); if (z) z.classList.remove('over'); });
  D.addEventListener('drop', e => { const z = e.target.closest('[data-drop]'); if (z) { e.preventDefault(); z.classList.remove('over'); bulkUpload(z.dataset.drop, e.dataTransfer.files); } });
  W.addEventListener('beforeunload', e => { if (ED.ops && !ED.busy) { e.preventDefault(); e.returnValue = ''; } });
}
async function initEditor() {
  const cl = W.claude; if (!cl || typeof cl.use !== 'function') return;
  let user = null; try { user = await cl.use('user'); } catch (e) { /* not served */ }
  if (!user) return;
  let can = false;
  try { can = !!(await user.canEdit()); } catch (e) { /* unknown */ }
  if (!can) { try { can = !!(await user.isOwner()); } catch (e) { /* unknown */ } }
  if (!can) return;
  let art = null, assets = null;
  try { art = await cl.use('artifact'); } catch (e) { /* not declared */ }
  try { assets = await cl.use('assets'); } catch (e) { /* not declared */ }
  if (!art) return;
  ED.on = true; ED.art = art; ED.assets = assets; ED.draft = clone(PUB);
  const tr = store.get(TKEY);
  if (tr) { if (tr.sig === PUBSIG) { const live = refsOf(PUB); delAssets((tr.ids || []).filter(id => !live.has(id))); } store.del(TKEY); }
  const dr = store.get(DKEY);
  if (dr && dr.data) {
    if (hash(JSON.stringify(dr.data)) === PUBSIG) store.del(DKEY);
    else if (dr.base === PUBSIG) { ED.draft = dr.data; ED.trash = dr.trash || []; ED.ops = dr.ops || 1; }
    else ED.stale = dr;
  }
  ROOT.classList.add('is-ed');
  mountEditor(); renderMain(true); edBar();
  if (ED.stale) { ED.tab = 'tools'; toast('عندك مسودة قديمة، تلگاها بـ«أدوات».'); }
}

