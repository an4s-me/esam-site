/* عامل الخدمة: يحفظ ملفات المختبر على الجهاز ليعمل بلا إنترنت. ملفات المختبر تُجلب من الشبكة أولاً، والمحفوظ يُستعمل عند انقطاعها. */
const V='geo-v4',CORE=['./','index.html','nav.js','app.js','kit.js','aim.js','svg.js','build.js','ask.js','solid.js','data.js','data2.js','m.js','fonts.css','../fonts/fonts.css','vendor/three.module.min.js','vendor/addons/controls/OrbitControls.js','vendor/addons/renderers/CSS2DRenderer.js','vendor/addons/environments/RoomEnvironment.js','vendor/qrcode.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('geo-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
 /* ملفات المختبر نفسها: الشبكة أولاً (فيظهر كل تحديث فوراً) والمحفوظ عند انقطاعها أو بطئها. الخطوط والمكتبة والصور: المحفوظ أولاً. */
 const nav=r.mode==='navigate',key=nav?u.origin+u.pathname:r,fresh=nav||/\/geo\/[^/]*\.(js|css|html)$/.test(u.pathname);
 e.respondWith(caches.open(V).then(async c=>{const hit=await c.match(key,{ignoreSearch:nav}),net=()=>fetch(r).then(x=>{if(x.ok)c.put(key,x.clone());return x});
  if(!fresh)return hit||net().catch(()=>Response.error());
  try{return await Promise.race([net(),new Promise((_,no)=>setTimeout(no,hit?3500:20000))])}catch{return hit||Response.error()}}))});
self.addEventListener('message',e=>{if(!e.data||e.data.t!=='all')return;e.waitUntil(caches.open(V).then(c=>Promise.allSettled(e.data.urls.map(u=>c.match(u).then(h=>h||c.add(u))))).then(r=>e.source&&e.source.postMessage({t:'done',ok:r.filter(x=>x.status==='fulfilled').length,n:r.length})))});
