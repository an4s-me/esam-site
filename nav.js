/* مشترك بين المختبرين: زر الرجوع داخل البرنامج، وحماية المنزلقات من التمرير باللمس. */
const NAV=(()=>{
/* ── زر الرجوع ──
   كل شاشة لها خطوة في سجل المتصفح: تجربة، فهرس، لوحة، عرض الصف. الرجوع يرجع خطوة داخل المختبر ولا يخرج منه مباشرة. */
let A=null,cur='',busy=0,seeded=false,ix=0,skip=0;const stack=[];
const key=s=>JSON.stringify(s),url=s=>A.hash?A.hash(s):location.href;
const put=(k,s)=>{if(k==='pushState'){ix++;stack.length=ix}stack[ix]=key(s);try{history[k]({nav:s,ix},'',url(s))}catch(_){}};
function poll(){if(!A||busy>performance.now())return;let s;try{s=A.get()}catch(_){return}const k=key(s);if(k===cur)return;const o=JSON.parse(cur);cur=k;
 /* إغلاق لوحة أو خروج من العرض باليد: نرجع إلى الخطوة التي قبلها بدل أن نكدّس خطوة جديدة */
 if(ix>0&&stack[ix-1]===k&&A.depth(s)<A.depth(o)){skip=1;busy=performance.now()+500;history.back();return}
 put('pushState',s)}
function init(a){A=a;cur=key(A.get());ix=history.state&&history.state.ix||0;put('replaceState',JSON.parse(cur));if(ix>0)seeded=true;setInterval(poll,250);
 addEventListener('popstate',e=>{const h=e.state;if(h&&h.ix!=null)ix=h.ix;if(skip){skip=0;return}const s=h&&h.nav||(A.parse&&A.parse(location.hash));if(!s)return;busy=performance.now()+650;try{A.set(s)}catch(x){console.error(x)}setTimeout(()=>{try{cur=key(A.get())}catch(_){}stack[ix]=cur;put('replaceState',JSON.parse(cur));busy=0},600)});
 /* أول لمسة: نضع الفهرس تحت الشاشة الحالية، فأول رجوع يفتح الفهرس */
 const seed=()=>{removeEventListener('pointerdown',seed,true);removeEventListener('keydown',seed,true);if(seeded)return;seeded=true;const s=JSON.parse(cur);if(A.home&&!A.isHome(s)){put('replaceState',A.home(s));put('pushState',s)}};
 addEventListener('pointerdown',seed,true);addEventListener('keydown',seed,true)}
/* ── المنزلقات باللمس ──
   إصبع يمرّر اللوح فوق منزلق لا يغيّر قيمته: ننتظر حتى يتبيّن اتجاه الحركة. أفقية = تغيير، عمودية = تمرير، نقرة = تغيير. */
let g=null;const rng=e=>e.target&&e.target.matches&&e.target.matches('input[type=range]')?e.target:null;
const fire=(el,t)=>{const v=new Event(t,{bubbles:true});v.nav=1;el.dispatchEvent(v)};
document.addEventListener('touchstart',e=>{const el=rng(e);g=null;if(!el||e.touches.length!==1)return;const t=e.touches[0];g={el,v:el.value,n:el.value,x:t.clientX,y:t.clientY,m:0}},{capture:true,passive:true});
document.addEventListener('touchmove',e=>{if(!g||g.m||!e.touches.length)return;const t=e.touches[0],dx=Math.abs(t.clientX-g.x),dy=Math.abs(t.clientY-g.y);if(Math.max(dx,dy)<7)return;if(dx>dy*1.15){g.m=1;if(g.n!==g.v){g.el.value=g.n;fire(g.el,'input')}}else{g.m=-1;g.el.value=g.v}},{capture:true,passive:true});
for(const k of['input','change'])document.addEventListener(k,e=>{if(!g||e.nav||e.target!==g.el||g.m===1)return;e.stopImmediatePropagation();if(g.m===0)g.n=g.el.value;else g.el.value=g.v},true);
const end=c=>()=>{const q=g;if(!q)return;if(q.m===0&&!c){if(q.n!==q.v){q.el.value=q.n;fire(q.el,'input');fire(q.el,'change')}}else if(q.m!==1)q.el.value=q.v;setTimeout(()=>{if(g===q)g=null},60)};
document.addEventListener('touchend',end(0),true);document.addEventListener('touchcancel',end(1),true);
return {init,poll,get cur(){return cur}}})();
