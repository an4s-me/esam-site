/* ---------- counting words ---------- */
const dayWord = n => n % 100 >= 3 && n % 100 <= 10 ? 'أيام' : 'يوم';
const inDays = n => n <= 0 ? 'هسه' : n === 1 ? 'باچر' : n === 2 ? 'بعد يومين' : `بعد ${n} ${dayWord(n)}`;
const secOf = t => String(t || '').split(':').reduce((a, x) => a * 60 + (+x || 0), 0);
/* 1:36:25 -> ساعة و36 دقيقة */
function durTxt(t) {
  const s = secOf(t); if (!s) return '';
  let m = Math.max(1, Math.round(s / 60)); const h = Math.floor(m / 60); m %= 60;
  const H = h ? cnt(h, 'ساعة', 'ساعتين', 'ساعات', 'ساعة') : '', M = m ? cnt(m, 'دقيقة', 'دقيقتين', 'دقايق', 'دقيقة') : '';
  return [H, M].filter(Boolean).join(' و');
}

/* ---------- lesson cards: one small line drawing per subject ---------- */
const wire = (n, x0, x1, y, r) => { let p = ''; const N = n * 24; for (let i = 0; i <= N; i++) { const a = i / 24 * Math.PI * 2 - Math.PI, X = x0 + (x1 - x0) * i / N + Math.sin(a) * r * .55, Y = y - r - Math.cos(a) * r; p += `${i ? 'L' : 'M'}${X.toFixed(1)} ${Y.toFixed(1)}`; } return p; };
const DOODLE = {
  cap: 'M8 62H78V22V102V62M106 62V22V102V62H192M22 40h14M29 33v14M164 40h14',
  coil: `M8 78H48${wire(5, 48, 152, 78, 22).replace('M', 'L')}L152 78H192M60 100H138l-9-7M138 100l-9 7`,
  hundred: 'M34 50l16-14v56M94 36c-32 0-32 56 0 56s32-56 0-56M156 36c-32 0-32 56 0 56s32-56 0-56',
  wave: 'M8 62c12-44 24-44 36 0s24 44 36 0 24-44 36 0 24 44 36 0 24-44 40 0'
};
const doodleOf = v => /متسع|الأول/.test(v.title) ? 'cap' : /الثاني|حث/.test(v.title) ? 'coil' : /100/.test(v.title) ? 'hundred' : 'wave';
function vthumb(v, mode) {
  const url = ytUrl(v), th = v.thumb && imgSrc(v.thumb), fig = mode === 'bare' && !th && data().site.pill2 && imgSrc(data().site.pill2), d = v.dur ? durTxt(v.dur) : '';
  return `<a class="vthumb${th ? ' has-img' : ''}${mode === 'bare' ? ' bare' : ''}${fig ? ' has-fig' : ''}" href="${esc(url)}" target="_blank" rel="noopener" aria-label="شاهد على يوتيوب: ${esc(v.title)}${d ? '، ' + d : ''}">${th ? imgTag(v.thumb, '', '') : ''}${fig ? `<span class="vsun" aria-hidden="true"></span><img class="vfig" src="${esc(fig)}"${srcset(data().site.pill2, '(max-width:999px) 44vw, (max-width:1500px) 25vw, 19vw')} alt="" loading="lazy" decoding="async">` : ''}${!th && mode !== 'bare' ? `<svg class="dood" viewBox="0 0 200 124" aria-hidden="true"><path pathLength="1" d="${DOODLE[doodleOf(v)]}"/></svg>` : ''}${mode === 'bare' ? '' : `<span class="tt">${esc(v.title)}</span>${d ? `<span class="du">${esc(d)}</span>` : ''}`}<span class="play">${ic('play', 'f')}</span>${v.hidden ? '<span class="hid-mk">مخفي</span>' : ''}</a>`;
}
function emptyHTML(col, msg) {
  if (editing() && (col === 'stars' || col === 'results')) {
    return `<div class="empty drop" data-drop="${col}"><svg class="orb" viewBox="0 0 100 100" aria-hidden="true"><use href="#pl-${col}"/></svg><p>${col === 'stars' ? 'اسحب صور الأوائل هنا، أو اختارها من جهازك. تكدر تختار عدة صور مرة وحدة.' : 'اسحب صور قوائم الدرجات هنا، أو اختارها من جهازك.'}</p><label class="btn y filebtn">${ic('upload')}اختار الصور<input type="file" accept="image/*" multiple data-bulk="${col}"></label></div>`;
  }
  return `<div class="empty"><svg class="orb" viewBox="0 0 100 100" aria-hidden="true"><use href="#pl-${col}"/></svg><p>${esc(msg)}</p></div>`;
}

/* ---------- home ---------- */
function examInfo(d) {
  const s = d.site, days = daysTo(s.examDate), m = s.examMid, a = m ? daysTo(m.from) : 0, b = m ? daysTo(m.to) : 0;
  return { days, mid: m && b >= 0 && b < days ? { a: Math.max(0, a), b, label: m.label } : null };
}
const examText = d => `${fmtDate(d.site.examDate)}${d.site.examApprox ? ' تقريبًا، لأن الوزارة بعدها ما معلنة موعد السادس' : ''}. اسحب النقطة وشوف شكد يقصر الخط كل ما تأجّل.`;
function homeExam(d) {
  const news = activeNews(d), { days, mid } = examInfo(d);
  if (!news.length && !(days > 0)) return `<section class="hs hs-proof" data-ink="plain" data-days="${days}">${inkSvg()}<div class="wrap"><div class="home-proof">${proof(d)}</div></div></section>`;
  const months = [];
  if (days > 0) {
    const t0 = today(), end = toDate(d.site.examDate);
    for (let m = new Date(Date.UTC(t0.getUTCFullYear(), t0.getUTCMonth() + 1, 1)); m < end; m = new Date(Date.UTC(m.getUTCFullYear(), m.getUTCMonth() + 1, 1))) months.push({ at: Math.round((m - t0) / 864e5) / days, n: MONTHS[m.getUTCMonth()] });
  }
  return `<section class="hs hs-exam" data-ink="exam" data-days="${days}" aria-label="العد للامتحان">${inkSvg()}<div class="wrap">
${news.length ? `<div class="exam-news"><div class="sec-h"><h2>آخر الإعلانات</h2></div><div class="news">${news.slice(0, 3).map(n => `<article class="news-i"><span class="dot" aria-hidden="true"></span><div><h3>${esc(n.title)}${n.hidden ? ' <span class="tag">مخفي</span>' : ''}</h3>${n.body ? `<p>${esc(n.body)}</p>` : ''}${safeUrl(n.url) ? `<p><a href="${esc(safeUrl(n.url))}" target="_blank" rel="noopener">التفاصيل</a></p>` : ''}${n.date ? `<time datetime="${esc(n.date)}">${fmtDate(n.date)}</time>` : ''}</div></article>`).join('')}</div></div>` : ''}
${days > 0 ? `<p class="nojs exam-d">موعد الامتحان الوزاري: ${fmtDate(d.site.examDate)}${d.site.examApprox ? ' تقريبًا. الوزارة بعدها ما معلنة موعد السادس' : ''}.</p><div class="exam-t"><b class="exam-n" id="ex-n">${days}</b><div><h2><span id="ex-w">${dayWord(days)}</span> باقي ${d.site.examApprox ? 'تقريبًا ' : ''}على ${esc(d.site.examLabel || 'الامتحان')}</h2><p id="ex-m">${esc(examText(d))}</p></div></div>
<div class="ruler" id="ruler" style="--p:0">
<div class="rl-ticks" aria-hidden="true">${Array.from({ length: days + 1 }, (_, i) => `<i${i % 7 ? '' : ' class="w"'} style="--x:${(i / days).toFixed(4)}"></i>`).join('')}</div>
${months.map(m => `<span class="rl-m${m.at < .07 ? ' tight' : ''}" style="--x:${m.at.toFixed(4)}">${esc(m.n)}</span>`).join('')}
${mid ? `<span class="rl-mid" aria-hidden="true" style="--a:${(mid.a / days).toFixed(4)};--b:${((mid.b + 1) / days).toFixed(4)}"></span><p class="rl-mt" id="ex-mid" data-b="${mid.b}" style="--x:${((mid.a + mid.b + 1) / 2 / days).toFixed(4)}"><b>${esc(mid.label)}</b> ${esc(inDays(mid.a))}</p>` : ''}
<span class="rl-lost" aria-hidden="true"></span><span class="rl-end" aria-hidden="true"><svg viewBox="0 0 285.67 285.67"><use href="#e-icon"/></svg></span>
<span class="rl-dot" aria-hidden="true"></span>
<input type="range" id="ex-r" min="0" max="${days - 1}" value="0" step="1" aria-label="إذا تبدي بعد كم يوم" aria-valuetext="تبدي اليوم، باقي ${days} ${dayWord(days)}"></div>` : ''}
<div class="home-proof">${proof(d)}</div></div></section>`;
}
function homeCent(d, stus) {
  const seats = DOTS.length - 1, ph = stus.filter(x => imgSrc(x.img)).sort((a, b) => (rankNo(a) || 99) - (rankNo(b) || 99) || byAvg(a, b)).slice(0, seats);
  if (ph.length < 12) return '';
  const nr = stus.filter(x => x.rank).length, f = ph[0];
  return `<section class="hs hs-cent" data-ink="cent" aria-labelledby="h-cent">${inkSvg()}<div class="wrap">
<div class="cent-h"><div><h2 id="h-cent">الـ100 مو رقم،<br>هذوله هم.</h2><p>${nr ? `${nr} من طلاب ${esc(d.site.nick || 'الأستاذ')} طلعوا على العراق. ` : ''}${nm('seat')}</p></div>
<button class="who" id="who" type="button" data-act="view" data-col="stars" data-id="${esc(f.id)}">${whoHTML(f)}</button></div>
<div class="dots" id="dots" dir="ltr" role="group" aria-label="صور الأوائل على شكل رقم 100. تنقّل بالأسهم.">${DOTS.map(([r, c], i) => {
    const st = `style="--r:${r};--c:${c};--i:${i}"`, it = ph[i];
    if (i === DOTS.length - 1) return `<a class="dot you" ${st} href="${lk('contact', 'regf')}" data-goto="regf" aria-label="مكانك بالمية: سجّل ويانا"><span>إنت</span>${nm('flag', 'em')}</a>`;
    if (!it) return `<span class="dot off" ${st} aria-hidden="true"><svg viewBox="0 0 285.67 285.67"><use href="#e-icon"/></svg></span>`;
    return `<button class="dot" type="button" ${st} tabindex="${i ? -1 : 0}" data-act="view" data-col="stars" data-id="${esc(it.id)}" aria-label="${esc([it.name, it.rank, it.avg ? 'معدل ' + fmtAvg(it.avg) : ''].filter(Boolean).join('، '))}">${face(it.img, '(max-width:760px) 8vw, 80px')}</button>`;
  }).join('')}</div>
<div class="cent-f"><a class="more" href="${lk('stars')}">كل الأوائل${ic('left')}</a></div></div></section>`;
}
function homeLesson(d, fv) {
  if (!fv) return '';
  const fg = d.site.pill2, fig = fg && imgSrc(fg), url = ytUrl(fv);
  return `<section class="hs hs-lesson${fig ? ' has-fig' : ''}" data-ink="lesson" aria-labelledby="h-les">${inkSvg(3)}
<div class="wrap les"><div class="les-t"><p class="les-k">درس مميز${fv.dur ? `، ${esc(durTxt(fv.dur))}` : ''}</p><h2 id="h-les">${esc(fv.title)}</h2></div>
<a class="les-play" id="les-play" href="${esc(url)}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">${ic('play', 'f')}</a>
<div class="les-b"><a class="btn y" href="${esc(url)}" target="_blank" rel="noopener">${ic('play', 'f')}شاهد على يوتيوب</a><a class="more" href="${lk('lessons')}">كل الدروس${ic('left')}</a></div>
<p class="les-h"><span>الخط وتر، المسه يهتز.</span><button class="snd" type="button" data-act="snd" aria-pressed="false">${ic('mute')}<span>شغّل صوته</span></button></p></div>
${fig ? `<img class="les-fig" src="${esc(fig)}"${srcset(fg, '(max-width:699px) 87vw, (max-width:999px) 49vw, (max-width:1700px) 43vw, 33vw')} alt=""${fg.w ? ` width="${fg.w}" height="${fg.h}"` : ''} loading="lazy" decoding="async">` : ''}</section>`;
}
/* write your name: the same marker line passes through it on its way to the 100 */
const namerHTML = () => `<form class="namer" id="namer" novalidate><label class="sr" for="nm-in">اكتب اسمك الأول والأستاذ يكتبه بقلمه</label>
<span class="nm-f">${ic('edit')}<input id="nm-in" type="text" maxlength="18" placeholder="اكتب اسمك" autocomplete="given-name" enterkeyhint="go" spellcheck="false" aria-describedby="nm-err"><button type="submit">يكتبه الأستاذ</button></span>
<p class="nm-err" id="nm-err" role="alert"></p></form>
<div class="nm-acts" id="nm-acts" hidden><button class="btn g" type="button" data-act="card">${ic('share')}بطاقتك للستوري</button><button class="lnk" type="button" data-act="nm-edit">غيّر الاسم</button></div>`;
function pHome(d) {
  const im = d.site.hero, hp = im && imgSrc(im);
  const stars = listFor('stars').filter(i => !i.list), feat = stars.filter(s => s.featured), stus = stars.filter(isStu);
  const strip = (feat.length ? feat.filter(i => !isStu(i)) : stars.filter(i => !isStu(i))).slice(0, 6);
  const res = listFor('results'), rs = res.find(r => r.featured) || res[0];
  const vids = vis(d.videos), fv = vids.find(v => v.featured) || vids[0], books = vis(d.booklets);
  return `<section class="hero" data-ink="hero" aria-labelledby="h-home"><div class="sky"></div>${inkSvg(2)}
<div class="copy"><h1 id="h-home" tabindex="-1"><span class="sr">${esc(d.site.name)}</span><svg viewBox="0 0 480.64 73.23" aria-hidden="true"><use href="#e-word1"/></svg></h1>${d.site.nick ? `<p class="nick"><svg viewBox="0 0 285.67 285.67" aria-hidden="true"><use href="#e-icon"/></svg>${esc(d.site.nick)}</p>` : ''}
<div class="nm-space" id="nm-space"><p class="sr" id="nm-say" aria-live="polite"></p></div>
<p class="slogan">${mark100(d.site.slogan)}</p><p class="sub">${esc(d.site.sub)}</p>
<div class="ctas"><a class="btn y" data-mag href="${lk('contact', 'regf')}" data-goto="regf">سجّل ويانا</a><a class="btn g" href="${lk('stars')}">شوف الأوائل</a></div>${namerHTML()}</div>
<nav class="orr${hp ? ' has-fig' : ''}" id="orr" aria-label="صفحات الموقع كمنظومة شمسية"><svg class="orbits back" aria-hidden="true"></svg><div class="disc"></div><div class="glow"></div>
${hp ? `<span class="sunc" aria-hidden="true"></span><div class="sym" aria-hidden="true"></div><span class="fig"><img src="${esc(hp)}"${srcset(im, '(max-width:699px) 81vw, (max-width:1100px) 56vw, (max-width:1700px) 49vw, 41vw')} alt="${esc(d.site.name)} يكتب بالقلم على سبورة زجاجية" width="${im.w || ''}" height="${im.h || ''}" decoding="async" fetchpriority="high"></span><svg class="orbits front" aria-hidden="true"></svg>${d.site.heroFace && d.site.heroFace.tx ? '<span class="spark" aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M20 2C21.6 13.2 26.8 18.4 38 20 26.8 21.6 21.6 26.8 20 38 18.4 26.8 13.2 21.6 2 20 13.2 18.4 18.4 13.2 20 2Z"/></svg></span>' : ''}`
    : `<a class="sun" href="${lk('about')}" aria-label="عن الأستاذ"><svg viewBox="0 0 285.67 285.67" aria-hidden="true"><use href="#e-icon"/></svg></a>`}
${Object.keys(PL).map((k, i) => `<a class="pl" href="${lk(k)}" data-pl="${k}" style="--i:${i}"><span class="pb"><svg viewBox="0 0 100 100" aria-hidden="true"><use href="#pl-${k}"/></svg></span><span class="pll">${ROUTES[k]}</span></a>`).join('')}
${hp ? `<button class="pen-btn" id="pen-btn" type="button" data-act="pen" aria-pressed="false">${ic('edit')}<span>ارسم على السبورة</span></button>` : ''}</nav>
<canvas class="board" id="board" aria-hidden="true"></canvas></section>
${homeExam(d)}${homeCent(d, stus)}${homeHonor()}
${strip.length ? `<section class="hs" data-ink="plain">${inkSvg()}<div class="wrap"><div class="sec-h"><div><h2>ويا طلابه</h2><p>صور الأستاذ ويا طلابه الأوائل.</p></div><a class="more" href="${lk('stars')}">كل الأوائل${ic('left')}</a></div>${sampleNote('stars')}<div class="strip">${strip.map(capHTML).join('')}</div></div></section>` : ''}
${homeLesson(d, fv)}${homeResults(rs)}${homeBooks(d, books)}${ctaBand(d, true)}`;
}

/* ---------- lessons: the chapter is a line, every lecture is a bead on it ---------- */
const TRACKS = { ar: 'المنهج العربي', en: 'المتميزين' };
function courseHTML(d) {
  const all = vis(d.videos).filter(v => v.track), ts = Object.keys(TRACKS).filter(t => all.some(v => v.track === t)); if (!ts.length) return '';
  const t = ts.includes(UI.track) ? UI.track : ts[0], l = all.filter(v => v.track === t), hrs = Math.round(l.reduce((a, v) => a + secOf(v.dur), 0) / 3600);
  return `<section class="course" id="course" data-track="${t}" aria-labelledby="h-course"><div class="sec-h"><div><h2 id="h-course">${esc(l[0].group)}</h2><p>${cLes(l.length)}${hrs ? `، حوالي ${cnt(hrs, 'ساعة', 'ساعتين', 'ساعات', 'ساعة')} شرح` : ''}. امشي ويا الخط من أول محاضرة، ويوصل وياك لآخر درس فتحته.</p></div>
${ts.length > 1 ? `<div class="chips" role="group" aria-label="اختار المنهج">${ts.map(k => `<button class="chip" type="button" data-act="track" data-t="${k}" aria-pressed="${k === t}">${TRACKS[k]}</button>`).join('')}</div>` : ''}</div>
<div class="path" id="path"><svg class="ink ink-path" aria-hidden="true"><path class="ink-b"/><path class="ink-g"/><path class="ink-p"/></svg><ol>${l.map(v => { const en = /^[\x20-\x7e]+$/.test(v.title); return `<li><a href="${esc(ytUrl(v))}" target="_blank" rel="noopener" data-act="lec" data-id="${esc(v.id)}"><b class="bead">${esc(v.no || '')}</b><span class="lt-t"${en ? ' lang="en" dir="ltr"' : ''}>${esc(v.title)}</span>${v.dur ? `<small>${esc(durTxt(v.dur))}</small>` : ''}</a></li>`; }).join('')}</ol></div>
<p class="path-f" id="path-f" hidden><span></span><button class="lnk" type="button" data-act="lec-reset">ابدأ من جديد</button></p></section>`;
}
/* a list on the channel: one dot around the ring for every lesson in it */
function listCard(p) {
  const n = +p.count || 0, w = n ? Math.max(1.5, Math.min(8, 327 / n * .6)) : 0;
  return `<a class="plc" href="${esc(safeUrl(p.url))}" target="_blank" rel="noopener"><span class="plr"><svg viewBox="0 0 120 120" aria-hidden="true">${n ? `<circle cx="60" cy="60" r="52" pathLength="${n}" stroke-width="${w.toFixed(1)}" stroke-dasharray="0 1"/>` : ''}</svg><b>${n || ''}</b></span><span class="plt"><small>${esc(p.grade || '')}</small><strong>${esc(p.title)}</strong>${n ? `<span>${cLes(n)}</span>` : ''}</span></a>`;
}
function pLessons(d) {
  const yt = vis(d.links).find(l => l.kind === 'youtube' && safeUrl(l.url)), ytu = yt ? safeUrl(yt.url) : '';
  const vids = vis(d.videos), fv = vids.find(v => v.featured) || vids[0], promo = vids.find(v => /تعرّف/.test(v.group || '')), groups = [];
  vids.filter(v => v !== fv && v !== promo && !v.track).forEach(v => { const k = v.group || 'دروس أخرى'; let g = groups.find(x => x.k === k); if (!g) { g = { k, items: [] }; groups.push(g); } g.items.push(v); });
  const tg = vis(d.links).find(l => l.kind === 'telegram' && safeUrl(l.url)), lists = vis(d.playlists).filter(p => safeUrl(p.url));
  return phero('lessons', 'الدروس', 'شرح كامل على يوتيوب، ومجاني.', edBtns('videos', 'إضافة درس') ? `<div class="ctas">${edBtns('videos', 'إضافة درس')}</div>` : '') +
    `<section class="band"><div class="wrap">
${fv ? `<div class="feat">${vthumb(fv, 'bare')}<div class="ft"><h2>${esc(fv.title)}</h2>${fv.group ? `<p>${esc([fv.group, durTxt(fv.dur)].filter(Boolean).join('، '))}</p>` : ''}<a class="btn y" href="${esc(ytUrl(fv))}" target="_blank" rel="noopener">${ic('play', 'f')}شاهد على يوتيوب</a></div></div>` : ''}
${courseHTML(d)}
${groups.length ? `<div class="vgroups">${groups.map(g => `<div class="vg" style="--n:${Math.min(4, g.items.length)}"><div class="sec-h"><h2>${esc(g.k)}</h2></div><div class="vgrid">${g.items.map(v => vthumb(v)).join('')}</div></div>`).join('')}</div>` : ''}
${lists.length ? `<div class="lists"><div class="sec-h"><div><h2>كل المنهج على القناة</h2><p>كل نقطة بالمدار درس. اضغط على القائمة وتشتغل دروسها ورا بعض.</p></div></div><div class="plg">${lists.map(listCard).join('')}</div></div>` : ''}
${yt ? `<div class="chan">${d.site.avatar && imgSrc(d.site.avatar) ? `<img class="av av-img" src="${esc(imgAt(d.site.avatar, 192))}" alt="" width="96" height="96" loading="lazy">` : '<svg class="av" viewBox="0 0 285.67 285.67" aria-hidden="true"><use href="#e-icon"/></svg>'}<div><h2>${esc(d.site.name)}</h2><span class="hd"><bdi>${esc(handleOf(yt))}</bdi></span>${proof(d, false)}</div><div class="acts"><a class="btn y" href="${esc(ytu + (ytu.includes('?') ? '&' : '?') + 'sub_confirmation=1')}" target="_blank" rel="noopener">${ic('youtube')}اشترك بالقناة</a>${promo ? `<a class="btn g" href="${esc(ytUrl(promo))}" target="_blank" rel="noopener">${ic('play', 'f')}تعرّف على الأستاذ${promo.dur ? ` <small dir="ltr">${esc(promo.dur)}</small>` : ''}</a>` : ''}${tg ? `<a class="btn g" href="${esc(safeUrl(tg.url))}" target="_blank" rel="noopener">${ic('telegram')}الجديد على التلگرام</a>` : ''}</div></div>${d.site.statsNote ? `<p class="note">${esc(d.site.statsNote)}</p>` : ''}` : ''}
${!vids.length && !yt ? emptyHTML('lessons', 'الدروس راح تنضاف هنا.') : ''}</div></section>`;
}

/* ---------- about, contact, privacy, not found ---------- */
function pAbout(d) {
  const s = d.site, pills = [s.pill1, s.pill2, s.pill3, s.pill4];
  const strip = pills.some(p => p && imgSrc(p)) ? `<div class="vars">${pills.map((p, i) => `<figure class="vp v${i}" data-tilt><svg class="vl" viewBox="0 0 285.67 285.67" aria-hidden="true"><use href="#e-icon"/></svg>${p && imgSrc(p) ? imgTag(p, '', i === 0 ? s.name : '', '(max-width:699px) 47vw, (max-width:1500px) 23vw, 17vw') : ''}</figure>`).join('')}</div>` : '';
  const kv = (t, h) => `<div><h2>${t}</h2>${h}</div>`, pillsOf = (l, i) => `<div class="pills">${l.map(a => `<span class="pill">${i ? ic(i) : ''}${esc(a)}</span>`).join('')}</div>`;
  return phero('about', 'الأستاذ', `${s.full || s.name}، ${s.nick ? s.nick + '، ' : ''}مدرّس فيزياء السادس العلمي.`) +
    `<section class="band"><div class="wrap">${strip}<div class="about">
<p class="bio">${esc(s.bio)}</p><div class="kv">
${(s.grades || []).length ? kv('يدرّس', pillsOf(s.grades)) : ''}${(s.ytGrades || []).length ? kv('وشارح هم على يوتيوب', pillsOf(s.ytGrades, 'youtube')) : ''}
${(s.areas || []).length ? kv(esc(s.areasNote || 'الدوام'), pillsOf(s.areas, 'pin')) : ''}${(d.stats || []).length ? kv('بالأرقام', proof(d)) : ''}</div></div>
<div class="story" role="img" aria-label="الشعار: الطالب كوكب يدور حول الفكرة، والفكرة شمس">
<div class="side"><span class="el">${ic('stars')}الطالب</span><span class="el">${ic('ring')}الكوكب</span></div>
<svg class="mk" viewBox="0 0 285.67 285.67" aria-hidden="true"><use href="#e-icon"/></svg>
<div class="side y"><span class="el">${ic('sun')}الشمس</span><span class="el">${ic('idea')}الفكرة</span></div></div>
<p class="story-cap">بالشعار، الطالب كوكب يدور حول الفكرة، والفكرة شمس تضوّي طريقه.</p></div></section>`;
}
function pContact(d) {
  const links = vis(d.links).filter(l => safeUrl(l.url)), wa = waIntl(d.site.whatsapp), s = d.site;
  const err = id => `<em class="fe" id="${id}-e"></em>`;
  const reg = wa ? `<div class="reg"><form class="form" id="regf" novalidate><div class="sec-h"><div><h2>استفسر أو سجّل</h2><p>اختار شنو تريد، وتطلع رسالتك جاهزة على الواتساب.</p></div></div>
<div class="seg" role="radiogroup" aria-label="نوع الرسالة"><label><input type="radio" name="rg-kind" value="reg" checked><span>${ic('check')}تسجيل</span></label><label><input type="radio" name="rg-kind" value="ask"><span>${ic('chat')}استفسار</span></label></div>
<label class="fld"><span>الاسم الثلاثي</span><input class="inp" id="rg-name" name="name" autocomplete="name" maxlength="60" required aria-describedby="rg-name-e">${err('rg-name')}</label>
<label class="fld"><span>المنهج</span><select class="inp" id="rg-grade"><option>اعتيادي، المنهج العربي</option><option>متميزين، المنهج الإنكليزي</option><option>غير ذلك</option></select></label>
<label class="fld" id="rg-modef"><span>الدوام</span><select class="inp" id="rg-mode">${(s.areas || []).map(a => `<option>حضوري، ${esc(a)}</option>`).join('')}<option>إلكتروني، أونلاين</option></select></label>
<label class="fld"><span>رقم الهاتف، اختياري</span><input class="inp tel" id="rg-phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="07xx xxx xxxx" aria-describedby="rg-phone-e">${err('rg-phone')}</label>
<label class="fld"><span id="rg-notel">ملاحظة، إذا عندك</span><textarea class="inp" id="rg-note" maxlength="600" aria-describedby="rg-note-e"></textarea>${err('rg-note')}</label>
<p class="note">معلوماتك تبقى بهذا المتصفح لحد ما تسده، وما توصل للأستاذ إلا إذا إنت دزيت الرسالة. <a href="${lk('privacy')}">الخصوصية</a></p></form>
<div class="ticket"><div class="th"><svg viewBox="0 0 415.43 164.42" role="img" aria-label="عصام الشمري"><use href="#e-hlock"/></svg><span id="rg-kindl">رسالة تسجيل</span></div><pre id="rg-msg">مرحبا أستاذ عصام،
أريد أسجل ويا حضرتك بالفيزياء.

الاسم: …
المنهج: اعتيادي، المنهج العربي
الدوام: ${(s.areas || []).length ? `حضوري، ${esc(s.areas[0])}` : 'إلكتروني، أونلاين'}</pre>
<div class="acts"><a class="btn n" id="rg-send" href="https://wa.me/${wa}" target="_blank" rel="noopener">${ic('whatsapp')}افتحها بالواتساب</a><button class="btn ln" type="button" data-act="copy-msg">${ic('copy')}انسخ الرسالة</button></div>
<p class="rg-st" id="rg-st" role="status"></p><p class="note">توصل على الرقم <bdi class="lt nw">${esc(waLocal(wa))}</bdi></p></div></div>`
    : (editing() ? `<p class="banner" style="margin-top:40px">${ic('whatsapp')}ضيف رقم واتساب من «معلومات الأستاذ» حتى يطلع فورم التسجيل هنا.</p>` : '');
  return phero('contact', 'تواصل', 'حسابات الأستاذ الرسمية، والتسجيل، بمكان واحد.', edBtns('links', 'إضافة حساب') ? `<div class="ctas">${edBtns('links', 'إضافة حساب')}</div>` : '') +
    `<section class="band"><div class="wrap">${reg}
<div class="blk"><div class="sec-h"><h2>الحسابات الرسمية</h2></div><div class="lcards">${links.map(lcard).join('')}</div></div>
${(s.areas || []).length ? `<div class="blk"><div class="sec-h"><h2>${esc(s.areasNote || 'الدوام')}</h2></div><div class="where">${s.areas.map(a => `<a href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(a + ' بغداد')}" target="_blank" rel="noopener">${ic('pin')}<span><b>${esc(a)}</b><small>افتح بالخريطة</small></span>${ic('ext')}</a>`).join('')}</div></div>` : ''}
${vis(d.faq).length ? `<div class="faq blk"><div class="sec-h"><h2>أسئلة تتكرر</h2></div>${vis(d.faq).map(f => `<details><summary>${esc(f.q)}${ic('plus')}</summary><p>${esc(f.a)}</p></details>`).join('')}</div>` : ''}
</div></section>`;
}
function pPrivacy(d) {
  const wa = waIntl(d.site.whatsapp), ask = wa ? `https://wa.me/${wa}?text=${encodeURIComponent('مرحبا أستاذ عصام،\nأريد ينشال اسمي أو صورتي من الموقع.\n\nالاسم: ')}` : '';
  const b = (t, h) => `<section><h2>${t}</h2>${h}</section>`;
  return phero('privacy', 'الخصوصية', 'شنو يبقى بجهازك، وشنو يوصل للأستاذ.') + `<section class="band"><div class="wrap prv">
${b('يبقى بجهازك إنت', `<p>الاسم اللي تكتبه بالرئيسية، والدروس اللي فتحتها، ورسالة التسجيل قبل لا تدزها. الموقع ما يرسلها لأي مكان، ورسالة التسجيل تنمسح من تسد الصفحة.</p><p><button class="btn g" type="button" data-act="wipe">${ic('trash')}امسحها من هذا الجهاز</button></p>`)}
${b('يوصل للأستاذ', '<p>بس الرسالة اللي إنت تضغط إرسال عليها داخل الواتساب. الموقع يجهّزها، وما يرسلها بدالك.</p>')}
${b('ماكو بالموقع', '<p>ماكو حساب ولا كلمة سر، ولا إعلانات، ولا برامج تتبع أو إحصاء.</p>')}
${b('مواقع ثانية', '<p>يوتيوب وتلگرام وواتساب وباقي الحسابات والخريطة تنفتح بمواقعها، وعدها سياساتها. وشركة الاستضافة Render يوصلها عنوان الإنترنت ونوع المتصفح حتى تفتح لك الصفحة، مثل أي موقع.</p>')}
${b('أسماء وصور الطلاب', `<p>منقولة من القوائم اللي نشرها الأستاذ. وصفحات الأوائل والنتائج ولوحة التميز طالبين من محركات البحث ما تعرضها.</p>${ask ? `<p>تريد اسمك أو صورتك تنشال؟ <a href="${esc(ask)}" target="_blank" rel="noopener">راسل الأستاذ على الواتساب</a>.</p>` : ''}`)}
<p class="note">آخر تحديث: ${fmtDate('2026-12-27')}</p></div></section>`;
}
const pLost = () => `<section class="lost" aria-labelledby="h-lost"><div class="sky"></div><svg class="ink ink-lost" aria-hidden="true"><path class="ink-g"/><path class="ink-p"/></svg>
<div class="lost-in"><h1 id="h-lost" tabindex="-1">هاي الصفحة طلعت من المدار</h1><p>الرابط تغيّر أو مكتوب غلط. كل شي بعده بمكانه، اختار كوكب وارجع.</p>
<a class="btn y" href="${lk('home')}">ارجع للرئيسية</a>
<nav class="lost-nav" aria-label="كواكب ترجّعك">${['stars', 'results', 'lessons', 'booklets', 'about', 'contact'].map(k => `<a href="${lk(k)}"><svg viewBox="0 0 100 100" aria-hidden="true"><use href="#pl-${k}"/></svg><span>${ROUTES[k]}</span></a>`).join('')}</nav></div></section>`;

const PAGES = { home: pHome, stars: pStars, results: pResults, honor: pHonor, lessons: pLessons, booklets: pBooklets, about: pAbout, contact: pContact, privacy: pPrivacy, lost: pLost };

/* ---------- shell ---------- */
function footerHTML(d) {
  const wa = waIntl(d.site.whatsapp), credit = safeUrl(d.site.credit), y = new Date().getFullYear();
  return `<div class="wrap"><div class="ft-top">
<div class="ft-brand"><svg viewBox="0 0 156.28 195.54" role="img" aria-label="${esc(d.site.name)}"><use href="#e-vlock"/></svg><p>${esc(d.site.slogan)}</p>${d.site.nick ? `<p class="ft-nick">${esc(d.site.nick)}</p>` : ''}</div>
<nav class="ft-col" aria-label="صفحات الموقع"><h2>الصفحات</h2>${NAV.filter(k => k !== 'home').map(k => `<a href="${lk(k)}">${ROUTES[k]}</a>`).join('')}</nav>
<div class="ft-col"><h2>حسابات الأستاذ</h2><div class="soc">${socials(d)}</div>${wa ? `<a class="ft-wa" href="https://wa.me/${wa}" target="_blank" rel="noopener">${ic('whatsapp')}<bdi class="lt">${esc(waLocal(wa))}</bdi></a>` : ''}</div></div>
<div class="credit"><svg class="se" viewBox="0 0 141.66 40" role="img" aria-label="SPACE EYE"><use href="#se-lock-h"/></svg><p><b>تصميم وبرمجة SPACE EYE</b><br>جميع حقوق التصميم والبرمجة محفوظة لـ <span class="nw">SPACE EYE © <span data-yr>${y}</span></span></p>${credit ? `<a class="btn g sm" href="${esc(credit)}" target="_blank" rel="noopener">موقع SPACE EYE${ic('ext')}</a>` : ''}</div>
<div class="ft-bot"><span>© <span data-yr>${y}</span> ${esc(d.site.name)}</span><a href="${lk('privacy')}">الخصوصية</a><span class="en">Produced by SPACE EYE Group</span></div></div>`;
}
const cur = (k, r) => k === r ? ' aria-current="page"' : '';
function shellHTML(r = 'home', main = '', foot = '', soc = '') {
  const I = { home: 'home', stars: 'stars', results: 'results', lessons: 'lessons', honor: 'star', booklets: 'book', about: 'user', contact: 'chat' };
  return `<a class="sr skip" href="#main" data-act="skip">تخطَّ للمحتوى</a>
<header class="nav" id="nav"><a class="brand" href="${lk('home')}" aria-label="الأستاذ عصام الشمري، الرئيسية"><svg viewBox="0 0 415.43 164.42" aria-hidden="true"><use href="#e-hlock"/></svg></a>
<nav class="links" aria-label="الصفحات">${NAV.map(k => `<a href="${lk(k)}" data-r="${k}"${cur(k, r)}>${ROUTES[k]}</a>`).join('')}</nav>
<a class="btn g nav-cta" href="${lk('contact', 'regf')}" data-goto="regf">سجّل ويانا</a></header>
<main id="main" tabindex="-1">${main}</main><footer class="foot" id="foot">${foot}</footer>
<nav class="tabs" id="tabs" aria-label="التنقل">${['home', 'stars', 'results', 'lessons'].map(k => `<a href="${lk(k)}" data-r="${k}"${cur(k, r)}>${ic(I[k])}<span>${ROUTES[k]}</span></a>`).join('')}<button type="button" data-act="menu" aria-controls="menu" aria-expanded="false" aria-haspopup="dialog"${MORE.includes(r) ? ' aria-current="page"' : ''}>${ic('more')}<span>المزيد</span></button></nav>
<div class="scrim" id="scrim" data-act="menu-close"></div>
<div class="sheet-menu" id="menu" role="dialog" aria-modal="true" aria-label="باقي الصفحات"><nav aria-label="باقي الصفحات">${MORE.map(k => `<a href="${lk(k)}" data-r="${k}"${cur(k, r)}>${ic(I[k])}${ROUTES[k]}</a>`).join('')}</nav><div class="soc" id="menu-soc">${soc}</div></div>
<div class="vw" id="vw" role="dialog" aria-modal="true" aria-label="عارض الصور" hidden><div class="vw-top"><span class="ct" id="vw-ct" aria-live="polite"></span><label class="jump" id="vw-jump" hidden><span>روح لصفحة</span><input type="number" inputmode="numeric" min="1" enterkeyhint="go" placeholder="رقم"></label><div class="gp"><button class="ib" type="button" data-vw="zin" aria-label="كبّر">${ic('zin')}</button><button class="ib" type="button" data-vw="zout" aria-label="صغّر">${ic('zout')}</button><button class="ib" type="button" data-vw="close" aria-label="سكّر">${ic('x')}</button></div></div>
<div class="vw-stage" id="vw-stage"><img id="vw-img" alt="" draggable="false"><button class="ib vw-nav prev" type="button" data-vw="prev" aria-label="السابقة">${ic('right')}</button><button class="ib vw-nav next" type="button" data-vw="next" aria-label="التالية">${ic('left')}</button></div><div class="vw-cap" id="vw-cap"></div></div>
<div class="toast" id="toast" role="status" aria-live="polite"></div>`;
}
