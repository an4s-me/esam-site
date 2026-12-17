// End-to-end API tests against a real PostgreSQL (TEST_DATABASE_URL), each run in a throwaway schema.
// Run: TEST_DATABASE_URL=postgres://… npm test
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import http from 'node:http';
import pg from 'pg';
import { loadCodeGs } from './gas.mjs';

const DB = process.env.TEST_DATABASE_URL;
const SCHEMA = 'test_' + Array.from({ length: 8 }, () => 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)]).join('');
const PORT = 3950 + Math.floor(Math.random() * 40);
const B = `http://127.0.0.1:${PORT}`;
let srv, sheet, sheetRows = [], cookie = '', sheetDown = false;
const gas = loadCodeGs(); // the real sheets/Code.gs answers every backup call

const j = async (path, { method = 'GET', body, token, ck = true } = {}) => {
  const h = { 'Content-Type': 'application/json' };
  if (token) h.Authorization = 'Bearer ' + token;
  if (ck && cookie) h.Cookie = cookie;
  const r = await fetch(B + path, { method, headers: h, body: body ? JSON.stringify(body) : undefined });
  const sc = r.headers.get('set-cookie'); if (sc) cookie = sc.split(';')[0];
  return { status: r.status, body: await r.json().catch(() => ({})) };
};
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC';
const wait = ms => new Promise(r => setTimeout(r, ms));

before(async () => {
  if (!DB) throw new Error('set TEST_DATABASE_URL');
  sheet = http.createServer((req, res) => { let b = ''; req.on('data', c => b += c); req.on('end', () => { const p = JSON.parse(b); if (sheetDown) { res.statusCode = 500; return res.end('down'); } const out = gas.post(b); if (p.event !== 'ping' && out.ok) sheetRows.push(p); res.end(JSON.stringify(out)); }); }).listen(PORT + 100);
  srv = spawn(process.execPath, ['server.js'], { env: { ...process.env, PORT: String(PORT), DATABASE_URL: DB, PGSCHEMA: SCHEMA, ADMIN_PASSWORD: 'admin-test-pass', SESSION_SECRET: 'x'.repeat(40), SHEETS_URL: `http://127.0.0.1:${PORT + 100}/exec`, SHEETS_SECRET: 'sheet-test-secret-0123456789' }, stdio: 'ignore' });
  for (let i = 0; i < 50; i++) { try { const r = await fetch(B + '/healthz'); if ((await r.json()).db) return; } catch { } await wait(200); }
  throw new Error('server did not start');
});
after(async () => {
  srv?.kill(); sheet?.close();
  const c = new pg.Client({ connectionString: DB }); await c.connect(); await c.query(`drop schema if exists ${SCHEMA} cascade`); await c.end();
});

let course, stu, qid;
test('admin login counts only failures', async () => {
  assert.equal((await j('/api/admin/courses')).status, 401);
  assert.equal((await j('/api/admin/login', { method: 'POST', body: { password: 'wrong' } })).status, 401);
  assert.equal((await j('/api/admin/login', { method: 'POST', body: { password: 'admin-test-pass' } })).status, 200);
});
test('course with link, old link keeps working after rename', async () => {
  const r = await j('/api/admin/courses', { method: 'POST', body: { name: 'دورة التجربة', slug: 'test-one' } });
  assert.equal(r.status, 200); course = r.body.course;
  await j('/api/admin/courses/' + course.id, { method: 'PATCH', body: { slug: 'test-two' } });
  assert.equal((await j('/api/c/test-one', { ck: false })).body.course.id, course.id);
  assert.equal((await j('/api/c/test-two', { ck: false })).body.course.id, course.id);
  assert.equal((await j('/api/admin/courses', { method: 'POST', body: { name: 'ثانية', slug: 'test-one' } })).status, 409);
});
test('student joins by name and asks; a retried send is not duplicated', async () => {
  assert.equal((await j('/api/c/test-two/join', { method: 'POST', body: { name: 'ع' }, ck: false })).status, 400);
  stu = (await j('/api/c/test-two/join', { method: 'POST', body: { name: 'علي حسن كاظم' }, ck: false })).body;
  assert.ok(stu.token); assert.equal(stu.code, undefined);
  const send = () => j('/api/c/test-two/questions', { method: 'POST', token: stu.token, ck: false, body: { cid: 'draft-abc-123', body: '=HYPERLINK("x") شلون نحسب السعة؟', images: [{ data: PNG, w: 1, h: 1 }] } });
  const a = await send(), b = await send();
  assert.equal(a.status, 200); assert.equal(b.body.repeat, true); assert.equal(a.body.question.id, b.body.question.id);
  qid = a.body.question.id;
  assert.equal((await j('/api/c/test-two/questions', { method: 'POST', token: stu.token, ck: false, body: { body: 'x', images: [{ data: Buffer.from('not an image').toString('base64') }] } })).status, 400);
  assert.equal((await j('/api/login', { method: 'POST', body: {} })).status, 404);
});
test('lists: unread, server search with Arabic normalisation, all', async () => {
  const un = await j('/api/admin/unread'); assert.ok(un.body.questions.some(x => x.id === qid));
  const s = await j('/api/admin/all?q=' + encodeURIComponent('السعه')); assert.equal(s.body.questions.length, 1);
  const s2 = await j('/api/admin/all?q=' + encodeURIComponent('علي')); assert.equal(s2.body.questions[0].name, 'علي حسن كاظم');
});
test('live list: queue, exact undo, reply removes it, replied cannot be queued', async () => {
  const q1 = (await j('/api/admin/questions/' + qid, { method: 'PATCH', body: { queued: true } })).body.question;
  assert.ok(q1.queued && q1.queuedAt);
  await j('/api/admin/questions/' + qid, { method: 'PATCH', body: { queued: false } });
  const back = (await j('/api/admin/questions/' + qid, { method: 'PATCH', body: { restore: { queuedAt: q1.queuedAt, liveAt: null, liveUrl: null } } })).body.question;
  assert.equal(new Date(back.queuedAt).getTime(), new Date(q1.queuedAt).getTime());
  await j('/api/admin/questions/' + qid, { method: 'PATCH', body: { reply: 'C = Q / V' } });
  assert.equal((await j('/api/admin/live-queue')).body.questions.length, 0);
  assert.equal((await j('/api/admin/questions/' + qid, { method: 'PATCH', body: { queued: true } })).status, 409);
});
test('live link added after the stream reaches answered questions', async () => {
  await j('/api/admin/questions/' + qid, { method: 'PATCH', body: { live: true } });
  await j('/api/admin/courses/' + course.id, { method: 'PATCH', body: { live: 'https://youtube.com/live/abc' } });
  const me = await j('/api/c/test-two/me', { token: stu.token, ck: false });
  assert.equal(me.body.questions[0].liveUrl, 'https://youtube.com/live/abc');
  assert.equal(me.body.questions[0].unread, true);
  await j('/api/c/test-two/seen', { method: 'POST', token: stu.token, ck: false, body: { ids: [qid] } });
  assert.equal((await j('/api/c/test-two/me', { token: stu.token, ck: false })).body.questions[0].unread, false);
});
test('delete, and every change reached the sheet in order', async () => {
  assert.equal((await j('/api/admin/questions/' + qid, { method: 'DELETE' })).status, 200);
  for (let i = 0; i < 30 && !sheetRows.some(r => r.event === 'delete'); i++) await wait(200);
  const ev = sheetRows.filter(r => r.row.id === qid).map(r => r.event);
  assert.equal(ev[0], 'question'); assert.equal(ev.at(-1), 'delete');
  assert.equal(sheetRows.find(r => r.event === 'question').images.length, 1);
  const st = (await j('/api/admin/backup')).body; assert.equal(st.pending, 0); assert.equal(st.verified, true);
});

test('a question deleted while the sheet is down still reaches the sheet, marked deleted, with its image', async () => {
  sheetDown = true;
  const a = await j('/api/c/test-two/questions', { method: 'POST', token: stu.token, ck: false, body: { body: 'سؤال ينحذف بسرعة', images: [{ data: PNG, w: 1, h: 1 }] } });
  const id = a.body.question.id;
  await wait(400);
  assert.equal((await j('/api/admin/questions/' + id, { method: 'DELETE' })).status, 200);
  sheetDown = false;
  await j('/api/admin/backup/retry', { method: 'POST', body: {} });
  for (let i = 0; i < 40 && !sheetRows.some(r => r.event === 'delete' && r.row.id === id); i++) await wait(250);
  const del = sheetRows.find(r => r.event === 'delete' && r.row.id === id);
  assert.ok(del, 'delete reached the sheet');
  assert.equal(del.row.body, 'سؤال ينحذف بسرعة');
  assert.equal(del.images.length, 1);
});
test('renaming a course or adding a stream link updates its sheet rows', async () => {
  const s2 = (await j('/api/c/test-two/questions', { method: 'POST', token: stu.token, ck: false, body: { body: 'سؤال للاسم', images: [] } })).body.question.id;
  for (let i = 0; i < 20 && !sheetRows.some(r => r.row.id === s2); i++) await wait(200);
  const n0 = sheetRows.length;
  await j('/api/admin/courses/' + course.id, { method: 'PATCH', body: { name: 'دورة التجربة الجديدة' } });
  for (let i = 0; i < 20 && !sheetRows.slice(n0).some(r => r.row.id === s2); i++) await wait(200);
  assert.equal(sheetRows.slice(n0).find(r => r.row.id === s2).row.course, 'دورة التجربة الجديدة');
});

test('a reply that never reached the sheet survives a delete of an already-saved row', async () => {
  const id = (await j('/api/c/test-two/questions', { method: 'POST', token: stu.token, ck: false, body: { body: 'سؤال محفوظ', images: [{ data: PNG, w: 1, h: 1 }] } })).body.question.id;
  for (let i = 0; i < 30 && !gas.rowOf(id); i++) await wait(200);
  assert.ok(gas.rowOf(id), 'row saved');
  sheetDown = true;
  assert.equal((await j('/api/admin/questions/' + id, { method: 'PATCH', body: { reply: 'رد ما وصل' } })).status, 200);
  await wait(400);
  assert.equal((await j('/api/admin/questions/' + id, { method: 'DELETE' })).status, 200);
  sheetDown = false;
  await j('/api/admin/backup/retry', { method: 'POST', body: {} });
  for (let i = 0; i < 40 && gas.rowOf(id)[12] !== 'محذوف'; i++) await wait(250);
  const r = gas.rowOf(id);
  assert.equal(r[12], 'محذوف'); assert.equal(r[10], 'رد ما وصل'); assert.match(r[6], /^https:\/\/drive\.example\//);
  assert.equal(gas.rows().filter(x => x[0] === id).length, 1);
});

test('parallel sends cannot pass the hourly limit, and duplicates do not count', async () => {
  const s3 = (await j('/api/c/test-two/join', { method: 'POST', ck: false, body: { name: 'طالب السرعة' } })).body;
  const send = cid => j('/api/c/test-two/questions', { method: 'POST', token: s3.token, ck: false, body: { body: 'سؤال ' + cid, images: [], cid } });
  // the same send retried five times at once counts once
  const dup = await Promise.all(Array.from({ length: 5 }, () => send('dupl-cid-0001')));
  assert.ok(dup.every(r => r.status === 200));
  assert.equal(new Set(dup.map(r => r.body.question.id)).size, 1);
  const rs = await Promise.all(Array.from({ length: 16 }, (_, i) => send('para-cid-' + String(i).padStart(4, '0'))));
  assert.equal(rs.filter(r => r.status === 200).length, 11);
  assert.equal(rs.filter(r => r.status === 429).length, 5);
});

test('last good backup time survives a restart', async () => {
  const before = (await j('/api/admin/backup')).body.lastOk;
  assert.ok(before);
  const c = new pg.Client({ connectionString: DB }); await c.connect();
  const r = await c.query(`select v from ${SCHEMA}.app_state where k='sheet_last_ok'`); await c.end();
  assert.ok(r.rows[0]?.v);
  await new Promise(r => { srv.once('exit', r); srv.kill(); });
  srv = spawn(process.execPath, ['server.js'], { env: { ...process.env, PORT: String(PORT), DATABASE_URL: DB, PGSCHEMA: SCHEMA, ADMIN_PASSWORD: 'admin-test-pass', SESSION_SECRET: 'x'.repeat(40), SHEETS_URL: `http://127.0.0.1:${PORT + 100}/exec`, SHEETS_SECRET: 'sheet-test-secret-0123456789' }, stdio: 'ignore' });
  for (let i = 0; i < 50; i++) { try { const h = await fetch(B + '/healthz'); if ((await h.json()).db) break; } catch { } await wait(200); }
  const after = (await j('/api/admin/backup')).body.lastOk;
  assert.ok(after); assert.ok(Math.abs(new Date(after) - new Date(r.rows[0].v)) < 2000);
});

test('a question that never had a backup job (asked before the sheet was connected) keeps its image when deleted', async () => {
  sheetDown = true;
  const id = (await j('/api/c/test-two/questions', { method: 'POST', token: stu.token, ck: false, body: { body: 'سؤال قبل الربط', images: [{ data: PNG, w: 1, h: 1 }] } })).body.question.id;
  const c = new pg.Client({ connectionString: DB }); await c.connect();
  await c.query(`delete from ${SCHEMA}.sheet_outbox where qid=$1`, [id]); // as if the backup was off when it was asked
  await c.end();
  assert.equal((await j('/api/admin/questions/' + id, { method: 'DELETE' })).status, 200);
  sheetDown = false;
  await j('/api/admin/backup/retry', { method: 'POST', body: {} });
  for (let i = 0; i < 40 && !gas.rowOf(id); i++) await wait(250);
  const r = gas.rowOf(id);
  assert.equal(r[5], 'سؤال قبل الربط'); assert.equal(r[12], 'محذوف'); assert.match(r[6], /^https:\/\/drive\.example\//);
  assert.match(r[14], /^[0-9a-f-]{36}$/);
});

test('an update that creates the first row carries the images; once confirmed, updates stop sending them', async () => {
  sheetDown = true;
  const id = (await j('/api/c/test-two/questions', { method: 'POST', token: stu.token, ck: false, body: { body: 'سؤال بلا وظيفة', images: [{ data: PNG, w: 1, h: 1 }] } })).body.question.id;
  const c = new pg.Client({ connectionString: DB }); await c.connect();
  await c.query(`delete from ${SCHEMA}.sheet_outbox where qid=$1`, [id]);
  sheetDown = false;
  const n0 = sheetRows.length;
  await j('/api/admin/questions/' + id, { method: 'PATCH', body: { reply: 'أول رد' } });
  for (let i = 0; i < 30 && !gas.rowOf(id); i++) await wait(200);
  assert.match(gas.rowOf(id)[6], /^https:\/\/drive\.example\//);
  assert.equal(sheetRows.slice(n0).find(r => r.row.id === id).images.length, 1);
  assert.equal((await c.query(`select sheet_ok from ${SCHEMA}.questions where id=$1`, [id])).rows[0].sheet_ok, true);
  await c.end();
  const n1 = sheetRows.length;
  await j('/api/admin/questions/' + id, { method: 'PATCH', body: { reply: 'رد ثاني' } });
  for (let i = 0; i < 30 && !sheetRows.slice(n1).some(r => r.row.id === id); i++) await wait(200);
  assert.equal(sheetRows.slice(n1).find(r => r.row.id === id).images, undefined);
  assert.equal(gas.rowOf(id)[10], 'رد ثاني');
});
