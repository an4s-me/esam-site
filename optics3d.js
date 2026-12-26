/* مختبر الضوء: سكة بصرية ثلاثية الأبعاد تُركَّب بحرية. النمط على الشاشة يُحسب من الموجات نفسها:
   حيود فراونهوفر للشق والشقين والمحزّز، ومصفوفات الاستقطاب للشرائح، ومعادلات فرينل للسطح العاكس.
   الأطوال على السكة بالسنتمتر، وعلى الشاشة بالمليمتر. الزوايا تُقاس من الشاقول. */
const LX=(()=>{
'use strict';
const $=i=>document.getElementById(i),D=Math.PI/180,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),LR=t=>'\u2066'+t+'\u2069',nf=(x,d=2)=>{if(!isFinite(x))return '—';const r=Math.round(x*10**d)/10**d;return String(Object.is(r,-0)?0:r)};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let up=false,on=false,raf=0,R,sc,cam,ctl,root,tm=0,last=0,dirty=true;

/* ───── القطع ───── */
const TY={
 src:{n:'مصدر الضوء',fix:1},
 pol:{n:'شريحة مستقطِبة',w:4},
 slit1:{n:'شق واحد',w:4,ap:1},
 slit2:{n:'شقّان (يونك)',w:4,ap:1},
 grat:{n:'محزّز الحيود',w:4,ap:1},
 surf:{n:'سطح عاكس',w:9},
 screen:{n:'الشاشة',w:3}};
const DEF={src:{x:0,k:'laser',lam:600,m:1,pol:0,pa:0},pol:{x:40,phi:0},slit1:{x:40,a:.1},slit2:{x:40,a:.05,d:.2},grat:{x:40,N:5000},surf:{x:60,th:40,n:1.33},screen:{x:140}};
const VAR={
 src:[{k:'k',l:'نوع المصدر',o:[['laser','أحادي اللون، متشاكه (ليزر)'],['white','ضوء أبيض'],['incoh','أحادي اللون، غير متشاكه']]},{k:'lam',l:'الطول الموجي λ',a:400,b:700,s:5,u:'nm',if:e=>e.k!=='white',h:'lam'},{k:'pol',l:'اهتزاز الضوء',o:[[0,'غير مستقطب'],[1,'مستقطب استوائياً']]},{k:'pa',l:'اتجاه اهتزازه عن الشاقول',a:0,b:175,s:5,u:'°',if:e=>+e.pol===1},{k:'m',l:'الوسط الذي غُمر فيه الجهاز',o:[[1,'هواء n = 1'],[1.33,'ماء n = 1.33'],[1.5,'زيت n = 1.5']],if:()=>!S.els.some(q=>q.t==='surf')}],
 pol:[{k:'phi',l:'محور النفاذ عن الشاقول',a:0,b:180,s:5,u:'°',h:'phi'}],
 slit1:[{k:'a',l:'عرض الشق',a:.02,b:.4,s:.01,u:'mm',h:'a'}],
 slit2:[{k:'d',l:'البعد بين الشقين d',a:.1,b:1,s:.05,u:'mm'},{k:'a',l:'عرض كل شق',a:.02,b:.09,s:.01,u:'mm'}],
 grat:[{k:'N',l:'عدد الحزوز',a:1000,b:10000,s:500,u:'line/cm'}],
 surf:[{k:'th',l:'زاوية السقوط θ',a:0,b:85,s:1,u:'°'},{k:'n',l:'معامل انكسار الوسط',a:1.1,b:2.5,s:.01,u:'',h:'n'}],
 screen:[]};

/* ───── التجارب ───── */
const E=(t,o)=>({t,...DEF[t],...o});
const MS=[
 {id:'young',n:'شقّا يونك',law:'Δy = λL / d',goal:'قِس فاصلة الهدب Δy بالعلامتين على الشاشة المقرّبة، ثم احسب الطول الموجي للضوء.',els:()=>[E('src',{lam:600}),E('slit2',{x:40}),E('screen',{x:140})],
  mys:{k:'lam',on:'src',l:'الطول الموجي λ',u:'nm',gen:()=>430+5*Math.floor(Math.random()*50),tol:.05,help:'من القانون: λ = Δy · d / L. انتبه للوحدات: 1 mm = 10⁶ nm.'},
  plot:{xl:'البعد L (cm)',yl:'فاصلة الهدب Δy (mm)',x:t=>t.L,y:()=>cal().dy,f:(x,t)=>t.lm*1e-6*x*10/ap(t).d,xr:[0,170]},
  tasks:[['اجعل بين العلامتين 4 فواصل أو أكثر',()=>S.nf>=4],['غيّر البعد L وسجّل 3 قراءات',()=>rec().length>=3],['بدّل المصدر إلى ضوء أبيض',()=>S.flag.white],['جرّب ضوءاً غير متشاكه',()=>S.flag.incoh]]},
 {id:'slit',n:'حيود الشق الواحد',law:'a · sin θ = m λ',goal:'لاحظ أن الهداب المركزي أعرض الهدب وأشدّها إضاءة، وأن تضييق الشق يوسّعه.',els:()=>[E('src',{lam:650}),E('slit1',{x:40,a:.1}),E('screen',{x:160})],
  mys:{k:'a',on:'slit1',l:'عرض الشق',u:'mm',gen:()=>.05+.01*Math.floor(Math.random()*14),tol:.07,help:'أول هداب معتم على بُعد y من المركز: a = λ L / y.'},
  plot:{xl:'عرض الشق (mm)',yl:'بُعد أول هداب معتم (mm)',x:t=>ap(t).a,y:()=>cal().dy,f:(x,t)=>t.lm*1e-6*t.L*10/x,xr:[.02,.4]},
  tasks:[['ضيّق الشق إلى 0.05 mm أو أقل',()=>S.flag.narrow],['ضع العلامة الأولى في المركز والثانية على أول هداب معتم، وسجّل',()=>rec().length>=1],['قارن الأحمر بالبنفسجي',()=>S.flag.violet&&S.flag.red]]},
 {id:'grating',n:'محزّز الحيود',law:'d · sin θ = m λ',goal:'خطوط مضيئة واضحة المعالم متباعدة. اعرف الطول الموجي من موضع الخط الأول.',els:()=>[E('src',{lam:550}),E('grat',{x:80,N:5000}),E('screen',{x:130})],
  mys:{k:'lam',on:'src',l:'الطول الموجي λ',u:'nm',gen:()=>430+5*Math.floor(Math.random()*50),tol:.04,help:'d = 1/N بالسنتمتر، و tan θ = y / L، ثم λ = d · sin θ للرتبة الأولى (m = 1).'},
  plot:{xl:'الطول الموجي λ (nm)',yl:'بُعد الخط الأول (mm)',x:t=>t.lam,y:()=>cal().dy,f:(x,t)=>{const s=x/t.m*1e-6*ap(t).N/10;return s<1?t.L*10*Math.tan(Math.asin(s)):NaN},xr:[400,700]},
  tasks:[['زد عدد الحزوز وراقب تباعد الخطوط',()=>S.flag.dense],['بدّل إلى ضوء أبيض: الهداب المركزي أبيض وعلى جانبيه أطياف',()=>S.flag.white],['قِس بُعد الخط الأول عن المركز وسجّل',()=>rec().length>=1]]},
 {id:'malus',n:'المستقطِب والمحلِّل',law:'I = I_0 cos²θ',goal:'دوّر المحلِّل وراقب الخلية: تنعدم الشدة عندما يتعامد محورا النفاذ.',els:()=>[E('src',{lam:580}),E('pol',{x:50,phi:0}),E('pol',{x:100,phi:30}),E('screen',{x:150})],
  mys:{k:'phi',on:'pol',l:'محور المستقطِب الأول عن الشاقول',u:'°',gen:()=>10*(1+Math.floor(Math.random()*16)),tol:3,abs:1,help:'دوّر المحلِّل حتى تنعدم القراءة. محور المستقطِب عمودي على محور المحلِّل عندها.'},
  plot:{xl:'زاوية محور المحلِّل (°)',yl:'الشدة (٪)',x:()=>pols()[1]?pols()[1].phi:NaN,y:t=>cell(t),f:(x,t)=>{const p=pols();return p.length>1?50*Math.cos((x-p[0].phi)*D)**2:NaN},xr:[0,180]},
  tasks:[['اجعل المحورين متعامدين: الشدة صفر',()=>S.flag.dark],['سجّل 4 قراءات لزوايا مختلفة',()=>rec().length>=4],['أضف شريحة ثالثة بينهما بزاوية 45°: يعود الضوء',()=>S.flag.three]]},
 {id:'brew',n:'الاستقطاب بالانعكاس',law:'tan θ_p = n',goal:'غيّر زاوية السقوط والمحلِّل أفقي المحور حتى تنعدم القراءة: تلك زاوية بروستر.',els:()=>[E('src',{lam:580}),E('surf',{x:70,th:40,n:1.33}),E('pol',{x:110,phi:90}),E('screen',{x:150})],
  mys:{k:'n',on:'surf',l:'معامل انكسار الوسط n',u:'',gen:()=>+(1.3+.05*Math.floor(Math.random()*20)).toFixed(2),tol:.04,help:'اجعل محور المحلِّل 90° وابحث عن الزاوية التي تنعدم عندها القراءة، ثم n = tan θp.'},
  plot:{xl:'زاوية السقوط (°)',yl:'الشدة بعد المحلِّل (٪)',x:()=>S.els.find(e=>e.t==='surf').th,y:t=>cell(t),f:(x,t)=>{const s=S.els.find(e=>e.t==='surf'),k=x;return trace({...s,th:k}).out*100},xr:[0,85]},
  tasks:[['اضبط زاوية بروستر: tan θ = n',()=>S.flag.brew],['دوّر المحلِّل عندها إلى 0° ثم 90°',()=>S.flag.brew0&&S.flag.brew],['بدّل الوسط وأعد القياس',()=>S.flag.nchg]]},
 {id:'free',n:'سكة حرّة',law:'',goal:'ركّب ما تشاء على السكة: الترتيب والمسافات والزوايا كلها بيدك، والنمط يُحسب مباشرة.',els:()=>[E('src',{}),E('screen',{x:150})],plot:null,tasks:[]}];

const S={ms:MS[0],els:[],sel:null,vec:true,play:true,A:0,B:3,nf:1,recs:{},flag:{},mys:null,zoom:0,room:false,tab:'exp'};
const rec=()=>S.recs[S.ms.id]||(S.recs[S.ms.id]=[]),pols=()=>S.els.filter(e=>e.t==='pol').sort((a,b)=>a.x-b.x),ap=t=>t.ap||{d:NaN,a:NaN,N:NaN};
let W=10,uid=0;const add=e=>{e.id=++uid;S.els.push(e);return e};

/* ───── الفيزياء ───── */
function fresnel(th,n){const i=th*D,t=Math.asin(Math.sin(i)/n),ci=Math.cos(i),ct=Math.cos(t);return {t,rs:(ci-n*ct)/(ci+n*ct),rp:(n*ci-ct)/(n*ci+ct)}}
/* تتبّع الشعاع: حالة الاستقطاب [S0,S1,S2] مع S1 = شاقولي − أفقي، وعمليات المتجه لرسم الاهتزاز */
function trace(ov){const L=S.els.map(e=>ov&&e.t==='surf'?ov:e).sort((a,b)=>a.x-b.x),src=L.find(e=>e.t==='src'),scr=L.find(e=>e.t==='screen');let s=+src.pol?[1,Math.cos(2*src.pa*D),Math.sin(2*src.pa*D)]:[1,0,0],ops=[],segs=[],x=src.x,a=null,sf=null;
 for(const e of L){if(e===src)continue;if(e.x>scr.x)break;segs.push({a:x,b:e.x,s:s.slice(),ops:ops.slice(),ap:a,sf:!!sf});x=e.x;
  if(e.t==='pol'){const c=Math.cos(2*e.phi*D),k=Math.sin(2*e.phi*D),I=.5*(s[0]+s[1]*c+s[2]*k);s=[I,I*c,I*k];ops=[...ops,{p:e.phi*D}]}
  else if(e.t==='surf'){const f=fresnel(e.th,e.n),A=f.rs**2,B=f.rp**2;sf={e,f,in:s.slice()};sf.T=[.5*((2-A-B)*s[0]+(B-A)*s[1]),.5*((B-A)*s[0]+(2-A-B)*s[1]),0];s=[.5*((A+B)*s[0]+(A-B)*s[1]),.5*((A-B)*s[0]+(A+B)*s[1]),f.rs*f.rp*s[2]];ops=[...ops,{s:f.rs,q:f.rp}]}
  else if(TY[e.t].ap)a=e;
  if(e===scr)break}
 const r={segs,s,out:s[0],deg:s[0]>1e-9?Math.hypot(s[1],s[2])/s[0]:0,ap:a,sf,L:a?scr.x-a.x:NaN,lam:src.lam,m:+src.m||1,lm:src.lam/(+src.m||1),src,scr};return r}
const sinc2=u=>Math.abs(u)<1e-7?1:(Math.sin(u)/u)**2;
/* الشدة النسبية على الشاشة عند y (mm) لطول موجي λ (nm)، منسوبة إلى أعلى قيمة */
function rel(t,y,lam){lam/=t.m||1;const e=t.ap;if(!e)return Math.exp(-(y*y)/(2*1.1*1.1));const L=t.L*10,s=y/Math.hypot(y,L)/(lam*1e-6);
 /* شاشة قريبة من شق عريض (a²/λL كبير): فراونهوفر لا يكفي، فتُجمع مويجات هويغنز مباشرة */
 if(e.t==='slit1'){const k=2*Math.PI/(lam*1e-6);if(e.a*e.a/(lam*1e-6*L)>.25){let c=0,q=0;const n=72;for(let i=0;i<n;i++){const x=y-((i+.5)/n-.5)*e.a,p=k*x*x/(Math.sqrt(L*L+x*x)+L);c+=Math.cos(p);q+=Math.sin(p)}return (c*c+q*q)/(n*n)}return sinc2(Math.PI*e.a*s)}
 /* الشقان: لكل شق غلاف حيوده حول مركزه، والطور من فرق المسار الحقيقي r₁ − r₂ */
 if(e.t==='slit2'){const u=y-e.d/2,v=y+e.d/2,r1=Math.hypot(u,L),r2=Math.hypot(v,L),g=w=>Math.abs(w)<1e-7?1:Math.sin(w)/w,A=g(Math.PI*e.a*u/r1/(lam*1e-6)),B=g(Math.PI*e.a*v/r2/(lam*1e-6));return t.src.k==='incoh'?(A*A+B*B)/4:(A*A+B*B+2*A*B*Math.cos(2*Math.PI*(v*v-u*u)/(r1+r2)/(lam*1e-6)))/4}
 const d=10/e.N,N=Math.round(1.2/d),g=Math.PI*d*s,sg=Math.sin(g),m=Math.abs(sg)<1e-6?1:(Math.sin(N*g)/(N*sg))**2;return sinc2(.15*g)*m}
const WL=[];for(let l=405;l<=695;l+=12)WL.push(l);
const G=(x,m,a,b)=>Math.exp(-.5*((x-m)/(x<m?a:b))**2),xyz=l=>[1.056*G(l,599.8,37.9,31)+.362*G(l,442,16,26.7)-.065*G(l,501.1,20.4,26.2),.821*G(l,568.8,46.9,40.5)+.286*G(l,530.9,16.3,31.1),1.217*G(l,437,11.8,36)+.681*G(l,459,26,13.8)],
 lin=c=>[3.2406*c[0]-1.5372*c[1]-.4986*c[2],-.9689*c[0]+1.8758*c[1]+.0415*c[2],.0557*c[0]-.204*c[1]+1.057*c[2]];
const mono=l=>{const c=lin(xyz(l)).map(v=>Math.max(0,v)),m=Math.max(...c)||1;return c.map(v=>v/m)};
const WRGB=WL.map(l=>lin(xyz(l))),WSUM=WRGB.reduce((a,c)=>a.map((v,i)=>v+c[i]),[0,0,0]);
function I(t,y){return t.src.k==='white'?WL.reduce((a,l)=>a+rel(t,y,l),0)/WL.length:rel(t,y,t.lam)}
function color(t,y){if(t.src.k!=='white'){const i=rel(t,y,t.lam);return mono(t.lam).map(v=>v*i)}const c=[0,0,0];WL.forEach((l,j)=>{const i=rel(t,y,l);for(let k=0;k<3;k++)c[k]+=WRGB[j][k]*i});return c.map((v,k)=>Math.max(0,v/WSUM[k]))}
/* قراءة الخلية: عند العلامة الأولى إن وُجد نمط، وإلا شدة الحزمة كلها. ٪ من ضوء المصدر */
const cell=t=>t.out*100*(t.ap?I(t,S.A):1);
const NICE=[4,6,10,15,25,40,60,100,150,250,400,600];
function halfW(t){if(S.zoom)return S.zoom;const e=t.ap;if(!e)return 6;const l=(t.src.k==='white'?600:t.lam)/t.m,L=t.L*10;let w;if(e.t==='slit2')w=5.3*l*1e-6*L/e.d;else if(e.t==='slit1')w=3.3*l*1e-6*L/e.a;else{const s=k=>k*l*1e-6*e.N/10,m=s(2)<.9?2:1;w=s(m)<.97?1.25*L*Math.tan(Math.asin(s(m))):600}return NICE.find(v=>v>=w)||600}
const cal=()=>{const d=Math.abs(S.B-S.A);return {d,dy:d/S.nf}};

/* ───── المشهد ───── */
const X0=10,W3=7.4,H3=3.3,Y0=2.15,mats={};
const wp=x=>X0-x/10;
function frame(t){/* موضع نقطة على المسار واتجاه الشعاع بعد السطح */const s=t.sf,d0=new THREE.Vector3(-1,0,0),o=new THREE.Vector3(X0,Y0,0);if(!s)return {at:x=>o.clone().addScaledVector(d0,x/10),dir:()=>d0,turn:0};
 const g=Math.PI-2*s.e.th*D,d1=new THREE.Vector3(-Math.cos(g),0,-Math.sin(g)),p=o.clone().addScaledVector(d0,s.e.x/10);return {at:x=>x<=s.e.x?o.clone().addScaledVector(d0,x/10):p.clone().addScaledVector(d1,(x-s.e.x)/10),dir:x=>x<=s.e.x?d0:d1,turn:-g,p,d1}}
const std=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.55,metalness:.25,...o}),mesh=(g,m,x=0,y=0,z=0)=>{const k=new THREE.Mesh(g,m);k.position.set(x,y,z);return k};
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),cyl=(a,b,h,s=40)=>new THREE.CylinderGeometry(a,b,h,s);
function tex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t}
const FT='"Readex Pro","Segoe UI",Tahoma,sans-serif';
function tag(txt){const m=new THREE.SpriteMaterial({map:tex(512,96,(g,w,h)=>{g.font='600 44px '+FT;g.direction='rtl';g.textAlign='center';g.textBaseline='middle';const tw=Math.min(w-20,g.measureText(txt).width+44);g.fillStyle='rgba(8,12,24,.78)';g.beginPath();const x=(w-tw)/2,r=26;g.moveTo(x+r,8);g.arcTo(x+tw,8,x+tw,h-8,r);g.arcTo(x+tw,h-8,x,h-8,r);g.arcTo(x,h-8,x,8,r);g.arcTo(x,8,x+tw,8,r);g.fill();g.fillStyle='#F2F5FA';g.fillText(txt,w/2,h/2+3,w-60)}),depthTest:false,transparent:true}),s=new THREE.Sprite(m);s.scale.set(2.9,.544,1);s.renderOrder=20;return s}
function carrier(){const g=new THREE.Group(),m=mats.metal;g.add(mesh(box(.9,.24,1.15),mats.dark,0,.42,0),mesh(cyl(.09,.09,1.1,20),m,0,1.05,0),mesh(cyl(.17,.17,.16,20),mats.dark,0,.62,0));return g}
/* كل قطعة تُبنى ومحورها الموجب X معاكس لاتجاه الضوء */
const MK={
 src(e){const g=new THREE.Group(),w=e.k==='white';g.add(mesh(box(2.3,1.15,1.15),std(w?0x4a5674:0x33406a),1.1,Y0,0),mesh(box(.5,1.5,.8),mats.dark,1.1,.85,0),mesh(cyl(.3,.34,.35),mats.metal,-.15,Y0,0));g.children[2].rotation.z=Math.PI/2;const c=w?[1,1,.95]:mono(e.lam);const l=mesh(cyl(.13,.13,.05),new THREE.MeshBasicMaterial({color:new THREE.Color(...c)}),-.34,Y0,0);l.rotation.z=Math.PI/2;g.add(l);g.userData.top=1.05;return g},
 pol(e){const g=carrier(),k=new THREE.Group();k.position.y=Y0;const ring=mesh(new THREE.TorusGeometry(.98,.13,16,64),mats.dark);ring.rotation.y=Math.PI/2;const dial=mesh(new THREE.RingGeometry(.86,1.1,72),new THREE.MeshBasicMaterial({map:mats.dial,transparent:true,side:THREE.DoubleSide}));dial.rotation.y=Math.PI/2;dial.position.x=.15;
  const disc=mesh(new THREE.CircleGeometry(.86,56),new THREE.MeshBasicMaterial({map:mats.film,transparent:true,opacity:.62,side:THREE.DoubleSide,depthWrite:false}));disc.rotation.y=Math.PI/2;const ax=new THREE.Group();ax.add(disc,mesh(box(.05,1.72,.05),new THREE.MeshBasicMaterial({color:0x00D9FF}),.03,0,0),mesh(box(.16,.42,.16),new THREE.MeshStandardMaterial({color:0xFCD904,roughness:.4}),0,1.3,0));ax.children[2].userData.knob=1;const grab=mesh(new THREE.SphereGeometry(.42,12,10),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}),0,1.35,0);grab.userData.knob=1;ax.add(grab);ax.rotation.x=-e.phi*D;k.add(ring,dial,ax);g.add(k);g.userData.ax=ax;g.userData.top=1.75;return g},
 plate(draw){const g=carrier(),m=mats.dark;g.add(mesh(box(.12,2.1,2.1),std(0x232c44,{roughness:.8}),0,Y0,0));const t=tex(256,256,draw),f=mesh(new THREE.PlaneGeometry(1.8,1.8),new THREE.MeshBasicMaterial({map:t}),.066,Y0,0),b=f.clone();f.rotation.y=Math.PI/2;b.rotation.y=-Math.PI/2;b.position.x=-.066;g.add(f,b);for(const y of [-1.08,1.08])g.add(mesh(box(.2,.12,2.25),m,0,Y0+y,0));g.userData.top=1.4;return g},
 slit1(e){const w=6+e.a*70;return MK.plate((g,W,H)=>{g.fillStyle='#0d111c';g.fillRect(0,0,W,H);g.fillStyle='#dfe9ff';g.fillRect(W/2-w/2,40,w,H-80)})},
 slit2(e){const s=14+e.d*58,w=4+e.a*60;return MK.plate((g,W,H)=>{g.fillStyle='#0d111c';g.fillRect(0,0,W,H);g.fillStyle='#dfe9ff';g.fillRect(W/2-s/2-w/2,40,w,H-80);g.fillRect(W/2+s/2-w/2,40,w,H-80)})},
 grat(e){const p=cl(20-e.N/700,4,18);return MK.plate((g,W,H)=>{g.fillStyle='#1a2136';g.fillRect(0,0,W,H);g.fillStyle='#9fb4e8';for(let x=26;x<W-26;x+=p)g.fillRect(x,30,Math.max(1.2,p*.35),H-60)})},
 surf(e){const g=new THREE.Group(),t=mats.metal;const base=mesh(cyl(1.75,1.75,.16,64),new THREE.MeshStandardMaterial({map:mats.gonio,roughness:.7}),0,.62,0);g.add(base,mesh(cyl(.5,.6,.5),mats.dark,0,.32,0));
  const k=new THREE.Group();const sh=new THREE.Shape();sh.absarc(0,0,1.35,0,Math.PI,false);sh.lineTo(-1.35,0);const ge=new THREE.ExtrudeGeometry(sh,{depth:2.1,bevelEnabled:false,curveSegments:48});const m=new THREE.MeshStandardMaterial({color:0x8fd0ff,transparent:true,opacity:.26,roughness:.08,metalness:.1,side:THREE.DoubleSide,depthWrite:false}),b=mesh(ge,m);b.rotation.x=-Math.PI/2;b.position.y=.75;k.add(b);const ed=new THREE.LineSegments(new THREE.EdgesGeometry(ge,30),new THREE.LineBasicMaterial({color:0xbfe6ff,transparent:true,opacity:.7}));ed.rotation.copy(b.rotation);ed.position.copy(b.position);k.add(ed);
  const nl=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,Y0,-2.6),new THREE.Vector3(0,Y0,2.6)]),new THREE.LineDashedMaterial({color:0xE8EEF9,dashSize:.16,gapSize:.12,transparent:true,opacity:.75}));nl.computeLineDistances();k.add(nl);g.userData.k=k;g.add(k);g.userData.top=1.5;return g},
 screen(){const g=new THREE.Group();g.add(mesh(box(.16,H3+.3,W3+.35),mats.dark,-.1,Y0+.35,0),mesh(box(.3,.9,.3),mats.metal,-.1,.35,2.6),mesh(box(.3,.9,.3),mats.metal,-.1,.35,-2.6));const p=mesh(new THREE.PlaneGeometry(W3,H3),new THREE.MeshBasicMaterial({map:mats.scr}),.001,Y0+.35,0);p.rotation.y=Math.PI/2;g.add(p);g.userData.top=2.2;return g}};
let G3={},beams,vec,fan,arm,hl,refr;
function init3(){const cv=$('lxC');R=new THREE.WebGLRenderer({canvas:cv,antialias:!((navigator.deviceMemory||8)<=2),alpha:false});R.setPixelRatio(Math.min(devicePixelRatio||1,1.75));sc=new THREE.Scene();sc.background=new THREE.Color(0x0a1020);sc.fog=new THREE.Fog(0x0a1020,34,70);cam=new THREE.PerspectiveCamera(36,1,.1,120);
 ctl=new THREE.OrbitControls(cam,cv);ctl.enableDamping=true;ctl.dampingFactor=.09;ctl.minDistance=6;ctl.maxDistance=40;ctl.maxPolarAngle=1.5;ctl.screenSpacePanning=true;
 sc.add(new THREE.HemisphereLight(0xdbe6ff,0x1a2136,1.05));const d=new THREE.DirectionalLight(0xffffff,1.15);d.position.set(6,14,12);sc.add(d);const d2=new THREE.DirectionalLight(0x7fa4ff,.6);d2.position.set(-12,7,-9);sc.add(d2);
 Object.assign(mats,{metal:std(0x8b97ad,{metalness:.65,roughness:.35}),dark:std(0x34405e,{metalness:.4,roughness:.5}),
  dial:tex(512,512,(g,w)=>{g.translate(w/2,w/2);for(let i=0;i<360;i+=5){g.save();g.rotate(i*D);g.fillStyle=i%45?'#8fa0c4':'#FCD904';g.fillRect(-1.5,-w/2+4,i%45?2.5:5,i%15?20:36);g.restore()}}),
  film:tex(256,256,(g,w)=>{g.fillStyle='rgba(120,140,190,.5)';g.fillRect(0,0,w,w);g.strokeStyle='rgba(220,232,255,.55)';g.lineWidth=2;for(let x=6;x<w;x+=13){g.beginPath();g.moveTo(x,0);g.lineTo(x,w);g.stroke()}}),
  gonio:tex(512,512,(g,w)=>{g.fillStyle='#141c30';g.fillRect(0,0,w,w);g.translate(w/2,w/2);for(let i=0;i<360;i+=5){g.save();g.rotate(i*D);g.fillStyle=i%30?'#6f7fa3':'#dfe8ff';g.fillRect(-1.5,-w/2+6,3,i%10?14:28);g.restore()}})});
 mats.cv=document.createElement('canvas');mats.cv.width=1024;mats.cv.height=456;mats.scr=new THREE.CanvasTexture(mats.cv);mats.fcv=document.createElement('canvas');mats.fcv.width=512;mats.fcv.height=1;mats.ft=new THREE.CanvasTexture(mats.fcv);mats.ft.generateMipmaps=false;mats.ft.minFilter=THREE.LinearFilter;
 const table=mesh(box(56,.3,44),new THREE.MeshStandardMaterial({map:(()=>{const t=tex(256,256,(g,w)=>{g.fillStyle='#0e1628';g.fillRect(0,0,w,w);g.fillStyle='#060a14';for(const x of [64,192])for(const y of [64,192]){g.beginPath();g.arc(x,y,9,0,7);g.fill()}g.strokeStyle='rgba(120,150,210,.08)';g.strokeRect(0,0,w,w)});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(28,22);return t})(),roughness:.75,metalness:.35}),0,-.16,0);sc.add(table);
 const rail=(len)=>{const g=new THREE.Group();g.add(mesh(box(len,.22,.9),mats.metal,-len/2,.12,0),mesh(box(len,.05,.3),mats.dark,-len/2,.24,0));const t=tex(2048,64,(c,w,h)=>{c.fillStyle='#e9eef8';c.fillRect(0,0,w,h);c.fillStyle='#10182a';c.font='600 30px "Readex Pro",Tahoma';c.direction='ltr';c.textAlign='center';const n=len*10;for(let i=0;i<=n;i+=2){const x=w-i/n*w;c.fillRect(x-1,0,2,i%10?12:24);if(i%20===0&&i&&i<n)c.fillText(i,x,54)}});const p=mesh(new THREE.PlaneGeometry(len,.3),new THREE.MeshBasicMaterial({map:t}),-len/2,.13,.456);g.add(p);return g};
 root=new THREE.Group();sc.add(root);const r0=rail(20);r0.position.x=X0;root.add(r0);G3.rail=r0;arm=rail(14);arm.visible=false;root.add(arm);
 beams=new THREE.Group();root.add(beams);refr=new THREE.Group();root.add(refr);
 const NV=520;vec=new THREE.InstancedMesh(cyl(.026,.026,1,8),new THREE.MeshBasicMaterial({color:0xFF6B70}),NV);vec.instanceMatrix.setUsage(THREE.DynamicDrawUsage);vec.frustumCulled=false;root.add(vec);G3.hd=new THREE.InstancedMesh(new THREE.ConeGeometry(.075,.19,10),new THREE.MeshBasicMaterial({color:0xFF6B70}),NV);G3.hd.frustumCulled=false;root.add(G3.hd);
 G3.tip=new THREE.LineSegments(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0xFFD9DA,transparent:true,opacity:.9}));G3.tip.geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(NV*6),3));G3.tip.frustumCulled=false;root.add(G3.tip);
 {const NX=48,NY=26,g=new THREE.BufferGeometry(),p=new Float32Array((NX+1)*(NY+1)*3),u=new Float32Array((NX+1)*(NY+1)*2),ix=[];for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const k=j*(NX+1)+i;u[k*2]=i/NX;u[k*2+1]=.5;if(i<NX&&j<NY)ix.push(k,k+1,k+NX+1,k+1,k+NX+2,k+NX+1)}g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('uv',new THREE.BufferAttribute(u,2));g.setIndex(ix);fan=mesh(g,new THREE.MeshBasicMaterial({map:mats.ft,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,opacity:.55}));fan.userData={NX,NY};fan.frustumCulled=false;root.add(fan)}
 hl=mesh(new THREE.RingGeometry(1.05,1.2,56),new THREE.MeshBasicMaterial({color:0xFCD904,transparent:true,opacity:.9,side:THREE.DoubleSide}),0,.012,0);hl.rotation.x=-Math.PI/2;hl.visible=false;root.add(hl);
 bindPick(cv);new ResizeObserver(size).observe($('lxWrap'));size()}
function size(){if(!R||!T)return;const w=$('lxWrap').clientWidth,h=$('lxWrap').clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;cam.fov=cl(36*Math.pow(1.7/cam.aspect,.75),30,70);const bt=document.querySelector('.lxbt'),up2=w>860&&bt?bt.offsetHeight*.42-20:bt?bt.offsetHeight*.42-30:0;cam.setViewOffset(w,h,0,Math.max(0,up2),w,h);cam.updateProjectionMatrix();drawScr2();dirty=true}
let anim=null;
const VW={main:[[2.4,7.8,20],[.1,1.5,0]],top:[[0,25,1.2],[-.6,0,.6]],screen:[[3,4.4,5.2],[-6,2.2,0]],pol:[[8.5,4.6,9.5],[0,2,0]]};
function view(k,now){let [p,t]=VW[k];const tr=trace(),fr=frame(tr);if(k==='screen'){const q=fr.at(tr.scr.x),d=fr.dir(tr.scr.x);t=[q.x,2.4,q.z];const s=new THREE.Vector3(-d.z,0,d.x);p=[q.x-d.x*9.5+s.x*-2.2,5,q.z-d.z*9.5+s.z*-2.2]}else if(tr.sf&&k==='main'){p=[5.5,12.5,18.5];t=[2.2,.8,-3.2]}const P=new THREE.Vector3(...p),T=new THREE.Vector3(...t);if(now||matchMedia('(prefers-reduced-motion:reduce)').matches){cam.position.copy(P);ctl.target.copy(T);ctl.update()}else anim={t:0,p0:cam.position.clone(),t0:ctl.target.clone(),P,T};S.view=k;dirty=true}

/* ───── تحديث المشهد ───── */
const drop=o=>{o.traverse(k=>{if(k.geometry)k.geometry.dispose();if(k.material&&!Object.values(mats).includes(k.material)){if(k.material.map&&!Object.values(mats).includes(k.material.map))k.material.map.dispose();k.material.dispose()}});if(o.parent)o.parent.remove(o)};
const sig=e=>e.t==='src'?e.k+e.lam:e.t==='slit1'?e.a:e.t==='slit2'?e.a+'|'+e.d:e.t==='grat'?e.N:'';
const nameOf=e=>{if(e.t!=='pol')return e.t==='src'?(e.k==='white'?'ضوء أبيض':'المصدر'):TY[e.t].n;const p=pols(),i=p.indexOf(e);if(p.length===1)return S.els.some(q=>q.t==='surf'&&q.x<e.x)?'المحلِّل':'المستقطِب';return i===0?'المستقطِب':i===p.length-1?'المحلِّل':'شريحة وسطى'};
let T=null;
function sync(){T=trace();if(!R)return;const fr=frame(T),live=new Set();
 for(const e of S.els){let o=G3['e'+e.id];const s=sig(e),nm=nameOf(e);if(!o||o.userData.sig!==s){if(o)drop(o);o=MK[e.t](e);o.userData.sig=s;o.userData.id=e.id;root.add(o);G3['e'+e.id]=o;o.userData.nm=null}
  if(o.userData.nm!==nm){if(o.userData.tag)drop(o.userData.tag);const t=tag(nm);t.position.y=(e.t==='screen'?Y0+.35+H3/2:Y0+o.userData.top)+.42;o.add(t);o.userData.tag=t;o.userData.nm=nm}
  live.add('e'+e.id);const q=fr.at(e.x),d=fr.dir(e.x);o.position.set(q.x,0,q.z);o.rotation.y=Math.atan2(d.z,-d.x);if(e.t==='pol')o.userData.ax.rotation.x=-e.phi*D;if(e.t==='surf'){o.userData.k.rotation.y=Math.PI/2+e.th*D;o.rotation.y=0}}
 for(const k in G3)if(/^e\d/.test(k)&&!live.has(k)){drop(G3[k]);delete G3[k]}
 arm.visible=!!T.sf;if(T.sf){arm.position.set(fr.p.x,0,fr.p.z);arm.rotation.y=fr.turn}
 if(G3.rail)G3.rail.scale.x=T.sf?cl((T.sf.e.x+6)/200,.1,1):1;
 /* الحزم */
 while(beams.children.length)drop(beams.children[0]);while(refr.children.length)drop(refr.children[0]);
 const c=T.src.k==='white'?[1,1,.96]:mono(T.lam),col=new THREE.Color(...c),ray=(a,b,I,g)=>{if(I<1e-5)return;const v=b.clone().sub(a),l=v.length();if(l<.01)return;for(const [r,k] of [[.05,1],[.15,.3]]){const m=mesh(cyl(r,r,l,14),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:k*cl(.12+Math.sqrt(I),.12,1),blending:THREE.AdditiveBlending,depthWrite:false}));m.position.copy(a).addScaledVector(v,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize());g.add(m)}};
 for(const s of T.segs)if(!s.ap)ray(fr.at(s.a),fr.at(s.b),s.s[0],beams);
 if(T.sf){const f=T.sf.f,e=T.sf.e,a=e.th*D-f.t;/* المنكسر داخل نصف الأسطوانة ثم خارجه نصف قطرياً */const d=new THREE.Vector3(-Math.cos(a),0,Math.sin(a));ray(fr.p,fr.p.clone().addScaledVector(d,4.2),T.sf.T[0],refr)}
 fan.visible=!!T.ap;W=halfW(T);paint(T);
 if(T.ap){const {NX,NY}=fan.userData,p=fan.geometry.attributes.position.array;let k=0;for(let j=0;j<=NY;j++){const q=j/NY,w=.1+(W3-.1)*q,xq=T.ap.x+(T.scr.x-T.ap.x)*q,c0=fr.at(xq),d=fr.dir(xq),n=new THREE.Vector3(-d.z,0,d.x);for(let i=0;i<=NX;i++){const u=(i/NX-.5)*w;p[k++]=c0.x+n.x*u;p[k++]=Y0;p[k++]=c0.z+n.z*u}}fan.geometry.attributes.position.needsUpdate=true;fan.material.opacity=.7*cl(Math.sqrt(T.out),.12,1)}
 const e=S.els.find(q=>q.id===S.sel);hl.visible=!!e;if(e){const q=fr.at(e.x);hl.position.set(q.x,.26,q.z);hl.scale.setScalar(e.t==='surf'?1.75:e.t==='screen'?1.2:1)}
 dirty=true}
W=10;
function paint(t){const c=mats.cv,g=c.getContext('2d'),w=c.width,h=c.height,hh=h-64,im=g.createImageData(w,hh),br=t.ap?Math.sqrt(Math.max(t.out,0)):Math.sqrt(Math.max(t.out,0)),fc=mats.fcv.getContext('2d').createImageData(512,1),cy=hh/2,V=[];for(let j=0;j<hh;j++)V[j]=t.ap?Math.exp(-(((j-cy)/(hh*.36))**4)):0;
 const px=W*2/w;for(let i=0;i<w;i++){let q=[0,0,0];const y=((i+.5)/w-.5)*2*W;/* المحزّز: خطوطه أضيق من البكسل أحياناً، فيؤخذ متوسط العيّنات */const ns=t.ap&&t.ap.t==='grat'?21:1;for(let s=0;s<ns;s++){const k=color(t,y+((s+.5)/ns-.5)*px*(ns>1?4.2:1));for(let m=0;m<3;m++)q[m]=ns>1?Math.max(q[m],k[m]):q[m]+k[m]}
  for(let j=0;j<hh;j++){let v=V[j];if(!t.ap){const r2=((j-cy)*px)**2;v=Math.exp(-r2/(2*1.21))}const o=(j*w+i)*4;for(let m=0;m<3;m++)im.data[o+m]=cl(14+m*3+241*Math.pow(cl(q[m]*v*br,0,1),.6),0,255);im.data[o+3]=255}
  if(i%2===0){const o=(i>>1)*4;for(let m=0;m<3;m++)fc.data[o+m]=255*Math.pow(cl(q[m],0,1),.7);fc.data[o+3]=255}}
 g.putImageData(im,0,0);g.fillStyle='#e9eef8';g.fillRect(0,hh,w,64);g.fillStyle='#10182a';g.direction='ltr';g.font='600 27px "Readex Pro",Tahoma';g.textAlign='center';const st=step(W);for(let m=-Math.floor(W/st)*st;m<=W+1e-9;m+=st){const x=(m/W+1)/2*w;g.fillRect(x-1.5,hh,3,18);if(Math.abs(x-w/2)<w*.46)g.fillText(nf(Math.abs(m),2),x,hh+48)}for(let m=-W;m<=W+1e-9;m+=st/5)g.fillRect((m/W+1)/2*w-.7,hh,1.4,9);
 mats.fcv.getContext('2d').putImageData(fc,0,0);if(mats.scr){mats.scr.needsUpdate=true;mats.ft.needsUpdate=true}}
const step=w=>[.5,1,2,5,10,20,50,100,200].find(s=>w/s<=6)||200;
/* متجه المجال الكهربائي: كل قطار موجي له اتجاه عشوائي إن كان الضوء غير مستقطب، ثم تعمل عليه القطع نفسها */
const hash=n=>{const x=Math.sin(n*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const V_=[],mt=()=>V_[0]||(V_[0]={m:new THREE.Matrix4(),q:new THREE.Quaternion(),u:new THREE.Vector3(0,1,0),d:new THREE.Vector3(),p:new THREE.Vector3(),s:new THREE.Vector3()});
function vectors(){const t=G3.tip.geometry.attributes.position,h=G3.hd,o_=mt();let k=0,j=0;vec.visible=h.visible=G3.tip.visible=S.vec;if(!S.vec)return;const fr=frame(T),K=2*Math.PI/1.9,A=.98,NV=vec.instanceMatrix.count;
 for(const s of T.segs){if(s.ap)break;const n=Math.floor((s.b-s.a)/2.1);let pr=null;for(let i=1;i<n;i++){const x=s.a+i*(s.b-s.a)/n,ph=x/10*K-tm*3.6,w=Math.floor(ph/(2*Math.PI));let a=+T.src.pol?T.src.pa*D:hash(w)*Math.PI,ev=Math.cos(a),eh=Math.sin(a);for(const o of s.ops){if('p' in o){const c=ev*Math.cos(o.p)+eh*Math.sin(o.p);ev=c*Math.cos(o.p);eh=c*Math.sin(o.p)}else{ev*=o.s*2.4;eh*=o.q*2.4}}
   const m=Math.sin(ph)*A,q=fr.at(x),d=fr.dir(x),hx=-d.z,hz=d.x;o_.d.set(hx*eh*m,ev*m,hz*eh*m);const l=o_.d.length(),px=q.x+o_.d.x,py=q.y+o_.d.y,pz=q.z+o_.d.z;
   if(l>.06&&k<NV){o_.q.setFromUnitVectors(o_.u,o_.d.clone().multiplyScalar(1/l));const hl=Math.min(1,l/.3);o_.p.set(q.x+px,q.y+py,q.z+pz).multiplyScalar(.5);vec.setMatrixAt(k,o_.m.compose(o_.p,o_.q,o_.s.set(1,l,1)));o_.p.set(px,py,pz);h.setMatrixAt(k,o_.m.compose(o_.p,o_.q,o_.s.set(hl,hl,hl)));k++}
   if(pr&&pr[3]===w&&j+6<=t.array.length){t.array[j++]=pr[0];t.array[j++]=pr[1];t.array[j++]=pr[2];t.array[j++]=px;t.array[j++]=py;t.array[j++]=pz}pr=[px,py,pz,w]}}
 vec.count=h.count=k;vec.instanceMatrix.needsUpdate=h.instanceMatrix.needsUpdate=true;t.array.fill(0,j);t.needsUpdate=true;G3.tip.geometry.setDrawRange(0,j/3)}
function loop(now){raf=0;if(!on)return;const dt=Math.min(.05,(now-last)/1000||0);last=now;if(anim){anim.t+=dt/.8;const q=1-Math.pow(1-Math.min(1,anim.t),3);cam.position.lerpVectors(anim.p0,anim.P,q);ctl.target.lerpVectors(anim.t0,anim.T,q);if(anim.t>=1)anim=null;dirty=true}
 if(ctl.update())dirty=true;if(S.play&&S.vec&&!T.src.none){tm+=dt;dirty=true}if(dirty){dirty=false;vectors();R.render(sc,cam)}raf=requestAnimationFrame(loop)}

/* ───── اللمس والسحب ───── */
function bindPick(cv){const rc=new THREE.Raycaster(),m=new THREE.Vector2();let dr=null;const ray=e=>{const b=cv.getBoundingClientRect();m.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);rc.setFromCamera(m,cam);return rc.ray},hit=e=>{ray(e);const L=S.els.map(q=>G3['e'+q.id]).filter(Boolean),h=rc.intersectObjects(L,true).filter(q=>!q.object.isSprite&&!q.object.isLine);if(!h.length)return null;let k=h.find(q=>q.object.userData.knob&&q.distance<h[0].distance+1.2)||h[0],o=k.object;while(o&&!o.userData.id)o=o.parent;return o?{id:o.userData.id,knob:!!k.object.userData.knob}:null};
 cv.addEventListener('pointerdown',e=>{if(dr)return;const h=hit(e);if(!h){dr=null;return}const el=S.els.find(q=>q.id===h.id);if(S.sel!==h.id){S.sel=h.id;ui()}sync();dr={p:e.pointerId,el,knob:h.knob,x0:e.clientX,y0:e.clientY,mv:false};if(h.knob||el.t!=='src'){ctl.enabled=false;try{cv.setPointerCapture(e.pointerId)}catch(_){}}},true);
 cv.addEventListener('pointermove',e=>{if(!dr){if(e.pointerType==='mouse'&&!e.buttons){const h=hit(e);cv.style.cursor=h?(h.knob?'grab':'ew-resize'):''}return}if(e.pointerId!==dr.p)return;if(!dr.mv&&Math.hypot(e.clientX-dr.x0,e.clientY-dr.y0)<5)return;dr.mv=true;const r=ray(e),fr=frame(T),el=dr.el;
  if(dr.knob){const q=fr.at(el.x),d=fr.dir(el.x),pl=new THREE.Plane().setFromNormalAndCoplanarPoint(d,q),z=r.intersectPlane(pl,new THREE.Vector3());if(!z)return;z.sub(q);set(el,'phi',((Math.round(Math.atan2(z.x*-d.z+z.z*d.x,z.y)/D/5)*5)%180+180)%180)}
  else if(el.t!=='src'){const s=T.sf&&el.x>T.sf.e.x,o=s?fr.p:fr.at(0),d=s?fr.d1:fr.dir(0),b=d.dot(r.direction),w=o.clone().sub(r.origin),den=1-b*b;if(den<.02)return;const x=(b*r.direction.dot(w)-d.dot(w))/den*10+(s?T.sf.e.x:0);move(el,Math.round(x))}});
 const end=e=>{if(dr&&e.pointerId===dr.p){dr=null;ctl.enabled=true;ui()}};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end)}
/* القطع لا تتخطى بعضها على السكة: الترتيب يتغيّر من زرّي «قدّم/أخّر» */
function lim(el){const L=[...S.els].sort((a,b)=>a.x-b.x),i=L.indexOf(el),w=e=>TY[e.t].w||4,g=(a,b)=>w(a)+w(b);return [i>0?L[i-1].x+(L[i-1].t==='src'?14:g(L[i-1],el)):0,i<L.length-1?L[i+1].x-g(el,L[i+1]):190]}
function move(el,x){const [a,b]=lim(el);x=cl(x,a,Math.max(a,b));if(x!==el.x){el.x=x;change()}}
function swap(el,s){const L=[...S.els].sort((a,b)=>a.x-b.x),i=L.indexOf(el),o=L[i+s];if(!o||o.t==='src'||o.t==='screen')return;const t=el.x;el.x=o.x;o.x=t;fix();change();ui()}
function fix(){const L=[...S.els].sort((a,b)=>a.x-b.x);for(let i=1;i<L.length;i++){const m=L[i-1].x+(L[i-1].t==='src'?14:(TY[L[i-1].t].w||4)+(TY[L[i].t].w||4));if(L[i].x<m)L[i].x=m}const s=L[L.length-1];if(s.x>190){let m=190;for(let i=L.length-1;i>0;i--){L[i].x=Math.min(L[i].x,m);m=L[i].x-((TY[L[i-1].t].w||4)+(TY[L[i].t].w||4))}}}
function put(t){if(t==='surf'&&S.els.some(e=>e.t==='surf'))return say('السكة تتسع لسطح عاكس واحد.');if(t==='surf'&&T.m>1){T.src.m=1;say('رُفع الجهاز من السائل: السطح العاكس يعمل هنا في الهواء.')}if(TY[t].ap){const o=S.els.find(e=>TY[e.t].ap);if(o){const x=o.x;S.els.splice(S.els.indexOf(o),1);const e=add(E(t,{x}));S.sel=e.id;say('حلّ «'+TY[t].n+'» محل «'+TY[o.t].n+'»: النمط يُحسب لفتحة واحدة في كل مرة.');change();return ui()}}
 if(S.els.length>=8)return say('السكة ممتلئة. ارفع قطعة أولاً.');const L=[...S.els].sort((a,b)=>a.x-b.x);let b=0,x=60;for(let i=0;i<L.length-1;i++){const g=L[i+1].x-L[i].x;if(g>b){b=g;x=Math.round((L[i].x+L[i+1].x)/2)}}const e=add(E(t,{x,...(t==='pol'?{phi:45}:{})}));fix();S.sel=e.id;change();ui()}
function set(e,k,v){if(e[k]===v)return;e[k]=v;if(k==='n')S.flag.nchg=1;change()}
/* تراجع: لقطة بعد كل تغيير يستقر */
let H=[],ht=0;const shot=()=>JSON.stringify(S.els),keep=()=>{clearTimeout(ht);ht=0;const j=shot();if(H[H.length-1]!==j){H.push(j);if(H.length>80)H.shift()}const b=$('lxUndo');if(b)b.disabled=H.length<2};
function undo(){if(ht)keep();if(H.length<2)return;H.pop();S.els=JSON.parse(H[H.length-1]);if(!S.els.some(e=>e.id===S.sel))S.sel=null;sync();flags();ui();drawScr2();keep()}
function change(){sync();flags();live();drawScr2();clearTimeout(ht);ht=setTimeout(keep,350)}
function flags(){const f=S.flag,s=T.src,a=T.ap,p=pols();if(s.k==='white')f.white=1;if(s.k==='incoh'&&a)f.incoh=1;if(a&&a.t==='slit1'&&a.a<=.05)f.narrow=1;if(s.k!=='white'&&s.lam<=430)f.violet=1;if(s.k!=='white'&&s.lam>=640)f.red=1;if(a&&a.t==='grat'&&a.N>=6500)f.dense=1;if(p.length===2&&T.out<1e-4&&!T.sf)f.dark=1;if(p.length>=3&&Math.abs(Math.cos((p[0].phi-p[p.length-1].phi)*D))<1e-3&&T.out>.05)f.three=1;if(T.sf){const e=T.sf.e,at=Math.abs(e.th-Math.atan(e.n)/D)<=.51;if(at&&p.length&&p[p.length-1].phi===90)f.brew=1;if(at&&p.length&&p[p.length-1].phi%180===0)f.brew0=1}}

/* ───── الشاشة عن قرب: نمط، منحني الشدة، ومسطرة بعلامتين ───── */
function drawScr2(){const c=$('lxS');if(!c||!T||!c.clientWidth)return;const dp=Math.min(devicePixelRatio||1,2),w=c.width=Math.round(c.clientWidth*dp),h=c.height=Math.round(c.clientHeight*dp),g=c.getContext('2d'),X=y=>(y/W+1)/2*w,ph=h*.4,ch=h*.42;g.clearRect(0,0,w,h);if(mats.cv)g.drawImage(mats.cv,0,60,1024,260,0,0,w,ph);
 g.strokeStyle='rgba(255,255,255,.14)';g.lineWidth=dp;g.beginPath();g.moveTo(0,ph+ch);g.lineTo(w,ph+ch);g.stroke();const col=T.src.k==='white'?'#F2F5FA':'rgb('+mono(T.lam).map(v=>Math.round(90+165*Math.pow(v,.6))).join()+')';g.strokeStyle=col;g.lineWidth=2*dp;g.beginPath();const px=2*W/w;for(let i=0;i<=w;i++){const y=(i/w*2-1)*W;let v=0;if(T.ap&&T.ap.t==='grat')for(let s=0;s<13;s++)v=Math.max(v,I(T,y+(s/12-.5)*px*2.4));else v=I(T,y);const q=ph+ch-v*(ch-6*dp);i?g.lineTo(i,q):g.moveTo(i,q)}g.stroke();
 g.fillStyle='#A9B4CB';g.direction='ltr';g.font='600 '+Math.round(11.5*dp)+'px "Readex Pro",Tahoma';g.textAlign='center';const st=step(W);for(let m=-Math.floor(W/st)*st;m<=W+1e-9;m+=st){const x=X(m);g.fillRect(x-.5*dp,ph+ch,dp,6*dp);if(x>16*dp&&x<w-16*dp)g.fillText(nf(m,2),x,h-3*dp)}
 for(const [k,co] of [['A','#FCD904'],['B','#00D9FF']]){const x=X(S[k]);g.strokeStyle=g.fillStyle=co;g.lineWidth=2*dp;g.beginPath();g.moveTo(x,0);g.lineTo(x,ph+ch);g.stroke();g.beginPath();g.arc(x,9*dp,8*dp,0,7);g.fill();g.fillStyle='#0A0E1C';g.font='700 '+Math.round(11*dp)+'px "Readex Pro",Tahoma';g.fillText(k==='A'?'١':'٢',x,13*dp)}}
function bindScr(){const c=$('lxS');let k=null;const y=e=>{const b=c.getBoundingClientRect();return cl(((e.clientX-b.left)/b.width*2-1)*W,-W,W)};c.addEventListener('pointerdown',e=>{const v=y(e);k=Math.abs(v-S.A)<=Math.abs(v-S.B)?'A':'B';c.setPointerCapture(e.pointerId);mv(v)});c.addEventListener('pointermove',e=>{if(k)mv(y(e))});const mv=v=>{S[k]=+v.toFixed(W<20?2:1);drawScr2();live()};c.addEventListener('pointerup',()=>k=null);c.addEventListener('pointercancel',()=>k=null);
 c.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(!d)return;e.preventDefault();const q=e.shiftKey?'A':'B';S[q]=cl(+(S[q]+d*W/200).toFixed(3),-W,W);drawScr2();live()})}

/* ───── اللوحة ───── */
let msg='';const say=m=>{const e=$('lxMsg');e.textContent=m;e.hidden=false;clearTimeout(say.t);say.t=setTimeout(()=>e.hidden=true,4200)};
const hidden=(e,h)=>S.mys&&!S.mys.ok&&h===S.mys.k&&S.els.find(q=>q.t===S.ms.mys.on)===e;
function ctlHTML(){const e=S.els.find(q=>q.id===S.sel);if(!e)return '<p class="hint">المس أي قطعة على السكة لتغيّر قيمها، أو اسحبها لتغيّر بعدها.</p>';const f=TY[e.t],V=VAR[e.t].filter(v=>!v.if||v.if(e));
 return `<div class="lxcard"><header><b>${nameOf(e)}</b><span>${e.t==='src'?'بداية السكة':'على بعد <i id="lxPos">'+LR(nf(e.x)+' cm')+'</i> من المصدر'}</span></header>${V.map(v=>v.o?`<label class="lxr"><span>${v.l}</span><select data-s="${v.k}">${v.o.map(o=>`<option value="${o[0]}"${String(e[v.k])===String(o[0])?' selected':''}>${o[1]}</option>`).join('')}</select></label>`:hidden(e,v.h)?`<div class="lxr"><span>${v.l}</span><b class="q">؟</b></div>`:`<div class="lxr rg"><span>${v.l}</span><output id="lxo-${v.k}">${LR(nf(e[v.k],2)+(v.u==='°'?'°':v.u?' '+v.u:''))}</output><div><button data-st="${v.k},-1" aria-label="أنقص">−</button><input type="range" data-v="${v.k}" min="${v.a}" max="${v.b}" step="${v.s}" value="${e[v.k]}" aria-label="${v.l}"><button data-st="${v.k},1" aria-label="زد">+</button></div></div>`).join('')}
 ${e.t!=='src'?`<div class="lxr rg"><span>موضعها على السكة</span><output id="lxo-x">${LR(nf(e.x)+' cm')}</output><div><button data-st="x,-1" aria-label="قرّب من المصدر">−</button><input type="range" data-v="x" min="0" max="190" step="1" value="${e.x}" aria-label="الموضع"><button data-st="x,1" aria-label="أبعد عن المصدر">+</button></div></div>`:''}
 ${e.t==='surf'?`<div class="lxb"><button class="btn" data-a="brew"${S.mys&&!S.mys.ok?' disabled':''}>اضبط على زاوية بروستر</button><button class="btn" data-n="1.33">ماء</button><button class="btn" data-n="1.5">زجاج</button></div>`:''}
 ${e.t==='pol'?`<div class="lxb">${[0,45,90].map(a=>`<button class="btn" data-ph="${a}"${hidden(e,'phi')?' disabled':''}>${LR(a+'°')}</button>`).join('')}</div>`:''}
 ${f.fix||e.t==='screen'?'':`<div class="lxb"><button class="btn quiet" data-a="fwd">قرّبها إلى المصدر</button><button class="btn quiet" data-a="back">أبعدها عنه</button><button class="btn quiet" data-a="del">ارفعها</button></div>`}</div>`}
function diag(){const t=T,a=t.ap,s=t.src,o=[],w=s.k==='white',I0=t.out*100;
 if(a&&t.out<1e-4)o.push(['warn','لا يصل ضوء إلى الشاشة: محورا نفاذ متعامدان في الطريق.']);
 else if(a&&a.t==='slit2'){if(s.k==='incoh')o.push(['info','المصدران غير متشاكهين: فرق الطور يتغيّر عشوائياً وبسرعة كبيرة، فترى العين إضاءة منتظمة بلا هدب.']);else if(w)o.push(['info','الهداب المركزي أبيض لأن فرق المسار عنده صفر لكل الألوان، وعلى جانبيه أطياف مستمرة لأن فاصلة الهدب تختلف باختلاف الطول الموجي.']);else{const dy=t.lm*1e-6*t.L*10/a.d;o.push(['info',S.mys&&!S.mys.ok?'الهدب متساوية الأبعاد. قِس عدة فواصل معاً ثم اقسم على عددها ليقل خطأ القياس.':`فاصلة الهدب ${LR('Δy = λL/d = '+nf(dy,2)+' mm')}. تزداد بزيادة λ أو L، وتقل بزيادة d.`])}}
 else if(a&&a.t==='slit1'){if(w)o.push(['info','الهداب المركزي أبيض وتحيط به حافات ملوّنة: كل لون يحيد بزاوية مختلفة.']);else o.push(['info',S.mys&&!S.mys.ok?'قِس بُعد أول هداب معتم عن المركز.':`أول هداب معتم على بُعد ${LR(nf(t.L*10*Math.tan(Math.asin(Math.min(1,t.lm*1e-6/a.a))),2)+' mm')} من المركز، فعرض الهداب المركزي ضعف ذلك. كلما ضاق الشق اتسع الحيود.`])}
 else if(a&&a.t==='grat'){const d=1e7/a.N,m=Math.floor(d/t.lm+1e-9);o.push(['info',w?'الهداب المركزي أبيض، وفي كل رتبة طيف مستمر: البنفسجي أقرب إلى المركز والأحمر أبعد.':`${LR('d = 1/N = '+nf(d,0)+' nm')}. ${S.mys&&!S.mys.ok?'اقرأ بُعد الخط الأول عن المركز.':`أعلى رتبة ممكنة ${LR('m = '+m)} لأن ${LR('sin θ')} لا يزيد على 1.`}`])}
 if(a&&t.m>1)o.push(['info',S.mys&&!S.mys.ok?'الجهاز مغمور في وسط معامل انكساره '+LR(nf(t.m))+': الطول الموجي داخله λ/n.':`الجهاز مغمور في وسط معامل انكساره ${LR(nf(t.m))}: الطول الموجي داخله ${LR('λ/n = '+nf(t.lm,0)+' nm')}، فيتقارب النمط.`]);
 if(t.sf){const e=t.sf.e,tp=Math.atan(e.n)/D,at=Math.abs(e.th-tp)<=.51,hd=S.mys&&!S.mys.ok;const r=t.segs.find(q=>q.sf),dg=r?Math.hypot(r.s[1],r.s[2])/(r.s[0]||1)*100:0;if(e.th===0)o.push(['info','سقوط عمودي: الشعاع يرتد على نفسه ولا يحدث استقطاب بالانعكاس.']);else if(r&&r.s[0]<1e-4&&!hd)o.push(['ok','لا يوجد ضوء منعكس: الساقط نفسه مستقطب باهتزاز في مستوي السقوط، والسقوط بزاوية بروستر، فينفذ كله في الوسط.']);else if(at&&!hd)o.push(['ok',`زاوية بروستر ${LR(nf(tp,1)+'°')}: المنعكس مستقطب استوائياً كلياً واهتزازه موازٍ للسطح (شاقولي هنا)، والزاوية بين المنعكس والمنكسر ${LR('90°')}.`]);else o.push(['info',`الضوء المنعكس مستقطب جزئياً${hd?'':' ('+LR(nf(dg,0)+'%')+')'}. المنكسر داخل نصف الأسطوانة زاويته ${LR(nf(t.sf.f.t/D,1)+'°')}.`])}
 const p=pols();if(!t.sf&&p.length===1&&!+s.pol)o.push(['info','ضوء المصدر غير مستقطب: الشريحة تُنفذ نصفه عند أي وضع لمحورها، والنافذ مستقطب استوائياً باتجاه المحور.']);
 if(!t.sf&&p.length===2&&!+s.pol){const d=Math.abs(p[0].phi-p[1].phi)%180,q=d>90?180-d:d;if(!(S.mys&&!S.mys.ok))o.push([q===90?'ok':'info',q===90?'المحوران متعامدان: المحلِّل يحجب الضوء كلياً، وهذا دليل أن الضوء موجات مستعرضة.':`الزاوية بين المحورين ${LR(q+'°')}: ${LR('I = 50 × cos²'+q+'° = '+nf(I0,1)+'%')}`])}
 if(!t.sf&&p.length>=3)o.push(['info','كل شريحة تُسقط اهتزاز الضوء على محورها، فالشريحة الوسطى المائلة تعطي مركّبة تنفذ من الأخيرة حتى لو تعامدت الأولى والأخيرة.']);
 if(!o.length)o.push(['info','شعاع مباشر على الشاشة. أضف فتحة أو شريحة من الشريط السفلي.']);return o}
function readsHTML(){const t=T,c=cal(),a=t.ap,h=S.mys&&!S.mys.ok,r=[];r.push(['الخلية الضوئية'+(a?' عند العلامة ١':''),nf(cell(t),cell(t)<1?3:1)+' %']);if(a){r.push(['المسافة بين العلامتين',nf(c.d,2)+' mm']);r.push(['البعد L إلى الشاشة',nf(t.L)+' cm']);if(a.t==='slit2')r.push(['فاصلة الهدب المقيسة Δy',nf(c.dy,3)+' mm'])}else r.push(['درجة استقطاب الضوء الواصل',nf(t.deg*100,0)+' %']);if(t.sf&&!h)r.push(['زاوية بروستر لهذا الوسط',nf(Math.atan(t.sf.e.n)/D,1)+'°']);return r.map(q=>`<div><dt>${q[0]}</dt><dd dir="ltr">${q[1]}</dd></div>`).join('')}
function plotSVG(){const p=S.ms.plot;if(!p)return '';const L=rec(),h=S.mys&&!S.mys.ok,W0=340,H0=190,l=44,b=36,[x0,x1]=p.xr,cv=[];if(!h)for(let i=0;i<=80;i++){const x=x0+(x1-x0)*i/80,y=x?p.f(x,T):p.f(1e-6,T);cv.push([x,y])}const cur=[p.x(T),p.y(T)],ys=[...cv.map(q=>q[1]),...L.map(q=>q[1])].filter(v=>isFinite(v)).sort((a,b)=>a-b);let y1=ys.length?ys[ys.length-1]:1;if(S.ms.id==='slit')y1=Math.min(y1,Math.max(20,...L.map(q=>q[1]*1.2)));y1=(y1||1)*1.12;const X=x=>l+(x-x0)/(x1-x0)*(W0-l-10),Y=y=>H0-b-(y/y1)*(H0-b-10),ok=q=>isFinite(q[0])&&isFinite(q[1])&&q[1]<=y1&&q[1]>=0;let d='',pen=0;for(const q of cv){if(ok(q)){d+=(pen?'L':'M')+X(q[0]).toFixed(1)+' '+Y(q[1]).toFixed(1);pen=1}else pen=0}
 const tk=(a,n)=>Array.from({length:n+1},(_,i)=>a*i/n);return `<svg viewBox="0 0 ${W0} ${H0}" class="lxp" role="img" aria-label="${p.yl} مقابل ${p.xl}"><path class="ax" d="M${l} 8V${H0-b}H${W0-8}"/>${tk(y1,3).map(y=>`<text x="${l-5}" y="${Y(y)+4}" text-anchor="end">${nf(y,y1<10?1:0)}</text>`).join('')}${tk(1,4).map(q=>x0+(x1-x0)*q).map(x=>`<text x="${X(x)}" y="${H0-b+15}" text-anchor="middle">${nf(x,x1<2?2:0)}</text>`).join('')}<path class="cu" d="${d}"/>${L.filter(ok).map(q=>`<circle class="pt" cx="${X(q[0])}" cy="${Y(q[1])}" r="4.5"/>`).join('')}${ok(cur)?`<circle class="nw" cx="${X(cur[0])}" cy="${Y(cur[1])}" r="5"/>`:''}<text x="${(W0+l)/2}" y="${H0-4}" text-anchor="middle" direction="rtl">${p.xl}</text><text transform="translate(11 ${(H0-b)/2+6}) rotate(-90)" text-anchor="middle" direction="rtl">${p.yl}</text></svg>${h?'<p class="hint">منحني القانون مخفي حتى تجد المجهول.</p>':''}`}
function ui(){if(!$('lxP'))return;const m=S.ms,my=m.mys;
 $('lxMs').innerHTML=MS.map(q=>`<button data-m="${q.id}" aria-pressed="${q===m}">${q.n}</button>`).join('');
 $('lxP').innerHTML=`<h2>${m.n}</h2><p class="goal">${m.goal}</p>${m.law?`<p class="lawbig">${FX(m.law)}</p>`:''}
 <section id="lxCtl">${ctlHTML()}</section>
 ${T&&T.ap?`<div class="lxr"><span>عدد الفواصل بين العلامتين</span><span class="stp"><button data-a="nf-" aria-label="أنقص">−</button><b>${S.nf}</b><button data-a="nf+" aria-label="زد">+</button></span></div>`:''}
 <h3>القراءات</h3><dl class="lxd" id="lxR"></dl><ul class="nl" id="lxN"></ul>
 ${my?`<h3>المجهول</h3>${S.mys?`<div class="lxcard mys"><p>${S.mys.ok?`أحسنت. القيمة الحقيقية ${LR(nf(S.mys.v,2)+(my.u==='°'?'°':my.u?' '+my.u:''))}، وجوابك يختلف عنها بمقدار ${LR(nf(Math.abs(S.mys.a-S.mys.v),2))}.`:`${my.l} مجهول الآن. استخرجه من قياسك واكتبه.`}</p>${S.mys.ok?'<button class="btn pri" data-a="mys">مجهول جديد</button>':`<div class="lxb"><input id="lxA" inputmode="decimal" placeholder="${my.u||'القيمة'}" aria-label="${my.l}"><button class="btn pri" data-a="ans">تحقّق</button><button class="btn quiet" data-a="help">تلميح</button><button class="btn quiet" data-a="give">اكشفه</button></div><p class="hint" id="lxH">${S.mys.h||''}</p>`}</div>`:`<p class="hint">يخفي البرنامج ${my.l}، ويستخرجه الطالب بالقياس كما في المختبر.</p><button class="btn" data-a="mys">أعطني مجهولاً</button>`}`:''}
 ${m.plot?`<h3>سجّل وارسم</h3><div class="lxb"><button class="btn pri" data-a="rec">سجّل القراءة</button>${rec().length?'<button class="btn quiet" data-a="clr">امسح</button>':''}</div>${rec().length?`<table class="lxt"><thead><tr><th>${m.plot.xl}</th><th>${m.plot.yl}</th></tr></thead><tbody>${rec().map(q=>`<tr><td dir="ltr">${nf(q[0],2)}</td><td dir="ltr">${nf(q[1],2)}</td></tr>`).join('')}</tbody></table>`:''}<div id="lxG"></div>`:''}
 ${m.tasks.length?`<h3>جرّب هذا</h3><ul class="lxk" id="lxK"></ul>`:''}`;live()}
function live(){if(!T||!$('lxR'))return;$('lxR').innerHTML=readsHTML();$('lxN').innerHTML=diag().map(n=>`<li class="${n[0]}">${n[1]}</li>`).join('');if($('lxG'))$('lxG').innerHTML=plotSVG();if($('lxK'))$('lxK').innerHTML=S.ms.tasks.map(t=>`<li class="${t[1]()?'ok':''}">${t[0]}</li>`).join('');
 const e=S.els.find(q=>q.id===S.sel);if(e){for(const v of [...VAR[e.t],{k:'x',u:'cm'}]){const o=$('lxo-'+v.k);if(o)o.textContent=LR(nf(e[v.k],2)+(v.u==='°'?'°':v.u?' '+v.u:''));const i=document.querySelector(`#lxP [data-v="${v.k}"]`);if(i&&document.activeElement!==i)i.value=e[v.k]}if($('lxPos'))$('lxPos').textContent=LR(nf(e.x)+' cm')}
 $('lxBig').innerHTML=`<small>${T.ap?'الشدة عند العلامة ١':'الخلية الضوئية'}</small><b dir="ltr">${nf(cell(T),cell(T)<1?2:1)}<i>%</i></b>`;$('lxS').hidden=false;$('lxW').textContent=T.ap?'الشاشة عن قرب، المسطرة بالمليمتر':'بقعة الحزمة على الشاشة، المسطرة بالمليمتر'}
function load(id){const m=MS.find(q=>q.id===id)||MS[0];S.ms=m;S.els=[];for(const e of m.els())add(e);S.sel=(m.id==='malus'?pols()[1]:m.id==='brew'?S.els.find(e=>e.t==='surf'):S.els.find(e=>TY[e.t].ap)||S.els[0]).id;S.mys=null;S.flag={};S.zoom=0;S.nf=1;S.A=0;T=trace();W=halfW(T);S.B=+(T.ap?W*.55:W*.4).toFixed(2);H=[];keep();sync();ui();size();drawScr2();if(R)view('main',!S.view);try{history.replaceState(null,'','#lx-'+m.id)}catch(_){}}
function act(a,b){const m=S.ms,e=S.els.find(q=>q.id===S.sel);
 if(a==='brew'){set(e,'th',Math.round(Math.atan(e.n)/D));ui()}
 else if(a==='del'){if(!e||TY[e.t].fix||e.t==='screen')return say('المصدر والشاشة أساس السكة، فلا يُرفعان.');S.els.splice(S.els.indexOf(e),1);S.sel=null;change();ui()}else if(a==='fwd')swap(e,-1);else if(a==='back')swap(e,1);
 else if(a==='nf+'||a==='nf-'){S.nf=cl(S.nf+(a==='nf+'?1:-1),1,20);ui()}
 else if(a==='rec'){const x=m.plot.x(T),y=m.plot.y(T);if(!isFinite(x)||!isFinite(y))return say('أكمل تركيب التجربة أولاً: القطعة المطلوبة ليست على السكة.');const L=rec(),i=L.findIndex(q=>Math.abs(q[0]-x)<1e-9);if(i>=0)L[i]=[x,y];else L.push([x,y]);L.sort((p,q)=>p[0]-q[0]);ui()}
 else if(a==='clr'){S.recs[m.id]=[];ui()}
 else if(a==='mys'){const q=S.els.find(z=>z.t===m.mys.on);if(!q)return say('أعد التجربة إلى تركيبها أولاً.');S.recs[m.id]=[];let v;do v=m.mys.gen();while(Math.abs(v-q[m.mys.k])<1e-9);S.mys={k:m.mys.k,v,ok:false};q[m.mys.k]=v;S.sel=(S.els.find(z=>TY[z.t].ap)||pols()[pols().length-1]||q).id;change();H=[];keep();ui()}
 else if(a==='ans'){const s=$('lxA').value.trim().replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٫,]/g,'.'),x=parseFloat(s);if(!isFinite(x)){S.mys.h='اكتب عدداً.';return ui()}let df=Math.abs(x-S.mys.v);if(m.mys.abs&&S.mys.k==='phi')df=Math.min(df%180,180-df%180);if(df<=(m.mys.abs?m.mys.tol:m.mys.tol*S.mys.v)){S.mys.ok=true;S.mys.a=x}else S.mys.h=(x>S.mys.v?'جوابك أكبر من القيمة الحقيقية.':'جوابك أصغر من القيمة الحقيقية.')+' أعد القياس وراجع الوحدات.';ui()}
 else if(a==='help'){S.mys.h=m.mys.help;ui()}else if(a==='give'){S.mys.ok=true;S.mys.a=S.mys.v;ui()}}
function room(v){S.room=v;document.documentElement.classList.toggle('lxroom',v);$('lxRoom').setAttribute('aria-pressed',v);$('lxRoom').textContent=v?'إنهاء العرض':'عرض الصف';try{if(v&&!document.fullscreenElement)document.documentElement.requestFullscreen().catch(()=>{});else if(!v&&document.fullscreenElement)document.exitFullscreen()}catch(_){}setTimeout(()=>{size();drawScr2()},80)}
function init(){if(up)return true;if(!window.THREE||!THREE.OrbitControls)return false;try{init3()}catch(e){console.warn('LX',e);R=null}
 if(!R)return false;up=true;bindScr();
 $('lxMs').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(b)load(b.dataset.m)});
 $('lxP').addEventListener('input',e=>{const el=S.els.find(q=>q.id===S.sel),d=e.target.dataset;if(d.v==='x')move(el,+e.target.value);else if(d.v)set(el,d.v,+e.target.value)});
 $('lxP').addEventListener('change',e=>{const el=S.els.find(q=>q.id===S.sel),d=e.target.dataset;if(d.s){set(el,d.s,d.s==='k'?e.target.value:+e.target.value);ui()}else if(d.v)live()});
 $('lxP').addEventListener('keydown',e=>{if(e.target.id==='lxA'&&e.key==='Enter')act('ans')});
 $('lxP').addEventListener('click',e=>{const o=e.target.closest('output');if(o){const k=o.id.slice(4),el=S.els.find(q=>q.id===S.sel),v=k==='x'?{a:0,b:190}:VAR[el.t].find(q=>q.k===k);if(v)numEdit(o,el[k],v.a,v.b,x=>{if(k==='x')move(el,+x.toFixed(1));else set(el,k,+x.toFixed(4));ui()});return}const b=e.target.closest('button');if(!b)return;const d=b.dataset,el=S.els.find(q=>q.id===S.sel);if(d.st){const [k,s]=d.st.split(',');if(k==='x')return move(el,el.x+ +s);const v=VAR[el.t].find(q=>q.k===k);set(el,k,+cl(el[k]+s*v.s,v.a,v.b).toFixed(4))}else if(d.ph!=null){set(el,'phi',+d.ph);ui()}else if(d.n){if(S.mys&&!S.mys.ok&&S.mys.k==='n')return say('الوسط مجهول الآن. جد معامل انكساره أولاً أو اكشفه.');set(el,'n',+d.n);ui()}else if(d.a)act(d.a)});
 $('lxDock').innerHTML=['pol','slit1','slit2','grat','surf'].map(t=>`<button class="tl" data-put="${t}">${TY[t].n}</button>`).join('');$('lxDock').addEventListener('click',e=>{const b=e.target.closest('[data-put]');if(b)put(b.dataset.put)});
 $('lxTools').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.vw)view(d.vw);else if(b.id==='lxVec'){S.vec=!S.vec;b.setAttribute('aria-pressed',S.vec);dirty=true}else if(b.id==='lxPlay'){S.play=!S.play;b.setAttribute('aria-pressed',!S.play);dirty=true}else if(b.id==='lxUndo')undo();else if(b.id==='lxRst')load(S.ms.id);else if(b.id==='lxRoom')room(!S.room)});
 $('lxZ').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=NICE.indexOf(W);S.zoom=b.dataset.z==='0'?0:NICE[cl(i+ +b.dataset.z,0,NICE.length-1)];sync();S.A=cl(S.A,-W,W);S.B=cl(S.B,-W,W);drawScr2();live()});
 document.addEventListener('keydown',e=>{if(!on)return;if(e.key==='Escape'&&S.room)return room(false);if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undo()}else if((e.key==='Delete'||e.key==='Backspace')&&S.sel!=null)act('del')});document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&S.room)room(false)});
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){S.play=false;$('lxPlay').setAttribute('aria-pressed',true)}
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{for(const k in G3)if(/^e\d/.test(k)&&G3[k].userData)G3[k].userData.nm=null;if(T){sync();drawScr2()}});return true}
function show(v,id){on=v;if(v){if(!init())return false;if(!T||id)load(id||'young');size();last=performance.now();if(!raf)raf=requestAnimationFrame(loop)}else{if(raf)cancelAnimationFrame(raf);raf=0;if(S.room)room(false)}return true}
return {undo,show,load,S,MS,trace,I,rel,cell,sync,change,ui,set,put,act,view,halfW,color,get T(){return T},get W(){return W},get R(){return R},get cam(){return cam},frame,G3,render(){vectors();R.render(sc,cam)},stop(){on=false;if(raf)cancelAnimationFrame(raf);raf=0},step(t){tm=t}}})();
