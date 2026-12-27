/* واجهة مختبر الهندسة الفضائية: الفهرس، لوحة البرهان، مشغّل الخطوات، المُنشئ الحر، المظاهر وعرض الصف. */
import {ALL,SECS,REASON,QUIZ,COND,defaults,byId} from './data2.js';
import {makeKit} from './kit.js';
import {aim} from './aim.js';
import {svgFig} from './svg.js';
import {evalOps,TOOLS,TEMPLATES,nextName,recognize,numErr,vLab} from './build.js';
import {ask,setNum,bare,SAMPLES,SOLIDS} from './ask.js';
import {D2R,add,sub,mul,dot,cross,norm,dist,ang,rot,nf,ex} from './m.js';

const $=s=>document.querySelector(s),Q=new URLSearchParams(location.search),NS='geo:'+(Q.get('t')||'x')+':';
const LS={get(k,d){try{const v=localStorage.getItem(NS+k);return v==null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(NS+k,JSON.stringify(v))}catch{}}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* الجذر بخط ممتد فوق ما تحته كما يُكتب في الكتاب. النص يحوي √ فعلية فتبقى للنسخ وقارئ الشاشة */
const root=s=>{let o='',i=0;while(i<s.length){if(s[i]!=='√'){o+=s[i++];continue}let j=i+1,b='';if(s[j]==='('){let d=0,k=j;for(;k<s.length;k++){if(s[k]==='(')d++;else if(s[k]===')'&&!--d)break}b=s.slice(j+1,k);j=k+1}else{const m=/^(\d+(?:\.\d+)?|<i>[^<]+<\/i>[²³]?)/.exec(s.slice(j));if(m){b=m[0];j+=b.length}}
 o+=b?'<span class="rad"><span class="rsg">√</span><span class="rdc">'+root(b)+'</span></span>':'√';i=j}return o};
const ltr1=t=>root(t.replace(/&[a-z]+;|[A-Za-zθαβφℓ]+/g,w=>w[0]==='&'?w:/^(cos|sin|tan|cm|m)$/.test(w)?'<span class="up">'+w+'</span>':'<i>'+w+'</i>'));
/* الصيغة القصيرة لا تنكسر أبداً، والطويلة تنكسر قبل علامة المساواة فقط */
const mbody=b=>b.length<LG?'<span class="nw">'+ltr1(b)+'</span>':b.split(/ (?=(?:=|≈|⇒|⟺|&lt;|&gt;) )/).map(t=>'<span class="nw">'+ltr1(t)+'</span>').join(' ');
/* النقطة أو الفاصلة بعد الصيغة تبقى ملتصقة بآخرها. والصيغة الطويلة (lg) تأخذ سطرها داخل الخطوة كما تُكتب على السبورة */
const LG=26,mx=(b,q='')=>{const lg=b.length>=LG,h='<span class="mx'+(lg?' lg':'')+'" dir="ltr">'+mbody(b)+'</span>';return !q?h:lg?h+'<span class="pq0">'+q+'</span>':'<span class="nw">'+h+q+'</span>'},
 AR=/[\u0621-\u064a»)]\s*$/,ARN=/^\s*[\u0621-\u064a«]/,REL='=|≈|×|⊥|∥|⊂|∈|&lt;|&gt;';
/* نص عربي فيه رموز بين $…$ : علامة المساواة أو التعامد التي بين كلمة عربية ورمز تُكتب مع الجملة العربية حتى لا تقفز إلى آخر السطر */
const tx=s=>esc(s).replace(/\$([^$]+)\$(?: (cm[²³]?)(?![A-Za-z])|(°))/g,(m,a,u,g)=>'$'+a+(g||' '+u)+'$').split(/(\$[^$]+\$)/).map((p,i,A)=>{if(p[0]!=='$'||p.length<2)return (i&&/^[.،؛:]/.test(p)?p.slice(1):p).replace(/⇒/g,'⇐');
 let b=p.slice(1,-1),pre='',post='',m;if(AR.test(A[i-1]||'')&&(m=new RegExp('^\\s*('+REL+')\\s+').exec(b))){pre='<span class="op">'+m[1]+'</span> ';b=b.slice(m[0].length)}
 if(ARN.test(A[i+1]||'')&&(m=new RegExp('\\s+('+REL+')\\s*$').exec(b))){post=' <span class="op">'+m[1]+'</span>';b=b.slice(0,m.index)}const q=/^[.،؛:]/.exec(A[i+1]||'');return pre+mx(b,q&&!post?q[0]:'')+post+(q&&post?q[0]:'')}).join('');
/* عدد مع وحدته: الشكل المضبوط أولاً ثم التقريب */
const IRR=/[√π\/]/,eqTx=(x,u='',d=2)=>{const e=u==='°'?'':ex(x),v=u==='°'?'':u?' '+u:'';return u==='°'?nf(x,d)+'°':e&&IRR.test(e)?e+v+' ≈ '+nf(x,d)+v:(e||nf(x,d))+v};
const val=(x,u='',d=2)=>{const e=u==='°'?'':ex(x),irr=e&&IRR.test(e);return '<span class="vv" dir="ltr">'+(irr?'':e||u==='°'?'':'<small>≈ </small>')+'<b class="num">'+(u==='°'?nf(x,d)+'°':irr?root(e):e||nf(x,d))+'</b>'+(u&&u!=='°'?' <small>'+esc(u)+'</small>':'')+(irr?' <small class="num">≈ '+nf(x,d)+'</small>':'')+'</span>'};
/* «CD = 3» سطراً واحداً يُقرأ من اليسار، كما يُكتب في الدفتر */
const eqv=(lab,x,u='',d=2)=>'<span class="eqv" dir="ltr">'+mx(lab)+' = '+val(x,u,d)+'</span>';
/* رموز داخل نص عادي (رسائل، تلميحات): عزل الاتجاه حتى لا ينقلب 6√3 إلى 3√6 */
const iso=s=>String(s).replace(/[0-9A-Za-zπ(√][0-9A-Za-zπ√()\/+\-−×·.'′²³∠⊥∥=≈ °]*√[0-9A-Za-zπ√()\/+\-−×·.'′²³°]*/g,m=>'\u2066'+m+'\u2069');
const parseAns=raw=>{raw=String(raw).replace(/[\u200e\u200f\u2060\u2066-\u2069]/g,'').replace(/جذر/g,'√').replace(/باي|پاي/g,'π').replace(/على/g,'/');if(/[\d٠-٩.]\s+[\d٠-٩.]/.test(raw))return NaN;let s=String(raw).trim().replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٫,]/g,'.').replace(/\s+/g,'').replace(/(°|درجة)$/,'').replace(/(cm|سم)[²³23]?$/i,'')
  .replace(/[×·]/g,'*').replace(/÷/g,'/').replace(/[−–]/g,'-').replace(/pi/gi,'π').replace(/²/g,'^2').replace(/³/g,'^3'),i=0;if(!s)return NaN;
 const pk=()=>s[i],num=()=>{const m=/^\d*\.?\d+/.exec(s.slice(i));if(!m)throw 0;i+=m[0].length;return +m[0]},
  atom=()=>{const c=pk();if(c==='('){i++;const v=expr();if(pk()!==')')throw 0;i++;return v}if(c==='√'){i++;const v=atom();if(v<0)throw 0;return Math.sqrt(v)}if(c==='π'){i++;return Math.PI}if(c==='-'){i++;return -pw()}return num()},
  pw=()=>{let v=atom();if(pk()==='^'){i++;v=Math.pow(v,pw())}return v},
  term=()=>{let v=pw();for(;;){const c=pk();if(c==='*'){i++;v*=pw()}else if(c==='/'){i++;v/=pw()}else if(c!==undefined&&/[(√π]/.test(c))v*=pw();else return v}},
  expr=()=>{let v=term();for(;;){const c=pk();if(c==='+'){i++;v+=term()}else if(c==='-'){i++;v-=term()}else return v}};
 try{const v=expr();return i===s.length&&isFinite(v)?v:NaN}catch{return NaN}};
const aParts=it=>it&&it.ans?(it.ans.parts||[it.ans]):[];
/* الوحدة التي كتبها الطالب بعد العدد، إن كتب واحدة */
const ansUnit=raw=>{const s=String(raw).replace(/\s+/g,'').replace(/سم/g,'cm');if(/(°|درجة)$/.test(s))return '°';const m=/cm([²³23])?$/i.exec(s);return m?'cm'+({'2':'²','3':'³','²':'²','³':'³'}[m[1]]||''):''};
const toast=m=>{const t=$('#toast');t.textContent=iso(m);t.classList.remove('act');t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2600)};
/* إشعار فيه أزرار: [[النص، الدالة]…] */
const toastAct=(m,acts,ms=6000)=>{const t=$('#toast');t.innerHTML='<span>'+esc(iso(m))+'</span>'+acts.map((a,i)=>`<button data-ta="${i}">${esc(a[0])}</button>`).join('');t.classList.add('on','act');toastAct.f=acts.map(a=>a[1]);clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on','act'),ms)};

const SKINS={
 layl:{n:'ليل',d:'ألواح زجاجية ملوّنة على خلفية داكنة',t:{ink:'#e9eff8',aux:'#93a6c4',hi:'#ffb547',pt:'#ffffff',planes:['#3fc8d8','#f26ca7','#a3d95c','#9a8cff'],planeOp:.3,shadow:.5}},
 nahar:{n:'نهار',d:'استوديو فاتح يناسب القاعات المضاءة',t:{ink:'#1b2532',aux:'#6d7c8f',hi:'#d6336c',pt:'#1b2532',planes:['#1389bd','#e07a12','#2b9a5d','#7c55c7'],planeOp:.34,shadow:.2,expo:1}},
 waraq:{n:'ورق الكتاب',d:'خطوط حبر على ورق مربعات كأشكال الكتاب',t:{flat:true,ink:'#1b1a17',aux:'#6a6455',hi:'#b3122c',pt:'#1b1a17',planes:['#3f6fae','#b88a1c','#4f8f58','#8f559a'],planeOp:.2,shadow:0}},
 sabbura:{n:'سبورة',d:'طباشير ملوّن على سبورة خضراء',t:{flat:true,ink:'#f4f1e6',aux:'#b4c5b9',hi:'#ffd866',pt:'#f4f1e6',planes:['#8fd3ff','#ff9fb5','#b8e986','#f6c177'],planeOp:.17,shadow:0,thick:1.1}},
 mukhattat:{n:'مخطط هندسي',d:'رسم أبيض على ورق المخططات الأزرق',t:{flat:true,ink:'#eaf3ff',aux:'#a5c6ec',hi:'#ffd24a',pt:'#eaf3ff',planes:['#7fc4ff','#cfe6ff','#5fb0f5','#a8d4ff'],planeOp:.15,shadow:0}},
 neon:{n:'نيون',d:'خطوط متوهجة لعرض مبهر',t:{glow:true,ink:'#d9d5ff',aux:'#8f89c4',hi:'#ffe14d',pt:'#ffffff',planes:['#00e5ff','#ff3df2','#7dff5a','#ff8a3d'],planeOp:.22,shadow:.55,hemi:.5,key:1.6}}};

const st={mode:'item',it:null,v:{},step:0,fig:null,quiz:false,qa:{},score:0,room:false,skin:'layl',labels:true,measure:false,mpts:[]};
st.veil=!!LS.get('veil',0);
const B={ops:LS.get('b',null)||JSON.parse(JSON.stringify(TEMPLATES[0].ops)),tool:null,grp:'نقاط',form:{},slot:null,res:null,hist:[],redo:[],hand:'move',hsel:[],snap:true,lift:false,auto:true,notes:[]};
B.upto=null;B.pres=null;B.nsel=null;
let kit=null;

/* ── الهوية والمظهر ── */
function setSkin(id,save=true){if(!SKINS[id])id='layl';st.skin=id;document.documentElement.dataset.skin=id;if(kit)kit.setTheme(SKINS[id].t);if(save)LS.set('skin',id)}
function setRoom(v){setTimeout(()=>{insetSync();if(INK.on)inkSize()},80);st.room=v;document.documentElement.classList.toggle('room',v);$('#bRoom').setAttribute('aria-pressed',v);$('#bRoom .lb').textContent=v?'إنهاء العرض':'اعرض للصف';$('#bRoom').setAttribute('aria-label',v?'إنهاء العرض':'اعرض للصف');try{v?sessionStorage.setItem(NS+'room',1):sessionStorage.removeItem(NS+'room')}catch{}if(!v){st.rp=false;document.documentElement.classList.remove('rp')}if(kit){kit.setRoom(v);setTimeout(()=>kit.resize(),30)}if(st.it||st.mode==='build')renderStage();else renderSay()}
const teacher=(Q.get('n')||'').slice(0,40);
/* وضع برنامج ويندوز: الصفحة تُحمَّل من ملفات البرنامج (app://)، والروابط ورموز QR التي تُشارَك تشير إلى الموقع العام */
const APP=window.labApp||null,PUB=(document.querySelector('meta[name="pub-url"]')||{}).content||'',LOCK=Q.get('lock')==='1';
if(teacher){$('#bSub').textContent='الأستاذ '+teacher;document.title='مختبر الهندسة الفضائية · '+teacher}

/* ── الرسم ── */
/* القياس يُكتب على القطعة أو الزاوية نفسها في الشكل، لا في المربع الجانبي فقط */
function mEls(f){const p=st.mpts,X=f.P;if(!st.measure||p.length<2||p.some(n=>!X[n]))return f;const u=unitOf(),sg=(a,b,i)=>({k:'seg',id:'_m'+i,a,b,c:'hi'}),L=dist(X[p[0]],X[p[1]]),e=p.length===2?[sg(p[0],p[1],0),{k:'dim',id:'_md',a:p[0],b:p[1],lab:(L>1e-6&&ex(L)||nf(L,2))+(u?' '+u:'')}]:[sg(p[0],p[1],0),sg(p[1],p[2],1),{k:'ang',id:'_ma',p:p[1],a:p[0],b:p[2],lab:'#',c:'hi'}],same=x=>x.k==='dim'&&p.length===2&&(x.a===p[0]&&x.b===p[1]||x.a===p[1]&&x.b===p[0]);return {...f,els:[...f.els.filter(x=>!same(x)),...e]}}
function draw(anim=false){
 if(st.mode==='build'){if(!B.res)B.res=evalOps(B.ops);st.mpts=st.mpts.filter(n=>B.res.P[n]);B.hsel=B.hsel.filter(n=>B.res.P[n]);renderMtool();const pr=B.upto!=null;
  if(kit){const f=mEls(bFig());kit.show(f,pr?{step:B.upto-1,anim:!!B.pa,hi:[...noteHi(),...stepHi()],sel:st.mpts,keepView:true}:{sel:[...formPts(),...st.mpts,...B.hsel,...(B.cx?[B.cx.n]:[])],hi:noteHi(),keepView:true,freeze:!!B.drag})}else svgDraw();renderNotes();return}
 const it=st.it,s=it.steps&&it.steps[st.step-1];st.fig=it.fig(st.v);kit?kit.show(mEls(st.fig),{step:st.step,hi:s&&s.hi,anim,cam:it.cam,sel:st.mpts}):svgDraw()}
const P=()=>st.mode==='build'?(B.res?B.res.P:{}):st.fig.P;

/* رسم مبسّط بـ SVG حين يتعذّر WebGL: إسقاط عمودي للشكل نفسه بلا تدوير باللمس */
function svgDraw(){const el=$('#fb');if(!el)return;const bm=st.mode==='build',s0=!bm&&st.it.steps&&st.it.steps[st.step-1],f=bm?bFig(true):st.fig,h=$('#gl'),
  r=svgFig(f,bm?(B.upto!=null?B.upto-1:99):st.step,new Set(bm?[...noteHi(),...(B.upto!=null?stepHi():[])]:s0&&s0.hi||[]),st.view||aim(f,!bm&&st.it.cam||[-34,20]),SKINS[st.skin].t,{sel:new Set([...formPts(),...st.mpts,...B.hsel]),labels:st.labels,tap:1,box:[h.clientWidth||600,h.clientHeight||420],tx:st.room?26:18});el.setAttribute('viewBox',r.vb);el.innerHTML=r.html}

/* ── بند من الفهرس ── */
/* برهان: معطيات، مطلوب إثباته، برهان، و.هـ.م. مسألة: معطيات، مطلوب، حل. تعريف: شرح. */
const isPf=it=>!!it.want&&!it.ans,WL=it=>isPf(it)?'المطلوب إثباته':'المطلوب',SH=it=>isPf(it)?'البرهان':it.want?'خطوات الحل':'الشرح خطوة خطوة',GO=it=>isPf(it)?'ابدأ البرهان':it.want?'ابدأ الحل':'ابدأ الشرح',
 nxIt=()=>st.it?ALL[ALL.indexOf(st.it)+1]:null,sayOf=it=>typeof it.say==='function'?it.say(st.v):it.say||'',givOf=it=>(typeof it.given==='function'?it.given(st.v):it.given)||[];
const clp=(p,x)=>Math.max(p.lo??p.min,Math.min(p.hi??p.max,x));
/* قيمة خارج مدى المنزلق كتبها المدرّس: تُقبل إن بقي الشكل صحيحاً بها، وإلا تُقرّب إلى أقرب حد */
function fitPar(it,v,k,x){const p=it.par[k],c=clp(p,x);if(Math.abs(c-x)<1e-9||p.wi||p.pos||!(p.u==='cm'?x>0&&x<=500:p.u==='°'?x>=1&&x<=89:false))return c;try{const w={...v,[k]:x},f=it.fig(w);if(!Object.values(f.P).every(q=>q.every(isFinite))||!it.chk||!Object.values(it.chk(f.P,w,f)).every(Boolean))return c;return x}catch{return c}}
/* وضع عرض الصف على الشاشات الواسعة: عمود شرح بجانب الشكل */
const colv=()=>st.room&&!st.rp&&innerWidth>=1000&&innerHeight>=500;
function openItem(id,push=true){st.tk=0;$('#stage').classList.remove('askMode');$('#bAsk').setAttribute('aria-pressed',false);const it=byId(id)||ALL[0];stopPlay();st.li=null;AK.open=0;st.mode='item';st.it=it;st.v=defaults(it);st.step=0;st.qa={};st.qr={};st.qm={};st.qc={};st.qx={};st.qw={};st.score=0;st.mpts=[];st.measure=false;st.view=null;st.free=false;st.ord=null;st.quiz=false;st.calc=false;st.prac=null;st.seed=0;inkClear();{const ps=LS.get('pos',{})[it.id],d0=defaults(it);st.resume=ps&&(ps.s>0||Object.keys(d0).some(k=>ps.v&&isFinite(ps.v[k])&&ps.v[k]!==d0[k]))?ps:null}$('#bBuild').setAttribute('aria-pressed',false);LS.set('last',it.id);
 if(kit)kit.resetView();draw();renderPanel();renderStage();$('#panel').scrollTop=0;if(matchMedia('(max-width:860px)').matches)scrollTo(0,0)}
const url=o=>{const q=new URLSearchParams(location.search);for(const k in o)o[k]==null?q.delete(k):q.set(k,o[k]);const s=q.toString();return location.pathname+(s?'?'+s:'')+(/^#H=/.test(location.hash)&&st.hl?location.hash:'')};
/* «استأنف»: الخطوة والأعداد وزاوية النظر كما تركها */
function resumeAt(p){const it=st.it;st.resume=null;st.quiz=false;st.ord=null;st.prac=null;for(const k in it.par||{})if(p.v&&isFinite(p.v[k]))st.v[k]=fitPar(it,{...st.v,...p.v},k,+p.v[k]);st.step=Math.max(0,Math.min((it.steps||[]).length,p.s|0));draw();renderPanel();renderStage();if(kit&&p.c)kit.view(p.c[0],p.c[1],false,!!p.c[2]);savePos();showCur()}
/* حركة قيمة عند دخول خطوة (مثل انطباق AB على AC في نتيجة مبرهنة 7) */
function tweenPar(to){const it=st.it,v0={...st.v},t0=performance.now(),id=tweenPar.id=(tweenPar.id||0)+1;const f=()=>{if(st.it!==it||st.mode!=='item'||id!==tweenPar.id)return;const k=Math.min(1,(performance.now()-t0)/750),e=1-(1-k)**3;for(const q in to)st.v[q]=+(v0[q]+(to[q]-v0[q])*e).toFixed(4);draw();renderPar();renderMeas();if(k<1)requestAnimationFrame(f);else savePos()};f()}
const showCur=()=>{const li=$('#pSteps li.cur'),pn=$('#panel');if(!li)return;if(getComputedStyle(pn).overflowY!=='visible')li.scrollIntoView({block:'center',behavior:'smooth'});else{const r=li.getBoundingClientRect(),q=li.querySelector('.qz'),g=$('#stage').getBoundingClientRect(),top=g.bottom<innerHeight-120?g.bottom+8:70;if(r.top<top||(q||li).getBoundingClientRect().bottom>innerHeight-8)scrollBy({top:r.top-top,behavior:'smooth'})}};
function setStep(n,anim=true){const it=st.it,N=(it.steps||[]).length,p0=st.step;n=Math.max(0,Math.min(N,n));if(n===st.step)return;
 if(st.ord&&!st.ord.go&&n>st.step&&n>st.ord.done){showCur();return toast('اختر الخطوة التالية من القائمة')}
 if(st.quiz&&n>st.step){const s=it.steps[st.step-1];if(s&&QUIZ.includes(s.why)&&!st.qa[st.step]){showCur();return toast('اختر سبب هذه الخطوة أولاً')}n=st.step+1}const fwd=n===st.step+1;if(n<st.step){st.mpts=[];st.measure=false}if(st.prac)st.prac.show=1;st.step=n;
 let tw=null;if(it.go)for(const q in it.go){const on=n>=+q;if(on===(p0>=+q))continue;for(const k in it.go[q])if(on&&anim&&fwd)(tw=tw||{})[k]=it.go[q][k];else st.v[k]=on?it.go[q][k]:it.par[k].v}
 savePos();if(n===N&&N)markDone();draw(anim&&fwd);renderSteps();renderPar();renderMeas();renderStage();if(tw)tweenPar(tw);showCur()}
const stepText=(s)=>typeof s.s==='function'?s.s(st.v,st.fig.P,{n:nf}):s.s,tipText=s=>typeof s.tip==='function'?s.tip(st.v):s.tip||'';

function gwHTML(it,cls=''){const g=givOf(it);return g.length||it.want?`<dl class="gw ${cls}">${g.length?`<dt>المعطيات</dt><dd data-giv>${g.map(x=>'<div>'+tx(x)+'</div>').join('')}</dd>`:''}${it.want?`<dt>${WL(it)}</dt><dd>${tx(it.want)}</dd>`:''}</dl>`:''}
function renderPanel(){if(st.mode==='build')return renderBuilder();const it=st.it,vis=Object.values(it.par||{}).some(p=>p.at==null);
 $('#panel').innerHTML=`${st.resume?`<div class="rs"><span>وقفت سابقاً عند ${st.resume.s?'الخطوة '+st.resume.s:'قيم معدّلة'}</span><button class="chip" id="rsGo">استأنف</button></div>`:''}<span class="kind">${esc(it.n)}</span>${it.ref?`<span class="ref" title="${/ص \d/.test(it.ref)?'رقم الصفحة حسب الحقيبة التعليمية للفصل (جامعة ديالى). طابقه مع طبعة كتابك.':''}">${esc(it.ref)}</span>`:''}<h1>${tx(it.t)}</h1><p class="stmt" id="pSay"></p>
 ${gwHTML(it)}
 <div id="pPar" class="parx"></div><div class="rowb prb"><button class="chip" id="pReset" hidden>أعد القيم الأصلية</button>${vis&&it.ans&&!st.quiz&&!st.ord?'<button class="chip" id="practiceB" title="المسألة نفسها بأعداد أخرى، والحل مخفي حتى يحاول الطالب">تدرّب بأعداد أخرى</button>':''}</div>
 ${it.ans?`<details class="calc"${st.calc?' open':''}><summary>احسب بنفسك ثم تحقّق</summary><div class="ansg">${aParts(it).map((p,i)=>`<label class="ansr"><span>${tx(p.lab)}</span><input data-ai="${i}" inputmode="text" autocomplete="off" dir="ltr" aria-label="${esc(p.lab.replace(/\$/g,''))}"><b class="fb" data-af="${i}"></b></label>`).join('')}</div><div class="rowb"><button class="tb pri" id="aGo">تحقّق</button><button class="sb" data-ins="√" aria-label="جذر">√</button><button class="sb" data-ins="π" aria-label="باي">π</button><button class="sb" data-ins="/" aria-label="قسمة">/</button><span class="fb" id="aFb" aria-live="polite"></span></div></details>`:''}
 ${it.steps&&it.steps.length?`<h2>${SH(it)}<span class="sp"></span>${!st.quiz&&!st.ord?`<button class="chip" id="veil" aria-pressed="${!!st.veil}" title="الخطوات القادمة لا تظهر حتى يصلها الشرح">أخفِ القادم</button>`:''}${it.steps.length>=3&&isPf(it)?`<button class="chip" id="ordB" aria-pressed="${!!st.ord}" title="تُخلط الخطوات ويرتّبها الطالب">رتّب البرهان</button>`:''}${it.steps.some(s=>QUIZ.includes(s.why))?`<button class="chip" id="qz" aria-pressed="${st.quiz}" title="يُسأل الطالب عن سبب كل خطوة">اسأل عن الأسباب</button>`:''}</h2><ol class="steps" id="pSteps"></ol><div id="qSum"></div>`:''}
 <h2 id="hMeas">قياسات من الشكل</h2><ul class="meas" id="pMeas"></ul>
 <div class="rowb"><button class="tb" id="shareB">شارك هذا الموضع</button><button class="tb" id="shotGo" title="نزّل الشكل صورة للملزمة أو ورقة الامتحان">صورة الشكل</button></div>
 <p class="hint">${matchMedia('(pointer:coarse)').matches?'اسحب الشكل بإصبعك لتدويره، وقرّب بإصبعين.':'اسحب الشكل بالفأرة لتدويره، وقرّب بعجلتها.'} اضغط «قياس» ثم المس نقطتين لقياس طول، أو ثلاثاً لقياس زاوية.</p>`;
 renderSay0();renderSteps();renderPar();renderMeas();if(st.ansB){st.ansB=0;ansBack()}}
function renderSay0(){const it=st.it;document.querySelectorAll('#pSay,#say .cst').forEach(e=>{e.innerHTML=tx(sayOf(it))});const g=givOf(it).map(x=>'<div>'+tx(x)+'</div>').join('');document.querySelectorAll('[data-giv]').forEach(e=>{e.innerHTML=g})}
/* الاختيارات من عائلة السبب نفسه: لا تُعرض النسب المثلثية لخطوة عن مستويين */
const QF={num:['pyth','trig','semi','iso','isoh','prj'],geo:['def','defp','perp2','lp','tp','tpc','t7','c7','t8','t9','c9','uniq','pp','parl','parp','par2','perpar','cutpar','int']},TWIN={lp:'lpf',lpf:'lp',tp:'tpc',tpc:'tp'};
function quizOpts(i,why){let h=0;for(const c of st.it.id+i)h=(h*31+c.charCodeAt(0))>>>0;const fam=(QF.num.includes(why)?QF.num:QF.geo).filter(k=>REASON[k]&&QUIZ.includes(k)),pool=fam.filter(k=>k!==why&&k!==TWIN[why]),o=[why];while(o.length<4){h=(h*1103515245+12345)>>>0;const k=pool[(h>>>8)%pool.length];if(!o.includes(k)&&!o.includes(TWIN[k]))o.push(k)}
 for(let j=o.length-1;j>0;j--){h=(h*1103515245+12345)>>>0;const k=(h>>>8)%(j+1);[o[j],o[k]]=[o[k],o[j]]}return o}
const condHtml=(n,s)=>!COND[s.why]?'':st.qc[n]?`<p class="cnd"><b>ابحث في الشكل عن:</b> ${esc(COND[s.why])}.</p>`:`<button class="cndb" data-cond="${n}"${st.qm[n]?'':' hidden'}>أرني الشرط</button>`;
/* وميض العناصر المضيئة في الخطوة الحالية: يلفت النظر إلى موضع الشرط في الشكل */
function blinkHi(){const it=st.it,s=it&&it.steps&&it.steps[st.step-1];clearInterval(blinkHi.t);if(!kit||st.mode!=='item'||!s||!s.hi||!s.hi.length)return;let k=0;const n0=st.step;blinkHi.t=setInterval(()=>{k++;if(st.mode!=='item'||st.step!==n0||st.it!==it){clearInterval(blinkHi.t);return}kit.show(st.fig,{step:st.step,hi:k%2?[]:s.hi,anim:false,cam:it.cam,sel:st.mpts,keepView:true});if(k>=6)clearInterval(blinkHi.t)},230)}
const whyHTML=s=>s.off&&s.off(st.v)?'<span class="why off">شرط المبرهنة غير متحقق الآن</span>':s.why?`<span class="why">${esc(REASON[s.why])}</span>`:'';
const quizHTML=(s,n)=>`<div class="qz" data-q="${n}"><b class="qh">ما سبب هذه الخطوة؟</b>${quizOpts(n,s.why).map(k=>`<button data-k="${k}"${(st.qx[n]||[]).includes(k)?' class="no" disabled':''}>${esc(REASON[k])}</button>`).join('')}${st.qw[n]?`<p class="wy">«${esc(REASON[st.qw[n]])}» يحتاج ${esc(COND[st.qw[n]]||'شرطاً آخر')}. وهذا ليس ما في هذه الخطوة.</p>`:''}${condHtml(n,s)}</div>`;
/* محتوى خطوة: نصها، ثم سببها أو سؤال السبب، ثم ما يجرّبه المدرّس بيده بسطر منفصل حتى لا يُنقل ضمن البرهان */
function stepIn(s,n,big){const ask=st.quiz&&n===st.step&&QUIZ.includes(s.why)&&!st.qa[n],shown=n<=st.step||!st.quiz,tip=!big&&shown&&n===st.step&&!st.ord&&!st.quiz?tipText(s):'';
 return `<div class="sx">${shown?tx(stepText(s)):'…'}</div>`+(ask?quizHTML(s,n):shown&&!(big&&st.norw)?whyHTML(s):'')+(tip?`<p class="tip">${tx(tip)}</p>`:'')}
const QED=()=>isPf(st.it)&&st.step===st.it.steps.length&&!(st.ord&&st.ord.done<st.it.steps.length)?'<li class="qed">و.هـ.م</li>':'';
const ordHTML=()=>{const S=st.it.steps,o=st.ord,rest=o.perm.filter(i=>i>=o.done);return rest.length?`<div class="qz ordq"><b class="qh">${o.done?'ما الخطوة التالية؟':'ما أول خطوة في البرهان؟'}</b>${rest.map(i=>`<button data-ord="${i}"${o.bad.includes(i)?' class="no" disabled':''}>${tx(stepText(S[i]))}</button>`).join('')}${o.w!=null?`<p class="wy">${o.bad.length>1&&S[o.done].why?'الخطوة المطلوبة الآن سببها: «'+esc(REASON[S[o.done].why])+'».':'هذه صحيحة لكنها تأتي لاحقاً: تعتمد على خطوة لم تُكتب بعد.'}</p>`:''}</div>`:`<p class="fb ok">رتّبت البرهان كاملاً${o.miss?' بعد '+o.miss+' اختيار خاطئ':' بلا أي خطأ'}.</p>`};
const qsumHTML=()=>{const S=st.it.steps,q=S.map((s,i)=>i+1).filter(n=>QUIZ.includes(S[n-1].why)),bad=q.filter(n=>!st.qr[n]);return st.quiz&&st.step===S.length&&q.every(n=>st.qa[n])?`<p class="fb ${bad.length?'no':'ok'}">أصبت ${q.length-bad.length} من ${q.length} من أول محاولة.${bad.length?' راجع: '+bad.map(n=>`<button class="rv" data-rv="${n}" title="ارجع إلى هذه الخطوة وأضئ موضعها في الشكل">الخطوة <span class="num">${n}</span>: ${esc(REASON[S[n-1].why])}</button>`).join(' '):''}</p>`:''};
function renderSteps(){const el=$('#pSteps');if(!el){renderSay();return}const S=st.it.steps,qs=$('#qSum'),pr=st.prac&&!st.prac.show||st.calc&&!st.step&&!st.quiz&&!st.ord;
 if(st.ord){const o=st.ord;el.innerHTML=S.slice(0,o.done).map((s,i)=>`<li class="${i+1===st.step?'cur':'done'}">${stepIn(s,i+1)}</li>`).join('')+QED();qs.innerHTML=ordHTML();renderSay();return}
 qs.innerHTML=qsumHTML();
 if(pr){el.innerHTML='<li class="vl">'+(aParts(st.it).length?'الخطوات مخفية حتى تحاول. اكتب جوابك فوق واضغط «تحقّق»، أو':'حاول أن تبرهنها في دفترك أولاً، ثم')+' <button class="chip" id="prShow">أظهر خطوات '+(isPf(st.it)?'البرهان':'الحل')+'</button></li>';renderSay();return}
 el.innerHTML=(st.quiz&&!st.step?'<li class="vl">اضغط «التالي» لتظهر أول خطوة، ثم اختر سببها.</li>':'')+S.map((s,i)=>{const n=i+1;if((st.veil||st.quiz)&&n>st.step)return '';
  return `<li class="${n<st.step?'done':n===st.step?'cur':'fut'}" tabindex="0" data-step="${n}">${stepIn(s,n)}</li>`}).join('')+QED()+(st.veil&&!st.quiz&&st.step<S.length?`<li class="vl">${st.step?'بقية الخطوات تظهر مع «التالي».':'اضغط «'+GO(st.it)+'» تحت الشكل لتظهر الخطوة الأولى.'}</li>`:'');renderSay()}
/* شريط الشرح تحت الشكل (الشاشات الضيقة في عرض الصف): يُحجز له ما يحتاجه نصه فقط، ويكبر ولا يصغر داخل البند نفسه حتى لا يقفز الشكل بين الخطوات */
function footSync(){const sg=$('#stage'),e=$('#say');if(!(st.room&&st.mode==='item'&&st.it)||colv()){sg.style.removeProperty('--foot');st.footK='';st.foot=0;return}const k=st.it.id+'|'+innerWidth+'x'+innerHeight;if(st.footK!==k){st.footK=k;st.foot=0}const need=Math.min(340,Math.max(e.innerHTML?170:110,e.scrollHeight+2+124));if(need>st.foot){st.foot=need;sg.style.setProperty('--foot',need+'px')}}
/* عمود الشرح في عرض الصف: العنوان والمعطيات والمطلوب ثابتة فوق، والبرهان يتراكم تحتها كما على السبورة */
function renderCol(){const e=$('#say'),it=st.it,S=it.steps||[],n=st.step,k='c|'+it.id;
 if(e.dataset.k!==k){e.dataset.k=k;const ps=Object.keys(it.par||{}).length;e.innerHTML=`<header class="ch"><h2><small>${esc(it.n)}</small> ${tx(it.t)}</h2>${gwHTML(it,'big')}${ps?'<div class="parx cpr"></div>':''}</header><p class="cst"></p><ol class="steps cs"></ol><div class="ctl"></div>`;renderPar();e.scrollTop=0}
 {const q=e.querySelector('.cpr');if(q)q.hidden=!st.cpr}
 const c=e.querySelector('.cst');c.hidden=n>0;c.innerHTML=tx(sayOf(it));e.querySelector('.cs').innerHTML=S.slice(0,st.ord?st.ord.done:n).map((s,i)=>`<li class="${i+1===n?'cur':'done'}">${stepIn(s,i+1,1)}</li>`).join('')+(S.length?QED():'');
 e.querySelector('.ctl').innerHTML=st.ord?ordHTML():qsumHTML();const li=e.querySelector('.cs .cur');if(st.colS!==k+n){st.colS=k+n;if(li&&!st.ord){const h=e.querySelector('.ch').offsetHeight,t=li.offsetTop-h-12,bt=li.offsetTop+li.offsetHeight-e.clientHeight+16;if(bt>e.scrollTop||t<e.scrollTop)e.scrollTo({top:Math.max(0,Math.min(t,Math.max(bt,0))),behavior:'smooth'})}else if(!n)e.scrollTop=0}}
function renderSay(){const e=$('#say'),cv=colv()&&st.mode==='item'&&!!st.it;document.documentElement.classList.toggle('colv',colv());if(!cv&&e.dataset.k){delete e.dataset.k;e.innerHTML='';st.colS=''}
 if(st.mode==='build'){footSync();return renderNotes()}e.classList.remove('on');if(st.mode!=='item'||!st.room||!st.it){e.innerHTML='';footSync();return}if(cv){renderCol();footSync();return}const s=st.it.steps&&st.it.steps[st.step-1];
 e.innerHTML=s?`<div class="sx">${tx(stepText(s))}</div>`+(!(st.quiz&&!st.qa[st.step]&&QUIZ.includes(s.why))&&!st.norw?whyHTML(s):''):`<b class="sayT">${esc(st.it.n)}: ${tx(st.it.t)}</b>`+(st.it.want?`<div>${WL(st.it)}: ${tx(st.it.want)}</div>`:'');footSync()}
/* المنزلقات: الزيادة دائماً نحو زر +. القيمة تُكتب باليد أيضاً، والمواضع تُقرأ بالكلام لا برقم بلا معنى */
const posTx=(p,x)=>{const m=(p.min+p.max)/2,w=p.max-p.min,[a,b]=[p.pos[0],p.pos[1]],k=(x-m)/w;return Math.abs(k)<.03?'في المنتصف':k<0?'أقرب إلى $'+a+'$':'أقرب إلى $'+b+'$'};
function renderPar(){const it=st.it;if(!it||st.mode!=='item')return;const ks=Object.keys(it.par||{}).filter(k=>!(it.par[k].at>st.step)),sig=it.id+'|'+ks.join();
 for(const el of document.querySelectorAll('.parx')){if(el.dataset.sig!==sig){el.dataset.sig=sig;el.innerHTML=ks.map(k=>{const p=it.par[k],nm=esc(p.lab.replace(/\$/g,''));return `<div class="par"><label><span>${tx(p.lab)}</span>${p.pos?`<output data-o="${k}"></output>`:`<span class="pn" dir="ltr"><input data-pn="${k}" inputmode="decimal" autocomplete="off" aria-label="${nm}: اكتب القيمة" title="اكتب أي قيمة"><i>${p.u||''}</i></span>`}</label><div class="row" dir="ltr"><button class="sb" data-pd="${k}" aria-label="أنقص ${nm}">−</button><input type="range" data-p="${k}" min="${p.min}" max="${p.max}" step="${p.step}" aria-label="${nm}"><button class="sb" data-pi="${k}" aria-label="زد ${nm}">+</button></div></div>`}).join('')}
  for(const k of ks){const p=it.par[k],r=el.querySelector(`[data-p="${k}"]`),o=el.querySelector(`[data-o="${k}"]`),n=el.querySelector(`[data-pn="${k}"]`);if(r){const mx=Math.max(p.max,st.v[k]),mn=Math.min(p.min,st.v[k]);if(+r.max!==mx)r.max=mx;if(+r.min!==mn)r.min=mn;if(+r.value!==st.v[k])r.value=st.v[k]}if(o)o.innerHTML=tx(posTx(p,st.v[k]));if(n&&document.activeElement!==n)n.value=nf(st.v[k],2)}}
 const rb=$('#pReset'),d0=defaults(it);if(rb)rb.hidden=!Object.keys(d0).some(k=>!(it.par[k].at>st.step)&&!(it.go&&Object.values(it.go).some(g=>k in g))&&d0[k]!==st.v[k])}
function renderMeas(){const el=$('#pMeas'),it=st.it;if(!el)return;const rows=(it.meas?it.meas(st.fig.P,st.v,st.fig):[]).filter(r=>(r[3]||0)<=st.step);
 $('#hMeas').hidden=!rows.length;el.innerHTML=rows.map(r=>`<li><span>${tx(r[0])}</span>${r[1]==null?'':'<span>'+val(r[1],r[2])+'</span>'}</li>`).join('')}
function setPar(k,x,free){const p=st.it.par[k];if(!isFinite(x))return;x=free?fitPar(st.it,st.v,k,Math.round(x*100)/100):Math.max(p.min,Math.min(Math.max(p.max,free?0:st.v[k]>p.max?st.v[k]:0),Math.round(x/p.step)*p.step));st.v[k]=+x.toFixed(6);tweenPar.id=(tweenPar.id||0)+1;savePos();clearAns();draw();renderSay0();renderSteps();renderPar();renderMeas();renderMtool()}
function clearAns(){document.querySelectorAll('[data-af],#aFb').forEach(e=>{e.className='fb';e.textContent=''})}

/* ── المسرح: المناظير والمشغّل وأداة القياس ── */
const SPDS=[5,8,12,20];st.spd=LS.get('spd',8);
function renderStage(){const b=st.mode==='build',hm=kit&&kit.home||!b&&st.it.cam||[-34,20];$('#stage').classList.toggle('lessonMode',!b);document.documentElement.classList.toggle('colv',colv());
 const VW=[['منظور',hm[0],hm[1],0],['أمامي',0,0,1],['جانبي',-90,0,1],['من الأعلى',0,90,1]];if(b&&B.res){const hf=Object.values(B.res.PL).find(p=>p.half);if(hf&&Math.abs(hf.half.d[1])<.9){const d=hf.half.d;let az=Math.round(Math.atan2(d[0],d[2])/D2R*100)/100;if(az>0)az-=180;const nm='باتجاه الحرف '+hf.half.a+hf.half.b,e=VW.find(v=>v[3]&&v[2]===0&&Math.abs(v[1]-az)<.01);if(e)e[4]=nm;else VW.push([nm,az,0,1,'الزاوية الزوجية بقياسها الحقيقي'])}}
 const vc=st.view&&VW.find(v=>v[3]&&v[1]===st.view[0]&&v[2]===st.view[1])||VW[0],chip=(tg,on,lb,ti)=>`<button class="chip" data-tg="${tg}" aria-pressed="${!!on}"${ti?` title="${ti}"`:''}>${lb}</button>`;
 $('#views').innerHTML=`<button class="chip mn" data-pop="view" aria-haspopup="menu" aria-expanded="${st.pop==='view'}">${innerWidth<=480?'':'المنظر: '}${st.free?'منظر حر':vc[0]}</button>`+(kit?`<button class="chip hm" data-tg="home" ${st.free||st.view?'':'hidden'} title="زاوية النظر والتكبير كما كانا أول ما فُتح الشكل" aria-label="رجّع الشكل">${innerWidth<=480?'رجّعه':'رجّع الشكل'}</button>`:'')+(innerWidth<=480?'':chip('labels',st.labels,'التسميات'))+chip('pen',INK.on,'قلم')+(INK.st.length&&!INK.on?'<button class="chip" data-ix>امسح الرسم</button>':'')+chip('measure',st.measure,'قياس')+`<button class="chip mn" data-pop="more" aria-haspopup="menu" aria-expanded="${st.pop==='more'}">أدوات الشكل</button>`;
 {const pop=$('#pop');pop.hidden=!st.pop;if(st.pop){pop.innerHTML=st.pop==='view'?VW.map(v=>`<button class="chip" data-view="${v[1]},${v[2]},${v[3]}" aria-pressed="${!st.free&&v===vc}">${v[0]}<small>${v[4]||(v[3]?'مسقط عمودي':'ثلاثي الأبعاد')}</small></button>`).join('')+(kit?chip('inset',st.inset,'نافذة المسقط<small>من الأعلى، في ركن</small>'):''):st.pop==='opt'?[['meas',!B.nomeas,'القياسات','أخفها حين تسأل الصف'],['auto',askOp()?!!AK.all:B.auto,'تعرّف','القوائم والزوايا والمبرهنات وحدها'],['snap',B.snap,'محاذاة','القيم على أنصاف الوحدات و5°'],['lift',B.lift,'رفع','السحب يغيّر ارتفاع النقطة الحرة']].map(o=>`<button class="chip" data-ht="${o[0]}" aria-pressed="${o[1]}">${o[2]}<small>${o[3]}</small></button>`).join(''):(innerWidth<=480?chip('labels',st.labels,'التسميات<small>أسماء النقاط والقياسات</small>'):'')+chip('spin',st.spin,'تدوير تلقائي')+(kit?chip('lock',st.lock,'قفل المنظر<small>اللمس لا يدوّر الشكل</small>'):'')+'<button class="chip" data-tg="shot">صورة الشكل<small>للملزمة أو الورقة</small></button>';
   }}
 $('#rot').hidden=!kit||st.lock;renderLsn();
 const hb=$('#hand'),pr=b&&B.upto!=null;hb.hidden=!b||!kit||pr||(st.room||st.tk)&&!!askOp()&&!st.rtools;if(b)hb.innerHTML=HAND.map(([k,t])=>`<button data-hand="${k}" aria-pressed="${B.hand===k}">${t}</button>`).join('')+`<i></i><button data-ht="undo" ${B.hist.length?'':'disabled'} title="Ctrl+Z">تراجع</button><button data-ht="redo" ${B.redo.length?'':'disabled'} title="Ctrl+Y">إعادة</button><button data-ht="opt" data-pop="opt" aria-haspopup="menu" aria-expanded="${st.pop==='opt'}">خيارات</button>`;if(b)handFade();
 const pl=$('#player');pl.hidden=b&&!pr;if(pr){const N=pN();pl.innerHTML=`<button class="pv" data-pgo="-1" ${B.upto<=1?'disabled':''}>السابق</button><span class="ct">الخطوة <b class="num">${B.upto}</b> من <span class="num">${N}</span></span><button class="nx" data-pgo="1" ${B.upto>=N?'disabled':''}>التالي</button><button class="pv ap" data-pgo="0" title="أنهِ العرض وارجع إلى التعديل" aria-label="أنهِ العرض">✕</button>`}
 if(b&&st.room&&!pr){pl.hidden=false;pl.innerHTML=(askOp()?`<button class="pv" data-tg="rtools" aria-pressed="${!!st.rtools}">أدوات الرسم</button>`:'')+`<button class="pv" data-tg="pen" aria-pressed="${INK.on}">قلم</button><button class="pv" data-tg="rpanel" aria-pressed="${!!st.rp}">اللوحة كاملة</button><button class="pv ex" data-tg="roomx">إنهاء العرض</button>`;$('#stage').classList.toggle('two',!hb.hidden)}else $('#stage').classList.remove('two');
 if(!b){const it=st.it,N=(it.steps||[]).length,nx=nxIt(),end=N&&st.step>=N&&nx&&!st.quiz&&!st.ord;pl.hidden=!N&&!st.room;
  pl.innerHTML=`<button class="pv" data-go="-1" ${st.step<=0?'disabled':''}>السابق</button><span class="ct">${st.step?`الخطوة <b class="num">${st.step}</b> من <span class="num">${N}</span>`:'الشكل المعطى'}</span>${end?`<button class="nx" data-nxt title="${esc(nx.n+': '+nx.t.replace(/\$/g,''))}">البند التالي</button>`:`<button class="nx" data-go="1" ${st.step>=N?'disabled':''}>${st.step||st.quiz||st.ord?'التالي':GO(it)}</button>`}${st.room?`<button class="pv" data-tg="why" aria-pressed="${!st.norw}">${st.norw?'أظهر السبب':'أخفِ السبب'}</button>${colv()?(Object.keys(it.par||{}).some(k=>!(it.par[k].at>st.step))?`<button class="pv" data-tg="cpr" aria-pressed="${!!st.cpr}">غيّر القيم</button>`:''):`<button class="pv" data-tg="pen" aria-pressed="${INK.on}">قلم</button>`}<button class="pv" data-tg="rpanel" aria-pressed="${!!st.rp}" title="المعطيات والمنزلقات والخطوات والقياسات كلها">اللوحة كاملة</button>${colv()?'':'<button class="pv ex" data-tg="roomx">إنهاء العرض</button>'}`:`<button class="pv ap" data-play aria-pressed="${!!st.play}" title="تنتقل الخطوات وحدها" aria-label="${st.play?'أوقف العرض التلقائي':'عرض تلقائي'}">${st.play?'❚❚ إيقاف':'▶ تلقائي'}</button>${st.play?`<button class="pv ap" data-spd title="مدة كل خطوة">كل ${st.spd} ثوانٍ</button>`:''}`}`}
 popPos();renderMtool();renderSay();renderCx();padSync()}
/* القائمة المنبثقة بجوار زرها: تحته في الأعلى وفوقه في الشريط السفلي */
function popPos(){const pop=$('#pop');if(!st.pop)return;const n=document.querySelector('#stage [data-pop="'+st.pop+'"]');if(!n){st.pop=null;pop.hidden=true;return}const a=n.getBoundingClientRect(),g=$('#stage').getBoundingClientRect(),up=a.top-g.top>g.height/2;pop.style.top=(up?a.top-g.top-pop.offsetHeight-8:a.bottom-g.top+6)+'px';pop.style.left=Math.max(8,Math.min(a.left-g.left,g.width-pop.offsetWidth-8))+'px'}
/* شريط أدوات أطول من الشاشة: طرفه المتلاشي يدل على بقية الأدوات */
function handFade(){const h=$('#hand');h.classList.toggle('ov',h.scrollWidth>h.clientWidth+4&&Math.abs(h.scrollLeft)<h.scrollWidth-h.clientWidth-6)}
$('#hand').addEventListener('scroll',handFade,{passive:true});
/* الأزرار الثابتة فوق الشكل وتحته: يُنقص ارتفاعها من مساحة الشكل فلا يختفي رأس خلفها */
function padSync(){if(!kit)return;const g=$('#gl').getBoundingClientRect();if(!g.height)return;let t=0,b=0;const each=(q,f)=>{for(const e of document.querySelectorAll(q)){if(e.hidden||!e.offsetWidth)continue;const r=e.getBoundingClientRect();if(r.right>g.left+8&&r.left<g.right-8&&r.bottom>g.top&&r.top<g.bottom)f(r)}};
 each('#views,#lsn',r=>{t=Math.max(t,r.bottom-g.top)});each('#player,#hand',r=>{b=Math.max(b,g.bottom-r.top)});if(g.width<1100&&!st.nx)each('#stage:not(.askMode) #say.on',r=>{if(r.height<g.height*.35)t=Math.max(t,r.bottom-g.top)});if(st.room&&!colv())each('#say:not(.on)',r=>{if(r.height&&r.top>g.top+g.height*.4)b=Math.max(b,g.bottom-r.top)});kit.setPads(Math.min(t,g.height*.3),Math.min(b,g.height*.45))}
addEventListener('resize',()=>{clearTimeout(padSync.t);padSync.t=setTimeout(()=>{if(st.it||st.mode==='build')renderStage()},120)});
/* تلميح الأداة المختارة يبقى ظاهراً ما دامت مختارة */
const toolTip=()=>{const h=st.mode==='build'&&B.upto==null&&!st.measure&&B.hand!=='move'?B.hand:'';return h?`<b>${HAND.find(x=>x[0]===h)[1]}:</b> ${HINT[h]}.${B.hsel.length?' اخترت '+tx(B.hsel.map(n=>'$'+n+'$').join(' ، ')):''}`:''};
function renderMtool(){const e=$('#mtool'),am=st.room&&!!askOp(),tt=am?toolTip():'';e.hidden=!st.measure&&!tt;if(tt){e.innerHTML=tt;return}if(!st.measure)return;const pts=P(),p=st.mpts=st.mpts.filter(n=>pts[n]),nm=p.map(n=>'$'+n+'$').join(' ، ');let h='المس نقطتين لقياس طول، أو ثلاث نقاط لقياس زاوية رأسها النقطة الوسطى.';
 if(p.length===1)h='النقطة '+tx(nm)+'. المس نقطة ثانية.';
 if(p.length===2)h=eqv(p[0]+p[1],dist(pts[p[0]],pts[p[1]]),unitOf(),2)+'<br><small>المس نقطة ثالثة لقياس الزاوية.</small>';
 if(p.length===3)h=eqv('m∠'+p.join(''),ang(pts[p[0]],pts[p[1]],pts[p[2]]),'°',2);e.innerHTML=h}
/* وحدة الطول في الشكل الحالي */
const unitOf=()=>st.mode==='build'?(askOp()&&cmU()?'cm':''):Object.values(st.it.par||{}).some(p=>p.u==='cm')||/cm/.test(givOf(st.it).join(' '))?'cm':'';
function pick(n){if(n[0]==='↻')return;if(st.mode==='build'&&B.tool&&!B.slot&&B.tool.f.some(x=>x[1]==='pt'||x[1]==='pts'))return toast('النقاط مكتملة: اضغط «أضف إلى الشكل»، أو المس خانة لتغيّر نقطتها');
 if(st.mode==='build'&&!B.tool&&B.hand!=='move')return handPick(n);if(st.mode==='build'&&B.tool&&B.slot){const f=B.tool.f.find(x=>x[0]===B.slot);if(f[1]==='pts'){const a=B.form[B.slot],i=a.indexOf(n);i<0?a.push(n):a.splice(i,1)}else{B.form[B.slot]=n;const nx=B.tool.f.find(x=>(x[1]==='pt'&&!B.form[x[0]])||x[1]==='pts');B.slot=nx?nx[0]:null}renderBuilder();draw();return}
 if(st.mode==='build'&&kit&&!B.tool&&B.upto==null&&!st.measure)return openCx(n);
 if(!st.measure){st.measure=true;st.mpts=[]}if(st.mpts.length>=3)st.mpts=[];if(!st.mpts.includes(n))st.mpts.push(n);renderStage();draw()}

/* ── المُنشئ الحر ── */
const formPts=()=>st.mode==='build'&&B.tool?B.tool.f.flatMap(f=>f[1]==='pt'?[B.form[f[0]]]:f[1]==='pts'?B.form[f[0]]:[]).filter(Boolean):[];
const usedPts=()=>Object.keys(B.res?B.res.P:{}),usedPl=()=>Object.keys(B.res?B.res.PL:{});
function selTool(t){B.tool=TOOLS.find(x=>x.t===t)||null;B.form={};B.slot=null;if(B.tool&&B.hand!=='move'){B.hand='move';B.hsel=[];renderStage()}if(B.tool){const up=usedPts(),pl=usedPl();for(const f of B.tool.f){if(f[1]==='new'){const want=t==='pyr'?{name:'V',o:'O'}[f[0]]:'';B.form[f[0]]=want&&!up.includes(want)?want:nextName([...up,...Object.values(B.form)])}
   else if(f[1]==='newpl')B.form[f[0]]=nextName(pl,'XYZWUVST');else if(f[1]==='num')B.form[f[0]]=f[2];else if(f[1]==='pl')B.form[f[0]]=f[0]==='plane2'?(pl[1]||pl[0]||''):(pl[0]||'');else if(f[1]==='pts')B.form[f[0]]=[];else B.form[f[0]]=''}
  const s=B.tool.f.find(x=>x[1]==='pt'||x[1]==='pts');B.slot=s?s[0]:null}renderBuilder();draw()}
function addOp(){const t=B.tool,o={t:t.t};for(const f of t.f){let v=B.form[f[0]];if(f[1]==='num'){v=parseFloat(v);if(!isFinite(v))return toast('أدخل رقماً صالحاً')}if(f[1]==='pt'&&!v)return toast('اختر النقاط المطلوبة: المسها في الشكل أو من الأزرار');
   if((f[1]==='new'||f[1]==='newpl')){v=String(v||'').trim().slice(0,4);if(!v)return toast('اكتب الاسم')}if(f[1]==='pts')v=[...v];o[f[0]]=v}
 for(const f of t.f)if(f[1]==='num'){const m=numErr(o,f[0],o[f[0]],B.res&&B.res.PL);if(m)return toast(m)}if(o.t==='ptuv')o.k=1;
 B.ops.push(o);const r=evalOps(B.ops,B.ops.length-1),e=r.err[B.ops.length-1];if(e){B.ops.pop();toast(e);draw();return}bCommit();B.res=r;selTool(t.t);toast('أُضيف إلى الشكل')}
/* «القياسات» مطفأة: القيمة مخفية ولها زر يكشفها وحدها، فيسأل المدرّس الصف قبل أن تظهر */
const hid=(k,h)=>B.nomeas&&!(B.rev||{})[k]?`<button class="chip" data-rvl="${esc(k)}">أظهر</button>`:h,measLi=r=>r.meas.map(m=>`<li><span>${tx(m.lab)}${m.note&&!B.nomeas?`<span class="note">${tx(m.note)}</span>`:''}</span><span>${hid('m'+m.lab,val(m.val,m.u==='²'?'وحدة²':m.u,3))}</span></li>`).join('');
const NUMF=Object.fromEntries(TOOLS.map(t=>[t.t,t.f.filter(f=>f[1]==='num')]));
function opText(o){const p=o.pts?o.pts.join(''):'';switch(o.t){case 'ask':return 'الشكل المبني من نص السؤال';
 case'plane0':return `المستوي الأفقي $(${o.name})$`;case'pt':return `النقطة $${o.name}$`;case'ptuv':return `النقطة $${o.name}$ في $(${o.plane||'X'})$`;case'mid':return `$${o.name}$ منتصف $${o.a+o.b}$`;case'ons':return `$${o.name}$ على المستقيم $${o.a+o.b}$`;
 case'ptpl':return `$${o.name}$ في $(${o.plane})$ من $${o.a}$`;case'perp':return `$${o.a+o.name} ⊥ (${o.plane})$`;case'footP':return `$${o.name}$ أثر العمود من $${o.a}$ على $(${o.plane})$`;case'footL':return `$${o.name}$ أثر العمود من $${o.a}$ على $${o.b+o.c}$`;
 case'seg':return `القطعة $${o.a+o.b}$`;case'poly':return `المضلّع $${p}$`;case'tri':return `المثلث $${o.a+o.b+o.c}$ في $(${o.plane||'X'})$`;case'rect':return `المستطيل $${o.a+o.b+o.c+o.d}$`;case'circ':return `دائرة مركزها $${o.o}$`;case'ptc':return `$${o.name}$ على الدائرة`;case'pyr':return `هرم قائم رأسه $${o.name}$ وقاعدته $${p}$`;case'prism':return `موشور قائم قاعدته $${p}$`;
 case'plane3':return `$(${o.name})$ يمر بـ $${o.a}$ ، $${o.b}$ ، $${o.c}$`;case'planeLP':return `$(${o.name})$ يحوي $${o.a+o.b}$ ويعامد $(${o.plane})$`;case'planeAng':return `$(${o.name})$ يميل على $(${o.plane})$ حول $${o.a+o.b}$`;case'planePar':return `$(${o.name}) ∥ (${o.plane})$ ويمر بـ $${o.a}$`;case'planePerpL':return `$(${o.name}) ⊥ ${o.a+o.b}$ ويمر بـ $${o.p}$`;
 case'proj':return `إسقاط $${p}$ على $(${o.plane})$`;case'mD':return `قياس $${o.a+o.b}$`;case'mA':return `قياس $∠${o.a+o.b+o.c}$`;case'mLP':return `ميل $${o.a+o.b}$ على $(${o.plane})$`;case'mPP':return `الزاوية بين $(${o.plane})$ و $(${o.plane2})$`;case'mDP':return `بُعد $${o.a}$ عن $(${o.plane})$`;case'mAr':return `مساحة $${p}$`}return o.t}
function renderBuilder(){if(B.upto!=null)return renderPresent();const r=B.res||(B.res=evalOps(B.ops)),t=B.tool,pts=Object.keys(r.P),pls=Object.keys(r.PL),groups=[...new Set(TOOLS.map(x=>x.g))],NT=B.auto?sortNotes(quiet(recognize(r)).notes):[],ak=!!askOp(),full=!ak||AK.all;
 const fld=f=>{const k=f[0],v=B.form[k],lb=f[3]||f[2]||'';
  if(f[1]==='new'||f[1]==='newpl')return `<label class="fld"><span>${f[3]||f[2]&&f[1]==='new'?'اسم '+esc(f[3]||f[2]):f[1]==='new'?'اسم النقطة':'اسم المستوي'}</span><input type="text" data-f="${k}" value="${esc(v)}" maxlength="4" autocomplete="off" autocapitalize="characters"></label>`;
  if(f[1]==='num'){const nm=esc(t.t==='ptuv'&&k==='v'?vLab(r.PL[B.form.plane]):f[3]||'');return `<div class="fld"><span>${nm}</span><div class="nrow"><button class="sb" data-fs="${k},-1" aria-label="أنقص ${nm}">−</button><input type="number" inputmode="decimal" step="any" data-f="${k}" value="${v}" aria-label="${nm}"><button class="sb" data-fs="${k},1" aria-label="زد ${nm}">+</button></div></div>`}
  if(f[1]==='pt')return `<div class="fld"><span>${esc(f[2]||'نقطة')}</span><button class="slot${B.slot===k?' on':''}${v?' set':''}" data-slot="${k}">${v?esc(v):'؟'}</button></div>`;
  if(f[1]==='pts')return `<div class="fld"><span>${esc(f[2])}</span><button class="slot${B.slot===k?' on':''}${v.length?' set':''}" data-slot="${k}">${v.length?esc(v.join(' ')):'؟'}</button></div>`;
  if(f[1]==='pl')return `<div class="fld"><span>${esc(f[2]||'مستوٍ')}</span><div class="pick">${pls.map(n=>`<button data-pl="${k},${esc(n)}" aria-pressed="${v===n}">(${esc(n)})</button>`).join('')||'<small>لا يوجد مستوٍ بعد</small>'}</div></div>`;return ''};
 const ds=new Set(),cn=n=>r.same[n]||n,segs=r.els.filter(e=>{if(e.k!=='seg')return false;const k=[cn(e.a),cn(e.b)].sort().join('|');return ds.has(k)?false:!!ds.add(k)});
 $('#panel').innerHTML=`${st.it?`<button class="chip bk" data-bk>→ ارجع إلى: ${esc(st.it.n)}، ${tx(st.it.t)}</button>`:''}<span class="kind">${st.tk&&ak?'واجب':AK.open||ak?'اكتب السؤال':'ارسم شكلاً'}</span><h1>${st.tk&&ak?'حلّ السؤال':AK.open||ak?'من نص السؤال إلى شكله':'ركّب الشكل بيدك'}</h1>
 ${AK.open||ak?askHTML():''}
 ${ak||AK.open?`<details class="shr mnl"${B.mnl?' open':''}${st.tk&&ak?' hidden':''}><summary>أكمل الشكل بيدك، احفظه أو شاركه</summary>`:''}
 <ol class="tips"><li>اختر أداة من الشريط تحت الشكل، أو المس نقطة فتظهر أدواتها بجوارها.</li><li>المس الشكل لتضيفها، ثم اسحب النقاط والمقبض ↻ بإصبعك.</li><li>القياسات والقوائم والمبرهنات تظهر وحدها.</li></ol>
 <div class="tplr" role="group" aria-label="ابدأ من"><span>ابدأ من</span>${TEMPLATES.map(x=>`<button class="chip" data-tpl="${x.id}">${esc(x.n)}</button>`).join('')}</div>
 <div class="rowb"><button class="tb" data-b="undo" ${B.hist.length?'':'disabled'}>تراجع</button><button class="tb" data-b="redo" ${B.redo.length?'':'disabled'}>إعادة</button><button class="tb pri" data-b="present" title="اكشف عمليات الإنشاء واحدة واحدة أمام الصف">اعرض خطوة خطوة</button></div>
 <details class="shr"${B.shr?' open':''}><summary>حفظ ومشاركة</summary><div class="rowb"><button class="tb" data-b="start" ${B.cur!==B.start?'':'disabled'} title="الشكل كما كان عند فتح المختبر">بداية الحصة</button><button class="tb" data-b="share" title="رابط أو رمز QR للطلاب">شارك الشكل</button><button class="tb" data-b="shot" title="نزّل الشكل صورة للملزمة أو ورقة الامتحان">صورة الشكل</button></div></details>
 <h2>أضف بالأرقام</h2>
 <div class="tabs" role="tablist">${groups.map(g=>`<button role="tab" data-grp="${g}" aria-selected="${B.grp===g}">${g}</button>`).join('')}</div>
 <div class="tools">${TOOLS.filter(x=>x.g===B.grp).map(x=>`<button data-tool="${x.t}" aria-pressed="${t&&t.t===x.t}">${esc(x.n)}</button>`).join('')}</div>
 ${t?`<div class="form"><b>${esc(t.n)}</b>${t.f.map(fld).join('')}${t.f.some(f=>f[1]==='pt'||f[1]==='pts')?`<div class="pick" aria-label="النقاط">${pts.map(n=>`<button data-pt="${esc(n)}" aria-pressed="${formPts().includes(n)}">${esc(n)}</button>`).join('')||'<small>أضف نقاطاً أولاً</small>'}</div>`:''}<button class="tb pri" data-b="add">أضف إلى الشكل</button></div>`:''}
 ${r.meas.length?`<h2>الحسابات</h2><ul class="meas">${measLi(r)}</ul>`:''}
 ${NT.length?`<h2>ما تعرّف عليه البرنامج</h2><p class="hint" style="margin:.1rem 0 .4rem">المس ملاحظة ليضيء ما تشير إليه في الشكل. المبرهنة تمرّ على شروطها ثم نتيجتها.</p><ul class="nts" id="ntsL">${ntsHTML(NT)}</ul>`:''}
 ${full&&r.facts.length?`<h2>علاقات يكتشفها البرنامج</h2><div class="facts">${r.facts.slice(0,28).map(f=>`<span class="${f.k}">${tx(f.s)}</span>`).join('')}</div>`:''}
 ${full&&segs.length?`<h2>أطوال القطع</h2><ul class="meas">${segs.map(e=>`<li><span>${tx('$'+e.a+e.b+'$')}</span><span>${hid('s'+e.a+e.b,val(dist(r.P[e.a],r.P[e.b]),'',3))}</span></li>`).join('')}</ul>`:''}
 <h2>خطوات الإنشاء</h2><ol class="ops">${B.ops.map((o,i)=>`<li class="${r.err[i]?'bad':''}"><span>${tx(opText(o))}</span>${i?`<button class="x" data-del="${i}" aria-label="احذف">×</button>`:'<span></span>'}
  ${NUMF[o.t]&&NUMF[o.t].length?`<div class="ed">${NUMF[o.t].map(f=>`<label>${esc(o.t==='ptuv'&&f[0]==='v'?vLab(r.PL[o.plane||'X']):f[3]||f[0])}<input type="number" step="any" inputmode="decimal" data-op="${i},${f[0]}" value="${o[f[0]]}"></label>`).join('')}</div>`:''}<div class="er" data-er="${i}"${r.err[i]?'':' hidden'}>${esc(r.err[i]||'')}</div>${r.inf[i]?`<div class="inf">${tx(r.inf[i])}</div>`:''}</li>`).join('')}</ol>
 <p class="hint">الإحداثيات: يمين/يسار، أمام/خلف، ثم الارتفاع عن المستوي الأفقي. النقاط المسقَطة تُسمّى تلقائياً مثل <span class="mx"><i>A</i>′</span>.</p>${ak||AK.open?'</details>':`<p class="hint">عندك نص مسألة؟ <button class="chip" data-toask>اكتب السؤال</button> فيُبنى شكلها وحده.</p>`}`;$('#bAsk').setAttribute('aria-pressed',!!(AK.open||ak));$('#bBuild').setAttribute('aria-pressed',!(AK.open||ak));taGrow()}
function openBuild(){stopPlay();inkClear();st.li=null;st.mode='build';st.nx=0;st.mpts=[];B.upto=null;B.pres=null;B.nsel=null;$('#bBuild').setAttribute('aria-pressed',true);B.res=evalOps(B.ops);if(kit)kit.resetView();renderBuilder();renderStage();draw();$('#panel').scrollTop=0}
const enc=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),dec=s=>JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/')))));

/* ── النوافذ: الفهرس، المظاهر، العرض التسويقي ── */
let shBack=null;const sheet=(h,k='x')=>{const S=$('#sheet'),I=$('#sheetIn');if(!S.classList.contains('on'))shBack=document.activeElement;st.sh=k;I.innerHTML=h;S.classList.add('on');I.scrollTop=0;const t=I.querySelector('h2');t&&S.setAttribute('aria-label',t.textContent);const b=I.querySelector('[data-close]')||I.querySelector('button');b&&b.focus({preventScroll:true})},
 closeSheet=()=>{if(!$('#sheet').classList.contains('on'))return;$('#sheet').classList.remove('on');st.sh=null;if(shBack&&shBack.isConnected)shBack.focus({preventScroll:true});shBack=null};
/* التنقل بـ Tab يبقى داخل النافذة المفتوحة */
$('#sheet').addEventListener('keydown',e=>{if(e.key!=='Tab')return;const f=[...$('#sheetIn').querySelectorAll('button,input,select,a[href],summary')].filter(x=>x.offsetParent&&!x.disabled),a=f[0],z=f[f.length-1];if(!a)return;if(e.shiftKey&&document.activeElement===a){z.focus();e.preventDefault()}else if(!e.shiftKey&&document.activeElement===z){a.focus();e.preventDefault()}});
const tq=()=>(teacher?'&n='+encodeURIComponent(teacher):'')+(Q.get('t')?'&t='+encodeURIComponent(Q.get('t')):''),base=()=>APP&&PUB?PUB:location.origin+location.pathname,
 posUrl=()=>base()+'?i='+st.it.id+'&s='+st.step+(Object.keys(st.v).length?'&v='+enc(st.v):'')+'&skin='+st.skin+tq()+(st.room?'&room=1':''),
 shapeUrl=()=>base()+'?b=1'+(B.upto!=null?'&p='+B.upto:'')+'&skin='+st.skin+tq()+'#b='+enc(B.ops),
 lsnUrl=list=>base()+'?skin='+st.skin+tq()+'#L='+enc(list),hwUrl=list=>base()+'?skin='+st.skin+tq()+'#H='+enc(list),
 noSol=ops=>JSON.parse(JSON.stringify(ops)).map(o=>{if(o.t==='ask')delete o.sol;return o}),
 /* رابط الواجب: الأعداد نفسها بلا الحل ولا الخطوة */
 taskUrl=()=>st.mode==='build'?base()+'?b=1&h=1&skin='+st.skin+tq()+'#b='+enc(noSol(B.ops)):base()+'?i='+st.it.id+(Object.keys(st.v).length?'&v='+enc(st.v):'')+'&h=1&skin='+st.skin+tq(),
 copyUrl=(u,ok)=>(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>toast(ok),()=>{prompt('انسخ الرابط',u)});
/* ── رمز QR: المكتبة تُحمَّل عند أول طلب ── */
const QRSRC=(document.querySelector('meta[name="qr-src"]')||{}).content||'./vendor/qrcode.js';let qrP=null;
const qrLib=()=>qrP||(qrP=new Promise((res,rej)=>{if(window.qrcode)return res(window.qrcode);const e=document.createElement('script');e.src=QRSRC;e.onload=()=>window.qrcode?res(window.qrcode):rej();e.onerror=()=>{qrP=null;rej()};document.head.append(e)}));
async function qrSvg(u){if(u.length>2300)throw Error('long');const lib=await qrLib(),q=lib(0,'L');q.addData(u);q.make();const n=q.getModuleCount(),m=4;let d='';for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))d+=`M${c+m} ${r+m}h1v1h-1z`;
 return {n,h:`<button class="qr" id="qrBig" aria-label="كبّر الرمز ملء الشاشة" title="المس لتكبير الرمز ملء الشاشة"><svg viewBox="0 0 ${n+2*m} ${n+2*m}" shape-rendering="crispEdges" role="img" aria-label="رمز QR"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg></button>${n>101?'<p class="hint">الرمز كثيف لأن الرابط طويل. كبّره ملء الشاشة قبل المسح.</p>':''}`}}
const qrErr=e=>e&&e.message==='long'?'الرابط أطول من أن يصير رمزاً يُمسح. انسخه وأرسله، أو قلّل المسائل.':'تعذّر توليد الرمز على هذا الجهاز. انسخ الرابط بدلاً منه.';
async function showQR(u,title){let q;try{q=await qrSvg(u)}catch(e){return toast(qrErr(e))}st.qrUrl=u;
 sheet(`<header><h2>رمز QR</h2><span class="sp"></span><button class="tb" data-close>إغلاق</button></header>
 <p class="hint" style="margin-top:0">${esc(title)} اعرض الرمز على السبورة ليمسحه الطلاب بكاميرا الهاتف.</p>${q.h}
 <div class="rowb"><button class="tb pri" id="qrBig2">كبّره ملء الشاشة</button><button class="tb" id="qrCopy">انسخ الرابط</button></div>`)}
/* ── المشاركة ── الأصل أن يصل الطالبَ واجبٌ حله مخفي. إظهار الحل اختيار صريح */
function openShare(keep){if(!keep)st.shHw=1;const bm=st.mode==='build',hw=!!st.shHw,u=st.qrUrl=st.list?hwUrl(st.list):hw?taskUrl():bm?shapeUrl():posUrl(),nm=st.list?st.list.length===1?st.list[0].n:'واجب من '+st.list.length+(st.list.length>10?' مسألة':' مسائل'):bm?(askOp()?'سؤالك المكتوب':'الشكل الذي رسمته'):st.it.n+'، '+st.it.t.replace(/\$/g,'');
 sheet(`<header><h2>مشاركة</h2><span class="sp"></span><button class="tb" data-close>إغلاق</button></header>
 <p class="shn"><b>${esc(nm)}</b></p>
 ${st.list?'<p class="hint" style="margin-top:0">رابط واحد يفتح المسائل بالترتيب، والحل مخفي في كل مسألة حتى يطلبه الطالب.</p>':`<div class="seg" role="radiogroup" aria-label="ماذا يرى من يفتح الرابط"><button role="radio" aria-checked="${hw}" data-shw="1"><b>واجب</b><small>الأعداد نفسها، والحل مخفي</small></button><button role="radio" aria-checked="${!hw}" data-shw="0"><b>كما أراه الآن</b><small>${bm?'الشكل والأجوبة المفتوحة':'مع الحل حتى هذه الخطوة'}</small></button></div>`}
 <div class="lnk"><input id="shU" readonly dir="ltr" value="${esc(u)}" aria-label="الرابط"><button class="tb pri" id="qrCopy">انسخ الرابط</button>${navigator.share?'<button class="tb" id="shSend">أرسل…</button>':''}</div>
 <div id="shQr"><p class="hint">جارٍ رسم الرمز…</p></div>
 <div class="rowb">${st.list?'':'<button class="tb" id="shImg">صورة الشكل</button><button class="tb" data-ws-open>واجب من عدة مسائل</button>'}</div>
 ${APP?'':'<p class="hint">من يفتح الرابط يغيّر الأعداد عنده فقط، ولا يتغيّر شيء عندك.</p>'}`,'share');
 qrSvg(u).then(q=>{const e=$('#shQr');if(e&&st.qrUrl===u)e.innerHTML=q.h+'<p class="hint">المس الرمز ليملأ الشاشة، ويمسحه الطلاب بكاميرا الهاتف.</p>'}).catch(e=>{const x=$('#shQr');if(x&&st.qrUrl===u)x.innerHTML='<p class="hint">'+qrErr(e)+'</p>'})}
/* ── صورة الشكل: رسم متجهي أسود على أبيض بزاوية النظر الحالية ── */
function figSVG(){let f,step,hi;if(st.mode==='build'){f=bFig(true);step=B.upto!=null?B.upto-1:99;hi=new Set(noteHi())}else{const s0=st.it.steps&&st.it.steps[st.step-1];f=st.fig;step=st.step;hi=new Set(s0&&s0.hi||[])}
 const v=kit?kit.getView():st.view||aim(f,st.mode==='item'&&st.it.cam||[-34,20]),r=svgFig(f,step,hi,[v[0],v[1]],PT,{tc:'#111',halo:'#fff',box:[160,120],tx:6.4,labels:st.labels,vis:1});
 return svgFile(r)}
/* في الصفحة سُمك الخطوط بالبكسل (non-scaling-stroke)؛ في الملف المستقل يُحوَّل إلى وحدات الرسم ليبقى كما يُرى على عرض 560 بكسل */
function svgFile(r){const k=+r.vb.split(' ')[2]/560,body=r.html.replace(/<(line|polygon|polyline)\b[^>]*>/g,t=>t.replace(/stroke-width="([\d.]+)"/,(m,x)=>`stroke-width="${+(x*k).toFixed(4)}"`).replace(/stroke-dasharray="([\d.]+) ([\d.]+)"/,(m,a,b)=>`stroke-dasharray="${+(a*k).toFixed(3)} ${+(b*k).toFixed(3)}"`));
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${r.vb}" direction="ltr" font-family="'Times New Roman',Times,serif" font-style="italic" font-weight="600">${body}</svg>`}
const svgPng=(svg,W=2400)=>new Promise((res,rej)=>{const vb=/viewBox="([^"]+)"/.exec(svg)[1].split(' ').map(Number),H=Math.max(1,Math.round(W*vb[3]/vb[2])),im=new Image();
 im.onload=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,W,H);g.drawImage(im,0,0,W,H);c.toBlob(b=>b?res(b):rej(),'image/png')};im.onerror=rej;
 im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('<svg ',`<svg width="${W}" height="${H}" `))}),
 dl=(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)},shotName=()=>'shakl-'+(st.mode==='build'?'munshi':st.it.id+(st.step?'-s'+st.step:''));
function openShot(){st.shot=figSVG();sheet(`<header><h2>صورة الشكل</h2><span style="margin-inline-start:auto"></span><button class="tb" data-close>إغلاق</button></header>
 <p class="hint" style="margin-top:0">الشكل كما تراه الآن: زاوية النظر والخطوة والتسميات نفسها، برسم نظيف أسود على أبيض يصلح للملزمة وورقة الامتحان. دوّر الشكل أولاً إن أردت زاوية أخرى.</p>
 <div class="shot">${st.shot}</div>
 <div class="rowb"><button class="tb pri" id="shPng">نزّل PNG</button><button class="tb" id="shSvg" title="رسم متجهي يُكبَّر بلا تشويش، يُفتح في Illustrator و InDesign">نزّل SVG</button>${navigator.clipboard&&window.ClipboardItem?'<button class="tb" id="shCopy">انسخ الصورة</button>':''}</div>`)}
/* البحث لا يهتم بالهمزة ولا بالتاء المربوطة ولا بالحركات ولا بـ«ال» التعريف */
const fold=t=>String(t).replace(/[\u064b-\u0652\u0640$]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/منشور/g,'موشور').replace(/(^|[\s(])ال(?=\S{3})/g,'$1').toLowerCase();
/* يخفي ما لا يطابق ويعيد عدد الباقي */
function sift(q,row,box){const w=fold(q).split(/\s+/).filter(Boolean);let n=0;box.querySelectorAll('.sec').forEach(sec=>{let k=0;sec.querySelectorAll(row).forEach(b=>{const t=b.dataset.f||(b.dataset.f=fold((b.dataset.q||'')+' '+b.textContent)),h=!w.every(x=>t.includes(x));b.hidden=h;if(!h)k++});sec.hidden=!k&&!!w.length;n+=k});return n}
function openCat(){const dn=LS.get('done',{});sheet(`<header class="hs"><div class="hr"><h2>الفهرس</h2><span class="sp"></span><button class="tb" data-ws-open>ورقة عمل</button><button class="tb" data-close>إغلاق</button></div>
 <input class="q" id="catQ" type="search" placeholder="ابحث: مبرهنة، إسقاط، مخروط…" aria-label="ابحث في الفهرس"></header>
 <p class="hint nor" id="catNo" hidden></p>
 <div class="cat0"><button class="it" data-open-ask><i>جديد</i><span><b>اكتب السؤال</b>: من نص المسألة إلى شكلها وجوابها</span></button><button class="it" data-open-build><i>أداة</i><span><b>ارسم شكلاً</b>: ركّب أي وضعية وخذ قياساتها</span></button><button class="it" data-sum><i>طباعة</i><span><b>ملخص الفصل</b>: التعاريف والمبرهنات والقوانين في ورقة واحدة</span></button></div>
 ${SECS.map(s=>{const its=ALL.filter(x=>x.sec===s.id);return its.length?`<div class="sec"><h3>${esc(s.t)} <small class="num">${its.filter(x=>dn[x.id]).length} / ${its.length}</small></h3><p>${esc(s.s||'')}</p>${its.map(x=>`<button class="it${dn[x.id]?' dn':''}" data-item="${x.id}" data-q="${esc(s.t+' '+x.n+' '+(x.ref||''))}" aria-current="${st.it===x&&st.mode==='item'}"><i>${esc(x.n)}</i><span>${tx(x.t)}${/ص \d/.test(x.ref||'')?`<small class="pg">${esc(x.ref.replace(/^.*?(?=ص \d)/,''))}</small>`:''}</span></button>`).join('')}</div>`:''}).join('')}
 <p class="hint">أرقام الصفحات من الحقيبة التعليمية للفصل (جامعة ديالى)، وقد تختلف عن طبعة كتابك. ما كُتب عليه «إضافي من المختبر» ليس من الكتاب.</p>`,'cat');
 /* يفتح دائماً على الدرس المفتوح الآن */const c=st.mode==='item'&&$('#sheetIn [aria-current=true]');if(c)c.scrollIntoView({block:'center'})}
function openSkins(){sheet(`<header><h2>المظهر</h2><span style="margin-inline-start:auto"></span><button class="tb" data-close>إغلاق</button></header>
 ${LOCK?`<p class="hint" style="margin-top:0">هذه النسخة بمظهر «${esc(SKINS[st.skin].n)}».</p>`:`<div class="skins">${Object.entries(SKINS).map(([id,s])=>`<button class="sk" data-skin="${id}" aria-pressed="${st.skin===id}"><span class="sw" data-skin="${id}" style="background:var(--bg)">${s.t.planes.slice(0,3).map(c=>`<i style="background:${c}"></i>`).join('')}<i style="background:${s.t.hi}"></i></span><b>${s.n}</b><small>${s.d}</small></button>`).join('')}</div>`}
 ${APP?`${APP.info.lockName?'':`<div class="sec"><h3>اسم المدرّس على هذا البرنامج</h3><p>يظهر الاسم في رأس المختبر وعلى أوراق العمل والامتحان.</p>
 <div class="ans"><input id="tName" placeholder="اسم المدرّس" style="direction:rtl" maxlength="40" value="${esc(teacher)}"><button class="tb pri" id="tSave">احفظ الاسم</button></div></div>`}
 <p class="hint">برنامج ويندوز، الإصدار <span class="num">${esc(APP.info.version)}</span>. يعمل بلا إنترنت. الروابط ورموز QR التي ينتجها تفتح الموقع: <span dir="ltr">${esc(PUB)}</span></p>`
 :`<div class="sec"><h3>رابط نسخة مدرّس</h3><p>اكتب اسم المدرّس، والرابط يفتح المختبر باسمه وبالمظهر المختار الآن.</p>
 <div class="ans"><input id="tName" placeholder="اسم المدرّس" style="direction:rtl" value="${esc(teacher)}"><button class="tb pri" id="tCopy">انسخ الرابط</button></div><p class="hint" id="tUrl" dir="ltr" style="word-break:break-all"></p></div>`}`)}
function showDemo(){const d=document.createElement('div');d.className='demo';d.innerHTML=`<h1>مختبر الهندسة الفضائية</h1><p>مختبر واحد بستة مظاهر. كل مدرّس يأخذ رابطاً باسمه وبالمظهر الذي يختاره، والمحتوى نفسه: ${ALL.length} بنداً من الفصل السادس ومُنشئ حر بقياسات دقيقة.</p>
 <p><a class="cta" href="?i=d1">جرّب شرح الزاوية الزوجية الآن</a><a class="cta alt" href="?b=1">أو ارسم شكلاً بيدك</a></p>
 <ul class="df"><li><b>يشرح</b>${ALL.length} بنداً بخطواتها وأسبابها، تُكشف واحدة واحدة على السبورة.</li><li><b>يركّب</b>يبني أي وضعية بإصبعه، والبرنامج يتعرّف على الزوايا والمبرهنات، ثم يعرض الإنشاء خطوة خطوة.</li><li><b>يمتحن</b>ورقة امتحان بنموذجين A و B بأعداد مختلفة، مع الدرجات ومفتاح الحل.</li><li><b>يوزّع الواجب</b>رمز QR يمسحه الطلاب فيفتح المسألة بالقيم التي حدّدها.</li><li><b>يجهّز ملزمته</b>صورة أي شكل بزاوية النظر التي يريدها، PNG أو SVG.</li><li><b>بلا إنترنت</b>يعمل في الصف بعد أول فتح حتى لو انقطعت الشبكة.</li></ul>
 <div class="dgrid">${Object.entries(SKINS).map(([id,s])=>`<article class="dc"><img src="img/sk-${id}.webp" alt="مظهر ${s.n}" loading="lazy"><div><b>${s.n}</b><p>${s.d}</p><a href="?skin=${id}&n=${encodeURIComponent('اسم المدرّس')}">افتح هذا المظهر</a></div></article>`).join('')}</div>${/^https?:/.test(location.protocol)&&/\/geo\//.test(location.pathname)&&!/claude/.test(location.hostname)?'<p style="margin-top:1.5rem"><a href="../?demo=1" style="color:var(--acc)">مختبر الفيزياء: واجهاته الثماني</a></p>':''}`;document.body.append(d)}

/* ── الإنجاز، التشغيل التلقائي، الحصص المحفوظة، ورقة العمل ── */
function markDone(){if(st.mode!=='item')return;const d=LS.get('done',{});if(!d[st.it.id]){d[st.it.id]=1;LS.set('done',d)}}
function stopPlay(){clearInterval(st.play);st.play=0}
function startPlay(){if(st.quiz)return toast('أوقف «اختبر نفسك» أولاً');if(st.ord)return toast('أكمل ترتيب البرهان أولاً');const N=(st.it.steps||[]).length;if(st.step>=N)setStep(0,false);st.play=setInterval(()=>{if(st.step>=N){stopPlay();renderStage();return}setStep(st.step+1);if(st.step>=N){stopPlay();renderStage()}},st.spd*1000);if(!st.step)setStep(1)}
const room=()=>st.room;
let LSN=LS.get('lessons',[]);
const curPos=()=>({...(st.mode==='build'?{m:'b',ops:JSON.parse(JSON.stringify(B.ops)),...(B.upto!=null?{k:B.upto}:{})}:{m:'i',id:st.it.id,s:st.step,v:{...st.v}}),...(kit?{c:kit.getView()}:{})});
function lsnMerge(o){let n=0,first=-1;if(Array.isArray(o)&&o.length<300)for(const L of o)if(L&&typeof L.n==='string'&&(L.m==='i'||L.m==='b')){let k=LSN.findIndex(x=>JSON.stringify(x)===JSON.stringify(L));if(k<0){LSN.push(L);k=LSN.length-1;n++}if(first<0)first=k}if(n)LS.set('lessons',LSN);return {n,first}}
function savePos(){if(st.mode!=='item')return;const p=LS.get('pos',{});p[st.it.id]={s:st.step,v:{...st.v},...(kit&&(st.free||st.view)?{c:kit.getView()}:{})};LS.set('pos',p);if(st.resume){st.resume=null;const r=document.querySelector('.rs');r&&r.remove()}}
function bCommit(){const c=JSON.stringify(B.ops);if(c===B.cur)return;B.hist.push(B.cur);if(B.hist.length>120)B.hist.shift();B.redo=[];B.cur=c;LS.set('b',B.ops)}
const bUndo=()=>{if(B.hist.length){B.redo.push(B.cur);bGo(B.hist.pop())}},bRedo=()=>{if(B.redo.length){B.hist.push(B.cur);bGo(B.redo.pop())}};
/* قبل ترتيب البرهان أو السؤال عن الأسباب: يرجع الشكل إلى فرض المبرهنة، فلا تظهر جمل «ماذا لو» ضمن البرهان */
const hypo=()=>{const d0=defaults(st.it);for(const k in st.it.par||{})if(st.it.par[k].wi)st.v[k]=d0[k];if(st.it.go)for(const q in st.it.go)for(const k in st.it.go[q])st.v[k]=d0[k];st.measure=false;st.mpts=[]};
function bGo(c){B.ops=JSON.parse(c);B.cur=c;LS.set('b',B.ops);B.tool=null;B.hsel=[];B.res=evalOps(B.ops);renderBuilder();draw()}
const short=(t,n=44)=>{t=bare(t).trim();return t.length>n?t.slice(0,t.lastIndexOf(' ',n)>10?t.lastIndexOf(' ',n):n)+'…':t},lsnDesc=L=>L.m==='b'?L.ops[0]&&L.ops[0].t==='ask'?'سؤال مكتوب'+(L.ops.length>1?' مع إضافات على الشكل':''):'شكل مرسوم من '+(L.ops.length-1)+' عملية'+(L.k?' · عرض من الخطوة '+L.k:''):(byId(L.id)?byId(L.id).n+' · '+byId(L.id).t.replace(/\$/g,'')+(L.s?' · الخطوة '+L.s:''):'بند محذوف');
/* القائمة الجارية: حصص المدرّس، أو مسائل واجب وصل برابط (hl) */
const LL=()=>st.hl||LSN;
function openLesson(i){const L=LL()[i];if(!L)return;if(st.hl)try{sessionStorage.setItem(NS+'hi',i)}catch{}if(L.m==='b'){B.ops=JSON.parse(JSON.stringify(L.ops));B.tool=null;AK.op={};AK.rv={};if(askOp()){AK.txt=bare(askOp().text);AK.open=1;st.tk=st.hl?1:0}bCommit();B.res=null;openBuild();if(L.k)present(L.k)}
 else{openItem(L.id);st.resume=null;const it=st.it;if(st.hl)hwOn();for(const k in it.par||{})if(isFinite(L.v&&L.v[k]))st.v[k]=fitPar(it,{...st.v,...L.v},k,+L.v[k]);st.step=Math.max(0,Math.min((it.steps||[]).length,L.s|0));draw();renderPanel();renderStage()}if(L.c&&kit)kit.view(L.c[0],L.c[1],false,!!L.c[2]);st.li=i;renderLsn()}
/* واجب: الحل مخفي حتى يحاول الطالب أو يطلبه */
function hwOn(){st.prac={hw:1};st.step=0;st.calc=aParts(st.it).length>0;st.resume=null}
function renderLsn(){const e=$('#lsn');if(!e)return;const L=st.li!=null&&LL()[st.li];e.hidden=!L;$('#stage').classList.toggle('haslsn',!!L);if(L)e.innerHTML=`<button class="chip" data-lgo="-1" ${st.li<=0?'disabled':''} aria-label="الحصة السابقة">‹</button><span><small>${st.hl?'الواجب':'حصتي'} <span class="num">${st.li+1} / ${LL().length}</span></small><b>${esc(L.n)}</b></span><button class="chip" data-lgo="1" ${st.li>=LL().length-1?'disabled':''} aria-label="${st.hl?'المسألة التالية':'الحصة التالية'}">›</button><button class="chip" data-lx aria-label="إخفاء شريط الحصة">×</button>`}
function openLsn(){const def=st.mode==='build'?askOp()?short(askOp().text):'شكل رسمته':st.it.n+' · '+st.it.t.replace(/\$/g,'');sheet(`<header><h2>حصصي</h2><span style="margin-inline-start:auto"></span><button class="tb" data-close>إغلاق</button></header>
 <p class="hint" style="margin-top:0">حضّر الموضع (البند والخطوة وقيم المنزلقات، أو شكل المُنشئ) ثم احفظه باسم. في الصف تفتحه بضغطة وتتنقل بين حصصك بالسهمين فوق الشكل.</p>
 <div class="ans"><input id="lName" style="direction:rtl;text-align:start" value="${esc(def)}" aria-label="اسم الحصة"><button class="tb pri" id="lSave">احفظ الموضع الحالي</button></div>
 <div class="sec">${LSN.length?LSN.map((L,i)=>`<div class="lr"><button class="it" data-lsn="${i}" aria-current="${st.li===i}"><i class="num">${i+1}</i><span><b>${esc(L.n)}</b><br><small>${esc(lsnDesc(L))}</small></span></button><button class="x" data-lqr="${i}" aria-label="رمز QR لهذه الحصة" title="رمز QR لهذه الحصة: واجب يمسحه الطلاب">▦</button><button class="x" data-lup="${i}" ${i?'':'disabled'} aria-label="قدّمها">↑</button><button class="x" data-ldel="${i}" aria-label="احذفها">×</button></div>`).join(''):'<p class="hint">لا توجد حصص محفوظة بعد.</p>'}</div>
 <div class="rowb"><button class="tb" id="lLink">انسخ رابط حصصي كلها</button><button class="tb" id="lQr">QR للحصص كلها</button><button class="tb" id="lFile">نزّل ملف الحصص</button><label class="tb" style="display:inline-flex;align-items:center;cursor:pointer">استورد ملفاً<input type="file" id="lImp" accept=".json,application/json" hidden></label></div>
 <p class="hint">الحصص تُحفظ على هذا الجهاز فقط. الرابط أو الملف ينقلها كلها إلى جهاز آخر، مثل سبورة الصف. والرابط نفسه يصلح واجباً: الطالب يفتحه فيجد المسائل بالقيم والخطوة التي حدّدتها.</p>
 ${SWOK?`<div class="sec"><h3>العمل بلا إنترنت</h3><p>يحفظ المختبر وخطوطه على هذا الجهاز، فتفتحه في الصف حتى لو انقطعت الشبكة.</p><div class="rowb"><button class="tb" id="offGo">جهّز هذا الجهاز للعمل بلا إنترنت</button><span class="fb" id="offSt">${LS.get('off',0)?'جاهز دون اتصال':''}</span></div></div>`:''}`)}
const WS=['thm','ex','xp','pr','sol','sx'],PT={ink:'#111',aux:'#444',hi:'#111',pt:'#111',edge:'#111',planes:['#8f8f8f','#b5b5b5','#7d7d7d','#a5a5a5']};
/* أسئلة المدرّس نفسه: ما كتبه في «اكتب السؤال» وما حفظه في حصصه */
function ownQs(){const o=[],okA=t=>{try{return ask(t).st==='ok'}catch{return false}},add=(t,n)=>{t=bare(t).trim();if(t&&okA(t)&&!o.some(q=>q.text===t)&&![...SAMPLES,...SOLIDS].some(x=>bare(x.t)===t))o.push({k:'a',text:t,n})},a=askOp();if(a)add(a.text,'السؤال المفتوح');if(AK.txt)add(AK.txt,'آخر سؤال كتبته');
 for(const L of LSN)if(L.m==='b'&&L.ops&&L.ops[0]&&L.ops[0].t==='ask')add(L.ops[0].text,L.n);else if(L.m==='i'&&byId(L.id))o.push({k:'i',id:L.id,v:{...defaults(byId(L.id)),...L.v},n:L.n});return o}
const varies=it=>Object.values(it.par||{}).some(p=>p.at==null&&!p.wi);
function openWs(){const cur=st.mode==='item'?st.it.id:'';st.own=ownQs();sheet(`<header class="hs"><div class="hr"><h2>ورقة عمل أو امتحان</h2><span class="sp"></span><button class="tb" data-close>إغلاق</button></div>
 <div class="wsbar"><button class="tb pri" data-wsgo="q">اطبع للطلاب</button><button class="tb" data-wsgo="key">مفتاح الحل</button><button class="tb" data-wsgo="hw">واجب برابط</button><span id="wsN" aria-live="polite"></span></div></header>
 <div class="wsopt"><label><span>عنوان الورقة</span><input id="wsT" value="ورقة عمل" maxlength="60" autocomplete="off"></label><label><span>الدرجة الكلية</span><input id="wsM" type="number" inputmode="numeric" min="0" max="1000" placeholder="اختياري، مثل 100"></label>
  <label class="ck"><input type="checkbox" id="wsAB"><i>نموذجان</i><span>A و B بأعداد وترتيب مختلفين، ومفتاح لكل نموذج</span></label></div>
 <input class="q" id="wsQ" type="search" placeholder="ابحث عن مسألة: مخروط، مسقط، تمرين 4…" aria-label="ابحث في المسائل"><p class="hint" id="wsNo" hidden></p>
 ${st.own.length?`<div class="sec"><h3>أسئلتي وحصصي</h3>${st.own.map((q,i)=>`<label class="ck"><input type="checkbox" data-ws="o:${i}" ${q.n==='السؤال المفتوح'?'checked':''}><i>${q.k==='a'?'سؤالي':esc(byId(q.id).n)}</i><span>${q.k==='a'?qTx(q.text.length>150?q.text.slice(0,150)+'…':q.text):esc(q.n)}${q.k==='a'||!varies(byId(q.id))?'<small class="fx">أعدادها نفسها في النموذجين</small>':''}</span></label>`).join('')}</div>`:''}
 ${SECS.filter(s=>WS.includes(s.id)).map(s=>`<div class="sec"><h3>${esc(s.t)} <button class="chip" data-wsall="${s.id}">الكل</button></h3>${ALL.filter(x=>x.sec===s.id).map(x=>`<label class="ck"><input type="checkbox" data-ws="i:${x.id}" data-sec="${s.id}" ${x.id===cur?'checked':''}><i>${esc(x.n)}</i><span>${tx(x.t)}${varies(x)?'':'<small class="fx">أعدادها نفسها في النموذجين</small>'}</span></label>`).join('')}</div>`).join('')}
 <p class="hint">البند المفتوح الآن يُطبع بأعداده الحالية، والبقية بأعداد الكتاب. ورقة الطالب فيها الشكل والمعطيات والمطلوب وأسطر على قدر الحل. «واجب برابط» يفتح المسائل نفسها على هاتف الطالب والحل مخفي.</p>`,'ws');wsCount()}
const wsPick=()=>[...document.querySelectorAll('#sheetIn [data-ws]:checked')].map(x=>{const [k,v]=x.dataset.ws.split(':');return k==='o'?st.own[+v]:{k:'i',id:v,v:st.mode==='item'&&st.it.id===v?{...st.v}:defaults(byId(v)),n:byId(v).n}});
function wsCount(){const n=document.querySelectorAll('#sheetIn [data-ws]:checked').length,e=$('#wsN');if(e)e.textContent=n?'اخترت '+n:'لم تختر بعد';$('#sheetIn').classList.toggle('ab',!!($('#wsAB')||{}).checked)}
/* أعداد أخرى للمسألة نفسها: نجرّب قيماً كثيرة ثابتة لكل (بند، رقم) ونختار ما يعطي زوايا خاصة وأطوالاً صحيحة أو جذوراً بسيطة، كأعداد الكتاب */
function niceValues(it,seed=1,not=null){const d=defaults(it),ks=Object.keys(it.par||{}).filter(k=>it.par[k].at==null&&!it.par[k].wi);if(!ks.length)return d;let h=2166136261;for(const c of it.id+'|'+seed)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;
 const rnd=()=>{h=Math.imul(h^(h>>>15),2246822507)>>>0;h=Math.imul(h^(h>>>13),3266489909)>>>0;h=(h^(h>>>16))>>>0;return h/4294967296},ps=aParts(it),
  sc=(x,u)=>{if(u==='°')return [30,45,60].some(t=>Math.abs(x-t)<1e-6)?5:Math.abs(x/15-Math.round(x/15))<1e-7?3:Math.abs(x-Math.round(x))<1e-6?1:-2;const e=ex(x);return Math.abs(x-Math.round(x))<1e-7?4:/^[\d.]+π$/.test(e)?3.4:e&&e.length<7?2:e?1:-2};
 let best=null,bs=-1e9;for(let tr=0;tr<360;tr++){const v={...d};for(const k of ks){const q=it.par[k],n=Math.round((q.max-q.min)/q.step);v[k]=+(q.min+Math.floor(rnd()*(n+1))*q.step).toFixed(6)}
  if([d,not].some(o=>o&&ks.every(k=>Math.abs(o[k]-v[k])<1e-9)))continue;
  try{const f=it.fig(v);if(!Object.values(f.P).every(q=>q.every(isFinite))||it.chk&&!Object.values(it.chk(f.P,v,f)).every(Boolean))continue;let s=ks.reduce((a,k)=>a+(Number.isInteger(v[k])?.35:0),0)+rnd()*.9;for(const p of ps){const x=p.val(f.P,v);s+=sc(x,p.u);if(p.u==='°'&&(x<15||x>80))s-=3}if(s>bs){bs=s;best=v}}catch{}}
 return best||d}
const variant=it=>niceValues(it,'B');
function otherValues(it,a){const b=variant(it);return Object.keys(b).some(k=>b[k]!==a[k])?b:niceValues(it,'C',a)}
/* مسألة جاهزة للطباعة: نصها ومعطياتها ومطلوبها وشكلها، ثم خطواتها وأجوبتها للمفتاح */
function wsItem(q,B2){if(q.k==='a'){const A=ask(q.text),r=evalOps([{t:'ask',text:q.text}]),X=quiet0(recognize(r),q.text),rq=A.p.req;
  return {t:'',n:q.n,say:qTx(q.text),giv:[],want:'',fig:{P:r.P,pt:r.pt,els:[...r.els,...X],occ:r.occ},s0:99,s1:99,cam:[-34,20],pf:false,
   steps:rq.flatMap((z,i)=>A.sol[i]?A.sol[i].steps.map(t=>tx(t)):[]),grp:rq.map((z,i)=>A.sol[i]?[tx(z.lab),A.sol[i].steps.map(t=>tx(t))]:null).filter(Boolean),ans:rq.map((z,i)=>z.v?'':tx(z.lab)+' = '+askTx(A.res[i].v,z.u,q.text)).filter(Boolean),blank:rq.filter(z=>!z.v).map(z=>tx(z.lab))}}
 const it=byId(q.id),v=B2?otherValues(it,q.v):q.v,f=it.fig(v),fn=x=>typeof x==='function'?x(v):x,N=(it.steps||[]).length,ps=aParts(it);
 return {t:tx(it.t),n:it.n,say:tx(fn(it.say)||''),giv:(fn(it.given)||[]).map(g=>tx(g)),want:it.want?tx(it.want):'',fig:f,s0:0,s1:N,cam:it.cam||[-34,20],pf:isPf(it),
  steps:(it.steps||[]).map(s=>tx(typeof s.s==='function'?s.s(v,f.P,{n:nf}):s.s)+(s.why?` <em>(${esc(REASON[s.why])})</em>`:'')),ans:ps.map(p=>tx(p.lab)+' = <bdi dir="ltr">'+root(esc(eqTx(p.val(f.P,v),p.u||'')))+'</bdi>'),blank:ps.map(p=>tx(p.lab))}}
const askTx=(x,u,t)=>'<bdi dir="ltr">'+root(esc(eqTx(x,u==='°'?'°':/cm|سم/i.test(t)?'cm'+(u||''):u?'وحدة'+u:'')))+'</bdi>';
const figBox=(w,n,step)=>{const bx=n<=1?[104,82]:n===2?[88,70]:n==='s'?[62,46]:[74,58],r=svgFig(w.fig,step,new Set(),aim(w.fig,w.cam),PT,{tc:'#111',halo:'#fff',box:bx,tx:3.9,vis:1});return `<svg viewBox="${r.vb}" style="width:${bx[0]}mm;height:${bx[1]}mm" xmlns="http://www.w3.org/2000/svg">${r.html}</svg>`};
function printBox(){let p=$('#print');if(!p){p=document.createElement('div');p.id='print';p.tabIndex=-1;document.body.append(p);p.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if('pp' in b.dataset)window.print();else if('other' in b.dataset)p.swap&&p.swap();else if('pdf' in b.dataset)APP.savePdf(p.dataset.name||'waraqa').then(f=>f&&toast('حُفظ الملف: '+f),()=>toast('تعذّر حفظ الملف'));else p.remove()})}return p}
const pBar=x=>`<div class="pbar">${APP?'<button class="tb pri" data-pdf>احفظ PDF</button><button class="tb" data-pp>اطبع</button>':'<button class="tb pri" data-pp>اطبع أو احفظ PDF</button>'}${x||''}<button class="tb" data-pc>إغلاق</button></div>`;
function showPrint(list,key,O={}){list=list.map(q=>typeof q==='string'?{k:'i',id:q,v:st.mode==='item'&&st.it.id===q?{...st.v}:defaults(byId(q)),n:byId(q).n}:q);const p=printBox(),title=O.title||'ورقة عمل',tot=O.marks||0,n=list.length,per=Math.floor(tot/n),ext=tot-per*n,models=O.ab?['A','B']:[''];
 p.swap=()=>showPrint(list,!key,O);p.dataset.name=(key?'مفتاح الحل - ':'')+title;
 p.innerHTML=pBar(`<button class="tb" data-other>${key?'ورقة الطالب':'مفتاح الحل'}</button>`)+models.map(M=>{const L=M==='B'&&n>1?[...list.slice(1),list[0]]:list;
  return `<div class="page"><header class="ph"><b>${key?'مفتاح الحل · ':''}${esc(title)}${M?' · نموذج '+M:''} · الهندسة الفضائية · السادس العلمي</b><span>${esc(teacher?'الأستاذ '+teacher:'')}</span></header>${key?'':`<p class="pl">الاسم: .................................... الشعبة: ............ التاريخ: ..................${tot?` الدرجة: ........ / <span class="num">${tot}</span>`:''}</p>`}
 ${L.map((q,i)=>{const w=wsItem(q,M==='B'),mk=tot?per+(list.indexOf(q)<ext?1:0):0,ln=Math.max(4,Math.min(16,Math.round(w.steps.length*(w.pf?1.6:1.35))+1));
  return `<section class="pq">${figBox(w,n,key?w.s1:w.s0)}<h3${w.t?'':' class="q1"'}><span class="num">${i+1}.</span> ${w.t||w.say}${mk?` <small>(${mk} ${mk>10||mk<3?'درجة':'درجات'})</small>`:''}</h3>${w.t&&w.say?`<p>${w.say}</p>`:''}${w.giv.length?`<p><b>المعطيات:</b> ${w.giv.join(' ، ')}</p>`:''}${w.want?`<p><b>${w.pf?'المطلوب إثباته':'المطلوب'}:</b> ${w.want}</p>`:''}
  ${key?`${w.steps.length?`<p class="pt"><b>${w.pf?'البرهان':'الحل'}:</b></p>${(w.grp&&w.grp.length>1?w.grp:[['',w.steps]]).map(g=>`${g[0]?`<p class="pg1">${g[0]}:</p>`:''}<ol>${g[1].map(t=>`<li>${t}</li>`).join('')}</ol>`).join('')}`:''}${w.pf?'<p>و.هـ.م</p>':''}${w.ans.length?`<p class="pa"><b>الجواب:</b> ${w.ans.join(' ، ')}</p>`:''}`
   :`<div class="pw"><b>${w.pf?'البرهان':'الحل'}:</b>${'<i></i>'.repeat(ln)}${w.blank.map(t=>`<span>${t} = ..................</span>`).join('')}</div>`}</section>`}).join('')}</div>`}).join('');closeSheet();p.scrollTop=0;p.focus({preventScroll:true})}
/* ملخص الفصل: نص كل تعريف ومبرهنة مع شكلها، وقوانين المجسّمات في جدول واحد */
const LAWS=[['متوازي المستطيلات (أبعاده $a , b , c$)','$2(a + b)c$','$2(ab + bc + ca)$','$abc$','القطر $= √(a² + b² + c²)$'],['المكعب (حرفه $a$)','$4a²$','$6a²$','$a³$','قطر الوجه $a√2$ ، وقطر المكعب $a√3$'],['الموشور القائم','محيط القاعدة × الارتفاع','الجانبية + مساحتا القاعدتين','مساحة القاعدة × الارتفاع',''],['الأسطوانة الدائرية القائمة','$2πrh$','$2πr(r + h)$','$πr²h$',''],['الهرم المنتظم','½ محيط القاعدة × الارتفاع الجانبي','الجانبية + مساحة القاعدة','⅓ مساحة القاعدة × الارتفاع','إن كانت القاعدة مربعاً ضلعه $a$ فالارتفاع الجانبي $= √(h² + (a/2)²)$'],['المخروط الدائري القائم','$πrℓ$','$πr(r + ℓ)$','$⅓πr²h$','المولّد $ℓ = √(r² + h²)$'],['الكرة','','$4πr²$','$(4/3)πr³$','']];
function showSummary(){const p=printBox();p.swap=null;p.dataset.name='ملخص الهندسة الفضائية';p.innerHTML=pBar()+`<div class="page sum"><header class="ph"><b>ملخص الهندسة الفضائية · السادس العلمي</b><span>${esc(teacher?'الأستاذ '+teacher:'')}</span></header>
 ${SECS.filter(s=>['base','thm'].includes(s.id)).map(s=>`<h2>${esc(s.t)}</h2>`+ALL.filter(x=>x.sec===s.id).map(x=>{const v=defaults(x),w={fig:x.fig(v),cam:x.cam||[-34,20]};return `<section class="pq">${figBox(w,'s',x.want&&!['pl','tq'].includes(x.id)?0:(x.steps||[]).length)}<h3>${esc(x.n)}: ${tx(x.t)}</h3><p>${tx(typeof x.say==='function'?x.say(v):x.say||'')}</p>${x.want?`<p class="sy">${(typeof x.given==='function'?x.given(v):x.given||[]).map(g=>tx(g)).join(' ، ')} <b>إذن</b> ${tx(x.want)}</p>`:''}</section>`}).join('')).join('')}
 <h2>قوانين المجسّمات</h2><table><tr><th>المجسّم</th><th>المساحة الجانبية</th><th>المساحة الكلية</th><th>الحجم</th></tr>${LAWS.map(r=>`<tr><td>${tx(r[0])}${r[4]?'<br><small>'+tx(r[4])+'</small>':''}</td>${[1,2,3].map(i=>`<td>${r[i]?tx(r[i]):'—'}</td>`).join('')}</tr>`).join('')}</table>
 <p class="sf">$r$ نصف القطر ، $h$ الارتفاع ، $ℓ$ المولّد. صيغة النصوص من المختبر: طابقها مع كتابك قبل الحفظ.</p></div>`.replace(/<p class="sf">(.*?)<\/p>/,(m,t)=>'<p class="sf">'+tx(t)+'</p>');closeSheet();p.scrollTop=0;p.focus({preventScroll:true})}

/* ── الوضع اليدوي في المُنشئ: سحب مباشر، إضافة باللمس، وتعرّف تلقائي ── */
const HAND=[['move','حرّك'],['pt','نقطة'],['seg','وصل'],['perp','عمود'],['tilt','مستوٍ مائل'],['pl3','مستوٍ بثلاث نقاط'],['del','احذف']],
 HINT={move:'اسحب النقاط والمقبض ↻ بإصبعك',pt:'المس أي مستوٍ لتضع نقطة عليه',seg:'المس نقطتين أو مكانين لتصل بينهما',perp:'المس نقطة أو مكاناً على مستوٍ: يُقام منه عمود. والنقطة التي خارج المستوي يُنزل منها عمود عليه',tilt:'المس مكانين على مستوٍ واحد، أو نقطتين فيه: يكونان حرف المستوي المائل',pl3:'المس ثلاث نقاط أو أماكن ليمر بها مستوٍ',del:'المس النقطة التي تريد حذفها'};
const sn=(x,q)=>B.snap?+(Math.round(x/q)*q).toFixed(4):+x.toFixed(2),KO={inf:0,thm:1,perp:2,dih:3,inc:4,tri:5},sortNotes=a=>[...a].sort((x,y)=>KO[x.k]-KO[y.k]);
const rayPlane=(r,o,n)=>{const dn=dot(r.d,n);if(Math.abs(dn)<1e-6)return null;const t=dot(sub(o,r.o),n)/dn;return t>0?add(r.o,mul(r.d,t)):null};
const rayLine=(r,a,u)=>{const w0=sub(a,r.o),b=dot(u,r.d),d=dot(u,w0),e=dot(r.d,w0),den=1-b*b;if(Math.abs(den)<.02)return null;const s=(b*e-d)/den;return Math.abs(s)>60?null:s};
/* شعاع الإصبع مع مستوي السحب. إذا كان المستوي يُرى من حافته (منظر أمامي أو جانبي) تتحرك النقطة على محوره الظاهر فقط */
const rayPl=(r,o,n,cur)=>{const dn=dot(r.d,n);let p=null;if(Math.abs(dn)>.14){const t=dot(sub(o,r.o),n)/dn;p=t>0?add(r.o,mul(r.d,t)):null}else if(cur){const ax=cross(n,r.d);if(dot(ax,ax)>1e-6){const u=norm(ax),s=rayLine(r,cur,u);if(s!=null)p=add(cur,mul(u,s))}}return p&&p.every(x=>Math.abs(x)<60)?p:null},clampN=(x,m)=>Math.max(-m,Math.min(m,x));
const opOf=n=>B.ops.find(o=>(o.name===n&&!/^plane/.test(o.t))||(o.t==='tri'&&[o.a,o.b,o.c].includes(n))||(o.t==='rect'&&[o.a,o.b,o.c,o.d].includes(n)));
const canDrag=n=>{if(n[0]==='↻')return true;const o=opOf(n);return !!o&&['pt','ptuv','perp','ons','ptc','ptpl','tri','rect','pyr'].includes(o.t)&&!(o.t==='tri'&&n===o.a)};
const pN=()=>B.ops.length,nk=n=>n.k+'|'+(n.hi||[]).join(),noteOf=()=>B.nsel&&B.notes.find(n=>nk(n)===B.nsel.key)||null,
 noteHi=()=>{const n=noteOf();if(!n)return [];const p=B.nsel.part;return (p>=0&&n.parts&&n.parts[p]?n.parts[p].hi:n.hi)||[]},
 stepHi=()=>{const i=B.upto-1,R=B.res;return [...R.els.filter(e=>e.oi===i).map(e=>e.id),...Object.keys(R.P).filter(n=>(R.pt[n]||{}).oi===i)]};
/* الشكل المعروض في المُنشئ: نتيجة العمليات + ما يضيفه التعرّف + مقابض الميل. في «عرض الخطوات» يُرسم الشكل كاملاً
   وكل عنصر يحمل رقم عمليته (at) فيظهر عند خطوته بحركة، والتعرّف يقرأ الجزء المكشوف فقط */
/* شكل مبني من سؤال: لا تُعرض الزوايا والملاحظات التلقائية قبل الجواب حتى لا تكشفه، وبعده تبقى المبرهنات وحدها. زر «تعرّف» يعرضها كلها */
function quiet(X){const o=askOp();if(!o||AK.all)return X;const sh=o.sol!=null||Object.keys(AK.rv||{}).length;return {P:{},pt:{},els:quiet0(X,o.text),notes:sh?X.notes.filter(n=>n.k==='thm'):[]}}
function quiet0(X,text){let els=X.els.filter(e=>e.k==='ra'&&e.p[0]!=='·'&&e.a[0]!=='·'&&!(e.b&&e.b[0]==='·'));
 /* القوائم: العمودية على مستوٍ أولاً، ثم المذكورة في السؤال، ثم القليل من غيرها حتى لا يزدحم الشكل */
 const gk=new Set();for(const c of ask(text).p.C||[])if(c.t==='perp'&&c.a&&c.b){const v=c.a.find(z=>c.b.includes(z));if(v)gk.add([v,...[...c.a,...c.b].filter(z=>z!==v).sort()].join().replace(/'/g,'′'))}
 const rk=e=>!e.b?0:gk.has([e.p,...[e.a,e.b].sort()].join())?1:2;let n2=0;els=els.map(e=>[rk(e),e]).sort((a,b)=>a[0]-b[0]).filter(q=>q[0]<2||n2++<2).slice(0,9).map(q=>q[1]);return els}
function bFig(noH){const pr=B.upto!=null,R=B.res,X=quiet(B.auto?recognize(pr&&B.pres?B.pres:R):{P:{},pt:{},els:[],notes:[]}),H={},HM={};B.notes=sortNotes(X.notes);
 {const n=noteOf();if(n&&n.x){Object.assign(X.P,n.x.P);Object.assign(X.pt,n.x.pt);X.els=[...X.els,...n.x.els]}}const mz=a=>B.nomeas?a.filter(e=>e.k!=='dim').map(e=>e.k==='ang'?{...e,lab:''}:e):a;
 if(pr){const pt={};for(const n in R.P)pt[n]={...(R.pt[n]||{}),at:(R.pt[n]||{}).oi||0};return {P:{...R.P,...X.P},pt:{...pt,...X.pt},els:mz([...R.els.map(e=>({...e,at:e.oi||0})),...X.els]),occ:B.pres?B.pres.occ:R.occ}}
 if(!noH)for(const pl of Object.values(R.PL))if(pl.half&&pl.q&&R.P[pl.half.a]&&R.P[pl.half.b]){const M=mul(add(R.P[pl.half.a],R.P[pl.half.b]),.5);H['↻'+pl.name]=add(M,mul(pl.half.side,Math.max(...pl.q.map(q=>dot(sub(q,M),pl.half.side)))));HM['↻'+pl.name]={handle:1,lab:'↻'}}
 return {P:{...R.P,...X.P,...H},pt:{...R.pt,...X.pt,...HM},els:mz([...R.els,...X.els]),occ:R.occ}}
/* ملاحظة قابلة للمس: تضيء عناصرها، والمبرهنة تعرض شروطها ثم نتيجتها */
const noteBtn=n=>{const on=noteOf()===n,p=on?B.nsel.part:-1;return `<button class="nt ${n.k}${on?' on':''}" data-note="${esc(nk(n))}" aria-pressed="${on}">${tx(n.s+(n.v&&!B.nomeas?': '+n.v:'')+(n.t||''))}${on&&n.parts?`<span class="pp">${n.parts.map((q,i)=>`<span class="cnd${i===p?' on':''}${q.c?' c':''}">${q.c?'النتيجة: ':'الشرط '+(i+1)+': '}${tx(q.s)}</span>`).join('')}</span>`:''}</button>`},
 ntsHTML=NT=>NT.map(n=>`<li class="${n.k}">${noteBtn(n)}</li>`).join('');
function renderNotes(){const e=$('#say'),bm=st.mode==='build',pr=bm&&B.upto!=null,list=bm&&B.auto?B.notes:[],aq=bm&&st.room&&askOp()&&!pr&&!st.rp?askSay():'',tt=bm&&!aq?toolTip():'',on=bm&&(pr||list.length>0||!!aq||!!tt);$('#stage').classList.toggle('askMode',!!aq);e.classList.toggle('on',on);if(!on){if(bm){e.innerHTML='';if(!B.drag)padSync()}return}
 /* على المسرح الضيق تظهر أهم ملاحظة وحدها فلا يتغطى الشكل، والبقية بضغطة */
 const wide=$('#stage').clientWidth>=1100||st.nx,max=aq?(AK.all?6:0):tt?0:wide?(st.room&&!st.nx?3:pr?3:4):1,sel=noteOf();let show=list.slice(0,max);if(sel&&!show.includes(sel)&&!tt)show=[...show.slice(0,Math.max(0,max-1)),sel];const rest=aq||tt?0:list.length-show.length;
 e.innerHTML=aq+(tt?`<div class="nt tl">${tt}</div>`:'')+(pr?`<div class="nt cur"><small>الخطوة ${B.upto} من ${pN()}</small>${tx(opText(B.ops[B.upto-1]))}</div>`:'')+show.map(noteBtn).join('')+(rest>0?`<button class="nt more" data-nall>${rest===1?'وملاحظة أخرى':'و'+rest+(rest>10?' ملاحظة أخرى':' ملاحظات أخرى')}</button>`:st.nx&&!aq?'<button class="nt more" data-nall>أقل</button>':'');if(!B.drag)padSync()}
function noteTap(key){const n=B.notes.find(x=>nk(x)===key);if(!n)return;const c=B.nsel&&B.nsel.key===key?B.nsel:null;
 B.nsel=!c?{key,part:-1}:n.parts&&c.part<n.parts.length-1?{key,part:c.part+1}:null;draw();const l=$('#ntsL');if(l)l.innerHTML=ntsHTML(B.notes)}
/* ── عرض الإنشاء خطوة خطوة ── */
function present(k,anim=false){if(k==null){B.upto=null;B.pres=null}else{B.upto=Math.max(1,Math.min(pN(),k));B.pres=evalOps(B.ops.slice(0,B.upto));B.tool=null;B.hand='move';B.hsel=[]}
 B.res=evalOps(B.ops);B.pa=anim&&k!=null;renderBuilder();renderStage();draw();B.pa=false;if(k==null)toast('انتهى العرض: الشكل جاهز للتعديل')}
function renderPresent(){const r=B.pres,k=B.upto,N=pN(),NT=B.auto?sortNotes(recognize(r).notes):[];
 $('#panel').innerHTML=`<span class="kind">عرض الإنشاء</span><h1>الخطوة <span class="num">${k}</span> من <span class="num">${N}</span></h1>
 <p class="stmt">${tx(opText(B.ops[k-1]))}${r.err[k-1]?` <span class="er">${esc(r.err[k-1])}</span>`:''}</p>
 <div class="rowb"><button class="tb" data-pgo="-1" ${k<=1?'disabled':''}>السابق</button><button class="tb pri" data-pgo="1" ${k>=N?'disabled':''}>التالي</button><button class="tb" data-pk="1" ${k<=1?'disabled':''}>من البداية</button><button class="tb" data-pgo="0">أنهِ العرض</button><button class="tb" data-b="cont" ${k>=N?'disabled':''} title="احذف ما بعد هذه الخطوة وأكمل الرسم بنفسك. «تراجع» يرجّعها">تابع الرسم من هنا</button></div>
 <p class="hint">كل ضغطة تكشف عملية واحدة من الإنشاء، والحسابات وما يتعرّف عليه البرنامج تخص ما كُشف فقط. تعمل أسهم لوحة المفاتيح وريموت العرض. احفظ الموضع في «حصصي» ليفتح العرض في الصف عند هذه الخطوة.</p>
 ${r.meas.length?`<h2>الحسابات</h2><ul class="meas">${measLi(r)}</ul>`:''}
 ${NT.length?`<h2>ما تعرّف عليه البرنامج</h2><ul class="nts" id="ntsL">${ntsHTML(NT)}</ul>`:''}
 <h2>خطوات الإنشاء</h2><ol class="ops pk">${B.ops.map((o,i)=>`<li class="${i===k-1?'cur':i>=k?'dim':''}"><button data-pk="${i+1}">${tx(opText(o))}</button></li>`).join('')}</ol>`;
 const c=$('#panel .ops .cur');c&&c.scrollIntoView&&c.scrollIntoView({block:'nearest'})}
function dragTo(n,r){const R=B.res,PL=R.PL;let hud='';
 if(n[0]==='↻'){const o=B.ops.find(x=>x.t==='planeAng'&&x.name===n.slice(1)),pl=PL[o.plane],d=norm(sub(R.P[o.b],R.P[o.a])),M=mul(add(R.P[o.a],R.P[o.b]),.5),p=rayPl(r,M,d,add(M,mul(PL[o.name].half.side,3)));if(!p)return;const v=sub(p,M);if(dot(v,v)<1e-6)return;
  const h=PL[o.name].half;
  o.ang=Math.max(5,Math.min(180,sn(Math.atan2(Math.max(dot(v,h.up),1e-4),dot(v,h.b0))/D2R,5)));hud=`قياس الزاوية الزوجية بين (${o.plane}) و (${o.name}): ${o.ang}°`}
 else{const o=opOf(n);if(!o)return;const t=o.t,pl=PL[o.plane||'X'];
  if(t==='pt'){if(B.lift){const s=rayLine(r,[+o.x||0,0,+o.z||0],[0,1,0]);if(s==null)return;o.y=clampN(sn(s,.5),20)}else{const p=rayPl(r,[0,+o.y||0,0],[0,1,0],R.P[n]);if(!p)return;o.x=clampN(sn(p[0],.5),20);o.z=clampN(sn(p[2],.5),20)}hud=`${n}: يمين ${o.x} ، أمام ${o.z} ، ارتفاع ${+o.y||0}`}
  else if(t==='ptuv'){const p=rayPl(r,pl.o,pl.n,R.P[n]);if(!p)return;o.u=clampN(sn(dot(sub(p,pl.o),pl.u),.5),20);o.v=clampN(sn(dot(sub(p,pl.o),pl.vd),.5),20);if(pl.half)o.v=Math.max(0,o.v);hud=`${n} في (${pl.name}) ، ${vLab(pl)}: ${o.v}`}
  else if(t==='pyr'){const O=R.P[o.o]||mul(o.pts.reduce((a,q)=>add(a,R.P[q]),[0,0,0]),1/o.pts.length),up=norm(sub(R.P[n],O)),s=rayLine(r,O,up);if(s==null)return;o.h=Math.max(.5,clampN(sn(s,.5),30));hud=`ارتفاع الهرم = ${o.h}`}
  else if(t==='perp'){const s=rayLine(r,R.P[o.a],pl.n);if(s==null)return;o.h=clampN(sn(s,.5),20);hud=`طول العمود ${o.a+n} = ${Math.abs(o.h)}`}
  else if(t==='ons'){const s=rayLine(r,R.P[o.a],norm(sub(R.P[o.b],R.P[o.a])));if(s==null)return;o.d=clampN(sn(s,.5),30);hud=`${o.a+n} = ${Math.abs(o.d)}`+(o.d<0?` ، في الجهة المعاكسة لـ ${o.b}`:'')}
  else if(t==='ptc'){const co=B.ops.find(x=>x.t==='circ'&&x.o===o.o),cp=PL[(co&&co.plane)||'X'],p=rayPl(r,R.P[o.o],cp.n,R.P[n]);if(!p)return;const v=sub(p,R.P[o.o]);o.ang=sn(Math.atan2(-dot(v,cp.w),dot(v,cp.u))/D2R,5);hud=`موضع ${n} على الدائرة: ${o.ang}°`}
  else if(t==='ptpl'){const p=rayPl(r,pl.o,pl.n,R.P[n]);if(!p)return;const v=sub(p,R.P[o.a]);let s=pl.half?pl.half.side:pl.w;if(!pl.half&&(s[1]<-1e-6||(Math.abs(s[1])<1e-6&&s[2]>0)))s=mul(s,-1);o.d=Math.min(30,Math.max(.5,sn(Math.hypot(...v),.5)));o.ang=sn(Math.atan2(dot(v,s),dot(v,pl.u))/D2R,5);hud=`${o.a+n} = ${o.d} ، الاتجاه ${o.ang}°`}
  else if(t==='tri'){const p=rayPl(r,pl.o,pl.n,R.P[n]);if(!p)return;if(n===o.b)o.ab=Math.min(30,Math.max(1,sn(2*dot(sub(p,pl.o),pl.u),.5)));else{const v=sub(p,R.P[o.a]);o.ac=Math.min(30,Math.max(.5,sn(Math.hypot(...v),.5)));o.ang=Math.max(5,Math.min(175,sn(Math.atan2(-dot(v,pl.w),dot(v,pl.u))/D2R,5)))}hud=`${o.a+o.b} = ${o.ab} ، ${o.a+o.c} = ${o.ac} ، الزاوية ${o.ang}°`}
  else if(t==='rect'){const p=rayPl(r,pl.o,pl.n,R.P[n]);if(!p)return;o.w=Math.min(40,Math.max(1,sn(2*Math.abs(dot(sub(p,pl.o),pl.u)),.5)));o.h=Math.min(40,Math.max(1,sn(2*Math.abs(dot(sub(p,pl.o),pl.w)),.5)));hud=`المستطيل ${o.w} × ${o.h}`}}
 B.res=evalOps(B.ops);B.drag=1;draw();const t=$('#toast');t.textContent=hud;t.classList.add('on');clearTimeout(toast.t)}
function handPick(n){const R=B.res,h=B.hand,up=Object.keys(R.P),pls=Object.keys(R.PL),onPl=k=>pls.filter(p=>Math.abs(dot(sub(R.P[k],R.PL[p].o),R.PL[p].n))<1e-5),
  put=(o,msg)=>{B.ops.push(o);const r=evalOps(B.ops,B.ops.length-1),e=r.err[B.ops.length-1];B.hsel=[];if(e){B.ops.pop();toast(e)}else{bCommit();B.res=r;toast(msg)}if(B.once){B.once=0;B.hand='move';renderStage()}renderBuilder();draw()};
 if(h==='del'){const o=opOf(n),n0=B.ops.length;if(!o)return toast('النقطة '+n+' ناتجة عن عملية أخرى: احذف عمليتها من «خطوات الإنشاء»');B.ops.splice(B.ops.indexOf(o),1);for(;;){const i=evalOps(B.ops).err.findIndex(e=>e&&/غير موجود|لا توجد دائرة/.test(e));if(i<0)break;B.ops.splice(i,1)}const gone=n0-B.ops.length-1;bCommit();B.res=evalOps(B.ops);renderBuilder();draw();return toastAct((o.t==='tri'?'حُذف المثلث '+o.a+o.b+o.c:o.t==='rect'?'حُذف المستطيل '+o.a+o.b+o.c+o.d:'حُذفت '+n)+(gone>0?' مع '+gone+(gone>10||gone<3?' عملية تابعة':' عمليات تابعة'):''),[['تراجع',bUndo]])}
 if(h==='perp'){const ps=onPl(n),mk=pn=>put({t:'perp',name:nextName(up),a:n,plane:pn,h:3},'أُقيم عمود من '+n+' على ('+pn+'): اسحب رأسه لتغيّر طوله');if(ps.length>1)return toastAct(n+' في أكثر من مستوٍ. العمود على:',ps.map(pn=>['('+pn+')',()=>mk(pn)]),9000);if(ps.length)return mk(ps[0]);
  const nr=pls.map(p=>[Math.abs(dot(sub(R.P[n],R.PL[p].o),R.PL[p].n)),p]).sort((a,b)=>a[0]-b[0])[0];return nr?put({t:'footP',name:nextName(up),a:n,plane:nr[1]},'أُنزل عمود من '+n+' على ('+nr[1]+')'):toast('لا يوجد مستوٍ بعد')}
 if(h==='pt'||B.hsel.includes(n))return;B.hsel.push(n);const s=B.hsel;
 if(h==='seg'&&s.length===2)return put({t:'seg',a:s[0],b:s[1]},'وُصلت '+s[0]+s[1]);
 if(h==='tilt'&&s.length===2){const cm=onPl(s[0]).filter(x=>onPl(s[1]).includes(x)),mk=p=>put({t:'planeAng',name:nextName(pls,'XYZWUVST'),a:s[0],b:s[1],plane:p,ang:60},'مستوٍ مائل 60° على ('+p+'): اسحب المقبض ↻ لتغيّر الزاوية');if(cm.length>1){const ab=s[0]+s[1];B.hsel=[];draw();return toastAct(ab+' حرف مشترك. المستوي الجديد يميل على:',cm.map(p=>['('+p+')',()=>mk(p)]),9000)}if(cm.length)return mk(cm[0]);B.hsel=[];toast('النقطتان يجب أن تكونا في مستوٍ واحد ليكون بينهما حرف')}
 if(h==='pl3'&&s.length===3){const A=R.P[s[0]],Bq=R.P[s[1]],Cq=R.P[s[2]],u=sub(Bq,A),v=sub(Cq,A),cr=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];if(Math.hypot(cr[0],cr[1],cr[2])<1e-6){const c3=B.hsel.pop();draw();return toast('النقطة '+c3+' تقع على المستقيم '+s[0]+s[1]+'. اختر نقطة خارجه ليتحدد المستوي')}}
 if(h==='pl3'&&s.length===3)return put({t:'plane3',name:nextName(pls,'XYZWUVST'),a:s[0],b:s[1],c:s[2]},'مستوٍ يمر بالنقاط الثلاث');
 draw()}
/* قائمة النقطة: أدوات تظهر بجوار النقطة الملموسة في وضع «حرّك»، فلا يحتاج المدرّس أن يختار الأداة من الشريط أولاً */
function openCx(n){B.cx={n,x:st.tap?st.tap[0]:0,y:st.tap?st.tap[1]:0};renderCx();draw()}
function closeCx(redraw=true){if(!B.cx)return;B.cx=null;renderCx();if(redraw)draw()}
function renderCx(){const e=$('#cx'),c=st.mode==='build'&&B.upto==null&&B.hand==='move'&&!B.tool&&B.cx&&B.res&&B.res.P[B.cx.n]?B.cx:null;if(!c){B.cx=null;e.hidden=true;return}
 const R=B.res,n=c.n,pls=Object.keys(R.PL),on=pls.filter(p=>Math.abs(dot(sub(R.P[n],R.PL[p].o),R.PL[p].n))<1e-5),o=opOf(n),nP=Object.keys(R.P).length;
 e.innerHTML=`<b>النقطة <span dir="ltr">${esc(n)}</span></b>`+(nP>1?'<button data-cx="seg" title="صِلها بنقطة أخرى">وصل</button>':'')+(pls.length?`<button data-cx="perp" title="${on.length?'أقم منها عموداً على مستويها':'أنزل منها عموداً على أقرب مستوٍ'}">عمود</button>`:'')+(on.length&&nP>1?'<button data-cx="tilt" title="مستوٍ مائل حرفه يبدأ من هنا">مستوٍ مائل</button>':'')+(nP>2?'<button data-cx="pl3" title="مستوٍ يمر بها وبنقطتين أخريين">مستوٍ بثلاث نقاط</button>':'')+(nP>1?'<button data-cx="meas" title="قِس طولاً أو زاوية من هنا">قياس</button>':'')+(o?'<button data-cx="del" class="dg" title="احذف هذه النقطة وما بُني عليها">احذف</button>':'');
 e.hidden=false;const g=$('#stage').getBoundingClientRect(),w=e.offsetWidth,hh=e.offsetHeight;let x=c.x-g.left-w/2,y=c.y-g.top-hh-20;if(y<56)y=c.y-g.top+26;e.style.left=Math.max(8,Math.min(x,g.width-w-8))+'px';e.style.top=Math.max(8,Math.min(y,g.height-hh-8))+'px'}
function cxDo(k){const c=B.cx;if(!c)return;const n=c.n;B.cx=null;renderCx();
 if(k==='meas'){st.measure=true;st.mpts=[n];renderStage();draw();return}
 if(k==='perp'||k==='del'){B.hand=k;B.hsel=[];try{handPick(n)}finally{B.hand='move';B.hsel=[]}renderStage();draw();return}
 B.hand=k;B.once=1;B.hsel=[n];renderStage();draw();toast(k==='seg'?'المس النقطة الثانية لتصلها بـ '+n:k==='tilt'?'المس نقطة ثانية في المستوي نفسه: تكون مع '+n+' حرف المستوي المائل':'المس نقطتين أخريين ليمر المستوي بالثلاث')}
function handTap(r){if(st.mode!=='build'||['move','del'].includes(B.hand)||B.upto!=null)return;const R=B.res;let best=null;
 for(const mg of [0,4]){if(best)break; /* خارج المستطيل المرسوم بقليل يُقبل أيضاً: المستوي ممتد ويتّسع رسمه */
 for(const pl of Object.values(R.PL)){const p=rayPlane(r,pl.o,pl.n);if(!p||!pl.q)continue;const u=dot(sub(p,pl.o),pl.u),w=dot(sub(p,pl.o),pl.vd),us=pl.q.map(q=>dot(sub(q,pl.o),pl.u)),ws=pl.q.map(q=>dot(sub(q,pl.o),pl.vd));
  if(u<Math.min(...us)-mg||u>Math.max(...us)+mg||w<Math.min(...ws)-mg||w>Math.max(...ws)+mg||pl.half&&w<-.4)continue;const t=dot(sub(p,r.o),r.d);if(!best||t<best.t)best={t,pl,u,w}}}
 if(!best)return toast('المس داخل أحد المستويات');const nm=nextName(Object.keys(R.P)),pl=best.pl,v=sn(best.w,.5);B.ops.push({t:'ptuv',name:nm,plane:pl.name,u:sn(best.u,.5),v:pl.half?Math.max(0,v):v,k:1});bCommit();B.res=evalOps(B.ops);
 /* أداة تحتاج نقاطاً: المكان الملموس يصير نقطة وتكمل الأداة عملها */
 if(B.hand!=='pt'){handPick(nm);renderStage();renderBuilder();return}renderBuilder();renderStage();draw();toast('النقطة '+nm+' على ('+pl.name+'): بدّل إلى «حرّك» لتسحبها')}

/* ── القلم فوق الشكل، نافذة المسقط، العمل بلا إنترنت ── */
const INK={on:false,col:'#ffb547',st:[],cur:null};
function inkSize(){const c=$('#ink'),d=Math.min(devicePixelRatio||1,2);c.width=c.clientWidth*d;c.height=c.clientHeight*d;inkDraw()}
/* خط القلم معلّق بالشكل: يدور ويكبر معه، فلا يبقى في مكانه القديم كأنه مستقيم جديد */
function inkDraw(){const c=$('#ink');if(!c||!c.clientWidth)return;const g=c.getContext('2d'),d=c.width/c.clientWidth;g.clearRect(0,0,c.width,c.height);g.lineCap=g.lineJoin='round';for(const s of INK.st){g.strokeStyle=s.c;g.lineWidth=(st.room?7:4.5)*d;g.beginPath();const p=s.f&&kit?s.f.map(kit.toScr):s.p;p.forEach((q,i)=>i?g.lineTo(q[0]*d,q[1]*d):g.moveTo(q[0]*d,q[1]*d));if(p.length===1)g.lineTo(p[0][0]*d+.1,p[0][1]*d);g.stroke()}}
function inkClear(){INK.st=[];INK.cur=null;inkDraw()}
function setPen(v){INK.on=v;$('#ink').classList.toggle('on',v);$('#inkbar').hidden=!v;if(v){st.spin=false;kit&&kit.spin(false);inkSize()}renderStage()}
/* إصبع أو قلم واحد يكتب، وإصبعان يقرّبان الشكل حتى والقلم مفتوح */
{const c=$('#ink'),at=e=>{const r=c.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]},pts=new Map(),gap=()=>{const [a,b]=[...pts.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])||1};let pin=0;
 c.addEventListener('pointerdown',e=>{if(!INK.on)return;pts.set(e.pointerId,at(e));try{c.setPointerCapture(e.pointerId)}catch{}if(pts.size===2){if(INK.cur){INK.st.pop();INK.cur=null;inkDraw()}pin=gap();return}if(pts.size>2||INK.cur)return;const p=at(e),f=kit&&kit.toFig(p[0],p[1]);INK.cur={c:INK.col,p:[p],...(f?{f:[f]}:{}),id:e.pointerId};INK.st.push(INK.cur);inkDraw()});
 c.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,at(e));if(pts.size===2){const g=gap();if(kit&&pin)kit.zoomBy(g/pin);pin=g;return}if(!INK.cur||e.pointerId!==INK.cur.id)return;const p=at(e);INK.cur.p.push(p);if(INK.cur.f){const f=kit.toFig(p[0],p[1]);f&&INK.cur.f.push(f)}inkDraw()});
 const end=e=>{pts.delete(e.pointerId);if(pts.size<2)pin=0;if(INK.cur&&e.pointerId===INK.cur.id)INK.cur=null};c.addEventListener('pointerup',end);c.addEventListener('pointercancel',end);
 c.addEventListener('wheel',e=>{if(!INK.on||!kit)return;e.preventDefault();kit.zoomBy(e.deltaY<0?1.08:1/1.08)},{passive:false})}
function insetSync(){const e=$('#inset');e.hidden=!(st.inset&&kit);if(!kit)return;if(!st.inset)return kit.setInset(null);const r=e.getBoundingClientRect(),s=$('#gl').getBoundingClientRect();kit.setInset({x:r.left-s.left,y:s.bottom-r.bottom,w:r.width,h:r.height})}
{const ro=new ResizeObserver(()=>{insetSync();if(INK.on)inkSize()});ro.observe($('#stage'));ro.observe($('#gl'))}
const SWOK='serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost')&&!/claude/.test(location.hostname);
const swReg=SWOK?navigator.serviceWorker.register('sw.js').catch(()=>null):null;
async function offline(){const reg=await Promise.race([Promise.resolve(swReg).then(r=>r&&navigator.serviceWorker.ready),new Promise(r=>setTimeout(()=>r(null),12000))]);if(!reg||!reg.active)throw Error('offline');const css=await fetch('../fonts/fonts.css').then(r=>r.text()),urls=[...new Set([...css.matchAll(/url\(([^)]+)\)/g)].map(m=>new URL(m[1].replace(/['"]/g,''),new URL('../fonts/',location.href)).href))];
 Object.keys(SKINS).forEach(k=>urls.push(new URL('img/sk-'+k+'.webp',location.href).href));if(!/^https?:/.test(QRSRC))urls.push(new URL(QRSRC,location.href).href);
 return new Promise((res,rej)=>{const h=e=>{if(e.data&&e.data.t==='done'){navigator.serviceWorker.removeEventListener('message',h);res(e.data)}};navigator.serviceWorker.addEventListener('message',h);reg.active.postMessage({t:'all',urls});setTimeout(()=>{navigator.serviceWorker.removeEventListener('message',h);rej(0)},90000)})}


const both=(ev,f)=>{for(const q of['#panel','#say'])$(q).addEventListener(ev,f)};
/* ── اكتب السؤال ── */
/* op: الأجوبة المفتوحة (تبقى معاً للمقارنة). آخر ما فُتح هو المرسوم على الشكل. rv: نتائج التحقق المفتوحة */
const AK={txt:bare(LS.get('ask','')),op:{},rv:{},open:0},askOp=()=>B.ops[0]&&B.ops[0].t==='ask'?B.ops[0]:null,cmU=()=>{const o=askOp();return o&&/cm|سم/i.test(o.text)?'cm':''};
const askU=u=>u==='°'?'°':cmU()?'cm'+(u||''):u?'وحدة'+u:'',askVal=(x,u)=>val(x,askU(u),2);
/* داخل خانة الكتابة لا ينفع تنسيق: علامتا اتجاه خفيتان حول الجذر تُبقيان 5√3 كما كُتبت */
const marked=t=>bare(t).replace(/√/g,'\u200e√\u200e');
function taMark(a){const v=a.value,w=marked(v);if(v===w)return;const n=bare(v.slice(0,a.selectionStart)).length;a.value=w;let i=0,k=0;while(i<w.length&&k<n){if(w[i]!=='\u200e')k++;i++}a.selectionStart=a.selectionEnd=i}
const taGrow=()=>{const a=$('#askT');if(a){a.style.height='auto';a.style.height=Math.min(420,a.scrollHeight+4)+'px'}};
/* نص السؤال للعرض: كل رمز أو عدد معزول الاتجاه */
const qTx=t=>esc(bare(t)).replace(/'/g,'′').replace(/[A-Za-z0-9√π(∠][A-Za-z0-9√π()∠′.°²³+\-–=⊥∥∈⊂∩\/ ]*[A-Za-z0-9π)′°²³]|[A-Z0-9]/g,m=>'<bdi dir="ltr"'+(m.length<26?' class="nw"':'')+'>'+m+'</bdi>');
const aSt=A=>{const rq=A.p.req,fnd=A.st==='ok'?rq.map((q,i)=>[q,A.res[i]]).filter(x=>!x[0].v):[];return {rq,fnd,und:fnd.filter(x=>!x[1].det&&!x[1].two),two:fnd.filter(x=>x[1].two)}};
function verdict(A,o){const V=(c,b,p)=>`<div class="verd ${c}" role="status"><b>${b}</b>${p||''}</div>`,{rq,fnd,und,two}=aSt(A);let h='';
 const nd=A.need&&A.need.length?` جرّب أن تضيف ${A.need.map(x=>tx(x)).join(' أو ')}.`:'';
 if(A.p.unread.length)h+=V('mb','كلمات لم يفهمها البرنامج',`<p>${A.p.unread.map(w=>`<bdi${/[A-Za-z0-9√]/.test(w)?' dir="ltr"':''}>${esc(w)}</bdi>`).join('، ')}. إن كان فيها معطى فاكتبه برمز، مثل <bdi dir="ltr">AB ⊥ (X)</bdi> أو <bdi dir="ltr">AB = 6 cm</bdi>، ثم ابنِ الشكل من جديد.</p>`);
 if(A.p.notes.length)h+=V('mb','يحتاج توضيحاً',A.p.notes.map(n=>'<p>'+tx(n)+'</p>').join(''));
 if(A.st==='need')h+=V('mb','المعطيات ناقصة',`<p>لا يكتمل الشكل بهذه الأعداد وحدها.${A.need.length?' أضف '+A.need.map(x=>tx(x)).join(' أو ')+'.':''}</p>`);
 else if(A.st==='bad')h+=A.p.unread.length?V('no','لا يُحكم على السؤال بعد','<p>ما فُهم منه لا يعطي شكلاً، لكن فيه كلمات لم تُقرأ وقد تغيّر المعنى. أعد كتابتها أولاً.</p>'):V('no','المعطيات متناقضة',`<p>لا يوجد شكل يحققها كلها معاً.${A.bad.length?' يصير الشكل ممكناً إذا غيّرت واحداً من المعطيات المؤطّرة تحت.':''}</p>`);
 else if(A.st!=='ok')h+=V('no','لم يُبنَ شكل',`<p>اكتب أسماء النقاط بحروف إنكليزية كبيرة، والمستوي بين قوسين مثل <bdi dir="ltr">(X)</bdi> أو <bdi dir="ltr">(ABC)</bdi>. وللمجسّمات اكتب نوعها وأبعادها كما في الكتاب.</p>`);
 else if(und.length)h+=V('mb','المعطيات ناقصة',`<p>${und.map(([q,r])=>tx(q.lab)+' يتغيّر من شكل إلى آخر مع بقاء المعطيات نفسها'+(r.all.length>1?' (ظهر مثلاً '+[r.all[0],r.all[r.all.length-1]].map(x=>'<bdi dir="ltr">'+esc(nf(x,2)+(q.u==='°'?'°':''))+'</bdi>').join(' و ')+')':'')).join('، ')}.${nd}</p>`);
 else if(two.length)h+=V('mb','للمطلوب جوابان',`<p>المعطيات تسمح بوضعيتين مختلفتين. المعروضة هي التي تكون فيها النقاط في جهة واحدة من المستوي إن أمكن.</p>`);
 else if(fnd.length)h+=V('ok','المعطيات كافية','<p>للمطلوب جواب واحد'+(A.p.unread.length?' حسب المعطيات المقروءة':'')+'، والشكل مرسوم بالمقاسات نفسها.</p>');
 else if(!rq.length)h+=V('mb','لم يُذكر مطلوب','<p>الشكل جاهز. أضف في آخر السؤال «جد …» أو «برهن أن …» ليحسبه البرنامج.</p>');return h}
/* المطلوب وأجوبته. big: عمود عرض الصف */
function reqHTML(A,o){const rq=A.p.req;return `<div class="rqs">${rq.map((q,i)=>{const r=A.res[i],S=A.sol[i],on=!!AK.op[i]||o.sol===i;
   if(q.v)return `<div class="rq"><div><span>${tx(q.lab)}</span>${AK.rv[i]?`<b class="fb ${r.ok?'ok':'no'}">${r.ok?'متحقق':A.p.unread.length?'غير محسوم':r.some?'لا يتحقق دائماً':'غير متحقق'}</b>`:`<button class="tb" data-av="${i}">تحقّق</button>`}</div>${AK.rv[i]?`<p class="hint">${r.ok?`صحيح في ${r.n} وضعيات مختلفة تحقق المعطيات نفسها. هذا تحقق بالحساب وليس برهاناً: البرهان بخطواته يُكتب من المبرهنات الظاهرة على الشكل.`:A.p.unread.length?'في السؤال كلمات لم يفهمها البرنامج، وقد يكون فيها المعطى الذي يجعل المطلوب صحيحاً. راجعها أولاً.':'وُجدت وضعية تحقق المعطيات ولا يصح فيها المطلوب. قد يكون السؤال حذف شرطاً يُفهم من الشكل، مثل أن المستويين مختلفان.'}</p>`:''}</div>`;
   return `<div class="rq${on?' on':''}"><div><span>${tx(q.lab)}</span>${!S?'<span class="hint">غير محدد</span>':on?`<span class="an">${askVal(r.v,q.u)}</span>`:`<button class="tb${st.tk?'':' pri'}" data-asol="${i}">أظهر الجواب</button>`}</div>${st.tk&&S&&!on?rqTry(i):''}${on&&S?`${r.two?`<p class="hint">الجواب الآخر: ${askVal(r.all.find(z=>Math.abs(z-r.v)>1e-3),q.u)}</p>`:''}<ol class="steps">${S.steps.map(t=>'<li><div class="sx">'+tx(t)+'</div></li>').join('')}</ol><div class="rowb">${o.sol!==i&&(S.segs.length||S.angs.length||S.faces.length)?`<button class="chip" data-ashow="${i}">أرِ خطوطه على الشكل</button>`:''}<button class="chip" data-ahide="${i}">أخفِ الجواب</button></div>`:''}</div>`}).join('')}</div>`}
/* واجب مكتوب: يرى الطالب نص السؤال والمطلوب، ويكتب جوابه ويتحقق منه قبل أن يكشفه */
function taskHTML(o,A){return `<section class="askb"><div class="qt">${qTx(o.text)}</div>${A.st==='ok'?'':verdict(A,o)}${A.st==='ok'&&A.p.req.length?'<h2>المطلوب</h2>'+reqHTML(A,o):''}<div class="gor"><button class="chip" data-tk0>عدّل نص السؤال أو أعداده</button></div></section>`}
const rqTry=i=>`<div class="ans rqa"><input data-rqa="${i}" inputmode="text" autocomplete="off" dir="ltr" placeholder="جوابك" aria-label="اكتب جوابك"><button class="tb pri" data-rqc="${i}">تحقّق</button><b class="fb" data-rqf="${i}" aria-live="polite"></b></div>`;
function rqCheck(i){const A=ask(askOp().text),e=$(`#panel [data-rqa="${i}"]`)||$(`[data-rqa="${i}"]`),f=(e.closest('.rqa')).querySelector('.fb'),a=A.res[i].v,x=parseAns(e.value),un=ansUnit(e.value),u=A.p.req[i].u,al=[a,...(A.res[i].two?A.res[i].all:[])];if(!e.value.trim()){f.className='fb';f.textContent='';return}
 const nu=u==='°'?'°':'cm'+(u||''),ok=isFinite(x)&&al.some(z=>Math.abs(x-z)<=Math.max(.05,Math.abs(z)*.002)),wu=un&&un!==nu;f.className='fb '+(ok&&!wu?'ok':'no');f.textContent=!isFinite(x)?'اكتب عدداً':wu?'راجع الوحدة':ok?'صحيح':Math.abs(x*Math.PI-a)<=.1?'هل نسيت π؟':'ليس بعد'}
function askHTML(){const o=askOp(),A=o&&ask(o.text),t=AK.txt||(o&&bare(o.text))||'';if(st.tk&&o)return taskHTML(o,A);let h=`<section class="askb"><label for="askT"><b>اكتب السؤال</b> كما في الكتاب أو الملزمة، والبرنامج يبني شكله بمقاساته ويحسب المطلوب.</label>
 <textarea id="askT" rows="3" spellcheck="false" placeholder="مثال: هرم رباعي منتظم طول ضلع قاعدته 12 cm وارتفاعه الجانبي 10 cm . جد ارتفاعه وحجمه">${esc(marked(t))}</textarea>
 <div class="sym" aria-label="رموز">${['⊥','∥','∈','⊂','∩','∠','°','√','′'].map(c=>`<button data-sym="${c}" aria-label="أدخل ${c}">${c}</button>`).join('')}</div>
 <div class="gor"><button class="tb pri go" data-ask="go">ابنِ الشكل</button>${o?`<button class="tb" data-b="undo" ${B.hist.length?'':'disabled'}>تراجع</button>`:''}</div>`;
 if(A){h+=verdict(A,o);if(A.st==='ok'&&A.p.req.length)h+='<h2>المطلوب</h2>'+reqHTML(A,o);
  if(A.assume.length)h+=`<p class="hint">فُرض أن ${A.assume.map(a=>tx('$'+a.p.replace(/'/g,'′')+'$')).join(' و ')} أثر العمود في المستوي لأن السؤال لم يذكره.</p>`;
  if(A.p.giv.length)h+=`<h2>المعطيات كما فهمها</h2><p class="hint" style="margin:0">غيّر أي عدد فيتغيّر الشكل والجواب معه.</p><ul class="gvs">${A.p.giv.map(g=>`<li class="${A.bad.includes(g.i)&&!A.p.unread.length?'cf':''}"><span>${tx(g.lab)}</span>${g.t!=null?`<span class="nrow"><button data-an="${g.k},-1" aria-label="أنقص">−</button><input inputmode="decimal" dir="ltr" data-ann="${g.k}" value="${esc(g.t)}" aria-label="${esc(g.lab.replace(/\$/g,''))}"><button data-an="${g.k},1" aria-label="زد">+</button></span>`:''}</li>`).join('')}</ul>`}
 h+=`<div class="tplr" role="group" aria-label="مجسّمات جاهزة"><span>مجسّم جاهز بأعدادك</span>${SOLIDS.map((x,i)=>`<button class="chip" data-sld="${i}">${esc(x.n)}</button>`).join('')}</div>
 <div class="tplr" role="group" aria-label="مسائل للتجربة"><span>أمثلة على الصيغة</span>${SAMPLES.map((x,i)=>`<button class="chip" data-smp="${i}">${esc(x.n)}</button>`).join('')}</div>`;
 return h+'</section>'}
/* عمود السؤال في عرض الصف: نص السؤال، ثم كل مطلوب بجوابه وخطواته */
function askSay(){const o=askOp(),A=ask(o.text);return `<header class="ch"><div class="qt">${qTx(o.text)}</div></header>${A.st==='ok'&&A.p.req.length?reqHTML(A,o):verdict(A,o)}`}
function askShow(i,how){const o=askOp(),sc=$('#panel').scrollTop,s2=$('#say').scrollTop;if(how==='hide'){delete AK.op[i];const r=Object.keys(AK.op).map(Number);askSet(o.text,o.sol===i?(r.length?r[r.length-1]:null):o.sol)}else{AK.op[i]=1;askSet(o.text,i)}renderBuilder();renderStage();$('#panel').scrollTop=sc;$('#say').scrollTop=s2;draw()}
function askSet(t,sol){const o={t:'ask',text:bare(t)};if(sol!=null&&sol>=0)o.sol=sol;const keep=askOp()?B.ops.slice(1):[];B.ops=[o,...(askOp()&&askOp().text===o.text?keep:[])];B.tool=null;B.hsel=[];B.upto=null;bCommit();B.res=evalOps(B.ops)}
function askGo(t,fresh=true){t=bare(t).trim();if(!t)return toast('اكتب السؤال أولاً');AK.txt=t;AK.rv={};AK.op={};LS.set('ask',t);askSet(t);if(kit&&fresh)kit.resetView();st.view=null;st.free=false;renderBuilder();renderStage();draw();renderStage();const v=$('.verd');if(v&&fresh)v.scrollIntoView({block:'nearest'})}
/* مثال أو قالب: لا يمسح سؤال المدرّس بلا رجعة */
function askTry(t){const old=bare($('#askT')?$('#askT').value:AK.txt).trim(),ops=JSON.stringify(B.ops);askGo(t);if(old&&old!==bare(t).trim()&&!SAMPLES.some(x=>bare(x.t)===old)&&!SOLIDS.some(x=>bare(x.t)===old))toastAct('عُرض المثال مكان سؤالك',[['رجّع سؤالي',()=>{bGo(ops);AK.txt=old;LS.set('ask',old);if(kit)kit.resetView();renderBuilder();renderStage();draw()}]],9000)}
function openAsk(){AK.open=1;if(st.mode!=='build')openBuild();else renderBuilder();const e=$('#askT');$('#panel').scrollTop=0;if(e&&!askOp()&&matchMedia('(pointer:fine)').matches)e.focus({preventScroll:true})}
/* تعديل عدد من المعطيات. يُرفض السالب وما هو خارج المعقول برسالة، ولا يُحكم عليه بالتناقض */
const NUMOK=/^(\d+(\.\d+)?)?(√\d+(\.\d+)?)?(\/\d+)?$/;
function askNum(k,v,keep){const o=askOp();if(!o)return;const t0=bare(v).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g,'.').replace(/\s/g,'');if(!t0||!NUMOK.test(t0))return;const x=parseAns(t0);if(!(x>0&&x<=1000))return;const s=o.sol,t=setNum(o.text,k,t0);AK.txt=t;LS.set('ask',t);const op={t:'ask',text:t};if(s!=null)op.sol=s;B.ops=[op,...B.ops.slice(1)];B.res=evalOps(B.ops);LS.set('b',B.ops);draw();clearTimeout(AK.tm);AK.tm=setTimeout(()=>{bCommit();const a=document.activeElement,f=a&&a.dataset&&a.dataset.ann,sc=$('#panel').scrollTop;renderBuilder();$('#panel').scrollTop=sc;if(f!=null){const n=document.querySelector(`[data-ann="${f}"]`);if(n){n.focus({preventScroll:true});n.setSelectionRange(n.value.length,n.value.length)}}},keep?0:350)}
$('#panel').addEventListener('input',e=>{if(e.target.id==='askT'){if(!e.isComposing)taMark(e.target);taGrow();AK.txt=bare(e.target.value);LS.set('ask',AK.txt)}else if(e.target.dataset.ann!=null)askNum(+e.target.dataset.ann,e.target.value)});
$('#panel').addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.ann;if(k==null)return;const t=bare(e.target.value).replace(/\s/g,''),x=parseAns(t);if(NUMOK.test(t)&&x>0&&x<=1000)return;const g=ask(askOp().text).p.giv.find(z=>String(z.k)===k);e.target.value=g?g.t:'';toast(/^[−-]/.test(t)?'الطول أو الزاوية لا يكون سالباً: رجعت القيمة السابقة':x>1000?'المدى المسموح حتى 1000: رجعت القيمة السابقة':x===0?'الصفر لا يعطي شكلاً: رجعت القيمة السابقة':'اكتب عدداً مثل 6 أو 2.5 أو 5√3')});
$('#panel').addEventListener('keydown',e=>{if(e.target.id==='askT'&&e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();askGo(e.target.value)}});
both('keydown',e=>{if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.rqa!=null){e.preventDefault();rqCheck(+e.target.dataset.rqa)}});
both('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
 if(d.rqc!=null)return rqCheck(+d.rqc);if('tk0' in d){st.tk=0;renderBuilder();renderStage();return}
 if(d.ask==='go')askGo($('#askT').value);
 else if(d.smp!=null)askTry(SAMPLES[+d.smp].t);
 else if(d.sld!=null)askTry(SOLIDS[+d.sld].t);
 else if(d.sym){const a=$('#askT'),i=a.selectionStart,j=a.selectionEnd,c=d.sym==='√'?'\u200e√\u200e':d.sym;a.value=a.value.slice(0,i)+c+a.value.slice(j);a.focus();a.selectionStart=a.selectionEnd=i+c.length;AK.txt=bare(a.value);LS.set('ask',AK.txt)}
 else if(d.an){const [k,s]=d.an.split(',').map(Number),n=document.querySelector(`[data-ann="${k}"]`),x=parseFloat(n.value);if(!/^\d+(\.\d+)?$/.test(n.value.trim()))return toast('اكتب القيمة الجديدة في الخانة');const v=Math.min(1000,Math.max(1,+(x+s).toFixed(4)));n.value=v;askNum(k,v,1)}
 else if(d.av){AK.rv={...AK.rv,[d.av]:1};const sc=$('#panel').scrollTop;renderBuilder();renderNotes();$('#panel').scrollTop=sc;draw()}
 else if(d.asol!=null)askShow(+d.asol);else if(d.ashow!=null)askShow(+d.ashow);else if(d.ahide!=null)askShow(+d.ahide,'hide')});

/* ── الأحداث ── */
both('change',e=>{const k=e.target.dataset&&e.target.dataset.pn;if(k){const x=parseAns(e.target.value);if(isFinite(x)){const p=st.it.par[k];setPar(k,x,true);e.target.value=nf(st.v[k],2);if(Math.abs(st.v[k]-x)>.006)toast('لا يبقى الشكل صحيحاً بهذه القيمة. المدى المتاح من '+nf(p.lo??p.min)+' إلى '+nf(p.hi??p.max))}else{e.target.value=nf(st.v[k],2);toast('اكتب عدداً')}}});
both('keydown',e=>{if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.pn!=null)e.target.blur();if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.ai!=null){e.preventDefault();$('#aGo')&&$('#aGo').click()}});
both('focusin',e=>{if(e.target.dataset&&e.target.dataset.pn!=null)e.target.select()});
/* ما كتبه الطالب في خانات الجواب يبقى بعد تحديث الصفحة في الجلسة نفسها */
const givHit=(x,u)=>Object.entries(st.it.par||{}).some(([k,p])=>!p.wi&&p.at==null&&(p.u||'')===(u||'')&&Math.abs(st.v[k]-x)<1e-6);
const ansKeep=()=>{try{sessionStorage.setItem(NS+'ans',JSON.stringify({id:st.it.id,a:[...document.querySelectorAll('#panel [data-ai]')].map(x=>x.value)}))}catch{}},ansBack=()=>{try{const o=JSON.parse(sessionStorage.getItem(NS+'ans')||'null');if(o&&o.id===st.it.id)document.querySelectorAll('#panel [data-ai]').forEach((x,i)=>{if(o.a[i])x.value=o.a[i]})}catch{}};
both('input',e=>{const t=e.target;if(t.dataset.ai!=null){ansKeep();const f=document.querySelector(`[data-af="${t.dataset.ai}"]`),q=$('#aFb');if(f){f.className='fb';f.textContent=''}if(q){q.className='fb';q.textContent=''}return}if(t.dataset.p)setPar(t.dataset.p,+t.value);else if(t.dataset.f){B.form[t.dataset.f]=t.type==='text'?t.value.trim():t.value}
 else if(t.dataset.op){const [i,k]=t.dataset.op.split(',');const x=parseFloat(t.value),er=isFinite(x)?numErr(B.ops[i],k,x,B.res&&B.res.PL):t.value.trim()?'اكتب عدداً':'',eb=document.querySelector(`[data-er="${i}"]`);t.setAttribute('aria-invalid',!!er);if(eb){eb.hidden=!er;eb.textContent=er}if(isFinite(x)&&!er){B.ops[i][k]=x;LS.set('b',B.ops);B.res=evalOps(B.ops);draw();clearTimeout(B.tm);B.tm=setTimeout(()=>{bCommit();if(st.mode!=='build')return;const a=document.activeElement,key=a&&a.dataset.op;renderBuilder();if(key){const n=document.querySelector(`[data-op="${key}"]`);if(n){B.rf=1;n.focus();B.rf=0}}},350)}}});
/* قيمة الخانة قبل أن يبدأ الكتابة: هي التي ترجع عند الخطأ، لا أول رقمين كُتبا */
$('#panel').addEventListener('focusin',e=>{const op=e.target.dataset&&e.target.dataset.op;if(op&&!B.rf)B.fv=[op,B.ops[+op.split(',')[0]][op.split(',')[1]]]});
$('#panel').addEventListener('change',e=>{const op=e.target.dataset&&e.target.dataset.op;if(op){const [i,k]=op.split(','),x=parseFloat(e.target.value),er=isFinite(x)?numErr(B.ops[i],k,x,B.res&&B.res.PL):'اكتب عدداً';if(er){if(B.fv&&B.fv[0]===op&&B.ops[i][k]!==B.fv[1]){B.ops[i][k]=B.fv[1];LS.set('b',B.ops);B.res=evalOps(B.ops);bCommit();draw()}e.target.value=B.ops[i][k];e.target.removeAttribute('aria-invalid');const eb=document.querySelector(`[data-er="${i}"]`);if(eb&&!(B.res.err||[])[i])eb.hidden=true;toast(er+': رجعت القيمة السابقة')}return}
 if(e.target.id==='tpl'&&e.target.value){const t=TEMPLATES.find(x=>x.id===e.target.value);B.ops=JSON.parse(JSON.stringify(t.ops));B.tool=null;bCommit();B.res=evalOps(B.ops);if(kit)kit.resetView();renderBuilder();draw();toast(t.s+' · «تراجع» يعيد شكلك السابق')}
 if(e.target.id==='lImp'&&e.target.files[0])e.target.files[0].text().then(x=>{const r=lsnMerge(JSON.parse(x));openLsn();toast(r.n?'أضيفت '+r.n+' حصة':'لا جديد في الملف')}).catch(()=>toast('الملف غير صالح'))});
$('#sheet').addEventListener('change',e=>{if(e.target.id==='lImp'&&e.target.files[0])e.target.files[0].text().then(x=>{const r=lsnMerge(JSON.parse(x));openLsn();toast(r.n?'أضيفت '+r.n+' حصة':'لا جديد في الملف')}).catch(()=>toast('الملف غير صالح'))});
$('#panel').addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('calc')){if(st.calc!==e.target.open){st.calc=e.target.open;renderSteps()}return}if(e.target.classList&&e.target.classList.contains('mnl'))B.mnl=e.target.open;else if(e.target.classList&&e.target.classList.contains('shr'))B.shr=e.target.open},true);
both('click',e=>{const t=e.target.closest('button,li[data-step]');if(!t||e.currentTarget.id==='say'&&!e.currentTarget.dataset.k)return;const d=t.dataset;
 if('bk' in d){const it=st.it,p=LS.get('pos',{})[it.id];openItem(it.id);if(p)resumeAt(p);return}if('toask' in d){$('#bAsk').click();return}
 if(d.tpl){const q=TEMPLATES.find(x=>x.id===d.tpl);if(!q)return;B.ops=JSON.parse(JSON.stringify(q.ops));B.tool=null;B.hand='move';B.hsel=[];bCommit();B.res=evalOps(B.ops);if(kit)kit.resetView();renderBuilder();renderStage();draw();toast(q.n+' · «تراجع» يرجّع شكلك السابق');return}
 if(d.pd||d.pi){const k=d.pd||d.pi,p=st.it.par[k];setPar(k,st.v[k]+(d.pi?1:-1)*p.step*(p.pos?5:1))}
 else if(d.k){const box=t.closest('.qz'),n=+box.dataset.q;if(st.qa[n])return;const ok=d.k===st.it.steps[n-1].why;if(ok){box.querySelectorAll('button').forEach(b=>{b.disabled=true});st.qa[n]=true;st.qr[n]=st.qm[n]?0:1;if(!st.qm[n])st.score++;t.classList.add('yes');toast('صحيح');const it0=st.it;setTimeout(()=>{if(st.mode==='item'&&st.it===it0&&st.quiz)renderSteps()},500)}else{st.qm[n]=1;st.qw[n]=d.k;(st.qx[n]=st.qx[n]||[]).push(d.k);renderSteps()}}
 else if(t.id==='practiceB'){const v=niceValues(st.it,++st.seed,st.v);stopPlay();st.v=v;st.step=0;st.mpts=[];st.measure=false;st.resume=null;st.prac={};st.calc=true;inkClear();savePos();draw();renderPanel();renderStage();$('#panel').scrollTop=0;const i=document.querySelector('[data-ai]');if(i&&matchMedia('(pointer:fine)').matches)i.focus();toast('أعداد جديدة: احسب ثم اضغط «تحقّق»')}
 else if(t.id==='prShow'){if(st.prac)st.prac.show=1;st.calc=false;const c=$('.calc');renderSteps();if(c&&!st.prac)c.open=false;toast('اضغط «'+GO(st.it)+'» أو المس أي خطوة')}
 else if(t.id==='pReset'){const d0=defaults(st.it);if(st.it.go)for(const q in st.it.go)if(st.step>=+q)Object.assign(d0,st.it.go[q]);st.v=d0;savePos();clearAns();draw();renderSay0();renderSteps();renderPar();renderMeas();renderMtool()}
 else if(t.id==='rsGo'){st.resume&&resumeAt(st.resume)}
 else if(t.id==='veil'){st.veil=!st.veil;LS.set('veil',st.veil?1:0);t.setAttribute('aria-pressed',st.veil);renderSteps();toast(st.veil?'الخطوات القادمة مخفية: تظهر واحدة واحدة مع «التالي»':'تظهر كل الخطوات')}
 else if(t.id==='ordB'){stopPlay();st.resume=null;if(st.ord)st.ord=null;else{hypo();const n=st.it.steps.length;let pm;do{pm=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.random()*(i+1)|0;[pm[i],pm[j]]=[pm[j],pm[i]]}}while(pm[0]===0);st.quiz=false;st.ord={perm:pm,done:0,miss:0,bad:[],w:null}}st.step=0;draw();renderStage();renderPanel();if(st.ord)toast('اختر خطوات البرهان بترتيبها الصحيح')}
 else if(d.ord!=null){const o=st.ord,i=+d.ord;if(i===o.done){o.done++;o.bad=[];o.w=null;o.go=1;setStep(o.done);o.go=0;renderSteps();renderStage()}else{o.miss++;o.bad.push(i);o.w=i;renderSteps()}}
 else if(t.id==='shareB'){st.list=null;openShare()}
 else if(t.id==='shotGo'||d.b==='shot')openShot()
 else if(d.note)noteTap(d.note)
 else if(d.pgo!=null){const g=+d.pgo;g?present(B.upto+g,g>0):present(null)}
 else if(d.pk)present(+d.pk,+d.pk===B.upto+1)
 else if(d.b==='present')present(1)
 else if(t.id==='qz'){stopPlay();st.ord=null;st.resume=null;st.prac=null;st.quiz=!st.quiz;st.mpts=[];st.measure=false;st.qa={};st.qr={};st.qm={};st.qc={};st.qx={};st.qw={};st.score=0;if(st.quiz){hypo();st.step=0;draw();setStep(1);toast('اختر سبب كل خطوة قبل أن تنتقل')}else draw();renderPanel();renderStage();showCur()}
 else if(d.cond){st.qc[+d.cond]=1;renderSteps();blinkHi()}
 else if(d.rv){setStep(+d.rv,false);showCur();blinkHi()}
 else if(d.step)setStep(+d.step,true)
 else if(t.id==='aGo'){const ps=aParts(st.it);let okN=0,bad=0,inv=0,wu=0,hint='';ps.forEach((p,i)=>{const inp=document.querySelector(`[data-ai="${i}"]`),f=document.querySelector(`[data-af="${i}"]`),x=parseAns(inp.value),a=p.val(st.fig.P,st.v),un=ansUnit(inp.value),tl=typeof p.tol==='function'?p.tol(a):p.tol||.05;if(!inp.value.trim()){f.className='fb';f.textContent='';return}
   if(!isFinite(x)){f.className='fb no';f.textContent='؟';inv++}else if(un&&['°','cm','cm²','cm³'].includes(p.u)&&un!==p.u){f.className='fb no';f.textContent='الوحدة؟';wu++}else if(Math.abs(x-a)<=tl){f.className='fb ok';f.textContent='✓';okN++}else{f.className='fb no';f.textContent='✗';bad++;if(!hint)hint=givHit(x,p.u)?'هذه القيمة معطاة في السؤال، وليست المطلوب.':p.u==='°'&&Math.abs(90-x-a)<=tl*2?'هذه متمّمة الزاوية المطلوبة: راجع أي ضلع يقابلها وأيهما يجاورها.':p.u==='°'&&Math.abs(180-x-a)<=tl*2?'هذه مكمّلة الزاوية المطلوبة.':Math.abs(x*Math.PI-a)<=tl*2?'هل نسيت π؟':Math.abs(Math.sqrt(Math.abs(x))-a)<=tl?'بقي أن تأخذ الجذر.':Math.abs(x*2-a)<=tl*2||Math.abs(x/2-a)<=tl?'راجع العامل 2 أو ½.':Math.abs(x-3*a)<=tl*3?'هل نسيت ⅓؟':Math.abs(3*x-a)<=tl*3?'راجع العامل ⅓.':''}});
  const fb=$('#aFb');fb.className='fb '+(okN===ps.length?'ok':'no');fb.textContent=iso(okN===ps.length?(ps.length>1?'كل المطلوب صحيح':'صحيح'):inv?'اكتب عدداً فقط، مثل 10.39 أو 6√3 أو 45/2 أو 2π':wu?'راجع الوحدة: الطول cm والمساحة cm² والحجم cm³ والزاوية °':bad?hint||'ليس بعد. راجع خطواتك ثم أعد الحساب.':ps.length>1?`أجبت ${okN} من ${ps.length}`:'اكتب جوابك');if(okN===ps.length){markDone();if(st.prac)st.prac.show=1;st.calc=false;renderSteps();st.calc=true}}
 else if(d.ins){const i=document.querySelector(`[data-ai="${st.aFi||0}"]`);if(i){i.value+=d.ins;i.focus()}}
 else if(d.rvl){(B.rev=B.rev||{})[d.rvl]=1;const sc=$('#panel').scrollTop;renderBuilder();$('#panel').scrollTop=sc}
 else if(d.grp){B.grp=d.grp;B.tool=null;renderBuilder();draw()}else if(d.tool){selTool(B.tool&&B.tool.t===d.tool?null:d.tool);/* من لوحة المفاتيح: التركيز ينتقل إلى أول حقل في الاستمارة */if(!e.detail&&B.tool){const f=$('#panel .form input,#panel .form button');f&&f.focus()}}
 else if(d.slot){B.slot=d.slot;renderBuilder()}else if(d.pt)pick(d.pt)
 else if(d.pl){const [k,n]=d.pl.split(',');B.form[k]=n;renderBuilder()}
 else if(d.fs){const [k,s]=d.fs.split(','),f=B.tool.f.find(x=>x[0]===k),stp=/°/.test(f[3]||'')?5:.5;B.form[k]=+((parseFloat(B.form[k])||0)+s*stp).toFixed(4);renderBuilder()}
 else if(d.b==='add')addOp()
 else if(d.b==='undo')bUndo()
 else if(d.b==='redo')bRedo()
 else if(d.b==='start'){if(B.cur!==B.start){B.hist.push(B.cur);B.redo=[];bGo(B.start);toast('عاد الشكل كما كان عند فتح المختبر')}}
 else if(d.b==='cont'){const k=B.upto;if(k==null)return;present(null);B.ops=B.ops.slice(0,k);bCommit();B.res=evalOps(B.ops);renderBuilder();renderStage();draw();toast('تتابع الرسم من الخطوة '+k+'. «تراجع» يرجّع ما حُذف بعدها')}
 else if(d.b==='share'){st.list=null;openShare()}
 else if(d.del){B.ops.splice(+d.del,1);bCommit();B.res=evalOps(B.ops);renderBuilder();draw()}});
$('#stage').addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;if(d.cx)return cxDo(d.cx);if(d.pop){st.pop=st.pop===d.pop?null:d.pop;renderStage();return}
 if(d.tg==='why'){st.norw=!st.norw;renderStage();return}if(d.tg==='rpanel'){st.rp=!st.rp;document.documentElement.classList.toggle('rp',st.rp);if(st.rp&&st.mode==='item')renderPanel();renderStage();return}
 if('nxt' in d){const n=nxIt();n&&openItem(n.id);return}if('spd' in d){st.spd=SPDS[(SPDS.indexOf(st.spd)+1)%SPDS.length];LS.set('spd',st.spd);stopPlay();startPlay();renderStage();return}
 if(d.rot){kit&&kit.turn(+d.rot);return}if(d.tg==='home'){st.view=null;st.free=false;kit&&kit.view(kit.home[0],kit.home[1]);renderStage();return}if(d.tg==='shot'){openShot();return}if(d.tg==='rtools'){st.rtools=!st.rtools;renderStage();return}if(d.tg==='cpr'){st.cpr=!st.cpr;renderStage();renderPar();return}
if(d.tg==='roomx'){setRoom(false);return}
 if(d.go)stopPlay();if(d.view){const [a,b,o]=d.view.split(',');st.free=false;st.view=o==='1'?[+a,+b]:null;kit?kit.view(+a,+b,true,o==='1'):svgDraw()}else if(d.go)setStep(st.step+ +d.go)
 else if(d.tg==='labels'){st.labels=!st.labels;kit?kit.setLabels(st.labels):svgDraw();renderStage()}else if(d.tg==='measure'){st.measure=!st.measure;st.mpts=[];renderStage();draw()}
 else if(d.hand){B.hand=d.hand;B.once=0;B.cx=null;B.hsel=[];if(d.hand!=='move'&&B.tool){B.tool=null;renderBuilder()}renderStage();draw()}
 else if(d.ht&&d.ht!=='opt'){if(d.ht==='undo'){bUndo();renderStage();return}if(d.ht==='redo'){bRedo();renderStage();return}if(d.ht==='meas'){B.nomeas=!B.nomeas;B.rev={}}else if(d.ht==='auto'&&askOp()){AK.all=!AK.all;B.auto=true}else B[d.ht]=!B[d.ht];renderStage();draw();if(d.ht==='auto'||d.ht==='meas')renderBuilder()}
 else if(d.tg==='pen')setPen(!INK.on)
 else if(d.tg==='lock'){st.lock=!st.lock;kit&&kit.lock(st.lock);renderStage();toast(st.lock?'المنظر مقفل: اللمس لا يدوّر الشكل':'المنظر حر: اسحب لتدوير الشكل')}
 else if(d.tg==='present')present(B.upto==null?1:null)
 else if(d.pgo!=null){const g=+d.pgo;g?present(B.upto+g,g>0):present(null)}
 else if(d.note)noteTap(d.note)
 else if('nall' in d){const l=$('#ntsL');if(!st.nx&&l&&l.offsetParent){const li=l.previousElementSibling&&l.previousElementSibling.previousElementSibling||l;li.scrollIntoView({block:'start',behavior:'smooth'})}else{st.nx=!st.nx;renderStage()}}
 else if(d.tg==='inset'){st.inset=!st.inset;insetSync();renderStage()}
 else if(d.ic){INK.col=d.ic;document.querySelectorAll('#inkbar [data-ic]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ic===INK.col))}else if('iu' in d){INK.st.pop();inkDraw()}else if('ix' in d){inkClear();renderStage()}else if('ioff' in d)setPen(false)
 else if(d.tg==='spin'){st.spin=!st.spin;kit&&kit.spin(st.spin);renderStage()}
 else if('play' in d){st.play?stopPlay():startPlay();renderStage()}
 else if(d.lgo){openLesson(st.li+ +d.lgo)}else if('lx' in d){st.li=null;st.hl=null;renderLsn();renderStage()}});
$('#stage').addEventListener('click',e=>{const t=e.target.closest('button');if(st.pop&&!(t&&t.dataset.pop)){st.pop=null;renderStage()}});
$('#toast').addEventListener('click',e=>{const b=e.target.closest('[data-ta]');if(!b)return;const f=toastAct.f&&toastAct.f[+b.dataset.ta];$('#toast').classList.remove('on','act');clearTimeout(toast.t);f&&f()});
$('#bCat').onclick=openCat;$('#bLsn').onclick=openLsn;$('#bShare').onclick=()=>{st.list=null;openShare()};
const tPop=v=>{const p=$('#tPop'),b=$('#bMore');p.hidden=!v;b.setAttribute('aria-expanded',!!v);if(v){const r=b.getBoundingClientRect();p.style.top=(r.bottom+6)+'px';p.style.left=Math.max(8,Math.min(r.left,innerWidth-p.offsetWidth-8))+'px'}};
$('#bMore').onclick=e=>{e.stopPropagation();tPop($('#tPop').hidden)};document.addEventListener('click',e=>{if(!$('#tPop').hidden&&!e.target.closest('#bMore'))tPop(false)});
$('#tPop').addEventListener('click',e=>{const b=e.target.closest('[data-as]');if(b)$('#'+b.dataset.as).click()});$('#bWs').onclick=()=>openWs();$('#bHelp').onclick=()=>openHelp();
function openHelp(){sheet(`<header><h2>طريقة الاستعمال</h2><span style="margin-inline-start:auto"></span><button class="tb" data-close>إغلاق</button></header>
 <ol class="help"><li><b>اختر درساً</b>التعاريف والمبرهنات والأمثلة والتمارين مرتبة كما في الكتاب، مع بحث.</li><li><b>اشرح خطوة خطوة</b>«ابدأ الحل» ثم «التالي» تحت الشكل. كل خطوة تظهر بسببها، والشكل يُكمل نفسه.</li><li><b>غيّر الأعداد</b>حرّك المنزلقات في اللوحة فتتغيّر القياسات والحل معها. «أعد القيم الأصلية» يرجّع أعداد الكتاب.</li><li><b>دوّر الشكل</b>اسحبه بإصبعك. «المنظر» يعطيك الأمامي والجانبي ومن الأعلى، و«قياس» يقيس بين أي نقطتين تلمسهما.</li><li><b>اكتب السؤال</b>اكتب نص المسألة فيُبنى شكلها بمقاساته، ويظهر هل المعطيات كافية، وتُخفى الأجوبة حتى تطلبها. غيّر أي رقم فيتغيّر الشكل والجواب.</li><li><b>ارسم شكلاً</b>شريط الأدوات تحت الشكل: نقطة، وصل، عمود، مستوٍ. أو المس أي نقطة فتظهر أدواتها بجوارها. البرنامج يتعرّف على الزوايا والمبرهنات وحده.</li><li><b>اختبر نفسك</b>يُسأل الطالب عن سبب كل خطوة. بعد أول اختيار خاطئ يظهر «أرني الشرط»: تلميح بما يبحث عنه في الشكل دون ذكر اسم المبرهنة.</li><li><b>اعرض للصف</b>الشكل يملأ الشاشة بخط كبير وأزرار كبيرة: السابق، التالي، أظهر السبب، قلم.</li><li><b>احفظ حصتك</b>من «حصصي» تحفظ الموضع باسم، وتفتحه في الصف بضغطة أو برمز QR للواجب.</li></ol>`)}
$('#sheet').addEventListener('input',e=>{const k=e.target.id;if(k!=='catQ'&&k!=='wsQ')return;const q=e.target.value.trim(),n=sift(q,k==='catQ'?'.it':'.ck',$('#sheetIn')),no=$(k==='catQ'?'#catNo':'#wsNo');no.hidden=!q||n>0;no.innerHTML='لا نتيجة لـ «'+esc(q)+'». جرّب كلمة أقصر مثل «مسقط» أو «هرم»'+(k==='catQ'?'، أو اضغط «اكتب السؤال» ليبنيه البرنامج.':'.');const c0=$('#sheetIn .cat0');if(c0)c0.hidden=!!q&&n>0;if(q)$('#sheetIn').scrollTop=0});
$('#sheet').addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.ws!=null||e.target.id==='wsAB')wsCount()});
$('#panel').addEventListener('focusin',e=>{if(e.target.dataset&&e.target.dataset.ai!=null)st.aFi=+e.target.dataset.ai});$('#bSkin').onclick=openSkins;$('#bRoom').onclick=()=>setRoom(!st.room);
$('#bAsk').onclick=()=>{if(st.mode==='build'&&!askOp()&&!AK.open)B.drawn=B.cur;if(!askOp()&&AK.txt&&B.asked&&JSON.parse(B.asked)[0].text===AK.txt){B.ops=JSON.parse(B.asked);bCommit();B.res=null;AK.open=1;openBuild();return}openAsk()};
$('#bBuild').onclick=()=>{if(st.mode==='build'&&!askOp()&&!AK.open)return openItem(LS.get('last','d1'));AK.open=0;if(askOp()){B.asked=B.cur;B.ops=JSON.parse(B.drawn||JSON.stringify(TEMPLATES[0].ops));bCommit();B.res=null}openBuild()};
$('#bFull').onclick=()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen().catch(()=>toast('ملء الشاشة غير متاح هنا'))};
$('#sheet').addEventListener('click',e=>{const t=e.target.closest('button');if(e.target.id==='sheet'||(t&&'close' in t.dataset))return closeSheet();if(!t)return;const d=t.dataset;
 if(d.item){closeSheet();LS.set('last',d.item);openItem(d.item)}else if('openAsk' in d){closeSheet();openAsk()}else if('openBuild' in d){closeSheet();openBuild()}
 else if('wsOpen' in d){st.list=null;openWs()}
 else if(d.wsall){const b=[...document.querySelectorAll(`[data-ws][data-sec="${d.wsall}"]`)],on=b.some(x=>!x.checked);b.forEach(x=>x.checked=on);wsCount()}
 else if(d.wsgo){const L=wsPick();if(!L.length)return toast('اختر مسألة واحدة على الأقل');if(d.wsgo==='hw'){st.list=L.map(q=>q.k==='a'?{n:q.n==='السؤال المفتوح'?short(q.text):q.n,m:'b',ops:[{t:'ask',text:q.text}]}:{n:byId(q.id).n+'، '+short(byId(q.id).t.replace(/\$/g,''),34),m:'i',id:q.id,v:q.v});openShare()}
  else showPrint(L,d.wsgo==='key',{ab:$('#wsAB').checked,marks:Math.max(0,Math.round(+$('#wsM').value||0)),title:$('#wsT').value.trim()||'ورقة عمل'})}
 else if('sum' in d)showSummary()
 else if(d.shw){st.shHw=+d.shw;openShare(1);const x=$('#sheetIn [data-shw="'+d.shw+'"]');x&&x.focus()}
 else if(t.id==='shSend')navigator.share({title:document.title,url:st.qrUrl}).catch(()=>{})
 else if(t.id==='shImg')openShot()
 else if(d.lsn){st.hl=null;closeSheet();openLesson(+d.lsn)}
 else if(d.ldel){const cur=st.li!=null?LSN[st.li]:null;LSN.splice(+d.ldel,1);LS.set('lessons',LSN);st.li=cur&&LSN.includes(cur)?LSN.indexOf(cur):null;renderLsn();openLsn()}
 else if(d.lup){const i=+d.lup;if(i>0){const cur=st.li!=null?LSN[st.li]:null;[LSN[i-1],LSN[i]]=[LSN[i],LSN[i-1]];LS.set('lessons',LSN);if(cur)st.li=LSN.indexOf(cur);renderLsn();openLsn()}}
 else if(t.id==='lSave'){const n=$('#lName').value.trim()||'حصة '+(LSN.length+1);LSN.push({n,...curPos()});LS.set('lessons',LSN);st.li=LSN.length-1;openLsn();renderLsn();toast('حُفظت الحصة')}
 else if(t.id==='lFile'){if(!LSN.length)return toast('لا توجد حصص محفوظة بعد');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(LSN)],{type:'application/json'}));a.download='hisas-handasa.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
 else if(t.id==='offGo'){const s=$('#offSt');s.className='fb';s.textContent='جارٍ الحفظ…';offline().then(r=>{s.className='fb '+(r.ok===r.n?'ok':'no');s.textContent=r.ok===r.n?'جاهز دون اتصال ('+r.n+' ملفاً)':'حُفظ '+r.ok+' من '+r.n+'. أعد المحاولة والشبكة أقوى.';if(r.ok===r.n)LS.set('off',1)}).catch(()=>{s.className='fb no';s.textContent='تعذّر الحفظ على هذا المتصفح'})}
 else if(t.id==='lLink'){if(!LSN.length)return toast('لا توجد حصص محفوظة بعد');copyUrl(lsnUrl(LSN),'نُسخ رابط الحصص: افتحه على جهاز الصف')}
 else if(t.id==='lQr'){if(!LSN.length)return toast('لا توجد حصص محفوظة بعد');showQR(lsnUrl(LSN),'يضيف حصصك كلها ('+LSN.length+') إلى الجهاز الذي يمسحه.')}
 else if(d.lqr){const L=LSN[+d.lqr];if(L){st.list=[L.m==='b'?{...L,ops:noSol(L.ops)}:L];openShare()}}
 else if(t.id==='qrCopy')copyUrl(st.qrUrl,'نُسخ الرابط')
 else if(t.id==='qrBig'||t.id==='qrBig2'){const q=$('#qrBig');q&&q.classList.toggle('big')}
 else if(t.id==='shPng')svgPng(st.shot).then(b=>{dl(b,shotName()+'.png');toast('نُزّلت الصورة')},()=>toast('تعذّر تحويل الصورة على هذا المتصفح: جرّب SVG'))
 else if(t.id==='shSvg'){dl(new Blob([st.shot],{type:'image/svg+xml'}),shotName()+'.svg');toast('نُزّل الرسم المتجهي')}
 else if(t.id==='shCopy')svgPng(st.shot,1600).then(b=>navigator.clipboard.write([new ClipboardItem({'image/png':b})])).then(()=>toast('نُسخت الصورة: الصقها في ملفك'),()=>toast('النسخ غير متاح هنا: نزّل PNG'))
 else if(d.skin){setSkin(d.skin);document.querySelectorAll('.sk').forEach(b=>b.setAttribute('aria-pressed',b.dataset.skin===d.skin))}
 else if(t.id==='tSave'){APP&&APP.setTeacher($('#tName').value.trim().slice(0,40))}
 else if(t.id==='tCopy'){const n=$('#tName').value.trim(),u=base()+'?skin='+st.skin+(n?'&n='+encodeURIComponent(n)+'&t='+encodeURIComponent(n.replace(/\s+/g,'-')):'');$('#tUrl').textContent=u;navigator.clipboard&&navigator.clipboard.writeText(u).then(()=>toast('نُسخ الرابط'),()=>{})}});
$('#gl').addEventListener('pointerup',e=>{st.tap=[e.clientX,e.clientY]},true);$('#gl').addEventListener('pointerdown',()=>{if(B.cx)closeCx()},true);
addEventListener('keydown',e=>{if(e.target.matches('input,select,textarea')&&!((e.ctrlKey||e.metaKey)&&/^[zy]$/i.test(e.key)&&e.target.dataset&&(e.target.dataset.op||e.target.dataset.f)&&st.mode==='build'))return;if(e.key==='Escape'){closeSheet();closeCx();tPop(false);if(st.pop){st.pop=null;renderStage()}return}
 if($('#sheet').classList.contains('on')||$('#print')||!$('#tPop').hidden||st.pop||(e.key===' '&&e.target.closest('button,summary,a')))return;
 if((e.ctrlKey||e.metaKey)&&st.mode==='build'&&/^[zyZY]$/.test(e.key)){e.preventDefault();/y/i.test(e.key)||e.shiftKey?bRedo():bUndo();renderStage();return}if(e.target.matches&&e.target.matches('li[data-step]')&&[' ','Enter'].includes(e.key)){e.preventDefault();e.target.click();return}
 if(st.mode==='build'&&B.upto!=null){if(['ArrowLeft','PageDown',' '].includes(e.key)){e.preventDefault();if(B.upto<pN())present(B.upto+1,true)}else if(['ArrowRight','PageUp'].includes(e.key)){e.preventDefault();if(B.upto>1)present(B.upto-1)}return}if(st.mode!=='item')return;
 if(['ArrowLeft','PageDown',' '].includes(e.key)){e.preventDefault();setStep(st.step+1)}else if(['ArrowRight','PageUp'].includes(e.key)){e.preventDefault();setStep(st.step-1)}});

/* ── الإقلاع ── */
setSkin(Q.get('skin')||LS.get('skin',Q.get('dskin')||'layl'),false);
let hw=-1;if(location.hash.startsWith('#L=')){try{const r=lsnMerge(dec(location.hash.slice(3)));hw=r.first;history.replaceState(null,'',location.pathname+location.search);setTimeout(()=>toast(r.n?'أضيفت '+r.n+' حصة إلى «حصصي»':'الحصص موجودة مسبقاً'),700)}catch{}}
if(location.hash.startsWith('#b=')){try{const o=dec(location.hash.slice(3));if(Array.isArray(o)&&o.length<400)B.ops=o}catch{}}
try{kit=makeKit($('#gl'));kit.setTheme(SKINS[st.skin].t);kit.onPick=pick;kit.onTap=handTap;kit.onView=()=>{const f=st.free;st.free=true;st.view=null;LS.set('turned',1);$('#dragTip').hidden=true;savePos();if(!f)renderStage()};kit.onFrame=()=>{if(INK.st.length)inkDraw()};kit.drag={can:n=>st.mode==='build'&&B.hand==='move'&&B.upto==null&&canDrag(n),move:(n,r)=>{B.pend=[n,r];if(!B.raf)B.raf=requestAnimationFrame(()=>{B.raf=0;dragTo(...B.pend)})},end:()=>{if(B.raf){cancelAnimationFrame(B.raf);B.raf=0;if(B.pend)dragTo(...B.pend)}B.pend=null;B.drag=0;bCommit();renderBuilder();draw();$('#toast').classList.remove('on')}};$('#boot').remove()}catch(err){kit=null;$('#gl').innerHTML='<svg id="fb" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="رسم مبسّط للشكل"></svg><p class="fbn">هذا الجهاز لا يشغّل العرض ثلاثي الأبعاد، فعُرض الشكل برسم مبسّط ثابت. الخطوات والقياسات تعمل كاملة.</p>';$('#gl').addEventListener('click',e=>{const n=e.target.dataset&&e.target.dataset.n;if(n)pick(n)});console.warn('WebGL unavailable',err)}
/* hs: حالة هذه الصفحة في سجل المتصفح، موجودة بعد التحديث أو الرجوع: يرجع كل شيء كما كان بلا سؤال */
const hs=history.state&&history.state.nav||null,HW=Q.get('h')==='1',backTo=id=>{const p=hs&&hs.m==='i'&&hs.id===id&&LS.get('pos',{})[id];if(!p)return false;st.ansB=1;resumeAt(p);return true};
if(location.hash.startsWith('#H=')){try{const o=dec(location.hash.slice(3));if(Array.isArray(o))st.hl=o.filter(L=>L&&typeof L.n==='string'&&(L.m==='i'&&byId(L.id)||L.m==='b'&&Array.isArray(L.ops)&&L.ops.length<400)).slice(0,40);if(!st.hl||!st.hl.length)st.hl=null}catch{st.hl=null}if(!st.hl)setTimeout(()=>toast('رابط الواجب ناقص. اطلب من المدرّس أن يرسله كاملاً'),700)}
if(st.hl){let k=0;try{k=hs?+sessionStorage.getItem(NS+'hi')||0:0}catch{}openLesson(Math.min(k,st.hl.length-1));if(hs&&st.mode==='item'){const p=LS.get('pos',{})[st.it.id];if(p&&p.s>0)backTo(st.it.id)}}
else if(Q.get('b')==='1'||location.hash.startsWith('#b=')){if(HW&&!askOp())B.nomeas=true;if(askOp()){AK.txt=bare(askOp().text);AK.open=1;st.tk=HW?1:0}openBuild();if(parseInt(Q.get('p'))>0)present(parseInt(Q.get('p')))}else{openItem(Q.get('i')||LS.get('last','d1'),false);
 if(Q.get('v'))try{const o=dec(Q.get('v'));for(const k in st.it.par||{})if(isFinite(o[k]))st.v[k]=fitPar(st.it,{...st.v,...o},k,+o[k])}catch{}
 if(!backTo(st.it.id)){if(HW){hwOn();draw();renderPanel();renderStage()}else if(Q.get('v')||Q.get('s')){st.resume=null;st.step=Math.max(0,Math.min((st.it.steps||[]).length,parseInt(Q.get('s'))||0));draw();renderPanel();renderStage()}}}
{let r=0;try{r=sessionStorage.getItem(NS+'room')}catch{}if(Q.get('room')==='1'||r)setRoom(true)}
if(Q.get('demo')==='1')showDemo();
B.cur=B.start=JSON.stringify(B.ops);if(hw>=0)openLesson(hw);
/* زر الرجوع في المتصفح يتنقل داخل المختبر: يغلق النافذة أو الورقة، يخرج من عرض الصف، يرجع إلى البند السابق، وأول رجوع يفتح الفهرس */
const navS=()=>({m:st.mode==='build'?(AK.open||askOp()?'a':'b'):'i',id:st.mode==='build'?'':st.it.id,s:$('#sheet').classList.contains('on')?st.sh||'x':'',p:$('#print')?1:0,r:st.room?1:0});
if(typeof NAV!=='undefined')NAV.init({get:navS,depth:s=>(s.s?1:0)+s.p+s.r,home:s=>({...s,s:'cat',p:0,r:0}),isHome:s=>s.s==='cat',
 hash:s=>url(s.m==='i'?{i:st.hl?null:s.id,h:HW&&Q.get('i')===s.id?1:null,b:null,s:null,v:null,p:null,room:null}:{b:st.hl?null:1,i:null,h:null,s:null,v:null,p:null,room:null}),
 set(s){const h=navS();if(h.p&&!s.p)$('#print').remove();if(h.s&&h.s!==s.s)closeSheet();if(h.r&&!s.r)setRoom(false);
  if(s.m==='i'){if(h.m!=='i'||h.id!==s.id){const p=LS.get('pos',{})[s.id];openItem(s.id);if(p)resumeAt(p)}}else if(s.m!==h.m)$(s.m==='a'?'#bAsk':'#bBuild').click();
  if(s.s==='cat'&&!$('#sheet').classList.contains('on'))openCat();if(s.r&&!st.room)setRoom(true)}});
window.GEO={ask,askGo,openAsk,st,B,kit,openItem,openBuild,setStep,setSkin,setRoom,ALL,parseAns,get LSN(){return LSN},present,variant,figSVG,showQR,showPrint,openShare,taskUrl,hwUrl,fold};
