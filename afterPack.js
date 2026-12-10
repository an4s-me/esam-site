'use strict';
/* بعد تجميع البرنامج: ضع الأيقونة ومعلومات النسخة داخل GeoLab.exe بمكتبة resedit (جافاسكربت صِرف، فلا حاجة إلى wine على لينكس). */
const fs = require('fs');
const path = require('path');

exports.default = async function afterPack(ctx) {
  if (ctx.electronPlatformName !== 'win32') return;
  const { NtExecutable, NtExecutableResource, Resource, Data } = await import('resedit');
  const info = ctx.packager.appInfo;
  const exePath = path.join(ctx.appOutDir, info.productFilename + '.exe');
  const exe = NtExecutable.from(fs.readFileSync(exePath), { ignoreCert: true });
  const res = NtExecutableResource.from(exe);

  const ico = Data.IconFile.from(fs.readFileSync(path.join(__dirname, 'build', 'icon.ico')));
  const groups = Resource.IconGroupEntry.fromEntries(res.entries);
  const id = groups.length ? groups[0].id : 1, lang = groups.length ? groups[0].lang : 1033;
  Resource.IconGroupEntry.replaceIconsForResource(res.entries, id, lang, ico.icons.map((i) => i.data));

  const vi = Resource.VersionInfo.fromEntries(res.entries)[0];
  const [a, b, c] = info.version.split('.').map((x) => parseInt(x, 10) || 0);
  vi.setFileVersion(a, b, c, 0, 1033); vi.setProductVersion(a, b, c, 0, 1033);
  vi.setStringValues({ lang: 1033, codepage: 1200 }, {
    ProductName: 'مختبر الهندسة الفضائية', FileDescription: 'مختبر الهندسة الفضائية', CompanyName: info.companyName || 'GeoLab',
    LegalCopyright: '', OriginalFilename: info.productFilename + '.exe', InternalName: info.productFilename,
  });
  vi.outputToResourceEntries(res.entries);
  res.outputResource(exe);
  fs.writeFileSync(exePath, Buffer.from(exe.generate()));
  // مكتبتا WebGPU (‏D3D12) لا يستعملهما المختبر (WebGL فقط): حذفهما يصغّر ملف التنصيب
  for (const f of ['dxcompiler.dll', 'dxil.dll']) fs.rmSync(path.join(ctx.appOutDir, f), { force: true });
  console.log('  • exe resources set (icon, version ' + info.version + ')');
};
