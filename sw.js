/* عامل الخدمة لمختبر الفيزياء: يحفظ ملفات المختبر على الجهاز، فيفتح ويعمل حتى لو انقطع الإنترنت بنصف الدرس.
   ملفات المختبر: الشبكة أولاً حتى يصل كل تحديث فوراً، والمحفوظ عند انقطاعها أو بطئها. المكتبة والخطوط والصور: المحفوظ أولاً. */
const V='lab-v1',CORE=['./','index.html','shell.css','nav.js','core.js','basics.js','a.js','b.js','c.js','bench3d.js','more.js','tutor.js','flux.js','skins.js','optics3d.js','doctor.js','shell.js','book.js','link.js','fonts/fonts.css','vendor/three.min.js','vendor/OrbitControls.js'],
 FONT=['fonts/alexandria-arabic-wght-normal.woff2','fonts/alexandria-latin-wght-normal.woff2','fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2','fonts/ibm-plex-sans-arabic-arabic-500-normal.woff2','fonts/ibm-plex-sans-arabic-arabic-600-normal.woff2','fonts/ibm-plex-sans-arabic-arabic-700-normal.woff2','fonts/ibm-plex-sans-arabic-latin-400-normal.woff2','fonts/ibm-plex-sans-arabic-latin-600-normal.woff2','fonts/lexend-latin-wght-normal.woff2'],ROOT=new URL('./',self.location).pathname;
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE).then(()=>Promise.allSettled(FONT.map(f=>c.add(f))))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('lab-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(ROOT)||u.pathname.startsWith(ROOT+'geo/'))return;/* مختبر الهندسة له عامله الخاص */
 const nav=r.mode==='navigate',key=nav?u.origin+u.pathname:r,fresh=nav||/^[^/]*\.(js|css|html)$/.test(u.pathname.slice(ROOT.length));
 e.respondWith(caches.open(V).then(async c=>{const hit=await c.match(key,{ignoreSearch:nav}),net=()=>fetch(r).then(x=>{if(x.ok)c.put(key,x.clone());return x});
  if(!fresh)return hit||net().catch(()=>Response.error());
  try{return await Promise.race([net(),new Promise((_,no)=>setTimeout(no,hit?3500:20000))])}catch{return hit||Response.error()}}))});
