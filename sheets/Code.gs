/**
 * اسأل الظاهرة — نسخة احتياطية على Google Sheets
 * كل سؤال ينكتب بسطر، وصوره تنحفظ بمجلد على Google Drive.
 * التحديثات (الرد، البث، الحذف) تعدّل نفس السطر حسب رقم السؤال.
 *
 * 1) Deploy ← New deployment ← Web app: Execute as = Me، Who has access = Anyone.
 * 2) انسخ رابط الـ Web app وحطه بريندر باسم SHEETS_URL.
 * 3) أول اتصال من الموقع يثبّت السر المشترك (SHEETS_SECRET) بخصائص السكربت تلقائياً.
 */
const SHEET_NAME = 'الأسئلة';
const FOLDER_NAME = 'اسأل الظاهرة - صور الأسئلة';
const HEAD = ['رقم السؤال', 'وقت السؤال', 'الدورة', 'رابط الدورة', 'الطالب', 'السؤال', 'الصور',
  'بقائمة البث', 'انجاوب بالبث', 'رابط البث', 'الرد', 'وقت الرد', 'الحالة', 'آخر تحديث', 'المفتاح'];

function doPost(e) {
  let p;
  try { p = JSON.parse(e.postData.contents); } catch (err) { return out({ ok: false, error: 'bad json' }); }
  const props = PropertiesService.getScriptProperties();
  let secret = props.getProperty('SECRET');
  // first ping from the site sets the shared secret (nobody has to type it); after that it never changes from outside
  if (!secret && p.event === 'ping' && typeof p.secret === 'string' && p.secret.length >= 20) { props.setProperty('SECRET', p.secret); secret = p.secret; }
  if (!secret || p.secret !== secret) return out({ ok: false, error: 'bad secret' }); // checked before taking the lock
  if (p.event === 'ping') { // prove the sheet and the Drive folder are both reachable with this deployment's rights
    try { sheet().getLastRow(); folder(); return out({ ok: true }); } catch (err) { return out({ ok: false, error: 'access: ' + err }); }
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = sheet();
    const r = p.row || {};
    let n = findRow(sh, r);
    if (p.event === 'delete' && !r.course) { // no snapshot: just mark the row, if there is one
      if (n) sh.getRange(n, 13, 1, 2).setValues([['محذوف', new Date()]]);
      return out({ ok: true });
    }
    // a delete carries the question's last saved state: it is written in full (the row is created if the
    // sheet never saw it, and changes whose updates were still waiting are kept), then marked deleted
    if (!n) { // the key goes in with the new row, so a retry after a failed write finds this row again
      const blank = HEAD.map(() => ''); blank[0] = r.id; blank[14] = r.key || '';
      sh.appendRow(blank); n = sh.getLastRow();
    }
    let links = sh.getRange(n, 7).getValue();
    if (!links && p.images && p.images.length) links = saveImages(p.images).join('\n');
    sh.getRange(n, 1, 1, HEAD.length).setValues([[
      r.id, date(r.at), txt(r.course), txt(r.slug ? '/c/' + r.slug : ''), txt(r.student), txt(r.body), links || '',
      r.queued ? 'نعم' : '', r.live ? date(r.live) : '', txt(r.liveUrl), txt(r.reply), date(r.repliedAt),
      p.event === 'delete' ? 'محذوف' : r.hidden ? 'مخفي' : 'موجود', new Date(), r.key || '',
    ]]);
    return out({ ok: true });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  } finally { lock.releaseLock(); }
}

function doGet() { return out({ ok: true, name: 'ask-esam backup' }); }

function sheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold').setBackground('#052046').setFontColor('#FCD904');
    sh.setFrozenRows(1);
    sh.setRightToLeft(true);
    sh.setColumnWidth(6, 420); sh.setColumnWidth(11, 420); sh.hideColumns(15);
  } else if (sh.getRange(1, 15).getValue() !== HEAD[14]) { // a sheet made by an older version gets the key column
    sh.getRange(1, 15).setValue(HEAD[14]).setFontWeight('bold').setBackground('#052046').setFontColor('#FCD904');
    sh.hideColumns(15);
  }
  return sh;
}

// rows are found by the question's permanent key (column 15), so a new database that restarts numbering never overwrites old rows.
// a row written before keys existed (same number, empty key) is adopted once: it gets the key and is used from then on
function findRow(sh, r) {
  const last = sh.getLastRow();
  if (last < 2) return 0;
  if (r.key) {
    const hit = sh.getRange(2, 15, last - 1, 1).createTextFinder(String(r.key)).matchEntireCell(true).findNext();
    if (hit) return hit.getRow();
  }
  if (!r.id) return 0;
  // adopt only when exactly one unkeyed row has this number AND it is the same question (time asked, student and text);
  // anything ambiguous gets a fresh row instead of overwriting history
  const rows = sh.getRange(2, 1, last - 1, 15).getValues();
  const hits = [];
  rows.forEach((x, i) => { if (String(x[0]) === String(r.id) && !x[14]) hits.push(i); });
  if (hits.length !== 1) return 0;
  if (!r.key) return hits[0] + 2; // a request without a key only reads/marks; nothing is adopted
  const x = rows[hits[0]];
  const sameTime = r.at && x[1] && Math.abs(new Date(x[1]).getTime() - new Date(r.at).getTime()) < 1000;
  // the question text never changes after sending, so it is part of the fingerprint (course names can be renamed, so they are not)
  if (!sameTime || String(x[4]) !== txt(r.student) || String(x[5]) !== txt(r.body)) return 0;
  sh.getRange(hits[0] + 2, 15).setValue(r.key);
  return hits[0] + 2;
}

function folder() {
  const it = DriveApp.getFoldersByName(FOLDER_NAME);
  return it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER_NAME);
}
// a retry after a failed sheet write reuses the files it already made (names are unique per question)
function saveImages(images) {
  const f = folder();
  return images.map(im => {
    const old = f.getFilesByName(im.name);
    return (old.hasNext() ? old.next() : f.createFile(Utilities.newBlob(Utilities.base64Decode(im.data), im.mime, im.name))).getUrl();
  });
}

function date(v) { return v ? new Date(v) : ''; }
// student text never runs as a formula: anything starting with = + - @ (or a tab/CR) is stored as plain text
function txt(v) { v = v == null ? '' : String(v); return /^\s*[=+\-@]/.test(v) || /^[\t\r]/.test(v) ? "'" + v : v; }
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
