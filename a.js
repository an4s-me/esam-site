/* الفصل الأول: المتسعات — الفصل الثاني: الحث الكهرومغناطيسي */
const E0=8.854e-12,RAD=Math.PI/180;

mk({id:'dielectric',ch:'c1',name:'العازل بين صفيحتي المتسعة',
 goal:'تجربة فراداي: اشحن المتسعة، افصل المصدر، ثم أدخل اللوح العازل وراقب الفولطميتر.',law:'C = k ε₀ A / d',
 hint:'ارفع «مصدر الجهد» عن المنضدة لفصله بعد الشحن، ثم أضف «اللوح العازل».',
 parts:[['cap','المتسعة',1,1],['src','مصدر الجهد',1,0],['vm','الفولطميتر',1,0],['slab','اللوح العازل',0,0]],
 vars:[{k:'V',label:'فولطية المصدر',min:100,max:5000,step:100,unit:'V',d:0,v:1000},
  {k:'A',label:'مساحة الصفيحة A',min:50,max:400,step:10,unit:'cm²',d:0,v:200},
  {k:'d',label:'البعد بين الصفيحتين d',min:1,max:10,step:.5,unit:'mm',d:1,v:4},
  {k:'k',label:'مادة اللوح العازل',type:'select',v:4.7,opts:[[2.1,'تفلون k = 2.1'],[3.5,'ورق k = 3.5'],[4.7,'زجاج بايركس k = 4.7'],[5.4,'مايكا k = 5.4']]}],
 STR:{1:3e6,2.1:19.7e6,3.5:16e6,4.7:35.5e6,5.4:39.4e6},
 C(){const s=this.s;return (s.has.slab?s.k:1)*E0*s.A*1e-4/(s.d*1e-3)},
 setup(full){this.s.Q=full?this.C()*this.s.V:0},
 st(){const s=this.s,C=this.C();if(s.has.src)s.Q=C*s.V;const V=s.Q/C;return {C,V,E:V/(s.d*1e-3),lim:this.STR[s.has.slab?s.k:1],U:s.Q*s.Q/(2*C)}},
 chk(){const s=this.s,x=this.st();if(x.E>x.lim*1.001&&!s.has.src){s.Q=0;say('err',`شرارة! المجال بين الصفيحتين (${eng(x.E,'V/m')}) تجاوز قوة العزل (${eng(x.lim,'V/m')}) فانهار العازل وتفرّغت المتسعة.`)}},
 onPart(id,on){if(id==='cap'&&!on)this.s.Q=0;this.chk()},onSet(){this.chk()},
 draw(){const s=this.s,x=this.st(),g=16+s.d*7,hh=50+s.A*.3,cx=400,cy=235;let o='';
  if(s.has.src)o+=Ph(`M${cx-g} ${cy-hh}V62H170V205M170 265V420H${cx+g}V${cy+hh}`)+rot(170,235,-90,batS(170,235))+Tx(118,240,fx(s.V,0)+' V','mono');
  else o+=Tx(170,240,'المصدر مفصول','lbl sm pencil');
  if(s.has.slab)o+=`<rect class="ink thin fillh" fill-opacity=".6" x="${cx-g+5}" y="${cy-hh}" width="${2*g-10}" height="${2*hh}"/>`+Tx(cx,cy+hh+18,'k = '+s.k,'mono');
  o+=Ph(`M${cx-g} ${cy-hh}V${cy+hh}M${cx+g} ${cy-hh}V${cy+hh}`,'ink thick');
  const n=s.Q>0?clamp(Math.round(3+3*Math.log10(s.Q/1e-8)),1,12):0,m=x.E>0?clamp(Math.round(2+2*Math.log10(x.E/1e5)),1,7):0;
  for(let i=0;i<n;i++){const y=cy-hh+(i+.5)*2*hh/n+4;o+=Tx(cx-g-14,y,'+','mono red')+Tx(cx+g+14,y,'−','mono')}
  if(!s.has.slab)for(let i=0;i<m;i++){const y=cy-hh+(i+.5)*2*hh/m;o+=arrowS(cx-g+6,y,cx+g-6,y,'ray')}
  if(x.E>x.lim*1.001)o+=Ph(`M${cx-g} ${cy}l${g*.5} -12 ${g*.4} 20 ${g*.5} -18 ${g*.6} 10`,'redpen');
  if(s.has.vm)o+=Ph(`M${cx-g} ${cy-hh+16}H${cx-g-40}M${cx+g} ${cy-hh+30}H640V186`,'ghost')+gauge(640,140,'الفولطميتر',x.V,5000,fx(x.V,0)+' V');
  return o+Tx(cx,cy-hh-12,'d = '+fx(s.d,1)+' mm','mono')},
 reads(){const x=this.st();return [['السعة C',eng(x.C,'F')],['الشحنة Q',eng(this.s.Q,'C')],['فرق الجهد ΔV',fx(x.V,0)+' V'],['المجال E',eng(x.E,'V/m')],['الطاقة المخزونة',eng(x.U,'J')]]},
 diag(){const s=this.s,x=this.st(),o=[];
  if(x.E>x.lim*1.001)o.push(N('err',`انهيار العازل: المجال ${eng(x.E,'V/m')} أكبر من قوة العزل ${eng(x.lim,'V/m')}، فتمر شرارة مستمرة بين الصفيحتين. زد البعد أو خفّض الفولطية.`));
  if(!s.has.src&&s.Q===0)o.push(N('info','المتسعة غير مشحونة. أعد مصدر الجهد لشحنها ثم ارفعه.'));
  else if(s.has.slab&&!s.has.src)o.push(N('ok',`المتسعة معزولة فالشحنة ثابتة: إدخال العازل أنقص فرق الجهد إلى ${fx(x.V,0)} V (قسمة على k = ${s.k}) فزادت السعة k مرة. الطاقة المخزونة نقصت بالنسبة نفسها.`));
  else if(s.has.slab)o.push(N('warn','المصدر ما زال مربوطاً: فرق الجهد يبقى ثابتاً، والعازل يزيد الشحنة k مرة بدل أن ينقص الجهد. تجربة فراداي تتطلب فصل المصدر أولاً.'));
  else if(s.has.src)o.push(N('info','المتسعة تُشحن إلى فولطية المصدر. الخطوة التالية: ارفع المصدر ثم أدخل اللوح العازل.'));
  else o.push(N('info','المتسعة مشحونة ومعزولة: الشحنة Q ثابتة. غيّر d أو أدخل العازل وراقب ΔV = Q / C.'));
  if(!s.has.vm)o.push(N('info','بلا فولطميتر لن ترى تغيّر فرق الجهد.'));return o},
 plot(){const s=this.s,k=s.has.slab?s.k:1;return {title:'السعة مقابل البعد',xr:[1,10],curves:[[d=>k*E0*s.A*1e-4/(d*1e-3)*1e12,'ps']],mark:[s.d,this.C()*1e12],xl:'d (mm)',yl:'C (pF)',cap:'السعة تتناسب عكسياً مع البعد وطردياً مع المساحة وثابت العزل. الدائرة تمثّل وضع المتسعة الحالي.'}}
});

mk({id:'rc',ch:'c1',name:'شحن المتسعة وتفريغها',live:1,
 goal:'انقل المفتاح المزدوج بين الموقعين وراقب الكلفانوميتر والمصباحين.',law:'I = (V / R) e^(−t / RC)',
 parts:[['bat','البطارية',1,1],['sw','المفتاح المزدوج',1,1],['cap','المتسعة',1,1],['res','المقاومة',1,1],['g','الكلفانوميتر',1,1],['l','المصباحان',1,0]],
 vars:[{k:'V',label:'فولطية البطارية',min:3,max:12,step:1,unit:'V',d:0,v:9},{k:'R',label:'المقاومة R',min:1,max:50,step:1,unit:'kΩ',d:0,v:10},{k:'C',label:'السعة C',min:100,max:2000,step:100,unit:'µF',d:0,v:500}],
 setup(){Object.assign(this.s,{pos:1,q:0,i:0,H:[]})},
 tau(){return this.s.R*1e3*this.s.C*1e-6},
 tick(dt){const s=this.s,Cf=s.C*1e-6,k=Math.exp(-dt/this.tau());s.t+=dt;
  if(s.pos===1){s.q=Cf*s.V+(s.q-Cf*s.V)*k;s.i=(s.V-s.q/Cf)/(s.R*1e3)}else{s.q*=k;s.i=-s.q/Cf/(s.R*1e3)}
  pushH(s.H,s.t,s.i*1e3,30)},
 acts(){const s=this.s;return [{t:'الموقع 1: شحن',pri:s.pos!==1,fn:()=>{s.pos=1}},{t:'الموقع 2: تفريغ',pri:s.pos===1,fn:()=>{if(s.q<1e-7)say('err','المتسعة غير مشحونة: لا شحنة تتفرّغ. اشحنها أولاً في الموقع 1.');s.pos=2}}]},
 draw(){const s=this.s,i0=s.V/(s.R*1e3),b=(s.i/i0)**2,vc=s.q/(s.C*1e-6);let o='';
  o+=Ph('M130 200V110H340M130 260V400H620V110H460M400 160V197M400 233V255M400 315V325M400 385V400');
  o+=rot(130,230,-90,batS(130,230))+Tx(84,235,fx(s.V,0)+' V','mono')+dotS(340,110)+dotS(460,110)+dotS(400,160)+Tx(340,94,'1','mono')+Tx(460,94,'2','mono');
  o+=Ph(`M400 160L${s.pos===1?340:460} 110`)+`<circle class="ink fillc" cx="400" cy="215" r="18"/>`+Tx(400,221,'G','sym');
  o+=rot(400,285,90,resS(400,285))+rot(400,355,90,capS(400,355))+Tx(436,290,'R','mono')+Tx(430,360,'C: '+fx(vc,2)+' V','mono','start');
  if(s.has.l)o+=lampS(235,110,s.pos===1?b:0,'L1')+lampS(540,110,s.pos===2?b:0,'L2');
  return o+gauge(712,250,'الكلفانوميتر',s.i,i0,eng(s.i,'A'))},
 reads(){const s=this.s,Cf=s.C*1e-6,vc=s.q/Cf;return [['التيار I',eng(s.i,'A')],['فرق جهد المتسعة',fx(vc,2)+' V'],['الشحنة Q',eng(s.q,'C')],['ثابت الزمن RC',fx(this.tau(),1)+' s'],['الطاقة المخزونة',eng(.5*Cf*vc*vc,'J')]]},
 diag(){const s=this.s,f=s.q/(s.C*1e-6*s.V),o=[];
  if(s.pos===1)o.push(f>1.01?N('info',`فرق جهد المتسعة (${fx(s.q/(s.C*1e-6),2)} V) أعلى الآن من فولطية البطارية (${fx(s.V,0)} V) بعد تصغير السعة أو الفولطية: الشحنة الزائدة ترجع نحو البطارية بتيار معاكس حتى يتساوى الجهدان.`):f>.99?N('ok','اكتمل الشحن: فرق جهد المتسعة يساوي فولطية البطارية، فلا فرق جهد على المقاومة والتيار صفر. المصباح مطفأ وكأن البطارية غير مربوطة.'):N('info',`تيار الشحن يبدأ بأعظم مقدار (V/R = ${eng(s.V/(s.R*1e3),'A')}) ثم يتناقص إلى الصفر. بعد زمن RC = ${fx(this.tau(),1)} s يبقى منه 37%.`));
  else o.push(f<.01?N('ok','اكتمل التفريغ: تعادلت شحنتا الصفيحتين وصار فرق الجهد صفراً.'):N('info','تيار التفريغ معاكس لتيار الشحن، لذلك ينحرف المؤشر إلى الجهة الأخرى ويتوهج L2 بدل L1.'));
  o.push(N('info','التيار يمر فقط أثناء تغيّر شحنة المتسعة. زيادة R تطيل زمن الشحن والتفريغ ولا تغيّر الشحنة النهائية. زيادة C تطيل الزمن وتزيد الشحنة النهائية معاً لأن Q = C·V.'));return o},
 plot(){const s=this.s;return {title:'التيار مقابل الزمن',xr:[Math.max(0,s.t-30),Math.max(30,s.t)],series:[{d:s.H,c:'ps'}],xl:'t (s)',yl:'I (mA)',cap:'منحنى أُسّي: موجب أثناء الشحن وسالب أثناء التفريغ.'}}
});

mk({id:'magnet',ch:'c2',name:'المغناطيس والملف',touch:'none',live:1,
 goal:'قرّب الساق المغناطيسية من الملف وأبعدها، وراقب الكلفانوميتر واتجاه التيار المحتث.',law:'ε = −N ΔΦ / Δt',
 hint:'اسحب المغناطيس على المنضدة، أو اترك الحركة التلقائية تعمل.',
 parts:[['coil','الملف',1,1],['g','الكلفانوميتر',1,1],['mg','الساق المغناطيسية',1,1]],
 vars:[{k:'N',label:'عدد لفات الملف N',min:50,max:500,step:50,unit:'لفة',d:0,v:200},{k:'m',label:'شدة المغناطيس',min:.5,max:2,step:.1,unit:'A·m²',d:1,v:1},
  {k:'pole',label:'القطب المواجه للملف',type:'select',v:1,opts:[[1,'الشمالي N'],[-1,'الجنوبي S']]},{k:'auto',label:'حركة تلقائية',type:'check',v:true}],
 setup(){Object.assign(this.s,{x:.15,px:null,v:0,emf:0,H:[]})},
 phi(x){const a=.03,s=this.s;return s.pole*4e-7*Math.PI*s.m*a*a/(2*Math.pow(a*a+x*x,1.5))},
 tick(dt){const s=this.s;if(!dt)return;s.t+=dt;const xp=s.px==null?s.x:s.px;if(s.auto&&!s.drag)s.x=.15+.1*Math.sin(s.t*2.2);
  const k=Math.min(1,dt*12);s.v+=((s.x-xp)/dt-s.v)*k;s.emf+=(-s.N*(this.phi(s.x)-this.phi(xp))/dt-s.emf)*k;s.px=s.x;pushH(s.H,s.t,s.emf*1e3,8)},
 pointer(t,p){const s=this.s,mx=300+s.x*1060;if(t==='down'){if(p.x>mx-20&&p.x<mx+190&&Math.abs(p.y-230)<60){s.drag=1;s.gx=clamp(p.x-mx,0,170)}}else if(t==='move')s.x=clamp((p.x-(s.gx||0)-300)/1060,.02,.3);else s.drag=null},
 draw(){const s=this.s,mx=300+s.x*1060,on=Math.abs(s.emf)>5e-5,app=s.v<0;let o='';
  o+=Ph('M176 175V96H150M290 175V120H250','ink thin');
  for(let i=0;i<9;i++)o+=`<ellipse class="ink thin" cx="${178+i*14}" cy="230" rx="10" ry="56"/>`;
  o+=gauge(200,96,'الكلفانوميتر',s.emf,.02*s.N/200,eng(s.emf/10,'A'));
  const np=s.pole>0;o+=`<rect class="ink" style="fill:${np?'var(--red)':'var(--ok)'}" fill-opacity=".3" x="${mx}" y="208" width="85" height="44"/><rect class="ink" style="fill:${np?'var(--ok)':'var(--red)'}" fill-opacity=".3" x="${mx+85}" y="208" width="85" height="44" style="cursor:grab"/>`+Tx(mx+42,236,np?'N':'S','sym')+Tx(mx+127,236,np?'S':'N','sym');
  if(on){const face=app?(np?'N':'S'):(np?'S':'N');o+=Tx(318,172,'وجه الملف: '+face,'lbl sm red','start')+arrowS(mx+85,196,mx+85+(app?-46:46),196,'redpen')+(s.emf>0?arrowS(176,170,176,138,'ray'):arrowS(176,138,176,170,'ray'))}
  return o+Tx(Math.min(mx+85,680),278,'البعد عن وجه الملف: '+fx(s.x*100,1)+' cm')},
 reads(){const s=this.s;return [['ق.د.ك المحتثة ε',fx(s.emf*1e3,2)+' mV'],['الفيض خلال اللفة Φ',eng(this.phi(s.x),'Wb')],['سرعة المغناطيس',fx(s.v*100,1)+' cm/s'],['التيار المحتث (R = 10 Ω)',eng(s.emf/10,'A')]]},
 diag(){const s=this.s,o=[];
  if(Math.abs(s.emf)<=5e-5&&Math.abs(s.v)>2e-3)o.push(N('info','المغناطيس يتحرك ببطء شديد: القراءة دون أصغر تدريجة في الكلفانوميتر. حرّكه أسرع ليظهر الانحراف.'));
  else if(Math.abs(s.emf)<=5e-5)o.push(N('info','المغناطيس ساكن بالنسبة للملف: الفيض ثابت، فلا تيار محتث مهما كان المغناطيس قوياً أو قريباً. المطلوب تغيّر الفيض لا وجوده.'));
  else o.push(N('ok',s.v<0?'تقريب المغناطيس يزيد الفيض خلال الملف، فيتولد تيار محتث يجعل وجه الملف قطباً مشابهاً للقطب المقترب ليتنافر معه (قانون لنز).':'إبعاد المغناطيس ينقص الفيض، فينعكس التيار المحتث ويصير وجه الملف قطباً مخالفاً يجذب المغناطيس المبتعد (قانون لنز).'));
  o.push(N('info','مقدار ε يزداد بزيادة سرعة الحركة وعدد اللفات وشدة المغناطيس. عكس القطب يعكس اتجاه انحراف المؤشر.'));return o},
 plot(){const s=this.s;return {title:'ق.د.ك المحتثة مقابل الزمن',xr:[Math.max(0,s.t-8),Math.max(8,s.t)],series:[{d:s.H,c:'ps'}],xl:'t (s)',yl:'ε (mV)',cap:'الإشارة تنعكس بين التقريب والإبعاد.'}}
});

mk({id:'ring',ch:'c2',name:'تجربة فراداي: الحلقة الحديدية',live:1,
 goal:'أغلق مفتاح الملف الابتدائي وافتحه، وراقب كلفانوميتر الملف الثانوي.',law:'ε₂ = −M ΔI₁ / Δt',
 parts:[['ring','الحلقة والملفّان',1,1],['bat','البطارية',1,1],['sw','المفتاح',1,1],['g','الكلفانوميتر',1,1]],
 vars:[{k:'V',label:'فولطية البطارية',min:2,max:12,step:1,unit:'V',d:0,v:6},{k:'R',label:'مقاومة دائرة الابتدائي',min:2,max:20,step:1,unit:'Ω',d:0,v:6},
  {k:'N1',label:'لفات الابتدائي N₁',min:50,max:400,step:50,unit:'لفة',d:0,v:100},{k:'N2',label:'لفات الثانوي N₂',min:50,max:400,step:50,unit:'لفة',d:0,v:200}],
 setup(){Object.assign(this.s,{closed:false,i:0,e2:0,nd:0,H:[]})},
 LM(){const s=this.s,k=500*4e-7*Math.PI*4e-4/.3;return {L:k*s.N1*s.N1,M:k*s.N1*s.N2}},
 tick(dt){const s=this.s,{L,M}=this.LM(),h=dt/400/40;s.t+=dt;let pk=0;
  for(let j=0;j<40;j++){const di=((s.closed?s.V:0)-s.i*(s.closed?s.R:s.R*12))/L*h;s.i+=di;const e=-M*di/h;if(Math.abs(e)>Math.abs(pk))pk=e}
  s.e2=pk;s.nd+=(pk-s.nd)*Math.min(1,dt*14);pushH(s.H,s.t,pk,6)},
 acts(){const s=this.s;return [{t:s.closed?'افتح المفتاح':'أغلق المفتاح',pri:1,fn:()=>{s.closed=!s.closed}}]},
 draw(){const s=this.s,f=clamp(s.i/(s.V/s.R),0,1),sc=2*s.V*s.N2/s.N1;let o='';
  o+=`<ellipse cx="400" cy="232" rx="118" ry="128" fill="none" stroke="var(--pencil)" stroke-width="30" opacity=".35"/><ellipse class="ink thin" cx="400" cy="232" rx="133" ry="143"/><ellipse class="ink thin" cx="400" cy="232" rx="103" ry="113"/>`;
  for(let i=0;i<8;i++){const y=176+i*16;o+=Ph(`M263 ${y}l40 -9M497 ${y-9}l40 9`)}
  o+=Ph('M266 168H150V200M150 260V300H185M245 300H266M534 168H650V200M534 296H650V280')+rot(150,230,-90,batS(150,230))+swS(215,300,s.closed);
  o+=Tx(150,150,'الابتدائي N₁ = '+s.N1)+Tx(650,150,'الثانوي N₂ = '+s.N2)+Tx(104,235,fx(s.V,0)+' V','mono');
  if(f>.02)for(const [x,y,a] of[[400,104,0],[518,232,90],[400,360,180],[282,232,270]])o+=`<g opacity="${fx(f,2)}">`+rot(x,y,a,arrowS(x-16,y,x+16,y,'ray'))+'</g>';
  return o+gauge(650,240,'',s.nd,sc,fx(Math.abs(s.e2)<.005?0:s.e2,2)+' V')+Tx(215,340,'I₁ = '+fx(s.i,2)+' A','mono')+Tx(400,238,'حديد مطاوع','lbl sm pencil')},
 reads(){const s=this.s,x=this.LM();return [['تيار الابتدائي I₁',fx(s.i,2)+' A'],['ق.د.ك في الثانوي ε₂',fx(Math.abs(s.e2)<.005?0:s.e2,2)+' V'],['معامل الحث الذاتي L₁',eng(x.L,'H')],['معامل الحث المتبادل M',eng(x.M,'H')]]},
 diag(){const s=this.s,x=this.LM(),ss=s.V/s.R,o=[];
  if(s.closed&&s.i>ss*.99)o.push(N('info','المفتاح مغلق والتيار في الابتدائي ثابت: الفيض خلال الحلقة ثابت، فمؤشر الثانوي عند الصفر مع أن الابتدائي يحمل تياراً.'));
  else if(s.closed)o.push(N('ok','تيار الابتدائي ينمو: الفيض خلال الحلقة يتزايد، فيتولد تيار محتث في الثانوي يعاكس هذا التزايد.'));
  else if(s.i>ss*.01)o.push(N('ok','تيار الابتدائي يتلاشى: الفيض يتناقص، فينحرف المؤشر بالاتجاه المعاكس.'));
  else o.push(N('info','الدائرة مفتوحة ولا تيار. أغلق المفتاح وراقب لحظة الإغلاق.'));
  o.push(N('info',`التيار المحتث يظهر فقط خلال نمو التيار وتلاشيه. عند الفتح يكون الانحراف أكبر لأن التيار يتلاشى أسرع مما ينمو.`));
  o.push(N('info',`العرض مُبطّأ 400 مرة: الزمن الحقيقي لنمو التيار τ = L₁/R = ${eng(x.L/s.R,'s')}.`));return o},
 plot(){const s=this.s,sc=2*s.V*s.N2/s.N1;return {title:'ق.د.ك الثانوي مقابل الزمن',xr:[Math.max(0,s.t-6),Math.max(6,s.t)],yr:[-sc,sc],series:[{d:s.H,c:'ps'}],xl:'t (s) بالعرض البطيء',yl:'ε₂ (V)',cap:'نبضة عند الإغلاق ونبضة معاكسة أكبر عند الفتح، وصفر بينهما.'}}
});

mk({id:'self',ch:'c2',name:'الحث الذاتي ومصباح النيون',live:1,
 goal:'بطارية 9 V لا تكفي لتوهّج مصباح نيون يحتاج 80 V. افتح المفتاح بعد استقرار التيار وراقب.',law:'ε = −L ΔI / Δt',
 parts:[['bat','البطارية',1,1],['sw','المفتاح',1,1],['coil','الملف',1,1],['neon','مصباح النيون',1,0],['core','قلب الحديد المطاوع',1,0]],
 vars:[{k:'V',label:'فولطية البطارية',min:3,max:12,step:1,unit:'V',d:0,v:9},{k:'R',label:'مقاومة الملف',min:5,max:50,step:5,unit:'Ω',d:0,v:20},{k:'L',label:'معامل الحث الذاتي (مع القلب)',min:.5,max:5,step:.5,unit:'H',d:1,v:2}],
 setup(){Object.assign(this.s,{closed:true,i:0,H:[],fl:0,E:null,tf:0})},
 Lh(){return this.s.has.core?this.s.L:this.s.L/200},
 tick(dt){const s=this.s,L=this.Lh(),k=Math.exp(-dt*s.R/L);s.t+=dt;
  if(s.closed)s.i=s.V/s.R+(s.i-s.V/s.R)*k;else s.i=s.nn?Math.max(0,(s.i+60/s.R)*k-60/s.R):0;
  s.fl=Math.max(0,s.fl-dt/.9);pushH(s.H,s.t,s.i,4)},
 acts(){const s=this.s;return [{t:s.closed?'افتح المفتاح':'أغلق المفتاح',pri:1,fn:()=>{if(s.closed){const L=this.Lh();s.nn=!!s.has.neon;s.E=.5*L*s.i*s.i;s.tf=L/s.R*Math.log(1+s.i*s.R/60);if(s.nn&&s.E>=1e-3)s.fl=1}else s.E=null;s.closed=!s.closed}}]},
 draw(){const s=this.s;let o='';
  o+=Ph('M140 200V120H230M290 120H414M546 120H660V400H140V260'+(s.has.neon?'M400 120V56H467M493 56H560V120':''))+rot(140,230,-90,batS(140,230))+swS(260,120,s.closed)+(s.has.neon?dotS(400,120)+dotS(560,120):'');
  if(s.has.core)o+=`<rect class="ink thin fillh" fill-opacity=".7" x="420" y="113" width="120" height="14"/>`;
  o+=`<g transform="translate(480 120) scale(2.2) translate(-480 -120)">${coilS(480,120,5)}</g>`+(s.has.neon?lampS(480,56,s.fl,'مصباح نيون (يتوهج عند 80 V)'):'');
  if(s.i>.005)o+=arrowS(590,400,540,400,'ray');
  return o+Tx(94,235,fx(s.V,0)+' V','mono')+Tx(480,160,s.has.core?'ملف بقلب حديد':'ملف بلا قلب')+Tx(400,385,'I = '+fx(s.i,3)+' A','mono')},
 reads(){const s=this.s,L=this.Lh();return [['التيار I',fx(s.i,3)+' A'],['ثابت الزمن L/R',eng(L/s.R,'s')],['الطاقة في الملف ½LI²',eng(.5*L*s.i*s.i,'J')],...(s.has.neon?[['مدة الوميض لو فُتح الآن',eng(L/s.R*Math.log(1+s.i*s.R/60),'s')]]:[])]},
 diag(){const s=this.s,ss=s.V/s.R,o=[];
  if(!s.has.neon&&s.closed){o.push(N('info',`مسار الملف مغلق ويمر فيه ${fx(s.i,3)} A، لكن مصباح النيون غير موصول على طرفي الملف: لن يظهر وميض عند فتح المفتاح. أرجعه من صندوق القطع.`));return o}
  if(!s.closed&&s.E!=null&&!s.nn){o.push(N('warn',`فُتح المفتاح والمصباح غير موصول: طاقة الملف (${eng(s.E,'J')}) لا تجد مساراً فتتبدّد شرارةً بين طرفي المفتاح. في المختبر هذا يُتلف المفتاح، ولهذا يُربط المصباح على طرفي الملف.`));return o}
  if(s.closed)o.push(s.i<ss*.98?N('info','التيار ينمو تدريجياً: ق.د.ك المحتثة الذاتية تعاكس نموّه (قانون لنز). الفولطية على المصباح لا تتجاوز فولطية البطارية، فلا يتوهج.'):N('ok','التيار بلغ مقداره الثابت V/R: لا تغيّر في الفيض فلا ق.د.ك محتثة، والمصباح مطفأ لأن 9 V أقل من 80 V. افتح المفتاح الآن.'));
  else if(s.E==null)o.push(N('info','أغلق المفتاح ودع التيار يستقر.'));
  else if(s.E>=1e-3)o.push(N('ok',`توهّج النيون مع أن البطارية مفصولة: التلاشي السريع للتيار ولّد على طرفي الملف ق.د.ك ذاتية تجاوزت 80 V. الملف عمل كمصدر وجهّز المصباح بطاقته المخزونة (${eng(s.E,'J')}) خلال ${eng(s.tf,'s')}.`));
  else o.push(N('warn',`الطاقة المخزونة لحظة الفتح ${eng(s.E,'J')} فقط، والوميض يدوم ${eng(s.tf,'s')}: أضعف وأقصر من أن يُرى. ${s.has.core?'انتظر حتى يستقر التيار قبل الفتح.':'القلب الحديدي يزيد معامل الحث نحو 200 مرة، لذلك يُستعمل في هذه التجربة.'}`));
  return o},
 plot(){const s=this.s;return {title:'تيار الملف مقابل الزمن',xr:[Math.max(0,s.t-4),Math.max(4,s.t)],y0:s.V/s.R,series:[{d:s.H,c:'ps'}],xl:'t (s)',yl:'I (A)',cap:'نمو أُسّي بطيء عند الإغلاق وتلاشٍ سريع جداً عند الفتح.'}}
});

mk({id:'eddy',ch:'c2',name:'التيارات الدوّامة',live:1,
 goal:'صفيحتان متماثلتان تهتزان بين قطبي مغناطيس، إحداهما كاملة والأخرى مقطّعة كأسنان المشط.',law:'F ∝ B² v',
 parts:[['st','الحاملان',1,1],['pl','الصفيحتان',1,1],['mg','المغناطيسان',1,0]],
 vars:[{k:'B',label:'كثافة الفيض B',min:0,max:1,step:.05,unit:'T',d:2,v:.6},{k:'n',label:'شرائح الصفيحة المقطّعة',min:2,max:12,step:1,unit:'شريحة',d:0,v:8},{k:'a0',label:'زاوية الإزاحة',min:10,max:40,step:1,unit:'°',d:0,v:25}],
 setup(){this.rel()},
 rel(){const s=this.s,a=s.a0*RAD;s.p=[{th:a,w:0},{th:a,w:0}];s.H=[[],[]];s.t=0},
 onSet(k){if(k==='a0')this.rel()},
 Bf(){return this.s.has.mg?this.s.B:0},
 tick(dt){const s=this.s,B=this.Bf(),h=dt/20;s.t+=dt;
  s.p.forEach((p,j)=>{for(let q=0;q<20;q++){const c=25*B*B*Math.exp(-((p.th/.2)**4))/(j?s.n*s.n:1)+.02;p.w+=(-19.62*Math.sin(p.th)-c*p.w)*h;p.th+=p.w*h}pushH(s.H[j],s.t,p.th/RAD,12)})},
 acts(){return [{t:'أزِح الصفيحتين واتركهما',pri:1,fn:()=>this.rel()}]},
 en(p){return .1*9.81*.5*(1-Math.cos(p.th))+.5*.1*(.5*p.w)**2},
 draw(){const s=this.s,B=this.Bf();let o=Ph('M150 56H650');
  s.p.forEach((p,j)=>{const px=j?540:260,py=56;
   if(s.has.mg)o+=`<rect class="ghost" fill="var(--hi)" fill-opacity="${fx(.15+.5*B,2)}" x="${px-42}" y="262" width="84" height="88" rx="4"/>`+Tx(px,372,'بين قطبي المغناطيس');
   let g=Ph(`M${px} ${py}V${py+215}`)+`<rect class="ink fillc" x="${px-30}" y="${py+215}" width="60" height="72"/>`;
   if(j)for(let i=1;i<s.n;i++)g+=Ph(`M${fx(px-30+60*i/s.n,1)} ${py+287}v-58`,'ink thin');
   o+=rot(px,py,fx(-p.th/RAD,2),g)+dotS(px,py)+Tx(px,36,j?'صفيحة مقطّعة':'صفيحة كاملة')});
  return o+Tx(400,430,'B = '+fx(B,2)+' T (عمودي على مستوى الصفيحة)','mono')},
 reads(){const s=this.s,E0=.1*9.81*.5*(1-Math.cos(s.a0*RAD)),amp=p=>fx(Math.acos(clamp(1-this.en(p)/(.1*9.81*.5),-1,1))/RAD,1)+'°';
  return [['سعة الصفيحة الكاملة',amp(s.p[0])],['سعة الصفيحة المقطّعة',amp(s.p[1])],['حرارة في الكاملة',eng(Math.max(0,E0-this.en(s.p[0])),'J')],['حرارة في المقطّعة',eng(Math.max(0,E0-this.en(s.p[1])),'J')]]},
 diag(){const s=this.s,o=[];
  if(this.Bf()===0)o.push(N('info','بلا مجال مغناطيسي لا تتولد تيارات دوّامة: الصفيحتان تهتزان بالتماثل.'));
  else{o.push(N('ok','الصفيحة الكاملة تتباطأ وتتوقف داخل الفجوة: تغيّر الفيض خلالها يولّد تيارات دوّامة كبيرة، وقوتها المغناطيسية تعاكس الحركة دائماً (قانون لنز).'));
   o.push(N('info',`تقطيع الصفيحة إلى ${s.n} شرائح يضيّق مسارات التيارات الدوّامة ويزيد مقاومتها، فتضعف قوة الكبح بنحو ${s.n*s.n} مرة وتستمر الصفيحة بالاهتزاز.`));
   o.push(N('info','طاقة اهتزاز الصفيحة الكاملة لم تختفِ: تحولت إلى حرارة فيها. قوة الكبح تتناسب مع B² ومع السرعة.'))}
  return o},
 plot(){const s=this.s;return {title:'زاوية الاهتزاز مقابل الزمن',xr:[Math.max(0,s.t-12),Math.max(12,s.t)],yr:[-s.a0*1.1,s.a0*1.1],series:[{d:s.H[1],c:'ps2'},{d:s.H[0],c:'ps'}],xl:'t (s)',yl:'θ (°)',cap:'الأزرق: الصفيحة الكاملة. الأحمر: المقطّعة.'}}
});

mk({id:'gen',ch:'c2',name:'المولّد الكهربائي',live:1,
 goal:'ملف يدور بسرعة زاوية منتظمة داخل مجال مغناطيسي منتظم. متى تكون الفولطية أعظم ومتى تنعدم؟',law:'ε = N B A ω sin(ωt)',
 parts:[['mg','المغناطيس',1,1],['coil','الملف الدوّار',1,1],['g','مقياس الفولطية',1,1]],
 vars:[{k:'N',label:'عدد اللفات N',min:10,max:200,step:10,unit:'لفة',d:0,v:50},{k:'B',label:'كثافة الفيض B',min:.05,max:1,step:.05,unit:'T',d:2,v:.3},{k:'A',label:'مساحة الملف A',min:10,max:200,step:10,unit:'cm²',d:0,v:80},{k:'f',label:'تردد الدوران f',min:.1,max:3,step:.1,unit:'Hz',d:1,v:.3},
  {k:'ty',label:'طريقة أخذ التيار',type:'select',v:'ac',opts:[['ac','حلقتا زلق (متناوب)'],['dc','مبدّل من نصفي حلقة (مستمر نبضي)']]}],
 setup(){this.s.ph=0},
 em(){const s=this.s;return s.N*s.B*s.A*1e-4*2*Math.PI*s.f},
 e(ph){const v=this.em()*Math.sin(ph);return this.s.ty==='dc'?Math.abs(v):v},
 tick(dt){const s=this.s;s.ph=(s.ph+2*Math.PI*s.f*dt)%(2*Math.PI)},
 draw(){const s=this.s,c=Math.cos(s.ph),sn=Math.sin(s.ph),em=this.em();let o='';
  o+=`<rect class="ink" style="fill:var(--red)" fill-opacity=".25" x="150" y="130" width="70" height="170"/><rect class="ink" style="fill:var(--ok)" fill-opacity=".25" x="580" y="130" width="70" height="170"/>`+Tx(185,222,'N','sym')+Tx(615,222,'S','sym');
  for(let i=0;i<5;i++)o+=arrowS(232,150+i*33,568,150+i*33,'ghost');
  const x1=400+95*sn,y1=215+95*c,x2=400-95*sn,y2=215-95*c;
  o+=Ph(`M${fx(x1,1)} ${fx(y1,1)}L${fx(x2,1)} ${fx(y2,1)}`,'ink thick')+arrowS(400,215,400+60*c,215-60*sn,'redpen')+dotS(400,215,3)+Tx(400,112,'الزاوية بين العمود على الملف والمجال: '+fx(s.ph/RAD,0)+'°');
  o+=scope(250,340,300,100,'')+wave(u=>this.e(u*2*Math.PI)/em,250,390,300,42,'ink thin')+dotS(250+300*s.ph/(2*Math.PI),390-42*this.e(s.ph)/em,5);
  return o+gauge(710,390,'الفولطية الآنية',this.e(s.ph),em,fx(this.e(s.ph),2)+' V')},
 reads(){const s=this.s,em=this.em();return [['الفولطية الآنية',fx(this.e(s.ph),2)+' V'],['المقدار الأعظم N B A ω',fx(em,2)+' V'],['المقدار المؤثر',fx(em/Math.SQRT2,2)+' V'],['الزمن الدوري',fx(1/s.f,2)+' s'],['الفيض خلال الملف',eng(s.B*s.A*1e-4*Math.cos(s.ph),'Wb')]]},
 diag(){const s=this.s,a=Math.abs(Math.sin(s.ph)),o=[];
  o.push(a<.2?N('info','مستوى الملف عمودي على المجال: الفيض أعظم ما يمكن، لكن معدل تغيّره صفر، فالفولطية صفر.'):a>.98?N('ok','مستوى الملف يوازي المجال: الفيض صفر ومعدل تغيّره أعظم ما يمكن، فالفولطية في قيمتها العظمى.'):N('info','الفولطية تتبع sin(ωt): تتغير مع الزاوية بين العمود على الملف واتجاه المجال.'));
  o.push(N('info',s.ty==='ac'?'مع حلقتي الزلق تنعكس قطبية الفولطية مرتين في كل دورة: تيار متناوب جيبي.':'المبدّل يعكس التوصيل كل نصف دورة، فيبقى اتجاه التيار في الدائرة الخارجية واحداً لكنه نبضي.'));
  o.push(N('info','زيادة التردد ترفع المقدار الأعظم (لأن ω تدخل في N B A ω) وتقصّر الزمن الدوري معاً.'));return o},
 plot(){const s=this.s;return {title:'الفولطية خلال دورة واحدة',xr:[0,360],curves:[[x=>this.e(x*RAD),'ps']],mark:[s.ph/RAD,this.e(s.ph)],xl:'ωt (°)',yl:'ε (V)',cap:'الدائرة تتحرك مع دوران الملف.'}}
});

mk({id:'rod',ch:'c2',name:'الساق المنزلقة على السكة',live:1,
 goal:'اسحب ساقاً موصلة على سكة داخل مجال مغناطيسي. لماذا لا تتعجل إلى ما لا نهاية؟',law:'ε = v B ℓ',
 parts:[['rail','السكة',1,1],['rod','الساق',1,1],['res','المقاومة',1,1],['mg','المجال المغناطيسي',1,0]],
 vars:[{k:'B',label:'كثافة الفيض B (الموجب: داخل الصفحة)',min:-1,max:1,step:.1,unit:'T',d:1,v:.5},{k:'l',label:'طول الساق ℓ',min:.2,max:1,step:.05,unit:'m',d:2,v:.5},{k:'R',label:'المقاومة R',min:.1,max:2,step:.1,unit:'Ω',d:1,v:.5},{k:'F',label:'قوة السحب',min:0,max:.2,step:.01,unit:'N',d:2,v:.05}],
 setup(){Object.assign(this.s,{x:0,v:0,H:[]})},
 k(){const s=this.s,B=s.has.mg?s.B:0;return B*B*s.l*s.l/s.R},
 tick(dt){const s=this.s,k=this.k(),m=.05;s.t+=dt;
  if(k>1e-9){const vt=s.F/k;s.v=vt+(s.v-vt)*Math.exp(-k/m*dt)}else s.v+=s.F/m*dt;
  s.x+=s.v*dt;if(s.x>2){s.x=0;if(k<=1e-9||s.v>4)s.v=0}pushH(s.H,s.t,s.v,10)},
 draw(){const s=this.s,B=s.has.mg?s.B:0,y1=120,y2=120+s.l*260,x=190+s.x*245,k=this.k();let o='';
  if(B)for(let i=0;i<9;i++)for(let j=0;j<4;j++){const cx=215+i*60,cy=96+j*88;o+=`<g opacity="${fx(.25+.6*Math.abs(B),2)}">`+(B>0?Ph(`M${cx-5} ${cy-5}l10 10M${cx+5} ${cy-5}l-10 10`,'ink thin'):`<circle class="ink thin" cx="${cx}" cy="${cy}" r="6"/>`+dotS(cx,cy,2))+'</g>'}
  o+=Ph(`M150 ${y1}H710M150 ${y2}H710M150 ${y1}V${(y1+y2)/2-30}M150 ${(y1+y2)/2+30}V${y2}`)+rot(150,(y1+y2)/2,90,resS(150,(y1+y2)/2))+Tx(112,(y1+y2)/2+4,'R','mono');
  o+=Ph(`M${fx(x,1)} ${y1-14}V${y2+14}`,'ink thick');
  const my=(y1+y2)/2;if(s.F>0)o+=arrowS(x,my,x+20+s.F*500,my,'ink')+Tx(x+30+s.F*500,my-8,'F','mono','start');
  const fb=Math.min(k*s.v*500,x-90);if(k*s.v>.002)o+=arrowS(x,my+22,x-20-fb,my+22,'redpen')+Tx(x-30-fb,my+16,'F_B','mono red','end');
  if(B&&s.v>.01)o+=(B>0?arrowS(x+12,y2-20,x+12,y1+20,'ray'):arrowS(x+12,y1+20,x+12,y2-20,'ray'))+Tx(x+20,y1+34,'I','mono','start');
  return o+Tx(430,440,B?'المجال '+(B>0?'داخل الصفحة ×':'خارج من الصفحة •'):'لا مجال مغناطيسي','lbl sm pencil')},
 reads(){const s=this.s,B=s.has.mg?s.B:0,e=Math.abs(B)*s.l*s.v,I=e/s.R;return [['السرعة v',fx(s.v,2)+' m/s'],['ق.د.ك الحركية ε',eng(e,'V')],['التيار المحتث I',eng(I,'A')],['القوة المغناطيسية F_B',eng(this.k()*s.v,'N')],['قدرة المقاومة I²R',eng(I*I*s.R,'W')],['قدرة قوة السحب F·v',eng(s.F*s.v,'W')]]},
 diag(){const s=this.s,k=this.k(),o=[];
  if(k<=1e-9){o.push(N('warn','بلا مجال مغناطيسي لا تتولد ق.د.ك حركية ولا قوة معاكسة: الساق تتعجل باستمرار ما دامت قوة السحب مؤثرة.'));return o}
  const vt=s.F/k;
  o.push(s.F===0?N('info','بلا قوة سحب: القوة المغناطيسية تكبح الساق حتى تقف، وطاقتها الحركية تتحول إلى حرارة في المقاومة.'):Math.abs(s.v-vt)<.02*vt?N('ok',`بلغت الساق سرعتها الحدّية ${fx(vt,2)} m/s: القوة المغناطيسية تساوي قوة السحب، والقدرة الميكانيكية F·v كلها تظهر حرارة I²R في المقاومة.`):N('info','الساق تتعجل: كلما زادت سرعتها زادت ε والتيار والقوة المغناطيسية المعاكسة، حتى تتساوى القوتان.'));
  o.push(N('info','عكس اتجاه المجال يعكس اتجاه التيار المحتث، لكن القوة المغناطيسية تبقى معاكسة للحركة دائماً (قانون لنز).'));return o},
 plot(){const s=this.s,k=this.k();return {title:'سرعة الساق مقابل الزمن',xr:[Math.max(0,s.t-10),Math.max(10,s.t)],curves:k>1e-9?[[()=>s.F/k,'pl']]:[],series:[{d:s.H,c:'ps'}],xl:'t (s)',yl:'v (m/s)',cap:'الخط المتقطع: السرعة الحدّية F·R / (B²ℓ²).'}}
});
