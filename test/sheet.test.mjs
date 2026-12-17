// Runs the real sheets/Code.gs in an in-memory Apps Script runtime (test/gas.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadCodeGs } from './gas.mjs';

const SECRET = 'secret-for-sheet-tests-123';
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC';
const row = (o = {}) => ({ id: 7, at: '2026-12-17T10:00:00Z', course: 'دورة', slug: 'abc', student: 'علي حسن', body: 'سؤال', ...o });

test('first ping sets the secret; another secret is refused after that', () => {
  const g = loadCodeGs();
  assert.equal(g.post({ secret: 'short', event: 'ping' }).ok, false);
  assert.equal(g.post({ secret: SECRET, event: 'ping' }).ok, true);
  assert.equal(g.props.get('SECRET'), SECRET);
  assert.equal(g.post({ secret: 'another-secret-value-xyz', event: 'ping' }).error, 'bad secret');
  assert.equal(g.post({ secret: 'another-secret-value-xyz', event: 'question', row: row() }).error, 'bad secret');
  assert.equal(g.rows().length, 0);
});

test('ping fails when the sheet cannot be opened', () => {
  const g = loadCodeGs();
  g.post({ secret: SECRET, event: 'ping' });
  g.setFailAccess(true);
  const r = g.post({ secret: SECRET, event: 'ping' });
  assert.equal(r.ok, false); assert.match(r.error, /^access/);
});

test('question, update and images: one row per question, images saved once', () => {
  const g = loadCodeGs(); g.post({ secret: SECRET, event: 'ping' });
  g.post({ secret: SECRET, event: 'question', row: row(), images: [{ name: 'q7-1.png', mime: 'image/png', data: PNG }] });
  g.post({ secret: SECRET, event: 'update', row: row({ reply: 'الجواب', repliedAt: '2026-12-17T11:00:00Z' }) });
  g.post({ secret: SECRET, event: 'question', row: row({ reply: 'الجواب', repliedAt: '2026-12-17T11:00:00Z' }), images: [{ name: 'q7-1.png', mime: 'image/png', data: PNG }] }); // a late retry carries the current state
  assert.equal(g.rows().length, 1);
  assert.equal(g.files.length, 1);
  const r = g.rowOf(7);
  assert.equal(r[6], 'https://drive.example/f1');
  assert.equal(r[10], 'الجواب');
  assert.equal(r[12], 'موجود');
});

test('delete with a snapshot updates an existing row (a reply that never arrived is kept) and marks it', () => {
  const g = loadCodeGs(); g.post({ secret: SECRET, event: 'ping' });
  g.post({ secret: SECRET, event: 'question', row: row(), images: [{ name: 'q7-1.png', mime: 'image/png', data: PNG }] });
  // the reply update was lost while the sheet was down; the delete carries the last state
  g.post({ secret: SECRET, event: 'delete', row: row({ reply: 'رد أخير', repliedAt: '2026-12-17T12:00:00Z' }), images: [{ name: 'q7-1.png', mime: 'image/png', data: PNG }] });
  const r = g.rowOf(7);
  assert.equal(r[10], 'رد أخير');
  assert.equal(r[12], 'محذوف');
  assert.equal(r[6], 'https://drive.example/f1', 'existing image links kept');
  assert.equal(g.files.length, 1, 'images not uploaded twice');
});

test('delete for a question the sheet never saw creates the row with its images', () => {
  const g = loadCodeGs(); g.post({ secret: SECRET, event: 'ping' });
  g.post({ secret: SECRET, event: 'delete', row: row({ id: 9 }), images: [{ name: 'q9-1.png', mime: 'image/png', data: PNG }] });
  const r = g.rowOf(9);
  assert.equal(r[5], 'سؤال'); assert.equal(r[12], 'محذوف'); assert.equal(g.files.length, 1);
});

test('delete without a snapshot only marks the row', () => {
  const g = loadCodeGs(); g.post({ secret: SECRET, event: 'ping' });
  g.post({ secret: SECRET, event: 'question', row: row() });
  g.post({ secret: SECRET, event: 'delete', row: { id: 7 } });
  assert.equal(g.rowOf(7)[5], 'سؤال'); assert.equal(g.rowOf(7)[12], 'محذوف');
  g.post({ secret: SECRET, event: 'delete', row: { id: 99 } });
  assert.equal(g.rows().length, 1);
});

test('student text never becomes a formula', () => {
  const g = loadCodeGs(); g.post({ secret: SECRET, event: 'ping' });
  g.post({ secret: SECRET, event: 'question', row: row({ body: '=IMPORTXML("http://x")', student: ' +1', reply: '@x' }) });
  const r = g.rowOf(7);
  assert.equal(r[5], "'=IMPORTXML(\"http://x\")"); assert.equal(r[4], "' +1"); assert.equal(r[10], "'@x");
});

test('a retry after a failed sheet write reuses the Drive files it already made', () => {
  const g = loadCodeGs(); g.post({ secret: SECRET, event: 'ping' });
  const imgs = [{ name: 'q7-k1-1.png', mime: 'image/png', data: PNG }, { name: 'q7-k1-2.png', mime: 'image/png', data: PNG }];
  g.failNextWrites(1);
  assert.equal(g.post({ secret: SECRET, event: 'question', row: row({ key: 'k1' }), images: imgs }).ok, false);
  assert.equal(g.files.length, 2);
  assert.equal(g.post({ secret: SECRET, event: 'question', row: row({ key: 'k1' }), images: imgs }).ok, true);
  assert.equal(g.files.length, 2, 'no duplicate files');
  assert.equal(g.rows().length, 1, 'no duplicate row');
  assert.equal(g.rowOf(7)[6], 'https://drive.example/f1\nhttps://drive.example/f2');
});

test('rows are matched by the permanent key, so a new database reusing number 7 gets its own row', () => {
  const g = loadCodeGs(); g.post({ secret: SECRET, event: 'ping' });
  g.post({ secret: SECRET, event: 'question', row: row({ key: 'old-db-key', body: 'قديم' }) });
  g.post({ secret: SECRET, event: 'question', row: row({ key: 'new-db-key', body: 'جديد' }) });
  g.post({ secret: SECRET, event: 'update', row: row({ key: 'new-db-key', body: 'جديد', reply: 'رد' }) });
  assert.equal(g.rows().length, 2);
  const [a, b] = g.rows();
  assert.equal(a[5], 'قديم'); assert.equal(a[10], ''); assert.equal(a[14], 'old-db-key');
  assert.equal(b[5], 'جديد'); assert.equal(b[10], 'رد');
});

test('a sheet from an older version (no key column) is upgraded in place: rows adopted, never duplicated', () => {
  const g = loadCodeGs(); g.post({ secret: SECRET, event: 'ping' });
  const head = ['رقم السؤال', 'وقت السؤال', 'الدورة', 'رابط الدورة', 'الطالب', 'السؤال', 'الصور', 'بقائمة البث', 'انجاوب بالبث', 'رابط البث', 'الرد', 'وقت الرد', 'الحالة', 'آخر تحديث'];
  g.seedLegacy(head, [[42, new Date('2026-12-17T10:00:00Z'), 'دورة', '/c/abc', 'علي حسن', 'سؤال قديم', 'https://drive.example/old', '', '', '', 'رد قديم', '', 'موجود', '']]);
  g.post({ secret: SECRET, event: 'update', row: row({ id: 42, key: 'uuid-42', body: 'سؤال قديم', reply: 'رد جديد' }) });
  assert.equal(g.header()[14], 'المفتاح');
  assert.equal(g.rows().length, 1, 'no duplicate row');
  const r = g.rowOf(42);
  assert.equal(r[14], 'uuid-42'); assert.equal(r[10], 'رد جديد'); assert.equal(r[6], 'https://drive.example/old');
  // once adopted, a different question that reuses number 42 (new database) gets its own row
  g.post({ secret: SECRET, event: 'question', row: row({ id: 42, key: 'uuid-other', body: 'سؤال جديد' }) });
  assert.equal(g.rows().length, 2);
  g.post({ secret: SECRET, event: 'delete', row: row({ id: 42, key: 'uuid-42', body: 'سؤال قديم', reply: 'رد جديد' }) });
  assert.equal(g.rows()[0][12], 'محذوف'); assert.equal(g.rows()[1][12], 'موجود');
});

test('legacy adoption never guesses: two old rows with one number, or a different question, get a fresh row', () => {
  const g = loadCodeGs(); g.post({ secret: SECRET, event: 'ping' });
  const head = ['رقم السؤال', 'وقت السؤال', 'الدورة', 'رابط الدورة', 'الطالب', 'السؤال', 'الصور', 'بقائمة البث', 'انجاوب بالبث', 'رابط البث', 'الرد', 'وقت الرد', 'الحالة', 'آخر تحديث'];
  const t = new Date('2026-12-17T10:00:00Z');
  g.seedLegacy(head, [
    [42, t, 'دورة', '', 'علي حسن', 'أول', '', '', '', '', 'رد أ', '', 'موجود', ''],
    [42, t, 'دورة', '', 'علي حسن', 'ثاني', '', '', '', '', 'رد ب', '', 'موجود', ''],
    [43, new Date('2026-11-01T08:00:00Z'), 'دورة', '', 'سارة', 'قديم 43', '', '', '', '', '', '', 'موجود', ''],
  ]);
  g.post({ secret: SECRET, event: 'update', row: row({ id: 42, key: 'u42', reply: 'جديد' }) });
  g.post({ secret: SECRET, event: 'question', row: row({ id: 43, key: 'u43', student: 'زيد', body: 'سؤال آخر' }) });
  const rows = g.rows();
  assert.equal(rows.length, 5);
  assert.deepEqual(rows.slice(0, 3).map(x => [x[5], x[10], x[14] || '']), [['أول', 'رد أ', ''], ['ثاني', 'رد ب', ''], ['قديم 43', '', '']]);
  assert.equal(rows[3][14], 'u42'); assert.equal(rows[4][14], 'u43');
});

test('legacy adoption also needs the same question text', () => {
  const g = loadCodeGs(); g.post({ secret: SECRET, event: 'ping' });
  const head = ['رقم السؤال', 'وقت السؤال', 'الدورة', 'رابط الدورة', 'الطالب', 'السؤال', 'الصور', 'بقائمة البث', 'انجاوب بالبث', 'رابط البث', 'الرد', 'وقت الرد', 'الحالة', 'آخر تحديث'];
  g.seedLegacy(head, [[42, new Date('2026-12-17T10:00:00Z'), 'دورة', '', 'علي حسن', 'سؤال أ', '', '', '', '', 'رد أ', '', 'موجود', '']]);
  g.post({ secret: SECRET, event: 'question', row: row({ id: 42, key: 'u-b', at: '2026-12-17T10:00:00.500Z', body: 'سؤال ب' }) });
  const rows = g.rows();
  assert.equal(rows.length, 2);
  assert.equal(rows[0][5], 'سؤال أ'); assert.equal(rows[0][10], 'رد أ'); assert.equal(rows[0][14] || '', '');
  assert.equal(rows[1][5], 'سؤال ب'); assert.equal(rows[1][14], 'u-b');
});
