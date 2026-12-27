/* «مثل الكتاب»: يرتّب التجربة بضغطة كما يرسمها الكتاب، بقطعها وأماكنها وقيمها، ثم تبقى مفتوحة للتعديل.
   LAY: أماكن مأخوذة من شكل النشاط نفسه في الملزمة (الجزء والصفحة مذكوران). ما ليس له شكل هناك يُرتَّب آلياً على طريقة رسم الكتاب:
   المصدر أسفل، والمسار الرئيس أعلاه، والفروع والفولطميتر بينهما. */
const BK=(()=>{
if(typeof B3==='undefined')return null;
const A=B3.api,TY=A.TY,HK=A.HK,$=i=>document.getElementById(i),PI=Math.PI;
const LAY={
 pcap:{b:1,pg:17,kit:[['pcap',-3.25,-1.75,{k:1,d:2}],['sw',.5,-1.75,{closed:true}],['bat',4.25,-1.75,{E:100}],['vm',-3.25,1.5]],sol:[[2,0,1,1],[1,0,0,1],[0,0,2,1],[3,0,0,1],[3,1,0,0]],
  cap:'شُحنت المتسعة إلى 100 V والعازل بين صفيحتيها هواء. افتح المفتاح لتنفصل عن البطارية، ثم اجعل ثابت العزل 2.5: تنزل قراءة الفولطميتر إلى 40 V كما في الشكل.'},
 capser:{b:1,pg:20,kit:[['pcap',-4.25,-1],['pcap',-.25,-1],['bat',4.25,1.5,{E:12}]],sol:[[2,0,0,0],[0,1,1,0],[1,1,2,1]],
  cap:'متسعتان في مسار واحد مع البطارية: الشحنة نفسها على كل صفيحة. أضف فولطميتراً على كل متسعة لتقرأ جهدها.'},
 cappar:{b:1,pg:19,kit:[['pcap',-4.25,-1.25],['pcap',-.25,-1.25],['bat',4.25,1.5,{E:12}]],sol:[[2,0,0,0],[2,0,1,0],[0,1,2,1],[1,1,2,1]],
  cap:'صفيحة من كل متسعة موصولة بالقطب الموجب والأخرى بالسالب: فرق الجهد نفسه على المتسعتين. أضف فولطميتراً للتحقق.'},
 rc:{b:1,pg:27,kit:[['bat',1.25,3,{E:9}],['res',-2,3,{R:47}],['lamp',-5.5,1.25,{Vn:6,Pn:.3,nm:'L₁'}],['lamp',-5.5,-2,{Vn:6,Pn:.3,nm:'L₂'}],['gal',-2,0],['cap',1.5,0,{C:5000}],['sw',5.25,1.5,{closed:false,ex:'K',nm:'K إلى 1'}],['sw',5.25,-1.75,{closed:false,ex:'K',nm:'K إلى 2'}]],
  sol:[[0,0,1,1],[1,0,2,1],[2,0,4,0],[4,1,5,0],[5,1,6,0],[6,1,0,1],[3,0,2,0],[3,1,7,1],[7,0,5,1]],
  cap:'المفتاح المزدوج K ممثَّل بمفتاحين لا يُغلقان معاً. أغلق «إلى 1» فتُشحن المتسعة: ينحرف الكلفانوميتر ويتوهج L₁ لحظة ثم ينطفئ. ثم أغلق «إلى 2» فتُفرَّغ: ينحرف المؤشر إلى الجهة الأخرى ويتوهج L₂.'},
 mutual:{b:1,pg:53,kit:[['bat',-5.25,1.5,{E:1.5}],['sw',-5.25,-1.25,{closed:false}],['ind',-1.5,.25,{L:1,r:4}],['ind',1.5,.25,{L:2,r:4}],['core',0,.25],['gal',5.25,.25]],sol:[[0,0,1,0],[1,1,2,1],[2,0,0,1],[3,0,5,0],[3,1,5,1]],
  cap:'الدائرة الابتدائية يساراً والثانوية يميناً على حلقة حديد واحدة. راقب المؤشر لحظة غلق المفتاح ولحظة فتحه: ينحرف باتجاهين متعاكسين ثم يعود إلى الصفر.'},
 faraday:{b:1,pg:55,kit:[['gal',-4.5,.5],['ind',-.5,.5,{L:2,r:4}],['mag',4.25,.5,{rot:PI}]],sol:[[0,0,1,0],[0,1,1,1]],
  cap:'الساق المغناطيسية تواجه الملف والمؤشر على الصفر. ادفعها نحو الملف ثم أبعدها: ينحرف المؤشر باتجاهين متعاكسين، ويبقى على الصفر ما دامت ساكنة.'},
 movecoil:{b:1,pg:55,kit:[['bat',-5.5,2.5,{E:1.5}],['sw',-2.25,2.5,{closed:true}],['ind',-3.25,-.75,{L:1,r:4}],['ind',2.25,-.75,{L:2,r:4}],['gal',5.5,-.75]],sol:[[0,0,1,0],[1,1,2,1],[2,0,0,1],[3,0,4,0],[3,1,4,1]],
  cap:'الملف الابتدائي موصول بالبطارية فصار مغناطيساً كهربائياً. قرّبه من الملف الثانوي بموازاة محوره ثم أبعده وراقب المؤشر.'},
 self:{b:1,pg:80,kit:[['bat',-5.25,.25,{E:12}],['sw',-2.25,-2.25,{closed:false}],['ind',1,-1.75,{L:5,r:4}],['lamp',1,1.5],['rheo',5,-1.75,{R:4}],['lamp',5,1.5]],sol:[[0,0,1,0],[1,1,2,0],[1,1,4,0],[2,1,3,0],[4,1,5,0],[3,1,0,1],[5,1,0,1]],
  cap:'فرعان على التوازي: ملف مع مصباح، ومقاومة متغيرة مع مصباح مماثل، ومقاومة الريوستات تساوي مقاومة الملف. أغلق المفتاح: مصباح الملف يتأخر ثم يتساوى التوهجان.'},
 neon:{b:1,pg:84,kit:[['bat',-4.5,.5,{E:9}],['sw',-1.25,-2.25,{closed:true}],['ind',1.5,.25,{L:5,r:20}],['neon',5,.25]],sol:[[0,0,1,0],[1,1,2,0],[2,1,0,1],[3,0,2,0],[3,1,2,1]],
  cap:'البطارية 9 V والنيون يحتاج نحو 80 V ليتوهج، فلا يتوهج والمفتاح مغلق. افتح المفتاح: يتوهج لحظة من القوة الدافعة المحتثة في الملف.'},
 gen:{b:1,pg:73,kit:[['gen',-2.5,.25],['lamp',2.5,.25]],sol:[[0,1,1,0],[0,0,1,1]],
  cap:'ملف النواة بين القطبين، والتيار يخرج من الفرشتين إلى المصباح. غيّر سرعة الدوران وراقب التوهج.'},
 react:{b:1,pg:111,kit:[['ac',0,3,{E:12,f:5}],['sw',-4.5,1.5,{closed:true}],['am',-4.5,-.75],['ind',0,-2.5,{L:1,r:2}],['vm',0,.25]],sol:[[0,0,1,0],[1,1,2,0],[2,1,3,0],[3,1,0,1],[4,0,2,0],[4,1,3,1]],
  cap:'زد تردد المذبذب تدريجياً مع بقاء الفولطية ثابتة: تنقص قراءة الأميتر لأن رادة الحث تزداد مع التردد.'},
 reactL:{b:1,pg:112,kit:[['ac',0,3,{E:12,f:5}],['sw',-4.5,1.5,{closed:true}],['am',-4.5,-.75],['ind',0,-2.5,{L:.5,r:2}],['vm',0,.25]],sol:[[0,0,1,0],[1,1,2,0],[2,1,3,0],[3,1,0,1],[4,0,2,0],[4,1,3,1]],
  cap:'التردد ثابت. زيادة معامل الحث L بالمنزلق تمثّل إدخال قلب الحديد في جوف الملف: تنقص قراءة الأميتر.'},
 xc:{b:1,pg:119,kit:[['ac',0,3,{E:12,f:5}],['sw',-4.5,1.5,{closed:true}],['am',-4.5,-.75],['cap',0,-2.5,{C:250}],['vm',0,.25]],sol:[[0,0,1,0],[1,1,2,0],[2,1,3,0],[3,1,0,1],[4,0,2,0],[4,1,3,1]],
  cap:'زد تردد المذبذب مع بقاء الفولطية ثابتة: تزداد قراءة الأميتر لأن رادة السعة تقل كلما زاد التردد.'},
 xcC:{b:1,pg:120,kit:[['ac',0,3,{E:12,f:5}],['sw',-4.5,1.5,{closed:true}],['am',-4.5,-.75],['cap',0,-2.5,{C:150}],['vm',0,.25]],sol:[[0,0,1,0],[1,1,2,0],[2,1,3,0],[3,1,0,1],[4,0,2,0],[4,1,3,1]],
  cap:'التردد ثابت. زيادة السعة C بالمنزلق تمثّل إدخال اللوح العازل بين الصفيحتين: تزداد قراءة الأميتر.'},
 diode:{b:2,pg:120,kit:[['bat',0,2.75,{E:3}],['res',-3.75,.25,{R:100}],['dio',0,-2.25]],sol:[[0,0,1,0],[1,1,2,0],[2,1,0,1]],
  cap:'انحياز أمامي: القطب الموجب مع المنطقة P والسالب مع N، والمقاومة تحدد التيار وتحمي الثنائي. اختر البطارية واضغط «اقلب القطبية» لتحصل على الانحياز العكسي.'},
 led:{b:2,pg:124,kit:[['led',-3.75,.25],['res',0,-2.25,{R:220}],['bat',3.75,.25,{E:6}]],sol:[[2,1,1,1],[1,0,0,1],[0,0,2,0]],
  cap:'الثنائي الباعث في انحياز أمامي ومعه مقاومة حماية. زد فولطية البطارية وراقب شدة الضوء.'},
 rect:{b:2,pg:126,kit:[['ac',-6,.5,{E:12,f:5}],['ind',-3.5,.5,{L:5,r:0}],['ind',-.5,.5,{L:5,r:0}],['core',-2,.5],['dio',1.75,-2.25],['res',4.75,.75,{R:200}]],sol:[[0,0,1,0],[0,1,1,1],[2,0,4,0],[4,1,5,0],[5,1,2,1]],
  cap:'الفولطية المتناوبة تدخل عبر المحوّلة، والثنائي يمرر نصف الموجة، فيظهر على الحمل تيار باتجاه واحد. افتح «الراسم» لترى الموجة.'}
};
/* ── الترتيب الآلي: من القطع والأسلاك إلى أماكن كرسم الكتاب ── */
const FLIP=new Set(['res','lamp','sw','fuse','rheo','neon']),SRC=['bat','psu','ac','gen'],TOPX=[[],[0],[-2.75,2.75],[-4.25,0,4.25],[-5.25,-1.75,1.75,5.25],[-5.5,-2.75,0,2.75,5.5]],COL=[0,-2.75,2.75,-5.5,5.5];
function sch(kit,sol){const E=kit.map((k,i)=>i).filter(i=>!TY[kit[i][0]].noterm&&kit[i][0]!=='jn');if(!E.length||E.length>14||kit.some(k=>TY[k[0]].noterm))return null;
 const id=kit.flatMap((k,i)=>[i*2,k[0]==='jn'?i*2:i*2+1]),f=k=>{while(id[k]!==k)k=id[k];return k};for(const s of sol)id[f(s[0]*2+s[1])]=f(s[2]*2+s[3]);const N=(i,t)=>f(i*2+t);
 const src=E.find(i=>SRC.includes(kit[i][0])&&N(i,0)!==N(i,1))??E[0],a0=N(src,0),z0=N(src,1),others=E.filter(i=>i!==src);
 /* أطول مسار من موجب المصدر إلى سالبه بلا فولطميتر */
 let best=[],cnt=0;const go=(n,used,P,seen)=>{if(++cnt>30000)return;if(n===z0){if(P.length>best.length)best=P.slice();return}for(const i of others){if(used.has(i)||kit[i][0]==='vm')continue;for(const t of[0,1])if(N(i,t)===n){const m=N(i,1-t);if(m!==z0&&seen.has(m)||m===n)continue;used.add(i);seen.add(m);P.push([i,t]);go(m,used,P,seen);P.pop();used.delete(i);if(m!==z0)seen.delete(m)}}};
 if(a0!==z0)go(a0,new Set(),[],new Set([a0]));
 const pos=new Map(),flip=new Set(),nodeX=new Map(),put=(i,x,z)=>pos.set(i,[x,z]);put(src,0,2.75);let T=best.slice(),L=null,R=null;if(T.length>5){L=T.shift()}if(T.length>5)R=T.pop();while(T.length>5)T.splice(5,1);
 const X=TOPX[T.length];T.forEach(([i],k)=>put(i,X[k],-2.25));if(L)put(L[0],-5.5,.25);if(R)put(R[0],5.5,.25);for(const [i,t] of best)if(t===1&&FLIP.has(kit[i][0]))flip.add(i);
 nodeX.set(a0,-5);let n=a0;for(const [i,t] of best){const m=N(i,1-t),p=pos.get(i);if(p)nodeX.set(m,m===z0?5:p[0]+1.4);n=m}
 const slots=[];for(const z of[.25,2.75,-2.25])for(const x of COL)slots.push([x,z]);const free=(x,z)=>![...pos.values()].some(p=>Math.abs(p[0]-x)<2.3&&Math.abs(p[1]-z)<1.6);
 let rest=E.filter(i=>!pos.has(i));for(let g=0;g<20&&rest.length;g++){let pick=null;for(const i of rest){const a=nodeX.get(N(i,0)),b=nodeX.get(N(i,1)),k=(a!=null)+(b!=null);if(!pick||k>pick.k)pick={i,k,a,b}}
  const {i,k,a,b}=pick,x=k===2?(a+b)/2:k?(a??b)+(1.4):0;let s=null,d=1e9;const xs=MATH(x);for(const c of[[xs,.25],...slots]){if(!free(c[0],c[1]))continue;const q=Math.abs(c[0]-x)+(c[1]===.25?0:c[1]>0?2.2:4);if(q<d){d=q;s=c}}if(!s)return null;put(i,s[0],s[1]);if(a!=null&&b!=null&&a>b&&FLIP.has(kit[i][0]))flip.add(i);if(a==null)nodeX.set(N(i,0),s[0]-1.4);if(b==null)nodeX.set(N(i,1),s[0]+1.4);rest=rest.filter(q=>q!==i)}
 return {kit:kit.map((k,i)=>{const p=pos.get(i),v=Object.assign({},k[3]||{});delete v.rot;return p?[k[0],p[0],p[1],v]:[k[0],k[1],k[2],k[3]||{}]}),sol:sol.map(s=>[s[0],flip.has(s[0])?1-s[1]:s[1],s[2],flip.has(s[2])?1-s[3]:s[3]])}}
const MATH=x=>Math.max(-5.5,Math.min(5.5,Math.round(x*4)/4));
/* ── التنفيذ ── */
let on=null;
/* الخروج من شكل الكتاب يرجّع وضع القطع (حقيقية أو مثالية) كما كان قبله */
function off(){const o=on;on=null;if(o&&o.id0!=null&&A.ideal!==o.id0)A.ideal=o.id0}
function apply(L,ideal){const o={m:B3.ms.id,i:ideal?1:0,p:L.kit.map(k=>Object.assign({t:k[0],x:k[1],z:k[2],rot:0,closed:true},k[3]||{})),w:L.sol.map(s=>s.slice(0,4))};if(A.space)A.setSpace(false,1);A.restore(o)}
/* دائرة ركّبها المدرّس بنفسه: تتحرك قطعها إلى أماكنها ولا تُمسّ قيمها ولا شحناتها */
function live(){const P=A.parts;for(const j of P.filter(p=>p.t==='jn'))A.dropJn(j);const kit=P.map(p=>[p.t,p.tx,p.tz,{}]),sol=B3.wires.map(w=>[P.indexOf(w.a.p),w.a.i,P.indexOf(w.b2.p),w.b2.i]),L=sch(kit,sol);if(!L)return false;const sp=A.space;if(sp)A.setSpace(false,1);
 P.forEach((p,i)=>{if(TY[p.t].noterm)return;const k=L.kit[i];p.rot=0;p.tx=k[1];p.tz=k[2]});B3.wires.forEach((w,k)=>{w.a.i=L.sol[k][1];w.b2.i=L.sol[k][3];w.via=null});A.recolor();A.lanes(1);A.kick();A.commit();if(sp){A.setSpace(true,1);B3.cmd('stand')}return true}
/* بصمة الشكل: القطع وأماكنها وقيمها وأسلاكها، بلا حالة المفاتيح. تفرّق بين «ما تغيّر شيء» و«عدّل المدرّس» */
const sig=()=>{const o=A.snap();return JSON.stringify([o.p.map(q=>{const v=Object.assign({},q);delete v.u;delete v.closed;v.x=Math.round(v.x*20)/20;v.z=Math.round(v.z*20)/20;return v}),o.w.map(w=>w.slice(0,4))])};
const isOn=()=>!!(on&&on.m===B3.ms&&on.prev&&sig()===on.sig);HK.bookOn=isOn;
function go(){const m=B3.ms;if(!m||A.act)return;if(isOn())return leave();const od=on&&on.m===m&&on.prev?on:null,T=typeof TU!=='undefined'&&TU;if(!m.sol.length){if(A.parts.length<2)return A.say3('info','ضع قطعتين أو أكثر على المنضدة أولاً، ثم أرتّبها لك.');if(!live())return A.say3('info','هذه الدائرة فيها مغناطيس أو قلب حديد، أو قطعها كثيرة، فلا أستطيع ترتيبها آلياً.');say('رُتّبت دائرتك كرسم الكتاب','المصدر أسفل، والمسار الرئيس أعلاه، والفروع بينهما. القيم بقيت كما وضعتها، وزر «تراجع» يرجّع الترتيب السابق.');if(!A.space)A.setTop(true);return}
 const prev=od?od.prev:JSON.stringify(A.snap()),st0=od?od.st:T?T.T.st:0;if(T)T.T.busy++;const B=LAY[m.id];let L=B||(m.id!=='bridge'&&sch(m.kit,m.sol))||{kit:m.kit,sol:m.sol};apply(L,!!B);if(T){T.T.busy--;T.leave()}on={m,B,prev,st:st0,id0:!!JSON.parse(prev).i,sig:sig()};A.commit();A.setTop(true);A.notes3();const esam=typeof SKN==='undefined'||SKN.ST.esam,src=B?(esam?`كما في شكل الملزمة: ${B.b===1?'الجزء الأول':'الجزء الثاني'}، ص ${B.pg}`:'مرتّبة كشكل الكتاب'):'مرتّبة على طريقة رسم الكتاب',txt=B?B.cap:'المصدر أسفل، والمسار الرئيس أعلاه، والفولطميتر والفروع بينهما، بقيم التجربة.';on.src=src;on.txt=txt;on.ref=B&&esam?'المصدر: ملزمة شرحيات الفيزياء للسادس الإعدادي، إعداد الأستاذ عصام محمد الشمري.':'';say(od?'رجع شكل الكتاب':src,od?'تعديلاتك أُزيلت، وزر «تراجع» يرجّعها. ضغطة ثانية على «مثل الكتاب» ترجّع تركيبك الأول.':txt);card();A.tools()}
/* ضغطة ثانية بلا تعديل: يرجع تركيبي والمرحلة التي كنت فيها */
function leave(){const o=on,T=typeof TU!=='undefined'&&TU;on=null;card();if(T){T.T.busy++;A.restore(JSON.parse(o.prev));A.commit();T.T.busy--;if(o.st)T.enter(o.st===4?4:o.st,o.st>=3)}else{A.restore(JSON.parse(o.prev));A.commit()}if(HK.saved)HK.saved();A.setTop(false);A.goHome();say('رجع تركيبك','وشكل الكتاب بضغطة أخرى على «مثل الكتاب».')}
const say=(a,b)=>{if(typeof SH!=='undefined'&&SH&&SH.tell)SH.tell(a,b);else A.say3('ok',a+'. '+b)};
/* بطاقة ثابتة في خانة الشرح: مصدر الشكل وما يُعمل به */
function card(){let c=$('bkCard');if(!on||on.m!==B3.ms){if(c)c.remove();off();return}if(!c){c=document.createElement('div');c.id='bkCard';c.className='bkcard';const t=$('b3t-exp');t.prepend(c)}c.innerHTML=`<b>${on.src}</b><p>${on.txt}</p>${on.ref?`<p class="bkref">${on.ref}</p>`:''}<p class="q">كل شيء مفتوح للتعديل: حرّك القطع وغيّر قيمها وأسلاكها. <button type="button" class="btn" id="bkBack">ارجع إلى تركيبي</button></p>`;const bb=$('bkBack');if(bb)bb.onclick=leave}
const v0=HK.verdict,l0=HK.load,u0=HK.ui;HK.verdict=v=>on&&on.m===B3.ms?null:v0?v0(v):v;HK.load=(m,w)=>{off();card();if(l0)l0(m,w)};HK.ui=()=>{if(u0)u0();if(on)card()};
/* فتح مرحلة من الدرس أو تجربة أخرى ينهي وضع الكتاب ويرجّع المنظر المائل */
function check(){if(!on)return;const T=typeof TU!=='undefined'&&TU?TU.T.st:0;if(on.m===B3.ms&&!T)return;off();card();if(A.camTop)A.setTop(false)}
HK.book=go;
return {go,sch,LAY,check,get on(){return on}}})();
