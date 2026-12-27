/* ---------- shared fragments ---------- */
const listFor = col => { const l = vis(data()[col]); return __EDITOR__ && !l.length && showSamples() && (col === 'stars' || col === 'results') ? samplesFor(col) : l; };
const imgTag = (im, pos, alt = '', sizes = '320px') => {
  const src = imgSrc(im); if (!src) return '';
  return `<img src="${esc(src)}"${srcset(im, sizes)} alt="${esc(alt)}" loading="lazy" decoding="async"${im.w ? ` width="${im.w}" height="${im.h}"` : ''}${pos ? ` style="object-position:${pos}"` : ''}>`;
};
const face = (im, sizes) => `<img src="${esc(imgSrc(im))}"${srcset(im, sizes)} alt="" loading="lazy" decoding="async" width="160" height="160">`;
const phStyle = im => (im && im.ph ? ` style="background-image:url(${esc(im.ph)})"` : '');
const POS = { tl: '20% 12%', t: '50% 12%', tr: '80% 12%', l: '15% 40%', c: '50% 40%', r: '85% 40%', bl: '20% 85%', b: '50% 85%', br: '80% 85%' };
const marks = it => (it._s ? '<span class="mk-sample">نموذج</span>' : '') + (it.hidden ? '<span class="hid-mk">مخفي</span>' : '');

function capHTML(it) {
  return `<button class="cap" data-tilt type="button" data-act="view" data-col="stars" data-id="${esc(it.id)}">
<span class="fr ph"${phStyle(it.img)}>${imgTag(it.img, POS[it.pos || 'c'], it.caption || 'صورة الأستاذ ويا الأوائل')}${marks(it)}</span>${it.badge ? `<span class="bd">${esc(it.badge)}</span>` : ''}${it.caption ? `<span class="cp">${esc(it.caption)}</span>` : ''}</button>`;
}
/* ---------- students (named top students) ---------- */
const ORD = { 'الأول': 1, 'الاول': 1, 'الأولى': 1, 'الاولى': 1, 'الثاني': 2, 'الثانية': 2, 'الثالث': 3, 'الثالثة': 3, 'الرابع': 4, 'الرابعة': 4, 'الخامس': 5, 'الخامسة': 5, 'السادس': 6, 'السادسة': 6, 'السابع': 7, 'السابعة': 7, 'الثامن': 8, 'الثامنة': 8, 'التاسع': 9, 'التاسعة': 9, 'العاشر': 10, 'العاشرة': 10 };
const RANK_NAME = ['', 'الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة', 'السادسة', 'السابعة', 'الثامنة', 'التاسعة', 'العاشرة'];
const rankNo = it => { if (!it || !it.rank) return 0; const w = String(it.rank).trim().split(/\s+/)[0]; return ORD[w] || (parseInt(String(it.rank).replace(/[^\d]/g, ''), 10) || 99); };
const isStu = it => !!(it && it.name);
const num = v => { const n = parseFloat(String(v || '').replace(/[^\d.]/g, '')); return isNaN(n) ? 0 : n; };
const fmtAvg = v => { const t = String(v || '').replace(/[%٪\s]/g, ''); return t; };
const normAr = t => String(t || '').toLowerCase().replace(/[ً-ْـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/چ/g, 'ج').replace(/\s+/g, ' ').trim();
const byAvg = (a, b) => num(b.avg) - num(a.avg) || String(a.name).localeCompare(String(b.name), 'ar');
const byRank = (a, b) => (rankNo(a) || 99) - (rankNo(b) || 99) || byAvg(a, b);
function stuFace(it) {
  const src = imgSrc(it.img);
  return `<span class="face${src ? '' : ' none'}"${src ? '' : ' aria-hidden="true"'}>${src ? face(it.img, '(max-width:760px) 112px, 154px') : '<svg viewBox="0 0 285.67 285.67"><use href="#e-icon"/></svg>'}</span>`;
}
function stuHTML(it, o = {}) {
  const phy = String(it.phy || '').replace(/[%٪\s]/g, '');
  const q = normAr([it.name, it.school, it.rank].join(' '));
  return `<button class="stu${o.big ? ' big' : ''}" type="button" data-act="view" data-col="stars" data-id="${esc(it.id)}" data-q="${esc(q)}" data-tilt>
<span class="orb" aria-hidden="true"><svg class="ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" pathLength="100"/></svg><i class="moon"></i></span>${stuFace(it)}${marks(it)}
${o.rank && it.rank ? `<span class="rk-pill">${esc(it.rank)}</span>` : ''}<span class="nm">${esc(it.name)}</span>
${it.avg ? `<span class="av"><b>${esc(fmtAvg(it.avg))}</b><small>المعدل</small></span>` : (phy ? `<span class="av"><b>${esc(phy)}</b><small>بالفيزياء</small></span>` : '')}
<span class="mt">${phy && it.avg ? `<span class="ph${+phy >= 100 ? ' full' : ''}">فيزياء ${esc(phy)}</span>` : ''}${it.school ? `<span class="sc">${esc(it.school)}</span>` : ''}</span></button>`;
}
function quoteHTML(it) {
  return `<figure class="qt"><svg class="qm" viewBox="0 0 48 36" aria-hidden="true"><path d="M20 0C9 3 0 12 0 24c0 7 5 12 11 12s10-4 10-10-4-9-9-10c1-6 5-10 10-12zm26 0C35 3 26 12 26 24c0 7 5 12 11 12s10-4 10-10-4-9-9-10c1-6 5-10 10-12z"/></svg>
<blockquote>${esc(it.quote)}</blockquote><figcaption>${stuFace(it)}<span><b>${esc(it.name)}</b><small>${[it.avg ? 'معدل ' + fmtAvg(it.avg) : '', it.phy ? 'فيزياء ' + String(it.phy).replace(/[%٪\s]/g, '') : '', it.note].filter(Boolean).join('، ')}</small></span></figcaption></figure>`;
}
function yearStudents(items, y) {
  const stu = items.filter(isStu), pics = items.filter(i => !isStu(i));
  const ranked = stu.filter(i => i.rank).sort(byRank), rest0 = stu.filter(i => !i.rank).sort(byAvg);
  const rest = rest0.filter(i => imgSrc(i.img) || imgSrc(i.card)), plain = rest0.filter(i => !imgSrc(i.img) && !imgSrc(i.card));
  const full = stu.filter(i => num(i.phy) >= 100).length, best = stu.reduce((m, i) => Math.max(m, num(i.avg)), 0);
  const tiers = [], firsts = ranked.filter(i => rankNo(i) === 1), others = ranked.filter(i => rankNo(i) !== 1);
  if (firsts.length) tiers.push({ n: 1, items: firsts });
  if (others.length) { const lo = rankNo(others[0]), hi = rankNo(others[others.length - 1]); tiers.push({ n: lo === hi ? lo : 0, lo, hi, items: others, pills: lo !== hi }); }
  const quotes = stu.filter(i => i.quote);
  let h = '';
  if (stu.length) {
    h += `<div class="ystats">${[[stu.length, stu.length === 1 ? 'طالب' : 'طالب وطالبة'], [ranked.length, 'على العراق'], [full, 'جابوا 100 بالفيزياء'], [best ? String(best) : '', 'أعلى معدل']].filter(x => x[0]).map(x => `<span><b>${esc(x[0])}</b>${esc(x[1])}</span>`).join('')}</div>`;
    if (tiers.length) h += `<div class="tier-h"><h2>على العراق</h2><p>طلاب الأستاذ اللي طلعوا بالمراتب الأولى على العراق.</p></div>` + tiers.map(t => `<div class="tier" data-grp><div class="tn"><b dir="ltr"${t.n ? '' : ' class="rng"'}>${t.n ? (t.n < 99 ? t.n : '+') : `${t.lo}–${t.hi < 99 ? t.hi : '+'}`}</b><span>${t.n ? (t.n < 99 ? 'المرتبة ' + (RANK_NAME[t.n] || t.n) : 'مراتب أخرى') : `المراتب من ${RANK_NAME[t.lo] || t.lo} ${t.hi < 99 ? 'لل' + (RANK_NAME[t.hi] || t.hi).replace(/^ال/, '') : ''}`}</span><small>${t.items.length === 1 ? 'طالب واحد' : t.items.length + (t.items.length <= 10 ? ' طلاب' : ' طالب')}</small></div><div class="roster big">${t.items.map(i => stuHTML(i, { big: 1, rank: t.pills })).join('')}</div></div>`).join('');
    if (rest.length) h += `<div class="tier-h" data-grp><h2>أوائل الأستاذ</h2><p>معدلاتهم من الأعلى للأقل.</p></div><div class="roster" data-grp>${rest.map(i => stuHTML(i)).join('')}</div>`;
    if (plain.length) {
      const gs = []; plain.forEach(it => { const g = String(it.phy || '').replace(/[^\d.]/g, '') || '—'; let x = gs.find(z => z.g === g); if (!x) { x = { g, items: [] }; gs.push(x); } x.items.push(it); });
      gs.sort((a, b) => num(b.g) - num(a.g));
      const pg = (vis(data().results) || []).find(r => String(r.year) === String(y));
      h += `<div class="tier-h" data-grp><h2>${rest.length ? 'باقي الأوائل' : 'أوائل الأستاذ'}</h2><p>درجاتهم بالفيزياء مثل ما نشرها الأستاذ.${pg ? ` <a class="more" href="${lk('results')}" data-act="year-go" data-y="${esc(y)}">شوف القوائم الأصلية${ic('left')}</a>` : ''}</p></div>` +
        gs.map(x => `<div class="ngrp" data-grp><div class="ngh"><b>${esc(x.g)}</b><span>بالفيزياء، ${cStu(x.items.length)}</span></div><ol class="names">${x.items.map(it => `<li class="nr" data-q="${esc(normAr([it.name, it.school, it.rank, it.note].join(' ')))}"><span class="nn">${esc(it.name)}</span><span class="ns">${esc(it.school || '')}${it.note ? `<i>${esc(it.note)}</i>` : ''}</span></li>`).join('')}</ol></div>`).join('');
    }
    if (quotes.length) h += `<div class="tier-h quotes-h"><h2>بكلامهم</h2></div><div class="quotes">${quotes.map(quoteHTML).join('')}</div>`;
  }
  if (pics.length) h += `${stu.length ? `<div class="tier-h"><h2>صور التكريم</h2></div>` : ''}<div class="gal">${pics.map(capHTML).join('')}</div>`;
  return h;
}
/* عدد ومعدود */
const cnt = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : n % 100 >= 3 && n % 100 <= 10 ? `${n} ${few}` : `${n} ${many}`;
const cStu = n => cnt(n, 'طالب واحد', 'طالبين', 'طلاب', 'طالب');
const cLes = n => cnt(n, 'درس واحد', 'درسين', 'دروس', 'درس');
const cPg = n => cnt(n, 'صفحة وحدة', 'صفحتين', 'صفحات', 'صفحة');
function sheetHTML(it) {
  const pg = (it.pages || []).filter(x => imgSrc(x)), all = pg.length ? pg : [it.img], n = all.length;
  const tags = [+it.n100 ? `<span class="tag y">${+it.n100} جابوا 100</span>` : '', +it.total ? `<span class="tag">${cStu(+it.total)}</span>` : '', n > 1 ? `<span class="tag">${cPg(n)}</span>` : '', it.note ? `<span class="tag">${esc(it.note)}</span>` : ''].join('');
  return `<section class="shg"><div class="shg-h">${it.year ? `<b>${esc(it.year)}</b>` : ''}<div><h3>${esc(it.title || 'قائمة درجات')}</h3>${it.round ? `<p>${esc(it.round)}</p>` : ''}</div><div class="tags">${tags}${marks(it)}</div></div>
<div class="sheets">${all.map((x, k) => `<button class="sheet" data-tilt type="button" data-act="view" data-col="results" data-id="${esc(it.id)}"${pg.length ? ` data-pg="${k}"` : ''}><span class="pg ph"${phStyle(x)}><span class="pin"></span>${imgTag(x, '50% 0%', `${it.title || 'قائمة درجات'}${n > 1 ? `، صفحة ${k + 1}` : ''}`, '(max-width:760px) 72vw, 330px')}</span>${n > 1 ? `<span class="mt">صفحة ${k + 1} من ${n}</span>` : ''}</button>`).join('')}</div></section>`;
}
function sheetOne(it, pgi) {
  const meta = [it.year, it.round].filter(Boolean).join('، ');
  return `<button class="sheet" data-tilt type="button" data-act="view" data-col="results" data-id="${esc(it.id)}"${pgi != null ? ` data-pg="${pgi}"` : ''}>
<span class="pg ph"${phStyle(it.img)}><span class="pin"></span>${imgTag(it.img, '50% 0%', it.title || 'قائمة درجات')}${marks(it)}</span>
<span class="h3">${esc(it.title || 'قائمة درجات')}</span>${meta ? `<span class="mt">${esc(meta)}</span>` : ''}
<span class="tags">${+it.n100 ? `<span class="tag y">${+it.n100} جابوا 100</span>` : ''}${+it.total ? `<span class="tag">${+it.total} طالب</span>` : ''}${(it.pages || []).length > 1 ? `<span class="tag">${it.pages.length} صفحات</span>` : ''}${it.note ? `<span class="tag">${esc(it.note)}</span>` : ''}</span></button>`;
}
function lcard(l) {
  const url = safeUrl(l.url); if (!url) return '';
  return `<a class="lcard" href="${esc(url)}" target="_blank" rel="noopener"><span class="lb">${ic(KIND_ICON[l.kind] || 'link')}</span><span><b>${esc(l.label || LINK_KINDS[l.kind] || 'رابط')}</b><span><bdi>${esc(handleOf(l))}</bdi></span></span></a>`;
}
function socials(d) {
  return vis(d.links).filter(l => safeUrl(l.url)).map(l => `<a href="${esc(safeUrl(l.url))}" target="_blank" rel="noopener" aria-label="${esc(l.label || LINK_KINDS[l.kind])}" title="${esc(l.label || LINK_KINDS[l.kind])}">${ic(KIND_ICON[l.kind] || 'link')}</a>`).join('');
}
function proof(d, note = true) {
  const st = (d.stats || []).filter(s => s.value);
  if (!st.length) return '';
  return `<div class="proof">${st.map(s => `<div><b>${esc(s.value)}</b><span>${esc(s.label)}</span></div>`).join('')}</div>${note && d.site.statsNote ? `<p class="note">${esc(d.site.statsNote)}</p>` : ''}`;
}
const edBtns = (col, label) => editing() ? `<span class="chips"><button class="btn y sm" type="button" data-act="ed-new" data-col="${col}">${ic('plus')}${label}</button>${(col === 'stars' || col === 'results') ? `<label class="btn g sm filebtn">${ic('upload')}رفع عدة صور<input type="file" accept="image/*" multiple data-bulk="${col}"></label>` : ''}<button class="btn g sm" type="button" data-act="ed-open" data-tab="${col}">${ic('edit')}رتّب وعدّل</button></span>` : '';
const sampleNote = col => (__EDITOR__ && showSamples() && !vis(data()[col]).length) ? `<p class="banner">${ic('eye')}هذي نماذج تصميم تشوفها إنت بس حتى تتخيل الشكل. الزوار يشوفون الصور الحقيقية بعد ما ترفعها وتنشر.</p>` : '';

/* ---------- page hero ---------- */
function phero(r, title, lede, extra = '') {
  const vt = UI.vt === r ? ' style="view-transition-name:planet"' : '';
  const lean = r === 'contact' && data().site.lean && imgSrc(data().site.lean);
  const big = lean ? `<span class="pop"><span class="pc"></span><span class="pm"><img src="${esc(lean)}"${srcset(data().site.lean, '(max-width:760px) 190px, (max-width:1500px) 23vw, 18vw')} alt="" decoding="async"></span></span>`
    : `<svg viewBox="0 0 100 100" aria-hidden="true"><use href="#pl-${r}"/></svg>`;
  return `<section class="phero${lean ? ' has-pop' : ''}" aria-labelledby="h-${r}"><div class="sky"></div>
<svg class="ink ink-page" data-page="${r}" aria-hidden="true"><path class="ink-g"/><path class="ink-p"/></svg>
<div class="big${lean ? ' is-pop' : ''}"${vt}>${big}</div>
<div class="in"><h1 id="h-${r}" tabindex="-1">${esc(title)}</h1>${lede ? `<p class="lede">${esc(lede)}</p>` : ''}${extra}</div>
<div class="pno" aria-hidden="true"></div></section>`;
}

/* ---------- pages ---------- */
const PL = {
  stars: { d: [1, 60], m: [1, 90] },
  results: { d: [2, 150], m: [1, 210] },
  lessons: { d: [0, 195], m: [0, 150] },
  contact: { d: [1, 240], m: [0, 270] },
  booklets: { d: [2, 330], m: [1, 330] }
};
/* the home page is one line of ink: it leaves the teacher's marker, circles the 100, and every section bends it into something else */
const DOTS_1 = [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [6, 0], [6, 2]];
const DOTS_0 = [[0, 1], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 1], [6, 2], [6, 3], [5, 4], [4, 4], [3, 4], [2, 4], [1, 4], [0, 3], [0, 2]];
const DOTS = [...DOTS_1, ...DOTS_0.map(([r, c]) => [r, c + 4]), ...DOTS_0.map(([r, c]) => [r, c + 10])];
const inkSvg = (n = 1) => `<svg class="ink" aria-hidden="true">${'<g><path class="ink-g"/><path class="ink-p"/></g>'.repeat(n)}</svg>`;
const mark100 = t => esc(t).replace(/(?:ال[ـ]?\s?)?100[.!؟]?/, '<span class="c100">$&</span>');

function whoHTML(it) {
  const phy = String(it.phy || '').replace(/[%٪\s]/g, '');
  return `${face(it.img, '80px')}<span><b>${esc(it.name)}</b><small>${esc([it.rank, it.school].filter(Boolean).join('، '))}</small></span><span class="who-n">${it.avg ? `<b>${esc(fmtAvg(it.avg))}</b><small>المعدل</small>` : ''}</span><span class="who-n">${phy ? `<b>${esc(phy)}</b><small>فيزياء</small>` : ''}</span>`;
}
function homeHonor() {
  const cur = honorList()[0]; if (!cur || !(cur.names || []).length) return '';
  const ns = cur.names.filter(Boolean), h = Math.ceil(ns.length / 2);
  const row = (l, k) => `<div class="nm-row" data-dir="${k}"><p>${l.map(n => `<span>${esc(n)}</span>`).join('')}</p></div>`;
  return `<section class="hs hs-honor" data-ink="honor" aria-labelledby="h-honor-t">${inkSvg()}<div class="wrap honor-h"><div class="honor-star"><b>${ns.length}</b></div><div><h2 id="h-honor-t">لوحة التميز</h2><p>${ns.length} من أفضل طلاب ${esc(mName(cur))}، بأسمائهم.</p><a class="btn g" href="${lk('honor')}">دوّر على اسمك</a></div></div>
<div class="nm-rows" role="group" aria-label="أسماء من لوحة ${esc(mName(cur))}">${row(ns.slice(0, h), 1)}${row(ns.slice(h), -1)}</div></section>`;
}
function homeResults(rs) {
  if (!rs) return '';
  const all = (rs.pages || []).filter(x => imgSrc(x)), pg = (all.length ? all : [rs.img]).filter(x => imgSrc(x)).slice(0, 5);
  if (!pg.length) return '';
  const n = +rs.n100, t = +rs.total;
  return `<section class="hs hs-res" data-ink="results" aria-labelledby="h-res">${inkSvg()}<div class="wrap res">
<button class="fan" type="button" data-act="view" data-col="results" data-id="${esc(rs.id)}"${all.length > 1 ? ' data-pg="0"' : ''} aria-label="افتح قوائم ${esc(rs.title || 'النتائج')}" style="--n:${pg.length}">${pg.map((x, i) => `<span style="--k:${i}">${imgTag(x, '50% 0%', '', '(max-width:999px) max(170px, 24vw), 290px')}</span>`).join('')}</button>
<div class="res-t"><h2 id="h-res">${n ? `<b>${n}</b> طالب جابوا الـ100 بالفيزياء` : esc(rs.title || 'آخر النتائج')}</h2>
<p>${t ? `من ${t} طالب بقائمة ${esc([rs.year, rs.round].filter(Boolean).join('، '))}. ` : ''}القوائم موجودة بأسمائها مثل ما نشرها الأستاذ.</p>
<div class="ctas"><button class="btn y" type="button" data-act="view" data-col="results" data-id="${esc(rs.id)}"${all.length > 1 ? ' data-pg="0"' : ''}>افتح القوائم</button><a class="btn g" href="${lk('results')}">نتائج كل السنين</a></div></div></div></section>`;
}
function homeBooks(d, books) {
  if (!books.length) return '';
  const cards = [...books.filter(b => !isMag(b)).map(bookCard), ...magGroups(books.filter(isMag)).map(x => x.html)].slice(0, 4);
  return `<section class="hs hs-books" data-ink="books" aria-labelledby="h-bk">${inkSvg()}<div class="wrap"><div class="sec-h"><div><h2 id="h-bk">الملازم</h2>${d.site.bookletsNote ? `<p>${esc(d.site.bookletsNote)}</p>` : ''}</div><a class="more" href="${lk('booklets')}">كل الملازم والمجلات${ic('left')}</a></div></div>
<div class="shelf-row"><div class="books">${cards.join('')}</div></div></section>`;
}
function pStars(d) {
  const all = listFor('stars').filter(i => !i.list), ys = years(all), sel = ys.includes(UI.yStars) ? UI.yStars : 'all';
  const shown = sel === 'all' ? all : all.filter(i => String(i.year) === sel);
  const groups = [];
  shown.forEach(it => { const y = String(it.year || ''); let g = groups.find(x => x.y === y); if (!g) { g = { y, items: [] }; groups.push(g); } g.items.push(it); });
  groups.sort((a, b) => (b.y || '0') - (a.y || '0'));
  const nStu = shown.filter(isStu).length;
  const body = all.length ? `<div class="bar">${ys.length > 1 ? `<div class="chips" role="group" aria-label="اختار الدفعة"><button class="chip" type="button" data-act="year" data-col="stars" data-y="all" aria-pressed="${sel === 'all'}">الكل</button>${ys.map(y => `<button class="chip" type="button" data-act="year" data-col="stars" data-y="${y}" aria-pressed="${sel === y}">${y}</button>`).join('')}</div>` : '<span></span>'}${nStu > 8 ? `<label class="find">${ic('search')}<span class="sr">دوّر على اسم</span><input id="s-q" type="search" placeholder="دوّر على اسمك أو مدرستك" autocomplete="off" enterkeyhint="search"></label>` : `<span class="tally">${shown.length} ${shown.length === 1 ? 'صورة' : shown.length === 2 ? 'صورتين' : shown.length <= 10 ? 'صور' : 'صورة'}</span>`}</div>
<p class="nofind" id="s-none" hidden>ما لكينا اسم بهذا. جرّب جزء من الاسم.</p>
${groups.map(g => `<section class="ygrp" data-y="${esc(g.y)}"><div class="yr">${g.y ? `<b>${esc(g.y)}</b><span>أوائل ${esc(g.y)}</span>` : '<span>صور أخرى</span>'}</div>${yearStudents(g.items, g.y)}</section>`).join('')}`
    : emptyHTML('stars', 'صور الأستاذ ويا الأوائل راح تنضاف هنا.');
  return phero('stars', 'الأوائل', `طلاب ${esc(d.site.nick || 'الأستاذ')} الأوائل، دفعة بعد دفعة.`, edBtns('stars', 'إضافة طالب') ? `<div class="ctas">${edBtns('stars', 'إضافة طالب')}</div>` : '') +
    `<section class="band"><div class="wrap">${sampleNote('stars')}${body}</div></section>`;
}
function orderStars(list) {
  const ys = Array.from(new Set(list.map(i => String(i.year || '')))).sort((a, b) => (b || '0') - (a || '0'));
  return ys.flatMap(y => { const g = list.filter(i => String(i.year || '') === y); return [...g.filter(i => isStu(i) && i.rank).sort(byRank), ...g.filter(i => isStu(i) && !i.rank).sort(byAvg), ...g.filter(i => !isStu(i))]; });
}
function filterStars(q) {
  const n = normAr(q), main = $('#main') || D;
  let any = 0;
  $$('.stu[data-q],.nr[data-q]', main).forEach(el => { const ok = !n || el.dataset.q.includes(n); el.hidden = !ok; if (ok) any++; });
  $$('.tier,[data-grp].roster,.ngrp', main).forEach(t => { t.hidden = !$$('.stu:not([hidden]),.nr:not([hidden])', t).length; });
  $$('.tier', main).forEach(t => { const sm = $('.tn small', t); if (!sm) return; if (sm.dataset.o == null) sm.dataset.o = sm.textContent; const tot = $$('.stu', t).length, c = $$('.stu:not([hidden])', t).length; sm.textContent = n ? (c === tot ? sm.dataset.o : `${c} من أصل ${tot}`) : sm.dataset.o; });
  $$('.ngrp', main).forEach(t => { const sp = $('.ngh span', t); if (!sp) return; if (sp.dataset.o == null) sp.dataset.o = sp.textContent; const tot = $$('.nr', t).length, c = $$('.nr:not([hidden])', t).length; sp.textContent = n && c !== tot ? `بالفيزياء، ${c} من أصل ${tot}` : sp.dataset.o; });
  $$('.tier-h[data-grp]', main).forEach(h => { const sib = []; for (let r = h.nextElementSibling; r && r.matches('.ngrp,.roster'); r = r.nextElementSibling) sib.push(r); h.hidden = sib.length > 0 && sib.every(r => r.hidden); });
  $$('.ygrp', main).forEach(g => { g.classList.toggle('filtering', !!n); });
  const none = $('#s-none'); if (none) none.hidden = !n || any > 0;
}
const isFirst = it => /^(الأول|الاول|الأولى|الاولى)(\s|$)/.test(String(it.rank || '').trim());
function gradesBoard(d, sel, ys) {
  const st0 = vis(d.stars).filter(isStu), st = sel === 'all' ? st0 : st0.filter(i => String(i.year) === sel);
  const ord = (a, b) => (rankNo(a) || 99) - (rankNo(b) || 99) || String(a.name).localeCompare(String(b.name), 'ar');
  const all = st.filter(i => num(i.phy) > 0).sort((a, b) => num(b.phy) - num(a.phy) || ord(a, b));
  const firsts = st.filter(isFirst).sort((a, b) => (b.year || 0) - (a.year || 0) || ord(a, b));
  const n100 = all.filter(i => num(i.phy) >= 100).length, n90 = all.filter(i => num(i.phy) >= 90 && num(i.phy) < 100).length;
  const nick = d.site.nick || 'ظاهرة الفيزياء', gs = [];
  all.forEach(it => { const g = String(num(it.phy)); let x = gs.find(z => z.g === g); if (!x) { x = { g, items: [] }; gs.push(x); } x.items.push(it); });
  const st4 = [[firsts.length, 'الأول على العراق'], [n100, 'جابوا 100 بالفيزياء'], [n90, 'جابوا من 90 إلى 99'], [all.length, sel === 'all' ? 'اسم من كل السنوات' : 'اسم بقائمة ' + sel]].filter(x => x[0]);
  const chips = ys.length > 1 ? `<div class="chips gb-tabs" role="group" aria-label="اختار القائمة"><button class="chip" type="button" data-act="year" data-col="results" data-y="all" aria-pressed="${sel === 'all'}">الكل</button>${ys.map(y => `<button class="chip" type="button" data-act="year" data-col="results" data-y="${y}" aria-pressed="${sel === y}">${y}</button>`).join('')}</div>` : '';
  const badge = it => it.rank ? `<em class="rk${isFirst(it) ? ' first' : ''}">${isFirst(it) ? ic('star') : ''}${esc(it.rank)}</em>` : '';
  const many = all.length > 40;
  const fstrip = firsts.length ? `<div class="gb-firsts"><h3>${ic('star')}الأول على العراق</h3><ol>${firsts.map(it => `<li data-q="${esc(normAr(it.name))}"><span class="fn">${esc(it.name)}</span><span class="fm">${[it.year, it.phy ? 'فيزياء ' + num(it.phy) : '', it.avg ? 'معدل ' + fmtAvg(it.avg) : ''].filter(Boolean).map(esc).join('، ')}</span></li>`).join('')}</ol></div>` : '';
  return `<section class="band gboard" id="grades"><div class="wrap">
<div class="gb-head"><h2>بعض درجات طلاب ${esc(nick)}</h2><p>الأستاذ ${esc(d.site.full || d.site.name)}. درجات الفيزياء من الـ100 نزولًا${sel === 'all' ? '، لكل السنوات.' : '، لسنة ' + esc(sel) + '.'}</p></div>
${chips}${all.length || firsts.length ? `<div class="gb-stats">${st4.map(x => `<div><b>${x[0]}</b><span>${esc(x[1])}</span></div>`).join('')}</div>${fstrip}
<label class="find gb-find">${ic('search')}<span class="sr">دوّر على اسم</span><input id="g-q" type="search" placeholder="دوّر على اسمك" autocomplete="off" enterkeyhint="search"></label>
<div class="gb-box${many ? '' : ' open all'}" id="gb-box">${gs.map(x => `<div class="gb-g${+x.g >= 100 ? ' full' : ''}"><div class="gb-gh"><b>${esc(x.g)}</b><span>${cStu(x.items.length)}</span></div><ol class="gb-l">${x.items.map(it => `<li data-q="${esc(normAr(it.name + ' ' + (it.rank || '')))}"${isFirst(it) ? ' class="is-first"' : ''}><span class="nm"><span>${esc(it.name)}</span>${badge(it)}${sel === 'all' && it.year ? `<small>${esc(it.year)}</small>` : ''}</span><b>${esc(x.g)}</b></li>`).join('')}</ol></div>`).join('')}<p class="nofind" id="g-none" hidden>ما لكينا اسم بهذا. جرّب جزء من الاسم.</p></div>
${many ? `<button class="btn g gb-more" type="button" data-act="gb-more" data-n="${all.length}" aria-controls="gb-box" aria-expanded="false">اعرض كل الأسماء (${all.length})</button>` : ''}` : `<p class="gb-empty">ما عدنا أسماء مكتوبة لهاي السنة. القوائم الأصلية جوه.</p>`}</div></section>`;
}
function filterGrades(q) {
  const n = normAr(q), box = $('#gb-box'); if (!box) return;
  box.classList.toggle('open', !!n || box.classList.contains('all'));
  let any = 0;
  $$('.gb-l li', box).forEach(li => { const ok = !n || li.dataset.q.includes(n); li.hidden = !ok; if (ok) any++; });
  $$('.gb-g', box).forEach(g => { const c = $$('li:not([hidden])', g).length, sp = $('.gb-gh span', g); g.hidden = !c; sp.textContent = cStu(c); });
  $('#g-none').hidden = !n || any > 0;
}
function pResults(d) {
  const all = listFor('results'), stu = vis(d.stars).filter(i => isStu(i) && num(i.phy) > 0);
  const ys = Array.from(new Set([...all.map(i => String(i.year || '')), ...stu.map(i => String(i.year || ''))].filter(Boolean))).sort((a, b) => b - a);
  const sel = ys.includes(UI.yResults) ? UI.yResults : 'all';
  const shown = sel === 'all' ? all : all.filter(i => String(i.year) === sel);
  const body = shown.length ? `<div class="sec-h"><div><h2>${sel === 'all' ? 'القوائم الأصلية' : 'قائمة ' + esc(sel) + ' الأصلية'}</h2><p>مثل ما نشرها الأستاذ. اضغط على أي صفحة حتى تكبّرها.</p></div></div>
${shown.map(sheetHTML).join('')}`
    : (all.length ? '' : emptyHTML('results', 'قوائم الدرجات راح تنضاف هنا.'));
  return phero('results', 'النتائج', 'درجات طلاب الأستاذ بالفيزياء، كل سنة بقائمتها.', edBtns('results', 'إضافة قائمة') ? `<div class="ctas">${edBtns('results', 'إضافة قائمة')}</div>` : '') +
    (stu.length || ys.length ? gradesBoard(d, sel, ys) : '') + (body || sampleNote('results') ? `<section class="band paperband"><div class="wrap">${sampleNote('results')}${body}</div></section>` : '');
}
/* ---------- honor board (لوحة التميز) ---------- */
const mIdx = it => Math.max(0, MONTHS.indexOf(it.month));
const mKey = it => `${+it.year || 0}-${String(mIdx(it) + 1).padStart(2, '0')}`;
const mName = it => `${it.month || ''} ${it.year || ''}`.trim();
const nameKey = n => normAr(n).replace(/عبد /g, 'عبد').replace(/ /g, '');
const honorList = () => vis(data().honor).slice().sort((a, b) => mKey(b).localeCompare(mKey(a)));
const honorPages = it => (it.pages || []).filter(x => imgSrc(x));
const nStu = n => `${n} ${n === 1 ? 'طالب/ة' : n === 2 ? 'طالبين' : n <= 10 ? 'طلاب' : 'طالب/ة'}`;
function honorLetter(n) { const c = normAr(n).charAt(0); return c === 'پ' ? 'ب' : c === 'ڤ' ? 'ف' : c === 'گ' ? 'ك' : c; }
function pHonor(d) {
  const list = honorList(), ed = edBtns('honor', 'إضافة شهر');
  const nick = d.site.nick || 'ظاهرة الفيزياء';
  const head = phero('honor', 'لوحة التميز', `كل شهر، أفضل طلاب ${nick} بأسمائهم.`, ed ? `<div class="ctas">${ed}</div>` : '');
  if (!list.length) return head + `<section class="band"><div class="wrap">${emptyHTML('honor', 'لوحة كل شهر راح تنضاف هنا.')}</div></section>`;
  const cur = list.find(x => mKey(x) === UI.hMonth) || list[0], at = list.indexOf(cur), prev = list[at + 1];
  const names = (cur.names || []).filter(Boolean), pg = honorPages(cur);
  const pk = new Set(prev ? (prev.names || []).map(nameKey) : []);
  const rep = names.filter(n => pk.has(nameKey(n))).length;
  const diff = prev ? names.length - (prev.names || []).length : 0;
  const gs = [];
  names.slice().sort((a, b) => normAr(a).localeCompare(normAr(b), 'ar')).forEach(n => { const l = honorLetter(n); let g = gs.find(x => x.l === l); if (!g) { g = { l, items: [] }; gs.push(g); } g.items.push(n); });
  const stats = [[names.length, `طالب/ة بلوحة ${cur.month || 'الشهر'}`], prev && rep ? [rep, `كانوا هم بلوحة ${prev.month}`] : null, prev && diff > 0 ? [diff, `اسم أكثر من ${prev.month}`] : null].filter(Boolean);
  const chips = list.length > 1 ? `<div class="chips" role="group" aria-label="اختار الشهر">${list.map(x => `<button class="chip" type="button" data-act="hmonth" data-m="${esc(mKey(x))}" aria-pressed="${x === cur}">${esc(mName(x))}${x.hidden ? ' (مخفية)' : ''}</button>`).join('')}</div>` : '';
  const cover = pg[0];
  return head + `<section class="band honor"><div class="wrap">${chips}
<div class="plaque">${cover ? `<button class="hp-cover" type="button" data-act="view" data-col="honor" data-id="${esc(cur.id)}" data-pg="0" data-tilt aria-label="كبّر لوحة ${esc(mName(cur))}">${imgTag(cover, '50% 0%', `لوحة التميز، ${mName(cur)}`)}<span class="peek">${ic('eye')}اللوحة الأصلية</span></button>` : ''}
<div class="hp-t"><p class="hp-k">لوحة التميز</p><h2>${esc(mName(cur))}</h2><p class="hp-s">أفضل ${esc(nStu(names.length))} للأستاذ ${esc(d.site.full || d.site.name)} هذا الشهر. مبروك لكل المتميّزين.</p>
<div class="hp-stats">${stats.map((x, i) => `<div${i ? '' : ' class="on"'}><b>${esc(x[0])}</b><span>${esc(x[1])}</span></div>`).join('')}</div></div></div>
<label class="find hn-find">${ic('search')}<span class="sr">دوّر على اسم</span><input id="h-q" type="search" placeholder="دوّر على اسمك باللوحة" autocomplete="off" enterkeyhint="search"></label>
${rep ? `<p class="hn-key"><span class="rp">${ic('star')}</span>يعني تميّز بلوحة ${esc(prev.month)} وهم بلوحة ${esc(cur.month)}.</p>` : ''}
<div class="hn-box" id="hn-box">${gs.map(g => `<div class="hn-g"><b class="hn-l" aria-hidden="true">${esc(g.l)}</b><ul class="hn-n">${g.items.map(n => { const r = pk.has(nameKey(n)); return `<li data-q="${esc(normAr(n))}"${r ? ' class="rp-on"' : ''}><span>${esc(n)}</span>${r ? `<span class="rp" title="متميّز بلوحة ${esc(prev.month)} هم">${ic('star')}<span class="sr">، متميّز بلوحة ${esc(prev.month)} هم</span></span>` : ''}</li>`; }).join('')}</ul></div>`).join('')}
<a class="hn-slot" href="${lk('contact', 'regf')}" data-goto="regf">${nm('slot', 'b')}<span>بلوحة الشهر الجاي. سجّل ويانا</span></a>
<p class="nofind" id="h-none" hidden>ما لكينا هذا الاسم بلوحة ${esc(mName(cur))}. جرّب جزء من الاسم${list.length > 1 ? '، أو شهر ثاني' : ''}.</p></div></div></section>
${pg.length ? `<section class="band paperband"><div class="wrap"><div class="sec-h"><div><h2>اللوحة الأصلية</h2><p>مثل ما نشرها الأستاذ. اضغط على أي صفحة حتى تكبّرها.</p></div></div>
<div class="sheets hn-sheets" style="margin-top:2.1rem">${pg.map((x, k) => `<button class="sheet" data-tilt type="button" data-act="view" data-col="honor" data-id="${esc(cur.id)}" data-pg="${k}"><span class="pg ph"><span class="pin"></span>${imgTag(x, '50% 0%', `لوحة التميز ${mName(cur)}، صفحة ${k + 1}`, '(max-width:760px) 72vw, 330px')}</span><span class="mt">صفحة ${k + 1} من ${pg.length}</span></button>`).join('')}</div></div></section>` : ''}`;
}
function filterHonor(q) {
  const n = normAr(q), box = $('#hn-box'); if (!box) return;
  let any = 0;
  $$('.hn-n li', box).forEach(li => { const ok = !n || li.dataset.q.includes(n); li.hidden = !ok; if (ok) any++; });
  $$('.hn-g', box).forEach(g => { g.hidden = !$$('li:not([hidden])', g).length; });
  const sl = $('.hn-slot', box); if (sl) sl.hidden = !!n;
  $('#h-none').hidden = !n || any > 0;
}
function bookCover(b) {
  return `<div class="cv">${b.cover && imgSrc(b.cover) ? imgTag(b.cover, '', b.title, '290px') : `<div class="bcv"><svg class="lg" viewBox="0 0 285.67 285.67" aria-hidden="true"><use href="#e-icon"/></svg><h3>${esc(b.title)}${b.sub ? `<small>${esc(b.sub)}</small>` : ''}</h3><div class="ft"><svg viewBox="0 0 480.64 73.23" aria-hidden="true"><use href="#e-word1"/></svg></div></div>`}${b.hidden ? '<span class="hid-mk">مخفية</span>' : ''}</div>`;
}
const isMag = b => b.series === 'mag';
function orderUrl(b) {
  const u = safeUrl(b.url); if (u) return u;
  const n = waIntl(data().site.whatsapp); if (!n) return '';
  return `https://wa.me/${n}?text=${encodeURIComponent(`مرحبا أستاذ عصام،\nأريد أطلب: ${b.title}${b.sub ? '، ' + b.sub : ''}`)}`;
}
function bookBody(b) {
  const pv = (b.preview || []).filter(x => imgSrc(x)), url = orderUrl(b), tg = /t\.me\//i.test(url), wa = /wa\.me\//i.test(url);
  const cover = pv.length ? `<button class="cvbtn" type="button" data-act="read" data-id="${esc(b.id)}" aria-label="اعرض ${esc(b.title)}">${bookCover(b)}<span class="peek">${ic('eye')}اعرضها</span></button>` : bookCover(b);
  return `${cover}<div class="shelf" aria-hidden="true"></div><h3 class="bt"${b.ed === 'en' ? ' dir="ltr" lang="en"' : ''}>${esc(b.title)}</h3><p class="mt">${esc([b.sub, +b.pages ? b.pages + ' صفحة' : ''].filter(Boolean).join('، '))}</p>${b.price ? `<span class="price">${esc(b.price)}</span>` : ''}
<div class="bk-acts">${pv.length ? `<button class="btn g sm" type="button" data-act="read" data-id="${esc(b.id)}">${ic('eye')}اعرضها</button>` : ''}${url ? `<a class="btn y sm" href="${esc(url)}" target="_blank" rel="noopener">${ic(tg ? 'telegram' : wa ? 'whatsapp' : 'ext')}اطلبها</a>` : ''}</div>${pv.length ? `<p class="pvn">${pv.length} ${pv.length <= 10 ? 'صفحات' : 'صفحة'} للمعاينة داخل الموقع</p>` : (editing() ? '<p class="pvn">ما بيها صفحات معاينة. ضيف ملف PDF من «رتّب وعدّل».</p>' : '')}`;
}
function bookCard(b) { return `<article class="book" data-tilt>${bookBody(b)}</article>`; }
function pairCard(ar, en) {
  if (!ar || !en) return bookCard(ar || en);
  return `<article class="book pair" data-tilt data-on="ar"><div class="edsw" role="group" aria-label="النسخة"><button type="button" data-act="ed-sw" data-ed="ar" aria-pressed="true">عربي</button><button type="button" data-act="ed-sw" data-ed="en" aria-pressed="false" lang="en">English</button></div><div class="ed ed-ar">${bookBody(ar)}</div><div class="ed ed-en">${bookBody(en)}</div></article>`;
}
function magGroups(list) {
  const out = []; list.forEach(b => { const k = b.pair || b.id; let g = out.find(x => x.k === k); if (!g) { g = { k, grade: b.grade || '', items: [] }; out.push(g); } g.items.push(b); });
  return out.map(g => ({ grade: g.grade, html: pairCard(g.items.find(i => i.ed !== 'en'), g.items.find(i => i.ed === 'en')) }));
}
function ctaBand(d, ink) {
  const s = d.site, fig = s.lean && imgSrc(s.lean), yt = vis(d.links).find(l => l.kind === 'youtube' && safeUrl(l.url));
  return `<section class="cta-band"${ink ? ' data-ink="cta"' : ''}>${ink ? inkSvg() : ''}<div class="wrap cta-in"><div class="cta-t">${nm('cta', 'h2')}<p>${s.nick ? `ادرس ويا ${esc(s.nick)}: ` : ''}${(s.areas || []).length ? `دوام حضوري ب${esc(s.areas[0])}، ` : ''}وشرح كامل على يوتيوب.</p><div class="ctas"><a class="btn n" data-mag href="${lk('contact', 'regf')}" data-goto="regf">سجّل ويانا</a>${yt ? `<a class="btn ln" href="${esc(safeUrl(yt.url))}" target="_blank" rel="noopener">${ic('youtube')}قناة اليوتيوب</a>` : ''}</div></div>${fig ? `<img class="cta-fig" src="${esc(fig)}"${srcset(s.lean, '(max-width:999px) 290px, 350px')}${s.lean.w ? ` width="${s.lean.w}" height="${s.lean.h}"` : ''} alt="" loading="lazy" decoding="async">` : ''}</div></section>`;
}
function pBooklets(d) {
  const all = vis(d.booklets), six = all.filter(b => !isMag(b)), mags = all.filter(isMag);
  const grades = Array.from(new Set(mags.map(b => b.grade).filter(Boolean)));
  const sel = grades.includes(UI.yMag) ? UI.yMag : 'all';
  const mg = magGroups(sel === 'all' ? mags : mags.filter(b => b.grade === sel));
  const ed = edBtns('booklets', 'إضافة ملزمة');
  return phero('booklets', 'الملازم', `${d.site.nick ? 'ملازم ومجلات ' + esc(d.site.nick) + '، ' : ''}لكل المراحل، بترتيب الكتاب.`, ed ? `<div class="ctas">${ed}</div>` : '') +
    `<section class="band"><div class="wrap">${all.length ? '' : emptyHTML('booklets', 'الملازم راح تنضاف هنا.')}
${six.length ? `<div class="sec-h"><div><h2>ملازم السادس العلمي</h2>${d.site.bookletsNote ? `<p>${esc(d.site.bookletsNote)}</p>` : ''}</div></div><div class="books n${six.length}" style="margin-top:clamp(1.75rem,4vw,2.75rem)">${six.map(bookCard).join('')}</div>` : ''}
${mags.length ? `<div class="mag-h"><div class="sec-h"><div><h2>مجلات الفيزياء</h2><p>من الأول المتوسط للخامس الإعدادي. كل صف بنسختين: عربي، وEnglish للمتميزين.</p></div></div>
${grades.length > 1 ? `<div class="chips" role="group" aria-label="اختار الصف" style="margin-top:1.4rem"><button class="chip" type="button" data-act="year" data-col="mags" data-y="all" aria-pressed="${sel === 'all'}">كل الصفوف</button>${grades.map(g => `<button class="chip" type="button" data-act="year" data-col="mags" data-y="${esc(g)}" aria-pressed="${sel === g}">${esc(g)}</button>`).join('')}</div>` : ''}</div>
<div class="books mags n${mg.length}">${mg.map(x => x.html).join('')}</div>` : ''}</div></section>`;
}
