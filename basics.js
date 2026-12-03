/* تمهيد: تجارب أساسية خارج فصول الملزمة */
/* ───────── 1. البندول البسيط ───────── */
const P={id:'pendulum',name:'البندول البسيط',touch:'none',
 goal:'قِس الزمن الدوري واكتشف ما الذي يغيّره فعلاً: الطول، الكتلة، أم الزاوية؟',
 law:'T = 2π √(L / g)',
 hint:'انقر القطع بالترتيب لتركيبها. اسحب الكرة على المنضدة لتغيير زاوية الإزاحة.',
 parts:[['stand','الحامل'],['string','الخيط'],['bob','الكرة']],
 vars:[{k:'L',label:'طول البندول L',min:.2,max:2,step:.05,unit:'m',d:2},
  {k:'m',label:'كتلة الكرة m',min:.05,max:.5,step:.05,unit:'kg',d:2},
  {k:'a0',label:'زاوية الإزاحة θ₀',min:2,max:60,step:1,unit:'°',d:0},
  {k:'g',label:'الجاذبية g (m/s²)',type:'select',opts:[[9.81,'الأرض 9.81'],[1.62,'القمر 1.62'],[3.71,'المريخ 3.71'],[24.79,'المشتري 24.79']]},
  {k:'air',label:'مقاومة الهواء',type:'check'}],
 init(full){this.s={has:{stand:full,string:full,bob:full},L:1,m:.2,a0:10,g:9.81,air:false,rec:[],drag:false};this.reset(full)},
 ready(){const h=this.s.has;return h.stand&&h.string&&h.bob},
 reset(run){const s=this.s;s.th=s.a0*Math.PI/180;s.w=0;s.t=0;s.Ts=[];s.last=null;s.running=!!run&&this.ready()},
 placed(id){return this.s.has[id]},
 part(id){const h=this.s.has;
  if(h[id])return say('info','هذه القطعة مركّبة.');
  if(id==='string'&&!h.stand)return say('err','ثبّت الحامل أولاً: الخيط يحتاج نقطة تعليق ثابتة، وأي اهتزاز في نقطة التعليق يفسد القياس.');
  if(id==='bob'&&!h.string)return say('err','الكرة تُعلَّق بالخيط. ركّب '+(h.stand?'الخيط':'الحامل ثم الخيط')+' أولاً.');
  h[id]=true;
  if(this.ready()){this.reset(true);say('ok','اكتمل التركيب. أُزيحت الكرة '+this.s.a0+'° وتُركت من السكون.')}},
 set(k,v){const s=this.s;s[k]=v;
  if(k==='m')say('info','غيّرت الكتلة فقط. قارن الزمن الدوري قبل وبعد: لا يتغيّر، لأن الكتلة تُختصر من طرفي معادلة الحركة.');
  if(k==='g'&&s.rec.length){s.rec=[];say('info','تغيّرت الجاذبية: مُسحت القراءات المسجّلة لأنها تخصّ جاذبية أخرى.')}
  this.reset(true)},
 tick(dt){const s=this.s;if(!s.running||s.drag)return;
  const h=1/500,w2=s.g/s.L,b=s.air?.004/s.m:0,f=(th,w)=>-w2*Math.sin(th)-b*w;
  let n=Math.round(Math.min(dt,.05)/h);
  while(n-->0){const th=s.th,w=s.w;
   const k1t=w,k1w=f(th,w),k2t=w+h/2*k1w,k2w=f(th+h/2*k1t,k2t),k3t=w+h/2*k2w,k3w=f(th+h/2*k2t,k3t),k4t=w+h*k3w,k4w=f(th+h*k3t,k4t);
   s.th=th+h/6*(k1t+2*k2t+2*k3t+k4t);s.w=w+h/6*(k1w+2*k2w+2*k3w+k4w);s.t+=h;
   if(th<0&&s.th>=0){const tc=s.t-h*s.th/(s.th-th);if(s.last!=null){s.Ts.push(tc-s.last);if(s.Ts.length>10)s.Ts.shift()}s.last=tc}
  }},
 pointer(t,p){const s=this.s;if(!this.ready())return;
  if(t==='down'){const bx=400+s.L*165*Math.sin(s.th),by=56+s.L*165*Math.cos(s.th);if(Math.hypot(p.x-bx,p.y-by)<46){s.drag=true;s.running=false}}
  else if(t==='move'){s.th=clamp(Math.atan2(p.x-400,p.y-56),-1.0472,1.0472);s.a0=Math.max(2,Math.round(Math.abs(s.th)*180/Math.PI));s.w=0}
  else{const sg=Math.sign(s.th)||1;s.drag=false;this.reset(true);s.th*=sg}},
 draw(){const s=this.s,h=s.has,px=400,py=56,d=Math.PI/180,pt=(r,a)=>[px+r*Math.sin(a),py+r*Math.cos(a)];let o='';
  o+=`<line class="ink" x1="140" y1="432" x2="660" y2="432"/>`;
  const sp='M205 432H295M250 432V56H400';
  o+=h.stand?`<path class="ink" d="${sp}"/>`:`<path class="ghost" d="${sp}"/><text class="lbl pencil" x="212" y="250" text-anchor="middle">الحامل</text>`;
  if(h.stand){const a=pt(78,-15*d),b=pt(78,15*d),c=pt(78,-60*d),e=pt(78,60*d);
   o+=`<path class="fillh" opacity=".65" d="M${px} ${py}L${a[0]} ${a[1]}A78 78 0 0 0 ${b[0]} ${b[1]}Z"/><path class="ink thin dash" d="M${c[0]} ${c[1]}A78 78 0 0 0 ${e[0]} ${e[1]}"/>`}
  const Lp=s.L*165,[bx,by]=pt(Lp,h.bob?s.th:0),r=9+13*Math.cbrt(s.m/.5);
  o+=h.string?`<line class="ink thin" x1="${px}" y1="${py}" x2="${bx}" y2="${by}"/>`:`<line class="ghost" x1="${px}" y1="${py}" x2="${px}" y2="${py+Lp}"/><text class="lbl pencil" x="${px-28}" y="${py+Lp/2}" text-anchor="middle">الخيط</text>`;
  if(h.stand)o+=`<rect class="ink fillc" x="391" y="49" width="18" height="14" rx="2"/>`;
  o+=h.bob?`<circle cx="${bx}" cy="${by}" r="${r}" fill="var(--ink)" style="cursor:grab"/><circle cx="${bx-r*.3}" cy="${by-r*.3}" r="${r*.22}" fill="var(--card)" opacity=".7"/>`
   :`<circle class="ghost" cx="${px}" cy="${py+Lp}" r="${r}"/><text class="lbl pencil" x="${px+r+30}" y="${py+Lp+5}" text-anchor="middle">الكرة</text>`;
  if(this.ready())o+=`<text class="mono" x="560" y="70">θ = ${fx(s.th/d,1)}°</text><text class="mono" x="560" y="92">t = ${fx(s.t,1)} s</text><text class="mono" x="560" y="114">L = ${fx(s.L,2)} m</text>`;
  o+=`<text class="lbl sm pencil" x="400" y="452" text-anchor="middle">المنطقة الصفراء: زوايا أصغر من 15° حيث ينطبق القانون المبسّط</text>`;
  return o},
 T0(){return 2*Math.PI*Math.sqrt(this.s.L/this.s.g)},
 reads(){const s=this.s,Tm=s.Ts.length?mean(s.Ts):null,T0=this.T0();
  const E=.5*(s.L*s.w)**2+s.g*s.L*(1-Math.cos(s.th)),amp=Math.acos(clamp(1-E/(s.g*s.L),-1,1))*180/Math.PI;
  return [['الزمن الدوري المقاس',Tm?fx(Tm,3)+' s':'—'],['من القانون المبسّط',fx(T0,3)+' s'],['الفرق عن القانون',Tm?fx((Tm/T0-1)*100,1)+' %':'—'],['السعة الحالية',this.ready()?fx(amp,1)+'°':'—']]},
 diag(){const s=this.s,o=[];
  if(!this.ready()){o.push(N('info','ركّب التجربة بالترتيب: الحامل، ثم الخيط، ثم الكرة.'));return o}
  const x=s.a0*Math.PI/180,pct=(x*x/16+11*x**4/3072)*100;
  if(s.a0>15)o.push(N('err',`زاوية الإزاحة ${s.a0}° أكبر من 15°. القانون T = 2π√(L/g) مشتق للزوايا الصغيرة فقط، والزمن الدوري الحقيقي هنا أطول منه بنحو ${fx(pct,1)}%.`));
  else o.push(N('ok','الزاوية صغيرة: الحركة توافقية بسيطة تقريباً والقانون المبسّط ينطبق.'));
  if(s.air)o.push(N('warn','مقاومة الهواء مفعّلة: السعة تتناقص مع الزمن، والكرة الأخف تتخامد أسرع. الزمن الدوري يكاد لا يتأثر.'));
  if(s.running&&s.Ts.length<3)o.push(N('info','انتظر 3 اهتزازات على الأقل قبل التسجيل: قياس اهتزازة واحدة يضخّم خطأ التوقيت.'));
  if(!s.running&&!s.drag)o.push(N('info','الحركة متوقفة. اضغط «اترك الكرة».'));
  o.push(N('info','طول البندول يُقاس من نقطة التعليق إلى مركز الكرة، لا إلى طرف الخيط.'));
  return o},
 actions(){const s=this.s;return [
  {t:s.running?'أوقف الحركة':'اترك الكرة',pri:1,fn:()=>{if(!this.ready())return say('err','أكمل تركيب التجربة أولاً.');s.running?s.running=false:this.reset(true)}},
  {t:'سجّل القراءة',fn:()=>{if(s.Ts.length<3)return say('err','خطأ قياس: سجّلت قبل اكتمال 3 اهتزازات. انتظر ثم أعد التسجيل.');
    const T=mean(s.Ts);s.rec.push({x:s.L,y:T*T});
    say(s.a0>15?'warn':'ok',s.a0>15?'سُجّلت القراءة بزاوية كبيرة، لذلك ستقع النقطة فوق الخط المستقيم.':`سُجّلت: L = ${fx(s.L,2)} m ، T = ${fx(T,3)} s. غيّر الطول وسجّل مرة أخرى.`)}},
  {t:'فكّك التجربة',fn:()=>strip(this)}]},
 plot(){const s=this.s,k=4*Math.PI**2/s.g;
  return {title:'T² مقابل L',pts:s.rec,line:{k,b:0},x0:1,y0:4,xl:'L (m)',yl:'T² (s²)',
   cap:s.rec.length>1?`من ميل قراءاتك: g = ${fx(4*Math.PI**2/fit0(s.rec),2)} m/s² (القيمة المضبوطة ${s.g}).`:'سجّل قراءات بأطوال مختلفة: النقاط تقع على خط مستقيم ميله 4π²/g.'}}
};

/* ───────── 2. قانون أوم ───────── */
const SL={A:[110,270,-90],B:[400,150,0],C:[690,270,90],D:[400,390,180],P:[400,60,0]},WIRE=.002,OPEN=1e12;
const C={id:'circuit',name:'قانون أوم',touch:'manipulation',
 goal:'اربط الأميتر والفولتميتر في مكانيهما الصحيحين ثم استخرج المقاومة من ميل الخط.',
 law:'V = I · R',
 hint:'اختر قطعة ثم انقر مكانها في الدائرة. انقر جهازاً مركّباً لعكس أطرافه، والمفتاح لفتحه وغلقه.',
 parts:[['bat','بطارية'],['res','مقاومة'],['sw','مفتاح'],['am','أميتر'],['vm','فولتميتر']],
 vars:[{k:'emf',label:'القوة الدافعة ε',min:1.5,max:12,step:1.5,unit:'V',d:1},
  {k:'R',label:'المقاومة R',min:1,max:50,step:1,unit:'Ω',d:0},
  {k:'r',label:'المقاومة الداخلية للبطارية r',min:0,max:2,step:.1,unit:'Ω',d:1}],
 init(full){this.s={slots:{A:full?{id:'bat',p:1}:null,B:full?{id:'res',p:1}:null,C:null,D:full?{id:'sw',p:1}:null,P:null},sel:null,emf:6,R:10,r:.5,closed:true,burnt:false,rec:[]}},
 find(id){return Object.keys(SL).find(k=>this.s.slots[k]&&this.s.slots[k].id===id)},
 placed(id){return !!this.find(id)},
 part(id){this.s.sel=this.s.sel===id?null:id},
 set(k,v){const s=this.s;s[k]=v;if(k!=='emf'&&s.rec.length){s.rec=[];say('info','تغيّرت المقاومة: مُسحت القراءات المسجّلة لأنها تخصّ دائرة أخرى.')}this.check()},
 solve(){const s=this.s,sl=s.slots;
  const Rof=e=>!e?WIRE:e.id==='bat'?Math.max(s.r,WIRE):e.id==='res'?s.R:e.id==='am'?(s.burnt?OPEN:.05):e.id==='vm'?1e4:(s.closed?WIRE:OPEN);
  const Eof=e=>e&&e.id==='bat'?s.emf*e.p:0;
  const Rr=Rof(sl.A)+Rof(sl.C)+Rof(sl.D),Er=Eof(sl.A)+Eof(sl.C)+Eof(sl.D),Rb=Rof(sl.B),Eb=Eof(sl.B),Gp=sl.P?1/Rof(sl.P):0;
  const V=(Er/Rr-Eb/Rb)/(1/Rr+1/Rb+Gp);
  return {V,Ir:(Er-V)/Rr,Ib:(V+Eb)/Rb,Ip:V*Gp}},
 info(){const s=this.s,r=this.solve(),ci=k=>k==='B'?r.Ib:k==='P'?r.Ip:r.Ir,z=v=>Math.abs(v)<.005?0:v;
  const ka=this.find('am'),kv=this.find('vm'),kb=this.find('bat'),kr=this.find('res');
  return {r,ka,kv,kb,kr,Ia:ka?z(s.slots[ka].p*ci(ka)):null,Vv:kv?z(s.slots[kv].p*ci(kv)*1e4):null,Ibat:kb?Math.abs(ci(kb)):0,Ires:kr?Math.abs(ci(kr)):0}},
 check(){const s=this.s,i=this.info();if(i.ka&&!s.burnt&&Math.abs(i.Ia)>5){s.burnt=true;say('err',`احترق فيوز الأميتر: مرّ فيه ${fx(Math.abs(i.Ia),1)} A وأقصى مدى له 5 A.`)}},
 good(i){return !!(i.kb&&i.ka&&i.ka!=='P'&&i.ka!=='B'&&i.kv==='P'&&i.kr==='B'&&!this.s.burnt&&i.Ia>.001&&i.Vv>.001)},
 click(ev){const s=this.s,rm=ev.target.closest('[data-rm]'),sl=ev.target.closest('[data-slot]');
  if(rm){const k=rm.dataset.rm;if(s.slots[k].id==='am')s.burnt=false;s.slots[k]=null;return this.check()}
  if(!sl)return;const k=sl.dataset.slot,e=s.slots[k];
  if(s.sel){
   if(s.sel==='bat'&&k==='P')return say('err','البطارية مصدر الطاقة للدائرة، مكانها ضمن الحلقة الرئيسية وليس فرعاً فوق المقاومة.');
   const old=this.find(s.sel),p=old?s.slots[old].p:1;if(old)s.slots[old]=null;
   s.slots[k]={id:s.sel,p};s.sel=null}
  else if(!e)return say('info','اختر قطعة من الصندوق أولاً ثم انقر مكانها.');
  else if(e.id==='sw')s.closed=!s.closed;
  else if(e.id==='res')return say('info','المقاومة لا قطبية لها: عكس اتجاهها لا يغيّر شيئاً.');
  else e.p=-e.p;
  this.check()},
 sym(e,k,a,r){const s=this.s,I=k==='B'?r.Ib:k==='P'?r.Ip:r.Ir,off=a?52:40;
  const up=(x,y,t,c='lbl sm')=>`<text class="${c}" x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" transform="rotate(${-a} ${x} ${y})">${t}</text>`;
  if(e.id==='bat')return `<path class="ink" d="M-50 0H-8M8 0H50"/><line class="ink" x1="${8*e.p}" y1="-20" x2="${8*e.p}" y2="20"/><line class="ink thick" x1="${-8*e.p}" y1="-10" x2="${-8*e.p}" y2="10"/>`+up(24*e.p,-16,'+','mono red')+up(0,off,`ε = ${fx(s.emf,1)} V`,'mono');
  if(e.id==='res')return `<path class="ink" d="M-50 0H-30l5 -10 10 20 10 -20 10 20 10 -20 10 20 5 -10H50"/>`+up(0,off,`R = ${s.R} Ω`,'mono');
  if(e.id==='sw')return `<path class="ink" d="M-50 0H-18M18 0H50"/><circle class="dot" r="3.5" cx="-18"/><circle class="dot" r="3.5" cx="18"/><line class="ink" x1="-18" y1="0" x2="${s.closed?18:13}" y2="${s.closed?0:-19}"/>`+up(0,off,s.closed?'مغلق':'مفتوح');
  const am=e.id==='am',bad=am&&s.burnt;let v=e.p*I*(am?1:1e4);if(Math.abs(v)<.005)v=0;
  return `<path class="ink" d="M-50 0H-20M20 0H50"/><circle class="ink fillc" r="20"/>`+up(0,1,am?'A':'V','sym')+up(-32*e.p,-14,'+','mono red')
   +up(0,off+4,bad?'فيوز محترق':`${fx(v,2)} ${am?'A':'V'}`,(bad?'lbl sm':'mono')+(bad||v<0?' red':''))+(bad?`<path class="redpen" d="M-15 -15L15 15M15 -15L-15 15"/>`:'')},
 draw(){const s=this.s,r=this.solve();let o='';
  o+=`<path class="ink" d="M110 150H690V390H110Z"/><path class="ink" d="M270 150V60H350M450 60H530V150"/>`;
  const fl=(d,I)=>Math.abs(I)<2e-3?'':`<path class="flow" d="${d}" style="animation-duration:${fx(clamp(.5/Math.abs(I),.12,5),2)}s;animation-direction:${I>0?'normal':'reverse'}"/>`;
  o+=fl('M530 150H690V390H110V150H270',r.Ir)+fl('M270 150H530',r.Ib)+fl('M270 150V60H530V150',r.Ip);
  o+=`<circle class="dot" cx="270" cy="150" r="4.5"/><circle class="dot" cx="530" cy="150" r="4.5"/>`;
  for(const k in SL){const [x,y,a]=SL[k],e=s.slots[k];
   o+=`<g transform="translate(${x} ${y}) rotate(${a})">`;
   if(e)o+=`<rect x="-50" y="-27" width="100" height="54" fill="var(--card)"/>`+this.sym(e,k,a,r);
   else o+=`<rect class="drop${s.sel?' on':''}" x="-50" y="-24" width="100" height="48" rx="4"/>`+(k==='P'?`<text class="lbl sm pencil" x="0" y="4" text-anchor="middle">فرع التوازي</text>`:'');
   o+=`<rect data-slot="${k}" x="-56" y="-30" width="112" height="60" fill="transparent" style="cursor:pointer"/>`;
   if(e)o+=`<g data-rm="${k}" style="cursor:pointer"><circle class="rm" cx="46" cy="-36" r="9"/><path class="rmx" d="M42 -40l8 8M50 -40l-8 8"/></g>`;
   o+='</g>'}
  o+=`<text class="lbl sm pencil" x="400" y="446" text-anchor="middle">النقاط الزرقاء تتحرك باتجاه التيار الاصطلاحي، وسرعتها تتبع شدّته</text>`;
  return o},
 reads(){const i=this.info();return [['قراءة الأميتر',i.Ia==null?'—':fx(i.Ia,2)+' A'],['قراءة الفولتميتر',i.Vv==null?'—':fx(i.Vv,2)+' V'],
  ['V ÷ I',i.Ia&&i.Vv!=null&&Math.abs(i.Ia)>.001?fx(i.Vv/i.Ia,2)+' Ω':'—'],['القدرة في المقاومة',i.kr?fx(i.Ires**2*this.s.R,2)+' W':'—']]},
 diag(){const s=this.s,i=this.info(),o=[];
  if(!i.kb)o.push(N('info','لا يوجد مصدر. ضع البطارية في الحلقة الرئيسية.'));
  if(!i.kr)o.push(N('info','ضع المقاومة في الموضع الذي تحت فرع التوازي.'));
  if(s.burnt)o.push(N('err','فيوز الأميتر محترق. صحّح الربط أولاً ثم اضغط «بدّل الفيوز».'));
  if(i.ka==='P')o.push(N('err','الأميتر مربوط على التوازي. مقاومته الداخلية صغيرة جداً (0.05 Ω) فيصير طريقاً مختصراً يسحب التيار كله تقريباً. مكانه الصحيح على التوالي داخل الحلقة.'));
  if(i.kv&&i.kv!=='P')o.push(N('err','الفولتميتر مربوط على التوالي. مقاومته عالية جداً (10 kΩ) فيكاد يقطع التيار، وقراءته تقترب من القوة الدافعة للبطارية. مكانه الصحيح على التوازي مع المقاومة.'));
  if(i.kv==='P'&&i.kr!=='B'){const e=s.slots.B;o.push(N('warn',!e?'الفولتميتر موصول على طرفي سلك، فقراءته صفر تقريباً. ضع المقاومة تحت فرع التوازي.':e.id==='bat'?'الفولتميتر يقيس الآن فرق الجهد بين قطبي البطارية (ε − I·r) لا فرق الجهد على المقاومة.':'الفولتميتر ليس على طرفي المقاومة. ضع المقاومة في الموضع الذي تحت فرع التوازي.'))}
  if(i.Ibat>5)o.push(N('err',`دائرة قصر: يمر في البطارية ${fx(i.Ibat,1)} A لأن لا مقاومة كافية تحدّ التيار. في المختبر الحقيقي تسخن البطارية والأسلاك وتتلف.`));
  if(i.Ia<0)o.push(N('warn','مؤشر الأميتر ينحرف عكسياً: التيار يجب أن يدخل من طرفه الموجب. انقر على الأميتر لعكس أطرافه.'));
  if(i.Vv<0)o.push(N('warn','مؤشر الفولتميتر ينحرف عكسياً: طرفه الموجب يجب أن يكون من جهة القطب الموجب للبطارية. انقر عليه لعكس أطرافه.'));
  if(i.kb&&this.find('sw')&&!s.closed)o.push(N('info','المفتاح مفتوح: الدائرة مقطوعة ولا يمر تيار.'));
  if(this.good(i)){o.push(N('ok',`الربط صحيح: الأميتر على التوالي والفولتميتر على التوازي مع المقاومة. V ÷ I = ${fx(i.Vv/i.Ia,2)} Ω.`));
   if(s.r>0)o.push(N('info',`قراءة الفولتميتر (${fx(i.Vv,2)} V) أقل من ε (${fx(s.emf,1)} V) بسبب هبوط الجهد داخل البطارية (I·r) وعلى الأميتر (مقاومته 0.05 Ω): V = ε − I·(r + R_A).`))}
  else if(!o.some(n=>n.type==='err')&&(!i.ka||!i.kv))o.push(N('info','أضف الأميتر والفولتميتر لقياس التيار وفرق الجهد.'));
  return o},
 actions(){const s=this.s,a=[{t:'سجّل القراءة',pri:1,fn:()=>{const i=this.info();
   if(!this.good(i))return say('err','لا تُسجَّل قراءة من ربط خاطئ أو دائرة مفتوحة. عالج ملاحظات التصحيح أولاً.');
   if(s.rec.some(q=>Math.abs(q.x-i.Ia)<1e-3))return say('info','هذه النقطة مسجّلة. غيّر القوة الدافعة ε لتحصل على نقطة جديدة.');
   s.rec.push({x:i.Ia,y:i.Vv});say('ok',`سُجّلت: I = ${fx(i.Ia,2)} A ، V = ${fx(i.Vv,2)} V. غيّر ε وسجّل مرة أخرى.`)}}];
  if(s.burnt)a.push({t:'بدّل الفيوز',fn:()=>{s.burnt=false;this.check()}});
  a.push({t:'فكّك التجربة',fn:()=>strip(this)});return a},
 plot(){const s=this.s;return {title:'V مقابل I',pts:s.rec,line:{k:s.R,b:0},x0:.5,y0:3,xl:'I (A)',yl:'V (V)',
  cap:s.rec.length>1?`ميل الخط من قراءاتك: R = ${fx(fit0(s.rec),2)} Ω (المقاومة المركّبة ${s.R} Ω).`:'سجّل قراءات بقيم مختلفة للقوة الدافعة: ميل الخط المستقيم يساوي المقاومة.'}}
};

/* ───────── 3. العدسة المحدّبة ───────── */
const XL=40;
const Ln={id:'lens',name:'العدسة المحدّبة',touch:'none',
 goal:'حرّك الجسم والحاجز حتى تتكوّن صورة واضحة، ثم تحقق من قانون العدسات.',
 law:'1/f = 1/u + 1/v',
 hint:'انقر القطعة لوضعها على المنضدة. اسحب الجسم أو الحاجز على المسطرة.',
 parts:[['obj','الجسم المضيء'],['lens','العدسة'],['scr','الحاجز']],
 vars:[{k:'u',label:'بعد الجسم عن العدسة u',min:2,max:40,step:.5,unit:'cm',d:1},
  {k:'s',label:'بعد الحاجز عن العدسة',min:2,max:60,step:.5,unit:'cm',d:1},
  {k:'f',label:'البعد البؤري f',min:5,max:25,step:1,unit:'cm',d:0},
  {k:'h',label:'ارتفاع الجسم',min:1,max:6,step:.5,unit:'cm',d:1}],
 init(full){this.s={has:{obj:full,lens:full,scr:full},u:30,s:22,f:10,h:4,rec:[],drag:null}},
 all(){const h=this.s.has;return h.obj&&h.lens&&h.scr},
 placed(id){return this.s.has[id]},
 part(id){const h=this.s.has;if(h[id])return say('info','هذه القطعة على المنضدة.');h[id]=true},
 set(k,v){const s=this.s;s[k]=v;if(k==='f'&&s.rec.length){s.rec=[];say('info','تغيّر البعد البؤري: مُسحت القراءات المسجّلة لأنها تخصّ عدسة أخرى.')}},
 calc(){const s=this.s,inf=Math.abs(s.u-s.f)<.05,v=inf?Infinity:s.u*s.f/(s.u-s.f),real=!inf&&s.u>s.f;
  return {inf,v,real,sharp:real&&this.all()&&Math.abs(s.s-v)<.4}},
 pointer(t,p){const s=this.s,cm=(p.x-50)/7;
  if(t==='down'){const dO=Math.abs(cm-(XL-s.u)),dS=Math.abs(cm-(XL+s.s));s.drag=s.has.obj&&dO<4&&dO<=dS?'u':s.has.scr&&dS<4?'s':null}
  else if(t==='move'&&s.drag){if(s.drag==='u')s.u=clamp(Math.round((XL-cm)*2)/2,2,40);else s.s=clamp(Math.round((cm-XL)*2)/2,2,60);return true}
  else if(t==='up')s.drag=null},
 draw(){const s=this.s,c=this.calc(),X=x=>50+x*7,ay=215,Y=y=>ay-y*12,xo=XL-s.u,xs=XL+s.s,h=s.h,u=s.u,f=s.f;let o='';
  const arrow=(x,y0,y1,cls)=>{const g=y1<y0?1:-1;return `<line class="${cls}" x1="${x}" y1="${y0}" x2="${x}" y2="${y1}"/><path class="${cls}" d="M${x-6} ${y1+9*g}L${x} ${y1}L${x+6} ${y1+9*g}"/>`};
  o+=`<rect class="ink fillc" x="50" y="345" width="700" height="8"/>`;
  for(let i=0;i<=100;i+=5)o+=`<line class="ink thin" x1="${X(i)}" y1="353" x2="${X(i)}" y2="${i%10?359:364}"/>`+(i%10?'':`<text class="mono" x="${X(i)}" y="381" text-anchor="middle">${i}</text>`);
  o+=`<text class="lbl sm pencil" x="400" y="404" text-anchor="middle">مسطرة المنضدة (cm)</text><line class="ink thin dash" x1="50" y1="${ay}" x2="750" y2="${ay}"/>`;
  if(s.has.obj&&s.has.lens){const xe=s.has.scr?xs:100,seg=(p,cls='ray')=>`<polyline class="${cls}" points="${p.map(q=>X(q[0])+','+Y(q[1])).join(' ')}"/>`;
   const y1=x=>h-h/f*(x-XL),y2=x=>-h/u*(x-XL),y3=-h*f/(u-f),has3=Math.abs(u-f)>.3&&Math.abs(y3)<7.6;
   o+=seg([[xo,h],[XL,h],[xe,y1(xe)]])+seg([[xo,h],[XL,0],[xe,y2(xe)]])+(has3?seg([[xo,h],[XL,y3],[xe,y3]]):'');
   if(!c.inf&&!c.real){const xi=XL+c.v,hi=-h*c.v/u;
    o+=seg([[XL,h],[xi,hi]],'ray dash')+seg([[XL,0],[xi,hi]],'ray dash')+(has3?seg([[XL,y3],[xi,hi]],'ray dash'):'');
    if(xi>0)o+=arrow(X(xi),ay,Y(hi),'ink thin dash')+`<text class="lbl sm pencil" x="${X(xi)}" y="${ay+18}" text-anchor="middle">صورة خيالية</text>`}}
  if(s.has.lens){o+=`<line class="ink thin" x1="${X(XL)}" y1="310" x2="${X(XL)}" y2="345"/><ellipse class="ink" style="fill:var(--hi)" fill-opacity=".35" cx="${X(XL)}" cy="${ay}" rx="10" ry="95"/>`;
   for(const g of[-1,1])for(const n of[1,2]){const x=XL+g*n*f;if(x>=0&&x<=100)o+=`<circle class="dot" cx="${X(x)}" cy="${ay}" r="3"/><text class="mono" x="${X(x)}" y="${ay+18}" text-anchor="middle">${n>1?'2F':'F'}</text>`}}
  else o+=`<ellipse class="ghost" cx="${X(XL)}" cy="${ay}" rx="10" ry="95"/><text class="lbl pencil" x="${X(XL)}" y="${ay-104}" text-anchor="middle">العدسة</text>`;
  if(s.has.obj)o+=`<line class="ink thin" x1="${X(xo)}" y1="${ay}" x2="${X(xo)}" y2="345"/>`+arrow(X(xo),ay,Y(h),'redpen')+`<rect x="${X(xo)-14}" y="150" width="28" height="195" fill="transparent" style="cursor:ew-resize"/><text class="lbl sm" x="${X(xo)}" y="335" text-anchor="middle" dx="-22">الجسم</text>`;
  if(s.has.scr)o+=`<rect x="${X(xs)-3}" y="105" width="6" height="240" fill="var(--ink)"/><rect x="${X(xs)-14}" y="105" width="28" height="240" fill="transparent" style="cursor:ew-resize"/><text class="lbl sm" x="${X(xs)}" y="96" text-anchor="middle">الحاجز</text>`;
  const ix=58,iy=12,iw=176,ih=106,show=this.all()&&c.real,bl=show?2*Math.abs(s.s-c.v)/c.v:0,sd=clamp(bl*7,0,12);
  o+=`<defs><clipPath id="ic"><rect x="${ix}" y="${iy+22}" width="${iw}" height="${ih-22}"/></clipPath><filter id="bl" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="${fx(sd,2)}"/></filter></defs>`;
  o+=`<rect class="ink thin fillc" x="${ix}" y="${iy}" width="${iw}" height="${ih}"/><text class="lbl sm" x="${ix+iw/2}" y="${iy+16}" text-anchor="middle">ما يظهر على الحاجز</text>`;
  if(show){const H=clamp(h*s.s/u*5,5,66),cx=ix+iw/2,cy=iy+22+(ih-22)/2;
   o+=`<g clip-path="url(#ic)"><g filter="url(#bl)" opacity="${fx(1/(1+bl*1.5),2)}">${arrow(cx,cy-H/2,cy+H/2,'redpen')}</g></g>`}
  else o+=`<text class="lbl sm pencil" x="${ix+iw/2}" y="${iy+68}" text-anchor="middle">${this.all()?'بقعة ضوء بلا صورة':'المنضدة غير مكتملة'}</text>`;
  return o},
 nature(c){const s=this.s;if(c.inf)return 'في اللانهاية';if(!c.real)return 'خيالية معتدلة مكبّرة';const m=c.v/s.u;return 'حقيقية مقلوبة '+(Math.abs(m-1)<.03?'مساوية':m>1?'مكبّرة':'مصغّرة')},
 reads(){const s=this.s,c=this.calc();return [['بعد الجسم u',fx(s.u,1)+' cm'],['بعد الصورة v',c.inf?'∞':fx(c.v,1)+' cm'],['التكبير',c.inf?'—':fx(-c.v/s.u,2)+' ×'],['نوع الصورة',`<span style="font:500 14px var(--f-body);direction:rtl;display:block">${this.nature(c)}</span>`]]},
 diag(){const s=this.s,c=this.calc(),o=[];
  if(!this.all()){o.push(N('info','ضع الجسم المضيء والعدسة والحاجز على المنضدة.'));return o}
  if(c.inf)o.push(N('err','الجسم في البؤرة تماماً: الأشعة تخرج من العدسة متوازية والصورة تتكوّن في اللانهاية، فلا تظهر على الحاجز.'));
  else if(!c.real)o.push(N('err',`الجسم داخل البعد البؤري (u = ${fx(s.u,1)} أصغر من f = ${s.f}). الأشعة تتفرّق بعد العدسة فلا تتكوّن صورة على الحاجز مهما حرّكته. الصورة خيالية معتدلة مكبّرة تُرى بالنظر خلال العدسة فقط.`));
  else if(c.v>60)o.push(N('warn',`الصورة تتكوّن على بعد ${fx(c.v,1)} cm من العدسة، خارج طول المنضدة. أبعد الجسم عن البؤرة.`));
  else if(c.sharp)o.push(N('ok',`الصورة واضحة على الحاجز عند v = ${fx(s.s,1)} cm، وهي ${this.nature(c)}.`));
  else o.push(N('warn',`الصورة مغبّشة: الحاجز ليس في موضع تكوّن الصورة. حرّكه ${s.s>c.v?'نحو العدسة':'بعيداً عن العدسة'} بمقدار ${fx(Math.abs(s.s-c.v),1)} cm.`));
  if(c.real)o.push(N('info',s.u>2*s.f+.2?'الجسم أبعد من 2f: الصورة مصغّرة وتقع بين f و 2f.':s.u<2*s.f-.2?'الجسم بين f و 2f: الصورة مكبّرة وتقع أبعد من 2f.':'الجسم عند 2f: الصورة بحجم الجسم وتقع عند 2f أيضاً.'));
  o.push(N('info','الأشعة الثلاثة المرسومة: الموازي للمحور ينكسر ماراً بالبؤرة، والمار بالمركز البصري لا ينحرف، والمار بالبؤرة يخرج موازياً.'));
  return o},
 actions(){const s=this.s;return [{t:'سجّل القراءة',pri:1,fn:()=>{const c=this.calc();
   if(!c.sharp)return say('err','خطأ قياس: لا تُسجَّل v والصورة غير واضحة. وضّح الصورة على الحاجز أولاً.');
   if(s.rec.some(q=>Math.abs(q.x-1/s.u)<1e-6))return say('info','هذه النقطة مسجّلة. غيّر بعد الجسم ووضّح الصورة من جديد.');
   s.rec.push({x:1/s.u,y:1/s.s});say('ok',`سُجّلت: u = ${fx(s.u,1)} cm ، v = ${fx(s.s,1)} cm.`)}},
  {t:'فكّك التجربة',fn:()=>strip(this)}]},
 plot(){const s=this.s;return {title:'1/v مقابل 1/u',pts:s.rec,line:{k:-1,b:1/s.f},x0:1/s.f,y0:1/s.f,xl:'1/u (cm⁻¹)',yl:'1/v (cm⁻¹)',
  cap:s.rec.length?`من قراءاتك: f = ${fx(mean(s.rec.map(q=>1/(q.x+q.y))),2)} cm (العدسة المركّبة ${s.f} cm).`:'سجّل قراءات بأبعاد مختلفة للجسم: النقاط تقع على خط يقطع المحورين عند 1/f.'}}
};


P.ch=C.ch=Ln.ch='c0';[P,C,Ln].forEach(reg);
