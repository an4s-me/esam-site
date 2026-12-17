/* الفصل الثالث: التيار المتناوب — الرابع: الموجات الكهرومغناطيسية — الخامس: البصريات الفيزيائية */
const TAU=2*Math.PI;

mk({id:'react',ch:'c3',name:'رادة الحث ورادة السعة',live:1,
 goal:'غيّر تردد المذبذب مع إبقاء الفولطية ثابتة وراقب قراءة الأميتر، ثم بدّل العنصر.',law:'X_L = 2π f L   ،   X_C = 1 / (2π f C)',
 parts:[['osc','المذبذب الكهربائي',1,1],['am','الأميتر',1,1],['vm','الفولطميتر',1,1],['el','العنصر',1,1]],
 vars:[{k:'el',label:'العنصر في الدائرة',type:'select',v:'L',opts:[['L','ملف مهمل المقاومة (محث)'],['C','متسعة'],['R','مقاومة صرف']]},
  {k:'V',label:'الفولطية المؤثرة',min:1,max:20,step:1,unit:'V',d:0,v:10},{k:'f',label:'التردد f',min:0,max:1000,step:10,unit:'Hz',d:0,v:100},
  {k:'L',label:'معامل الحث L',min:10,max:500,step:10,unit:'mH',d:0,v:100},{k:'C',label:'السعة C',min:1,max:100,step:1,unit:'µF',d:0,v:10},{k:'R',label:'المقاومة R',min:10,max:500,step:10,unit:'Ω',d:0,v:100}],
 X(f=this.s.f){const s=this.s;return s.el==='L'?TAU*f*s.L*1e-3:s.el==='C'?(f?1/(TAU*f*s.C*1e-6):Infinity):s.R},
 I(){const X=this.X();return X===0?Infinity:this.s.V/X},
 tick(dt){this.s.t+=dt},
 onSet(k){if(k!=='f'&&k!=='V')this.s.rec=[]},
 draw(){const s=this.s,I=this.I(),ph=s.el==='L'?Math.PI/2:s.el==='C'?-Math.PI/2:0,a=isFinite(I)?clamp(Math.sqrt(I/2),I?.05:0,1):1,sc=s.t*1.5;let o='';
  o+=Ph('M110 210V120H190M250 120H330M390 120H450V360H110V270M310 120V58H340M400 58H430V120')+rot(110,240,-90,acS(110,240))+circS(220,120,'A')+circS(370,58,'V')+dotS(310,120)+dotS(430,120);
  o+=(s.el==='L'?coilS(360,120,5):s.el==='C'?capS(360,120):resS(360,120))+Tx(360,156,s.el==='L'?'L = '+s.L+' mH':s.el==='C'?'C = '+s.C+' µF':'R = '+s.R+' Ω','mono');
  o+=Tx(220,160,isFinite(I)?eng(I,'A'):'فيوز!','mono'+(isFinite(I)?'':' red'))+Tx(370,26,fx(s.V,0)+' V','mono')+Tx(110,300,s.f+' Hz','mono');
  o+=scope(500,150,250,190,'راسم الإشارة')+(s.f?wave(u=>Math.sin(u*2*TAU-sc),500,245,250,70,'ink thin')+wave(u=>a*Math.sin(u*2*TAU-sc-ph),500,245,250,70,'needle'):Ph('M500 190h250','ink thin')+Ph(`M500 ${245-70*a}h250`,'needle'));
  return o+Tx(625,362,'الأزرق: الفولطية — الأحمر: التيار')},
 reads(){const s=this.s,X=this.X(),I=this.I();return [['الرادة / المقاومة',isFinite(X)?fx(X,1)+' Ω':'∞'],['قراءة الأميتر',isFinite(I)?eng(I,'A'):'∞'],['فرق الطور',s.el==='L'?'التيار يتأخر 90°':s.el==='C'?'التيار يتقدم 90°':'0° (بالطور نفسه)'],['القدرة الحقيقية',s.el==='R'?fx(I*I*s.R,2)+' W':'0 W']].map((r,i)=>i===2?[r[0],`<span style="font:500 14px var(--f-body);direction:rtl;display:block">${r[1]}</span>`]:r)},
 diag(){const s=this.s,o=[];
  if(s.el==='L'){if(s.f===0)o.push(N('err','عند f = 0 (تيار مستمر) رادة الحث صفر: الملف المثالي يصير دائرة قصر ويمر تيار هائل يحرق الفيوز. الملف يعيق التيار المتناوب فقط.'));
   else o.push(N('ok','رادة الحث تتناسب طردياً مع التردد: كلما زدت f نقصت قراءة الأميتر بثبوت الفولطية. السبب أن ق.د.ك المحتثة الذاتية المعاكسة تكبر بزيادة معدل تغيّر التيار.'));
   o.push(N('info','في الملف الصرف يتأخر التيار عن الفولطية بربع دورة، والقدرة الحقيقية المستهلكة صفر: الطاقة تُخزن في المجال المغناطيسي ثم تُعاد.'))}
  else if(s.el==='C'){if(s.f===0)o.push(N('warn','عند f = 0 (تيار مستمر) رادة السعة لا نهائية: المتسعة تُشحن ثم تقطع التيار تماماً. الأميتر يقرأ صفراً.'));
   else o.push(N('ok','رادة السعة تتناسب عكسياً مع التردد: كلما زدت f زادت قراءة الأميتر بثبوت الفولطية، لأن المتسعة تُشحن وتُفرَّغ مرات أكثر في الثانية.'));
   o.push(N('info','في المتسعة الصرف يتقدم التيار على الفولطية بربع دورة، والقدرة الحقيقية صفر.'))}
  else o.push(N('info','المقاومة الصرف لا تعتمد على التردد: قراءة الأميتر ثابتة والتيار والفولطية بالطور نفسه. هي العنصر الوحيد الذي يستهلك قدرة حقيقية.'));
  return o},
 record(){const s=this.s,I=this.I();if(!isFinite(I)||I===0)return 'لا تُسجَّل قراءة عند f = 0: الرادة إما صفر أو لا نهائية. اختر تردداً أكبر من الصفر.';if(s.rec.some(q=>q.x===s.f))return 'هذا التردد مسجّل. غيّر التردد أولاً.';return {x:s.f,y:s.V/I}},
 plot(){const s=this.s,ym=s.el==='L'?TAU*1000*s.L*1e-3:s.el==='C'?this.X(40):2*s.R;return {title:(s.el==='L'?'رادة الحث':s.el==='C'?'رادة السعة':'المقاومة')+' مقابل التردد',xr:[0,1000],yr:[0,ym*1.1],curves:[[f=>this.X(f),'pl']],pts:s.rec,mark:[s.f,this.X()],xl:'f (Hz)',yl:'X (Ω)',cap:'الخط المتقطع: القانون. العلامات الصفراء: قراءاتك من V ÷ I.'}}
});

mk({id:'rlc',ch:'c3',name:'دائرة R‑L‑C والرنين',live:1,
 goal:'غيّر التردد حتى تتساوى رادة الحث ورادة السعة، وراقب المخطط الطوري والتيار.',law:'Z = √(R² + (X_L − X_C)²)',
 parts:[['osc','المذبذب الكهربائي',1,1],['res','المقاومة',1,1],['coil','الملف',1,1],['cap','المتسعة',1,1]],
 vars:[{k:'V',label:'فولطية المصدر المؤثرة',min:10,max:200,step:10,unit:'V',d:0,v:100},{k:'f',label:'التردد f',min:10,max:400,step:1,unit:'Hz',d:0,v:60},{k:'R',label:'المقاومة R',min:5,max:200,step:5,unit:'Ω',d:0,v:40},{k:'L',label:'معامل الحث L',min:10,max:500,step:10,unit:'mH',d:0,v:100},{k:'C',label:'السعة C',min:1,max:200,step:1,unit:'µF',d:0,v:20}],
 calc(f=this.s.f){const s=this.s,w=TAU*f,XL=w*s.L*1e-3,XC=1/(w*s.C*1e-6),Z=Math.hypot(s.R,XL-XC),I=s.V/Z;return {XL,XC,Z,I,phi:Math.atan2(XL-XC,s.R),fr:1/(TAU*Math.sqrt(s.L*1e-3*s.C*1e-6)),VR:I*s.R,VL:I*XL,VC:I*XC}},
 tick(dt){this.s.t+=dt},
 acts(){return [{t:'اضبط التردد على الرنين',pri:1,fn:()=>{this.s.f=clamp(Math.round(this.calc().fr),10,400)}}]},
 draw(){const s=this.s,c=this.calc(),sc=s.t*1.5,k=78/Math.max(c.VR,c.VL,c.VC,s.V),ox=230,oy=320;let o='';
  o+=Ph('M120 100V56H230M290 56H370M430 56H510M570 56H680V150H120V160')+rot(120,130,-90,acS(120,130))+resS(260,56)+coilS(400,56,5)+capS(540,56);
  o+=Tx(260,92,'V_R = '+fx(c.VR,1)+' V','mono')+Tx(400,92,'V_L = '+fx(c.VL,1)+' V','mono')+Tx(540,92,'V_C = '+fx(c.VC,1)+' V','mono')+Tx(400,140,'I = '+fx(c.I,2)+' A','mono');
  o+=Ph(`M${ox-100} ${oy}H${ox+110}M${ox} ${oy-100}V${oy+100}`,'ghost')+Tx(ox,oy-108,'المخطط الطوري');
  o+=arrowS(ox,oy,ox+k*c.VR,oy,'ink')+arrowS(ox,oy,ox,oy-k*c.VL,'ray')+arrowS(ox+8,oy,ox+8,oy+k*c.VC,'ray')+arrowS(ox,oy,ox+k*c.VR,oy-k*(c.VL-c.VC),'redpen');
  o+=Tx(ox+k*c.VR+6,oy+16,'V_R','mono','start')+Tx(ox-8,oy-k*c.VL+4,'V_L','mono','end')+Tx(ox-2,oy+k*c.VC+4,'V_C','mono','end')+Tx(ox+k*c.VR+8,oy-k*(c.VL-c.VC)-4,'V_T','mono red','start');
  o+=scope(450,230,290,180,'')+wave(u=>Math.sin(u*2*TAU-sc),450,320,290,70,'ink thin')+wave(u=>clamp(c.I*s.R/s.V,.05,1)*Math.sin(u*2*TAU-sc-c.phi),450,320,290,70,'needle');
  return o+Tx(595,432,'الأزرق: فولطية المصدر — الأحمر: التيار')},
 reads(){const s=this.s,c=this.calc();return [['الممانعة Z',fx(c.Z,1)+' Ω'],['التيار I',fx(c.I,2)+' A'],['زاوية فرق الطور φ',fx(c.phi*180/Math.PI,1)+'°'],['عامل القدرة cos φ',fx(Math.cos(c.phi),3)],['القدرة الحقيقية',fx(c.I*c.I*s.R,1)+' W'],['تردد الرنين',fx(c.fr,1)+' Hz'],['X_L',fx(c.XL,1)+' Ω'],['X_C',fx(c.XC,1)+' Ω'],['عامل النوعية',fx(Math.sqrt(s.L*1e-3/(s.C*1e-6))/s.R,2)]]},
 diag(){const s=this.s,c=this.calc(),o=[];
  if(Math.abs(c.XL-c.XC)<.02*c.XL)o.push(N('ok','رنين: X_L = X_C فالممانعة تساوي المقاومة فقط، والتيار في أعظم مقدار له وبالطور نفسه مع الفولطية، وعامل القدرة 1.'));
  else if(c.XL>c.XC)o.push(N('info','التردد أعلى من تردد الرنين: X_L أكبر من X_C والدائرة ذات خواص حثية، فمتجه الفولطية يتقدم على التيار.'));
  else o.push(N('info','التردد أقل من تردد الرنين: X_C أكبر من X_L والدائرة ذات خواص سعوية، فمتجه الفولطية يتأخر عن التيار.'));
  if(Math.max(c.VL,c.VC)>s.V*1.05)o.push(N('warn',`فرق الجهد على ${c.VL>c.VC?'الملف':'المتسعة'} (${fx(Math.max(c.VL,c.VC),0)} V) أكبر من فولطية المصدر نفسها. هذا صحيح فيزيائياً لأن V_L و V_C متعاكستان في الطور، لكنه قد يخرق عازل المتسعة في دائرة حقيقية.`));
  o.push(N('info','الفولطية الكلية ليست مجموعاً جبرياً: V_T² = V_R² + (V_L − V_C)². المقاومة وحدها تستهلك القدرة.'));return o},
 plot(){const s=this.s,c=this.calc();return {title:'التيار مقابل التردد',xr:[10,400],curves:[[f=>this.calc(f).I,'ps']],mark:[s.f,c.I],xl:'f (Hz)',yl:'I (A)',cap:'قمة المنحني عند تردد الرنين. تصغير R يجعل القمة أعلى وأحدّ (عامل نوعية أكبر).'}}
});

mk({id:'mod',ch:'c4',name:'التضمين السعوي والترددي',live:1,
 goal:'حمّل الإشارة السمعية على الموجة الحاملة بطريقتين وقارن شكل الموجة المضمَّنة.',law:'AM: تتغير السعة   ،   FM: يتغير التردد',
 parts:[['car','مذبذب الموجة الحاملة',1,1],['aud','مصدر الإشارة السمعية',1,1],['md','المضمِّن',1,1]],
 vars:[{k:'ty',label:'نوع التضمين',type:'select',v:'am',opts:[['am','سعوي AM'],['fm','ترددي FM']]},{k:'fc',label:'تردد الموجة الحاملة',min:6,max:20,step:1,unit:'kHz',d:0,v:12},{k:'fm',label:'تردد الإشارة السمعية',min:.5,max:2,step:.1,unit:'kHz',d:1,v:1},
  {k:'m',label:'عمق التضمين السعوي m',min:0,max:1.5,step:.05,unit:'',d:2,v:.6},{k:'df',label:'الانحراف الترددي Δf',min:0,max:8,step:.5,unit:'kHz',d:1,v:5}],
 tick(dt){this.s.t+=dt},
 draw(){const s=this.s,T=2/s.fm,sh=s.t*.15,am=s.ty==='am',be=s.df/s.fm,nm=1+Math.max(s.m,0);let o='';
  const inf=u=>Math.cos(TAU*s.fm*(u*T+sh)),mo=u=>{const t=u*T+sh;return am?(1+s.m*Math.cos(TAU*s.fm*t))/nm*Math.cos(TAU*s.fc*t):Math.cos(TAU*s.fc*t+be*Math.sin(TAU*s.fm*t))};
  o+=scope(110,36,620,80,'')+wave(inf,110,76,620,32,'ink')+Tx(100,80,'الإشارة','lbl sm','end');
  o+=scope(110,150,620,80,'')+wave(u=>Math.cos(TAU*s.fc*(u*T+sh)),110,190,620,32,'ink thin',900)+Tx(100,194,'الحاملة','lbl sm','end');
  o+=scope(110,270,620,150,'')+wave(mo,110,345,620,64,'needle',900)+Tx(100,349,'المضمَّنة','lbl sm','end');
  if(am)o+=wave(u=>(1+s.m*inf(u))/nm,110,345,620,64,'ghost')+wave(u=>-(1+s.m*inf(u))/nm,110,345,620,64,'ghost');
  return o},
 reads(){const s=this.s;return s.ty==='am'?[['عمق التضمين',fx(s.m*100,0)+' %'],['الحزمتان الجانبيتان',fx(s.fc-s.fm,1)+' و '+fx(s.fc+s.fm,1)+' kHz'],['عرض الحزمة 2f_m',fx(2*s.fm,1)+' kHz'],['قدرة الحزم الجانبية',fx(s.m*s.m/(2+s.m*s.m)*100,1)+' %']]
  :[['معامل التضمين β = Δf/f_m',fx(s.df/s.fm,2)],['مدى تغيّر التردد',fx(s.fc-s.df,1)+' – '+fx(s.fc+s.df,1)+' kHz'],['عرض الحزمة التقريبي',fx(2*(s.df+s.fm),1)+' kHz'],['سعة الموجة','ثابتة']]},
 diag(){const s=this.s,o=[];
  if(s.ty==='am'){if(s.m>1)o.push(N('err','تضمين زائد (m أكبر من 1): غلاف الموجة ينقلب عند القيعان، فتتشوه الإشارة السمعية عند كشفها في المستقبِل. اجعل m لا يتجاوز 1.'));
   else if(s.m===0)o.push(N('info','m = 0: الموجة الحاملة تُرسل بلا معلومات.'));
   else o.push(N('ok','التضمين السعوي: سعة الموجة الحاملة تتغير تبعاً للإشارة السمعية وترددها ثابت. الغلاف المتقطع هو شكل الإشارة نفسها.'));
   o.push(N('info','الضوضاء والتشويش يغيّران السعة، لذلك يتأثر بهما AM. معظم قدرة البث تذهب للحاملة وليس للحزم الجانبية التي تحمل المعلومات.'))}
  else{o.push(N('ok','التضمين الترددي: تردد الموجة الحاملة يزداد وينقص تبعاً للإشارة السمعية وسعتها ثابتة، فتتقارب القمم وتتباعد.'));
   o.push(N('info','ثبوت السعة يجعل FM أقل تأثراً بالضوضاء، لكنه يحتاج عرض حزمة أكبر من AM.'))}
  o.push(N('info','الترددات هنا مصغّرة لتُرى الموجات: في البث الحقيقي تكون الحاملة بمئات الكيلوهرتز (AM) أو نحو 100 MHz (FM).'));return o},
 plot(){const s=this.s;return s.ty==='am'?{title:'قدرة الحزم الجانبية مقابل m',xr:[0,1.5],curves:[[m=>m*m/(2+m*m)*100,'ps']],mark:[s.m,s.m*s.m/(2+s.m*s.m)*100],xl:'m',yl:'% من القدرة الكلية',cap:'حتى عند m = 1 تحمل الحزم الجانبية ثلث القدرة فقط.'}
  :{title:'عرض الحزمة مقابل الانحراف',xr:[0,8],curves:[[d=>2*(d+s.fm),'ps']],mark:[s.df,2*(s.df+s.fm)],xl:'Δf (kHz)',yl:'عرض الحزمة (kHz)',cap:'قاعدة كارسون: عرض الحزمة ≈ 2(Δf + f_m).'}}
});

mk({id:'ripple',ch:'c5',name:'تداخل موجات الماء',touch:'none',live:1,
 goal:'مصدران نقطيان يهتزان في حوض الموجات. حرّك المجسّ وحدّد أين التداخل بنّاء وأين إتلافي.',law:'Δr = m λ  (بنّاء)   ،   Δr = (m + ½) λ  (إتلافي)',
 hint:'اسحب المجسّ (الدائرة الحمراء) داخل الحوض.',
 parts:[['tank','حوض الموجات',1,1],['src','المصدران النقطيان',1,1],['pr','المجسّ',1,0]],
 vars:[{k:'lam',label:'الطول الموجي λ',min:1,max:5,step:.5,unit:'cm',d:1,v:2},{k:'d',label:'البعد بين المصدرين',min:2,max:12,step:.5,unit:'cm',d:1,v:6},{k:'f',label:'التردد',min:1,max:6,step:.5,unit:'Hz',d:1,v:2},{k:'coh',label:'المصدران متشاكهان',type:'check',v:true}],
 setup(){Object.assign(this.s,{px:520,py:150,ph:0})},
 tick(dt){const s=this.s;s.t+=dt;s.ph=s.coh?0:s.ph+(Math.random()-.5)*dt*40},
 pointer(t,p){const s=this.s;if(!s.has.pr)return;if(t==='down'){if(Math.hypot(p.x-s.px,p.y-s.py)<30)s.drag=1}else if(t==='move'){s.px=clamp(p.x,70,730);s.py=clamp(p.y,40,380)}else s.drag=null},
 dr(x,y){const s=this.s,a=s.d*10;return (Math.hypot(x-(400-a),y-400)-Math.hypot(x-(400+a),y-400))/20},
 amp(x,y){const s=this.s;return 2*Math.abs(Math.cos(Math.PI*this.dr(x,y)/s.lam+s.ph/2))},
 draw(){const s=this.s,a=s.d*10,L=s.lam*20,p0=(s.t*s.f)%1;let o=`<defs><clipPath id="tk"><rect x="60" y="30" width="680" height="380"/></clipPath></defs><rect class="ink fillc" x="60" y="30" width="680" height="380"/><g clip-path="url(#tk)">`;
  for(const [sx,off] of[[400-a,0],[400+a,s.ph/TAU]])for(let n=0;n<Math.ceil(520/L)+1;n++){const r=(((p0+off)%1+1)%1+n)*L;o+=`<circle cx="${sx}" cy="400" r="${fx(r,1)}" fill="none" stroke="var(--ok)" stroke-width="1.4" opacity="${fx(clamp(1-r/560,.12,.8),2)}"/>`}
  o+='</g>';
  for(let x=75;x<=725;x+=10)o+=dotS(x,60,1+2.2*this.amp(x,60));
  o+=dotS(400-a,400,5)+dotS(400+a,400,5)+Tx(400-a,426,'S₁','mono')+Tx(400+a,426,'S₂','mono')+Tx(400,24,'النقاط العليا: سعة الاهتزاز على خط بعيد عن المصدرين');
  if(s.has.pr)o+=Ph(`M${400-a} 400L${s.px} ${s.py}L${400+a} 400`,'ghost')+`<circle cx="${s.px}" cy="${s.py}" r="9" fill="var(--red)" fill-opacity=".8" style="cursor:grab"/>`;
  return o},
 reads(){const s=this.s,a=s.d*10,r1=Math.hypot(s.px-(400-a),s.py-400)/20,r2=Math.hypot(s.px-(400+a),s.py-400)/20;
  return [['بعد المجسّ عن S₁',fx(r1,2)+' cm'],['بعد المجسّ عن S₂',fx(r2,2)+' cm'],['فرق المسار Δr',fx(Math.abs(r1-r2),2)+' cm'],['Δr ÷ λ',fx(Math.abs(r1-r2)/s.lam,2)],['السعة عند المجسّ',fx(this.amp(s.px,s.py),2)+' A'],['سرعة الموجة f·λ',fx(s.f*s.lam,1)+' cm/s']]},
 diag(){const s=this.s,o=[];
  if(!s.coh){o.push(N('err','المصدران غير متشاكهين: فرق الطور بينهما يتغير عشوائياً، فتتبدل مواقع التقوية والإتلاف بسرعة ولا يثبت نمط تداخل يمكن رصده.'));return o}
  const q=Math.abs(this.dr(s.px,s.py))/s.lam,fr=q-Math.floor(q);
  if(s.has.pr)o.push(fr<.12||fr>.88?N('ok',`عند المجسّ فرق المسار ≈ ${Math.round(q)} λ: تلتقي قمة بقمة، تداخل بنّاء وسعة مضاعفة.`):Math.abs(fr-.5)<.12?N('ok',`عند المجسّ فرق المسار ≈ ${Math.floor(q)}.5 λ: تلتقي قمة بقعر، تداخل إتلافي وسطح الماء شبه ساكن.`):N('info','المجسّ بين خط تقوية وخط إتلاف: سعة متوسطة. حرّكه حتى يصير Δr مضاعفاً صحيحاً أو نصفياً لـ λ.'));
  o.push(N('info','تقريب المصدرين أو زيادة الطول الموجي يباعد بين خطوط التقوية. شرط ثبات النمط: مصدران متشاكهان بالتردد نفسه.'));return o},
 plot(){const s=this.s;return {title:'السعة على الخط العلوي',xr:[-16,16],yr:[0,2.2],curves:[[x=>this.amp(400+x*20,60),'ps']],xl:'الموقع على الخط (cm)',yl:'السعة (بوحدة A)',cap:'قمم تقوية بينها نقاط إتلاف، والمركز دائماً تقوية.'}}
});

mk({id:'young',ch:'c5',name:'شقّا يونك',
 goal:'احصل على أهداب التداخل، قِس فاصلة الهدب، واحسب منها الطول الموجي للضوء.',law:'Δy = λ L / d',
 parts:[['src','المصدر الضوئي',1,1],['sl','الحاجز ذو الشقين',1,1],['scr','الشاشة',1,1]],
 vars:[{k:'lam',label:'الطول الموجي λ',min:400,max:700,step:5,unit:'nm',d:0,v:590},{k:'d',label:'البعد بين الشقين d',min:.1,max:1,step:.05,unit:'mm',d:2,v:.25},{k:'L',label:'بعد الشاشة L',min:.5,max:3,step:.1,unit:'m',d:1,v:1.5},
  {k:'n',label:'الوسط',type:'select',v:1,opts:[[1,'هواء n = 1'],[1.33,'ماء n = 1.33']]},{k:'white',label:'ضوء أبيض بدل الأحادي',type:'check',v:false}],
 onSet(k){if(k==='lam'||k==='n'||k==='white')this.s.rec=[]},
 dy(){const s=this.s;return s.lam*1e-3/s.n*s.L/s.d},
 I(y,lam){const s=this.s,b=Math.PI*s.d*y/(lam*1e-6/s.n*s.L*1e3),al=b*.04/s.d;return Math.cos(b)**2*(al?Math.sin(al)/al:1)**2},
 draw(){const s=this.s,c=nmRGB(s.lam),g=8+s.d*14,sx=250+s.L*150;let o='';
  o+=`<circle class="ink" cx="90" cy="120" r="14" style="fill:${s.white?'var(--card)':rgb(c)}"/>`+Ph(`M250 30V${120-g-4}M250 ${120-g+4}V${120+g-4}M250 ${120+g+4}V210`,'ink thick')+Ph(`M${sx} 30V210`,'ink thick');
  o+=Ph(`M104 120L250 ${120-g}M104 120L250 ${120+g}`,'ray')+Ph(`M250 ${120-g}L${sx} 80M250 ${120+g}L${sx} 80M250 ${120-g}L${sx} 120M250 ${120+g}L${sx} 120`,'ray');
  o+=Tx(90,160,'المصدر')+Tx(250,226,'d = '+fx(s.d,2)+' mm','mono')+Tx((250+sx)/2,24,'L = '+fx(s.L,1)+' m','mono')+Tx(sx,226,'الشاشة');
  o+=`<rect x="80" y="262" width="640" height="96" fill="#0d1226"/>`;
  for(let i=0;i<320;i++){const y=(i-159.5)/8,col=s.white?rgb([this.I(y,620),this.I(y,540),this.I(y,460)]):rgb(c,this.I(y,s.lam));o+=`<rect x="${80+i*2}" y="262" width="2.1" height="96" fill="${col}"/>`}
  for(let m=-20;m<=20;m+=5)o+=Ph(`M${400+m*16} 358v8`,'ink thin')+Tx(400+m*16,382,m,'mono');
  return o+Tx(400,404,'الموقع على الشاشة (mm)','lbl sm pencil')+Tx(400,252,'نمط التداخل على الشاشة')},
 reads(){const s=this.s,dy=this.dy();return [['فاصلة الهدب Δy',fx(dy,2)+' mm'],['الطول الموجي في الوسط',fx(s.lam/s.n,0)+' nm'],['زاوية الهدب المضيء الأول',fx(Math.asin(s.lam*1e-6/s.n/s.d)*180/Math.PI,3)+'°'],['أهداب مضيئة في 40 mm',String(2*Math.floor(20/dy)+1)]]},
 diag(){const s=this.s,dy=this.dy(),o=[];
  if(dy<.3)o.push(N('warn',`فاصلة الهدب ${fx(dy,2)} mm صغيرة جداً: الأهداب متراصّة ولا تُميَّز بالعين. قرّب الشقين من بعضهما أو أبعد الشاشة.`));
  else o.push(N('ok','أهداب مضيئة ومظلمة متعاقبة بفواصل متساوية: دليل على الطبيعة الموجية للضوء. الشقان يعملان كمصدرين متشاكهين لأنهما يُضاءان من مصدر واحد.'));
  if(s.white)o.push(N('info','الضوء الأبيض: الهدب المركزي أبيض لأن فرق المسار صفر لكل الألوان، وعلى جانبيه أهداب ملونة يكون البنفسجي فيها أقرب للمركز والأحمر أبعد.'));
  if(s.n>1)o.push(N('info','تحت الماء يقصر الطول الموجي إلى λ/n فتتقارب الأهداب: فاصلة الهدب تنقص بنسبة معامل الانكسار.'));
  o.push(N('info','الهدب المركزي مضيء دائماً. فاصلة الهدب تكبر بزيادة L أو λ وتصغر بزيادة d.'));return o},
 record(){const s=this.s,dy=this.dy();if(s.white)return 'لا تُقاس فاصلة هدب واحدة للضوء الأبيض لأن لكل لون فاصلته. استعمل ضوءاً أحادي اللون.';if(dy<.3)return 'الأهداب متراصّة ولا يمكن قياس فاصلتها. كبّر Δy أولاً.';
  const x=s.L/s.d;if(s.rec.some(q=>Math.abs(q.x-x)<1e-6))return 'هذه القراءة مسجّلة. غيّر L أو d.';return {x,y:dy}},
 plot(){const s=this.s;return {title:'Δy مقابل L / d',pts:s.rec,line:{k:s.lam*1e-3/s.n,b:0},x0:6,y0:3,xl:'L / d  (m/mm)',yl:'Δy (mm)',cap:s.rec.length>1?`من ميل قراءاتك: λ = ${fx(fit0(s.rec)*1e3,0)} nm في الوسط.`:'سجّل قراءات بقيم مختلفة لـ L و d: ميل الخط يساوي الطول الموجي.'}}
});

mk({id:'diff',ch:'c5',name:'الحيود: الشق الواحد والمحزّز',
 goal:'مرّر الضوء من شق واحد ضيق ثم من محزّز حيود، وقارن النمطين.',law:'شق: ℓ sin θ = m λ (مظلم)   ،   محزّز: d sin θ = n λ (مضيء)',
 parts:[['src','المصدر الضوئي',1,1],['ap','الحاجز',1,1],['scr','الشاشة',1,1]],
 vars:[{k:'ty',label:'نوع الحاجز',type:'select',v:'s',opts:[['s','شق واحد'],['g','محزّز حيود']]},{k:'lam',label:'الطول الموجي λ',min:400,max:700,step:5,unit:'nm',d:0,v:550},
  {k:'a',label:'عرض الشق ℓ',min:10,max:200,step:5,unit:'µm',d:0,v:60},{k:'n',label:'خطوط المحزّز',min:100,max:1200,step:50,unit:'خط/mm',d:0,v:600},{k:'L',label:'بعد الشاشة L',min:.5,max:3,step:.1,unit:'m',d:1,v:1}],
 Is(y){const s=this.s,sn=y/Math.hypot(y,s.L*1e3),b=Math.PI*s.a*1e-6*sn/(s.lam*1e-9);return b?(Math.sin(b)/b)**2:1},
 ord(){const s=this.s,d=1e6/s.n;return {d,max:Math.floor(d/s.lam)}},
 draw(){const s=this.s,c=nmRGB(s.lam),g=s.ty==='g';let o='';
  o+=`<circle class="ink" cx="100" cy="110" r="14" style="fill:${rgb(c)}"/>`+Ph('M114 110H300','ray')+Ph(g?'M300 40V180':'M300 40V104M300 116V180','ink thick')+Ph('M640 30V190','ink thick');
  if(g){for(let i=0;i<14;i++)o+=Ph(`M294 ${46+i*10}h12`,'ink thin');const m=this.ord().max;for(let k=-m;k<=m;k++){const sn=k*s.lam/this.ord().d,y=110-340*sn/Math.sqrt(1-sn*sn);if(Math.abs(y-110)<82)o+=Ph(`M300 110L640 ${fx(y,1)}`,'ray')}}
  else o+=Ph('M300 110L640 60M300 110L640 160M300 110L640 110','ray');
  o+=Tx(100,150,'المصدر')+Tx(300,200,g?'محزّز: '+s.n+' خط/mm':'شق عرضه '+s.a+' µm','mono')+Tx(640,206,'الشاشة');
  o+=`<rect x="80" y="262" width="640" height="96" fill="#0d1226"/>`;
  if(g){const {d,max}=this.ord();for(let k=-max;k<=max;k++){const x=400+320*k*s.lam/d;o+=`<rect x="${fx(x-2,1)}" y="262" width="4" height="96" fill="${rgb(c)}"/>`+Tx(x,250,'n = '+k,'mono')}
   for(let v=-1;v<=1;v+=.5)o+=Ph(`M${400+v*320} 358v8`,'ink thin')+Tx(400+v*320,382,v,'mono');o+=Tx(400,404,'sin θ','lbl sm pencil')}
  else{for(let i=0;i<320;i++){const y=(i-159.5)*.375;o+=`<rect x="${80+i*2}" y="262" width="2.1" height="96" fill="${rgb(c,Math.pow(this.Is(y),.6))}"/>`}
   for(let m=-60;m<=60;m+=20)o+=Ph(`M${400+m*16/3} 358v8`,'ink thin')+Tx(400+m*16/3,382,m,'mono');o+=Tx(400,404,'الموقع على الشاشة (mm)','lbl sm pencil')+Tx(400,252,'نمط الحيود (السطوع مرفوع ليظهر الأهداب الجانبية)')}
  return o},
 reads(){const s=this.s;if(s.ty==='s'){const w=2*s.lam*1e-9*s.L/(s.a*1e-6)*1e3;return [['عرض الهدب المركزي المضيء',fx(w,1)+' mm'],['زاوية الهدب المظلم الأول',fx(Math.asin(s.lam*1e-3/s.a)*180/Math.PI,2)+'°'],['النسبة ℓ / λ',fx(s.a*1e3/s.lam,0)]]}
  const {d,max}=this.ord(),th=k=>k<=max?fx(Math.asin(k*s.lam/d)*180/Math.PI,1)+'°':'غير موجودة';return [['ثابت المحزّز d',fx(d,0)+' nm'],['زاوية المرتبة الأولى',th(1)],['زاوية المرتبة الثانية',th(2)],['أعلى مرتبة ممكنة',String(max)]]},
 diag(){const s=this.s,o=[];
  if(s.ty==='s'){const w=2*s.lam*1e-9*s.L/(s.a*1e-6)*1e3;
   o.push(N('ok','هدب مركزي مضيء عريض وشديد، وعلى جانبيه أهداب أضيق وأخفت: كل نقطة من فتحة الشق تعمل كمصدر ثانوي، وتتداخل موجاتها على الشاشة.'));
   o.push(N('info','تضييق الشق يوسّع الهدب المركزي، وتوسيعه يضيّقه حتى يقترب من الظل الهندسي. زيادة الطول الموجي تزيد زاوية الحيود.'));
   if(w>120)o.push(N('warn',`الهدب المركزي عرضه ${fx(w,0)} mm، أعرض من الجزء الظاهر من الشاشة: لن ترى الأهداب المظلمة. وسّع الشق أو قرّب الشاشة.`))}
  else{const {max}=this.ord();
   o.push(N('ok','المحزّز يعطي خطوطاً مضيئة حادّة ومتباعدة عند الزوايا التي يحقق فيها فرق المسار بين الشقوق المتجاورة مضاعفاً صحيحاً لـ λ.'));
   o.push(N('info',`أعلى مرتبة ممكنة هنا ${max}: المرتبة ${max+1} تتطلب sin θ أكبر من 1 فلا توجد. زيادة عدد الخطوط تباعد بين المراتب وتقلل عددها.`));
   o.push(N('info','لأن الزاوية تعتمد على λ، يحلّل المحزّز الضوء الأبيض إلى طيف، ويُستعمل لقياس الأطوال الموجية بدقة.'))}
  return o},
 plot(){const s=this.s;return s.ty==='s'?{title:'شدة الحيود على الشاشة',xr:[-60,60],yr:[0,1.05],curves:[[y=>this.Is(y),'ps']],xl:'الموقع (mm)',yl:'الشدة النسبية',cap:'الأهداب الجانبية أخفت كثيراً من الهدب المركزي.'}
  :{title:'زاوية المرتبة الأولى مقابل λ',xr:[400,700],curves:[[l=>Math.asin(Math.min(1,l/this.ord().d))*180/Math.PI,'ps']],mark:[s.lam,Math.asin(Math.min(1,s.lam/this.ord().d))*180/Math.PI],xl:'λ (nm)',yl:'θ₁ (°)',cap:'الأحمر ينحرف أكثر من البنفسجي، عكس ما يحصل في الموشور.'}}
});

mk({id:'polar',ch:'c5',name:'الاستقطاب وقانون مالوس',
 goal:'ضع شريحتين مستقطِبتين في طريق الضوء، ودوّر المحلِّل وراقب قراءة الخلية الضوئية.',law:'I = I₀ cos² θ',
 parts:[['src','مصدر ضوء غير مستقطب',1,1],['p','المستقطِب',1,0],['a','المحلِّل',1,0],['cell','الخلية الضوئية',1,1]],
 vars:[{k:'tp',label:'زاوية محور المستقطِب',min:0,max:180,step:5,unit:'°',d:0,v:0},{k:'ta',label:'زاوية محور المحلِّل',min:0,max:180,step:5,unit:'°',d:0,v:30}],
 Iv(){const s=this.s,h=s.has;let I=100;if(h.p)I/=2;if(h.a)I=h.p?I*Math.cos((s.ta-s.tp)*Math.PI/180)**2:I/2;return I},
 draw(){const s=this.s,h=s.has,I1=h.p?50:100,I2=this.Iv(),y=220;let o='';
  const beam=(x1,x2,I)=>`<rect x="${x1}" y="${y-12}" width="${x2-x1}" height="24" fill="var(--hi)" opacity="${fx(.1+.85*I/100,2)}"/>`;
  const disc=(x,t,nm)=>`<ellipse class="ink fillc" fill-opacity=".8" cx="${x}" cy="${y}" rx="18" ry="64"/>`+Ph(`M${fx(x-16*Math.sin(t*Math.PI/180),1)} ${fx(y+60*Math.cos(t*Math.PI/180),1)}L${fx(x+16*Math.sin(t*Math.PI/180),1)} ${fx(y-60*Math.cos(t*Math.PI/180),1)}`,'redpen')+Tx(x,y+90,nm)+Tx(x,y+108,t+'°','mono');
  const vec=(x,t,A)=>{const dx=24*A*Math.sin(t*Math.PI/180),dy=24*A*Math.cos(t*Math.PI/180);return arrowS(x-dx,y+dy,x+dx,y-dy,'ink')+arrowS(x+dx,y-dy,x-dx,y+dy,'ink')};
  o+=beam(120,290,100)+beam(290,470,I1)+beam(470,630,I2)+`<circle class="ink fillh" cx="104" cy="${y}" r="18"/>`+Tx(104,y+46,'المصدر');
  for(let k=0;k<4;k++)o+=vec(205,k*45,.8);
  if(h.p)o+=disc(290,s.tp,'المستقطِب')+vec(380,s.tp,.8);else for(let k=0;k<4;k++)o+=vec(380,k*45,.8);
  if(h.a){o+=disc(470,s.ta,'المحلِّل');const A=Math.sqrt(I2/50)*.8;if(A>.05)o+=vec(555,s.ta,A)}else if(h.p)o+=vec(555,s.tp,.8);else for(let k=0;k<4;k++)o+=vec(555,k*45,.8);
  return o+gauge(690,y,'الخلية الضوئية',I2,100,fx(I2,1)+' %')+Tx(400,60,'الأسهم: اتجاهات اهتزاز المجال الكهربائي. الخط الأحمر: محور النفاذ')},
 reads(){const s=this.s;return [['الشدة النافذة',fx(this.Iv(),1)+' % من الأصل'],['الزاوية بين المحورين',s.has.p&&s.has.a?Math.abs(s.ta-s.tp)+'°':'—'],['cos² θ',s.has.p&&s.has.a?fx(Math.cos((s.ta-s.tp)*Math.PI/180)**2,3):'—']]},
 diag(){const s=this.s,h=s.has,o=[];
  if(!h.p&&!h.a)o.push(N('info','ضوء غير مستقطب: مجاله الكهربائي يهتز في كل الاتجاهات العمودية على خط الانتشار. أضف المستقطِب.'));
  else if(h.p!==h.a)o.push(N('warn','شريحة واحدة فقط: الشدة تهبط إلى النصف وتبقى ثابتة مهما دوّرت الشريحة، لأن الضوء غير المستقطب متماثل حول خط انتشاره. لكشف الاستقطاب تحتاج شريحة ثانية (محلِّل).'));
  else{const d=Math.abs(s.ta-s.tp)%180;
   o.push(d===90?N('ok','المحوران متعامدان: المحلِّل يحجب الضوء المستقطب كلياً وقراءة الخلية صفر.'):d===0?N('ok','المحوران متوازيان: كل الضوء المستقطب ينفذ من المحلِّل (نصف شدة المصدر).'):N('info',`المحلِّل يُنفذ مركّبة المجال الموازية لمحوره فقط (E cos θ)، فالشدة = ${fx(Math.cos(d*Math.PI/180)**2*100,0)}% من شدة الضوء المستقطب.`));
   o.push(N('info','تغيّر الشدة بتدوير المحلِّل يثبت أن الضوء موجة مستعرضة: الموجات الطولية لا تُستقطب.'))}
  return o},
 record(){const s=this.s;if(!(s.has.p&&s.has.a))return 'قانون مالوس يحتاج الشريحتين معاً. أضف المستقطِب والمحلِّل.';const x=Math.cos((s.ta-s.tp)*Math.PI/180)**2;if(s.rec.some(q=>Math.abs(q.x-x)<1e-6))return 'هذه الزاوية مسجّلة. دوّر المحلِّل.';return {x,y:this.Iv()}},
 plot(){const s=this.s;return {title:'الشدة مقابل cos² θ',pts:s.rec,line:{k:50,b:0},x0:.87,y0:45,xl:'cos² θ',yl:'الشدة (%)',cap:s.rec.length>1?`ميل قراءاتك ${fx(fit0(s.rec),1)}: خط مستقيم يمر بالأصل كما يقول قانون مالوس.`:'سجّل قراءات بزوايا مختلفة للمحلِّل: العلاقة مع cos² θ خط مستقيم.'}}
});

mk({id:'brewster',ch:'c5',name:'الاستقطاب بالانعكاس وزاوية بروستر',
 goal:'غيّر زاوية سقوط الضوء على سطح شفاف حتى يصير الضوء المنعكس مستقطباً كلياً.',law:'tan θ_p = n',
 parts:[['src','الحزمة الضوئية',1,1],['sf','السطح الشفاف',1,1]],
 vars:[{k:'n',label:'مادة السطح',type:'select',v:1.5,opts:[[1.33,'ماء n = 1.33'],[1.5,'زجاج n = 1.50'],[2.42,'ماس n = 2.42']]},{k:'th',label:'زاوية السقوط',min:0,max:89,step:.5,unit:'°',d:1,v:40}],
 fr(th=this.s.th){const n=this.s.n,i=th*Math.PI/180,t=Math.asin(Math.sin(i)/n),ci=Math.cos(i),ct=Math.cos(t);return {t,Rs:((ci-n*ct)/(ci+n*ct))**2,Rp:((n*ci-ct)/(n*ci+ct))**2}},
 acts(){return [{t:'اضبط على زاوية بروستر',pri:1,fn:()=>{this.s.th=Math.round(Math.atan(this.s.n)*360/Math.PI)/2}}]},
 /* علامات الاهتزاز على كل شعاع: نقطة = اهتزاز عمودي على مستوى السقوط، سهم برأسين = اهتزاز ضمن مستوى السقوط.
    حجم كل علامة نسبي داخل الشعاع نفسه (حالة الاستقطاب)، وشدة الشعاع تبيّنها شفافيته. */
 pol(f=this.fr()){const sr=f.Rs>1e-9?Math.sqrt(f.Rp/f.Rs):1,Ts=1-f.Rs,Tp=1-f.Rp;return {rs:1,rp:Math.min(1,sr),ts:Math.sqrt(Ts/Tp),tp:1,dr:(f.Rs-f.Rp)/(f.Rs+f.Rp||1),dt:(Tp-Ts)/(Tp+Ts)}},
 mark(x,y,ux,uy,sa,pa){let o='';const L=10+14*pa,h=5.5;
  if(pa>.06){const x1=x-L*ux,y1=y-L*uy,x2=x+L*ux,y2=y+L*uy;let d=`M${fx(x1,1)} ${fx(y1,1)}L${fx(x2,1)} ${fx(y2,1)}`;
   for(const [px,py,sg] of [[x1,y1,1],[x2,y2,-1]])d+=`M${fx(px+sg*h*(ux-uy*.7),1)} ${fx(py+sg*h*(uy+ux*.7),1)}L${fx(px,1)} ${fx(py,1)}L${fx(px+sg*h*(ux+uy*.7),1)} ${fx(py+sg*h*(uy-ux*.7),1)}`;
   o+=`<path d="${d}" style="stroke:var(--red);stroke-width:2.4;fill:none;stroke-linecap:round;stroke-linejoin:round"/>`}
  if(sa>.06){const rr=1.5+4.5*sa;o+=`<circle cx="${fx(x,1)}" cy="${fx(y,1)}" r="${fx(rr+3.2,1)}" style="fill:var(--paper,#0b1220);stroke:var(--ok);stroke-width:1.4"/><circle cx="${fx(x,1)}" cy="${fx(y,1)}" r="${fx(rr,1)}" style="fill:var(--ok)"/>`}
  return o},
 draw(){const s=this.s,f=this.fr(),q=this.pol(f),i=s.th*Math.PI/180,R=(f.Rs+f.Rp)/2,ox=400,oy=250,r=190,si=Math.sin(i),ci=Math.cos(i),st=Math.sin(f.t),ct=Math.cos(f.t),tb=Math.atan(s.n)*180/Math.PI;let o='';
  o+=`<rect x="100" y="${oy}" width="600" height="170" fill="var(--hi)" fill-opacity=".3"/>`+Ph(`M100 ${oy}H700`)+Ph(`M${ox} 50V430`,'ghost');
  o+=arrowS(ox-r*si,oy-r*ci,ox,oy,'ray')+`<g opacity="${fx(clamp(.2+R*3,.2,1),2)}">`+arrowS(ox,oy,ox+r*si,oy-r*ci,'ray')+'</g>'+arrowS(ox,oy,ox+160*st,oy+160*ct,'ray');
  for(const d of [62,106,150])o+=this.mark(ox-d*si,oy-d*ci,ci,-si,1,1);                      /* الساقط: غير مستقطب */
  for(const d of [84,128,172])o+=this.mark(ox+d*si,oy-d*ci,ci,si,q.rs,q.rp);                 /* المنعكس */
  for(const d of [58,108])o+=this.mark(ox+d*st,oy+d*ct,ct,-st,q.ts,q.tp);                    /* المنكسر */
  const full=s.th>0&&Math.abs(s.th-tb)<.6,rl=s.th===0?'غير مستقطب':full?'مستقطب استوائياً كلياً':'مستقطب جزئياً ('+fx(q.dr*100,0)+'%)';
  o+=Tx(196,40,'الضوء الساقط: غير مستقطب')+`<text class="lbl sm" x="604" y="40" text-anchor="middle"${full?' style="fill:var(--ok);font-weight:700"':''}>الضوء المنعكس: ${rl}</text>`;
  o+=Tx(ox-70,74,'θ = '+fx(s.th,1)+'°','mono')+Tx(150,oy-10,'هواء')+Tx(150,oy+26,'n = '+s.n);
  o+=Tx(590,374,'الضوء المنكسر: '+(s.th===0?'غير مستقطب':'مستقطب جزئياً ('+fx(q.dt*100,0)+'%)'))+Tx(590,400,'الزاوية بين المنعكس والمنكسر: '+fx(180-s.th-f.t*180/Math.PI,1)+'°');
  return o+this.mark(676,441,0,1,1,0)+Tx(540,446,'النقطة: اهتزاز عمودي على مستوى السقوط','lbl sm pencil')+this.mark(372,441,1,0,0,1)+Tx(236,446,'السهم: اهتزاز ضمن مستوى السقوط','lbl sm pencil')},
 reads(){const s=this.s,f=this.fr();return [['زاوية بروستر θ_p',fx(Math.atan(s.n)*180/Math.PI,1)+'°'],['زاوية الانكسار',fx(f.t*180/Math.PI,1)+'°'],['انعكاسية المركّبة العمودية',fx(f.Rs*100,1)+' %'],['انعكاسية المركّبة الموازية',fx(f.Rp*100,2)+' %'],['درجة استقطاب المنعكس',fx((f.Rs-f.Rp)/(f.Rs+f.Rp||1)*100,0)+' %'],['درجة استقطاب المنكسر',fx(this.pol(f).dt*100,0)+' %']]},
 diag(){const s=this.s,tb=Math.atan(s.n)*180/Math.PI,o=[];
  if(s.th===0)o.push(N('info','سقوط عمودي: المركّبتان تنعكسان بالنسبة نفسها، فالضوء المنعكس غير مستقطب.'));
  else if(Math.abs(s.th-tb)<.6)o.push(N('ok',`زاوية بروستر (${fx(tb,1)}°): الضوء المنعكس مستقطب استوائياً كلياً، اهتزازه عمودي على مستوى السقوط، والشعاعان المنعكس والمنكسر متعامدان (90°).`));
  else o.push(N('info','الضوء المنعكس مستقطب جزئياً: المركّبة العمودية على مستوى السقوط تنعكس أكثر من الموازية له. اقترب من زاوية بروستر لتختفي المركّبة الموازية تماماً.'));
  o.push(N('info','الضوء المنكسر يبقى مستقطباً جزئياً فقط. نظارات الاستقطاب تحجب وهج الانعكاس عن الماء والطرق لهذا السبب.'));return o},
 plot(){const s=this.s,f=this.fr();return {title:'الانعكاسية مقابل زاوية السقوط',xr:[0,89],yr:[0,100],curves:[[t=>this.fr(t).Rs*100,'ps'],[t=>this.fr(t).Rp*100,'ps2']],mark:[s.th,f.Rp*100],xl:'زاوية السقوط (°)',yl:'الانعكاسية (%)',cap:'الأحمر (المركّبة الموازية) يهبط إلى الصفر عند زاوية بروستر. الأزرق: المركّبة العمودية.'}}
});
