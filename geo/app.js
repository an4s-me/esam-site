/* واجهة مختبر الهندسة الفضائية: الفهرس، لوحة البرهان، مشغّل الخطوات، المُنشئ الحر، المظاهر وعرض الصف. */
import {ALL,SECS,REASON,QUIZ,defaults,byId} from './data2.js';
import {makeKit} from './kit.js';
import {evalOps,TOOLS,TEMPLATES,nextName,surd} from './build.js';
import {D2R,add,sub,mul,dot,cross,norm,dist,ang,nf} from './m.js';

const $=s=>document.querySelector(s),Q=new URLSearchParams(location.search),NS='geo:'+(Q.get('t')||'x')+':';
const LS={get(k,d){try{const v=localStorage.getItem(NS+k);return v==null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(NS+k,JSON.stringify(v))}catch{}}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const tx=s=>esc(s).replace(/\$([^$]+)\$ (cm[²³]?)(?![A-Za-z])/g,'$$$1 $2$$').split(/(\$[^$]+\$)/).map(p=>p[0]==='$'&&p.length>1?'<span class="mx" dir="ltr">'+p.slice(1,-1).replace(/[A-Za-zθαβφ]+/g,w=>/^(cos|sin|tan|cm|m)$/.test(w)?'<span class="up">'+w+'</span>':'<i>'+w+'</i>')+'</span>':p.replace(/⇒/g,'⇐')).join('');
const val=(x,u='',d=2)=>'<span class="vv" dir="ltr"><b class="num">'+nf(x,d)+(u==='°'?'°':'')+'</b>'+(u&&u!=='°'?' <small>'+esc(u)+'</small>':'')+(u!=='°'&&surd(x)?' <small class="num">= '+surd(x)+'</small>':'')+'</span>';
const parseAns=s=>{s=String(s).trim().replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٫,]/g,'.').replace(/\s+/g,'').replace(/°/g,'').replace(/cm[²³23]?$/i,'');
 const m=s.match(/^(-?\d*\.?\d+)?(?:√(\d*\.?\d+))?(π|pi)?(?:\/(\d*\.?\d+))?$/i);if(!m||!(m[1]||m[2]||m[3]))return NaN;return (m[1]!=null?+m[1]:1)*(m[2]?Math.sqrt(+m[2]):1)*(m[3]?Math.PI:1)/(m[4]?+m[4]:1)};
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2600)};

const SKINS={
 layl:{n:'ليل',d:'ألواح زجاجية ملوّنة على خلفية داكنة',t:{ink:'#e9eff8',aux:'#93a6c4',hi:'#ffb547',pt:'#ffffff',planes:['#3fc8d8','#f26ca7','#a3d95c','#9a8cff'],planeOp:.3,shadow:.5}},
 nahar:{n:'نهار',d:'استوديو فاتح يناسب القاعات المضاءة',t:{ink:'#1b2532',aux:'#6d7c8f',hi:'#d6336c',pt:'#1b2532',planes:['#1389bd','#e07a12','#2b9a5d','#7c55c7'],planeOp:.34,shadow:.2,expo:1}},
 waraq:{n:'ورق الكتاب',d:'خطوط حبر على ورق مربعات كأشكال الكتاب',t:{flat:true,ink:'#1b1a17',aux:'#6a6455',hi:'#b3122c',pt:'#1b1a17',planes:['#3f6fae','#b88a1c','#4f8f58','#8f559a'],planeOp:.2,shadow:0}},
 sabbura:{n:'سبورة',d:'طباشير ملوّن على سبورة خضراء',t:{flat:true,ink:'#f4f1e6',aux:'#b4c5b9',hi:'#ffd866',pt:'#f4f1e6',planes:['#8fd3ff','#ff9fb5','#b8e986','#f6c177'],planeOp:.17,shadow:0,thick:1.1}},
 mukhattat:{n:'مخطط هندسي',d:'رسم أبيض على ورق المخططات الأزرق',t:{flat:true,ink:'#eaf3ff',aux:'#a5c6ec',hi:'#ffd24a',pt:'#eaf3ff',planes:['#7fc4ff','#cfe6ff','#5fb0f5','#a8d4ff'],planeOp:.15,shadow:0}},
 neon:{n:'نيون',d:'خطوط متوهجة لعرض مبهر',t:{glow:true,ink:'#d9d5ff',aux:'#8f89c4',hi:'#ffe14d',pt:'#ffffff',planes:['#00e5ff','#ff3df2','#7dff5a','#ff8a3d'],planeOp:.22,shadow:.55,hemi:.5,key:1.6}}};

const st={mode:'item',it:null,v:{},step:0,fig:null,quiz:false,qa:{},score:0,room:false,skin:'layl',labels:true,measure:false,mpts:[]};
const B={ops:LS.get('b',null)||JSON.parse(JSON.stringify(TEMPLATES[0].ops)),tool:null,grp:'نقاط',form:{},slot:null,res:null};
let kit=null;

/* ── الهوية والمظهر ── */
function setSkin(id,save=true){if(!SKINS[id])id='layl';st.skin=id;document.documentElement.dataset.skin=id;if(kit)kit.setTheme(SKINS[id].t);if(save)LS.set('skin',id)}
function setRoom(v){st.room=v;document.documentElement.classList.toggle('room',v);$('#bRoom').setAttribute('aria-pressed',v);if(kit){kit.setRoom(v);setTimeout(()=>kit.resize(),30)}renderSay()}
const teacher=(Q.get('n')||'').slice(0,40);
if(teacher){$('#bSub').textContent='الأستاذ '+teacher;document.title='مختبر الهندسة الفضائية · '+teacher}

/* ── الرسم ── */
function draw(anim=false){
 if(st.mode==='build'){if(!B.res)B.res=evalOps(B.ops);kit?kit.show(B.res,{sel:[...formPts(),...st.mpts],keepView:true}):svgDraw();return}
 const it=st.it,s=it.steps&&it.steps[st.step-1];st.fig=it.fig(st.v);kit?kit.show(st.fig,{step:st.step,hi:s&&s.hi,anim,cam:it.cam,sel:st.mpts}):svgDraw()}
const P=()=>st.mode==='build'?(B.res?B.res.P:{}):st.fig.P;

/* رسم مبسّط بـ SVG حين يتعذّر WebGL: إسقاط عمودي للشكل نفسه بلا تدوير باللمس */
function svgDraw(){const el=$('#fb');if(!el)return;const sel=new Set([...formPts(),...st.mpts]),bm=st.mode==='build',f=bm?B.res:st.fig,step=bm?99:st.step,s0=!bm&&st.it.steps&&st.it.steps[st.step-1],hi=new Set(s0&&s0.hi||[]),c=st.view||(!bm&&st.it.cam)||[-34,20],a=c[0]*D2R,e=Math.min(c[1],89.9)*D2R,T=SKINS[st.skin].t,
  pr=p=>[p[0]*Math.cos(a)-p[2]*Math.sin(a),-(p[1]*Math.cos(e)-(p[0]*Math.sin(a)+p[2]*Math.cos(a))*Math.sin(e))],X=f.P,all=[],o=[],lb=[],at=p=>{const q=pr(p);all.push(q);return q.map(x=>+x.toFixed(3)).join(',')},
  ring=(cn,n,r,k=40)=>{n=norm(n);let u=cross(n,[1,0,0]);if(dot(u,u)<1e-6)u=cross(n,[0,0,1]);u=norm(u);const w=cross(n,u);return [...Array(k)].map((_,i)=>add(cn,add(mul(u,r*Math.cos(i*2*Math.PI/k)),mul(w,r*Math.sin(i*2*Math.PI/k)))))},
  pg=(ps,col,op)=>o.push(`<polygon points="${ps.map(at).join(' ')}" fill="${col}" fill-opacity="${op}" stroke="${col}" stroke-width="1.5"/>`),ln=(p,q,col,w,d)=>o.push(`<line x1="${at(p).replace(',','" y1="')}" x2="${at(q).replace(',','" y2="')}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"${d?' stroke-dasharray="7 6"':''}/>`);
 for(const k in X)all.push(pr(X[k]));const xs0=all.map(q=>q[0]),ys0=all.map(q=>q[1]),sz=Math.max(Math.max(...xs0)-Math.min(...xs0),Math.max(...ys0)-Math.min(...ys0),1e-6);
 for(const x of f.els){if((x.at||0)>step)continue;const h=hi.has(x.id),col=T.planes[(x.c||0)%4];
  if(x.k==='quad'){pg(x.q,col,h?.4:.18);if(x.lab&&st.labels)lb.push([x.q[2],x.lab,col,0])}else if(x.k==='face')pg(x.pts.map(n=>X[n]),T.planes[x.c%4],h?.5:.26)
  else if(x.k==='seg')ln(X[x.a],X[x.b],h||x.c==='hi'?T.hi:x.c==='aux'?T.aux:T.ink,h?5:x.c==='thin'?1.5:3,x.c==='aux'&&!h)
  else if(x.k==='ra'){const p=X[x.p],u=norm(sub(X[x.a],p));let v=x.b?sub(X[x.b],p):x.dir||[1,0,0];v=sub(v,mul(u,dot(v,u)));if(dot(v,v)<1e-9)continue;v=norm(v);const s=sz*.035;o.push(`<polyline points="${[add(p,mul(u,s)),add(p,mul(add(u,v),s)),add(p,mul(v,s))].map(at).join(' ')}" fill="none" stroke="${T.ink}" stroke-width="1.5"/>`)}
  else if(x.k==='ang'){const p=X[x.p],u=norm(sub(X[x.a],p)),v=norm(sub(X[x.b],p)),m=add(u,v);if(st.labels)lb.push([add(p,mul(dot(m,m)>1e-9?norm(m):u,sz*.09)),x.lab==='#'?nf(ang(X[x.a],p,X[x.b]),1)+'°':x.lab,T.hi,1])}
  else if(x.k==='dim'){if(st.labels)lb.push([mul(add(X[x.a],X[x.b]),.5),x.lab,T.aux,1])}
  else if(x.k==='circ')pg(ring(x.o,x.n,x.r),col,x.fill?.16:0)
  else if(x.k==='cyl'||x.k==='cone'){const ax=sub(x.b,x.a),r0=ring(x.a,ax,x.r);pg(r0,col,.16);if(x.k==='cyl'){const r1=ring(x.b,ax,x.r);pg(r1,col,.1);[0,10,20,30].forEach(i=>ln(r0[i],r1[i],col,1.5))}else[0,10,20,30].forEach(i=>ln(r0[i],x.b,col,1.5))}
  else if(x.k==='sph'){[[0,1,0],[1,0,0],[0,0,1]].forEach(n=>pg(ring(x.o,n,x.r),col,.07))}}
 for(const n in X){const m=(f.pt||{})[n]||{};if(m.hide||(m.at||0)>step)continue;const q=pr(X[n]),h=hi.has(n)||m.proj||sel.has(n);o.push(`<circle cx="${q[0]}" cy="${q[1]}" r="${sz*(sel.has(n)?.017:.011)}" fill="${h?T.hi:T.pt}"/><circle data-n="${esc(n)}" cx="${q[0]}" cy="${q[1]}" r="${sz*.045}" fill="transparent" style="cursor:pointer"/>`);if(st.labels)lb.push([X[n],m.lab||n,h?T.hi:'',2])}
 const xs=all.map(q=>q[0]),ys=all.map(q=>q[1]),x0=Math.min(...xs),y0=Math.min(...ys),w=Math.max(...xs)-x0,hh=Math.max(...ys)-y0,m=sz*.12,fs=sz*.045;
 for(const [p,t,col,k] of lb){const q=pr(p);o.push(`<text x="${q[0]+(k===2?fs*.45:0)}" y="${q[1]-(k===2?fs*.45:0)}" font-size="${k===2?fs*1.15:fs*.85}" ${k===2?'':'font-style="normal" '}${col?`fill="${col}"`:''} text-anchor="${k===2?'start':'middle'}" paint-order="stroke" stroke="var(--bg)" stroke-width="${fs*.22}">${esc(t)}</text>`)}
 el.setAttribute('viewBox',[x0-m,y0-m,w+2*m,hh+2*m].join(' '));el.innerHTML=o.join('')}

/* ── بند من الفهرس ── */
function openItem(id,push=true){const it=byId(id)||ALL[0];st.mode='item';st.it=it;st.v=defaults(it);st.step=0;st.qa={};st.score=0;st.mpts=[];st.view=null;$('#bBuild').setAttribute('aria-pressed',false);
 if(kit)kit.resetView();draw();renderPanel();renderStage();if(push)history.replaceState(null,'',url({i:it.id,b:null,s:null,v:null}));$('#panel').scrollTop=0}
const url=o=>{const q=new URLSearchParams(location.search);for(const k in o)o[k]==null?q.delete(k):q.set(k,o[k]);const s=q.toString();return location.pathname+(s?'?'+s:'')+location.hash};
function setStep(n,anim=true){const N=(st.it.steps||[]).length;n=Math.max(0,Math.min(N,n));if(n===st.step)return;
 if(st.quiz&&n>st.step){const s=st.it.steps[st.step-1];if(s&&QUIZ.includes(s.why)&&!st.qa[st.step])return toast('اختر سبب هذه الخطوة أولاً');n=st.step+1}const fwd=n===st.step+1;st.step=n;draw(anim&&fwd);renderSteps();renderPar();renderMeas();renderStage();
 const li=$('#pSteps li.cur'),pn=$('#panel');if(li&&getComputedStyle(pn).overflowY!=='visible')li.scrollIntoView({block:'nearest',behavior:'smooth'})}
const stepText=(s)=>typeof s.s==='function'?s.s(st.v,st.fig.P,{n:nf}):s.s;

function renderPanel(){if(st.mode==='build')return renderBuilder();const it=st.it,g=typeof it.given==='function'?it.given(st.v):it.given;
 $('#panel').innerHTML=`<span class="kind">${esc(it.n)}</span><h1>${tx(it.t)}</h1><p class="stmt" id="pSay"></p>
 ${g||it.want?`<dl class="gw">${g?`<dt>المعطيات</dt><dd id="pGiv"></dd>`:''}${it.want?`<dt>المطلوب</dt><dd>${tx(it.want)}</dd>`:''}</dl>`:''}
 <div id="pPar"></div>
 ${it.steps&&it.steps.length?`<h2>${it.want?'خطوات الحل':'الشرح خطوة خطوة'}<span class="sp"></span>${it.steps.some(s=>QUIZ.includes(s.why))?`<button class="chip" id="qz" aria-pressed="${st.quiz}">اختبر نفسك</button>`:''}</h2><ol class="steps" id="pSteps"></ol>`:''}
 <h2 id="hMeas">قياسات من الشكل</h2><ul class="meas" id="pMeas"></ul>
 ${it.ans?`<h2>جرّب أن تحسب</h2><div class="ans"><input id="aIn" inputmode="decimal" placeholder="${esc(it.ans.lab.replace(/\$/g,''))}" aria-label="جوابك"><button class="tb pri" id="aGo">تحقّق</button></div><div class="fb" id="aFb" aria-live="polite"></div>`:''}
 <div class="rowb"><button class="tb" id="lnk">انسخ رابط هذا الموضع</button></div>
 <p class="hint">اسحب الشكل بإصبعك لتدويره، وقرّب بإصبعين. اضغط «قياس» ثم المس نقطتين لقياس طول، أو ثلاثاً لقياس زاوية.</p>`;
 st.parSig='';renderSay0();renderSteps();renderPar();renderMeas()}
function renderSay0(){const it=st.it,e=$('#pSay');if(e)e.innerHTML=tx(typeof it.say==='function'?it.say(st.v):it.say||'');const g=$('#pGiv');if(g)g.innerHTML=(typeof it.given==='function'?it.given(st.v):it.given).map(x=>'<div>'+tx(x)+'</div>').join('')}
function quizOpts(i,why){let h=0;for(const c of st.it.id+i)h=(h*31+c.charCodeAt(0))>>>0;const pool=QUIZ.filter(k=>k!==why),o=[why];while(o.length<4){h=(h*1103515245+12345)>>>0;const k=pool[h%pool.length];if(!o.includes(k))o.push(k)}
 for(let j=o.length-1;j>0;j--){h=(h*1103515245+12345)>>>0;const k=h%(j+1);[o[j],o[k]]=[o[k],o[j]]}return o}
function renderSteps(){const el=$('#pSteps');if(!el)return;el.innerHTML=st.it.steps.map((s,i)=>{const n=i+1,cls=n<st.step?'done':n===st.step?'cur':'fut',ask=st.quiz&&n===st.step&&QUIZ.includes(s.why)&&!st.qa[n];
  return `<li class="${cls}" data-step="${n}">${n<=st.step||!st.quiz?tx(stepText(s)):'…'}${ask?`<div class="qz" data-q="${n}"><span class="why">ما سبب هذه الخطوة؟</span>${quizOpts(n,s.why).map(k=>`<button data-k="${k}">${esc(REASON[k])}</button>`).join('')}</div>`
   :s.why&&(n<=st.step||!st.quiz)?`<span class="why">${esc(REASON[s.why])}</span>`:''}</li>`}).join('');renderSay()}
function renderSay(){const e=$('#say');if(st.mode!=='item'||!st.room||!st.it){e.innerHTML='';return}const s=st.it.steps&&st.it.steps[st.step-1];
 e.innerHTML=s?tx(stepText(s))+(s.why&&!(st.quiz&&!st.qa[st.step]&&QUIZ.includes(s.why))?`<span class="why">${esc(REASON[s.why])}</span>`:''):tx(st.it.want?'المطلوب: '+st.it.want:'')}
function renderPar(){const el=$('#pPar'),it=st.it;if(!el)return;const ks=Object.keys(it.par||{}).filter(k=>!(it.par[k].at>st.step)),sig=ks.join();
 if(sig!==st.parSig){st.parSig=sig;el.innerHTML=ks.map(k=>{const p=it.par[k];return `<div class="par"><label><span>${tx(p.lab)}</span><output class="num" id="o_${k}"></output></label><div class="row"><button class="sb" data-pd="${k}" aria-label="أنقص">−</button><input type="range" data-p="${k}" min="${p.min}" max="${p.max}" step="${p.step}" value="${st.v[k]}" aria-label="${esc(p.lab.replace(/\$/g,''))}"><button class="sb" data-pi="${k}" aria-label="زد">+</button></div></div>`}).join('')}
 for(const k of ks){const o=$('#o_'+k);if(o)o.textContent=nf(st.v[k],2)+(it.par[k].u==='°'?'°':it.par[k].u?' '+it.par[k].u:'')}}
function renderMeas(){const el=$('#pMeas'),it=st.it;if(!el)return;const rows=(it.meas?it.meas(st.fig.P,st.v,st.fig):[]).filter(r=>(r[3]||0)<=st.step);
 $('#hMeas').hidden=!rows.length;el.innerHTML=rows.map(r=>`<li><span>${tx(r[0])}</span>${r[1]==null?'':'<span>'+val(r[1],r[2])+'</span>'}</li>`).join('')}
function setPar(k,x){const p=st.it.par[k];x=Math.max(p.min,Math.min(p.max,Math.round(x/p.step)*p.step));st.v[k]=+x.toFixed(6);const r=document.querySelector(`input[data-p="${k}"]`);if(r&&+r.value!==st.v[k])r.value=st.v[k];draw();renderSay0();renderSteps();renderPar();renderMeas()}

/* ── المسرح: المناظير والمشغّل وأداة القياس ── */
function renderStage(){const b=st.mode==='build',c=st.mode==='item'&&st.it.cam||[-34,20];
 $('#views').innerHTML=[['منظور',c[0],c[1],0],['أمامي',0,0,1],['جانبي',-90,0,1],['من الأعلى',0,90,1]].map(v=>`<button class="chip" data-view="${v[1]},${v[2]},${v[3]}" title="${v[3]?'مسقط عمودي بلا منظور':''}">${v[0]}</button>`).join('')+
  `<button class="chip" data-tg="labels" aria-pressed="${st.labels}">التسميات</button><button class="chip" data-tg="measure" aria-pressed="${st.measure}">قياس</button>`;
 const pl=$('#player');pl.hidden=b;if(!b){const N=(st.it.steps||[]).length;pl.hidden=!N;
  pl.innerHTML=`<button class="pv" data-go="-1" ${st.step<=0?'disabled':''}>السابق</button><span class="ct">${st.step?`الخطوة <b class="num">${st.step}</b> من <span class="num">${N}</span>`:'الشكل المعطى'}</span><button class="nx" data-go="1" ${st.step>=N?'disabled':''}>${st.step?'التالي':'ابدأ الحل'}</button>`}
 renderMtool();renderSay()}
function renderMtool(){const e=$('#mtool');e.hidden=!st.measure;if(!st.measure)return;const p=st.mpts,pts=P(),nm=p.map(n=>'$'+n+'$').join(' ، ');let h='المس نقطتين لقياس طول، أو ثلاث نقاط لقياس زاوية رأسها النقطة الوسطى.';
 if(p.length===1)h='النقطة '+tx(nm)+'. المس نقطة ثانية.';
 if(p.length===2)h=tx('$'+p[0]+p[1]+'$')+' = '+val(dist(pts[p[0]],pts[p[1]]),'',3)+'<br><small>المس نقطة ثالثة لقياس الزاوية.</small>';
 if(p.length===3)h=tx('$m∠'+p.join('')+'$')+' = '+val(ang(pts[p[0]],pts[p[1]],pts[p[2]]),'°',2);e.innerHTML=h}
function pick(n){if(st.mode==='build'&&B.tool&&B.slot){const f=B.tool.f.find(x=>x[0]===B.slot);if(f[1]==='pts'){const a=B.form[B.slot],i=a.indexOf(n);i<0?a.push(n):a.splice(i,1)}else{B.form[B.slot]=n;const nx=B.tool.f.find(x=>(x[1]==='pt'&&!B.form[x[0]])||x[1]==='pts');B.slot=nx?nx[0]:null}renderBuilder();draw();return}
 if(!st.measure){st.measure=true;st.mpts=[]}if(st.mpts.length>=3)st.mpts=[];if(!st.mpts.includes(n))st.mpts.push(n);renderStage();draw()}

/* ── المُنشئ الحر ── */
const formPts=()=>st.mode==='build'&&B.tool?B.tool.f.flatMap(f=>f[1]==='pt'?[B.form[f[0]]]:f[1]==='pts'?B.form[f[0]]:[]).filter(Boolean):[];
const usedPts=()=>Object.keys(B.res?B.res.P:{}),usedPl=()=>Object.keys(B.res?B.res.PL:{});
function selTool(t){B.tool=TOOLS.find(x=>x.t===t)||null;B.form={};B.slot=null;if(B.tool){const up=usedPts(),pl=usedPl();for(const f of B.tool.f){if(f[1]==='new'){const n=nextName([...up,...Object.values(B.form)]);B.form[f[0]]=n}
   else if(f[1]==='newpl')B.form[f[0]]=nextName(pl,'XYZWUVST');else if(f[1]==='num')B.form[f[0]]=f[2];else if(f[1]==='pl')B.form[f[0]]=f[0]==='plane2'?(pl[1]||pl[0]||''):(pl[0]||'');else if(f[1]==='pts')B.form[f[0]]=[];else B.form[f[0]]=''}
  const s=B.tool.f.find(x=>x[1]==='pt'||x[1]==='pts');B.slot=s?s[0]:null}renderBuilder();draw()}
function addOp(){const t=B.tool,o={t:t.t};for(const f of t.f){let v=B.form[f[0]];if(f[1]==='num'){v=parseFloat(v);if(!isFinite(v))return toast('أدخل رقماً صالحاً')}if(f[1]==='pt'&&!v)return toast('اختر النقاط المطلوبة: المسها في الشكل أو من الأزرار');
   if((f[1]==='new'||f[1]==='newpl')){v=String(v||'').trim().slice(0,4);if(!v)return toast('اكتب الاسم')}if(f[1]==='pts')v=[...v];o[f[0]]=v}
 B.ops.push(o);const r=evalOps(B.ops),e=r.err[B.ops.length-1];if(e){B.ops.pop();toast(e);draw();return}LS.set('b',B.ops);B.res=r;selTool(t.t);toast('أُضيف إلى الشكل')}
const NUMF=Object.fromEntries(TOOLS.map(t=>[t.t,t.f.filter(f=>f[1]==='num')]));
function opText(o){const p=o.pts?o.pts.join(''):'';switch(o.t){
 case'plane0':return `المستوي الأفقي $(${o.name})$`;case'pt':return `النقطة $${o.name}$`;case'mid':return `$${o.name}$ منتصف $${o.a+o.b}$`;case'ons':return `$${o.name}$ على المستقيم $${o.a+o.b}$`;
 case'ptpl':return `$${o.name}$ في $(${o.plane})$ من $${o.a}$`;case'perp':return `$${o.a+o.name} ⊥ (${o.plane})$`;case'footP':return `$${o.name}$ أثر العمود من $${o.a}$ على $(${o.plane})$`;case'footL':return `$${o.name}$ أثر العمود من $${o.a}$ على $${o.b+o.c}$`;
 case'seg':return `القطعة $${o.a+o.b}$`;case'poly':return `المضلّع $${p}$`;case'tri':return `المثلث $${o.a+o.b+o.c}$ في $(${o.plane||'X'})$`;case'rect':return `المستطيل $${o.a+o.b+o.c+o.d}$`;case'circ':return `دائرة مركزها $${o.o}$`;case'ptc':return `$${o.name}$ على الدائرة`;
 case'plane3':return `$(${o.name})$ يمر بـ $${o.a}$ ، $${o.b}$ ، $${o.c}$`;case'planeLP':return `$(${o.name})$ يحوي $${o.a+o.b}$ ويعامد $(${o.plane})$`;case'planeAng':return `$(${o.name})$ يميل على $(${o.plane})$ حول $${o.a+o.b}$`;case'planePar':return `$(${o.name}) ∥ (${o.plane})$ ويمر بـ $${o.a}$`;case'planePerpL':return `$(${o.name}) ⊥ ${o.a+o.b}$ ويمر بـ $${o.p}$`;
 case'proj':return `إسقاط $${p}$ على $(${o.plane})$`;case'mD':return `قياس $${o.a+o.b}$`;case'mA':return `قياس $∠${o.a+o.b+o.c}$`;case'mLP':return `ميل $${o.a+o.b}$ على $(${o.plane})$`;case'mPP':return `الزاوية بين $(${o.plane})$ و $(${o.plane2})$`;case'mDP':return `بُعد $${o.a}$ عن $(${o.plane})$`;case'mAr':return `مساحة $${p}$`}return o.t}
function renderBuilder(){const r=B.res||(B.res=evalOps(B.ops)),t=B.tool,pts=Object.keys(r.P),pls=Object.keys(r.PL),groups=[...new Set(TOOLS.map(x=>x.g))];
 const fld=f=>{const k=f[0],v=B.form[k],lb=f[3]||f[2]||'';
  if(f[1]==='new'||f[1]==='newpl')return `<label class="fld"><span>${f[1]==='new'?'اسم النقطة':'اسم المستوي'}</span><input type="text" data-f="${k}" value="${esc(v)}" maxlength="4" autocomplete="off" autocapitalize="characters"></label>`;
  if(f[1]==='num')return `<div class="fld"><span>${esc(f[3]||'')}</span><div class="nrow"><button class="sb" data-fs="${k},-1">−</button><input type="number" inputmode="decimal" step="any" data-f="${k}" value="${v}"><button class="sb" data-fs="${k},1">+</button></div></div>`;
  if(f[1]==='pt')return `<div class="fld"><span>${esc(f[2]||'نقطة')}</span><button class="slot${B.slot===k?' on':''}${v?' set':''}" data-slot="${k}">${v?esc(v):'؟'}</button></div>`;
  if(f[1]==='pts')return `<div class="fld"><span>${esc(f[2])}</span><button class="slot${B.slot===k?' on':''}${v.length?' set':''}" data-slot="${k}">${v.length?esc(v.join(' ')):'؟'}</button></div>`;
  if(f[1]==='pl')return `<div class="fld"><span>${esc(f[2]||'مستوٍ')}</span><div class="pick">${pls.map(n=>`<button data-pl="${k},${esc(n)}" aria-pressed="${v===n}">(${esc(n)})</button>`).join('')||'<small>لا يوجد مستوٍ بعد</small>'}</div></div>`;return ''};
 const segs=r.els.filter(e=>e.k==='seg');
 $('#panel').innerHTML=`<span class="kind">المُنشئ الحر</span><h1>ركّب الوضعية وخذ قياساتها</h1>
 <p class="stmt">اختر أداة، ثم المس النقاط في الشكل. كل طول وزاوية يُحسب من الإحداثيات مباشرة، وتغيير أي رقم يعيد حساب الشكل كله.</p>
 <div class="rowb"><select class="tb" id="tpl" aria-label="نموذج جاهز"><option value="">ابدأ من نموذج…</option>${TEMPLATES.map(x=>`<option value="${x.id}">${esc(x.n)}</option>`).join('')}</select><button class="tb" data-b="undo" ${B.ops.length>1?'':'disabled'}>تراجع</button><button class="tb" data-b="share">انسخ الرابط</button></div>
 <div class="tabs" role="tablist">${groups.map(g=>`<button role="tab" data-grp="${g}" aria-selected="${B.grp===g}">${g}</button>`).join('')}</div>
 <div class="tools">${TOOLS.filter(x=>x.g===B.grp).map(x=>`<button data-tool="${x.t}" aria-pressed="${t&&t.t===x.t}">${esc(x.n)}</button>`).join('')}</div>
 ${t?`<div class="form"><b>${esc(t.n)}</b>${t.f.map(fld).join('')}${t.f.some(f=>f[1]==='pt'||f[1]==='pts')?`<div class="pick" aria-label="النقاط">${pts.map(n=>`<button data-pt="${esc(n)}" aria-pressed="${formPts().includes(n)}">${esc(n)}</button>`).join('')||'<small>أضف نقاطاً أولاً</small>'}</div>`:''}<button class="tb pri" data-b="add">أضف إلى الشكل</button></div>`:''}
 ${r.meas.length?`<h2>الحسابات</h2><ul class="meas">${r.meas.map(m=>`<li><span>${tx(m.lab)}${m.note?`<span class="note">${tx(m.note)}</span>`:''}</span><span>${val(m.val,m.u==='²'?'وحدة²':m.u,3)}</span></li>`).join('')}</ul>`:''}
 ${r.facts.length?`<h2>علاقات يكتشفها البرنامج</h2><div class="facts">${r.facts.slice(0,28).map(f=>`<span class="${f.k}">${tx(f.s)}</span>`).join('')}</div>`:''}
 ${segs.length?`<h2>أطوال القطع</h2><ul class="meas">${segs.map(e=>`<li><span>${tx('$'+e.a+e.b+'$')}</span><span>${val(dist(r.P[e.a],r.P[e.b]),'',3)}</span></li>`).join('')}</ul>`:''}
 <h2>خطوات الإنشاء</h2><ol class="ops">${B.ops.map((o,i)=>`<li class="${r.err[i]?'bad':''}"><span>${tx(opText(o))}</span>${i?`<button class="x" data-del="${i}" aria-label="احذف">×</button>`:'<span></span>'}
  ${NUMF[o.t]&&NUMF[o.t].length?`<div class="ed">${NUMF[o.t].map(f=>`<label>${esc(f[3]||f[0])}<input type="number" step="any" inputmode="decimal" data-op="${i},${f[0]}" value="${o[f[0]]}"></label>`).join('')}</div>`:''}${r.err[i]?`<div class="er">${esc(r.err[i])}</div>`:''}</li>`).join('')}</ol>
 <p class="hint">الإحداثيات: يمين/يسار، أمام/خلف، ثم الارتفاع عن المستوي الأفقي. النقاط المسقَطة تُسمّى تلقائياً مثل <span class="mx"><i>A</i>′</span>.</p>`}
function openBuild(){st.mode='build';st.mpts=[];$('#bBuild').setAttribute('aria-pressed',true);B.res=evalOps(B.ops);if(kit)kit.resetView();renderBuilder();renderStage();draw();history.replaceState(null,'',url({b:1,i:null}));$('#panel').scrollTop=0}
const enc=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),dec=s=>JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/')))));

/* ── النوافذ: الفهرس، المظاهر، العرض التسويقي ── */
const sheet=(h)=>{$('#sheetIn').innerHTML=h;$('#sheet').classList.add('on');const b=$('#sheetIn button');b&&b.focus()},closeSheet=()=>$('#sheet').classList.remove('on');
function openCat(){sheet(`<header><h2>الفهرس</h2><span style="margin-inline-start:auto"></span><button class="tb" data-close>إغلاق</button></header>
 <button class="it" data-open-build><i>أداة</i><span><b>المُنشئ الحر</b>: ركّب أي وضعية وخذ قياساتها</span></button>
 ${SECS.map(s=>{const its=ALL.filter(x=>x.sec===s.id);return its.length?`<div class="sec"><h3>${esc(s.t)}</h3><p>${esc(s.s||'')}</p>${its.map(x=>`<button class="it" data-item="${x.id}" aria-current="${st.mode==='item'&&st.it===x}"><i>${esc(x.n)}</i><span>${tx(x.t)}</span></button>`).join('')}</div>`:''}).join('')}`)}
function openSkins(){sheet(`<header><h2>المظهر</h2><span style="margin-inline-start:auto"></span><button class="tb" data-close>إغلاق</button></header>
 <div class="skins">${Object.entries(SKINS).map(([id,s])=>`<button class="sk" data-skin="${id}" aria-pressed="${st.skin===id}"><span class="sw" data-skin="${id}" style="background:var(--bg)">${s.t.planes.slice(0,3).map(c=>`<i style="background:${c}"></i>`).join('')}<i style="background:${s.t.hi}"></i></span><b>${s.n}</b><small>${s.d}</small></button>`).join('')}</div>
 <div class="sec"><h3>رابط نسخة مدرّس</h3><p>اكتب اسم المدرّس، والرابط يفتح المختبر باسمه وبالمظهر المختار الآن.</p>
 <div class="ans"><input id="tName" placeholder="اسم المدرّس" style="direction:rtl" value="${esc(teacher)}"><button class="tb pri" id="tCopy">انسخ الرابط</button></div><p class="hint" id="tUrl" dir="ltr" style="word-break:break-all"></p></div>`)}
function showDemo(){const d=document.createElement('div');d.className='demo';d.innerHTML=`<h1>مختبر الهندسة الفضائية</h1><p>مختبر واحد بستة مظاهر. كل مدرّس يأخذ رابطاً باسمه وبالمظهر الذي يختاره، والمحتوى نفسه: ${ALL.length} بنداً من الفصل السادس ومُنشئ حر بقياسات دقيقة.</p>
 <div class="dgrid">${Object.entries(SKINS).map(([id,s])=>`<article class="dc"><img src="img/sk-${id}.webp" alt="مظهر ${s.n}" loading="lazy"><div><b>${s.n}</b><p>${s.d}</p><a href="?skin=${id}&n=${encodeURIComponent('اسم المدرّس')}">افتح هذا المظهر</a></div></article>`).join('')}</div>${/\/geo\//.test(location.pathname)&&!/claude/.test(location.hostname)?'<p style="margin-top:1.5rem"><a href="../?demo=1" style="color:var(--acc)">مختبر الفيزياء: واجهاته الثماني</a></p>':''}`;document.body.append(d)}

/* ── الأحداث ── */
$('#panel').addEventListener('input',e=>{const t=e.target;if(t.dataset.p)setPar(t.dataset.p,+t.value);else if(t.dataset.f){B.form[t.dataset.f]=t.type==='text'?t.value.trim():t.value}
 else if(t.dataset.op){const [i,k]=t.dataset.op.split(',');const x=parseFloat(t.value);if(isFinite(x)){B.ops[i][k]=x;LS.set('b',B.ops);B.res=evalOps(B.ops);draw();clearTimeout(B.tm);B.tm=setTimeout(()=>{const a=document.activeElement,key=a&&a.dataset.op;renderBuilder();if(key){const n=document.querySelector(`[data-op="${key}"]`);n&&n.focus()}},350)}}});
$('#panel').addEventListener('change',e=>{if(e.target.id==='tpl'&&e.target.value){const t=TEMPLATES.find(x=>x.id===e.target.value);B.ops=JSON.parse(JSON.stringify(t.ops));B.tool=null;LS.set('b',B.ops);B.res=evalOps(B.ops);if(kit)kit.resetView();renderBuilder();draw();toast(t.s)}});
$('#panel').addEventListener('click',e=>{const t=e.target.closest('button,li[data-step]');if(!t)return;const d=t.dataset;
 if(d.pd||d.pi){const k=d.pd||d.pi,p=st.it.par[k];setPar(k,st.v[k]+(d.pi?1:-1)*p.step)}
 else if(d.k){const box=t.closest('.qz'),n=+box.dataset.q,ok=d.k===st.it.steps[n-1].why;if(ok){st.qa[n]=true;if(!box.dataset.miss)st.score++;t.classList.add('yes');toast('صحيح');setTimeout(()=>{renderSteps()},500)}else{box.dataset.miss=1;t.classList.add('no');t.disabled=true}}
 else if(t.id==='lnk'){const u=location.origin+location.pathname+'?i='+st.it.id+'&s='+st.step+(Object.keys(st.v).length?'&v='+enc(st.v):'')+'&skin='+st.skin+(teacher?'&n='+encodeURIComponent(teacher):'')+(Q.get('t')?'&t='+encodeURIComponent(Q.get('t')):'')+(st.room?'&room=1':'');(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>toast('نُسخ الرابط: يفتح على هذا البند والخطوة والقيم'),()=>{prompt('انسخ الرابط',u)})}
 else if(t.id==='qz'){st.quiz=!st.quiz;st.qa={};st.score=0;t.setAttribute('aria-pressed',st.quiz);if(st.quiz){setStep(0,false);toast('اختر سبب كل خطوة قبل أن تنتقل')}renderSteps()}
 else if(d.step)setStep(+d.step,true)
 else if(t.id==='aGo'){const it=st.it,x=parseAns($('#aIn').value),a=it.ans.val(st.fig.P,st.v),fb=$('#aFb');if(!isFinite(x)){fb.className='fb no';fb.textContent='اكتب عدداً فقط، مثل 10.39 أو 6√3 أو 45/2 أو 500π'}else if(Math.abs(x-a)<=(it.ans.tol||.05)){fb.className='fb ok';fb.innerHTML='صحيح: '+esc(it.ans.show||nf(a,2))+' '+esc(it.ans.u||'')}else{fb.className='fb no';fb.textContent='ليس بعد. تابع الخطوات ثم أعد الحساب.'}}
 else if(d.grp){B.grp=d.grp;B.tool=null;renderBuilder();draw()}else if(d.tool)selTool(B.tool&&B.tool.t===d.tool?null:d.tool)
 else if(d.slot){B.slot=d.slot;renderBuilder()}else if(d.pt)pick(d.pt)
 else if(d.pl){const [k,n]=d.pl.split(',');B.form[k]=n;renderBuilder()}
 else if(d.fs){const [k,s]=d.fs.split(','),f=B.tool.f.find(x=>x[0]===k),stp=/°/.test(f[3]||'')?5:.5;B.form[k]=+((parseFloat(B.form[k])||0)+s*stp).toFixed(4);renderBuilder()}
 else if(d.b==='add')addOp()
 else if(d.b==='undo'){if(B.ops.length>1){B.ops.pop();LS.set('b',B.ops);B.res=evalOps(B.ops);renderBuilder();draw()}}
 else if(d.b==='share'){const u=location.origin+location.pathname+'?b=1'+(teacher?'&n='+encodeURIComponent(teacher):'')+'&skin='+st.skin+'#b='+enc(B.ops);(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>toast('نُسخ رابط هذا الشكل'),()=>{prompt('انسخ الرابط',u)})}
 else if(d.del){B.ops.splice(+d.del,1);LS.set('b',B.ops);B.res=evalOps(B.ops);renderBuilder();draw()}});
$('#stage').addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
 if(d.view){const [a,b,o]=d.view.split(',');st.view=[+a,+b];kit?kit.view(+a,+b,true,o==='1'):svgDraw()}else if(d.go)setStep(st.step+ +d.go)
 else if(d.tg==='labels'){st.labels=!st.labels;kit?kit.setLabels(st.labels):svgDraw();renderStage()}else if(d.tg==='measure'){st.measure=!st.measure;st.mpts=[];renderStage();draw()}});
$('#bCat').onclick=openCat;$('#bSkin').onclick=openSkins;$('#bRoom').onclick=()=>setRoom(!st.room);
$('#bBuild').onclick=()=>st.mode==='build'?openItem(LS.get('last','d1')):openBuild();
$('#bFull').onclick=()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen().catch(()=>toast('ملء الشاشة غير متاح هنا'))};
$('#sheet').addEventListener('click',e=>{const t=e.target.closest('button');if(e.target.id==='sheet'||(t&&'close' in t.dataset))return closeSheet();if(!t)return;const d=t.dataset;
 if(d.item){closeSheet();LS.set('last',d.item);openItem(d.item)}else if('openBuild' in d){closeSheet();openBuild()}else if(d.skin){setSkin(d.skin);document.querySelectorAll('.sk').forEach(b=>b.setAttribute('aria-pressed',b.dataset.skin===d.skin))}
 else if(t.id==='tCopy'){const n=$('#tName').value.trim(),u=location.origin+location.pathname+'?skin='+st.skin+(n?'&n='+encodeURIComponent(n)+'&t='+encodeURIComponent(n.replace(/\s+/g,'-')):'');$('#tUrl').textContent=u;navigator.clipboard&&navigator.clipboard.writeText(u).then(()=>toast('نُسخ الرابط'),()=>{})}});
addEventListener('keydown',e=>{if(e.target.matches('input,select,textarea'))return;if(e.key==='Escape')closeSheet();if(st.mode!=='item')return;
 if(['ArrowLeft','PageDown',' '].includes(e.key)){e.preventDefault();setStep(st.step+1)}else if(['ArrowRight','PageUp'].includes(e.key)){e.preventDefault();setStep(st.step-1)}});

/* ── الإقلاع ── */
setSkin(Q.get('skin')||LS.get('skin','layl'),false);
if(location.hash.startsWith('#b=')){try{const o=dec(location.hash.slice(3));if(Array.isArray(o)&&o.length<400)B.ops=o}catch{}}
try{kit=makeKit($('#gl'));kit.setTheme(SKINS[st.skin].t);kit.onPick=pick;$('#boot').remove()}catch(err){kit=null;$('#gl').innerHTML='<svg id="fb" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="رسم مبسّط للشكل"></svg><p class="fbn">هذا الجهاز لا يشغّل العرض ثلاثي الأبعاد، فعُرض الشكل برسم مبسّط ثابت. الخطوات والقياسات تعمل كاملة.</p>';$('#gl').addEventListener('click',e=>{const n=e.target.dataset&&e.target.dataset.n;if(n)pick(n)});console.warn('WebGL unavailable',err)}
if(Q.get('b')==='1'||location.hash.startsWith('#b='))openBuild();else{openItem(Q.get('i')||LS.get('last','d1'),false);
 if(Q.get('v'))try{const o=dec(Q.get('v'));for(const k in st.it.par||{})if(isFinite(o[k]))st.v[k]=Math.max(st.it.par[k].min,Math.min(st.it.par[k].max,+o[k]))}catch{}
 if(Q.get('v')||Q.get('s')){st.step=Math.max(0,Math.min((st.it.steps||[]).length,parseInt(Q.get('s'))||0));draw();renderPanel();renderStage()}}
if(Q.get('room')==='1')setRoom(true);
if(Q.get('demo')==='1')showDemo();
window.GEO={st,B,kit,openItem,openBuild,setStep,setSkin,setRoom,ALL};
