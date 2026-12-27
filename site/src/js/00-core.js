const D = document, W = window, ROOT = D.documentElement;

const $ = (s, r = D) => r.querySelector(s);
const $$ = (s, r = D) => Array.from(r.querySelectorAll(s));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const RM = W.matchMedia('(prefers-reduced-motion: reduce)');
const mq = q => W.matchMedia(q).matches;
const uid = () => Math.random().toString(36).slice(2, 9);
const clone = o => JSON.parse(JSON.stringify(o));
const box = area => ({
  get(k) { try { return JSON.parse(W[area].getItem(k)); } catch (e) { return null; } },
  set(k, v) { try { W[area].setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } },
  del(k) { try { W[area].removeItem(k); } catch (e) { /* storage unavailable */ } }
});
const store = box('localStorage'), sess = box('sessionStorage');
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + '.' + s.length; };
const ic = (n, cls = '') => `<svg class="ic ${cls}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const safeUrl = u => { const s = String(u || '').trim(); return /^https?:\/\//i.test(s) ? s : ''; };
const f1 = n => n.toFixed(1);
const clamp = (a, x, b) => Math.max(a, Math.min(b, x));
const MONTHS = ['كانون الثاني', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران', 'تموز', 'آب', 'أيلول', 'تشرين الأول', 'تشرين الثاني', 'كانون الأول'];
const fmtDate = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? `${+m[3]} ${MONTHS[+m[2] - 1]} ${m[1]}` : ''; };
/* days are counted on the calendar in UTC, so a clock change never adds or drops one */
const today = () => { const t = new Date(); return new Date(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate())); };
const toDate = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null; };
const daysTo = s => { const d = toDate(s); return d ? Math.round((d - today()) / 864e5) : 0; };
/* the page scales with rem on very wide screens; the drawings are laid out in 16px units and multiplied by this */
const unit = () => (parseFloat(getComputedStyle(ROOT).fontSize) || 16) / 16;
const navH = () => { const n = $('#nav'); return n ? n.offsetHeight : 76; };
