// One source, two outputs:
//   dist/site/       the public website (Render): real addresses, ready-made HTML, hashed files, no editor code
//   dist/artifact/   the single-file editable copy (Claude artifact): #addresses and the editor panel
import { transform } from 'esbuild';
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import crypto from 'node:crypto';
const SITE = 'esam-alshammari.onrender.com', ORIGIN = 'https://' + SITE, ROOT = import.meta.dirname, REPO = process.env.REPO || path.join(ROOT, '..', '..', 'esam-site');
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), rb = f => fs.readFileSync(path.join(ROOT, f));
const sha = b => crypto.createHash('sha256').update(b).digest('hex').slice(0, 8);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const DATA = JSON.parse(rd('src/data.json')), IMGV = JSON.parse(rd('src/imgv.json')), PEN = rd('src/pen.json').trim();
const js = f => rd('src/js/' + f), all = fs.readdirSync(path.join(ROOT, 'src/js')).filter(f => /^\d/.test(f)).sort();

/* ---- styles: px -> rem (hairlines stay px), svh with a vh fallback ---- */
const remify = css => css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(@media[^{]*\{)|(url\((?:"[^"]*"|[^)]*)\))|(-?\d*\.?\d+)px\b/g, (m, at, url, n) => (at || url) ? m : Math.abs(+n) <= 1.6 ? m : `${+(n / 16).toFixed(4)}rem`);
const vhBack = css => css.replace(/([;{])\s*((?:min-|max-)?height|top|bottom):([^;{}]*?\d(?:svh)[^;{}]*)/g, (m, a, p, v) => `${a}${p}:${v.replace(/svh/g, 'vh')};${p}:${v}`);
const stars = () => { let s = 20261122; const r = () => (s = s * 16807 % 2147483647) / 2147483647; let c = ''; for (let i = 0; i < 90; i++) { const x = (r() * 640).toFixed(1), y = (r() * 640).toFixed(1), big = r() < .07, rad = big ? (1.2 + r() * .7).toFixed(2) : (r() * .75 + .3).toFixed(2), o = (r() * .55 + .25).toFixed(2), col = r() < .12 ? '#FCD904' : '#FFFFFF'; c += `<circle cx='${x}' cy='${y}' r='${rad}' fill='${col}' fill-opacity='${o}'/>`; } return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='640' height='640'>${c}</svg>`).replace(/'/g, '%27')}")`; };
const AR = 'U+600-6FF,U+2010,U+FD3E-FD3F', LA = 'U+20-7E,U+A0-FF,U+131,U+152-153,U+2BB-2BC,U+2C6,U+2DA,U+2DC,U+2013-2014,U+2018-201A,U+201C-201E,U+2022,U+2026,U+2039-203A,U+2044,U+2122,U+2212';
const face = (u, r) => `@font-face{font-family:"Readex Pro";font-style:normal;font-weight:160 700;font-display:swap;src:url(${u}) format("woff2");unicode-range:${r}}`;
const cssSrc = ed => ['app.css', '20-lessons.css', '30-name.css', '40-pages.css', ...(ed ? ['editor.css'] : []), '90-screens.css', '95-nojs.css'].map(f => rd('src/css/' + f)).join('\n');
const style = async (ed, ar, la) => (await transform(face(ar, AR) + face(la, LA) + vhBack(remify(cssSrc(ed))) + `.sky::before{background-image:${stars()}}`, { loader: 'css', minify: true, charset: 'utf8', target: ['chrome100', 'safari15', 'firefox110'] })).code.trim();

/* ---- scripts ---- */
const code = (ed, extra = '') => `'use strict';\n${extra}${js('_const.js')}${all.filter(f => ed || !/^(05|90)-/.test(f)).map(js).join('')}`;
const pack = async (src, define) => (await transform(src, { loader: 'js', minify: true, charset: 'utf8', target: ['es2020', 'chrome100', 'safari15', 'firefox110'], format: 'iife', treeShaking: true, define })).code.trim();

/* ---- the same templates, run here to write ready pages ---- */
function templates(paths) {
  const el = { classList: { add() {}, toggle() {}, contains: () => false }, style: { setProperty() {} } };
  const ctx = { SITE_DATA: DATA, IMGV, console, location: { origin: ORIGIN, pathname: '/', hash: '' }, navigator: {}, URL, encodeURIComponent, decodeURIComponent };
  ctx.document = { documentElement: el, querySelector: () => null, querySelectorAll: () => [], head: {} }; ctx.window = { matchMedia: () => ({ matches: false }), localStorage: null, sessionStorage: null }; vm.createContext(ctx);
  const parts = ['_const.js', '00-core.js', '01-data.js', '02-icons.js', '20-tpl.js', '21-pages.js'].map(js).join('\n').replace(/__PATHS__/g, String(paths)).replace(/__EDITOR__/g, 'false');
  return vm.runInContext(`(() => { ${parts}\n return { PAGES, PAGE_META, sprite, shellHTML, footerHTML, socials, PUB, ROUTES, LOGO }; })()`, ctx);
}
const T = templates(true), OUT = path.join(ROOT, 'dist/site'), ART = path.join(ROOT, 'dist/artifact');
fs.rmSync(path.join(ROOT, 'dist'), { recursive: true, force: true }); fs.mkdirSync(OUT + '/assets', { recursive: true }); fs.mkdirSync(ART, { recursive: true });
const put = (n, b) => { const p = path.join(OUT, n); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, b); return b.length; };
const asset = (n, b) => { const e = path.extname(n), f = `assets/${path.basename(n, e)}.${sha(b)}${e}`; put(f, b); return '/' + f; };

const ar = asset('readex-ar.woff2', rb('src/readex-ar.woff2')), la = asset('readex-la.woff2', rb('src/readex-la.woff2')), pen = asset('pen.json', PEN);
const css = asset('app.css', await style(false, ar, la));
const lit = o => JSON.stringify(o).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const dat = asset('data.js', `var SITE_DATA=${lit(DATA)},IMGV=${lit(IMGV)};`);
const app = asset('app.js', await pack(code(false), { __EDITOR__: 'false', __PATHS__: 'true', __PEN_URL__: JSON.stringify(pen), __SITE__: JSON.stringify(SITE), __SHELL__: '""' }));

/* runs before the first paint so nothing jumps: is this a repeat visit, is there a name on this device */
const EARLY = `(function(r){r.classList.add('js');try{if(sessionStorage.getItem('esam-intro'))r.classList.add('seen');if(localStorage.getItem('esam-site-name-v1'))r.classList.add('named')}catch(e){}})(document.documentElement)`;
const cspHash = s => `'sha256-${crypto.createHash('sha256').update(s).digest('base64')}'`;
const CSP = `default-src 'none';script-src 'self' ${cspHash(EARLY)};style-src 'self' 'unsafe-inline';img-src 'self' data: blob:;font-src 'self';connect-src 'self';manifest-src 'self';worker-src 'self';base-uri 'none';form-action 'none'`;
const s = DATA.site, META = T.PAGE_META(DATA), at = r => r === 'home' ? '/' : `/${r}/`;
const same = DATA.links.filter(l => !l.hidden && l.kind !== 'whatsapp').map(l => l.url);
const LD = {
  home: { '@context': 'https://schema.org', '@graph': [{ '@type': 'WebSite', name: s.name, url: ORIGIN + '/', inLanguage: 'ar-IQ' }, { '@type': 'Person', '@id': ORIGIN + '/#esam', name: s.full, alternateName: [s.name, s.nick], jobTitle: 'مدرّس فيزياء', url: ORIGIN + '/', image: ORIGIN + '/og/home.jpg', sameAs: same }] },
  about: { '@context': 'https://schema.org', '@type': 'ProfilePage', mainEntity: { '@type': 'Person', '@id': ORIGIN + '/#esam', name: s.full, alternateName: [s.name, s.nick], jobTitle: 'مدرّس فيزياء', description: s.bio, sameAs: same } },
  contact: { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: DATA.faq.filter(f => !f.hidden).map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }
};
const minHTML = h => h.replace(/>\n+</g, '><').replace(/\n{2,}/g, '\n');
function page(r) {
  const lost = r === 'lost', m = lost ? { t: `الصفحة مو موجودة | ${s.name}`, d: 'هذا الرابط مو موجود بالموقع.', x: 1 } : META[r], og = `${ORIGIN}/og/${fs.existsSync(path.join(ROOT, `public/og/${r}.jpg`)) ? r : 'home'}.jpg`, url = ORIGIN + at(r);
  const main = T.PAGES[r](DATA), shell = T.shellHTML(r, main, T.footerHTML(DATA), T.socials(DATA)).replace('<main id="main"', `<main id="main" data-page="${r}"`);
  return minHTML(`<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<title>${esc(m.t)}</title>
<meta name="description" content="${esc(m.d)}">
<meta name="robots" content="${m.x ? 'noindex, follow' : 'index, follow'}">
${lost ? '' : `<link rel="canonical" href="${url}">`}
<meta name="theme-color" content="#052046">
<meta name="color-scheme" content="dark">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="format-detection" content="telephone=no">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/icon-192.png" type="image/png" sizes="192x192"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/manifest.json">
${lost ? '' : `<meta property="og:type" content="website"><meta property="og:site_name" content="${esc(s.name)}"><meta property="og:locale" content="ar_IQ"><meta property="og:title" content="${esc(m.t)}"><meta property="og:description" content="${esc(m.d)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(m.t)}"><meta name="twitter:card" content="summary_large_image">`}
<script>${EARLY}</script>
<link rel="preload" href="${ar}" as="font" type="font/woff2" crossorigin><link rel="preload" href="${la}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${css}">
<script src="${dat}" defer></script><script src="${app}" defer></script>
${LD[r] ? `<script type="application/ld+json">${lit(LD[r])}</script>` : ''}
</head>
<body>
${T.sprite()}
<div id="app">${shell}</div>
</body>
</html>
`);
}
const size = {};
for (const r of [...Object.keys(T.ROUTES)]) size[r] = put(r === 'home' ? 'index.html' : `${r}/index.html`, page(r));
put('404.html', page('lost'));
const pub = ['home', 'lessons', 'booklets', 'about', 'contact', 'privacy'], day = new Date().toISOString().slice(0, 10);
put('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pub.map(r => `<url><loc>${ORIGIN}${at(r)}</loc><lastmod>${day}</lastmod></url>`).join('\n')}\n</urlset>\n`);
put('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`);
put('manifest.json', JSON.stringify({ name: `${s.name}، ${s.nick}`, short_name: 'عصام الشمري', description: s.desc, lang: 'ar', dir: 'rtl', start_url: '/', scope: '/', display: 'standalone', background_color: '#052046', theme_color: '#052046', icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }));
put('assets/OFL.txt', rb('src/OFL.txt'));
put('sw.js', rd('src/sw.js').replace('__V__', sha(css + app + dat)).replace('__CORE__', JSON.stringify(['/', css, dat, app, ar, la])));
/* pictures: the originals from the repository plus the smaller copies */
const cp = (from, to) => { for (const e of fs.readdirSync(from, { withFileTypes: true })) { const a = path.join(from, e.name), b = path.join(to, e.name); if (e.isDirectory()) { fs.mkdirSync(b, { recursive: true }); cp(a, b); } else fs.copyFileSync(a, b); } };
fs.mkdirSync(OUT + '/img', { recursive: true }); cp(path.join(REPO, 'img'), OUT + '/img'); cp(path.join(ROOT, 'public'), OUT);
if (fs.existsSync(path.join(REPO, 'render.yaml'))) fs.copyFileSync(path.join(REPO, 'render.yaml'), OUT + '/render.yaml');

/* ---- the editable copy ---- */
const b64 = f => 'data:font/woff2;base64,' + rb(f).toString('base64');
const ART_IDS = fs.existsSync(path.join(ROOT, 'src/artifact-ids.json')) ? JSON.parse(rd('src/artifact-ids.json')) : null;
const swap = o => Array.isArray(o) ? o.map(swap) : o && typeof o === 'object' ? (typeof o.src === 'string' && o.src.startsWith('img/') && ART_IDS && ART_IDS[o.src] ? { id: ART_IDS[o.src], ...swap({ ...o, src: undefined }) } : Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined).map(([k, v]) => [k, swap(v)]))) : o;
const icon = encodeURIComponent(rd('public/favicon.svg')).replace(/'/g, '%27');
const SHELL = `<!DOCTYPE html>\n<html lang="ar" dir="rtl">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<title>%%TITLE%%</title>\n<meta name="claude:search" content="موقع عربي لمدرّس فيزياء السادس العلمي، نسخة التعديل. واجهة كحلية وصفراء بصورة الأستاذ يكتب على سبورة زجاجية، وخط أصفر واحد يمشي بكل الصفحة. بيه صفحات الأوائل والنتائج ولوحة التميز والدروس والملازم والتواصل، ولوحة تعديل تضيف طلاب ودروس وإعلانات وتنشرها.">\n<meta name="description" content="%%DESC%%">\n<meta name="theme-color" content="#052046">\n<link rel="icon" href="data:image/svg+xml,${icon}">\n<style id="app-css">%%CSS%%</style>\n</head>\n<body>\n<div id="app"><noscript><p style="padding:24px;color:#fff;background:#052046;font:18px/1.7 sans-serif">هذه نسخة التعديل، وتحتاج تشغيل JavaScript بالمتصفح.</p></noscript></div>\n<script type="application/json" id="site-data">%%DATA%%</script>\n<script id="app-js">%%JS%%</script>\n</body>\n</html>\n`;
const acss = await style(true, b64('src/readex-ar.woff2'), b64('src/readex-la.woff2'));
const ajs = (await pack(code(true, `const PEN_INLINE=${PEN};\n`), { __EDITOR__: 'true', __PATHS__: 'false', __PEN_URL__: '""', __SITE__: JSON.stringify(SITE), __SHELL__: JSON.stringify(SHELL) })).replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');
fs.writeFileSync(ART + '/index.html', SHELL.replace('%%TITLE%%', () => esc(`${s.name}، ${s.nick}`)).replace('%%DESC%%', () => esc(s.desc)).replace('%%CSS%%', () => acss).replace('%%DATA%%', () => lit(ART_IDS ? swap(DATA) : DATA)).replace('%%JS%%', () => ajs));

const kb = f => (fs.statSync(path.join(OUT, f)).size / 1024).toFixed(1);
import('node:zlib').then(z => { const br = f => (z.brotliCompressSync(fs.readFileSync(path.join(OUT, f))).length / 1024).toFixed(1); for (const f of ['index.html', 'stars/index.html', 'results/index.html', 'lessons/index.html', css.slice(1), app.slice(1), dat.slice(1), pen.slice(1)]) console.log(f.padEnd(34), kb(f).padStart(7), 'KB  br', br(f)); console.log('artifact', (fs.statSync(ART + '/index.html').size / 1024).toFixed(0), 'KB'); });
