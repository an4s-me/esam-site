/* الفصل السادس: الفيزياء الحديثة — السابع: الإلكترونيات — الثامن: الأطياف — التاسع: الفيزياء النووية */
const HC=1239.84; /* eV·nm */
const wavy=(x1,y1,x2,y2,wl,amp,c='ray')=>{const L=Math.hypot(x2-x1,y2-y1),ux=(x2-x1)/L,uy=(y2-y1)/L;let d='';for(let q=0;q<=L;q+=2){const o=amp*Math.sin(TAU*q/wl);d+=(q?'L':'M')+fx(x1+ux*q-uy*o,1)+' '+fx(y1+uy*q+ux*o,1)}return Ph(d,c)};
const linfit=p=>{const n=p.length,sx=p.reduce((a,q)=>a+q.x,0),sy=p.reduce((a,q)=>a+q.y,0),sxx=p.reduce((a,q)=>a+q.x*q.x,0),sxy=p.reduce((a,q)=>a+q.x*q.y,0),k=(n*sxy-sx*sy)/(n*sxx-sx*sx);return {k,b:(sy-k*sx)/n}};
const rtl=t=>`<span style="font:500 14px var(--f-body);direction:rtl;display:block">${t}</span>`;

mk({id:'photo',ch:'c6',name:'الظاهرة الكهروضوئية',live:1,pin:[4,5,3],
 goal:'سلّط ضوءاً على اللوح الباعث، غيّر تردده وشدته والجهد المسلّط، وقِس جهد الإيقاف.',law:'h f = W + KE_max   ،   KE_max = e V_s',
 parts:[['cell','الخلية الكهروضوئية',1,1],['lamp','المصدر الضوئي',1,1],['src','مصدر فولطية متغير',1,1],['am','الأميتر',1,1],['vm','الفولطميتر',1,1]],
 vars:[{k:'W',label:'معدن اللوح الباعث',type:'select',v:2.28,opts:[[2.1,'سيزيوم W = 2.10 eV'],[2.28,'صوديوم W = 2.28 eV'],[2.3,'بوتاسيوم W = 2.30 eV'],[4.3,'خارصين W = 4.30 eV'],[4.7,'نحاس W = 4.70 eV'],[6.35,'بلاتين W = 6.35 eV']]},
  {k:'lam',label:'الطول الموجي للضوء',min:150,max:700,step:5,unit:'nm',d:0,v:400},{k:'int',label:'شدة الضوء',min:0,max:100,step:5,unit:'%',d:0,v:50},
  {k:'V',label:'جهد اللوح الجامع',min:-5,max:5,step:.05,unit:'V',d:2,v:2},{k:'win',label:'نافذة الخلية',type:'select',v:'q',opts:[['q','كوارتز'],['g','زجاج عادي']]}],
 onSet(k){if(k==='W')this.s.rec=[]},
 tick(dt){this.s.t+=dt},
 E(){return HC/this.s.lam},blk(){return this.s.win==='g'&&this.s.lam<300},
 Vs(){return Math.max(0,this.E()-this.s.W)},
 Isat(){const s=this.s;return this.blk()||this.E()<=s.W?0:.02*s.int*s.lam/400},
 I(V=this.s.V){const Is=this.Isat(),Vs=this.Vs();if(!Is)return 0;if(V>=0)return Is*(1-.3*Math.exp(-V/.5));return V<=-Vs?0:.7*Is*(1+V/Vs)**2},
 draw(){const s=this.s,I=this.I(),Is=this.Isat(),uv=s.lam<380,col=uv?'#7a4fd0':rgb(nmRGB(s.lam));let o='';
  o+=`<rect class="ink thin" style="fill:var(--card)" x="200" y="90" width="400" height="140" rx="60"/>`+Ph('M250 115V205','ink thick')+Ph('M550 115V205','ink thick')+Tx(236,108,'E','mono')+Tx(564,108,'C','mono');
  o+=`<polygon points="120,34 150,30 258,120 250,200" fill="${col}" opacity="${fx(s.int/100*(this.blk()?.12:.5),2)}"/><circle class="ink fillh" cx="126" cy="30" r="16"/>`+Tx(126,66,uv?'فوق بنفسجي':'مرئي')+Tx(330,80,'نافذة '+(s.win==='q'?'كوارتز':'زجاج'));
  if(Is){const n=Math.max(2,Math.round(Is*4)),stop=I<Is*.02;for(let i=0;i<n;i++){const u=((s.t*.5+i/n)%1),x=stop?258+60*Math.sin(u*Math.PI):258+284*u;o+=dotS(x,125+((i*37)%70),2.6)}}
  o+=Ph('M250 205V340H290M350 340H370M430 340H550V205M370 340V400M430 340V400')+circS(320,340,'A')+batS(400,340)+circS(400,400,'V')+Tx(400,318,fx(s.V,2)+' V','mono');
  return o+gauge(690,160,'الأميتر',I,3.5,fx(I,2)+' µA')+Tx(400,440,s.V<0?'اللوح الجامع سالب: جهد معيق للإلكترونات':'اللوح الجامع موجب: يجذب الإلكترونات','lbl sm pencil')},
 reads(){const s=this.s,E=this.E();return [['طاقة الفوتون h f',fx(E,2)+' eV'],['تردد الضوء',fx(299.792/s.lam,2)+' ×10¹⁵ Hz'],['تردد العتبة',fx(s.W/4.1357,2)+' ×10¹⁵ Hz'],['الطاقة الحركية العظمى',fx(this.Vs(),2)+' eV'],['التيار الكهروضوئي',fx(this.I(),2)+' µA'],['تيار الإشباع',fx(this.Isat(),2)+' µA']]},
 diag(){const s=this.s,o=[];
  if(this.blk())o.push(N('err','نافذة الزجاج العادي تمتص الأشعة فوق البنفسجية الأقصر من نحو 300 nm، فلا يصل الضوء إلى اللوح الباعث. لهذا تُفضَّل نافذة الكوارتز: مدى تردداتها أوسع.'));
  else if(this.E()<=s.W)o.push(N('err',`طاقة الفوتون (${fx(this.E(),2)} eV) أقل من دالة الشغل (${s.W} eV): تردد الضوء دون تردد العتبة، فلا ينبعث أي إلكترون مهما زدت الشدة أو طال زمن التعريض.`));
  else if(s.int===0)o.push(N('info','شدة الضوء صفر: لا فوتونات تسقط على الباعث.'));
  else{const Vs=this.Vs();
   if(s.V<=-Vs)o.push(N('ok',`التيار صفر: الجهد المعيق أوقف حتى أسرع الإلكترونات. جهد الإيقاف هنا ${fx(Vs,2)} V ويساوي عددياً الطاقة الحركية العظمى بالإلكترون-فولط.`));
   else if(s.V<0)o.push(N('info','جهد معيق: الإلكترونات الأبطأ ترتد ولا تصل الجامع، فينقص التيار. زد الجهد العكسي حتى ينعدم التيار لتقيس جهد الإيقاف.'));
   else if(this.I()>=.97*this.Isat())o.push(N('ok','الإلكترونات الضوئية تصل اللوح الجامع والتيار بلغ الإشباع تقريباً: كل ما ينبعث من الباعث يُجمَع، فزيادة الجهد لا تزيده.'));
   else o.push(N('info','يصل بعض الإلكترونات إلى الجامع حتى عند الجهد الصفري، ويقترب التيار من الإشباع كلما زاد الجهد الجاذب.'));
   o.push(N('info','زيادة الشدة تزيد عدد الفوتونات فيزداد تيار الإشباع، لكن جهد الإيقاف لا يتغير. جهد الإيقاف يعتمد على تردد الضوء ونوع المعدن فقط.'))}
  return o},
 record(){const s=this.s,Vs=this.Vs();if(!this.Isat())return 'لا انبعاث كهروضوئي الآن، فلا جهد إيقاف يُقاس.';if(Vs>5)return 'لا يمكن قياس جهد الإيقاف في هذا المدى: يتجاوز 5 V. اختر طولاً موجياً أطول.';
  if(s.V>-Vs+.03)return 'ما زال التيار يمر. زد الجهد العكسي حتى تصل قراءة الأميتر إلى الصفر بالكاد.';
  if(s.V<-Vs-.1)return 'تجاوزت جهد الإيقاف: التيار انعدم قبل هذه القيمة. ارجع بالجهد حتى يكاد التيار يظهر ثم سجّل.';
  const x=2997.92/s.lam;if(s.rec.some(q=>Math.abs(q.x-x)<1e-6))return 'هذا التردد مسجّل. غيّر الطول الموجي.';return {x,y:-s.V}},
 plot(){const s=this.s;let cap='منحني التيار مع الجهد. لقياس ثابت بلانك: سجّل جهد الإيقاف عند ترددين مختلفين أو أكثر.';
  if(s.rec.length>1){const f=linfit(s.rec);cap=`من ${s.rec.length} قراءات لجهد الإيقاف: ميل V_s مقابل f يساوي h/e، فثابت بلانك ≈ ${fx(f.k*16.02176634,2)} ×10⁻³⁴ J·s ودالة الشغل ≈ ${fx(-f.b,2)} eV.`}
  return {title:'التيار مقابل الجهد المسلّط',xr:[-5,5],yr:[0,Math.max(.5,this.Isat()*1.15)],curves:[[v=>this.I(v),'ps']],mark:[s.V,this.I()],xl:'V (V)',yl:'I (µA)',cap}}
});

mk({id:'xray',ch:'c8',name:'أنبوب الأشعة السينية',
 goal:'عجّل الإلكترونات بفولطية عالية نحو الهدف، وراقب الطيف المستمر والخطوط المميزة.',law:'λ_min = h c / (e V)',
 parts:[['tube','الأنبوب المفرّغ',1,1],['hv','مصدر الفولطية العالية',1,1],['fil','فتيلة التسخين',1,1]],
 vars:[{k:'kV',label:'فولطية التعجيل',min:10,max:100,step:1,unit:'kV',d:0,v:35},{k:'tg',label:'مادة الهدف',type:'select',v:'Mo',opts:[['Mo','موليبدنوم Z = 42'],['Cu','نحاس Z = 29'],['W','تنغستن Z = 74']]},{k:'mA',label:'تيار الأنبوب',min:1,max:20,step:1,unit:'mA',d:0,v:10}],
 T:{Mo:{Z:42,edge:20.0,ka:17.48,kb:19.61},Cu:{Z:29,edge:8.98,ka:8.05,kb:8.90},W:{Z:74,edge:69.5,ka:59.3,kb:67.2}},
 sp(l){const s=this.s,m=this.T[s.tg],lm=1.2398/s.kV;if(l<=lm)return 0;let I=s.mA*m.Z*(l/lm-1)/(l*l);
  if(s.kV>m.edge){const A=s.mA*m.Z*Math.pow(s.kV/m.edge-1,1.6)*850;I+=A*Math.exp(-(((l-1.2398/m.ka)/.0012)**2))+.25*A*Math.exp(-(((l-1.2398/m.kb)/.0012)**2))}return I/1e5},
 draw(){const s=this.s,m=this.T[s.tg];let o='';
  o+=`<rect class="ink thin fillc" x="170" y="110" width="460" height="140" rx="70"/>`+Ph('M230 150l8 10 -8 10 8 10 -8 10 8 10 -8 10','ink')+Ph('M540 130L590 130L590 230L560 230Z','ink')+Tx(232,134,'المهبط')+Tx(566,122,'الهدف ('+s.tg+')');
  for(let i=0;i<Math.min(12,2+s.mA/2);i++)o+=dotS(260+((i*53)%270),166+((i*29)%34),2.4);
  o+=arrowS(250,205,530,205,'ghost')+Tx(390,222,'إلكترونات معجَّلة');
  for(let i=0;i<4;i++)o+=wavy(548-i*4,200,470-i*40,330+i*8,Math.max(5,1.2398/s.kV*220),4,'needle');
  o+=Ph('M230 250V390H560V250')+batS(395,390)+Tx(395,420,s.kV+' kV','mono')+Tx(430,350,'أشعة سينية','lbl sm red');
  return o+Tx(400,80,'نحو 99% من طاقة الإلكترونات يتحول إلى حرارة في الهدف: '+fx(s.kV*s.mA,0)+' W','lbl sm pencil')},
 reads(){const s=this.s,m=this.T[s.tg];return [['أقصر طول موجي λ_min',fx(1.2398/s.kV*1e3,1)+' pm'],['أعظم طاقة فوتون',s.kV+' keV'],['أعظم تردد',fx(s.kV*.2418,2)+' ×10¹⁸ Hz'],['القدرة الداخلة',fx(s.kV*s.mA,0)+' W'],['الخطوط المميزة',rtl(s.kV>m.edge?'ظاهرة':'غير ظاهرة')]]},
 diag(){const s=this.s,m=this.T[s.tg],o=[];
  o.push(s.kV>m.edge?N('ok',`الإلكترونات تملك طاقة تكفي لاقتلاع إلكترون من القشرة K للهدف (${m.edge} keV): تظهر الخطوط المميزة Kα عند ${fx(1.2398/m.ka*1e3,1)} pm و Kβ عند ${fx(1.2398/m.kb*1e3,1)} pm فوق الطيف المستمر.`)
   :N('warn',`فولطية التعجيل أقل من طاقة ربط القشرة K للهدف (${m.edge} keV): يظهر الطيف المستمر فقط بلا خطوط مميزة.`));
  o.push(N('info','زيادة الفولطية تقصّر λ_min وتزيح الطيف نحو الأطوال الأقصر. مواضع الخطوط المميزة لا تتغير بالفولطية لأنها تعتمد على مادة الهدف فقط.'));
  o.push(N('info','زيادة تيار الأنبوب تزيد عدد الإلكترونات فتزيد شدة الأشعة، ولا تغيّر λ_min ولا مواضع الخطوط. هذه هي الظاهرة الكهروضوئية المعكوسة.'));return o},
 plot(){const s=this.s;return {title:'طيف الأشعة السينية',xr:[0,.2],curves:[[l=>this.sp(l),'ps']],xl:'λ (nm)',yl:'الشدة النسبية',cap:'الطيف يبدأ فجأة عند λ_min. القمم الحادّة هي الخطوط المميزة لمادة الهدف.'}}
});

mk({id:'compton',ch:'c8',name:'تأثير كومبتن',
 goal:'فوتون أشعة سينية يصطدم بإلكترون حر ساكن. قِس الطول الموجي للفوتون المستطار عند زوايا مختلفة.',law:"λ′ − λ = (h / mₑc)(1 − cos θ)",
 parts:[['src','مصدر الأشعة السينية',1,1],['tg','هدف الكرافيت',1,1],['det','الكاشف',1,1]],
 vars:[{k:'l0',label:'الطول الموجي الساقط',min:1,max:100,step:1,unit:'pm',d:0,v:71},{k:'th',label:'زاوية الاستطارة θ',min:0,max:180,step:5,unit:'°',d:0,v:90}],
 c(){const s=this.s,t=s.th*Math.PI/180,dl=2.4263*(1-Math.cos(t)),E0=HC/s.l0,E1=HC/(s.l0+dl);return {t,dl,E0,E1,phi:s.th?Math.atan(1/((1+E0/511)*Math.tan(t/2))):0}},
 draw(){const s=this.s,c=this.c(),k=clamp(8+s.l0*.12,8,22);let o='';
  o+=wavy(120,230,392,230,k,7,'needle')+arrowS(380,230,394,230,'needle')+dotS(400,230,7)+Tx(400,262,'إلكترون')+Tx(180,206,'λ = '+s.l0+' pm','mono');
  const x2=400+188*Math.cos(c.t),y2=230-188*Math.sin(c.t);o+=wavy(400,230,x2,y2,k*(s.l0+c.dl)/s.l0,7,'needle')+`<rect class="ink fillc" x="${fx(x2-16,1)}" y="${fx(y2-12,1)}" width="32" height="24" rx="3"/>`+Tx(x2,y2-20,"λ′ = "+fx(s.l0+c.dl,2)+' pm','mono');
  if(s.th){const L=40+140*Math.sqrt((c.E0-c.E1)/c.E0);o+=arrowS(400,230,400+L*Math.cos(c.phi),230+L*Math.sin(c.phi),'ink')+Tx(400+L*Math.cos(c.phi)+10,230+L*Math.sin(c.phi)+18,'الإلكترون المرتد','lbl sm','start')}
  return o+Ph('M400 230H700','ghost')+Tx(470,222,'θ = '+s.th+'°','mono')},
 reads(){const c=this.c(),s=this.s;return [['إزاحة كومبتن Δλ',fx(c.dl,3)+' pm'],["الطول الموجي المستطار λ′",fx(s.l0+c.dl,2)+' pm'],['طاقة الفوتون الساقط',fx(c.E0,2)+' keV'],['طاقة الفوتون المستطار',fx(c.E1,2)+' keV'],['طاقة الإلكترون المرتد',fx(c.E0-c.E1,2)+' keV'],['زاوية ارتداد الإلكترون',fx(c.phi*180/Math.PI,1)+'°']]},
 diag(){const s=this.s,c=this.c(),o=[];
  o.push(s.th===0?N('info','θ = 0: الفوتون يمر بلا استطارة، فلا تغيّر في طوله الموجي.'):s.th===180?N('ok','ارتداد خلفي: أعظم إزاحة ممكنة، ضعف طول موجة كومبتن (4.85 pm)، وأعظم طاقة ينالها الإلكترون.'):N('ok','الفوتون المستطار طوله الموجي أكبر من الساقط: أعطى جزءاً من طاقته وزخمه للإلكترون، كما في تصادم جسيمين. هذا دليل على السلوك الجسيمي للضوء.'));
  o.push(N('info','الإزاحة Δλ تعتمد على زاوية الاستطارة فقط، ولا تعتمد على الطول الموجي الساقط ولا على مادة الهدف.'));
  if(c.dl/s.l0<.03&&s.th)o.push(N('warn',`التغير النسبي هنا ${fx(c.dl/s.l0*100,1)}% فقط ويصعب قياسه. لهذا يُرصد التأثير بالأشعة السينية القصيرة وليس بالضوء المرئي.`));return o},
 plot(){const s=this.s;return {title:'إزاحة كومبتن مقابل الزاوية',xr:[0,180],curves:[[t=>2.4263*(1-Math.cos(t*Math.PI/180)),'ps']],mark:[s.th,this.c().dl],xl:'θ (°)',yl:'Δλ (pm)',cap:'المنحني نفسه لكل الأطوال الموجية ولكل المواد.'}}
});

mk({id:'diode',ch:'c7',name:'الثنائي البلوري pn',live:1,
 goal:'احنِ الثنائي أمامياً ثم عكسياً وارسم منحني خصائصه، ثم استعمله لتقويم التيار المتناوب.',law:'انحياز أمامي: يوصل بعد حاجز الجهد   ،   عكسي: لا يوصل',
 hint:'ارفع «مقاومة الحماية» لترى ما يحدث للثنائي بدونها.',
 parts:[['d','الثنائي',1,1],['src','مصدر الفولطية',1,1],['r','مقاومة الحماية',1,0],['am','الأميتر',1,1],['vm','الفولطميتر',1,1]],
 vars:[{k:'mat',label:'نوع الثنائي',type:'select',v:'si',opts:[['si','سليكون'],['ge','جرمانيوم'],['led','ثنائي باعث للضوء (أحمر)']]},{k:'mode',label:'نوع المصدر',type:'select',v:'dc',opts:[['dc','مستمر'],['ac','متناوب (تقويم نصف موجة)']]},
  {k:'V',label:'فولطية المصدر (الموجب: أمامي)',min:-60,max:5,step:.1,unit:'V',d:1,v:.9},{k:'R',label:'مقاومة الحماية',min:50,max:1000,step:10,unit:'Ω',d:0,v:220},{k:'Vm',label:'سعة الفولطية المتناوبة',min:1,max:20,step:.5,unit:'V',d:1,v:10}],
 M:{si:{Is:2e-9,nv:.052,vb:50,im:1,vk:.7,nm:'السليكون'},ge:{Is:2e-6,nv:.0364,vb:30,im:.5,vk:.3,nm:'الجرمانيوم'},led:{Is:1e-18,nv:.052,vb:5,im:.03,vk:1.8,nm:'الباعث للضوء'}},
 setup(){this.s.burnt=false},
 solve(V){const s=this.s,m=this.M[s.mat],R=s.has.r?s.R:.5;if(s.burnt)return {I:0,Vd:V};
  if(V<=-m.vb)return {I:(V+m.vb)/R,Vd:-m.vb,bd:1};if(V<=0)return {I:-m.Is*(1-Math.exp(V/m.nv)),Vd:V};
  let Vd=Math.min(V,m.vk);for(let i=0;i<80;i++){const e=Math.exp(Vd/m.nv),f=m.Is*(e-1)-(V-Vd)/R,nv=Vd-f/(m.Is*e/m.nv+1/R);Vd=nv>Vd+.1?Vd+.1:nv}return {I:(V-Vd)/R,Vd}},
 chk(){const s=this.s,m=this.M[s.mat];if(s.burnt)return;const vs=s.mode==='dc'?[s.V]:[s.Vm,-s.Vm];
  for(const v of vs){const r=this.solve(v);if(Math.abs(r.I)>m.im){s.burnt=true;say('err',`احترق الثنائي: مرّ فيه ${eng(Math.abs(r.I),'A')} وأقصى ما يتحمله ${eng(m.im,'A')}. ${r.bd?'الفولطية العكسية تجاوزت فولطية الانهيار.':s.has.r?'مقاومة الحماية صغيرة لهذه الفولطية.':'السبب غياب مقاومة الحماية: بعد حاجز الجهد لا يحدّ التيار شيء.'}`);return}}},
 onSet(k){if(k==='mat')this.s.burnt=false;this.chk()},onPart(){this.chk()},
 tick(dt){this.s.t+=dt},
 vin(){const s=this.s;return s.mode==='dc'?s.V:s.Vm*Math.sin(s.t*2.2)},
 acts(){const s=this.s;return s.burnt?[{t:'بدّل الثنائي المحترق',pri:1,fn:()=>{s.burnt=false;this.chk()}}]:[]},
 draw(){const s=this.s,m=this.M[s.mat],V=this.vin(),r=this.solve(V),w=clamp(12*Math.sqrt(Math.max(.03,1-r.Vd/(m.vk+.1))),3,90);let o='';
  o+=Ph('M120 200V100H190M250 100H290M350 100H440M500 100H680V330H120V260M420 100V44H440M500 44H520V100')+rot(120,230,-90,s.mode==='dc'?batS(120,230):acS(120,230))+circS(220,100,'A')+circS(470,44,'V')+dotS(420,100)+dotS(520,100);
  o+=(s.has.r?resS(320,100)+Tx(320,134,'R = '+s.R+' Ω','mono'):Ph('M290 100H350')+Tx(320,134,'بلا مقاومة','lbl sm red'));
  o+=Ph('M440 100H455M485 100H500M455 82V118L485 100ZM485 82V118')+Tx(470,144,fx(r.Vd,2)+' V','mono')+Tx(220,140,eng(r.I,'A'),'mono')+Tx(74,235,fx(V,1)+' V','mono');
  if(s.burnt)o+=Ph('M452 82L488 118M488 82L452 118','redpen');
  if(s.mat==='led'&&r.I>5e-4)o+=`<circle cx="470" cy="100" r="34" fill="var(--red)" opacity="${fx(clamp(r.I/.02,.15,.8),2)}"/>`;
  const bx=250,by=230;o+=`<rect class="ink thin" x="${bx}" y="${by}" width="300" height="60" style="fill:var(--hi)" fill-opacity=".45"/><rect x="${fx(bx+150-w/2,1)}" y="${by}" width="${fx(w,1)}" height="60" fill="var(--card)" stroke="var(--red)" stroke-dasharray="3 3"/>`+Tx(bx+40,by+36,'p','sym')+Tx(bx+260,by+36,'n','sym')+Tx(bx+150,by+78,'منطقة الاستنزاف: '+(r.Vd>0?'تضيق':'تتسع'));
  if(s.mode==='ac')o+=scope(250,340,300,90,'')+wave(u=>Math.sin(u*TAU),250,385,300,38,'ps',100)+wave(u=>this.solve(s.Vm*Math.sin(u*TAU)).I*(s.has.r?s.R:.5)/s.Vm,250,385,300,38,'needle',100)+Tx(400,446,'الأزرق: الداخل — الأحمر: الفولطية على المقاومة');
  return o},
 reads(){const s=this.s,m=this.M[s.mat],r=this.solve(this.vin());
  const a=[['فولطية الثنائي',fx(r.Vd,2)+' V'],['التيار',eng(r.I,'A')],['نوع الانحياز',rtl(r.Vd>0?'أمامي':'عكسي')],['حاجز الجهد',m.vk+' V']];
  if(s.mode==='ac')a.push(['قمة الخرج',fx(Math.max(0,this.solve(s.Vm).I*(s.has.r?s.R:.5)),2)+' V']);return a},
 diag(){const s=this.s,m=this.M[s.mat],r=this.solve(this.vin()),o=[];
  if(s.burnt){o.push(N('err','الثنائي محترق ودائرته مفتوحة. عالج السبب ثم بدّله.'));return o}
  if(!s.has.r)o.push(N('warn','الدائرة بلا مقاومة حماية: التيار الأمامي يتضاعف أُسّياً بعد حاجز الجهد، وأي زيادة صغيرة في الفولطية تحرق الثنائي.'));
  if(s.mode==='ac'){o.push(N('ok','تقويم نصف موجة: الثنائي يوصل في النصف الموجب فقط ويحجب النصف السالب، فيمر التيار في المقاومة باتجاه واحد لكنه نبضي.'));
   o.push(N('info',`قمة الخرج أقل من قمة الداخل بمقدار حاجز الجهد تقريباً (${m.vk} V).`));if(s.Vm>m.vb)o.push(N('warn','قمة الفولطية العكسية تتجاوز فولطية انهيار هذا الثنائي: يوصل في النصف السالب أيضاً فيفشل التقويم.'));return o}
  if(r.bd)o.push(N('warn',`انهيار عكسي: الفولطية العكسية تجاوزت ${m.vb} V فمرّ تيار عكسي كبير.`));
  else if(r.Vd<=0)o.push(N('info','انحياز عكسي: منطقة الاستنزاف تتسع وحاجز الجهد يرتفع، فلا يمر إلا تيار تشبّع عكسي ضئيل جداً من حاملات الأقلية.'));
  else if(r.I<5e-4)o.push(N('info',`انحياز أمامي أقل من حاجز الجهد (${m.vk} V لثنائي ${m.nm}): التيار ما زال ضئيلاً.`));
  else o.push(N('ok',`انحياز أمامي تجاوز حاجز الجهد: منطقة الاستنزاف ضاقت والثنائي يوصل. فولطيته تبقى قرابة ${m.vk} V والباقي يهبط على المقاومة.`));
  return o},
 plot(){const s=this.s,m=this.M[s.mat],r=this.solve(this.vin());return {title:'منحني خصائص الثنائي',xr:[-1,m.vk+.3],yr:[-m.im*100,m.im*1000*.06+5],curves:[[v=>m.Is*(Math.exp(v/m.nv)-1)*1e3,'ps']],mark:[clamp(r.Vd,-1,m.vk+.3),r.I*1e3],xl:'فولطية الثنائي (V)',yl:'I (mA)',cap:'التيار شبه معدوم حتى حاجز الجهد ثم يصعد بحدّة. في الاتجاه العكسي يبقى قرب الصفر.'}}
});

mk({id:'bjt',ch:'c7',name:'الترانزستور npn',
 goal:'تيار صغير في القاعدة يتحكم بتيار كبير في الجامع. جد مناطق القطع والتكبير والتشبّع.',law:'I_C = β I_B   ،   I_E = I_B + I_C',
 parts:[['q','الترانزستور',1,1],['vbb','مصدر القاعدة',1,1],['vcc','مصدر الجامع',1,1],['rb','مقاومة القاعدة',1,1],['rc','مقاومة الحمل',1,1]],
 vars:[{k:'Vbb',label:'فولطية مصدر القاعدة',min:0,max:3,step:.02,unit:'V',d:2,v:1.2},{k:'Rb',label:'مقاومة القاعدة',min:10,max:200,step:5,unit:'kΩ',d:0,v:50},{k:'Rc',label:'مقاومة الحمل',min:.5,max:5,step:.1,unit:'kΩ',d:1,v:2},{k:'Vcc',label:'فولطية مصدر الجامع',min:5,max:20,step:1,unit:'V',d:0,v:12},{k:'be',label:'ربح التيار β',min:50,max:300,step:10,unit:'',d:0,v:100}],
 c(Vbb=this.s.Vbb){const s=this.s,Ib=Math.max(0,(Vbb-.7)/s.Rb),sat=(s.Vcc-.2)/s.Rc,Ic=Math.min(s.be*Ib,sat);return {Ib,Ic,Vce:s.Vcc-Ic*s.Rc,reg:Ib===0?0:s.be*Ib>=sat?2:1}},
 draw(){const s=this.s,c=this.c();let o='';
  o+=`<circle class="ink fillc" cx="440" cy="240" r="42"/>`+Ph('M420 212V268','ink thick')+Ph('M420 228L462 200V150M420 252L462 280V340')+arrowS(436,263,460,279,'ink')+Tx(476,196,'C','mono')+Tx(476,292,'E','mono')+Tx(404,228,'B','mono');
  o+=Ph('M420 240H330M270 240H160V280M160 340V390H640V340M462 340V390M462 150V140M462 80V60H640V280')+resS(300,240)+rot(462,110,90,resS(462,110))+rot(160,310,-90,batS(160,310))+rot(640,310,-90,batS(640,310));
  o+=Tx(300,218,'R_B = '+s.Rb+' kΩ','mono')+Tx(510,114,'R_C = '+fx(s.Rc,1)+' kΩ','mono','start')+Tx(108,315,fx(s.Vbb,2)+' V','mono')+Tx(694,315,s.Vcc+' V','mono');
  o+=Tx(300,268,'I_B = '+fx(c.Ib*1e3,1)+' µA','mono red')+Tx(510,170,'I_C = '+fx(c.Ic,2)+' mA','mono red','start')+Tx(510,250,'V_CE = '+fx(c.Vce,2)+' V','mono','start');
  return o+Tx(400,430,['منطقة القطع: مفتاح مفتوح','المنطقة الفعّالة: مكبّر','منطقة التشبّع: مفتاح مغلق'][c.reg],'lbl')},
 reads(){const s=this.s,c=this.c();return [['تيار القاعدة I_B',fx(c.Ib*1e3,1)+' µA'],['تيار الجامع I_C',fx(c.Ic,2)+' mA'],['تيار الباعث I_E',fx(c.Ic+c.Ib,2)+' mA'],['V_CE',fx(c.Vce,2)+' V'],['I_C ÷ I_B',c.Ib?fx(c.Ic/c.Ib,0):'—'],['ربح الفولطية (فعّالة)',c.reg===1?fx(s.be*s.Rc/s.Rb,1):'—']]},
 diag(){const c=this.c(),o=[];
  o.push(c.reg===0?N('info','قطع: فولطية القاعدة أقل من 0.7 V فملتقى القاعدة–الباعث غير منحاز أمامياً. لا تيار قاعدة ولا تيار جامع، وV_CE تساوي فولطية المصدر.'):c.reg===1?N('ok','المنطقة الفعّالة: ملتقى القاعدة–الباعث منحاز أمامياً وملتقى الجامع–القاعدة عكسياً. تيار القاعدة الصغير يتحكم بتيار جامع أكبر منه β مرة: هذا أساس التكبير.'):N('warn','تشبّع: تيار الجامع بلغ أقصى ما تسمح به الدائرة (V_CC ÷ R_C)، فزيادة تيار القاعدة لا تزيده. كمكبّر تتشوه الإشارة هنا، لكنه مفتاح مغلق جيد.'));
  o.push(N('info','تيار الباعث يساوي دائماً مجموع تياري القاعدة والجامع. قاعدة الترانزستور رقيقة وقليلة الشوائب، لذلك يعبر معظم حاملات الشحنة إلى الجامع.'));return o},
 plot(){const s=this.s;return {title:'V_CE مقابل فولطية القاعدة',xr:[0,3],curves:[[v=>this.c(v).Vce,'ps']],mark:[s.Vbb,this.c().Vce],xl:'V_BB (V)',yl:'V_CE (V)',cap:'القطع يساراً، ثم المنحدر (منطقة التكبير)، ثم التشبّع يميناً.'}}
});

mk({id:'spectra',ch:'c8',name:'أنواع الأطياف وذرة الهيدروجين',
 goal:'حلّل ضوء مصادر مختلفة بالموشور، ثم اختر انتقالاً في ذرة الهيدروجين واحسب خطّه الطيفي.',law:'1/λ = R (1/n_f² − 1/n_i²)',
 hint:'أضف «غاز بارد» مع المصباح الخويطي لترى طيف الامتصاص.',
 parts:[['src','المصدر الضوئي',1,1],['slit','الحاجز ذو الشق',1,1],['pr','الموشور',1,1],['scr','الشاشة',1,1],['gas','غاز بارد في طريق الضوء',0,0]],
 vars:[{k:'so',label:'المصدر الضوئي',type:'select',v:'H',opts:[['fil','مصباح خويطي'],['H','أنبوبة هيدروجين'],['Ne','أنبوبة نيون'],['Hg','أنبوبة بخار الزئبق'],['Na','أنبوبة بخار الصوديوم']]},{k:'ab',label:'نوع الغاز البارد',type:'select',v:'Na',opts:[['Na','صوديوم'],['H','هيدروجين'],['Hg','زئبق']]},
  {k:'ni',label:'المستوى الابتدائي n_i',min:2,max:7,step:1,unit:'',d:0,v:3},{k:'nf',label:'المستوى النهائي n_f',min:1,max:3,step:1,unit:'',d:0,v:2}],
 LN:{H:[656.3,486.1,434.0,410.2],Ne:[540.1,585.2,588.2,603.0,607.4,616.4,621.7,626.6,633.4,638.3,640.2,650.6,667.8,692.9],Hg:[404.7,435.8,546.1,577.0,579.1],Na:[589.0,589.6]},
 tr(){const s=this.s;if(s.ni<=s.nf)return null;const k=1/(s.nf*s.nf)-1/(s.ni*s.ni);return {l:1/(.0109678*k),E:13.606*k}},
 kind(){const s=this.s;return s.so!=='fil'?1:s.has.gas?2:0},
 draw(){const s=this.s,kd=this.kind(),X=l=>80+(l-400)*640/300,t=this.tr();let o='';
  o+=(s.so==='fil'?lampS(96,120,.9,''):`<rect class="ink fillh" x="84" y="80" width="24" height="80" rx="10"/>`)+Tx(96,186,s.so==='fil'?'مصباح خويطي':'أنبوبة '+s.so)+Ph('M170 60V112M170 128V180','ink thick')+Ph('M120 120H260','ray');
  if(s.has.gas)o+=`<rect class="ink thin fillc" x="196" y="96" width="46" height="48" rx="6"/>`+Tx(219,164,'غاز '+s.ab);
  o+=Ph('M260 170L310 70L360 170Z','ink')+Ph('M285 120L335 118L430 60M335 118L430 96M335 118L430 132','ray')+Tx(310,196,'موشور');
  const y0=44,lv=n=>y0+170*(1-1/(n*n));o+=Tx(600,26,'مستويات طاقة الهيدروجين');
  for(let n=1;n<=7;n++){const y=220-170*(1-1/(n*n))+(n===1?0:0);o+=Ph(`M500 ${fx(y,1)}H700`,'ink thin')+(n<5?Tx(714,y+(n===4?-1:n===3?9:4),'n='+n,'mono','start'):'')}
  if(t){const ya=220-170*(1-1/(s.ni*s.ni)),yb=220-170*(1-1/(s.nf*s.nf));o+=arrowS(560+s.nf*30,ya,560+s.nf*30,yb,'redpen')}
  o+=`<rect x="80" y="262" width="640" height="96" fill="#0d1226"/>`;
  if(kd!==1)for(let i=0;i<160;i++)o+=`<rect x="${80+i*4}" y="262" width="4.1" height="96" fill="${rgb(nmRGB(400+(i+.5)*300/160))}"/>`;
  if(kd===1)for(const l of this.LN[s.so])o+=`<rect x="${fx(X(l)-1.5,1)}" y="262" width="3" height="96" fill="${rgb(nmRGB(l))}"/>`;
  if(kd===2)for(const l of this.LN[s.ab])o+=`<rect x="${fx(X(l)-1.5,1)}" y="262" width="3" height="96" fill="#0d1226"/>`;
  for(let l=400;l<=700;l+=50)o+=Ph(`M${X(l)} 358v8`,'ink thin')+Tx(X(l),382,l,'mono');
  if(t&&t.l>=400&&t.l<=700)o+=Ph(`M${fx(X(t.l),1)} 244v14`,'redpen')+Tx(X(t.l),238,fx(t.l,1),'mono red');
  return o+Tx(400,404,'الطيف على الشاشة — الطول الموجي (nm)','lbl sm pencil')},
 ser(){return ['','لايمان','بالمر','باشن'][this.s.nf]},
 reads(){const s=this.s,t=this.tr();return [['نوع الطيف',rtl(['مستمر','خطي براق (انبعاث)','امتصاص'][this.kind()])],['سلسلة الانتقال',rtl(t?this.ser():'—')],['الطول الموجي للانتقال',t?fx(t.l,1)+' nm':'—'],['طاقة الفوتون',t?fx(t.E,3)+' eV':'—'],['منطقة الطيف',rtl(t?(t.l<400?'فوق البنفسجية':t.l>700?'تحت الحمراء':'المرئية'):'—')]]},
 diag(){const s=this.s,t=this.tr(),o=[];
  o.push([N('ok','الأجسام الصلبة المتوهجة تعطي طيفاً مستمراً يحوي كل الأطوال الموجية بلا فواصل.'),N('ok','الغاز المتوهج تحت ضغط واطئ يعطي طيفاً خطياً براقاً: خطوط ملونة محددة على أرضية معتمة، وهي بصمة تميّز كل عنصر عن غيره.'),N('ok','طيف امتصاص: الغاز البارد يمتص من الطيف المستمر الأطوال الموجية نفسها التي يبعثها لو كان متوهجاً، فتظهر خطوط معتمة في مواضع خطوط انبعاثه.')][this.kind()]);
  if(s.has.gas&&s.so!=='fil')o.push(N('warn','طيف الامتصاص يحتاج مصدر طيف مستمر خلف الغاز البارد. بدّل المصدر إلى المصباح الخويطي.'));
  if(!t)o.push(N('err','انبعاث الفوتون يتطلب انتقال الإلكترون من مستوى أعلى إلى مستوى أدنى: اجعل n_i أكبر من n_f.'));
  else o.push(N('info',`الانتقال ${s.ni} ← ${s.nf} من سلسلة ${this.ser()} يبعث فوتوناً طاقته فرق طاقتي المستويين (${fx(t.E,2)} eV). خطوط بالمر الأربعة الأولى فقط تقع في المنطقة المرئية.`));return o},
 plot(){const s=this.s,kd=this.kind(),L=kd===1?this.LN[s.so]:kd===2?this.LN[s.ab]:[],g=l=>L.reduce((a,x)=>a+Math.exp(-(((l-x)/1.6)**2)),0);
  return {title:'الشدة مقابل الطول الموجي',xr:[400,700],yr:[0,1.15],curves:[[l=>kd===1?Math.min(1,g(l)):kd===2?Math.max(0,1-g(l)):1,'ps']],xl:'λ (nm)',yl:'الشدة النسبية',cap:'قمم حادّة للطيف الخطي، وخط متصل للمستمر، وانخفاضات حادّة لطيف الامتصاص.'}}
});

mk({id:'ruth',ch:'c9',name:'استطارة رذرفورد',
 goal:'اقذف جسيم ألفا نحو نواة ثقيلة وغيّر بعد مساره عن خط المركز. ما أقرب مسافة يبلغها؟',law:'D = k (2e)(Ze) / KE',
 parts:[['src','مصدر جسيمات ألفا',1,1],['foil','الرقيقة المعدنية',1,1],['det','الشاشة الوميضية',1,1]],
 vars:[{k:'E',label:'الطاقة الحركية لجسيم ألفا',min:3,max:10,step:.5,unit:'MeV',d:1,v:5},{k:'Z',label:'مادة الرقيقة',type:'select',v:79,opts:[[79,'ذهب Z = 79'],[47,'فضة Z = 47'],[13,'ألمنيوم Z = 13']]},{k:'b',label:'بعد المسار عن خط المركز',min:0,max:300,step:2,unit:'fm',d:0,v:40}],
 D(){return 1.44*2*this.s.Z/this.s.E},
 Rn(){return 1.2*Math.cbrt({79:197,47:108,13:27}[this.s.Z])},
 th(b=this.s.b){return b?2*Math.atan(this.D()/(2*b)):Math.PI},
 rmin(){const b=this.s.b,t=this.th();return b?this.D()/2*(1+1/Math.sin(t/2)):this.D()},
 path(b){const D=this.D(),k=.8;let x=-480,y=b,vx=1,vy=0,d='';
  for(let i=0;i<900;i++){const r=Math.hypot(x,y),h=clamp(r*.03,.15,6),a=D/2/(r*r*r);vx+=a*x*h/2;vy+=a*y*h/2;x+=vx*h;y+=vy*h;const r2=Math.hypot(x,y),a2=D/2/(r2*r2*r2);vx+=a2*x*h/2;vy+=a2*y*h/2;
   d+=(i?'L':'M')+fx(400+x*k,1)+' '+fx(230-y*k,1);if(Math.abs(x)>520||Math.abs(y)>330)break}return d},
 draw(){const s=this.s,D=this.D(),k=.8;let o=`<defs><clipPath id="rc"><rect x="60" y="20" width="680" height="420"/></clipPath></defs><g clip-path="url(#rc)">`;
  for(const b of[20,60,110,170,240])o+=Ph(this.path(b),'ghost')+Ph(this.path(-b),'ghost');
  o+=Ph(this.path(s.b||.001),'needle')+'</g>';
  o+=`<circle class="ghost" cx="400" cy="230" r="${fx(D*k,1)}"/><circle cx="400" cy="230" r="${fx(Math.max(3,this.Rn()*k),1)}" fill="var(--ink)"/>`+Tx(400,230+D*k+16,'D = '+fx(D,1)+' fm','mono')+Tx(110,32,'جسيمات ألفا','lbl sm','start')+arrowS(190,28,232,28,'ink thin');
  return o+Ph('M60 230H740','ghost')+Tx(640,46,'زاوية الاستطارة: '+fx(this.th()*180/Math.PI,1)+'°','mono')},
 reads(){return [['زاوية الاستطارة θ',fx(this.th()*180/Math.PI,1)+'°'],['أقرب مسافة في تصادم مباشر D',fx(this.D(),1)+' fm'],['أقرب مسافة لهذا المسار',fx(this.rmin(),1)+' fm'],['نصف قطر النواة التقريبي',fx(this.Rn(),1)+' fm']]},
 diag(){const s=this.s,t=this.th()*180/Math.PI,o=[];
  if(this.rmin()<=this.Rn())o.push(N('err',`الجسيم يبلغ ${fx(this.rmin(),1)} fm، أي داخل نصف قطر النواة (${fx(this.Rn(),1)} fm). هنا تؤثر القوة النووية القوية ولا يصح قانون كولوم وحده، فتحيد النتائج عن معادلة رذرفورد. بهذه الطريقة قُدّر حجم النواة.`));
  else if(s.b===0)o.push(N('ok',`تصادم مباشر: الجسيم يتوقف لحظياً على بعد D = ${fx(this.D(),1)} fm حين تتحول كل طاقته الحركية إلى طاقة كامنة كهربائية، ثم يرتد 180°. هذه المسافة حدّ أعلى لنصف قطر النواة.`));
  else if(t>90)o.push(N('ok','انحراف بزاوية كبيرة: لا يحصل إلا إذا تركّزت الشحنة الموجبة ومعظم الكتلة في نواة صغيرة جداً. هذا ما أسقط نموذج ثومسون.'));
  else if(t<5)o.push(N('info','الجسيم يمر بعيداً عن النواة ولا ينحرف تقريباً. هكذا تتصرف الأغلبية الساحقة من الجسيمات: معظم حجم الذرة فراغ.'));
  else o.push(N('info','قوة التنافر الكهربائية تحني المسار على شكل قطع زائد. كلما اقترب المسار من خط المركز كبرت زاوية الاستطارة.'));
  o.push(N('info','زيادة طاقة الجسيم تقرّبه من النواة أكثر، وزيادة العدد الذري للهدف تبعده. الأبعاد بالفيمتومتر (10⁻¹⁵ m).'));return o},
 plot(){const s=this.s;return {title:'زاوية الاستطارة مقابل بعد المسار',xr:[0,300],yr:[0,180],curves:[[b=>this.th(b)*180/Math.PI,'ps']],mark:[s.b,this.th()*180/Math.PI],xl:'b (fm)',yl:'θ (°)',cap:'الزوايا الكبيرة نادرة لأنها تتطلب مساراً قريباً جداً من النواة.'}}
});
