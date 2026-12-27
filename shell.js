/* الهيكل: المشهد بعرض الشاشة، تحته «شريط الظاهرة» يحكي ما يحدث الآن، وتحته لوح من ثلاث خانات: القطع، القطعة المختارة، الشرح.
   كل العناصر القديمة تبقى بأسمائها وتُنقل إلى أماكنها، فالمحرّك والشارح والمظاهر تعمل كما هي. */
const SH=(()=>{
const $=i=>document.getElementById(i),doc=document.documentElement,mk=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e},Q=new URLSearchParams(location.search);
if(Q.get('ui')==='1'||typeof B3==='undefined')return null;
doc.classList.add('ui2');
const A=B3.api,ICO={up:'<path d="m6 15 6-6 6 6"/>',dn:'<path d="m6 9 6 6 6-6"/>'},svg=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const st={f:null,busy:false,open:false,big:false,msg:null,key:'',tab:'parts',lt:0};
/* ── بناء اللوح ── */
const b3=$('b3'),stage=$('b3wrap'),lesson=b3.querySelector('.lesson');
const say=mk('div','say',`<div class="sy" aria-live="polite"><b id="syT"></b><span id="syS"></span></div><div class="syb" id="syB"></div><button type="button" class="sygrow" id="syG" aria-pressed="false" title="كبّر لوح التحكم"><span>كبّر اللوح</span>${svg(ICO.up)}</button>`);say.id='say2';
const con=mk('div','con'),z1=mk('section','cz cz-parts','<h3>القطع</h3>'),z2=mk('section','cz cz-sel','<h3>القطعة المختارة</h3><div class="selnone" id="selNone"><ol><li><b>اسحب</b> قطعة من خانة القطع إلى المنضدة.</li><li><b>صِل</b> بالسحب من طرف إلى طرف، أو من طرف إلى سلك.</li><li><b>انقر</b> أي قطعة لتغيّر قيمها من هنا.</li></ol></div>'),z3=mk('section','cz cz-les');
z1.id='czParts';z2.id='czSel';z3.id='czLes';
const tabs=mk('div','ctabs','<button type="button" data-z="parts" aria-pressed="true">القطع</button><button type="button" data-z="sel" aria-pressed="false">القطعة المختارة</button><button type="button" data-z="les" aria-pressed="false">الشرح</button><button type="button" class="cx0" data-z="x" aria-label="أغلق اللوح">×</button>');
z1.appendChild($('b3dock'));z2.appendChild($('b3ctx'));z3.appendChild(lesson);con.append(tabs,z1,z2,z3);b3.append(say,con);say.querySelector('.sy').after($('tuCap'));
const dcx=mk('div','docx');dcx.id='docx';dcx.hidden=true;stage.appendChild(dcx);
/* الراسم تبويب ثالث في الشرح */
const lt=$('b3tabs'),tb=mk('button','', 'الراسم');tb.type='button';tb.dataset.v='scp';tb.setAttribute('role','tab');tb.setAttribute('aria-selected','false');lt.appendChild(tb);
lt.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const sc=b===tb;lesson.dataset.v=sc?'scp':'';if(sc)lt.querySelectorAll('button').forEach(q=>q.setAttribute('aria-selected',q===tb));else tb.setAttribute('aria-selected',false)});
/* الترويسة: اسم التجربة الحالية هو زر اختيار التجارب */
const nav=$('allx');nav.querySelector('span').innerHTML='<small>التجربة</small><i id="nowX"></i>';nav.insertAdjacentHTML('beforeend',svg(ICO.dn));
const modes=document.querySelector('.hero .modes');$('m3').textContent='المنضدة';$('m4').textContent='الضوء';$('m2').textContent='المحاكاة';$('m2').title='محاكاة مسطّحة بلا أبعاد ثلاثة، تعمل على أضعف الأجهزة';
const rm=mk('button','roomx','عرض الصف');rm.type='button';rm.id='roomX';modes.after(rm);rm.addEventListener('click',()=>{if(!$('lx').hidden&&typeof LX!=='undefined')$('lxRoom').click();else if(typeof SKN!=='undefined')SKN.setRoom(!SKN.ST.room)});
/* مختبر الضوء على الهيكل نفسه */
const lx=$('lx'),lsay=mk('div','say lsay','<div class="sy" id="lxSy" aria-live="polite"></div><div class="vq" id="lxVq"></div>'),lcon=mk('div','con lcon'),lz1=mk('section','cz lz1','<h3>أضف إلى السكة</h3>');lz1.appendChild($('lxDock'));lcon.append(lz1,$('lxP'));lx.append(lsay,lcon);const lg=document.querySelector('.lxdk');if(lg)lg.remove();lsay.before(lx.querySelector('.lxscr'));
{const b=mk('button','tl','اللوح');b.type='button';b.id='lxPan';b.title='القيم والقانون والقراءات';b.setAttribute('aria-pressed','false');$('lxTools').appendChild(b);b.addEventListener('click',()=>{const v=lcon.dataset.open!=='1';lcon.dataset.open=v?1:0;b.setAttribute('aria-pressed',v)});
 $('lxWrap').appendChild(mk('div','lxE','<i></i><span>المجال الكهربائي E</span>'));
 $('lxVq').addEventListener('click',e=>{const q=e.target.closest('[data-lv]');if(q&&typeof LX!=='undefined')LX.nudge(+q.dataset.lv)})}
/* الأدوات: ما يحتاجه المدرّس كل دقيقة ظاهر بترتيب ثابت، والباقي في قائمة «أدوات أكثر» لا تحرّك شيئاً */
function arrange(){const box=$('b3tools');if(!box||!box.querySelector('.xt')||box.querySelector('.tmore'))return;const q=k=>box.querySelector(k),pan=mk('button','tl',`${svg('<path d="M4 5h16v14H4zM4 14h16"/>')}<span class="lb">اللوح</span>`);pan.type='button';pan.dataset.x='panel';pan.title='القطع والقيم والشرح';
 for(const x of['undo','redo']){const b=q(`[data-x=${x}]`),lb=x==='undo'?'تراجع':'إعادة';b.classList.remove('ico');b.classList.add('txt');b.insertAdjacentHTML('beforeend',`<span class="lb">${lb}</span>`)}
 for(const k of['[data-x=undo]','[data-x=redo]','[data-x=pause]','[data-x=book]','[data-x=space]','[data-x=cam]','[data-s=sym]','[data-x=pen]','[data-x=wipe]'])box.appendChild(q(k));box.append(pan,q('[data-x=more]'),q('[data-s=room]'));
 const SH={undo:'تراجع',redo:'إعادة',pause:'إيقاف',book:'الكتاب',space:'فضائية',cam:'علوي',sym:'الرمز',pen:'القلم',wipe:'مسح',more:'المزيد',room:'خروج',panel:'اللوح'};box.querySelectorAll('.tl').forEach(b=>{const k=SH[b.dataset.x||b.dataset.s];if(k)b.dataset.sh=k});
 const m=mk('div','tmore');m.setAttribute('role','menu');for(const k of['[data-s=share]','[data-s=fault]','[data-s=flux]','[data-x=guess]','[data-s=ideal]','[data-x=flow]','[data-x=speed]','[data-x=lock]','[data-x=help]','[data-x=full]','[data-s=side]']){const b=q(k);if(b)m.appendChild(b)}const hb=m.querySelector('[data-x=help]');if(hb&&!hb.querySelector('.lb'))hb.insertAdjacentHTML('beforeend','<span class="lb">طريقة الاستعمال</span>');box.appendChild(m);
 box.addEventListener('click',e=>{const b=e.target.closest('.tl');if(!b)return;if(b===pan){panel(con.dataset.open!=='1');return}if(m.contains(b)&&!/^(speed|flow)$/.test(b.dataset.x||'')&&!/^(flux|ideal)$/.test(b.dataset.s||'')&&box.classList.contains('open')){box.classList.remove('open');q('[data-x=more]').setAttribute('aria-expanded',false)}});
 addEventListener('pointerdown',e=>{if(box.classList.contains('open')&&!box.contains(e.target)){box.classList.remove('open');q('[data-x=more]').setAttribute('aria-expanded',false)}},true)}
/* عرض الصف: اللوح يطفو. إذا اختيرت قطعة يفتح على قيمها بالجهة المقابلة لها، ويُغلق مع إلغاء اختيارها */
const room=()=>doc.classList.contains('room2');let auto=0;
function panel(v,z,side){if(z)zone(z);con.dataset.open=v?1:0;con.dataset.side=side||'l';const b=$('b3tools').querySelector('[data-x=panel]');if(b)b.setAttribute('aria-pressed',!!v);if(!v)auto=0;if(side==='r'){const r=$('skRead');doc.style.setProperty('--rdh',(r&&r.offsetHeight?r.offsetHeight+22:14)+'px')}}
const lg2=mk('button','sygrow',`<span>كبّر اللوح</span>${svg(ICO.up)}`);lg2.type='button';lg2.addEventListener('click',()=>$('syG').click());lsay.appendChild(lg2);
/* ── الشريط ── */
/* قطعة نزلت الآن من الصندوق: على الهاتف نبقى عند القطع حتى يضيف التي بعدها */
let lastN=0,lastNT=0;const spawnT=()=>{const n=A.parts.length;if(n>lastN)lastNT=performance.now();lastN=n;return performance.now()-lastNT<900};
const T=()=>typeof TU!=='undefined'&&TU?TU.T:{st:0},canFix=()=>T().st===0||T().st===4;
function line(t,s,cls,btns){const k=t+'|'+s+'|'+cls+'|'+btns;if(k===st.key)return;st.key=k;$('syT').innerHTML=t;$('syS').innerHTML=s||'';say.dataset.k=cls||'';$('syB').innerHTML=btns||''}
const B=(a,t,p)=>`<button type="button" class="${p?'p':''}" data-d="${a}">${t}</button>`;
function pulse(on){B3.wires.forEach(w=>{const h=on&&st.f&&st.f.w&&st.f.w.includes(w);if(h||w.dr){w.dr=h;const m=w.m.material;m.emissive.setHex(h?0xff1a1a:0);m.emissiveIntensity=h?.75+.5*Math.sin(performance.now()/160):0}})}
function detail(){const f=st.f;if(!f||!st.open){dcx.hidden=true;return}dcx.hidden=false;const h=`<div><h4>الخطأ</h4><p>${f.what}</p></div><div><h4>السبب</h4><p>${f.why}</p></div><div><h4>الصحيح</h4><p>${f.right}</p>${f.plan&&canFix()?`<div class="da">${B('fix','صحّحه أمامي',1)}</div>`:''}</div><button type="button" class="dx" data-d="ex" aria-label="أغلق الشرح">×</button>`;if(dcx.dataset.h!==h){dcx.dataset.h=h;dcx.innerHTML=h}}
/* الهاتف: كل مرحلة تفتح على خانتها، فلا يستقبل الطالبَ لوحٌ أبيض */
let lastPh=null;const phoneTab=ph=>{const k=(B3.ms&&B3.ms.id)+'|'+ph;if(k===lastPh)return;lastPh=k;if(innerWidth<1000&&!room())zone(ph===1||ph===4?'les':'parts')};
function tick(){const nw=!lx.hidden&&typeof LX!=='undefined'?LX.S.ms.n:!$('nb').hidden&&typeof cur!=='undefined'&&cur?cur.name:B3.ms?B3.ms.n:'';if($('nowX').textContent!==nw)$('nowX').textContent=nw;if(b3.hidden||!A.ctl)return;arrange();if(typeof BK!=='undefined'&&BK)BK.check();perExp();const ph=T().st;phoneTab(ph);if(st.busy)return;
 const fc=typeof SKN!=='undefined'&&SKN.ST.fc;if(fc){if(st.f){A.hint([],0);st.f=null}st.open=false;b3.dataset.fault=0;say.classList.remove('cap');line(fc.a,fc.b,fc.won?'ok':'',fc.btns.map(([c,t,p])=>`<button type="button" class="${p?'p':''}" data-fc="${c}">${t}</button>`).join(''));detail();return}
 let F=[];try{F=ph===1?[]:DR.scan()}catch(e){console.error(e)}const live=st.msg&&performance.now()<st.msg.t&&st.msg.m===B3.ms&&st.msg.h===A.hist.length,cap=!$('tuCap').hidden&&!(live&&st.msg.btn),hard=F.find(f=>!f.soft)||(!cap&&ph!==2&&!live?F[0]:null);
 if((hard&&hard.id)!==(st.f&&st.f.id)){st.open=false;if(st.f&&st.f.tm)A.hint([],0)}st.f=hard||null;b3.dataset.fault=hard?1:0;
 if(hard){say.classList.remove('cap');if(hard.tm&&!A.arm)A.hint(hard.tm,2);line(hard.what,hard.soft?hard.why:'','err'+(hard.soft?' soft':''),(st.open?'':B('why','لماذا هذا خطأ؟'))+B('see','أين مكانه؟')+(hard.plan&&canFix()?B('fix',hard.soft?'صحّحها عني':'صحّحه أمامي',1):''))}
 else if(cap){say.classList.add('cap');st.key='';say.dataset.k=''}
 else{say.classList.remove('cap');if(live)line(st.msg.a,st.msg.b,'ok',st.msg.btn);else{st.msg=null;const [a,b]=DR.summary();line(a,b,'','')}}
 detail()}
const wait=ms=>new Promise(r=>setTimeout(r,matchMedia('(prefers-reduced-motion:reduce)').matches?ms*.5:ms));
/* التصحيح أمام الطلاب: خطوة تُقال ثم تُنفَّذ، وبعدها قراءة قبل وبعد */
async function fix(){const f=st.f;if(!f||!f.plan||st.busy)return;st.busy=true;st.open=false;detail();const g0=DR.gauge(),i0=g0&&g0.i;if(typeof TU!=='undefined'&&TU)TU.T.busy++;
 try{for(let i=0;i<f.plan.length;i++){line(`${f.plan.length>1?`<small>${i+1} من ${f.plan.length}</small> `:''}${f.plan[i][0]}`,'','do','');await wait(1100);f.plan[i][1]();A.panel();await wait(900)}
  if(f.post)for(const p of f.post)if(p.avg<-1e-3)DR._.flip(p);A.commit()}catch(e){console.error(e)}finally{if(typeof TU!=='undefined'&&TU)TU.T.busy--}
 await wait(900);const g=DR.gauge(),n=v=>'\u2066'+(v<.1?(v*1e3).toFixed(1)+' mA':v.toFixed(2)+' A')+'\u2069';st.busy=false;st.f=null;
 st.msg={h:A.hist.length,m:B3.ms,t:performance.now()+14000,a:'صُحّحت الدائرة',b:(g&&i0!=null&&Math.abs(g.i-i0)>.05*Math.max(g.i,i0)?`تيار ${DR.nm(g.p)} كان ${n(i0)} وصار <em>${n(g.i)}</em>. `:'')+f.right.replace(/<\/?em>/g,''),btn:B('undo','رجّع الخطأ للمقارنة')};tick()}
function onAct(e){const c=e.target.closest('[data-fc]');if(c){SKN.fcAct(c.dataset.fc);st.key='';tick();return}const b=e.target.closest('[data-d]');if(!b)return;const k=b.dataset.d,f=st.f;if(k==='why'){st.open=true;st.key='';tick()}else if(k==='ex'){st.open=false;st.key='';tick()}else if(k==='fix')fix();
 else if(k==='see'&&f){if(f.tm)A.hint(f.tm,6);const p=f.p[0]||(f.tm&&f.tm[0]&&f.tm[0].p);if(p){A.setSel(p);A.cmd('zoom')}}else if(k==='undo'){st.msg=null;A.cmd('undo');A.kick()}else if(k==='home'){st.msg=null;st.key='';A.cmd('home');tick()}else if(k==='empty'){st.msg=null;A.cmd('clr');st.key='';SH.tell('المنضدة فارغة','اسحب قطعة من خانة القطع.',B('undo','رجّع دائرتي'))}}
say.addEventListener('click',onAct);dcx.addEventListener('click',onAct);
addEventListener('keydown',e=>{if(e.key==='Escape'&&st.open){st.open=false;st.key='';tick();const b=say.querySelector('[data-d=why]');b&&b.focus()}});
/* ── حجم اللوح وتبويبات الهاتف ── */
$('syG').addEventListener('click',()=>{st.big=!st.big;doc.classList.toggle('conbig',st.big);$('syG').setAttribute('aria-pressed',st.big);for(const g of[$('syG'),lg2]){g.setAttribute('aria-pressed',st.big);g.querySelector('span').textContent=st.big?'صغّر اللوح':'كبّر اللوح'}});
function zone(z){st.tab=z;con.dataset.z=z;tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.z===z))}
/* المنضدة الحرة بلا درس: نبدأ بالراسم بدل خانة فارغة */
let lastM=null,np=0,lst=0;function perExp(){const m=B3.ms,sg=typeof TU!=='undefined'&&TU?TU.T.st:0,own=A.ownV&&sg!==lst;/* المدرّس كبّر المنظر بيده: الانتقال بين المراحل لا يرجّعه */lst=sg;/* قطعة خرجت من الإطار: نرجع للمنظر الذي يضم كل القطع */if(m===lastM&&np!==A.parts.length&&!A.act){np=A.parts.length;const w=stage.clientWidth,hh=stage.clientHeight,R=stage.getBoundingClientRect();if(!own&&A.parts.some((p,i)=>{const s=B3.scr(i),x=s[0]-R.left,y=s[1]-R.top;return x<50||x>w-50||y<30||y>hh-30}))A.goHome()}if(!m||m===lastM)return;lastM=m;np=A.parts.length;A.goHome();if(!m.sol.length)tb.click();else if(lesson.dataset.v==='scp'){const q=lt.querySelector('[data-tab=exp]');if(q)q.click()}}
tabs.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.z==='x')return panel(0);auto=0;zone(b.dataset.z);if(room())con.dataset.open=1});zone('parts');
/* ── القطعة المختارة: قيمها هنا، ومعها كيف تعمل ── */
const cx=$('b3ctx'),noneEl=$('selNone');let hid=null;
new MutationObserver(()=>{const vis=!cx.hidden;noneEl.hidden=vis;const s=A.sel;if(vis&&s&&!s.w&&DR.HOW[s.t]&&!cx.querySelector('.how')){const h=DR.HOW[s.t];const d=mk('div','how',`<p>${niceH(h[0])}</p><dl><dt>توصيلها</dt><dd>${niceH(h[1])}</dd><dt>أشهر خطأ</dt><dd>${niceH(h[2])}</dd></dl>`);cx.appendChild(d)}
 const id=vis&&s?(s.w?'w':s.uid):null;if(id!==hid){hid=id;cx.scrollTop=0;if(room()){if(id!=null){const open=con.dataset.open==='1'&&!auto,p=s&&!s.w?A.parts.indexOf(s):-1,R=stage.getBoundingClientRect(),x=p>=0?B3.scr(p)[0]-R.left:0;if(open)zone('sel')}}/* في عرض الصف اللوح يفتح بزرّه فقط: فتحه مع كل لمسة كان يغطي المقياس لحظة الانحراف */
  else if(id!=null){if(innerWidth>=1000||T().st!==2&&!A.act&&!spawnT())zone('sel')}else if(st.tab==='sel')zone('parts')}}).observe(cx,{attributes:true,attributeFilter:['hidden'],childList:true});
/* ── خيط الظاهرة: حافة الشريط نفسها تمثّل ما يجري الآن.
   المنضدة: سلك تتحرك فيه الشحنات بسرعة تتبع التيار المحسوب، ينقطع إذا انقطعت الدائرة ويحمرّ عند القصر.
   الضوء: موجة بلون المصدر من أول السكة إلى الشاشة، سعتها بعد كل قطعة من الشدة المحسوبة. ── */
const still=matchMedia('(prefers-reduced-motion:reduce)');
function thread(host,paint){const c=mk('canvas','thr');c.setAttribute('aria-hidden','true');host.prepend(c);const x=c.getContext('2d');let last=0,W=0,H=0,D=1;
 new ResizeObserver(()=>{D=Math.min(2,devicePixelRatio||1);W=c.clientWidth;H=c.clientHeight;c.width=W*D;c.height=H*D}).observe(c);
 const f=t=>{requestAnimationFrame(f);if(document.hidden||!W||t-last<30)return;const dt=Math.min(.06,(t-last)/1000);last=t;x.setTransform(D,0,0,D,0,0);x.clearRect(0,0,W,H);paint(x,W,H,still.matches?0:dt,t/1000)};requestAnimationFrame(f)}
const thr={ph:0,v:0,cut:0,full:0,mode:'none'};
function circuitState(){const q=DR.state(),f=st.f&&st.f.id,i=q.i,sg=q.ac?Math.sign((q.s&&q.s.i)||1):q.k==='drain'?-1:1;
 return {mode:q.k==='none'?'none':f&&/^short/.test(f)||i>30?'hot':q.k==='full'?'full':/^(run|charge|drain)$/.test(q.k)?'run':q.k==='open'?'cut':'still',i,ac:q.ac,sg}}
thread(say,(x,W,H,dt,t)=>{if(b3.hidden)return;const s=circuitState(),y=H/2,yel='#E3C24E',run=s.mode==='run',hot=s.mode==='hot';thr.mode=s.mode;
 const goal=hot?520:run?28+62*Math.max(0,Math.log10(s.i*1e4+1)):0;thr.v+=(goal*s.sg*(A.paused?0:1)-thr.v)*Math.min(1,dt*6);thr.ph+=thr.v*dt;thr.cut+=((s.mode==='cut'?1:0)-thr.cut)*Math.min(1,dt*7||1);
 thr.full+=((s.mode==='full'?1:0)-thr.full)*Math.min(1,dt*7||1);const gap=Math.max(thr.cut*Math.min(64,W*.12),thr.full*H*.5),cx=W*.5;x.lineCap='round';x.lineWidth=H*.3;x.strokeStyle=hot?'#fff':s.mode==='none'?'rgba(255,255,255,.22)':run?yel:'#8D8A80';
 if(s.mode==='none')x.setLineDash([2,14]);x.beginPath();x.moveTo(-9,y);x.lineTo(cx-gap/2,y);x.moveTo(cx+gap/2,y);x.lineTo(W+9,y);x.stroke();x.setLineDash([]);
 if(thr.full>.3&&thr.cut<.3){/* متسعة ممتلئة: لوحان بينهما الشحنة، والسلك سليم بلا تيار */x.strokeStyle='#fff';x.lineWidth=H*.13;x.lineCap='butt';for(const k of[-1,1]){x.beginPath();x.moveTo(cx+k*gap/2,H*.06);x.lineTo(cx+k*gap/2,H*.94);x.stroke()}x.fillStyle='#fff';x.font=`700 ${Math.round(H*.62)}px sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText('+',cx+gap/2+H*.62,y+1);x.fillText('−',cx-gap/2-H*.62,y+1)}
 else if(gap>4){/* شفرة مفتوحة: الفجوة تُرى من آخر الصف */x.lineWidth=H*.2;x.strokeStyle='#fff';x.beginPath();x.moveTo(cx+gap/2,y);x.lineTo(cx-gap*.36,y-H*.36*thr.cut);x.stroke();x.fillStyle='#fff';for(const k of[-1,1]){x.beginPath();x.arc(cx+k*gap/2,y,H*.17,0,7);x.fill()}}
 if(s.mode==='none')return;const step=46,n=Math.ceil(W/step)+2,o=((-thr.ph%step)+step)%step;x.fillStyle=hot?'#8E2231':run?'#171619':'#4A4843';for(let k=-1;k<n;k++){const X=k*step+o;if(Math.abs(X-cx)<gap/2+(thr.full>.3?H*1.1:6))continue;x.beginPath();x.arc(X,y,H*.105,0,7);x.fill()}});
thread(lsay,(x,W,H,dt,t)=>{if(lx.hidden||typeof LX==='undefined'||!LX.T)return;const Tt=LX.T,L=Tt.scr?Tt.scr.x:150,y=H/2,fs=Math.max(10,Math.min(14,H*.6)),ft=`600 ${fs}px "IBM Plex Sans Arabic",Tahoma,sans-serif`,wS=(x.font=ft,x.measureText('المصدر').width+20),wE=x.measureText('الشاشة').width+14,X=c=>W-wS-(W-wS-wE)*Math.min(1,c/L);thr.lp=(thr.lp||0)+dt*(LX.S.pause?0:1)*3.2;
 const white=Tt.src.k==='white',rgb=v=>`rgb(${v.map(q=>Math.round(255*Math.min(1,.25+.75*q))).join()})`;let col=white?null:rgb(LX.mono(Tt.lam));if(white){col=x.createLinearGradient(0,y-H*.45,0,y+H*.45);[660,600,570,530,480,430].forEach((l,i)=>col.addColorStop(i/5,rgb(LX.mono(l))))}
 const wl=16+(Math.max(400,Math.min(700,Tt.lam||550))-400)*.05;x.lineWidth=2.4;x.lineJoin='round';
 for(const g of Tt.segs){const a=H*.42*Math.sqrt(Math.max(0,Math.min(1,g.s[0]))),x0=X(g.a),x1=X(g.b);x.strokeStyle=a<.35?'rgba(255,255,255,.3)':col;x.beginPath();for(let q=x0;q>=x1;q-=1.5){const Y=y+a*Math.sin(((W-q)/wl)*Math.PI*2-thr.lp*3);q===x0?x.moveTo(q,Y):x.lineTo(q,Y)}x.stroke();x.fillStyle='#fff';if(g.a>0)x.fillRect(x0-1.5,1,3,H-2)}
 x.fillStyle='#E3C24E';x.fillRect(W-wS+2,2,4,H-4);x.fillStyle='#fff';x.fillRect(X(L)-4,1,4,H-2);x.font=ft;x.textBaseline='middle';x.direction='rtl';x.fillStyle='#E9EDEE';x.textAlign='right';x.fillText('المصدر',W-4,y+1);x.textAlign='left';x.fillText('الشاشة',3,y+1)});
setInterval(tick,260);setInterval(()=>{if(!b3.hidden)pulse(!!st.f)},50);
/* بلا إطارات متراكبة: قياس ارتفاع اللوح للمشهد */
{const tb=document.querySelector('.tools');if(tb)new ResizeObserver(()=>document.documentElement.style.setProperty('--tbh',tb.offsetHeight+'px')).observe(tb)} /* شريط «انظر من» يجلس فوق صف الأدوات في عرض الصف مهما التفّ */
let rz=0;new ResizeObserver(()=>{clearTimeout(rz);rz=setTimeout(()=>{if(A.ctl){A.resize();A.goHome(1)}},120)}).observe(stage);
A.HK.tell=(a,b,k,l)=>{st.msg={h:A.hist.length,m:B3.ms,t:performance.now()+(k==='home'?60000:7000),a,b,btn:B(k,l)};st.key='';tick()};
return {st,thr,open(z){if(room())panel(1,z);else zone(z)},B,tell(a,b,btn){st.msg={h:A.hist.length,m:B3.ms,t:performance.now()+30000,a,b,btn:btn||''};st.key='';tick()},tick,zone,fix,scan:()=>DR.scan()}})();
