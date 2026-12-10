#!/usr/bin/env node
'use strict';
/* يبني ملف تنصيب ويندوز لمختبر الهندسة الفضائية.
   node build.js [--src <مجلد الموقع الذي فيه geo و fonts>] [--version 1.0.0]
                 [--teacher "اسم المدرّس"] [--skin layl|nahar|waraq|sabbura|mukhattat|neon] [--lock] [--dir]
   --teacher يثبّت الاسم داخل النسخة (لا يتغيّر من البرنامج). --skin يجعل المظهر الافتراضي، ومع --lock يصير الوحيد.
   --dir يبني مجلد البرنامج فقط بلا ملف تنصيب (أسرع، للفحص). */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : (process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : true); };
const here = __dirname;
const src = path.resolve(arg('src', path.join(here, '..', 'lab')));
const SKINS = ['layl', 'nahar', 'waraq', 'sabbura', 'mukhattat', 'neon'];
const skin = arg('skin', '');
if (skin && !SKINS.includes(skin)) { console.error('مظهر غير معروف: ' + skin); process.exit(1); }
for (const d of ['geo', 'fonts']) if (!fs.existsSync(path.join(src, d))) { console.error('لا يوجد المجلد ' + path.join(src, d)); process.exit(1); }

// 1) ملفات المختبر كما هي على الموقع (بلا عامل الخدمة: البرنامج لا يحتاجه)
const www = path.join(here, 'www');
fs.rmSync(www, { recursive: true, force: true });
fs.cpSync(path.join(src, 'geo'), path.join(www, 'geo'), { recursive: true, filter: (f) => path.basename(f) !== 'sw.js' });
fs.cpSync(path.join(src, 'fonts'), path.join(www, 'fonts'), { recursive: true });

// 2) إعدادات النسخة
const pkgFile = path.join(here, 'package.json');
const pkg = JSON.parse(fs.readFileSync(pkgFile, 'utf8'));
const version = String(arg('version', pkg.version));
if (version !== pkg.version) { pkg.version = version; fs.writeFileSync(pkgFile, JSON.stringify(pkg, null, 2) + '\n'); }
const teacher = arg('teacher', '') === true ? '' : String(arg('teacher', '')).slice(0, 40);
const cfg = { title: 'مختبر الهندسة الفضائية', entry: 'geo/index.html', teacher, skin: skin || '', lockSkin: !!(skin && arg('lock', false)) };
fs.writeFileSync(path.join(here, 'config.json'), JSON.stringify(cfg, null, 2) + '\n');
console.log('config', cfg, 'version', version);

// 3) البناء
// على غير ويندوز: tools/wine بديل صغير يستخرج ملف الإزالة بلا wine حقيقي (انظر الملف)
const env = { ...process.env };
if (process.platform !== 'win32') { env.PATH = path.join(here, 'tools') + path.delimiter + env.PATH; env.USE_SYSTEM_WINE = 'true'; }
const r = spawnSync(process.execPath, [require.resolve('electron-builder/cli.js'), '--win', arg('dir', false) ? 'dir' : 'nsis', '--x64', '--publish', 'never'], { cwd: here, stdio: 'inherit', env });
process.exit(r.status || 0);
