/* واجهة مختبر الهندسة الفضائية: الفهرس، لوحة البرهان، مشغّل الخطوات، المُنشئ الحر، المظاهر وعرض الصف. */
import {ALL,SECS,REASON,QUIZ,COND,defaults,byId} from './data2.js';
import {makeKit} from './kit.js';
import {evalOps,TOOLS,TEMPLATES,nextName,surd,recognize} from './build.js';
import {ask,setNum,SAMPLES} from './ask.js';
import {D2R,add,sub,mul,dot,cross,norm,dist,ang,rot,nf} from './m.js';

const $=s=>document.querySelector(s),Q=new URLSearchParams(location.search),NS='geo:'+(Q.get('t')||'x')+':';
const LS={get(k,d){try{const v=localStorage.getItem(NS+k);return v==null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(NS+k,JSON.stringify(v))}catch{}}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const tx=s=>esc(s).replace(/\$([^$]+)\$ (cm[²³]?)(?![A-Za-z])/g,'$$$1 $2$$').split(/(\$[^$]+\$)/).map(p=>p[0]==='$'&&p.length>1?'<span class="mx" dir="ltr">'+p.slice(1,-1).replace(/&[a-z]+;|[A-Za-zθαβφ]+/g,w=>w[0]==='&'?w:/^(cos|sin|tan|cm|m)$/.test(w)?'<span class="up">'+w+'</span>':'<i>'+w+'</i>')+'</span>':p.replace(/⇒/g,'⇐')).join('');
const val=(x,u='',d=2)=>'<span class="vv" dir="ltr"><b class="num">'+nf(x,d)+(u==='°'?'°':'')+'</b>'+(u&&u!=='°'?' <small>'+esc(u)+'</small>':'')+(u!=='°'&&surd(x)?' <small class="num">= '+surd(x)+'</small>':'')+'</span>';
const parseAns=raw=>{if(/[\d٠-٩.]\s+[\d٠-٩.]/.test(String(raw)))return NaN;let s=String(raw).trim().replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٫,]/g,'.').replace(/\s+/g,'').replace(/(°|درجة)$/,'').replace(/(cm|سم)[²³23]?$/i,'')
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
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.remove('act');t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2600)};
/* إشعار فيه أزرار: [[النص، الدالة]…] */
const toastAct=(m,acts,ms=6000)=>{const t=$('#toast');t.innerHTML='<span>'+esc(m)+'</span>'+acts.map((a,i)=>`<button data-ta="${i}">${esc(a[0])}</button>`).join('');t.classList.add('on','act');toastAct.f=acts.map(a=>a[1]);clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on','act'),ms)};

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
function setRoom(v){setTimeout(()=>{insetSync();if(INK.on)inkSize()},80);st.room=v;document.documentElement.classList.toggle('room',v);$('#bRoom').setAttribute('aria-pressed',v);if(!v){st.rp=false;document.documentElement.classList.remove('rp')}if(kit){kit.setRoom(v);setTimeout(()=>kit.resize(),30)}if(st.it||st.mode==='build')renderStage();else renderSay()}
const teacher=(Q.get('n')||'').slice(0,40);
/* وضع برنامج ويندوز: الصفحة تُحمَّل من ملفات البرنامج (app://)، والروابط ورموز QR التي تُشارَك تشير إلى الموقع العام */
const APP=window.labApp||null,PUB=(document.querySelector('meta[name="pub-url"]')||{}).content||'',LOCK=Q.get('lock')==='1';
if(teacher){$('#bSub').textContent='الأستاذ '+teacher;document.title='مختبر الهندسة الفضائية · '+teacher}

/* ── الرسم ── */
function draw(anim=false){
 if(st.mode==='build'){if(!B.res)B.res=evalOps(B.ops);st.mpts=st.mpts.filter(n=>B.res.P[n]);B.hsel=B.hsel.filter(n=>B.res.P[n]);if(st.measure)renderMtool();const pr=B.upto!=null;
  if(kit){const f=bFig();kit.show(f,pr?{step:B.upto-1,anim:!!B.pa,hi:[...noteHi(),...stepHi()],sel:st.mpts,keepView:true}:{sel:[...formPts(),...st.mpts,...B.hsel,...(B.cx?[B.cx.n]:[])],hi:noteHi(),keepView:true,freeze:!!B.drag})}else svgDraw();renderNotes();return}
 const it=st.it,s=it.steps&&it.steps[st.step-1];st.fig=it.fig(st.v);kit?kit.show(st.fig,{step:st.step,hi:s&&s.hi,anim,cam:it.cam,sel:st.mpts}):svgDraw()}
const P=()=>st.mode==='build'?(B.res?B.res.P:{}):st.fig.P;

/* رسم مبسّط بـ SVG حين يتعذّر WebGL: إسقاط عمودي للشكل نفسه بلا تدوير باللمس */
function svgDraw(){const el=$('#fb');if(!el)return;const bm=st.mode==='build',s0=!bm&&st.it.steps&&st.it.steps[st.step-1],bf=bm?bFig(true):null,r=svgFig(bm?bf:st.fig,bm?(B.upto!=null?B.upto-1:99):st.step,new Set(bm?[...noteHi(),...(B.upto!=null?stepHi():[])]:s0&&s0.hi||[]),st.view||(!bm&&st.it.cam)||[-34,20],SKINS[st.skin].t,{sel:new Set([...formPts(),...st.mpts]),labels:st.labels});el.setAttribute('viewBox',r.vb);el.innerHTML=r.html}
function svgFig(f,step,hi,c,T,O={}){const sel=O.sel||new Set(),LB=O.labels!==false,a=c[0]*D2R,e=Math.min(c[1],89.9)*D2R,
  pr=p=>[p[0]*Math.cos(a)-p[2]*Math.sin(a),-(p[1]*Math.cos(e)-(p[0]*Math.sin(a)+p[2]*Math.cos(a))*Math.sin(e))],X=f.P,all=[],o=[],lb=[],at=p=>{const q=pr(p);all.push(q);return q.map(x=>+x.toFixed(3)).join(',')},
  ring=(cn,n,r,k=40)=>{n=norm(n);let u=cross(n,[1,0,0]);if(dot(u,u)<1e-6)u=cross(n,[0,0,1]);u=norm(u);const w=cross(n,u);return [...Array(k)].map((_,i)=>add(cn,add(mul(u,r*Math.cos(i*2*Math.PI/k)),mul(w,r*Math.sin(i*2*Math.PI/k)))))},
  pg=(ps,col,op)=>o.push(`<polygon points="${ps.map(at).join(' ')}" fill="${col}" fill-opacity="${op}" stroke="${col}" stroke-width="1.5"/>`),ln=(p,q,col,w,d)=>o.push(`<line x1="${at(p).replace(',','" y1="')}" x2="${at(q).replace(',','" y2="')}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"${d?' stroke-dasharray="7 6"':''}/>`);
 for(const k in X)all.push(pr(X[k]));const xs0=all.map(q=>q[0]),ys0=all.map(q=>q[1]),sz=Math.max(Math.max(...xs0)-Math.min(...xs0),Math.max(...ys0)-Math.min(...ys0),1e-6);
 for(const x of f.els){if((x.at||0)>step)continue;const h=hi.has(x.id),col=T.planes[(x.c||0)%4];
  if(x.k==='quad'){pg(x.q,col,h?.4:.18);if(x.lab&&LB)lb.push([x.q[2],x.lab,col,0])}else if(x.k==='face')pg(x.pts.map(n=>X[n]),T.planes[x.c%4],h?.5:.26)
  else if(x.k==='seg')ln(X[x.a],X[x.b],h||x.c==='hi'?T.hi:x.c==='aux'?T.aux:T.ink,h?5:x.c==='thin'?1.5:3,x.c==='aux'&&!h)
  else if(x.k==='ra'){const p=X[x.p],u=norm(sub(X[x.a],p));let v=x.b?sub(X[x.b],p):x.dir||[1,0,0];v=sub(v,mul(u,dot(v,u)));if(dot(v,v)<1e-9)continue;v=norm(v);const s=sz*.035;o.push(`<polyline points="${[add(p,mul(u,s)),add(p,mul(add(u,v),s)),add(p,mul(v,s))].map(at).join(' ')}" fill="none" stroke="${T.ink}" stroke-width="1.5"/>`)}
  else if(x.k==='ang'){const p=X[x.p],u=norm(sub(X[x.a],p)),v=norm(sub(X[x.b],p)),m=add(u,v);if(LB)lb.push([add(p,mul(dot(m,m)>1e-9?norm(m):u,sz*.12)),x.lab==='#'?nf(ang(X[x.a],p,X[x.b]),1)+'°':x.lab,T.hi,1])}
  else if(x.k==='dim'){if(LB)lb.push([mul(add(X[x.a],X[x.b]),.5),x.lab,T.aux,1])}
  else if(x.k==='par'){const qa=pr(X[x.a]),qb=pr(X[x.b]),L=Math.hypot(qb[0]-qa[0],qb[1]-qa[1]);if(L<1e-6)continue;const d=[(qb[0]-qa[0])/L,(qb[1]-qa[1])/L],s=sz*.02,n=x.n||1;for(let i=0;i<n;i++){const k=(i-(n-1)/2)*s*1.7,c=[(qa[0]+qb[0])/2+d[0]*k,(qa[1]+qb[1])/2+d[1]*k],f=(a,b)=>(c[0]+d[0]*a-d[1]*b).toFixed(3)+','+(c[1]+d[1]*a+d[0]*b).toFixed(3);o.push(`<polyline points="${f(-s,s*.75)} ${f(s,0)} ${f(-s,-s*.75)}" fill="none" stroke="${T.hi}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`)}}
  else if(x.k==='circ')pg(ring(x.o,x.n,x.r),col,x.fill?.16:0)
  else if(x.k==='cyl'||x.k==='cone'){const ax=sub(x.b,x.a),r0=ring(x.a,ax,x.r);pg(r0,col,.16);if(x.k==='cyl'){const r1=ring(x.b,ax,x.r);pg(r1,col,.1);[0,10,20,30].forEach(i=>ln(r0[i],r1[i],col,1.5))}else[0,10,20,30].forEach(i=>ln(r0[i],x.b,col,1.5))}
  else if(x.k==='sph'){[[0,1,0],[1,0,0],[0,0,1]].forEach(n=>pg(ring(x.o,n,x.r),col,.07))}}
 for(const n in X){const m=(f.pt||{})[n]||{};if(m.hide||(m.at||0)>step)continue;const q=pr(X[n]),h=hi.has(n)||m.proj||sel.has(n);o.push(`<circle cx="${q[0]}" cy="${q[1]}" r="${sz*(sel.has(n)?.017:.011)}" fill="${h?T.hi:T.pt}"/><circle data-n="${esc(n)}" cx="${q[0]}" cy="${q[1]}" r="${sz*.045}" fill="transparent" style="cursor:pointer"/>`);if(LB)lb.push([X[n],m.lab||n,h?T.hi:'',2])}
 const xs=all.map(q=>q[0]),ys=all.map(q=>q[1]),x0=Math.min(...xs),y0=Math.min(...ys),w=Math.max(...xs)-x0,hh=Math.max(...ys)-y0,fs=Math.max(sz*.045,Math.max(w,hh)*.03)*(O.fs||1),m=Math.max(sz*.12,fs*1.9),pc=lb.filter(l=>l[3]===2).map(l=>pr(l[0])),cx=pc.reduce((a,q)=>a+q[0],0)/(pc.length||1),cy=pc.reduce((a,q)=>a+q[1],0)/(pc.length||1);
 for(const [p,t,col,k] of lb){const q=pr(p);let dx=0,dy=0;if(k===2){dx=q[0]-cx;dy=q[1]-cy;const L=Math.hypot(dx,dy);if(L<1e-6){dx=.7;dy=-.7}else{dx/=L;dy/=L}dx*=fs*.95;dy*=fs*.95}o.push(`<text x="${+(q[0]+dx).toFixed(3)}" y="${+(q[1]+dy).toFixed(3)}" dy=".35em" font-size="${k===2?fs*1.15:fs*.85}" ${k===2?'':'font-style="normal" '}fill="${O.tc||col||'var(--lab)'}" text-anchor="middle" paint-order="stroke" stroke="${O.halo||'var(--bg)'}" stroke-width="${fs*.22}">${esc(t)}</text>`)}
 return {vb:[x0-m,y0-m,w+2*m,hh+2*m].join(' '),html:o.join('')}}

/* ── بند من الفهرس ── */
function openItem(id,push=true){$('#stage').classList.remove('askMode');$('#bAsk').setAttribute('aria-pressed',false);const it=byId(id)||ALL[0];stopPlay();st.li=null;st.mode='item';st.it=it;st.v=defaults(it);st.step=0;st.qa={};st.qr={};st.qm={};st.qc={};st.qx={};st.score=0;st.mpts=[];st.view=null;st.ord=null;inkClear();{const ps=LS.get('pos',{})[it.id],d0=defaults(it);st.resume=ps&&(ps.s>0||Object.keys(d0).some(k=>ps.v&&isFinite(ps.v[k])&&ps.v[k]!==d0[k]))?ps:null}$('#bBuild').setAttribute('aria-pressed',false);
 if(kit)kit.resetView();draw();renderPanel();renderStage();if(push)history.replaceState(null,'',url({i:it.id,b:null,s:null,v:null}));$('#panel').scrollTop=0}
const url=o=>{const q=new URLSearchParams(location.search);for(const k in o)o[k]==null?q.delete(k):q.set(k,o[k]);const s=q.toString();return location.pathname+(s?'?'+s:'')+location.hash};
function setStep(n,anim=true){const N=(st.it.steps||[]).length;n=Math.max(0,Math.min(N,n));if(n===st.step)return;
 if(st.ord&&!st.ord.go&&n>st.step&&n>st.ord.done)return toast('اختر الخطوة التالية من القائمة');
 if(st.quiz&&n>st.step){const s=st.it.steps[st.step-1];if(s&&QUIZ.includes(s.why)&&!st.qa[st.step])return toast('اختر سبب هذه الخطوة أولاً');n=st.step+1}const fwd=n===st.step+1;if(n<st.step){st.mpts=[];st.measure=false}st.step=n;savePos();if(n===N&&N)markDone();draw(anim&&fwd);renderSteps();renderPar();renderMeas();renderStage();
 const li=$('#pSteps li.cur'),pn=$('#panel');if(li&&getComputedStyle(pn).overflowY!=='visible')li.scrollIntoView({block:'nearest',behavior:'smooth'})}
const stepText=(s)=>typeof s.s==='function'?s.s(st.v,st.fig.P,{n:nf}):s.s;

function renderPanel(){if(st.mode==='build')return renderBuilder();const it=st.it,g=typeof it.given==='function'?it.given(st.v):it.given;
 $('#panel').innerHTML=`${st.resume?`<div class="rs"><span>وقفت سابقاً عند ${st.resume.s?'الخطوة '+st.resume.s:'قيم معدّلة'}</span><button class="chip" id="rsGo">استأنف</button></div>`:''}<span class="kind">${esc(it.n)}</span>${it.ref?`<span class="ref" title="${/ص \d/.test(it.ref)?'رقم الصفحة حسب الحقيبة التعليمية للفصل (جامعة ديالى). طابقه مع طبعة كتابك.':''}">${esc(it.ref)}</span>`:''}<h1>${tx(it.t)}</h1><p class="stmt" id="pSay"></p>
 ${g||it.want?`<dl class="gw">${g?`<dt>المعطيات</dt><dd id="pGiv"></dd>`:''}${it.want?`<dt>المطلوب</dt><dd>${tx(it.want)}</dd>`:''}</dl>`:''}
 <div id="pPar"></div><button class="chip" id="pReset" hidden>أعد القيم الأصلية</button>${Object.values(it.par||{}).some(p=>p.at==null)&&!st.quiz&&!st.ord?'<button class="chip" id="practiceB" title="المسألة نفسها بأعداد مختلفة ليحلّها الطلاب">تدرّب بأعداد أخرى</button>':''}
 ${it.steps&&it.steps.length?`<h2>${it.want?'خطوات الحل':'الشرح خطوة خطوة'}<span class="sp"></span>${!st.quiz&&!st.ord?`<button class="chip" id="veil" aria-pressed="${!!st.veil}" title="الخطوات القادمة لا تظهر حتى يصلها الشرح">أخفِ القادم</button>`:''}${it.steps.length>=3?`<button class="chip" id="ordB" aria-pressed="${!!st.ord}">رتّب البرهان</button>`:''}${it.steps.some(s=>QUIZ.includes(s.why))?`<button class="chip" id="qz" aria-pressed="${st.quiz}">اختبر نفسك</button>`:''}</h2><ol class="steps" id="pSteps"></ol><div id="qSum"></div>`:''}
 <h2 id="hMeas">قياسات من الشكل</h2><ul class="meas" id="pMeas"></ul>
 ${it.ans?`<h2>جرّب أن تحسب</h2><div class="ansg">${aParts(it).map((p,i)=>`<label class="ansr"><span>${tx(p.lab)}</span><input data-ai="${i}" inputmode="text" autocomplete="off" dir="ltr" aria-label="${esc(p.lab.replace(/\$/g,''))}"><b class="fb" data-af="${i}"></b></label>`).join('')}</div><div class="rowb"><button class="tb pri" id="aGo">تحقّق</button><button class="sb" data-ins="√" aria-label="جذر">√</button><button class="sb" data-ins="π" aria-label="باي">π</button><button class="sb" data-ins="/" aria-label="قسمة">/</button><span class="fb" id="aFb" aria-live="polite"></span></div>`:''}
 <div class="rowb"><button class="tb" id="lnk">انسخ رابط هذا الموضع</button><button class="tb" id="qrPos" title="رمز يمسحه الطلاب فيفتح هذا الموضع">QR</button><button class="tb" id="shotGo" title="نزّل الشكل صورة للملزمة أو ورقة الامتحان">صورة الشكل</button></div>
 <p class="hint">اسحب الشكل بإصبعك لتدويره، وقرّب بإصبعين. اضغط «قياس» ثم المس نقطتين لقياس طول، أو ثلاثاً لقياس زاوية.</p>`;
 st.parSig='';renderSay0();renderSteps();renderPar();renderMeas()}
function renderSay0(){const it=st.it,e=$('#pSay');if(e)e.innerHTML=tx(typeof it.say==='function'?it.say(st.v):it.say||'');const g=$('#pGiv');if(g)g.innerHTML=(typeof it.given==='function'?it.given(st.v):it.given).map(x=>'<div>'+tx(x)+'</div>').join('')}
function quizOpts(i,why){let h=0;for(const c of st.it.id+i)h=(h*31+c.charCodeAt(0))>>>0;const pool=QUIZ.filter(k=>k!==why),o=[why];while(o.length<4){h=(h*1103515245+12345)>>>0;const k=pool[h%pool.length];if(!o.includes(k))o.push(k)}
 for(let j=o.length-1;j>0;j--){h=(h*1103515245+12345)>>>0;const k=h%(j+1);[o[j],o[k]]=[o[k],o[j]]}return o}
const condHtml=(n,s)=>!COND[s.why]?'':st.qc[n]?`<p class="cnd"><b>ابحث في الشكل عن:</b> ${esc(COND[s.why])}.</p>`:`<button class="cndb" data-cond="${n}"${st.qm[n]?'':' hidden'}>أرني الشرط</button>`;
/* وميض العناصر المضيئة في الخطوة الحالية: يلفت النظر إلى موضع الشرط في الشكل */
function blinkHi(){const it=st.it,s=it&&it.steps&&it.steps[st.step-1];clearInterval(blinkHi.t);if(!kit||st.mode!=='item'||!s||!s.hi||!s.hi.length)return;let k=0;const n0=st.step;blinkHi.t=setInterval(()=>{k++;if(st.mode!=='item'||st.step!==n0||st.it!==it){clearInterval(blinkHi.t);return}kit.show(st.fig,{step:st.step,hi:k%2?[]:s.hi,anim:false,cam:it.cam,sel:st.mpts,keepView:true});if(k>=6)clearInterval(blinkHi.t)},230)}
function renderSteps(){const el=$('#pSteps');if(!el)return;const S=st.it.steps,qs=$('#qSum');
 if(st.ord){const o=st.ord,rest=o.perm.filter(i=>i>=o.done);el.innerHTML=S.slice(0,o.done).map((s,i)=>`<li class="${i+1===st.step?'cur':'done'}">${tx(stepText(s))}${s.why?`<span class="why">${esc(REASON[s.why])}</span>`:''}</li>`).join('');
  qs.innerHTML=rest.length?`<div class="qz"><span class="why">ما الخطوة التالية في البرهان؟</span>${rest.map(i=>`<button data-ord="${i}">${tx(stepText(S[i]))}</button>`).join('')}</div>`:`<p class="fb ok">رتّبت البرهان كاملاً${o.miss?' بعد '+o.miss+' اختيار خاطئ':' بلا أي خطأ'}.</p>`;renderSay();return}
 {const q=S.map((s,i)=>i+1).filter(n=>QUIZ.includes(S[n-1].why)),bad=q.filter(n=>!st.qr[n]);qs.innerHTML=st.quiz&&st.step===S.length&&q.every(n=>st.qa[n])?`<p class="fb ${bad.length?'no':'ok'}">أصبت ${q.length-bad.length} من ${q.length} من أول محاولة.${bad.length?' راجع: '+bad.map(n=>`<button class="rv" data-rv="${n}" title="ارجع إلى هذه الخطوة وأضئ موضعها في الشكل">الخطوة <span class="num">${n}</span>: ${esc(REASON[S[n-1].why])}</button>`).join(' '):''}</p>`:''}
 el.innerHTML=st.it.steps.map((s,i)=>{const n=i+1,cls=n<st.step?'done':n===st.step?'cur':'fut',ask=st.quiz&&n===st.step&&QUIZ.includes(s.why)&&!st.qa[n];
  if(st.veil&&!st.quiz&&n>st.step)return '';
  return `<li class="${cls}" tabindex="0" data-step="${n}">${n<=st.step||!st.quiz?tx(stepText(s)):'…'}${ask?`<div class="qz" data-q="${n}"><span class="why">ما سبب هذه الخطوة؟</span>${quizOpts(n,s.why).map(k=>`<button data-k="${k}"${(st.qx[n]||[]).includes(k)?' class="no" disabled':''}>${esc(REASON[k])}</button>`).join('')}${condHtml(n,s)}</div>`
   :s.why&&(n<=st.step||!st.quiz)?`<span class="why">${esc(REASON[s.why])}</span>`:''}</li>`}).join('')+(st.veil&&!st.quiz&&st.step<st.it.steps.length?`<li class="vl">${st.step?'بقية الخطوات تظهر مع «التالي».':'اضغط «ابدأ الحل» تحت الشكل لتظهر الخطوة الأولى.'}</li>`:'');renderSay()}
/* شريط الشرح في عرض الصف يُحجز له تحت الشكل ما يحتاجه نصه فقط، ويكبر ولا يصغر داخل البند نفسه حتى لا يقفز الشكل بين الخطوات */
function footSync(){const sg=$('#stage'),e=$('#say');if(!(st.room&&st.mode==='item'&&st.it)){sg.style.removeProperty('--foot');st.footK='';st.foot=0;return}const k=st.it.id+'|'+innerWidth+'x'+innerHeight;if(st.footK!==k){st.footK=k;st.foot=0}const need=Math.min(340,Math.max(e.innerHTML?170:110,e.scrollHeight+2+124));if(need>st.foot){st.foot=need;sg.style.setProperty('--foot',need+'px')}}
function renderSay(){const e=$('#say');if(st.mode==='build'){footSync();return renderNotes()}e.classList.remove('on');if(st.mode!=='item'||!st.room||!st.it){e.innerHTML='';footSync();return}const s=st.it.steps&&st.it.steps[st.step-1];
 e.innerHTML=s?tx(stepText(s))+(s.why&&st.rwhy&&!(st.quiz&&!st.qa[st.step]&&QUIZ.includes(s.why))?`<span class="why">${esc(REASON[s.why])}</span>`:''):tx(st.it.want?'المطلوب: '+st.it.want:'');footSync()}
function renderPar(){const el=$('#pPar'),it=st.it;if(!el)return;const ks=Object.keys(it.par||{}).filter(k=>!(it.par[k].at>st.step)),sig=ks.join();
 if(sig!==st.parSig){st.parSig=sig;el.innerHTML=ks.map(k=>{const p=it.par[k];return `<div class="par"><label><span>${tx(p.lab)}</span><output class="num" id="o_${k}"></output></label><div class="row"><button class="sb" data-pd="${k}" aria-label="أنقص">−</button><input type="range" data-p="${k}" min="${p.min}" max="${p.max}" step="${p.step}" value="${st.v[k]}" aria-label="${esc(p.lab.replace(/\$/g,''))}"><button class="sb" data-pi="${k}" aria-label="زد">+</button></div></div>`}).join('')}
 for(const k of ks){const o=$('#o_'+k);if(o)o.textContent=nf(st.v[k],2)+(it.par[k].u==='°'?'°':it.par[k].u?' '+it.par[k].u:'')}
 const rb=$('#pReset'),d0=defaults(it);if(rb)rb.hidden=!Object.keys(d0).some(k=>d0[k]!==st.v[k])}
function renderMeas(){const el=$('#pMeas'),it=st.it;if(!el)return;const rows=(it.meas?it.meas(st.fig.P,st.v,st.fig):[]).filter(r=>(r[3]||0)<=st.step);
 $('#hMeas').hidden=!rows.length;el.innerHTML=rows.map(r=>`<li><span>${tx(r[0])}</span>${r[1]==null?'':'<span>'+val(r[1],r[2])+'</span>'}</li>`).join('')}
function setPar(k,x){const p=st.it.par[k];x=Math.max(p.min,Math.min(p.max,Math.round(x/p.step)*p.step));st.v[k]=+x.toFixed(6);savePos();clearAns();const r=document.querySelector(`input[data-p="${k}"]`);if(r&&+r.value!==st.v[k])r.value=st.v[k];draw();renderSay0();renderSteps();renderPar();renderMeas();renderMtool()}
function clearAns(){document.querySelectorAll('[data-af],#aFb').forEach(e=>{e.className='fb';e.textContent=''})}

/* ── المسرح: المناظير والمشغّل وأداة القياس ── */
function renderStage(){const b=st.mode==='build',c=st.mode==='item'&&st.it.cam||[-34,20];$('#stage').classList.toggle('lessonMode',!b);
 const VW=[['منظور',c[0],c[1],0],['أمامي',0,0,1],['جانبي',-90,0,1],['من الأعلى',0,90,1]],vc=st.view&&VW.find(v=>v[3]&&v[1]===st.view[0]&&v[2]===st.view[1])||VW[0],chip=(tg,on,lb,ti)=>`<button class="chip" data-tg="${tg}" aria-pressed="${!!on}"${ti?` title="${ti}"`:''}>${lb}</button>`;
 $('#views').innerHTML=`<button class="chip mn" data-pop="view" aria-haspopup="menu" aria-expanded="${st.pop==='view'}">المنظر: ${vc[0]}</button>`+chip('labels',st.labels,'التسميات')+(st.room&&!b?'':chip('pen',INK.on,'قلم'))+chip('measure',st.measure,'قياس')+`<button class="chip mn" data-pop="more" aria-haspopup="menu" aria-expanded="${st.pop==='more'}">المزيد</button>`;
 {const pop=$('#pop');pop.hidden=!st.pop;if(st.pop){pop.innerHTML=st.pop==='view'?VW.map(v=>`<button class="chip" data-view="${v[1]},${v[2]},${v[3]}" aria-pressed="${v===vc}">${v[0]}${v[3]?'<small>مسقط عمودي</small>':'<small>ثلاثي الأبعاد</small>'}</button>`).join('')+(kit?chip('inset',st.inset,'نافذة المسقط<small>من الأعلى، في ركن</small>'):''):chip('spin',st.spin,'تدوير تلقائي')+(kit?chip('lock',st.lock,'قفل المنظر<small>اللمس لا يدوّر الشكل</small>'):'');
   const a=$('#views [data-pop="'+st.pop+'"]').getBoundingClientRect(),g=$('#stage').getBoundingClientRect();pop.style.top=(a.bottom-g.top+6)+'px';pop.style.left=Math.max(8,Math.min(a.left-g.left,g.width-pop.offsetWidth-8))+'px'}}
 renderLsn();
 const hb=$('#hand'),pr=b&&B.upto!=null;hb.hidden=!b||!kit||pr;if(b)hb.innerHTML=HAND.map(([k,t])=>`<button data-hand="${k}" aria-pressed="${B.hand===k}">${t}</button>`).join('')+`<i></i><button data-ht="snap" aria-pressed="${B.snap}" title="القيم تثبت على أنصاف الوحدات وعلى مضاعفات 5°">محاذاة</button><button data-ht="lift" aria-pressed="${B.lift}" title="سحب النقطة الحرة يغيّر ارتفاعها">رفع</button><button data-ht="auto" aria-pressed="${askOp()?!!AK.all:B.auto}" title="علامات القوائم والزوايا الزوجية وزوايا الميل تلقائياً">تعرّف</button>`;
 const pl=$('#player');pl.hidden=b&&!pr;if(pr){const N=pN();pl.innerHTML=`<button class="pv" data-pgo="-1" ${B.upto<=1?'disabled':''}>السابق</button><span class="ct">الخطوة <b class="num">${B.upto}</b> من <span class="num">${N}</span></span><button class="nx" data-pgo="1" ${B.upto>=N?'disabled':''}>التالي</button><button class="pv ap" data-pgo="0" title="أنهِ العرض وارجع إلى التعديل" aria-label="أنهِ العرض">✕</button>`}
 if(!b){const N=(st.it.steps||[]).length;pl.hidden=!N&&!st.room;
  pl.innerHTML=`<button class="pv" data-go="-1" ${st.step<=0?'disabled':''}>السابق</button><span class="ct">${st.step?`الخطوة <b class="num">${st.step}</b> من <span class="num">${N}</span>`:'الشكل المعطى'}</span><button class="nx" data-go="1" ${st.step>=N?'disabled':''}>${st.step?'التالي':'ابدأ الحل'}</button>${st.room?`<button class="pv" data-tg="why" aria-pressed="${!!st.rwhy}">${st.rwhy?'أخفِ السبب':'أظهر السبب'}</button><button class="pv" data-tg="pen" aria-pressed="${INK.on}">قلم</button><button class="pv" data-tg="rpanel" aria-pressed="${!!st.rp}" title="المعطيات والمنزلقات والخطوات كلها">اللوحة</button><button class="pv ex" data-tg="roomx">إنهاء العرض</button>`:`<button class="pv ap" data-play aria-pressed="${!!st.play}" title="تشغيل الخطوات تلقائياً" aria-label="تشغيل تلقائي">${st.play?'❚❚':'▶'}</button>`}`}
 renderMtool();renderSay();renderCx()}
function renderMtool(){const e=$('#mtool');e.hidden=!st.measure;if(!st.measure)return;const pts=P(),p=st.mpts=st.mpts.filter(n=>pts[n]),nm=p.map(n=>'$'+n+'$').join(' ، ');let h='المس نقطتين لقياس طول، أو ثلاث نقاط لقياس زاوية رأسها النقطة الوسطى.';
 if(p.length===1)h='النقطة '+tx(nm)+'. المس نقطة ثانية.';
 if(p.length===2)h=tx('$'+p[0]+p[1]+'$')+' = '+val(dist(pts[p[0]],pts[p[1]]),'',3)+'<br><small>المس نقطة ثالثة لقياس الزاوية.</small>';
 if(p.length===3)h=tx('$m∠'+p.join('')+'$')+' = '+val(ang(pts[p[0]],pts[p[1]],pts[p[2]]),'°',2);e.innerHTML=h}
function pick(n){if(n[0]==='↻')return;if(st.mode==='build'&&B.tool&&!B.slot&&B.tool.f.some(x=>x[1]==='pt'||x[1]==='pts'))return toast('النقاط مكتملة: اضغط «أضف إلى الشكل»، أو المس خانة لتغيّر نقطتها');
 if(st.mode==='build'&&!B.tool&&B.hand!=='move')return handPick(n);if(st.mode==='build'&&B.tool&&B.slot){const f=B.tool.f.find(x=>x[0]===B.slot);if(f[1]==='pts'){const a=B.form[B.slot],i=a.indexOf(n);i<0?a.push(n):a.splice(i,1)}else{B.form[B.slot]=n;const nx=B.tool.f.find(x=>(x[1]==='pt'&&!B.form[x[0]])||x[1]==='pts');B.slot=nx?nx[0]:null}renderBuilder();draw();return}
 if(st.mode==='build'&&kit&&!B.tool&&B.upto==null&&!st.measure)return openCx(n);
 if(!st.measure){st.measure=true;st.mpts=[]}if(st.mpts.length>=3)st.mpts=[];if(!st.mpts.includes(n))st.mpts.push(n);renderStage();draw()}

/* ── المُنشئ الحر ── */
const formPts=()=>st.mode==='build'&&B.tool?B.tool.f.flatMap(f=>f[1]==='pt'?[B.form[f[0]]]:f[1]==='pts'?B.form[f[0]]:[]).filter(Boolean):[];
const usedPts=()=>Object.keys(B.res?B.res.P:{}),usedPl=()=>Object.keys(B.res?B.res.PL:{});
function selTool(t){B.tool=TOOLS.find(x=>x.t===t)||null;B.form={};B.slot=null;if(B.tool&&B.hand!=='move'){B.hand='move';B.hsel=[];renderStage()}if(B.tool){const up=usedPts(),pl=usedPl();for(const f of B.tool.f){if(f[1]==='new'){const n=nextName([...up,...Object.values(B.form)]);B.form[f[0]]=n}
   else if(f[1]==='newpl')B.form[f[0]]=nextName(pl,'XYZWUVST');else if(f[1]==='num')B.form[f[0]]=f[2];else if(f[1]==='pl')B.form[f[0]]=f[0]==='plane2'?(pl[1]||pl[0]||''):(pl[0]||'');else if(f[1]==='pts')B.form[f[0]]=[];else B.form[f[0]]=''}
  const s=B.tool.f.find(x=>x[1]==='pt'||x[1]==='pts');B.slot=s?s[0]:null}renderBuilder();draw()}
function addOp(){const t=B.tool,o={t:t.t};for(const f of t.f){let v=B.form[f[0]];if(f[1]==='num'){v=parseFloat(v);if(!isFinite(v))return toast('أدخل رقماً صالحاً')}if(f[1]==='pt'&&!v)return toast('اختر النقاط المطلوبة: المسها في الشكل أو من الأزرار');
   if((f[1]==='new'||f[1]==='newpl')){v=String(v||'').trim().slice(0,4);if(!v)return toast('اكتب الاسم')}if(f[1]==='pts')v=[...v];o[f[0]]=v}
 B.ops.push(o);const r=evalOps(B.ops),e=r.err[B.ops.length-1];if(e){B.ops.pop();toast(e);draw();return}bCommit();B.res=r;selTool(t.t);toast('أُضيف إلى الشكل')}
const NUMF=Object.fromEntries(TOOLS.map(t=>[t.t,t.f.filter(f=>f[1]==='num')]));
function opText(o){const p=o.pts?o.pts.join(''):'';switch(o.t){case 'ask':return 'الشكل المبني من نص السؤال';
 case'plane0':return `المستوي الأفقي $(${o.name})$`;case'pt':return `النقطة $${o.name}$`;case'ptuv':return `النقطة $${o.name}$ في $(${o.plane||'X'})$`;case'mid':return `$${o.name}$ منتصف $${o.a+o.b}$`;case'ons':return `$${o.name}$ على المستقيم $${o.a+o.b}$`;
 case'ptpl':return `$${o.name}$ في $(${o.plane})$ من $${o.a}$`;case'perp':return `$${o.a+o.name} ⊥ (${o.plane})$`;case'footP':return `$${o.name}$ أثر العمود من $${o.a}$ على $(${o.plane})$`;case'footL':return `$${o.name}$ أثر العمود من $${o.a}$ على $${o.b+o.c}$`;
 case'seg':return `القطعة $${o.a+o.b}$`;case'poly':return `المضلّع $${p}$`;case'tri':return `المثلث $${o.a+o.b+o.c}$ في $(${o.plane||'X'})$`;case'rect':return `المستطيل $${o.a+o.b+o.c+o.d}$`;case'circ':return `دائرة مركزها $${o.o}$`;case'ptc':return `$${o.name}$ على الدائرة`;
 case'plane3':return `$(${o.name})$ يمر بـ $${o.a}$ ، $${o.b}$ ، $${o.c}$`;case'planeLP':return `$(${o.name})$ يحوي $${o.a+o.b}$ ويعامد $(${o.plane})$`;case'planeAng':return `$(${o.name})$ يميل على $(${o.plane})$ حول $${o.a+o.b}$`;case'planePar':return `$(${o.name}) ∥ (${o.plane})$ ويمر بـ $${o.a}$`;case'planePerpL':return `$(${o.name}) ⊥ ${o.a+o.b}$ ويمر بـ $${o.p}$`;
 case'proj':return `إسقاط $${p}$ على $(${o.plane})$`;case'mD':return `قياس $${o.a+o.b}$`;case'mA':return `قياس $∠${o.a+o.b+o.c}$`;case'mLP':return `ميل $${o.a+o.b}$ على $(${o.plane})$`;case'mPP':return `الزاوية بين $(${o.plane})$ و $(${o.plane2})$`;case'mDP':return `بُعد $${o.a}$ عن $(${o.plane})$`;case'mAr':return `مساحة $${p}$`}return o.t}
function renderBuilder(){if(B.upto!=null)return renderPresent();const r=B.res||(B.res=evalOps(B.ops)),t=B.tool,pts=Object.keys(r.P),pls=Object.keys(r.PL),groups=[...new Set(TOOLS.map(x=>x.g))],NT=B.auto?sortNotes(quiet(recognize(r)).notes):[],ak=!!askOp(),full=!ak||AK.all;
 const fld=f=>{const k=f[0],v=B.form[k],lb=f[3]||f[2]||'';
  if(f[1]==='new'||f[1]==='newpl')return `<label class="fld"><span>${f[1]==='new'?'اسم النقطة':'اسم المستوي'}</span><input type="text" data-f="${k}" value="${esc(v)}" maxlength="4" autocomplete="off" autocapitalize="characters"></label>`;
  if(f[1]==='num')return `<div class="fld"><span>${esc(f[3]||'')}</span><div class="nrow"><button class="sb" data-fs="${k},-1">−</button><input type="number" inputmode="decimal" step="any" data-f="${k}" value="${v}"><button class="sb" data-fs="${k},1">+</button></div></div>`;
  if(f[1]==='pt')return `<div class="fld"><span>${esc(f[2]||'نقطة')}</span><button class="slot${B.slot===k?' on':''}${v?' set':''}" data-slot="${k}">${v?esc(v):'؟'}</button></div>`;
  if(f[1]==='pts')return `<div class="fld"><span>${esc(f[2])}</span><button class="slot${B.slot===k?' on':''}${v.length?' set':''}" data-slot="${k}">${v.length?esc(v.join(' ')):'؟'}</button></div>`;
  if(f[1]==='pl')return `<div class="fld"><span>${esc(f[2]||'مستوٍ')}</span><div class="pick">${pls.map(n=>`<button data-pl="${k},${esc(n)}" aria-pressed="${v===n}">(${esc(n)})</button>`).join('')||'<small>لا يوجد مستوٍ بعد</small>'}</div></div>`;return ''};
 const segs=r.els.filter(e=>e.k==='seg');
 $('#panel').innerHTML=`<span class="kind">${askOp()?'اكتب السؤال':'ارسم شكلاً'}</span><h1>${askOp()?'من نص السؤال إلى شكله':'اكتب السؤال، أو ركّب الشكل بيدك'}</h1>
 ${askHTML()}
 ${ak?`<details class="shr mnl"${B.mnl?' open':''}><summary>أكمل الشكل بيدك، احفظه أو شاركه</summary>`:'<h2>أو ركّبه بيدك</h2>'}
 <ol class="tips"><li>اختر أداة من الشريط تحت الشكل، أو المس نقطة فتظهر أدواتها بجوارها.</li><li>المس الشكل لتضيفها، ثم اسحب النقاط والمقبض ↻ بإصبعك.</li><li>القياسات والقوائم والمبرهنات تظهر وحدها.</li></ol>
 <div class="tplr" role="group" aria-label="ابدأ من"><span>ابدأ من</span>${TEMPLATES.map(x=>`<button class="chip" data-tpl="${x.id}">${esc(x.n)}</button>`).join('')}</div>
 <div class="rowb"><button class="tb" data-b="undo" ${B.hist.length?'':'disabled'}>تراجع</button><button class="tb" data-b="redo" ${B.redo.length?'':'disabled'}>إعادة</button><button class="tb pri" data-b="present" title="اكشف عمليات الإنشاء واحدة واحدة أمام الصف">اعرض خطوة خطوة</button></div>
 <details class="shr"${B.shr?' open':''}><summary>حفظ ومشاركة</summary><div class="rowb"><button class="tb" data-b="start" ${B.cur!==B.start?'':'disabled'} title="الشكل كما كان عند فتح المختبر">بداية الحصة</button><button class="tb" data-b="share">انسخ الرابط</button><button class="tb" data-b="qr" title="رمز يمسحه الطلاب فيفتح هذا الشكل">رمز QR</button><button class="tb" data-b="shot" title="نزّل الشكل صورة للملزمة أو ورقة الامتحان">صورة الشكل</button></div></details>
 <h2>أضف بالأرقام</h2>
 <div class="tabs" role="tablist">${groups.map(g=>`<button role="tab" data-grp="${g}" aria-selected="${B.grp===g}">${g}</button>`).join('')}</div>
 <div class="tools">${TOOLS.filter(x=>x.g===B.grp).map(x=>`<button data-tool="${x.t}" aria-pressed="${t&&t.t===x.t}">${esc(x.n)}</button>`).join('')}</div>
 ${t?`<div class="form"><b>${esc(t.n)}</b>${t.f.map(fld).join('')}${t.f.some(f=>f[1]==='pt'||f[1]==='pts')?`<div class="pick" aria-label="النقاط">${pts.map(n=>`<button data-pt="${esc(n)}" aria-pressed="${formPts().includes(n)}">${esc(n)}</button>`).join('')||'<small>أضف نقاطاً أولاً</small>'}</div>`:''}<button class="tb pri" data-b="add">أضف إلى الشكل</button></div>`:''}
 ${r.meas.length?`<h2>الحسابات</h2><ul class="meas">${r.meas.map(m=>`<li><span>${tx(m.lab)}${m.note?`<span class="note">${tx(m.note)}</span>`:''}</span><span>${val(m.val,m.u==='²'?'وحدة²':m.u,3)}</span></li>`).join('')}</ul>`:''}
 ${NT.length?`<h2>ما تعرّف عليه البرنامج</h2><p class="hint" style="margin:.1rem 0 .4rem">المس ملاحظة ليضيء ما تشير إليه في الشكل. المبرهنة تمرّ على شروطها ثم نتيجتها.</p><ul class="nts" id="ntsL">${ntsHTML(NT)}</ul>`:''}
 ${full&&r.facts.length?`<h2>علاقات يكتشفها البرنامج</h2><div class="facts">${r.facts.slice(0,28).map(f=>`<span class="${f.k}">${tx(f.s)}</span>`).join('')}</div>`:''}
 ${full&&segs.length?`<h2>أطوال القطع</h2><ul class="meas">${segs.map(e=>`<li><span>${tx('$'+e.a+e.b+'$')}</span><span>${val(dist(r.P[e.a],r.P[e.b]),'',3)}</span></li>`).join('')}</ul>`:''}
 <h2>خطوات الإنشاء</h2><ol class="ops">${B.ops.map((o,i)=>`<li class="${r.err[i]?'bad':''}"><span>${tx(opText(o))}</span>${i?`<button class="x" data-del="${i}" aria-label="احذف">×</button>`:'<span></span>'}
  ${NUMF[o.t]&&NUMF[o.t].length?`<div class="ed">${NUMF[o.t].map(f=>`<label>${esc(f[3]||f[0])}<input type="number" step="any" inputmode="decimal" data-op="${i},${f[0]}" value="${o[f[0]]}"></label>`).join('')}</div>`:''}${r.err[i]?`<div class="er">${esc(r.err[i])}</div>`:''}</li>`).join('')}</ol>
 <p class="hint">الإحداثيات: يمين/يسار، أمام/خلف، ثم الارتفاع عن المستوي الأفقي. النقاط المسقَطة تُسمّى تلقائياً مثل <span class="mx"><i>A</i>′</span>.</p>${ak?'</details>':''}`;$('#bAsk').setAttribute('aria-pressed',ak);$('#bBuild').setAttribute('aria-pressed',!ak)}
function openBuild(){stopPlay();inkClear();st.li=null;st.mode='build';st.mpts=[];B.upto=null;B.pres=null;B.nsel=null;$('#bBuild').setAttribute('aria-pressed',true);B.res=evalOps(B.ops);if(kit)kit.resetView();renderBuilder();renderStage();draw();history.replaceState(null,'',url({b:1,i:null}));$('#panel').scrollTop=0}
const enc=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),dec=s=>JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/')))));

/* ── النوافذ: الفهرس، المظاهر، العرض التسويقي ── */
const sheet=(h)=>{$('#sheetIn').innerHTML=h;$('#sheet').classList.add('on');const b=$('#sheetIn button');b&&b.focus()},closeSheet=()=>$('#sheet').classList.remove('on');
const tq=()=>(teacher?'&n='+encodeURIComponent(teacher):'')+(Q.get('t')?'&t='+encodeURIComponent(Q.get('t')):''),base=()=>APP&&PUB?PUB:location.origin+location.pathname,
 posUrl=()=>base()+'?i='+st.it.id+'&s='+st.step+(Object.keys(st.v).length?'&v='+enc(st.v):'')+'&skin='+st.skin+tq()+(st.room?'&room=1':''),
 shapeUrl=()=>base()+'?b=1'+(B.upto!=null?'&p='+B.upto:'')+'&skin='+st.skin+tq()+'#b='+enc(B.ops),
 lsnUrl=list=>base()+'?skin='+st.skin+tq()+'#L='+enc(list),
 copyUrl=(u,ok)=>(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>toast(ok),()=>{prompt('انسخ الرابط',u)});
/* ── رمز QR: المكتبة تُحمَّل عند أول طلب ── */
const QRSRC=(document.querySelector('meta[name="qr-src"]')||{}).content||'./vendor/qrcode.js';let qrP=null;
const qrLib=()=>qrP||(qrP=new Promise((res,rej)=>{if(window.qrcode)return res(window.qrcode);const e=document.createElement('script');e.src=QRSRC;e.onload=()=>window.qrcode?res(window.qrcode):rej();e.onerror=()=>{qrP=null;rej()};document.head.append(e)}));
async function showQR(u,title){if(u.length>2300)return toast('الرابط أطول من أن يصير رمزاً يُمسح: اختر حصة واحدة أو شكلاً أبسط');let q;try{const lib=await qrLib();q=lib(0,'L');q.addData(u);q.make()}catch{return toast('تعذّر توليد الرمز على هذا الجهاز')}
 const n=q.getModuleCount(),m=4;let d='';for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))d+=`M${c+m} ${r+m}h1v1h-1z`;st.qrUrl=u;
 sheet(`<header><h2>رمز QR</h2><span style="margin-inline-start:auto"></span><button class="tb" data-close>إغلاق</button></header>
 <p class="hint" style="margin-top:0">${esc(title)} اعرض الرمز على السبورة ليمسحه الطلاب بكاميرا الهاتف.</p>
 <button class="qr" id="qrBig" aria-label="كبّر الرمز ملء الشاشة" title="المس لتكبير الرمز ملء الشاشة"><svg viewBox="0 0 ${n+2*m} ${n+2*m}" shape-rendering="crispEdges" role="img" aria-label="رمز QR"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg></button>
 ${n>101?'<p class="hint">الرمز كثيف لأن الرابط طويل. كبّره ملء الشاشة قبل المسح.</p>':''}
 <div class="rowb"><button class="tb pri" id="qrBig2">كبّره ملء الشاشة</button><button class="tb" id="qrCopy">انسخ الرابط</button></div>`)}
/* ── صورة الشكل: رسم متجهي أسود على أبيض بزاوية النظر الحالية ── */
function figSVG(){let f,step,hi;if(st.mode==='build'){f=bFig(true);step=B.upto!=null?B.upto-1:99;hi=new Set(noteHi())}else{const s0=st.it.steps&&st.it.steps[st.step-1];f=st.fig;step=st.step;hi=new Set(s0&&s0.hi||[])}
 const v=kit?kit.getView():(st.view||(st.mode==='item'&&st.it.cam)||[-34,20]),r=svgFig(f,step,hi,[v[0],v[1]],PT,{tc:'#111',halo:'#fff',fs:1.3,labels:st.labels});
 /* في الصفحة سُمك الخطوط بالبكسل (non-scaling-stroke)؛ في الملف المستقل يُحوَّل إلى وحدات الرسم ليبقى كما يُرى على عرض 560 بكسل */
 const k=+r.vb.split(' ')[2]/560,body=r.html.replace(/<circle data-n[^>]*\/>/g,'').replace(/<(line|polygon|polyline)\b[^>]*>/g,t=>t.replace(/stroke-width="([\d.]+)"/,(m,x)=>`stroke-width="${+(x*k).toFixed(4)}"`).replace(/stroke-dasharray="([\d.]+) ([\d.]+)"/,(m,a,b)=>`stroke-dasharray="${+(a*k).toFixed(3)} ${+(b*k).toFixed(3)}"`));
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${r.vb}" direction="ltr" font-family="'Times New Roman',Times,serif" font-style="italic" font-weight="600">${body}</svg>`}
const svgPng=(svg,W=2400)=>new Promise((res,rej)=>{const vb=/viewBox="([^"]+)"/.exec(svg)[1].split(' ').map(Number),H=Math.max(1,Math.round(W*vb[3]/vb[2])),im=new Image();
 im.onload=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,W,H);g.drawImage(im,0,0,W,H);c.toBlob(b=>b?res(b):rej(),'image/png')};im.onerror=rej;
 im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('<svg ',`<svg width="${W}" height="${H}" `))}),
 dl=(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)},shotName=()=>'shakl-'+(st.mode==='build'?'munshi':st.it.id+(st.step?'-s'+st.step:''));
function openShot(){st.shot=figSVG();sheet(`<header><h2>صورة الشكل</h2><span style="margin-inline-start:auto"></span><button class="tb" data-close>إغلاق</button></header>
 <p class="hint" style="margin-top:0">الشكل كما تراه الآن: زاوية النظر والخطوة والتسميات نفسها، برسم نظيف أسود على أبيض يصلح للملزمة وورقة الامتحان. دوّر الشكل أولاً إن أردت زاوية أخرى.</p>
 <div class="shot">${st.shot}</div>
 <div class="rowb"><button class="tb pri" id="shPng">نزّل PNG</button><button class="tb" id="shSvg" title="رسم متجهي يُكبَّر بلا تشويش، يُفتح في Illustrator و InDesign">نزّل SVG</button>${navigator.clipboard&&window.ClipboardItem?'<button class="tb" id="shCopy">انسخ الصورة</button>':''}</div>`)}
function openCat(){const dn=LS.get('done',{});sheet(`<header><h2>الفهرس</h2><span style="margin-inline-start:auto"></span><button class="tb" data-ws-open>ورقة عمل</button><button class="tb" data-close>إغلاق</button></header>
 <input class="q" id="catQ" type="search" placeholder="ابحث: مبرهنة، إسقاط، مخروط…" aria-label="ابحث في الفهرس">
 <button class="it" data-open-ask><i>جديد</i><span><b>اكتب السؤال</b>: من نص المسألة إلى شكلها وجوابها</span></button><button class="it" data-open-build><i>أداة</i><span><b>المُنشئ الحر</b>: ركّب أي وضعية وخذ قياساتها</span></button>
 ${SECS.map(s=>{const its=ALL.filter(x=>x.sec===s.id);return its.length?`<div class="sec"><h3>${esc(s.t)} <small class="num">${its.filter(x=>dn[x.id]).length} / ${its.length}</small></h3><p>${esc(s.s||'')}</p>${its.map(x=>`<button class="it${dn[x.id]?' dn':''}" data-item="${x.id}" data-q="${esc(s.t+' '+x.n+' '+x.t.replace(/\$/g,'')+' '+(x.ref||''))}" aria-current="${st.mode==='item'&&st.it===x}"><i>${esc(x.n)}</i><span>${tx(x.t)}</span></button>`).join('')}</div>`:''}).join('')}
 <p class="hint">أرقام الصفحات مأخوذة من الحقيبة التعليمية للفصل (جامعة ديالى)، وقد تختلف عن طبعة كتابك. ما كُتب عليه «إضافي من المختبر» ليس من الكتاب.</p>`)}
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
function startPlay(){if(st.quiz)return toast('أوقف «اختبر نفسك» أولاً');if(st.ord)return toast('أكمل ترتيب البرهان أولاً');const N=(st.it.steps||[]).length;if(st.step>=N)setStep(0,false);st.play=setInterval(()=>{if(st.step>=N){stopPlay();renderStage();return}setStep(st.step+1)},room()?5200:3800)}
const room=()=>st.room;
let LSN=LS.get('lessons',[]);
const curPos=()=>({...(st.mode==='build'?{m:'b',ops:JSON.parse(JSON.stringify(B.ops)),...(B.upto!=null?{k:B.upto}:{})}:{m:'i',id:st.it.id,s:st.step,v:{...st.v}}),...(kit?{c:kit.getView()}:{})});
function lsnMerge(o){let n=0,first=-1;if(Array.isArray(o)&&o.length<300)for(const L of o)if(L&&typeof L.n==='string'&&(L.m==='i'||L.m==='b')){let k=LSN.findIndex(x=>JSON.stringify(x)===JSON.stringify(L));if(k<0){LSN.push(L);k=LSN.length-1;n++}if(first<0)first=k}if(n)LS.set('lessons',LSN);return {n,first}}
function savePos(){if(st.mode!=='item')return;const p=LS.get('pos',{});p[st.it.id]={s:st.step,v:{...st.v}};LS.set('pos',p);if(st.resume){st.resume=null;const r=document.querySelector('.rs');r&&r.remove()}}
function bCommit(){const c=JSON.stringify(B.ops);if(c===B.cur)return;B.hist.push(B.cur);if(B.hist.length>120)B.hist.shift();B.redo=[];B.cur=c;LS.set('b',B.ops)}
const bUndo=()=>{if(B.hist.length){B.redo.push(B.cur);bGo(B.hist.pop())}};
function bGo(c){B.ops=JSON.parse(c);B.cur=c;LS.set('b',B.ops);B.tool=null;B.hsel=[];B.res=evalOps(B.ops);renderBuilder();draw()}
const lsnDesc=L=>L.m==='b'?'المُنشئ الحر: '+(L.ops.length-1)+' عملية'+(L.k?' · عرض من الخطوة '+L.k:''):(byId(L.id)?byId(L.id).n+' · '+byId(L.id).t.replace(/\$/g,'')+(L.s?' · الخطوة '+L.s:''):'بند محذوف');
function openLesson(i){const L=LSN[i];if(!L)return;if(L.m==='b'){B.ops=JSON.parse(JSON.stringify(L.ops));B.tool=null;bCommit();B.res=null;openBuild();if(L.k)present(L.k)}
 else{openItem(L.id);st.resume=null;const it=st.it;for(const k in it.par||{})if(isFinite(L.v&&L.v[k]))st.v[k]=Math.max(it.par[k].min,Math.min(it.par[k].max,+L.v[k]));st.step=Math.max(0,Math.min((it.steps||[]).length,L.s|0));draw();renderPanel();renderStage()}if(L.c&&kit)kit.view(L.c[0],L.c[1],false,!!L.c[2]);st.li=i;renderLsn()}
function renderLsn(){const e=$('#lsn');if(!e)return;const L=st.li!=null&&LSN[st.li];e.hidden=!L;$('#stage').classList.toggle('haslsn',!!L);if(L)e.innerHTML=`<button class="chip" data-lgo="-1" ${st.li<=0?'disabled':''} aria-label="الحصة السابقة">‹</button><span><small>حصتي <span class="num">${st.li+1} / ${LSN.length}</span></small><b>${esc(L.n)}</b></span><button class="chip" data-lgo="1" ${st.li>=LSN.length-1?'disabled':''} aria-label="الحصة التالية">›</button><button class="chip" data-lx aria-label="إخفاء شريط الحصة">×</button>`}
function openLsn(){const def=st.mode==='build'?'شكل من المُنشئ':st.it.n+' · '+st.it.t.replace(/\$/g,'');sheet(`<header><h2>حصصي</h2><span style="margin-inline-start:auto"></span><button class="tb" data-close>إغلاق</button></header>
 <p class="hint" style="margin-top:0">حضّر الموضع (البند والخطوة وقيم المنزلقات، أو شكل المُنشئ) ثم احفظه باسم. في الصف تفتحه بضغطة وتتنقل بين حصصك بالسهمين فوق الشكل.</p>
 <div class="ans"><input id="lName" style="direction:rtl;text-align:start" value="${esc(def)}" aria-label="اسم الحصة"><button class="tb pri" id="lSave">احفظ الموضع الحالي</button></div>
 <div class="sec">${LSN.length?LSN.map((L,i)=>`<div class="lr"><button class="it" data-lsn="${i}" aria-current="${st.li===i}"><i class="num">${i+1}</i><span><b>${esc(L.n)}</b><br><small>${esc(lsnDesc(L))}</small></span></button><button class="x" data-lqr="${i}" aria-label="رمز QR لهذه الحصة" title="رمز QR لهذه الحصة: واجب يمسحه الطلاب">▦</button><button class="x" data-lup="${i}" ${i?'':'disabled'} aria-label="قدّمها">↑</button><button class="x" data-ldel="${i}" aria-label="احذفها">×</button></div>`).join(''):'<p class="hint">لا توجد حصص محفوظة بعد.</p>'}</div>
 <div class="rowb"><button class="tb" id="lLink">انسخ رابط حصصي كلها</button><button class="tb" id="lQr">QR للحصص كلها</button><button class="tb" id="lFile">نزّل ملف الحصص</button><label class="tb" style="display:inline-flex;align-items:center;cursor:pointer">استورد ملفاً<input type="file" id="lImp" accept=".json,application/json" hidden></label></div>
 <p class="hint">الحصص تُحفظ على هذا الجهاز فقط. الرابط أو الملف ينقلها كلها إلى جهاز آخر، مثل سبورة الصف. والرابط نفسه يصلح واجباً: الطالب يفتحه فيجد المسائل بالقيم والخطوة التي حدّدتها.</p>
 ${SWOK?`<div class="sec"><h3>العمل بلا إنترنت</h3><p>يحفظ المختبر وخطوطه على هذا الجهاز، فتفتحه في الصف حتى لو انقطعت الشبكة.</p><div class="rowb"><button class="tb" id="offGo">جهّز هذا الجهاز للعمل بلا إنترنت</button><span class="fb" id="offSt">${LS.get('off',0)?'جاهز دون اتصال':''}</span></div></div>`:''}`)}
const WS=['ex','xp','pr','sx'],PT={ink:'#111',aux:'#555',hi:'#111',pt:'#111',planes:['#3f6fae','#b88a1c','#4f8f58','#8f559a']};
function openWs(){const cur=st.mode==='item'?st.it.id:'';sheet(`<header><h2>ورقة عمل أو امتحان</h2><span style="margin-inline-start:auto"></span><button class="tb" data-close>إغلاق</button></header>
 <p class="hint" style="margin-top:0">اختر المسائل، ثم اطبع ورقة الطالب (الشكل والمعطيات والمطلوب وفراغ للحل)، ومفتاح الحل في ورقة مستقلة. البند المفتوح الآن يُطبع بقيم منزلقاته الحالية، وبقية البنود بقيمها الأصلية.</p>
 <div class="wsopt"><label><span>عنوان الورقة</span><input id="wsT" value="ورقة عمل" maxlength="60" autocomplete="off"></label><label><span>الدرجة الكلية</span><input id="wsM" type="number" inputmode="numeric" min="0" max="1000" placeholder="اختياري، مثل 100"></label>
  <label class="ck"><input type="checkbox" id="wsAB"><i>نموذجان</i><span>A و B: أعداد مختلفة لكل مسألة فيها منزلقات، وترتيب مختلف، ومفتاح لكل نموذج</span></label></div>
 <div class="rowb"><button class="tb pri" data-wsgo="q">ورقة الطالب</button><button class="tb" data-wsgo="key">مفتاح الحل</button></div>
 ${SECS.filter(s=>WS.includes(s.id)).map(s=>`<div class="sec"><h3>${esc(s.t)} <button class="chip" data-wsall="${s.id}">الكل</button></h3>${ALL.filter(x=>x.sec===s.id).map(x=>`<label class="ck"><input type="checkbox" data-ws="${x.id}" data-sec="${s.id}" ${x.id===cur?'checked':''}><i>${esc(x.n)}</i><span>${tx(x.t)}</span></label>`).join('')}</div>`).join('')}`)}
/* قيم النموذج B: لكل منزلق قيمة غير الأصلية، ثابتة لكل بند (فتتطابق ورقة الطالب ومفتاحها)، وتُقبل فقط إن اجتازت فحص البند */
function otherValues(it,a){const b=variant(it);return Object.keys(b).some(k=>b[k]!==a[k])?b:defaults(it)}
function variant(it){const d=defaults(it),ks=Object.keys(it.par||{}).filter(k=>it.par[k].at==null);if(!ks.length)return d;let h=2166136261;for(const c of it.id+'|B')h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;
 const rnd=()=>{h=Math.imul(h^(h>>>15),2246822507)>>>0;h=Math.imul(h^(h>>>13),3266489909)>>>0;h=(h^(h>>>16))>>>0;return h/4294967296};
 for(let tr=0;tr<16;tr++){const v={...d};for(const k of ks){const q=it.par[k],n=Math.round((q.max-q.min)/q.step),c=[];for(let j=0;j<=n;j++){const x=+(q.min+j*q.step).toFixed(6);if(Math.abs(x-q.v)>1e-9)c.push(x)}if(c.length)v[k]=c[Math.floor(rnd()*c.length)]}
  try{const f=it.fig(v);if(Object.values(f.P).every(q=>q.every(isFinite))&&(!it.chk||Object.values(it.chk(f.P,v,f)).every(Boolean)))return v}catch{}}
 return d}
function showPrint(ids,key,O={}){if(!O.values)O.values=Object.fromEntries(ids.map(id=>[id,st.mode==='item'&&st.it.id===id?{...st.v}:defaults(byId(id))]));let p=$('#print');if(!p){p=document.createElement('div');p.id='print';document.body.append(p);p.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if('pp' in b.dataset)window.print();else if('other' in b.dataset)p.swap();else if('pdf' in b.dataset)APP.savePdf(p.dataset.name||'waraqa').then(f=>f&&toast('حُفظ الملف: '+f),()=>toast('تعذّر حفظ الملف'));else p.remove()})}
 const title=O.title||'ورقة عمل',tot=O.marks||0,n=ids.length,per=Math.floor(tot/n),ext=tot-per*n,models=O.ab?['A','B']:[''];
 p.swap=()=>showPrint(ids,!key,O);p.dataset.name=(key?'مفتاح الحل - ':'')+title;
 p.innerHTML=`<div class="pbar">${APP?'<button class="tb pri" data-pdf>احفظ PDF</button><button class="tb" data-pp>اطبع</button>':'<button class="tb pri" data-pp>اطبع أو احفظ PDF</button>'}<button class="tb" data-other>${key?'ورقة الطالب':'مفتاح الحل'}</button><button class="tb" data-pc>إغلاق</button></div>`+models.map(M=>{const list=M==='B'&&n>1?[...ids.slice(1),ids[0]]:ids;
  return `<div class="page"><header class="ph"><b>${key?'مفتاح الحل · ':''}${esc(title)}${M?' · نموذج '+M:''} · الهندسة الفضائية · السادس العلمي</b><span>${esc(teacher?'الأستاذ '+teacher:'')}</span></header>${key?'':`<p class="pl">الاسم: .................................... الشعبة: ............ التاريخ: ..................${tot?` الدرجة: ........ / <span class="num">${tot}</span>`:''}</p>`}
 ${list.map((id,i)=>{const it=byId(id),v=M==='B'?otherValues(it,O.values[id]):O.values[id],f=it.fig(v),N=(it.steps||[]).length,r=svgFig(f,key?N:0,new Set(),it.cam||[-34,20],PT,{tc:'#111',halo:'#fff',fs:1.5}),say=typeof it.say==='function'?it.say(v):it.say,ps=aParts(it),mk=tot?per+(ids.indexOf(id)<ext?1:0):0;
  return `<section class="pq"><svg viewBox="${r.vb}" xmlns="http://www.w3.org/2000/svg">${r.html}</svg><h3><span class="num">${i+1}.</span> ${tx(it.t)} <small>${esc(it.n)}${mk?` · (${mk} ${mk>10||mk<3?'درجة':'درجات'})`:''}</small></h3><p>${tx(say||'')}</p>${it.want?`<p><b>المطلوب:</b> ${tx(it.want)}</p>`:''}
  ${key?`<ol>${(it.steps||[]).map(s=>`<li>${tx(typeof s.s==='function'?s.s(v,f.P,{n:nf}):s.s)}${s.why?` <em>(${esc(REASON[s.why])})</em>`:''}</li>`).join('')}</ol>${ps.length?`<p class="pa"><b>الجواب:</b> ${ps.map(q=>tx(q.lab)+' = <span dir="ltr">'+esc(q.show&&(M!=='B'||!Object.keys(it.par||{}).length)?q.show:nf(q.val(f.P,v),2))+' '+esc(q.u==='°'?'°':q.u||'')+'</span>').join(' ، ')}</p>`:''}`
   :`<div class="pw">${ps.map(q=>`<span>${tx(q.lab)} = ..................</span>`).join('')}${'<i></i>'.repeat(it.want&&!ps.length?6:4)}</div>`}</section>`}).join('')}</div>`}).join('');closeSheet();p.scrollTop=0}

/* ── الوضع اليدوي في المُنشئ: سحب مباشر، إضافة باللمس، وتعرّف تلقائي ── */
const HAND=[['move','حرّك'],['pt','نقطة'],['seg','وصل'],['perp','عمود'],['tilt','مستوٍ مائل'],['pl3','مستوٍ بثلاث نقاط'],['del','احذف']],
 HINT={move:'اسحب النقاط والمقبض ↻ بإصبعك',pt:'المس أي مستوٍ لتضع نقطة عليه',seg:'المس نقطتين لوصلهما',perp:'المس نقطة: إن كانت في مستوٍ أُقيم منها عمود، وإلا أُنزل منها عمود على أقرب مستوٍ',tilt:'المس نقطتين في مستوٍ واحد لتكونا حرف المستوي المائل',pl3:'المس ثلاث نقاط ليمر بها مستوٍ',del:'المس النقطة التي تريد حذفها'};
const sn=(x,q)=>B.snap?+(Math.round(x/q)*q).toFixed(4):+x.toFixed(2),KO={thm:0,perp:1,dih:2,inc:3,tri:4},sortNotes=a=>[...a].sort((x,y)=>KO[x.k]-KO[y.k]);
const rayPlane=(r,o,n)=>{const dn=dot(r.d,n);if(Math.abs(dn)<1e-6)return null;const t=dot(sub(o,r.o),n)/dn;return t>0?add(r.o,mul(r.d,t)):null};
const rayLine=(r,a,u)=>{const w0=sub(a,r.o),b=dot(u,r.d),d=dot(u,w0),e=dot(r.d,w0),den=1-b*b;if(Math.abs(den)<.02)return null;const s=(b*e-d)/den;return Math.abs(s)>60?null:s};
/* شعاع الإصبع مع مستوي السحب. إذا كان المستوي يُرى من حافته (منظر أمامي أو جانبي) تتحرك النقطة على محوره الظاهر فقط */
const rayPl=(r,o,n,cur)=>{const dn=dot(r.d,n);let p=null;if(Math.abs(dn)>.14){const t=dot(sub(o,r.o),n)/dn;p=t>0?add(r.o,mul(r.d,t)):null}else if(cur){const ax=cross(n,r.d);if(dot(ax,ax)>1e-6){const u=norm(ax),s=rayLine(r,cur,u);if(s!=null)p=add(cur,mul(u,s))}}return p&&p.every(x=>Math.abs(x)<60)?p:null},clampN=(x,m)=>Math.max(-m,Math.min(m,x));
const opOf=n=>B.ops.find(o=>(o.name===n&&!/^plane/.test(o.t))||(o.t==='tri'&&[o.a,o.b,o.c].includes(n))||(o.t==='rect'&&[o.a,o.b,o.c,o.d].includes(n)));
const canDrag=n=>{if(n[0]==='↻')return true;const o=opOf(n);return !!o&&['pt','ptuv','perp','ons','ptc','ptpl','tri','rect'].includes(o.t)&&!(o.t==='tri'&&n===o.a)};
const pN=()=>B.ops.length,nk=n=>n.k+'|'+(n.hi||[]).join(),noteOf=()=>B.nsel&&B.notes.find(n=>nk(n)===B.nsel.key)||null,
 noteHi=()=>{const n=noteOf();if(!n)return [];const p=B.nsel.part;return (p>=0&&n.parts&&n.parts[p]?n.parts[p].hi:n.hi)||[]},
 stepHi=()=>{const i=B.upto-1,R=B.res;return [...R.els.filter(e=>e.oi===i).map(e=>e.id),...Object.keys(R.P).filter(n=>(R.pt[n]||{}).oi===i)]};
/* الشكل المعروض في المُنشئ: نتيجة العمليات + ما يضيفه التعرّف + مقابض الميل. في «عرض الخطوات» يُرسم الشكل كاملاً
   وكل عنصر يحمل رقم عمليته (at) فيظهر عند خطوته بحركة، والتعرّف يقرأ الجزء المكشوف فقط */
/* شكل مبني من سؤال: لا تُعرض الزوايا والملاحظات التلقائية قبل الجواب حتى لا تكشفه، وبعده تبقى المبرهنات وحدها. زر «تعرّف» يعرضها كلها */
function quiet(X){const o=askOp();if(!o||AK.all)return X;const sh=o.sol!=null||Object.keys(AK.rv||{}).length;let els=X.els.filter(e=>e.k==='ra'&&e.p[0]!=='·'&&e.a[0]!=='·'&&!(e.b&&e.b[0]==='·'));if(els.length>9)els=[];return {P:{},pt:{},els,notes:sh?X.notes.filter(n=>n.k==='thm'):[]}}
function bFig(noH){const pr=B.upto!=null,R=B.res,X=quiet(B.auto?recognize(pr&&B.pres?B.pres:R):{P:{},pt:{},els:[],notes:[]}),H={},HM={};B.notes=sortNotes(X.notes);
 if(pr){const pt={};for(const n in R.P)pt[n]={...(R.pt[n]||{}),at:(R.pt[n]||{}).oi||0};return {P:{...R.P,...X.P},pt:{...pt,...X.pt},els:[...R.els.map(e=>({...e,at:e.oi||0})),...X.els]}}
 if(!noH)for(const pl of Object.values(R.PL))if(pl.half&&pl.q&&R.P[pl.half.a]&&R.P[pl.half.b]){const M=mul(add(R.P[pl.half.a],R.P[pl.half.b]),.5);H['↻'+pl.name]=add(M,mul(pl.half.side,Math.max(...pl.q.map(q=>dot(sub(q,M),pl.half.side)))));HM['↻'+pl.name]={handle:1,lab:'↻'}}
 return {P:{...R.P,...X.P,...H},pt:{...R.pt,...X.pt,...HM},els:[...R.els,...X.els]}}
/* ملاحظة قابلة للمس: تضيء عناصرها، والمبرهنة تعرض شروطها ثم نتيجتها */
const noteBtn=n=>{const on=noteOf()===n,p=on?B.nsel.part:-1;return `<button class="nt ${n.k}${on?' on':''}" data-note="${esc(nk(n))}" aria-pressed="${on}">${tx(n.s)}${on&&n.parts?`<span class="pp">${n.parts.map((q,i)=>`<span class="cnd${i===p?' on':''}${q.c?' c':''}">${q.c?'النتيجة: ':'الشرط '+(i+1)+': '}${tx(q.s)}</span>`).join('')}</span>`:''}</button>`},
 ntsHTML=NT=>NT.map(n=>`<li class="${n.k}">${noteBtn(n)}</li>`).join('');
function renderNotes(){const e=$('#say'),bm=st.mode==='build',pr=bm&&B.upto!=null,list=bm&&B.auto?B.notes:[],aq=bm&&st.room&&askOp()&&!pr?askSay():'',on=bm&&(pr||list.length>0||!!aq);$('#stage').classList.toggle('askMode',!!aq);e.classList.toggle('on',on);if(!on){if(bm)e.innerHTML='';return}
 const max=aq?(AK.all?6:0):(st.room?3:4)-(pr?1:0),sel=noteOf();let show=list.slice(0,max);if(sel&&!show.includes(sel))show=[...show.slice(0,max-1),sel];
 e.innerHTML=aq+(pr?`<div class="nt cur"><small>الخطوة ${B.upto} من ${pN()}</small>${tx(opText(B.ops[B.upto-1]))}</div>`:'')+show.map(noteBtn).join('')}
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
 ${r.meas.length?`<h2>الحسابات</h2><ul class="meas">${r.meas.map(m=>`<li><span>${tx(m.lab)}${m.note?`<span class="note">${tx(m.note)}</span>`:''}</span><span>${val(m.val,m.u==='²'?'وحدة²':m.u,3)}</span></li>`).join('')}</ul>`:''}
 ${NT.length?`<h2>ما تعرّف عليه البرنامج</h2><ul class="nts" id="ntsL">${ntsHTML(NT)}</ul>`:''}
 <h2>خطوات الإنشاء</h2><ol class="ops pk">${B.ops.map((o,i)=>`<li class="${i===k-1?'cur':i>=k?'dim':''}"><button data-pk="${i+1}">${tx(opText(o))}</button></li>`).join('')}</ol>`;
 const c=$('#panel .ops .cur');c&&c.scrollIntoView&&c.scrollIntoView({block:'nearest'})}
function dragTo(n,r){const R=B.res,PL=R.PL;let hud='';
 if(n[0]==='↻'){const o=B.ops.find(x=>x.t==='planeAng'&&x.name===n.slice(1)),pl=PL[o.plane],d=norm(sub(R.P[o.b],R.P[o.a])),M=mul(add(R.P[o.a],R.P[o.b]),.5),p=rayPl(r,M,d,add(M,mul(PL[o.name].half.side,3)));if(!p)return;const v=sub(p,M);if(dot(v,v)<1e-6)return;
  let s30=cross(rot(pl.n,d,-30),d);if(s30[1]<0)s30=mul(s30,-1);const c=norm(cross(pl.n,d)),b0=dot(s30,c)>=0?c:mul(c,-1),upS=dot(s30,pl.n)>=0?1:-1;
  o.ang=Math.max(5,Math.min(175,sn(Math.atan2(Math.max(dot(v,pl.n)*upS,1e-4),dot(v,b0))/D2R,5)));hud=`قياس الزاوية الزوجية بين (${o.plane}) و (${o.name}): ${o.ang}°`}
 else{const o=opOf(n);if(!o)return;const t=o.t,pl=PL[o.plane||'X'];
  if(t==='pt'){if(B.lift){const s=rayLine(r,[+o.x||0,0,+o.z||0],[0,1,0]);if(s==null)return;o.y=clampN(sn(s,.5),20)}else{const p=rayPl(r,[0,+o.y||0,0],[0,1,0],R.P[n]);if(!p)return;o.x=clampN(sn(p[0],.5),20);o.z=clampN(sn(p[2],.5),20)}hud=`${n}: يمين ${o.x} ، أمام ${o.z} ، ارتفاع ${+o.y||0}`}
  else if(t==='ptuv'){const p=rayPl(r,pl.o,pl.n,R.P[n]);if(!p)return;o.u=clampN(sn(dot(sub(p,pl.o),pl.u),.5),20);o.v=clampN(sn(dot(sub(p,pl.o),pl.w),.5),20);hud=`${n} على (${pl.name})`}
  else if(t==='perp'){const s=rayLine(r,R.P[o.a],pl.n);if(s==null)return;o.h=clampN(sn(s,.5),20);hud=`طول العمود ${o.a+n} = ${Math.abs(o.h)}`}
  else if(t==='ons'){const s=rayLine(r,R.P[o.a],norm(sub(R.P[o.b],R.P[o.a])));if(s==null)return;o.d=clampN(sn(s,.5),30);hud=`${o.a+n} = ${Math.abs(o.d)}`+(o.d<0?` ، في الجهة المعاكسة لـ ${o.b}`:'')}
  else if(t==='ptc'){const co=B.ops.find(x=>x.t==='circ'&&x.o===o.o),cp=PL[(co&&co.plane)||'X'],p=rayPl(r,R.P[o.o],cp.n,R.P[n]);if(!p)return;const v=sub(p,R.P[o.o]);o.ang=sn(Math.atan2(-dot(v,cp.w),dot(v,cp.u))/D2R,5);hud=`موضع ${n} على الدائرة: ${o.ang}°`}
  else if(t==='ptpl'){const p=rayPl(r,pl.o,pl.n,R.P[n]);if(!p)return;const v=sub(p,R.P[o.a]);let s=pl.half?pl.half.side:pl.w;if(!pl.half&&(s[1]<-1e-6||(Math.abs(s[1])<1e-6&&s[2]>0)))s=mul(s,-1);o.d=Math.min(30,Math.max(.5,sn(Math.hypot(...v),.5)));o.ang=sn(Math.atan2(dot(v,s),dot(v,pl.u))/D2R,5);hud=`${o.a+n} = ${o.d} ، الاتجاه ${o.ang}°`}
  else if(t==='tri'){const p=rayPl(r,pl.o,pl.n,R.P[n]);if(!p)return;if(n===o.b)o.ab=Math.min(30,Math.max(1,sn(2*dot(sub(p,pl.o),pl.u),.5)));else{const v=sub(p,R.P[o.a]);o.ac=Math.min(30,Math.max(.5,sn(Math.hypot(...v),.5)));o.ang=Math.max(5,Math.min(175,sn(Math.atan2(-dot(v,pl.w),dot(v,pl.u))/D2R,5)))}hud=`${o.a+o.b} = ${o.ab} ، ${o.a+o.c} = ${o.ac} ، الزاوية ${o.ang}°`}
  else if(t==='rect'){const p=rayPl(r,pl.o,pl.n,R.P[n]);if(!p)return;o.w=Math.min(40,Math.max(1,sn(2*Math.abs(dot(sub(p,pl.o),pl.u)),.5)));o.h=Math.min(40,Math.max(1,sn(2*Math.abs(dot(sub(p,pl.o),pl.w)),.5)));hud=`المستطيل ${o.w} × ${o.h}`}}
 B.res=evalOps(B.ops);B.drag=1;draw();const t=$('#toast');t.textContent=hud;t.classList.add('on');clearTimeout(toast.t)}
function handPick(n){const R=B.res,h=B.hand,up=Object.keys(R.P),pls=Object.keys(R.PL),onPl=k=>pls.filter(p=>Math.abs(dot(sub(R.P[k],R.PL[p].o),R.PL[p].n))<1e-5),
  put=(o,msg)=>{B.ops.push(o);const r=evalOps(B.ops),e=r.err[B.ops.length-1];B.hsel=[];if(e){B.ops.pop();toast(e)}else{bCommit();B.res=r;toast(msg)}if(B.once){B.once=0;B.hand='move';renderStage()}renderBuilder();draw()};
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
function handTap(r){if(st.mode!=='build'||B.hand!=='pt'||B.upto!=null)return;const R=B.res;let best=null;
 for(const mg of [0,4]){if(best)break; /* خارج المستطيل المرسوم بقليل يُقبل أيضاً: المستوي ممتد ويتّسع رسمه */
 for(const pl of Object.values(R.PL)){const p=rayPlane(r,pl.o,pl.n);if(!p||!pl.q)continue;const u=dot(sub(p,pl.o),pl.u),w=dot(sub(p,pl.o),pl.w),us=pl.q.map(q=>dot(sub(q,pl.o),pl.u)),ws=pl.q.map(q=>dot(sub(q,pl.o),pl.w));
  if(u<Math.min(...us)-mg||u>Math.max(...us)+mg||w<Math.min(...ws)-mg||w>Math.max(...ws)+mg)continue;const t=dot(sub(p,r.o),r.d);if(!best||t<best.t)best={t,pl,u,w}}}
 if(!best)return toast('المس داخل أحد المستويات لتضع النقطة عليه');const nm=nextName(Object.keys(R.P));B.ops.push({t:'ptuv',name:nm,plane:best.pl.name,u:sn(best.u,.5),v:sn(best.w,.5)});bCommit();B.res=evalOps(B.ops);renderBuilder();draw();toast('النقطة '+nm+' على ('+best.pl.name+'): بدّل إلى «حرّك» لتسحبها')}

/* ── القلم فوق الشكل، نافذة المسقط، العمل بلا إنترنت ── */
const INK={on:false,col:'#ffd400',st:[],cur:null};
function inkSize(){const c=$('#ink'),d=Math.min(devicePixelRatio||1,2);c.width=c.clientWidth*d;c.height=c.clientHeight*d;inkDraw()}
function inkDraw(){const c=$('#ink');if(!c||!c.clientWidth)return;const g=c.getContext('2d'),d=c.width/c.clientWidth;g.clearRect(0,0,c.width,c.height);g.lineCap=g.lineJoin='round';for(const s of INK.st){g.strokeStyle=s.c;g.lineWidth=(st.room?7:4.5)*d;g.beginPath();s.p.forEach((q,i)=>i?g.lineTo(q[0]*d,q[1]*d):g.moveTo(q[0]*d,q[1]*d));if(s.p.length===1)g.lineTo(s.p[0][0]*d+.1,s.p[0][1]*d);g.stroke()}}
function inkClear(){INK.st=[];inkDraw()}
function setPen(v){INK.on=v;$('#ink').classList.toggle('on',v);$('#inkbar').hidden=!v;if(v){st.spin=false;kit&&kit.spin(false);inkSize()}renderStage()}
{const c=$('#ink'),at=e=>{const r=c.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
 c.addEventListener('pointerdown',e=>{if(!INK.on||INK.cur)return;c.setPointerCapture(e.pointerId);INK.cur={c:INK.col,p:[at(e)],id:e.pointerId};INK.st.push(INK.cur);inkDraw()});
 c.addEventListener('pointermove',e=>{if(!INK.cur||e.pointerId!==INK.cur.id)return;INK.cur.p.push(at(e));inkDraw()});
 const end=e=>{if(INK.cur&&e.pointerId===INK.cur.id)INK.cur=null};c.addEventListener('pointerup',end);c.addEventListener('pointercancel',end)}
function insetSync(){const e=$('#inset');e.hidden=!(st.inset&&kit);if(!kit)return;if(!st.inset)return kit.setInset(null);const r=e.getBoundingClientRect(),s=$('#gl').getBoundingClientRect();kit.setInset({x:r.left-s.left,y:s.bottom-r.bottom,w:r.width,h:r.height})}
{const ro=new ResizeObserver(()=>{insetSync();if(INK.on)inkSize()});ro.observe($('#stage'));ro.observe($('#gl'))}
const SWOK='serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost')&&!/claude/.test(location.hostname);
const swReg=SWOK?navigator.serviceWorker.register('sw.js').catch(()=>null):null;
async function offline(){const reg=await Promise.race([Promise.resolve(swReg).then(r=>r&&navigator.serviceWorker.ready),new Promise(r=>setTimeout(()=>r(null),12000))]);if(!reg||!reg.active)throw Error('offline');const css=await fetch('../fonts/fonts.css').then(r=>r.text()),urls=[...new Set([...css.matchAll(/url\(([^)]+)\)/g)].map(m=>new URL(m[1].replace(/['"]/g,''),new URL('../fonts/',location.href)).href))];
 Object.keys(SKINS).forEach(k=>urls.push(new URL('img/sk-'+k+'.webp',location.href).href));if(!/^https?:/.test(QRSRC))urls.push(new URL(QRSRC,location.href).href);
 return new Promise((res,rej)=>{const h=e=>{if(e.data&&e.data.t==='done'){navigator.serviceWorker.removeEventListener('message',h);res(e.data)}};navigator.serviceWorker.addEventListener('message',h);reg.active.postMessage({t:'all',urls});setTimeout(()=>{navigator.serviceWorker.removeEventListener('message',h);rej(0)},90000)})}


/* ── اكتب السؤال ── */
const AK={txt:LS.get('ask','')},askOp=()=>B.ops[0]&&B.ops[0].t==='ask'?B.ops[0]:null,cmU=()=>{const o=askOp();return o&&/cm|سم/i.test(o.text)?'cm':''};
const askVal=(x,u)=>u==='°'?nf(x,2)+'°':nf(x,3)+(cmU()?' cm'+(u||''):u?' وحدة'+u:'');
function askHTML(){const o=askOp(),A=o&&ask(o.text),t=AK.txt||(o&&o.text)||'';let h=`<section class="askb"><label for="askT"><b>اكتب السؤال</b> كما في الكتاب أو الملزمة، والبرنامج يبني شكله بمقاساته ويحسب المطلوب.</label>
 <textarea id="askT" placeholder="مثال: في المثلث ABC ، ∠A = 30° ، AB = 10 cm ، والعمود BD على مستوي المثلث طوله 5 cm . جد قياس الزاوية الزوجية D-AC-B">${esc(t)}</textarea>
 <div class="sym" aria-label="رموز">${['⊥','∥','∈','⊂','∩','∠','°','√','′'].map(c=>`<button data-sym="${c}" aria-label="أدخل ${c}">${c}</button>`).join('')}</div>
 <div class="gor"><button class="tb pri go" data-ask="go">ابنِ الشكل</button>${o?`<button class="tb" data-b="undo" ${B.hist.length?'':'disabled'}>تراجع</button>`:''}</div>
 <div class="tplr" role="group" aria-label="مسائل للتجربة"><span>جرّب</span>${SAMPLES.map((x,i)=>`<button class="chip" data-smp="${i}">${esc(x.n)}</button>`).join('')}</div>`;
 if(!A)return h+'</section>';
 const V=(c,b,p)=>`<div class="verd ${c}" role="status"><b>${b}</b>${p||''}</div>`,rq=A.p.req,fnd=A.st==='ok'?rq.map((q,i)=>[q,A.res[i]]).filter(x=>!x[0].v):[],und=fnd.filter(x=>!x[1].det&&!x[1].two),two=fnd.filter(x=>x[1].two);
 if(A.p.unread.length)h+=V('mb','كلمات لم يفهمها البرنامج',`<p>${A.p.unread.map(w=>'«'+esc(w)+'»').join('، ')}. إن كان فيها معطى فاكتبه برمز، مثل <span dir="ltr">AB ⊥ (X)</span>، ثم ابنِ الشكل من جديد. المتباينات والحجوم والمساحات المعطاة غير مدعومة بعد.</p>`);
 if(A.p.notes.length)h+=V('mb','يحتاج توضيحاً',A.p.notes.map(n=>'<p>'+tx(n)+'</p>').join(''));
 if(A.st==='bad')h+=V('no','المعطيات متناقضة',`<p>لا يوجد شكل يحققها كلها معاً.${A.bad.length?' يصير الشكل ممكناً إذا غيّرت واحداً من المعطيات المؤطّرة تحت.':''}</p>`);
 else if(A.st!=='ok')h+=V('no','لم يُبنَ شكل',`<p>اكتب أسماء النقاط بحروف إنكليزية كبيرة، والمستوي بين قوسين مثل <span dir="ltr">(X)</span> أو <span dir="ltr">(ABC)</span>.</p>`);
 else if(und.length)h+=V('mb','المعطيات ناقصة',`<p>${und.map(([q,r])=>tx(q.lab)+' يتغيّر من شكل إلى آخر مع بقاء المعطيات نفسها (ظهر مثلاً '+[r.all[0],r.all[r.all.length-1]].map(x=>'<span dir="ltr">'+esc(nf(x,2)+(q.u==='°'?'°':''))+'</span>').join(' و ')+')').join('، ')}. أضف معطى آخر ليصير له جواب واحد.</p>`);
 else if(two.length)h+=V('mb','للمطلوب جوابان',`<p>المعطيات تسمح بوضعيتين مختلفتين. المعروضة هي التي تكون فيها النقاط في جهة واحدة من المستوي إن أمكن.</p>`);
 else if(fnd.length)h+=V('ok','المعطيات كافية','<p>للمطلوب جواب واحد'+(A.p.unread.length?' حسب المعطيات المقروءة':'')+'، والشكل مرسوم بالمقاسات نفسها.</p>');
 else if(!rq.length)h+=V('mb','لم يُذكر مطلوب','<p>الشكل جاهز. أضف في آخر السؤال «جد …» أو «برهن أن …» ليحسبه البرنامج.</p>');
 if(A.assume.length)h+=`<p class="hint">فُرض أن ${A.assume.map(a=>tx('$'+a.p.replace(/'/g,'′')+'$')).join(' و ')} أثر العمود في المستوي لأن السؤال لم يذكره.</p>`;
 h+=`<h2>المعطيات كما فهمها</h2><ul class="gvs">${A.p.giv.map(g=>`<li class="${A.bad.includes(g.i)?'cf':''}"><span>${tx(g.lab)}</span>${g.t!=null?`<span class="nrow"><button data-an="${g.k},-1" aria-label="أنقص">−</button><input inputmode="decimal" data-ann="${g.k}" value="${esc(g.t)}" aria-label="${esc(g.lab.replace(/\$/g,''))}"><button data-an="${g.k},1" aria-label="زد">+</button></span>`:''}</li>`).join('')}</ul>`;
 if(A.st==='ok'&&rq.length)h+=`<h2>المطلوب</h2><div class="rqs">${rq.map((q,i)=>{const r=A.res[i],S=A.sol[i],on=o.sol===i;
   if(q.v)return `<div class="rq"><div><span>${tx(q.lab)}</span>${on||AK.rv&&AK.rv[i]?`<b class="fb ${r.ok?'ok':'no'}">${r.ok?'متحقق':A.p.unread.length?'غير محسوم':r.some?'لا يتحقق دائماً':'غير متحقق'}</b>`:`<button class="tb" data-av="${i}">تحقّق</button>`}</div>${AK.rv&&AK.rv[i]?`<p class="hint">${r.ok?`صحيح في ${r.n} وضعيات مختلفة تحقق المعطيات نفسها. هذا تحقق بالحساب وليس برهاناً: البرهان بخطواته يُكتب من المبرهنات الظاهرة على الشكل.`:A.p.unread.length?'في السؤال كلمات لم يفهمها البرنامج، وقد يكون فيها المعطى الذي يجعل المطلوب صحيحاً. راجعها أولاً.':'وُجدت وضعية تحقق المعطيات ولا يصح فيها المطلوب. قد يكون السؤال حذف شرطاً يُفهم من الشكل، مثل أن المستويين مختلفان.'}</p>`:''}</div>`;
   return `<div class="rq"><div><span>${tx(q.lab)}</span>${!S?'<span class="hint">غير محدد</span>':on?`<span class="an">${esc(askVal(r.v,q.u))}${q.u!=='°'&&surd(r.v)?`<small>= ${esc(surd(r.v))}</small>`:''}</span>`:`<button class="tb pri" data-asol="${i}">أظهر الجواب</button>`}</div>${on?`${r.two?`<p class="hint">الجواب الآخر: <span dir="ltr">${esc(askVal(r.all.find(z=>Math.abs(z-r.v)>1e-3),q.u))}</span></p>`:''}<ol>${S.steps.map(s=>'<li>'+tx(s)+'</li>').join('')}</ol><div class="rowb"><button class="tb" data-asol="-1">أخفِ الجواب</button></div>`:''}</div>`}).join('')}</div>`;
 return h+'</section>'}
function askSay(){const o=askOp(),A=ask(o.text);if(A.st!=='ok'||!A.p.req.length)return '';return `<div class="asay">${A.p.req.map((q,i)=>{const r=A.res[i],on=o.sol===i;return `<div><span>${tx(q.lab)}</span>${q.v?(AK.rv&&AK.rv[i]?`<b>${r.ok?'متحقق':A.p.unread.length?'غير محسوم':'لا يتحقق دائماً'}</b>`:`<button class="chip" data-av="${i}">تحقّق</button>`):!A.sol[i]?'<small>المعطيات ناقصة</small>':on?`<b class="num" dir="ltr">${esc(askVal(r.v,q.u))}</b>`:`<button class="chip" data-asol="${i}">أظهر الجواب</button>`}</div>${on?`<ol>${A.sol[i].steps.map(x=>'<li>'+tx(x)+'</li>').join('')}</ol>`:''}`}).join('')}</div>`}
$('#say').addEventListener('click',e=>{const t=e.target.closest('[data-asol],[data-av]');if(!t)return;if(t.dataset.av!=null)AK.rv={...(AK.rv||{}),[t.dataset.av]:1};else askSet(askOp().text,+t.dataset.asol);renderBuilder();draw()});
function askSet(t,sol){const o={t:'ask',text:t};if(sol!=null&&sol>=0)o.sol=sol;const keep=askOp()?B.ops.slice(1):[];B.ops=[o,...(askOp()&&askOp().text===t?keep:[])];B.tool=null;B.hsel=[];B.upto=null;bCommit();B.res=evalOps(B.ops)}
function askGo(t,fresh=true){t=(t||'').trim();if(!t)return toast('اكتب السؤال أولاً');AK.txt=t;AK.rv={};LS.set('ask',t);askSet(t);if(kit&&fresh)kit.resetView();renderBuilder();renderStage();draw();const v=$('.verd');if(v&&fresh)v.scrollIntoView({block:'nearest'})}
function openAsk(){if(st.mode!=='build')openBuild();const e=$('#askT');$('#panel').scrollTop=0;if(e&&!askOp())e.focus({preventScroll:true})}
function askNum(k,v,keep){const o=askOp();if(!o||!String(v).trim()||!/^(\d+(\.\d+)?)?(√\d+(\.\d+)?)?(\/\d+)?$/.test(String(v).replace(/\s/g,'')))return;const s=o.sol,t=setNum(o.text,k,v);AK.txt=t;LS.set('ask',t);const op={t:'ask',text:t};if(s!=null)op.sol=s;B.ops=[op,...B.ops.slice(1)];B.res=evalOps(B.ops);LS.set('b',B.ops);draw();clearTimeout(AK.tm);AK.tm=setTimeout(()=>{bCommit();const a=document.activeElement,f=a&&a.dataset&&a.dataset.ann,sc=$('#panel').scrollTop;renderBuilder();$('#panel').scrollTop=sc;if(f!=null){const n=document.querySelector(`[data-ann="${f}"]`);if(n){n.focus({preventScroll:true});n.setSelectionRange(n.value.length,n.value.length)}}},keep?0:350)}
$('#panel').addEventListener('input',e=>{if(e.target.id==='askT'){AK.txt=e.target.value;LS.set('ask',AK.txt)}else if(e.target.dataset.ann!=null)askNum(+e.target.dataset.ann,e.target.value)});
$('#panel').addEventListener('keydown',e=>{if(e.target.id==='askT'&&e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();askGo(e.target.value)}});
$('#panel').addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
 if(d.ask==='go')askGo($('#askT').value);
 else if(d.smp!=null)askGo(SAMPLES[+d.smp].t);
 else if(d.sym){const a=$('#askT'),i=a.selectionStart,j=a.selectionEnd;a.value=a.value.slice(0,i)+d.sym+a.value.slice(j);a.focus();a.selectionStart=a.selectionEnd=i+1;AK.txt=a.value;LS.set('ask',AK.txt)}
 else if(d.an){const [k,s]=d.an.split(',').map(Number),n=document.querySelector(`[data-ann="${k}"]`),x=parseFloat(n.value);if(!/^\d+(\.\d+)?$/.test(n.value.trim()))return toast('اكتب القيمة الجديدة في الخانة');const v=Math.max(1,+(x+s).toFixed(4));n.value=v;askNum(k,v,1)}
 else if(d.av){AK.rv={...(AK.rv||{}),[d.av]:1};const sc=$('#panel').scrollTop;renderBuilder();$('#panel').scrollTop=sc;draw()}
 else if(d.asol!=null){const i=+d.asol,sc=$('#panel').scrollTop;askSet(askOp().text,i<0?null:i);renderBuilder();$('#panel').scrollTop=sc;draw()}});

/* ── الأحداث ── */
$('#panel').addEventListener('input',e=>{const t=e.target;if(t.dataset.p)setPar(t.dataset.p,+t.value);else if(t.dataset.f){B.form[t.dataset.f]=t.type==='text'?t.value.trim():t.value}
 else if(t.dataset.op){const [i,k]=t.dataset.op.split(',');const x=parseFloat(t.value);if(isFinite(x)){B.ops[i][k]=x;LS.set('b',B.ops);B.res=evalOps(B.ops);draw();clearTimeout(B.tm);B.tm=setTimeout(()=>{bCommit();if(st.mode!=='build')return;const a=document.activeElement,key=a&&a.dataset.op;renderBuilder();if(key){const n=document.querySelector(`[data-op="${key}"]`);n&&n.focus()}},350)}}});
$('#panel').addEventListener('change',e=>{if(e.target.id==='tpl'&&e.target.value){const t=TEMPLATES.find(x=>x.id===e.target.value);B.ops=JSON.parse(JSON.stringify(t.ops));B.tool=null;bCommit();B.res=evalOps(B.ops);if(kit)kit.resetView();renderBuilder();draw();toast(t.s+' · «تراجع» يعيد شكلك السابق')}
 if(e.target.id==='lImp'&&e.target.files[0])e.target.files[0].text().then(x=>{const r=lsnMerge(JSON.parse(x));openLsn();toast(r.n?'أضيفت '+r.n+' حصة':'لا جديد في الملف')}).catch(()=>toast('الملف غير صالح'))});
$('#sheet').addEventListener('change',e=>{if(e.target.id==='lImp'&&e.target.files[0])e.target.files[0].text().then(x=>{const r=lsnMerge(JSON.parse(x));openLsn();toast(r.n?'أضيفت '+r.n+' حصة':'لا جديد في الملف')}).catch(()=>toast('الملف غير صالح'))});
$('#panel').addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('mnl'))B.mnl=e.target.open;else if(e.target.classList&&e.target.classList.contains('shr'))B.shr=e.target.open},true);
$('#panel').addEventListener('click',e=>{const t=e.target.closest('button,li[data-step]');if(!t)return;const d=t.dataset;
 if(d.tpl){const q=TEMPLATES.find(x=>x.id===d.tpl);if(!q)return;B.ops=JSON.parse(JSON.stringify(q.ops));B.tool=null;bCommit();B.res=evalOps(B.ops);if(kit)kit.resetView();renderBuilder();renderStage();draw();toast(q.n+' · «تراجع» يرجّع شكلك السابق');return}
 if(d.pd||d.pi){const k=d.pd||d.pi,p=st.it.par[k];setPar(k,st.v[k]+(d.pi?1:-1)*p.step)}
 else if(d.k){const box=t.closest('.qz'),n=+box.dataset.q;if(st.qa[n])return;const ok=d.k===st.it.steps[n-1].why;if(ok){box.querySelectorAll('button').forEach(b=>{b.disabled=true});st.qa[n]=true;st.qr[n]=st.qm[n]?0:1;if(!st.qm[n])st.score++;t.classList.add('yes');toast('صحيح');const it0=st.it;setTimeout(()=>{if(st.mode==='item'&&st.it===it0&&st.quiz)renderSteps()},500)}else{st.qm[n]=1;(st.qx[n]=st.qx[n]||[]).push(d.k);t.classList.add('no');t.disabled=true;const cb=box.querySelector('.cndb');if(cb)cb.hidden=false}}
 else if(t.id==='practiceB'){const v=otherValues(st.it,st.v);if(!Object.keys(v).some(k=>v[k]!==st.v[k]))return toast('هذه القيم معروضة الآن');stopPlay();st.v=v;st.step=0;st.mpts=[];st.measure=false;st.resume=null;inkClear();savePos();draw();renderPanel();renderStage();$('#panel').scrollTop=0;toast('أعداد جديدة: ابدأ الحل من أوله')}
 else if(t.id==='pReset'){st.v=defaults(st.it);st.parSig='';savePos();clearAns();draw();renderSay0();renderSteps();renderPar();renderMeas();renderMtool()}
 else if(t.id==='rsGo'){if(st.quiz||st.ord)return;const p=st.resume,it=st.it;st.resume=null;for(const k in it.par||{})if(p.v&&isFinite(p.v[k]))st.v[k]=Math.max(it.par[k].min,Math.min(it.par[k].max,+p.v[k]));st.step=Math.max(0,Math.min((it.steps||[]).length,p.s|0));draw();renderPanel();renderStage()}
 else if(t.id==='veil'){st.veil=!st.veil;LS.set('veil',st.veil?1:0);t.setAttribute('aria-pressed',st.veil);renderSteps();toast(st.veil?'الخطوات القادمة مخفية: تظهر واحدة واحدة مع «التالي»':'تظهر كل الخطوات')}
 else if(t.id==='ordB'){stopPlay();st.resume=null;if(st.ord)st.ord=null;else{const n=st.it.steps.length,pm=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.random()*(i+1)|0;[pm[i],pm[j]]=[pm[j],pm[i]]}st.quiz=false;st.ord={perm:pm,done:0,miss:0};st.step=0;draw();renderStage();toast('اختر خطوات البرهان بترتيبها الصحيح')}renderPanel()}
 else if(d.ord!=null){const o=st.ord,i=+d.ord;if(i===o.done){o.done++;o.go=1;setStep(o.done);o.go=0;renderSteps()}else{o.miss++;t.classList.add('no');t.disabled=true}}
 else if(t.id==='lnk')copyUrl(posUrl(),'نُسخ الرابط: يفتح على هذا البند والخطوة والقيم')
 else if(t.id==='qrPos')showQR(posUrl(),'يفتح هذا البند على الخطوة والقيم الحالية.')
 else if(t.id==='shotGo'||d.b==='shot')openShot()
 else if(d.note)noteTap(d.note)
 else if(d.pgo!=null){const g=+d.pgo;g?present(B.upto+g,g>0):present(null)}
 else if(d.pk)present(+d.pk,+d.pk===B.upto+1)
 else if(d.b==='present')present(1)
 else if(d.b==='qr')showQR(shapeUrl(),'يفتح هذا الشكل في المُنشئ'+(B.upto!=null?' بعرض الخطوات.':'.'))
 else if(t.id==='qz'){stopPlay();st.ord=null;st.resume=null;st.quiz=!st.quiz;st.mpts=[];st.measure=false;st.qa={};st.qr={};st.qm={};st.qc={};st.qx={};st.score=0;t.setAttribute('aria-pressed',st.quiz);if(st.quiz){setStep(0,false);toast('اختر سبب كل خطوة قبل أن تنتقل')}renderPanel();renderStage()}
 else if(d.cond){st.qc[+d.cond]=1;renderSteps();blinkHi()}
 else if(d.rv){setStep(+d.rv,false);const li=document.querySelector('#pSteps li.cur');li&&li.scrollIntoView({block:'nearest'});blinkHi()}
 else if(d.step)setStep(+d.step,true)
 else if(t.id==='aGo'){const ps=aParts(st.it);let okN=0,bad=0,inv=0,wu=0;ps.forEach((p,i)=>{const inp=document.querySelector(`[data-ai="${i}"]`),f=document.querySelector(`[data-af="${i}"]`),x=parseAns(inp.value),a=p.val(st.fig.P,st.v),un=ansUnit(inp.value);if(!inp.value.trim()){f.className='fb';f.textContent='';return}
   if(!isFinite(x)){f.className='fb no';f.textContent='؟';inv++}else if(un&&['°','cm','cm²','cm³'].includes(p.u)&&un!==p.u){f.className='fb no';f.textContent='الوحدة؟';wu++}else if(Math.abs(x-a)<=(p.tol||.05)){f.className='fb ok';f.textContent='✓';okN++}else{f.className='fb no';f.textContent='✗';bad++}});
  const fb=$('#aFb');fb.className='fb '+(okN===ps.length?'ok':'no');fb.textContent=okN===ps.length?(ps.length>1?'كل المطلوب صحيح':'صحيح'):inv?'اكتب عدداً فقط، مثل 10.39 أو 6√3 أو 45/2 أو 2π':wu?'راجع الوحدة: الطول cm والمساحة cm² والحجم cm³ والزاوية °':bad?'ليس بعد. تابع الخطوات ثم أعد الحساب.':ps.length>1?`أجبت ${okN} من ${ps.length}`:'اكتب جوابك';if(okN===ps.length)markDone()}
 else if(d.ins){const i=document.querySelector(`[data-ai="${st.aFi||0}"]`);if(i){i.value+=d.ins;i.focus()}}
 else if(d.grp){B.grp=d.grp;B.tool=null;renderBuilder();draw()}else if(d.tool)selTool(B.tool&&B.tool.t===d.tool?null:d.tool)
 else if(d.slot){B.slot=d.slot;renderBuilder()}else if(d.pt)pick(d.pt)
 else if(d.pl){const [k,n]=d.pl.split(',');B.form[k]=n;renderBuilder()}
 else if(d.fs){const [k,s]=d.fs.split(','),f=B.tool.f.find(x=>x[0]===k),stp=/°/.test(f[3]||'')?5:.5;B.form[k]=+((parseFloat(B.form[k])||0)+s*stp).toFixed(4);renderBuilder()}
 else if(d.b==='add')addOp()
 else if(d.b==='undo')bUndo()
 else if(d.b==='redo'){if(B.redo.length){B.hist.push(B.cur);bGo(B.redo.pop())}}
 else if(d.b==='start'){if(B.cur!==B.start){B.hist.push(B.cur);B.redo=[];bGo(B.start);toast('عاد الشكل كما كان عند فتح المختبر')}}
 else if(d.b==='cont'){const k=B.upto;if(k==null)return;present(null);B.ops=B.ops.slice(0,k);bCommit();B.res=evalOps(B.ops);renderBuilder();renderStage();draw();toast('تتابع الرسم من الخطوة '+k+'. «تراجع» يرجّع ما حُذف بعدها')}
 else if(d.b==='share')copyUrl(shapeUrl(),'نُسخ رابط هذا الشكل')
 else if(d.del){B.ops.splice(+d.del,1);bCommit();B.res=evalOps(B.ops);renderBuilder();draw()}});
$('#stage').addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;if(d.cx)return cxDo(d.cx);if(d.pop){st.pop=st.pop===d.pop?null:d.pop;renderStage();return}
 if(d.tg==='why'){st.rwhy=!st.rwhy;renderStage();return}if(d.tg==='rpanel'){st.rp=!st.rp;document.documentElement.classList.toggle('rp',st.rp);renderStage();setTimeout(()=>kit&&kit.resize(),60);return}if(d.tg==='roomx'){setRoom(false);return}
 if(d.go)stopPlay();if(d.view){const [a,b,o]=d.view.split(',');st.view=[+a,+b];kit?kit.view(+a,+b,true,o==='1'):svgDraw()}else if(d.go)setStep(st.step+ +d.go)
 else if(d.tg==='labels'){st.labels=!st.labels;kit?kit.setLabels(st.labels):svgDraw();renderStage()}else if(d.tg==='measure'){st.measure=!st.measure;st.mpts=[];renderStage();draw()}
 else if(d.hand){B.hand=d.hand;B.once=0;B.cx=null;B.hsel=[];if(d.hand!=='move'&&B.tool){B.tool=null;renderBuilder()}renderStage();draw();toast(HINT[d.hand])}
 else if(d.ht){if(d.ht==='auto'&&askOp()){AK.all=!AK.all;B.auto=true}else B[d.ht]=!B[d.ht];renderStage();draw();if(d.ht==='auto')renderBuilder()}
 else if(d.tg==='pen')setPen(!INK.on)
 else if(d.tg==='lock'){st.lock=!st.lock;kit&&kit.lock(st.lock);renderStage();toast(st.lock?'المنظر مقفل: اللمس لا يدوّر الشكل':'المنظر حر: اسحب لتدوير الشكل')}
 else if(d.tg==='present')present(B.upto==null?1:null)
 else if(d.pgo!=null){const g=+d.pgo;g?present(B.upto+g,g>0):present(null)}
 else if(d.note)noteTap(d.note)
 else if(d.tg==='inset'){st.inset=!st.inset;insetSync();renderStage()}
 else if(d.ic){INK.col=d.ic;document.querySelectorAll('#inkbar [data-ic]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ic===INK.col))}else if('iu' in d){INK.st.pop();inkDraw()}else if('ix' in d)inkClear();else if('ioff' in d)setPen(false)
 else if(d.tg==='spin'){st.spin=!st.spin;kit&&kit.spin(st.spin);renderStage()}
 else if('play' in d){st.play?stopPlay():startPlay();renderStage()}
 else if(d.lgo){openLesson(st.li+ +d.lgo)}else if('lx' in d){st.li=null;renderLsn()}});
$('#stage').addEventListener('click',e=>{const t=e.target.closest('button');if(st.pop&&!(t&&t.dataset.pop)){st.pop=null;renderStage()}});
$('#toast').addEventListener('click',e=>{const b=e.target.closest('[data-ta]');if(!b)return;const f=toastAct.f&&toastAct.f[+b.dataset.ta];$('#toast').classList.remove('on','act');clearTimeout(toast.t);f&&f()});
$('#bCat').onclick=openCat;$('#bLsn').onclick=openLsn;
const tPop=v=>{const p=$('#tPop'),b=$('#bMore');p.hidden=!v;b.setAttribute('aria-expanded',!!v);if(v){const r=b.getBoundingClientRect();p.style.top=(r.bottom+6)+'px';p.style.left=Math.max(8,Math.min(r.left,innerWidth-p.offsetWidth-8))+'px'}};
$('#bMore').onclick=e=>{e.stopPropagation();tPop($('#tPop').hidden)};document.addEventListener('click',e=>{if(!$('#tPop').hidden&&!e.target.closest('#bMore'))tPop(false)});
$('#bWs').onclick=()=>openWs();$('#bHelp').onclick=()=>openHelp();
function openHelp(){sheet(`<header><h2>طريقة الاستعمال</h2><span style="margin-inline-start:auto"></span><button class="tb" data-close>إغلاق</button></header>
 <ol class="help"><li><b>اختر درساً</b>التعاريف والمبرهنات والأمثلة والتمارين مرتبة كما في الكتاب، مع بحث.</li><li><b>اشرح خطوة خطوة</b>«ابدأ الحل» ثم «التالي» تحت الشكل. كل خطوة تظهر بسببها، والشكل يُكمل نفسه.</li><li><b>غيّر الأعداد</b>حرّك المنزلقات في اللوحة فتتغيّر القياسات والحل معها. «أعد القيم الأصلية» يرجّع أعداد الكتاب.</li><li><b>دوّر الشكل</b>اسحبه بإصبعك. «المنظر» يعطيك الأمامي والجانبي ومن الأعلى، و«قياس» يقيس بين أي نقطتين تلمسهما.</li><li><b>اكتب السؤال</b>اكتب نص المسألة فيُبنى شكلها بمقاساته، ويظهر هل المعطيات كافية، وتُخفى الأجوبة حتى تطلبها. غيّر أي رقم فيتغيّر الشكل والجواب.</li><li><b>ارسم شكلاً</b>شريط الأدوات تحت الشكل: نقطة، وصل، عمود، مستوٍ. أو المس أي نقطة فتظهر أدواتها بجوارها. البرنامج يتعرّف على الزوايا والمبرهنات وحده.</li><li><b>اختبر نفسك</b>يُسأل الطالب عن سبب كل خطوة. بعد أول اختيار خاطئ يظهر «أرني الشرط»: تلميح بما يبحث عنه في الشكل دون ذكر اسم المبرهنة.</li><li><b>اعرض للصف</b>الشكل يملأ الشاشة بخط كبير وأزرار كبيرة: السابق، التالي، أظهر السبب، قلم.</li><li><b>احفظ حصتك</b>من «حصصي» تحفظ الموضع باسم، وتفتحه في الصف بضغطة أو برمز QR للواجب.</li></ol>`)}
$('#sheet').addEventListener('input',e=>{if(e.target.id!=='catQ')return;const q=e.target.value.trim();document.querySelectorAll('#sheetIn .sec').forEach(sec=>{let n=0;sec.querySelectorAll('.it').forEach(b=>{const h=q&&!q.split(/\s+/).every(w=>(b.dataset.q||b.textContent).includes(w));b.hidden=h;if(!h)n++});sec.hidden=!n})});
$('#panel').addEventListener('focusin',e=>{if(e.target.dataset&&e.target.dataset.ai!=null)st.aFi=+e.target.dataset.ai});$('#bSkin').onclick=openSkins;$('#bRoom').onclick=()=>setRoom(!st.room);
$('#bAsk').onclick=openAsk;
$('#bBuild').onclick=()=>st.mode==='build'?openItem(LS.get('last','d1')):openBuild();
$('#bFull').onclick=()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen().catch(()=>toast('ملء الشاشة غير متاح هنا'))};
$('#sheet').addEventListener('click',e=>{const t=e.target.closest('button');if(e.target.id==='sheet'||(t&&'close' in t.dataset))return closeSheet();if(!t)return;const d=t.dataset;
 if(d.item){closeSheet();LS.set('last',d.item);openItem(d.item)}else if('openAsk' in d){closeSheet();openAsk()}else if('openBuild' in d){closeSheet();openBuild()}
 else if('wsOpen' in d)openWs()
 else if(d.wsall){const b=[...document.querySelectorAll(`[data-ws][data-sec="${d.wsall}"]`)],on=b.some(x=>!x.checked);b.forEach(x=>x.checked=on)}
 else if(d.wsgo){const ids=[...document.querySelectorAll('[data-ws]:checked')].map(x=>x.dataset.ws);ids.length?showPrint(ids,d.wsgo==='key',{ab:$('#wsAB').checked,marks:Math.max(0,Math.round(+$('#wsM').value||0)),title:$('#wsT').value.trim()||'ورقة عمل'}):toast('اختر مسألة واحدة على الأقل')}
 else if(d.lsn){closeSheet();openLesson(+d.lsn)}
 else if(d.ldel){const cur=st.li!=null?LSN[st.li]:null;LSN.splice(+d.ldel,1);LS.set('lessons',LSN);st.li=cur&&LSN.includes(cur)?LSN.indexOf(cur):null;renderLsn();openLsn()}
 else if(d.lup){const i=+d.lup;if(i>0){const cur=st.li!=null?LSN[st.li]:null;[LSN[i-1],LSN[i]]=[LSN[i],LSN[i-1]];LS.set('lessons',LSN);if(cur)st.li=LSN.indexOf(cur);renderLsn();openLsn()}}
 else if(t.id==='lSave'){const n=$('#lName').value.trim()||'حصة '+(LSN.length+1);LSN.push({n,...curPos()});LS.set('lessons',LSN);st.li=LSN.length-1;openLsn();renderLsn();toast('حُفظت الحصة')}
 else if(t.id==='lFile'){if(!LSN.length)return toast('لا توجد حصص محفوظة بعد');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(LSN)],{type:'application/json'}));a.download='hisas-handasa.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
 else if(t.id==='offGo'){const s=$('#offSt');s.className='fb';s.textContent='جارٍ الحفظ…';offline().then(r=>{s.className='fb '+(r.ok===r.n?'ok':'no');s.textContent=r.ok===r.n?'جاهز دون اتصال ('+r.n+' ملفاً)':'حُفظ '+r.ok+' من '+r.n+'. أعد المحاولة والشبكة أقوى.';if(r.ok===r.n)LS.set('off',1)}).catch(()=>{s.className='fb no';s.textContent='تعذّر الحفظ على هذا المتصفح'})}
 else if(t.id==='lLink'){if(!LSN.length)return toast('لا توجد حصص محفوظة بعد');copyUrl(lsnUrl(LSN),'نُسخ رابط الحصص: افتحه على جهاز الصف')}
 else if(t.id==='lQr'){if(!LSN.length)return toast('لا توجد حصص محفوظة بعد');showQR(lsnUrl(LSN),'يضيف حصصك كلها ('+LSN.length+') إلى الجهاز الذي يمسحه.')}
 else if(d.lqr){const L=LSN[+d.lqr];L&&showQR(lsnUrl([L]),'واجب: «'+L.n+'». يفتح عند الطالب بالقيم والخطوة التي حفظتها.')}
 else if(t.id==='qrCopy')copyUrl(st.qrUrl,'نُسخ الرابط')
 else if(t.id==='qrBig'||t.id==='qrBig2'){const q=$('#qrBig');q&&q.classList.toggle('big')}
 else if(t.id==='shPng')svgPng(st.shot).then(b=>{dl(b,shotName()+'.png');toast('نُزّلت الصورة')},()=>toast('تعذّر تحويل الصورة على هذا المتصفح: جرّب SVG'))
 else if(t.id==='shSvg'){dl(new Blob([st.shot],{type:'image/svg+xml'}),shotName()+'.svg');toast('نُزّل الرسم المتجهي')}
 else if(t.id==='shCopy')svgPng(st.shot,1600).then(b=>navigator.clipboard.write([new ClipboardItem({'image/png':b})])).then(()=>toast('نُسخت الصورة: الصقها في ملفك'),()=>toast('النسخ غير متاح هنا: نزّل PNG'))
 else if(d.skin){setSkin(d.skin);document.querySelectorAll('.sk').forEach(b=>b.setAttribute('aria-pressed',b.dataset.skin===d.skin))}
 else if(t.id==='tSave'){APP&&APP.setTeacher($('#tName').value.trim().slice(0,40))}
 else if(t.id==='tCopy'){const n=$('#tName').value.trim(),u=base()+'?skin='+st.skin+(n?'&n='+encodeURIComponent(n)+'&t='+encodeURIComponent(n.replace(/\s+/g,'-')):'');$('#tUrl').textContent=u;navigator.clipboard&&navigator.clipboard.writeText(u).then(()=>toast('نُسخ الرابط'),()=>{})}});
$('#gl').addEventListener('pointerup',e=>{st.tap=[e.clientX,e.clientY]},true);$('#gl').addEventListener('pointerdown',()=>{if(B.cx)closeCx()},true);
addEventListener('keydown',e=>{if(e.target.matches('input,select,textarea'))return;if(e.key==='Escape'){closeSheet();closeCx();tPop(false);if(st.pop){st.pop=null;renderStage()}return}
 if($('#sheet').classList.contains('on')||$('#print')||!$('#tPop').hidden||st.pop||(e.key===' '&&e.target.closest('button,summary,a')))return;if(e.target.matches&&e.target.matches('li[data-step]')&&[' ','Enter'].includes(e.key)){e.preventDefault();e.target.click();return}
 if(st.mode==='build'&&B.upto!=null){if(['ArrowLeft','PageDown',' '].includes(e.key)){e.preventDefault();if(B.upto<pN())present(B.upto+1,true)}else if(['ArrowRight','PageUp'].includes(e.key)){e.preventDefault();if(B.upto>1)present(B.upto-1)}return}if(st.mode!=='item')return;
 if(['ArrowLeft','PageDown',' '].includes(e.key)){e.preventDefault();setStep(st.step+1)}else if(['ArrowRight','PageUp'].includes(e.key)){e.preventDefault();setStep(st.step-1)}});

/* ── الإقلاع ── */
setSkin(Q.get('skin')||LS.get('skin',Q.get('dskin')||'layl'),false);
let hw=-1;if(location.hash.startsWith('#L=')){try{const r=lsnMerge(dec(location.hash.slice(3)));hw=r.first;history.replaceState(null,'',location.pathname+location.search);setTimeout(()=>toast(r.n?'أضيفت '+r.n+' حصة إلى «حصصي»':'الحصص موجودة مسبقاً'),700)}catch{}}
if(location.hash.startsWith('#b=')){try{const o=dec(location.hash.slice(3));if(Array.isArray(o)&&o.length<400)B.ops=o}catch{}}
try{kit=makeKit($('#gl'));kit.setTheme(SKINS[st.skin].t);kit.onPick=pick;kit.onTap=handTap;kit.drag={can:n=>st.mode==='build'&&B.hand==='move'&&B.upto==null&&canDrag(n),move:(n,r)=>{B.pend=[n,r];if(!B.raf)B.raf=requestAnimationFrame(()=>{B.raf=0;dragTo(...B.pend)})},end:()=>{if(B.raf){cancelAnimationFrame(B.raf);B.raf=0;if(B.pend)dragTo(...B.pend)}B.pend=null;B.drag=0;bCommit();renderBuilder();draw();$('#toast').classList.remove('on')}};$('#boot').remove()}catch(err){kit=null;$('#gl').innerHTML='<svg id="fb" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="رسم مبسّط للشكل"></svg><p class="fbn">هذا الجهاز لا يشغّل العرض ثلاثي الأبعاد، فعُرض الشكل برسم مبسّط ثابت. الخطوات والقياسات تعمل كاملة.</p>';$('#gl').addEventListener('click',e=>{const n=e.target.dataset&&e.target.dataset.n;if(n)pick(n)});console.warn('WebGL unavailable',err)}
if(Q.get('b')==='1'||location.hash.startsWith('#b=')){openBuild();if(parseInt(Q.get('p'))>0)present(parseInt(Q.get('p')))}else{openItem(Q.get('i')||LS.get('last','d1'),false);
 if(Q.get('v'))try{const o=dec(Q.get('v'));for(const k in st.it.par||{})if(isFinite(o[k]))st.v[k]=Math.max(st.it.par[k].min,Math.min(st.it.par[k].max,+o[k]))}catch{}
 if(Q.get('v')||Q.get('s')){st.resume=null;st.step=Math.max(0,Math.min((st.it.steps||[]).length,parseInt(Q.get('s'))||0));draw();renderPanel();renderStage()}}
if(Q.get('room')==='1')setRoom(true);
if(Q.get('demo')==='1')showDemo();
B.cur=B.start=JSON.stringify(B.ops);if(hw>=0)openLesson(hw);
window.GEO={ask,askGo,openAsk,st,B,kit,openItem,openBuild,setStep,setSkin,setRoom,ALL,parseAns,get LSN(){return LSN},present,variant,figSVG,showQR};
