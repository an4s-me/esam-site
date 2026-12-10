'use strict';
/* مختبر الهندسة الفضائية — برنامج ويندوز.
   صفحات المختبر نفسها التي على الموقع، تُخدَم من ملفات البرنامج عبر بروتوكول محلي app:// فلا يحتاج شبكة. */
const { app, BrowserWindow, protocol, shell, Menu, dialog, ipcMain, session } = require('electron');
const path = require('path');
const fs = require('fs');

const WWW = path.join(__dirname, 'www');
const BAKED = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8'));
const ORIGIN = 'app://lab/';
const TEST_DIR = process.env.GEOLAB_TEST_DIR || ''; // للفحص الآلي فقط: يحفظ الملفات هنا بلا نافذة حفظ
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2', '.woff': 'font/woff',
};

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, codeCache: true } },
]);
app.commandLine.appendSwitch('ignore-gpu-blocklist'); // أجهزة المدارس القديمة: اسمح بـ WebGL متى أمكن
// برنامج بلا شبكة: أوقف تحديثات مكوّنات Chromium واتصالاته الخلفية
app.commandLine.appendSwitch('disable-component-update');
app.commandLine.appendSwitch('disable-background-networking');
app.commandLine.appendSwitch('disable-features', 'OptimizationHints,MediaRouter,Translate,AutofillServerCommunication');
// ضمان صريح: لا يُحلّ أي اسم نطاق ولا يُستعمل وكيل، فلا يخرج من البرنامج أي اتصال. الروابط الخارجية تُفتح في متصفح الجهاز
app.commandLine.appendSwitch('no-proxy-server');
app.commandLine.appendSwitch('host-resolver-rules', 'MAP * ~NOTFOUND');

if (!app.requestSingleInstanceLock()) { app.quit(); }

let win = null;
const settingsFile = () => path.join(app.getPath('userData'), 'settings.json');
const readSettings = () => { try { return JSON.parse(fs.readFileSync(settingsFile(), 'utf8')); } catch { return {}; } };
const writeSettings = (s) => { try { fs.mkdirSync(path.dirname(settingsFile()), { recursive: true }); fs.writeFileSync(settingsFile(), JSON.stringify(s)); } catch { /* القرص للقراءة فقط: الاسم لا يُحفظ */ } };

function startUrl() {
  const q = new URLSearchParams();
  const name = String(BAKED.teacher || readSettings().teacher || '').slice(0, 40);
  if (name) q.set('n', name);
  if (BAKED.skin) { if (BAKED.lockSkin) { q.set('skin', BAKED.skin); q.set('lock', '1'); } else q.set('dskin', BAKED.skin); }
  const s = q.toString();
  return ORIGIN + BAKED.entry + (s ? '?' + s : '');
}

async function serve(request) {
  try {
    const u = new URL(request.url);
    let p = decodeURIComponent(u.pathname);
    if (p.endsWith('/')) p += 'index.html';
    const file = path.normalize(path.join(WWW, p));
    if (u.host !== 'lab' || !file.startsWith(WWW + path.sep)) return new Response('Forbidden', { status: 403 });
    const body = await fs.promises.readFile(file);
    return new Response(body, { headers: { 'content-type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-cache' } });
  } catch { return new Response('Not found', { status: 404 }); }
}

const fromApp = (e) => { try { return (e.senderFrame ? e.senderFrame.url : e.sender.getURL()).startsWith(ORIGIN); } catch { return false; } };
const safeName = (s) => String(s || 'geolab').replace(/[\\/:*?"<>|\u0000-\u001f]/g, ' ').trim().slice(0, 80) || 'geolab';

function createWindow() {
  win = new BrowserWindow({
    width: 1366, height: 820, minWidth: 880, minHeight: 600, show: false, backgroundColor: '#ffffff', // أبيض عمداً: لون خلفية النافذة يُطبع في هوامش الورقة
   
    title: BAKED.title, icon: path.join(__dirname, 'icon.png'), autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false },
  });
  const wc = win.webContents;
  win.once('ready-to-show', () => { if (!TEST_DIR) win.maximize(); win.show(); });
  win.on('page-title-updated', (e) => e.preventDefault()); // العنوان ثابت باسم البرنامج
  win.on('closed', () => { win = null; });

  // لا يغادر البرنامج ملفاته: أي رابط خارجي يفتح في متصفح الجهاز
  wc.setWindowOpenHandler(({ url }) => { if (/^https?:\/\//i.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  wc.on('will-navigate', (e, url) => { if (!url.startsWith(ORIGIN)) { e.preventDefault(); if (/^https?:\/\//i.test(url)) shell.openExternal(url); } });

  // اختصارات بلا قائمة: F11 ملء الشاشة، F5 إعادة تحميل، Ctrl مع + و - و 0 للتكبير
  wc.on('before-input-event', (e, k) => {
    if (k.type !== 'keyDown') return;
    const ctrl = k.control || k.meta;
    if (k.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    else if (k.key === 'F5' || (ctrl && k.key.toLowerCase() === 'r')) { wc.reload(); e.preventDefault(); }
    else if (ctrl && (k.key === '=' || k.key === '+')) { wc.setZoomLevel(Math.min(3, wc.getZoomLevel() + 0.5)); e.preventDefault(); }
    else if (ctrl && k.key === '-') { wc.setZoomLevel(Math.max(-2, wc.getZoomLevel() - 0.5)); e.preventDefault(); }
    else if (ctrl && k.key === '0') { wc.setZoomLevel(0); e.preventDefault(); }
    else if (ctrl && k.shift && k.key.toLowerCase() === 'i') { wc.toggleDevTools(); e.preventDefault(); }
  });
  win.loadURL(startUrl());
}

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on('window-all-closed', () => app.quit());

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  protocol.handle('app', serve);
  const ses = session.defaultSession;
  ses.setSpellCheckerEnabled(false); // لا تدقيق إملائي ولا تنزيل قواميس
  ses.setPermissionRequestHandler((wc, perm, cb) => cb(['clipboard-sanitized-write', 'clipboard-read', 'fullscreen'].includes(perm)));
  // تنزيل الصور والملفات: نافذة «حفظ باسم» تبدأ من مجلد التنزيلات
  ses.on('will-download', (e, item) => {
    if (TEST_DIR) item.setSavePath(path.join(TEST_DIR, item.getFilename()));
    else item.setSaveDialogOptions({ defaultPath: path.join(app.getPath('downloads'), item.getFilename()) });
  });

  ipcMain.on('lab:info', (e) => { e.returnValue = fromApp(e) ? { version: app.getVersion(), lockName: !!BAKED.teacher, lockSkin: !!BAKED.lockSkin } : null; });
  ipcMain.handle('lab:teacher', (e, name) => {
    if (!fromApp(e) || BAKED.teacher || !win) return false;
    const s = readSettings(); s.teacher = String(name || '').slice(0, 40); writeSettings(s);
    win.loadURL(startUrl()); return true;
  });
  ipcMain.handle('lab:pdf', async (e, name) => {
    if (!fromApp(e) || !win) return '';
    const data = await win.webContents.printToPDF({ printBackground: true, pageSize: 'A4', preferCSSPageSize: true }); // الهوامش من @page في صفحة المختبر (10mm)
    let file = TEST_DIR ? path.join(TEST_DIR, safeName(name) + '.pdf') : '';
    if (!file) {
      const r = await dialog.showSaveDialog(win, { title: 'حفظ PDF', defaultPath: path.join(app.getPath('documents'), safeName(name) + '.pdf'), filters: [{ name: 'PDF', extensions: ['pdf'] }] });
      if (r.canceled || !r.filePath) return '';
      file = r.filePath;
    }
    await fs.promises.writeFile(file, data);
    return path.basename(file);
  });
  createWindow();
});
