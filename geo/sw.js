/* عامل الخدمة: يحفظ ملفات المختبر على الجهاز ليعمل بلا إنترنت. يردّ من المحفوظ فوراً ويحدّثه في الخلفية. */
const V='geo-v1',CORE=['./','index.html','app.js','kit.js','build.js','data.js','data2.js','m.js','fonts.css','../fonts/fonts.css','vendor/three.module.min.js','vendor/addons/controls/OrbitControls.js','vendor/addons/renderers/CSS2DRenderer.js','vendor/addons/environments/RoomEnvironment.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('geo-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 e.respondWith(caches.open(V).then(async c=>{const hit=await c.match(r,{ignoreSearch:r.mode==='navigate'}),net=fetch(r).then(x=>{if(x.ok)c.put(r.mode==='navigate'?r.url.split(/[?#]/)[0]:r,x.clone());return x}).catch(()=>hit||Response.error());return hit||net}))});
self.addEventListener('message',e=>{if(!e.data||e.data.t!=='all')return;e.waitUntil(caches.open(V).then(c=>Promise.allSettled(e.data.urls.map(u=>c.match(u).then(h=>h||c.add(u))))).then(r=>e.source&&e.source.postMessage({t:'done',ok:r.filter(x=>x.status==='fulfilled').length,n:r.length})))});
