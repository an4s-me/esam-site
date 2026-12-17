// اسأل الظاهرة: students send questions (text + images) per course link;
// the admin reads them by course, answers on the YouTube live or replies in the student's inbox.
import express from 'express';
import pg from 'pg';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import QRCode from 'qrcode';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const PORT = +process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const SECRET = process.env.SESSION_SECRET || '';
const SCHEMA = (process.env.PGSCHEMA || 'ask').replace(/[^a-z_]/g, '') || 'ask';
const DB_URL = process.env.DATABASE_URL || process.env.RENDER_PG_URL || '';
const SHEETS_URL = process.env.SHEETS_URL || '';          // Google Apps Script web app (see sheets/Code.gs)
const SHEETS_SECRET = process.env.SHEETS_SECRET || '';

const PAGE = 100;
const LIMITS = { body: 2000, name: 60, reply: 3000, images: 4, imageBytes: 1_600_000, live: 300, perHour: 12, perIpHour: 200 };

/* ---------- database ---------- */
const pool = DB_URL ? new pg.Pool({
  connectionString: DB_URL, max: 8, options: `-c search_path=${SCHEMA}`,
  ssl: /sslmode=require/.test(DB_URL) || process.env.PGSSL === '1' ? { rejectUnauthorized: false } : undefined,
}) : null;
const q = (text, params) => pool.query(text, params);

async function migrate() {
  await pool.query(`create schema if not exists ${SCHEMA}`);
  await q(`
    create table if not exists courses(
      id serial primary key, slug text unique not null, name text not null,
      open boolean not null default true, live_url text, archived boolean not null default false,
      created_at timestamptz not null default now());
    create table if not exists students(
      id serial primary key, course_id int not null references courses(id) on delete cascade,
      name text not null, code_hash text not null, created_at timestamptz not null default now(),
      unique(course_id, code_hash));
    create table if not exists sessions(
      token_hash text primary key, student_id int not null references students(id) on delete cascade,
      created_at timestamptz not null default now());
    create table if not exists questions(
      id serial primary key, course_id int not null references courses(id) on delete cascade,
      student_id int not null references students(id) on delete cascade,
      body text not null default '', hidden boolean not null default false,
      live_at timestamptz, reply text, replied_at timestamptz, reply_seen_at timestamptz,
      created_at timestamptz not null default now());
    create index if not exists questions_course_idx on questions(course_id, created_at desc);
    create index if not exists questions_student_idx on questions(student_id, created_at desc);
    create table if not exists images(
      id uuid primary key, question_id int not null references questions(id) on delete cascade,
      mime text not null, data bytea not null, w int, h int, ord int not null default 0);
    create index if not exists images_q_idx on images(question_id, ord);
    alter table questions add column if not exists queued_at timestamptz;
    alter table questions add column if not exists live_url text;
    alter table questions add column if not exists client_id text;
    create unique index if not exists questions_client_idx on questions(student_id, client_id) where client_id is not null;
    alter table courses add column if not exists old_slugs text[] not null default '{}';
    alter table sessions add column if not exists last_seen timestamptz not null default now();
    create table if not exists sheet_outbox(
      id bigserial primary key, qid int not null, event text not null, tries int not null default 0,
      next_at timestamptz not null default now(), last_error text, created_at timestamptz not null default now());
    alter table sheet_outbox add column if not exists payload jsonb;
    create table if not exists ask_quota(
      student_id int not null, ip text not null, at timestamptz not null default now());
    create index if not exists ask_quota_s_idx on ask_quota(student_id, at);
    create index if not exists ask_quota_ip_idx on ask_quota(ip, at);
    alter table questions add column if not exists sheet_ok boolean not null default false;
    alter table questions add column if not exists uid uuid not null default gen_random_uuid();
    create table if not exists app_state(k text primary key, v text, at timestamptz not null default now());
  `);
  const st = await q(`select v from app_state where k='sheet_last_ok'`);
  if (st.rows[0]) SHEET.lastOk = new Date(st.rows[0].v);
}

/* ---------- helpers ---------- */
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const SLUG_ABC = 'abcdefghjkmnpqrstuvwxyz23456789';
const pick = (abc, n) => Array.from(crypto.randomBytes(n), b => abc[b % abc.length]).join('');
const codeHash = (courseId, code) => sha(`${courseId}:${code}:${SECRET}`);
const cleanText = (s, max) => String(s ?? '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g, '').replace(/\n{4,}/g, '\n\n\n').trim().slice(0, max);
const cleanName = s => cleanText(s, LIMITS.name).replace(/\s+/g, ' ');
const isHttps = u => { try { const x = new URL(u); return x.protocol === 'https:'; } catch { return false; } };

class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const fail = (status, msg) => { throw new HttpError(status, msg); };
const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// small in-memory rate limiter: key -> timestamps
const hits = new Map();
function limit(key, max, windowMs) {
  const now = Date.now(), arr = (hits.get(key) || []).filter(t => now - t < windowMs);
  if (arr.length >= max) return false;
  arr.push(now); hits.set(key, arr); return true;
}
setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (!v.some(t => now - t < 3_600_000)) hits.delete(k); }, 600_000).unref();
const ipOf = req => req.ip || req.socket.remoteAddress || '';

function sniff(buf) {
  if (buf.length > 3 && buf[0] === 0xFF && buf[1] === 0xD8 && buf[2] === 0xFF) return 'image/jpeg';
  if (buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]))) return 'image/png';
  if (buf.length > 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  return null;
}

/* ---------- admin session (signed cookie) ---------- */
const sign = v => crypto.createHmac('sha256', SECRET || 'no-secret').update(v).digest('base64url');
function adminCookie() { const exp = Date.now() + 30 * 864e5; const v = `a.${exp}`; return `${v}.${sign(v)}`; }
function isAdmin(req) {
  const m = /(?:^|;\s*)adm=([^;]+)/.exec(req.headers.cookie || ''); if (!m) return false;
  const [a, exp, sig] = decodeURIComponent(m[1]).split('.'); if (a !== 'a' || !sig) return false;
  const want = sign(`a.${exp}`);
  return want.length === sig.length && crypto.timingSafeEqual(Buffer.from(want), Buffer.from(sig)) && +exp > Date.now();
}
const needAdmin = (req, res, next) => isAdmin(req) ? next() : res.status(401).json({ error: 'سجّل دخول أول.' });

/* ---------- app ---------- */
const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.set({
    'Content-Security-Policy': "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; font-src 'self'; script-src 'self'; connect-src 'self'; frame-ancestors 'self'; base-uri 'none'; form-action 'self'",
    'Referrer-Policy': 'same-origin', 'X-Content-Type-Options': 'nosniff',
    'Permissions-Policy': 'camera=(self), microphone=(), geolocation=()',
  });
  next();
});
// reject cross-site writes
app.use((req, res, next) => {
  if (req.method === 'GET' || req.method === 'HEAD') return next();
  const o = req.headers.origin; if (!o) return next();
  try { if (new URL(o).host === req.headers.host) return next(); } catch { }
  res.status(403).json({ error: 'طلب مرفوض.' });
});
app.use('/api', express.json({ limit: '9mb' }));
app.get('/healthz', wrap(async (req, res) => {
  if (!pool) return res.json({ ok: true, db: false });
  try { await pool.query('select 1'); res.json({ ok: true, db: true }); } catch { res.status(503).json({ ok: false, db: false }); }
}));
app.use('/api', (req, res, next) => pool || /^\/admin\/(login|logout|me)$/.test(req.path) ? next() : res.status(503).json({ error: 'قاعدة البيانات بعدها مو مربوطة. ضيف DATABASE_URL بإعدادات الخدمة على ريندر.' }));

/* ---------- Google Sheets backup ----------
   Every question, reply, live mark and delete is copied to a Google Sheet (images to Google Drive)
   through an Apps Script web app, so nothing is lost if the database goes. Failures are retried. */
let backupBusy = false;
async function sheetRow(id, cl) {
  const r = await (cl || pool).query(`select q.id, q.uid, q.body, q.hidden, q.sheet_ok, q.queued_at, q.live_at, q.live_url, q.reply, q.replied_at, q.created_at, s.name, c.name course, c.slug
    from questions q join students s on s.id=q.student_id join courses c on c.id=q.course_id where q.id=$1`, [id]);
  const x = r.rows[0]; if (!x) return null;
  return { id: x.id, key: x.uid, at: x.created_at, course: x.course, slug: x.slug, student: x.name, body: x.body, queued: !!x.queued_at && !x.live_at && !x.reply,
    live: x.live_at, liveUrl: x.live_url, reply: x.reply, repliedAt: x.replied_at, hidden: x.hidden, synced: x.sheet_ok };
}
// jobs live in the database (sheet_outbox), so a restart or a sleeping free instance loses nothing
// called inside the same transaction as the change, so a change is never saved without its backup job
async function backupTx(cl, event, id, payload) { if (SHEETS_URL) await cl.query('insert into sheet_outbox(qid, event, payload) values($1,$2,$3)', [id, event, payload || null]); }
async function sheetImages(id, cl) {
  // file names carry the question's permanent key, so a retry finds the file it already made (and a new database never reuses one)
  const im = await (cl || pool).query('select i.mime, i.data, q.uid from images i join questions q on q.id=i.question_id where i.question_id=$1 order by i.ord', [id]);
  return im.rows.map((i, k) => ({ name: `q${id}-${i.uid}-${k + 1}.${i.mime.split('/')[1]}`, mime: i.mime, data: i.data.toString('base64') }));
}
async function tx(fn) {
  const cl = await pool.connect();
  try { await cl.query('begin'); const out = await fn(cl); await cl.query('commit'); return out; }
  catch (e) { await cl.query('rollback').catch(() => { }); throw e; } finally { cl.release(); }
}
const SHEET = { lastOk: null, lastError: null, verified: null, checkedAt: 0 };
async function pump() {
  if (!SHEETS_URL || !pool || backupBusy) return; backupBusy = true;
  try {
    if (SHEET.verified !== true && Date.now() - SHEET.checkedAt > 30_000) await sheetPing();
    for (;;) {
      const r = await q('select id, qid, event, tries, payload from sheet_outbox where next_at <= now() order by id limit 1');
      const job = r.rows[0]; if (!job) break;
      try {
        // a delete carries its own snapshot, so a question removed before it ever reached the sheet still lands there (marked deleted)
        const row = job.event === 'delete' ? (job.payload?.row || { id: job.qid }) : await sheetRow(job.qid);
        if (row) {
          const payload = { secret: SHEETS_SECRET, event: job.event, row };
          // images go with every event until the sheet has confirmed this question once (the script keeps the first links)
          if (job.event !== 'delete' && !row.synced) payload.images = await sheetImages(job.qid);
          if (job.event === 'delete' && job.payload?.images) payload.images = job.payload.images;
          delete row.synced;
          const res = await fetch(SHEETS_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), redirect: 'follow', signal: AbortSignal.timeout(60000) });
          const t = await res.text();
          if (!res.ok || !/"ok"\s*:\s*true/.test(t)) throw new Error('sheet said: ' + t.slice(0, 160));
        }
        // the job leaves the outbox together with the question's synced flag and the last-good time;
        // if this fails the job stays and is simply sent again (the script is idempotent)
        const okAt = new Date();
        await tx(async cl => {
          await cl.query('delete from sheet_outbox where id=$1', [job.id]);
          if (row && job.event !== 'delete') await cl.query('update questions set sheet_ok=true where id=$1', [job.qid]);
          await cl.query(`insert into app_state(k, v, at) values('sheet_last_ok', $1, now()) on conflict (k) do update set v=excluded.v, at=now()`, [okAt.toISOString()]);
        });
        SHEET.lastOk = okAt; SHEET.lastError = null; SHEET.verified = true;
      } catch (e) {
        SHEET.lastError = String(e.message).slice(0, 200);
        const wait = Math.min(3600, 15 * 2 ** job.tries); // 15 s, 30 s, 1 min … up to an hour, never dropped
        await q(`update sheet_outbox set tries=tries+1, next_at=now() + ($2 || ' seconds')::interval, last_error=$3 where id=$1`, [job.id, String(wait), String(e.message).slice(0, 300)]);
        console.warn('sheet backup failed', job.event, job.qid, job.tries + 1, e.message);
        break;
      }
    }
  } catch (e) { console.warn('pump', e.message); } finally { backupBusy = false; }
}
// is the web app reachable, can it open the sheet and the Drive folder, and does it accept our secret? (the first ping sets it)
async function sheetPing() {
  SHEET.checkedAt = Date.now();
  try {
    const r = await fetch(SHEETS_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ secret: SHEETS_SECRET, event: 'ping' }), redirect: 'follow', signal: AbortSignal.timeout(20000) });
    const t = await r.text(); SHEET.verified = r.ok && /"ok"\s*:\s*true/.test(t);
    if (!SHEET.verified) SHEET.lastError = /bad secret/.test(t) ? 'السر المشترك ما يطابق اللي بالـ Apps Script' : /access/.test(t) ? 'الـ Apps Script ما عنده صلاحية على الشيت أو Drive' : 'الـ Apps Script ما رد بشكل صحيح';
  } catch (e) { SHEET.verified = false; SHEET.lastError = 'ما گدرنا نوصل للـ Apps Script'; }
  return SHEET.verified;
}
setInterval(pump, 60_000).unref();
setInterval(() => { if (pool) q(`delete from ask_quota where at < now() - interval '2 hours'`).catch(() => { }); }, 1_800_000).unref();

/* ---------- student API ---------- */
async function courseBySlug(slug) {
  const r = await q('select id, slug, name, open, live_url from courses where (slug=$1 or $1 = any(old_slugs)) and not archived order by (slug=$1) desc limit 1', [String(slug || '').toLowerCase()]);
  return r.rows[0] || fail(404, 'هذا الرابط مو موجود أو انسد. اطلب الرابط الصحيح من الأستاذ.');
}
async function newSession(studentId) {
  const token = crypto.randomBytes(24).toString('base64url');
  await q('insert into sessions(token_hash, student_id) values($1,$2)', [sha(token), studentId]);
  return token;
}
async function student(req, course) {
  const t = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!t) fail(401, 'ادخل اسمك أول.');
  const r = await q(`update sessions x set last_seen=now() from students s where s.id=x.student_id and x.token_hash=$1 and s.course_id=$2 and x.last_seen > now() - interval '365 days' returning s.id, s.name`, [sha(t), course.id]);
  return r.rows[0] || fail(401, 'انتهت جلستك. اكتب اسمك من جديد.');
}
const pubCourse = c => ({ id: c.id, name: c.name, open: c.open, live: c.live_url && isHttps(c.live_url) ? c.live_url : null });

app.get('/api/c/:slug', wrap(async (req, res) => res.json({ course: pubCourse(await courseBySlug(req.params.slug)) })));

app.post('/api/c/:slug/join', wrap(async (req, res) => {
  const c = await courseBySlug(req.params.slug), name = cleanName(req.body?.name);
  if (name.length < 3) fail(400, 'اكتب اسمك الثلاثي.');
  if (!limit('join:' + ipOf(req), 120, 3_600_000)) fail(429, 'محاولات كثيرة من نفس الشبكة. جرّب بعد شوية.');
  for (let i = 0; i < 6; i++) {
    const code = crypto.randomBytes(16).toString('hex'); // students sign in by name on one device; the column keeps rows unique and is never shown
    try {
      const r = await q('insert into students(course_id, name, code_hash) values($1,$2,$3) returning id', [c.id, name, codeHash(c.id, code)]);
      return res.json({ token: await newSession(r.rows[0].id), name });
    } catch (e) { if (e.code !== '23505') throw e; }
  }
  fail(500, 'صار خلل. جرّب مرة ثانية.');
}));


async function questionsOf(where, params, admin, order, page = 0) {
  const r = await q(`select q.id, q.course_id, c.name course_name, q.body, q.hidden, q.queued_at, q.live_at, q.live_url, q.reply, q.replied_at, q.reply_seen_at, q.created_at, s.name,
      coalesce((select json_agg(json_build_object('id', i.id, 'w', i.w, 'h', i.h) order by i.ord) from images i where i.question_id=q.id), '[]') as images
    from questions q join students s on s.id=q.student_id join courses c on c.id=q.course_id where ${where} order by ${order || 'q.created_at desc'}, q.id ${page === null ? '' : `limit ${PAGE + 1} offset ${Math.max(0, page | 0) * PAGE}`}`, params);
  return r.rows.map(x => ({
    id: x.id, body: x.body, images: x.images, at: x.created_at, live: x.live_at, liveUrl: x.live_at && x.live_url && isHttps(x.live_url) ? x.live_url : null, queued: !!x.queued_at && !x.live_at && !x.reply, reply: x.reply, repliedAt: x.replied_at,
    ...(admin ? { name: x.name, hidden: x.hidden, seen: !!x.reply_seen_at, course: x.course_id, courseName: x.course_name, queuedAt: x.queued_at, rawLiveUrl: x.live_url } : { unread: !!x.reply && !x.reply_seen_at }),
  }));
}

app.get('/api/c/:slug/me', wrap(async (req, res) => {
  const c = await courseBySlug(req.params.slug), s = await student(req, c);
  const list = await questionsOf('q.student_id=$1 and not q.hidden', [s.id], false, null, null);
  res.json({ course: pubCourse(c), name: s.name, questions: list });
}));

app.post('/api/c/:slug/seen', wrap(async (req, res) => {
  const c = await courseBySlug(req.params.slug), s = await student(req, c);
  const ids = (Array.isArray(req.body?.ids) ? req.body.ids : []).map(Number).filter(Number.isInteger).slice(0, 200);
  if (ids.length) await q('update questions set reply_seen_at=now() where student_id=$1 and id = any($2::int[]) and reply is not null and reply_seen_at is null', [s.id, ids]);
  res.json({ ok: true });
}));
app.post('/api/c/:slug/logout', wrap(async (req, res) => {
  const t = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (t) await q('delete from sessions where token_hash=$1', [sha(t)]);
  res.json({ ok: true });
}));

app.post('/api/c/:slug/questions', wrap(async (req, res) => {
  const c = await courseBySlug(req.params.slug), s = await student(req, c);
  if (!c.open) fail(403, 'الأسئلة لهاي الدورة مسدودة هسه.');
  const body = cleanText(req.body?.body, LIMITS.body);
  const imgs = Array.isArray(req.body?.images) ? req.body.images : [];
  if (imgs.length > LIMITS.images) fail(400, `أكثر شي ${LIMITS.images} صور للسؤال.`);
  if (!body && !imgs.length) fail(400, 'اكتب سؤالك أو ضيف صورة.');
  const files = imgs.map(im => {
    const buf = Buffer.from(String(im?.data || ''), 'base64');
    if (!buf.length || buf.length > LIMITS.imageBytes) fail(400, 'وحدة من الصور كبيرة كلش. جرّب صورة أصغر.');
    const mime = sniff(buf) || fail(400, 'الصور لازم تكون JPG أو PNG أو WEBP.');
    const dim = v => Math.max(1, Math.min(10000, Math.round(+v || 0))) || null;
    return { buf, mime, w: dim(im.w), h: dim(im.h) };
  });
  const cid = /^[A-Za-z0-9_-]{8,64}$/.test(req.body?.cid || '') ? req.body.cid : null;
  if (cid) { // a retry after a lost response returns the question already saved
    const old = await questionsOf('q.student_id=$1 and q.client_id=$2', [s.id, cid], false);
    if (old[0]) return res.json({ question: old[0], repeat: true });
  }
  const ipKey = sha('ip:' + ipOf(req) + SECRET).slice(0, 32);
  const cl = await pool.connect();
  try {
    await cl.query('begin');
    // quotas are counted in the same transaction under per-student and per-network locks:
    // parallel sends can't slip past the limit, and a failed or duplicate send rolls back with its count
    await cl.query('select pg_advisory_xact_lock(7101, $1)', [s.id]);
    await cl.query('select pg_advisory_xact_lock(7102, hashtext($1))', [ipKey]);
    const u = await cl.query(`select (select count(*)::int from ask_quota where student_id=$1 and at > now() - interval '1 hour') s,
      (select count(*)::int from ask_quota where ip=$2 and at > now() - interval '1 hour') i`, [s.id, ipKey]);
    if (u.rows[0].s >= LIMITS.perHour || u.rows[0].i >= LIMITS.perIpHour) fail(429, 'دزّيت أسئلة كثيرة بساعة وحدة. استنى شوية وجرّب.');
    const r = await cl.query('insert into questions(course_id, student_id, body, client_id) values($1,$2,$3,$4) returning id, created_at', [c.id, s.id, body, cid]);
    const qid = r.rows[0].id, out = [];
    for (const [k, f] of files.entries()) {
      const id = crypto.randomUUID();
      await cl.query('insert into images(id, question_id, mime, data, w, h, ord) values($1,$2,$3,$4,$5,$6,$7)', [id, qid, f.mime, f.buf, f.w, f.h, k]);
      out.push({ id, w: f.w, h: f.h });
    }
    await backupTx(cl, 'question', qid);
    await cl.query('insert into ask_quota(student_id, ip) values($1,$2)', [s.id, ipKey]);
    await cl.query('commit');
    res.json({ question: { id: qid, body, images: out, at: r.rows[0].created_at, live: null, reply: null, unread: false } });
    pump();
  } catch (e) {
    await cl.query('rollback').catch(() => { });
    if (e.code === '23505' && cid) { const old = await questionsOf('q.student_id=$1 and q.client_id=$2', [s.id, cid], false); if (old[0]) return res.json({ question: old[0], repeat: true }); }
    throw e;
  } finally { cl.release(); }
}));

app.get('/img/:id', wrap(async (req, res) => {
  if (!/^[0-9a-f-]{36}$/.test(req.params.id) || !pool) return res.status(404).end();
  const r = await q('select mime, data from images where id=$1', [req.params.id]);
  if (!r.rows[0]) return res.status(404).end();
  res.set({ 'Content-Type': r.rows[0].mime, 'Cache-Control': 'private, max-age=604800' }).send(r.rows[0].data);
}));

/* ---------- admin API ---------- */
app.post('/api/admin/login', wrap(async (req, res) => {
  if ((hits.get('admbad:' + ipOf(req)) || []).filter(t => Date.now() - t < 900_000).length >= 8) fail(429, 'محاولات غلط كثيرة. جرّب بعد 15 دقيقة.');
  const p = String(req.body?.password || '');
  if (!ADMIN_PASSWORD) fail(503, 'كلمة سر الإدارة مو مضبوطة بالسيرفر.');
  const a = Buffer.from(sha(p)), b = Buffer.from(sha(ADMIN_PASSWORD));
  if (!crypto.timingSafeEqual(a, b)) { limit('admbad:' + ipOf(req), 1e9, 900_000); fail(401, 'كلمة السر غلط.'); }
  res.set('Set-Cookie', `adm=${encodeURIComponent(adminCookie())}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${30 * 86400}${req.secure ? '; Secure' : ''}`).json({ ok: true });
}));
app.post('/api/admin/logout', (req, res) => res.set('Set-Cookie', 'adm=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0').json({ ok: true }));
app.get('/api/admin/me', (req, res) => res.json({ admin: isAdmin(req) }));
app.use('/api/admin', needAdmin);

const courseRow = c => ({ id: c.id, slug: c.slug, name: c.name, open: c.open, live: c.live_url || '', archived: c.archived, at: c.created_at,
  counts: { all: +c.n_all || 0, fresh: +c.n_new || 0, queue: +c.n_queue || 0, live: +c.n_live || 0, replied: +c.n_rep || 0, hidden: +c.n_hid || 0 } });
const COURSE_SQL = `select c.*,
  (select count(*) from questions q where q.course_id=c.id and not q.hidden) n_all,
  (select count(*) from questions q where q.course_id=c.id and not q.hidden and q.live_at is null and q.reply is null and q.queued_at is null) n_new,
  (select count(*) from questions q where q.course_id=c.id and not q.hidden and q.live_at is null and q.reply is null and q.queued_at is not null) n_queue,
  (select count(*) from questions q where q.course_id=c.id and not q.hidden and q.live_at is not null) n_live,
  (select count(*) from questions q where q.course_id=c.id and not q.hidden and q.reply is not null) n_rep,
  (select count(*) from questions q where q.course_id=c.id and q.hidden) n_hid
  from courses c`;

app.get('/api/admin/courses', wrap(async (req, res) => {
  const r = await q(`${COURSE_SQL} order by c.archived, c.created_at desc`);
  res.json({ courses: r.rows.map(courseRow) });
}));

function cleanSlug(s) { return String(s || '').toLowerCase().trim().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40); }
app.post('/api/admin/courses', wrap(async (req, res) => {
  const name = cleanText(req.body?.name, 80).replace(/\s+/g, ' ');
  if (name.length < 2) fail(400, 'اكتب اسم الدورة.');
  let slug = cleanSlug(req.body?.slug);
  if (slug && slug.length < 3) fail(400, 'اسم الرابط لازم 3 حروف أو أكثر.');
  if (slug && (await q('select 1 from courses where $1 = any(old_slugs)', [slug])).rows[0]) fail(409, 'اسم الرابط مستعمل لدورة ثانية.');
  for (let i = 0; i < 6; i++) {
    const s = slug || pick(SLUG_ABC, 7);
    try {
      const r = await q('insert into courses(slug, name) values($1,$2) returning id', [s, name]);
      const c = await q(`${COURSE_SQL} where c.id=$1`, [r.rows[0].id]);
      return res.json({ course: courseRow(c.rows[0]) });
    } catch (e) { if (e.code !== '23505') throw e; if (slug) fail(409, 'اسم الرابط مستعمل لدورة ثانية.'); }
  }
  fail(500, 'صار خلل. جرّب مرة ثانية.');
}));

app.patch('/api/admin/courses/:id', wrap(async (req, res) => {
  const id = +req.params.id, b = req.body || {}, sets = [], vals = [];
  const add = (col, v) => { vals.push(v); sets.push(`${col}=$${vals.length}`); };
  if (b.name !== undefined) { const n = cleanText(b.name, 80).replace(/\s+/g, ' '); if (n.length < 2) fail(400, 'اكتب اسم الدورة.'); add('name', n); }
  if (b.open !== undefined) add('open', !!b.open);
  if (b.archived !== undefined) add('archived', !!b.archived);
  if (b.live !== undefined) { const u = String(b.live || '').trim().slice(0, LIMITS.live); if (u && !isHttps(u)) fail(400, 'رابط البث لازم يبدي بـ https://'); add('live_url', u || null); }
  if (b.slug !== undefined) {
    const s = cleanSlug(b.slug); if (s.length < 3) fail(400, 'اسم الرابط لازم 3 حروف أو أكثر.');
    const taken = await q('select 1 from courses where id<>$1 and (slug=$2 or $2 = any(old_slugs))', [id, s]);
    if (taken.rows[0]) fail(409, 'اسم الرابط مستعمل لدورة ثانية.');
    add('slug', s); sets.push(`old_slugs=array_remove(case when slug<>$${vals.length} and not (slug = any(old_slugs)) then array_append(old_slugs, slug) else old_slugs end, $${vals.length}::text)`); // old links keep working
  }
  if (!sets.length) fail(400, 'ماكو تغيير.');
  vals.push(id);
  try {
    await tx(async cl => {
      const before = (await cl.query('select name, slug from courses where id=$1', [id])).rows[0] || fail(404, 'الدورة مو موجودة.');
      await cl.query(`update courses set ${sets.join(', ')} where id=$${vals.length}`, vals);
      // a live link added after the stream goes to every question already answered on the live without one
      const touched = b.live ? (await cl.query('update questions set live_url=$1 where course_id=$2 and live_at is not null and live_url is null returning id', [String(b.live).trim().slice(0, LIMITS.live), id])).rows.map(x => x.id) : [];
      const after = (await cl.query('select name, slug from courses where id=$1', [id])).rows[0];
      const all = after.name !== before.name || after.slug !== before.slug; // course name / link are columns in the sheet too
      const ids = all ? (await cl.query('select id from questions where course_id=$1', [id])).rows.map(x => x.id) : touched;
      if (SHEETS_URL && ids.length) await cl.query(`insert into sheet_outbox(qid, event) select unnest($1::int[]), 'update'`, [ids]);
    });
  } catch (e) { if (e.code === '23505') fail(409, 'اسم الرابط مستعمل لدورة ثانية.'); throw e; }
  pump();
  const c = await q(`${COURSE_SQL} where c.id=$1`, [id]);
  res.json({ course: courseRow(c.rows[0] || fail(404, 'الدورة مو موجودة.')) });
}));

const NORM = x => `translate(lower(${x}), 'أإآةىـ', 'اااهي')`;
function searchSql(req, params) {
  const t = String(req.query.q || '').trim().slice(0, 80).toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
  if (!t) return '';
  params.push('%' + t.replace(/[\\%_]/g, m => '\\' + m) + '%');
  return ` and (${NORM('s.name')} like $${params.length} or ${NORM('q.body')} like $${params.length})`;
}
const sendPage = (res, list) => res.json({ questions: list.slice(0, PAGE), more: list.length > PAGE });
const FILTERS = {
  fresh: 'not q.hidden and q.live_at is null and q.reply is null and q.queued_at is null',
  queue: 'not q.hidden and q.live_at is null and q.reply is null and q.queued_at is not null',
  live: 'not q.hidden and q.live_at is not null',
  replied: 'not q.hidden and q.reply is not null',
  hidden: 'q.hidden', all: 'not q.hidden',
};
app.get('/api/admin/courses/:id/questions', wrap(async (req, res) => {
  const f = FILTERS[req.query.filter] || FILTERS.all;
  const params = [+req.params.id], sq = searchSql(req, params);
  sendPage(res, await questionsOf(`q.course_id=$1 and ${f}${sq}`, params, true, req.query.filter === 'queue' ? 'q.queued_at asc' : null, +req.query.page || 0));
}));
// unread: every question with no reply, not answered on the live and not in the live list, across courses
app.get('/api/admin/unread', wrap(async (req, res) => {
  const params = [], sq = searchSql(req, params);
  sendPage(res, await questionsOf(`not c.archived and ${FILTERS.fresh}${sq}`, params, true, 'c.created_at desc, q.created_at asc', +req.query.page || 0));
}));
// every question across all courses, newest first, grouped by course in the page
app.get('/api/admin/all', wrap(async (req, res) => {
  const params = [], sq = searchSql(req, params);
  sendPage(res, await questionsOf(`not c.archived and ${FILTERS.all}${sq}`, params, true, 'c.created_at desc, q.created_at desc', +req.query.page || 0));
}));
// the live list: every question marked «نجاوبها بالبث», grouped by course, in the order they were marked
app.get('/api/admin/live-queue', wrap(async (req, res) => {
  const params = [], sq = searchSql(req, params);
  sendPage(res, await questionsOf(`not c.archived and ${FILTERS.queue}${sq}`, params, true, 'c.created_at desc, q.queued_at asc', +req.query.page || 0));
}));

app.patch('/api/admin/questions/:id', wrap(async (req, res) => {
  const id = +req.params.id, b = req.body || {}, sets = [], vals = [];
  const add = (sql, v) => { if (v !== undefined) { vals.push(v); sets.push(sql.replace('?', `$${vals.length}`)); } else sets.push(sql); };
  if (b.live !== undefined) add(b.live ? 'live_at=coalesce(live_at, now()), live_url=coalesce(live_url, (select live_url from courses where id=questions.course_id))' : 'live_at=null, live_url=null');
  if (b.queued) { // a question already answered (privately or on the live) can't go into the live list
    const cur = (await q('select reply, live_at from questions where id=$1', [id])).rows[0] || fail(404, 'السؤال مو موجود.');
    if (cur.reply || cur.live_at) fail(409, 'هذا السؤال انجاوب. احذف الرد أو رجّعه لغير مجاوب أول.');
  }
  if (b.queued !== undefined) add(b.queued ? 'queued_at=coalesce(queued_at, now())' : 'queued_at=null');
  if (b.restore && typeof b.restore === 'object') { // undo: put back the exact earlier timestamps and stream link
    const ts = v => v == null ? null : (isNaN(Date.parse(v)) ? fail(400, 'وقت غير صالح.') : new Date(v).toISOString());
    const r = b.restore, u = r.liveUrl == null ? null : String(r.liveUrl).slice(0, LIMITS.live);
    if (u && !isHttps(u)) fail(400, 'رابط غير صالح.');
    add('queued_at=?', ts(r.queuedAt)); add('live_at=?', ts(r.liveAt)); add('live_url=?', u);
  }
  if (b.hidden !== undefined) add('hidden=?', !!b.hidden);
  if (b.reply !== undefined) {
    const t = cleanText(b.reply, LIMITS.reply);
    if (t) { add('reply=?', t); add('replied_at=now()'); add('reply_seen_at=null'); add('queued_at=null'); }
    else { add('reply=null'); add('replied_at=null'); add('reply_seen_at=null'); }
  }
  if (!sets.length) fail(400, 'ماكو تغيير.');
  vals.push(id);
  await tx(async cl => {
    const r = await cl.query(`update questions set ${sets.join(', ')} where id=$${vals.length} returning id`, vals);
    if (!r.rows[0]) fail(404, 'السؤال مو موجود.');
    await backupTx(cl, 'update', id);
  });
  res.json({ question: (await questionsOf('q.id=$1', [id], true))[0] });
  pump();
}));

// «إهمال»: the admin confirms, then the question and its images are deleted for good
app.delete('/api/admin/questions/:id', wrap(async (req, res) => {
  await tx(async cl => {
    const id = +req.params.id;
    const row = SHEETS_URL ? await sheetRow(id, cl) : null;
    // the snapshot always carries the images (read before the cascade): the script reuses links it already has,
    // and a question asked before the backup was connected still lands in the sheet complete
    const images = SHEETS_URL ? await sheetImages(id, cl) : undefined;
    const r = await cl.query('delete from questions where id=$1 returning id', [id]);
    if (!r.rows[0]) fail(404, 'السؤال مو موجود.');
    await backupTx(cl, 'delete', id, row ? { row, images } : null); // the sheet row stays, marked «محذوف»
  });
  res.json({ ok: true });
  pump();
}));

app.get('/api/admin/backup', wrap(async (req, res) => {
  if (SHEETS_URL && Date.now() - SHEET.checkedAt > 300_000) await sheetPing();
  const r = await q('select count(*)::int n, count(*) filter (where tries >= 3)::int bad, (array_agg(last_error order by id desc) filter (where last_error is not null))[1] err from sheet_outbox');
  res.json({ on: !!SHEETS_URL, verified: SHEET.verified, pending: r.rows[0].n, failing: r.rows[0].bad, lastOk: SHEET.lastOk, error: SHEET.lastError || r.rows[0].err || null });
}));
app.post('/api/admin/backup/retry', wrap(async (req, res) => { await q('update sheet_outbox set next_at=now()'); SHEET.checkedAt = 0; pump(); res.json({ ok: true }); }));
app.post('/api/admin/backup', wrap(async (req, res) => { // copy every question (with images) to the sheet
  if (!SHEETS_URL) fail(400, 'الشيت مو مربوط. ضيف SHEETS_URL و SHEETS_SECRET بإعدادات الخدمة.');
  const r = await q(`insert into sheet_outbox(qid, event) select id, 'question' from questions order by id returning id`);
  pump();
  res.json({ queued: r.rowCount });
}));

app.get('/api/admin/qr/:id', wrap(async (req, res) => {
  const r = await q('select slug from courses where id=$1', [+req.params.id]);
  if (!r.rows[0]) return res.status(404).end();
  const url = `${req.protocol}://${req.get('host')}/c/${r.rows[0].slug}`;
  const svg = await QRCode.toString(url, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#052046', light: '#FFFFFF' } });
  res.set({ 'Content-Type': 'image/svg+xml', 'Cache-Control': 'no-store' }).send(svg);
}));

/* ---------- pages ---------- */
// every deploy gets a new asset version, so phones never mix a new page with an old cached script
const VER = (process.env.RENDER_GIT_COMMIT || String(Date.now())).slice(0, 10);
const htmlCache = new Map();
const page = f => (req, res) => {
  if (!htmlCache.has(f)) htmlCache.set(f, fs.readFileSync(path.join(DIR, 'public', f), 'utf8').replace(/(href|src)="(\/[\w.-]+\.(?:css|js))"/g, `$1="$2?v=${VER}"`));
  res.set({ 'Cache-Control': 'no-cache', 'Content-Type': 'text/html; charset=utf-8' }).send(htmlCache.get(f));
};
app.get('/', page('index.html'));
app.get('/c/:slug', page('student.html'));
app.get('/admin', page('admin.html'));
app.use(express.static(path.join(DIR, 'public'), {
  index: false,
  setHeaders: (res, file) => res.set('Cache-Control', /\.(woff2|webp|svg)$/.test(file) ? 'public, max-age=604800' : 'no-cache'),
}));
app.use('/api', (req, res) => res.status(404).json({ error: 'مو موجود.' }));
app.use((req, res, next) => { res.status(404); page('index.html')(req, res, next); });

app.use((err, req, res, next) => {
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'الصور كبيرة كلش. قلّل عددها أو حجمها.' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'طلب غير صالح.' });
  if (!(err instanceof HttpError)) console.error(err);
  res.status(err.status || 500).json({ error: err instanceof HttpError ? err.message : 'صار خلل بالسيرفر. جرّب بعد شوية.' });
});

(async () => {
  // codes and admin cookies are signed with SESSION_SECRET: a random one would break every login code after a restart
  if (pool && SECRET.length < 32) { console.error('SESSION_SECRET (32+ chars) is required when DATABASE_URL is set'); process.exit(1); }
  if (pool) { await migrate(); console.log('db ready, schema', SCHEMA); pump(); } else console.warn('DATABASE_URL not set: API disabled');
  if (!ADMIN_PASSWORD) console.warn('ADMIN_PASSWORD not set: admin login disabled');
  app.listen(PORT, () => console.log('listening on', PORT));
})().catch(e => { console.error(e); process.exit(1); });
