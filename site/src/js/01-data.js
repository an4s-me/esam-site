/* ---------- data ---------- */
const PUB = typeof SITE_DATA !== 'undefined' ? SITE_DATA : JSON.parse($('#site-data').textContent);
const PUBSIG = __EDITOR__ ? hash(JSON.stringify(PUB)) : '';
const DKEY = 'esam-site-draft-v1', TKEY = 'esam-site-trash-v1', RKEY = 'esam-site-reg-v2', NKEY = 'esam-site-name-v1';

const ROUTES = { home: 'الرئيسية', stars: 'الأوائل', results: 'النتائج', honor: 'لوحة التميز', lessons: 'الدروس', booklets: 'الملازم', about: 'الأستاذ', contact: 'تواصل', privacy: 'الخصوصية' };
const NAV = ['home', 'stars', 'results', 'honor', 'lessons', 'booklets', 'about', 'contact'];
const MORE = ['honor', 'booklets', 'about', 'contact'];
/* one page, two homes: real addresses on the website, #addresses inside the editable copy */
const lk = (r, at = '') => __PATHS__ ? (r === 'home' ? '/' : `/${r}/`) + (at ? '#' + at : '') : '#' + r;
const routeIn = u => { if (__PATHS__) { const p = u.pathname.replace(/index\.html$/, '').replace(/^\/|\/$/g, ''); return p === '' ? 'home' : ROUTES[p] && p !== 'home' ? p : ''; } const h = decodeURIComponent(u.hash.slice(1)); return ROUTES[h] ? h : 'home'; };
const LINK_KINDS = { youtube: 'يوتيوب', telegram: 'تلگرام', instagram: 'انستغرام', tiktok: 'تيك توك', facebook: 'فيسبوك', whatsapp: 'واتساب', phone: 'هاتف', app: 'تطبيق', website: 'موقع' };
const KIND_ICON = { youtube: 'youtube', telegram: 'telegram', instagram: 'instagram', tiktok: 'tiktok', facebook: 'facebook', whatsapp: 'whatsapp', phone: 'phone', app: 'app', website: 'link' };

const UI = { yStars: 'all', yResults: 'all', yMag: 'all', hMonth: '', track: 'ar', vt: null, name: '' };
const ED = { on: false, art: null, assets: null, draft: null, hist: [], trash: [], ops: 0, samples: true, visitor: false, tab: 'stars', form: null, busy: false, stale: null };

const data = () => (__EDITOR__ && ED.on ? ED.draft : PUB);
const editing = () => __EDITOR__ && ED.on && !ED.visitor;
const vis = list => (list || []).filter(it => editing() || !it.hidden);
const pic = u => __PATHS__ && u.startsWith('img/') ? '/' + u : u;
const imgSrc = im => (im && (im.src ? pic(im.src) : im.id ? '/_blob/' + im.id : '')) || '';
/* smaller copies made at build time: IMGV['img/hero.webp'] = [[720,'img/v/hero-720.webp'], …] */
const imgAt = (im, w) => { const v = im && typeof IMGV !== 'undefined' && IMGV[im.src]; if (!v) return imgSrc(im); const f = v.find(x => x[0] >= w); return f ? pic(f[1]) : imgSrc(im); };
/* above 1800px the whole page grows with the screen, so a size given in px grows with it */
const wideSizes = s => s.replace(/(\d+)px$/, (m, n) => `(min-width:1800px) calc(${(n * .04875).toFixed(1)}vw + ${Math.round(n * .125)}px), ${m}`);
const srcset = (im, sizes) => { const v = im && typeof IMGV !== 'undefined' && IMGV[im.src]; return v ? ` srcset="${v.map(x => `${esc(pic(x[1]))} ${x[0]}w`).join(', ')}, ${esc(imgSrc(im))} ${im.w}w" sizes="${wideSizes(sizes)}"` : ''; };
const years = list => Array.from(new Set(list.map(i => String(i.year || '')).filter(Boolean))).sort((a, b) => b - a);
const waIntl = n => { let d = String(n || '').replace(/\D/g, ''); if (!d) return ''; if (d.startsWith('00')) d = d.slice(2); if (d.startsWith('0')) d = '964' + d.slice(1); if (!d.startsWith('964') && d.length === 10) d = '964' + d; return d; };
const waLocal = n => { const d = waIntl(n); if (!d) return ''; const l = '0' + d.slice(3); return l.replace(/^(\d{4})(\d{3})(\d+)$/, '$1 $2 $3'); };
const ytId = u => { const s = String(u || '').trim(); if (/^[\w-]{11}$/.test(s)) return s; const m = s.match(/(?:v=|youtu\.be\/|shorts\/|live\/|embed\/)([\w-]{11})/); return m ? m[1] : ''; };
const ytUrl = v => { const id = ytId(v.url); return id ? 'https://www.youtube.com/watch?v=' + id + (v.list ? '&list=' + encodeURIComponent(v.list) : '') : safeUrl(v.url); };
const handleOf = l => {
  const u = safeUrl(l.url); if (!u) return '';
  if (l.kind === 'whatsapp') { const m = u.match(/wa\.me\/(\d+)/); return m ? waLocal(m[1]) : ''; }
  const m = u.match(/(?:youtube\.com\/|tiktok\.com\/|instagram\.com\/|t\.me\/|facebook\.com\/)(@?[\w.\-]+)/i);
  if (m) return '@' + m[1].replace(/^@/, '');
  return u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
};
const activeNews = d => vis(d.news).filter(n => { if (editing()) return true; const u = toDate(n.until); return !u || u >= today(); }).sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || String(b.date || '').localeCompare(String(a.date || '')));
/* the visitor's own name (kept on the device only) goes into a few lines of the page */
const NM = {
  seat: n => n ? `وبالرقم مكان واحد بعده فارغ، إلك يا ${n}.` : 'وبالرقم مكان واحد بعده فارغ، إلك.',
  cta: n => n ? `${n}، مكانك بين الأوائل يبدي من هنا.` : 'مكانك بين الأوائل يبدي من هنا.',
  slot: n => n ? `${n}، اسمك هنا؟` : 'اسمك هنا؟',
  hello: n => n ? `هلا ${n}` : 'هلا بيك',
  flag: n => n || 'مكانك'
};
const nm = (k, tag = 'span') => `<${tag} data-nm="${k}">${esc(NM[k](UI.name))}</${tag}>`;

/* titles and descriptions of the pages, for search engines, sharing and the browser tab */
const PAGE_META = d => {
  const s = d.site, n = s.name, k = s.nick || 'ظاهرة الفيزياء', c = (d.videos || []).filter(v => !v.hidden && v.track === 'ar').length;
  return {
    home: { t: `${n}، ${k}`, d: s.desc || '' },
    stars: { t: `أوائل ${k} | ${n}`, d: `طلاب ${k} الأوائل دفعة بعد دفعة: اللي طلعوا على العراق، ودرجات الفيزياء من الـ100.`, x: 1 },
    results: { t: `نتائج الطلاب بالفيزياء | ${n}`, d: `درجات طلاب ${n} بالفيزياء لكل سنة، ويا القوائم الأصلية مثل ما نشرها الأستاذ.`, x: 1 },
    honor: { t: `لوحة التميز الشهرية | ${n}`, d: `كل شهر، أفضل طلاب ${k} بأسمائهم على لوحة التميز.`, x: 1 },
    lessons: { t: `دروس فيزياء السادس 2027 مجانًا | ${n}`, d: `شرح فيزياء السادس العلمي 2027 محاضرة محاضرة على يوتيوب${c ? ` (${c} درس للفصل الأول)` : ''}، للمنهج العربي والمتميزين، ومراجعات ومسائل وزارية.` },
    booklets: { t: `ملازم ومجلات الفيزياء 2027 | ${n}`, d: 'ملازم فيزياء السادس العلمي طبعة 2027 ومجلات الفيزياء من الأول المتوسط للخامس الإعدادي، تتصفح صفحات منها قبل لا تطلبها.' },
    about: { t: `عن ${n} | ${k}`, d: `${s.full}، مدرّس فيزياء السادس العلمي في بغداد للمنهج العربي والمتميزين، ودوامه الحضوري بمعهد مارينا في زيونة.` },
    contact: { t: `التسجيل والتواصل | ${n}`, d: `سجّل أو استفسر من ${n} على الواتساب، وحساباته الرسمية ومكان الدوام الحضوري بزيونة.` },
    privacy: { t: `الخصوصية | ${n}`, d: 'شنو يحفظ الموقع وشنو ما يحفظ: اسمك ورسالتك يبقون بجهازك.' }
  };
};
