// A small in-memory Google Apps Script runtime: runs the real sheets/Code.gs against a fake
// spreadsheet and Drive folder, so tests exercise the script itself, not a stand-in.
import fs from 'node:fs';
import vm from 'node:vm';

export function loadCodeGs(file = new URL('../sheets/Code.gs', import.meta.url)) {
  const props = new Map();
  const sheets = new Map();
  const files = [];
  const folders = new Map();
  let failAccess = false, failWrites = 0;

  const makeSheet = name => {
    const data = []; // data[r-1][c-1]
    const cell = (r, c) => (data[r - 1] || [])[c - 1] ?? '';
    const range = (r, c, nr = 1, nc = 1) => ({
      setValues(v) { if (failWrites > 0 && r > 1) { failWrites--; throw new Error('Service Spreadsheets failed while accessing document'); } for (let i = 0; i < nr; i++) { data[r - 1 + i] ||= []; for (let k = 0; k < nc; k++) data[r - 1 + i][c - 1 + k] = v[i][k]; } return this; },
      getValue: () => cell(r, c),
      setValue(v) { data[r - 1] ||= []; data[r - 1][c - 1] = v; return this; },
      getValues: () => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, k) => cell(r + i, c + k))),
      setFontWeight() { return this; }, setBackground() { return this; }, setFontColor() { return this; },
      createTextFinder(t) {
        return {
          matchEntireCell() { return this; },
          findNext() {
            for (let i = 0; i < nr; i++) for (let k = 0; k < nc; k++) if (String(cell(r + i, c + k)) === String(t)) return { getRow: () => r + i };
            return null;
          },
        };
      },
    });
    return {
      name, data,
      getRange: range,
      getLastRow: () => data.length,
      appendRow(a) { data.push([...a]); },
      setFrozenRows() { }, setRightToLeft() { }, setColumnWidth() { }, hideColumns() { },
    };
  };

  const ctx = {
    console,
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => props.get(k) ?? null, setProperty: (k, v) => props.set(k, v) }) },
    LockService: { getScriptLock: () => ({ waitLock() { }, releaseLock() { } }) },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: s => ({ setMimeType() { return this; }, getContent: () => s }) },
    SpreadsheetApp: {
      getActiveSpreadsheet: () => {
        if (failAccess) throw new Error('You do not have permission to access the requested document.');
        return {
          getSheetByName: n => sheets.get(n) || null,
          insertSheet: n => { const s = makeSheet(n); sheets.set(n, s); return s; },
        };
      },
    },
    DriveApp: {
      getFoldersByName: n => { const f = folders.get(n); let done = !f; return { hasNext: () => !done, next: () => { done = true; return f; } }; },
      createFolder: n => {
        const f = { name: n,
          getFilesByName: nm => { const hit = files.filter(x => x.name === nm); let i = 0; return { hasNext: () => i < hit.length, next: () => { const x = hit[i++]; return { getUrl: () => 'https://drive.example/' + x.id }; } }; },
          createFile: b => { const id = 'f' + (files.length + 1); files.push({ id, ...b }); return { getUrl: () => 'https://drive.example/' + id }; } };
        folders.set(n, f); return f;
      },
    },
    Utilities: {
      base64Decode: s => Buffer.from(s, 'base64'),
      newBlob: (bytes, mime, name) => ({ bytes, mime, name }),
    },
    Date,
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: 'Code.gs' });

  const post = body => JSON.parse(ctx.doPost({ postData: { contents: typeof body === 'string' ? body : JSON.stringify(body) } }).getContent());
  const rows = () => { const s = sheets.get('الأسئلة'); return s ? s.data.slice(1) : []; };
  const rowOf = id => rows().find(r => String(r[0]) === String(id));
  // seed a sheet as an older version left it (14 columns, no key)
  const seedLegacy = (head, rows) => { const sh = makeSheet('الأسئلة'); sh.data.push([...head], ...rows.map(r => [...r])); sheets.set('الأسئلة', sh); };
  const header = () => sheets.get('الأسئلة')?.data[0];
  return { post, rows, rowOf, files, props, seedLegacy, header, setFailAccess: v => { failAccess = v; }, failNextWrites: k => { failWrites = k; } };
}
