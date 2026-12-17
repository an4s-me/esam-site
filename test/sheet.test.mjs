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
