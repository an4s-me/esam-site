/* الفصل الثالث: التيار المتناوب — الرابع: الموجات الكهرومغناطيسية — الخامس: البصريات الفيزيائية */
const TAU=2*Math.PI;

mk({id:'react',ch:'c3',name:'رادة الحث ورادة السعة',live:1,
 goal:'غيّر تردد المذبذب مع إبقاء الفولطية ثابتة وراقب قراءة الأميتر، ثم بدّل العنصر.',law:'X_L = 2π f L   ،   X_C = 1 / (2π f C)',
 parts:[['osc','المذبذب الكهربائي',1,1],['am','الأميتر',1,1],['vm','الفولطميتر',1,1],['el','العنصر',1,1]],
 vars:[{k:'el',label:'العنصر في الدائرة',type:'select',v:'L',opts:[['L','ملف مهمل المقاومة (محث)'],['C','متسعة'],['R','مقاومة صرف']]},
  {k:'V',label:'المقدار المؤثر للفولطية',min:1,max:20,step:1,unit:'V',d:0,v:10},{k:'f',label:'التردد f',min:0,max:1000,step:10,unit:'Hz',d:0,v:100},
  {k:'L',label:'معامل الحث L',min:10,max:500,step:10,unit:'mH',d:0,v:100},{k:'C',label:'السعة C',min:1,max:100,step:1,unit:'µF',d:0,v:10},{k:'R',label:'المقاومة R',min:10,max:500,step:10,unit:'Ω',d:0,v:100}],
 X(f=this.s.f){const s=this.s;return s.el==='L'?TAU*f*s.L*1e-3:s.el==='C'?(f?1/(TAU*f*s.C*1e-6):Infinity):s.R},
 I(){const X=this.X();return X===0?Infinity:this.s.V/X},
 tick(dt){this.s.t+=dt},
 onSet(k){if(k!=='f'&&k!=='V')this.s.rec=[]},
 draw(){const s=this.s,I=this.I(),ph=s.el==='L'?Math.PI/2:s.el==='C'?-Math.PI/2:0,a=isFinite(I)?clamp(Math.sqrt(I/2),I?.05:0,1):1,sc=s.t*1.5;let o='';
  o+=Ph('M110 210V120H190M250 120H330M390 120H450V360H110V270M310 120V58H340M400 58H430V120')+rot(110,240,-90,acS(110,240))+circS(220,120,'A')+circS(370,58,'V')+dotS(310,120)+dotS(430,120);
  o+=(s.el==='L'?coilS(360,120,5):s.el==='C'?capS(360,120):resS(360,120))+Tx(360,156,s.el==='L'?'L = '+s.L+' mH':s.el==='C'?'C = '+s.C+' µF':'R = '+s.R+' Ω','mono');
  o+=Tx(220,160,isFinite(I)?eng(I,'A'):'فيوز!','mono'+(isFinite(I)?'':' red'))+Tx(370,26,fx(s.V,0)+' V','mono')+Tx(80,244,s.f+' Hz','mono','end');
  o+=scope(500,150,250,190,'راسم الإشارة')+(s.f?wave(u=>Math.sin(u*2*TAU-sc),500,245,250,70,'ps')+wave(u=>a*Math.sin(u*2*TAU-sc-ph),500,245,250,70,'needle'):Ph('M500 190h250','ps')+Ph(`M500 ${245-70*a}h250`,'needle'));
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
 vars:[{k:'V',label:'المقدار المؤثر لفولطية المصدر',min:10,max:200,step:10,unit:'V',d:0,v:100},{k:'f',label:'التردد f',min:10,max:400,step:.5,unit:'Hz',d:1,v:60},{k:'R',label:'المقاومة R',min:5,max:200,step:5,unit:'Ω',d:0,v:40},{k:'L',label:'معامل الحث L',min:10,max:500,step:10,unit:'mH',d:0,v:100},{k:'C',label:'السعة C',min:1,max:200,step:1,unit:'µF',d:0,v:20}],
 calc(f=this.s.f){const s=this.s,w=TAU*f,XL=w*s.L*1e-3,XC=1/(w*s.C*1e-6),Z=Math.hypot(s.R,XL-XC),I=s.V/Z;return {XL,XC,Z,I,phi:Math.atan2(XL-XC,s.R),fr:1/(TAU*Math.sqrt(s.L*1e-3*s.C*1e-6)),VR:I*s.R,VL:I*XL,VC:I*XC}},
 tick(dt){this.s.t+=dt},
 acts(){return [{t:'اضبط التردد على الرنين',pri:1,fn:()=>{this.s.f=clamp(this.calc().fr,10,400)}}]},
 draw(){const s=this.s,c=this.calc(),sc=s.t*1.5,k=78/Math.max(c.VR,c.VL,c.VC,s.V),ox=230,oy=320;let o='';
  o+=Ph('M120 100V56H230M290 56H370M430 56H510M570 56H680V160H120')+rot(120,130,-90,acS(120,130))+resS(260,56)+coilS(400,56,5)+capS(540,56);
  o+=Tx(260,92,'V_R = '+fx(c.VR,1)+' V','mono')+Tx(400,92,'V_L = '+fx(c.VL,1)+' V','mono')+Tx(540,92,'V_C = '+fx(c.VC,1)+' V','mono')+Tx(400,140,'I = '+fx(c.I,2)+' A','mono');
  o+=Ph(`M${ox-100} ${oy}H${ox+110}M${ox} ${oy-100}V${oy+100}`,'ghost')+Tx(ox,oy-108,'المخطط الطوري');
  o+=arrowS(ox,oy,ox+k*c.VR,oy,'ink')+arrowS(ox,oy,ox,oy-k*c.VL,'ray')+arrowS(ox+8,oy,ox+8,oy+k*c.VC,'ray')+arrowS(ox,oy,ox+k*c.VR,oy-k*(c.VL-c.VC),'redpen');
  o+=Tx(ox+k*c.VR+6,oy+16,'V_R','mono','start')+Tx(ox-8,oy-k*c.VL+4,'V_L','mono','end')+Tx(ox-2,oy+k*c.VC+4,'V_C','mono','end')+Tx(ox+k*c.VR+8,oy-k*(c.VL-c.VC)-4,'V_T','mono red','start');
  o+=scope(450,230,290,180,'')+wave(u=>Math.sin(u*2*TAU-sc),450,320,290,70,'ps')+wave(u=>clamp(c.I*s.R/s.V,.05,1)*Math.sin(u*2*TAU-sc-c.phi),450,320,290,70,'needle');
  return o+Tx(595,432,'الأزرق: فولطية المصدر — الأحمر: التيار')},
 reads(){const s=this.s,c=this.calc();return [['الممانعة Z',fx(c.Z,1)+' Ω'],['التيار I',fx(c.I,2)+' A'],['زاوية فرق الطور φ',fx(c.phi*180/Math.PI,1)+'°'],['عامل القدرة cos φ',fx(Math.cos(c.phi),3)],['القدرة الحقيقية',fx(c.I*c.I*s.R,1)+' W'],['تردد الرنين',fx(c.fr,1)+' Hz'],['X_L',fx(c.XL,1)+' Ω'],['X_C',fx(c.XC,1)+' Ω'],['عامل النوعية',fx(Math.sqrt(s.L*1e-3/(s.C*1e-6))/s.R,2)]]},
 diag(){const s=this.s,c=this.calc(),o=[];
  if(c.fr>400||c.fr<10)o.push(N('warn',`تردد الرنين لهذه القيم ${fx(c.fr,1)} Hz خارج مدى المذبذب (10 إلى 400 Hz). زد L أو C ليدخل في المدى.`));
  if(Math.abs(c.phi)<.035)o.push(N('ok','رنين: X_L = X_C فالممانعة تساوي المقاومة فقط، والتيار في أعظم مقدار له وبالطور نفسه مع الفولطية، وعامل القدرة 1.'));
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

/* الاستقطاب بالانعكاس: الرسم على أسلوب كتاب المنهج. الضوء ساقط من اليمين.
   رمز الاهتزاز منظر من أمام الشعاع: الأفقي = اهتزاز موازٍ للسطح العاكس (S)، العمودي = اهتزاز ضمن مستوى السقوط (P).
   نجمة = غير مستقطب، سهمان متقاطعان = مستقطب جزئياً (طول كل سهم بنسبة سعة مركّبته)، سهم واحد = مستقطب استوائياً كلياً. */
const BW=mk({id:'brewster',ch:'c5',name:'الاستقطاب بالانعكاس وزاوية بروستر',touch:'none',pin:[4,5,0],
 goal:'غيّر زاوية سقوط الضوء على سطح شفاف وراقب كيف يتغيّر اهتزاز الضوء المنعكس والمنكسر، ثم تحقّق من الاستقطاب بالمحلِّل.',law:'tan θ_p = n',
 hint:'اسحب رأس الشعاع الساقط لتغيير زاوية السقوط، واعبر به العمود ليسقط الضوء من الجهة الأخرى. للتحقق العملي أضف المحلِّل والخلية الضوئية من هنا.',
 parts:[['src','الحزمة الضوئية',1,1],['sf','السطح الشفاف',1,1],['an','المحلِّل (شريحة مستقطِبة)',0,0],['cell','الخلية الضوئية',0,0]],
 vars:[{k:'mat',label:'مادة الوسط',type:'select',v:1.33,opts:[[1.33,'ماء n = 1.33'],[1.5,'زجاج n = 1.50'],[2.42,'ماس n = 2.42'],[0,'وسط آخر (بالمنزلق)']]},
  {k:'n',label:'معامل انكسار الوسط n',min:1.1,max:2.6,step:.01,unit:'',d:2,v:1.33},
  {k:'th',label:'زاوية السقوط θ',min:0,max:89,step:.5,unit:'°',d:1,v:35},
  {k:'dir',label:'اتجاه سقوط الضوء',type:'select',v:1,opts:[[1,'من اليمين (كما في الكتاب)'],[-1,'من اليسار']]},
  {k:'src',label:'الضوء الساقط',type:'select',v:0,opts:[[0,'غير مستقطب (اعتيادي)'],[1,'مستقطب موازٍ للسطح'],[2,'مستقطب ضمن مستوى السقوط']]},
  {k:'ph',label:'زاوية محور المحلِّل مع السطح',min:0,max:180,step:5,unit:'°',d:0,v:90},
  {k:'st',label:'رسم الاهتزاز',type:'select',v:0,opts:[[0,'كما في الكتاب'],[1,'نقاط وأسهم'],[2,'بلا رموز']]},
  {k:'pl',label:'الرسم البياني',type:'select',v:0,opts:[[0,'درجة استقطاب المنعكس'],[1,'شدة المنعكس'],[2,'الشدة بعد المحلِّل']]},
  {k:'sa',label:'أظهر الزوايا',type:'check',v:true},{k:'mv',label:'حرّك الاهتزاز',type:'check',v:true}],
 setup(){const s=this.s;if(s.ph==null)s.ph=90;try{if(matchMedia('(prefers-reduced-motion:reduce)').matches)s.mv=false}catch(_){}},
 tb(){return Math.atan(this.s.n)*180/Math.PI},
 fr(th=this.s.th){const n=this.s.n,i=th*Math.PI/180,t=Math.asin(Math.sin(i)/n),ci=Math.cos(i),ct=Math.cos(t);return {t,Rs:((ci-n*ct)/(ci+n*ct))**2,Rp:((n*ci-ct)/(n*ci+ct))**2}},
 /* شدة مركّبتي كل شعاع (٪ من شدة الساقط) */
 beams(th=this.s.th){const f=this.fr(th),k=this.s.src,s0=k===2?0:k===1?100:50,P0=k===1?0:k===2?100:50;
  const B=(S,P)=>({S,P,I:S+P,deg:S+P>1e-9?Math.abs(S-P)/(S+P):0});
  return {f,i:B(s0,P0),r:B(s0*f.Rs,P0*f.Rp),t:B(s0*(1-f.Rs),P0*(1-f.Rp))}},
 kind(b){return b.I<1e-6?0:b.deg>.9995?3:b.deg<1e-6?1:2},
 state(b){const k=this.kind(b);return k===0?'لا يوجد':k===3?'مستقطب استوائياً كلياً':k===1?'غير مستقطب':'مستقطب جزئياً ('+(b.deg<.01?'أقل من 1':b.deg>.99?'أكثر من 99':fx(b.deg*100,0))+'%)'},
 Ia(b,ph=this.s.ph){const c=Math.cos(ph*Math.PI/180);return b.S*c*c+b.P*(1-c*c)},
 onSet(k,v){const s=this.s;if(k==='mat'){if(v>0)s.n=v}else if(k==='n')s.mat=[1.33,1.5,2.42].includes(v)?v:0;
  else if(k==='th'&&Math.abs(v-this.tb())<=.25)s.th=this.tb()},
 onPart(id,on){const s=this.s;if(id==='an')s.pl=on?2:s.pl===2?0:s.pl},
 tick(dt){if(this.s.mv)this.s.t+=dt},
 pointer(t,p){const s=this.s;if(t==='move'&&(p.x-400)*s.dir<-14&&p.y<240)s.dir=-s.dir;const a=Math.atan2((p.x-400)*s.dir,250-p.y);
  if(t==='down'){const d=Math.hypot(p.x-400,p.y-250),i=s.th*Math.PI/180;if(p.y<246&&d>50&&d<240&&Math.abs(a-i)<(d>150?.3:.16))s.drag=1}
  else if(t==='move'){const th=Math.round(clamp(a*180/Math.PI,0,89)*2)/2,tb=this.tb();s.th=Math.abs(th-tb)<=.6?tb:th;return true}
  else s.drag=null},
 acts(){const s=this.s,h=s.has,both=h.an&&h.cell;return [{t:'اضبط على زاوية بروستر',pri:1,fn:()=>{s.th=this.tb()}},
  {t:both?'ارفع المحلِّل والخلية':'أضف المحلِّل والخلية',fn:()=>{h.an=h.cell=!both;this.onPart('an',!both)}}]},
 /* سهم برأسين مركزه (x,y) وزاويته a مع الأفق، مع خرزة تهتز عليه عند التحريك */
 dar(x,y,a,L,w){const c=Math.cos(a),s=-Math.sin(a),h=Math.min(4.6,L*.5),x1=x-L*c,y1=y-L*s,x2=x+L*c,y2=y+L*s;let d=`M${fx(x1,1)} ${fx(y1,1)}L${fx(x2,1)} ${fx(y2,1)}`;
  if(L>5)for(const [px,py,g] of [[x1,y1,1],[x2,y2,-1]])d+=`M${fx(px+g*h*(c-s*.75),1)} ${fx(py+g*h*(s+c*.75),1)}L${fx(px,1)} ${fx(py,1)}L${fx(px+g*h*(c+s*.75),1)} ${fx(py+g*h*(s-c*.75),1)}`;
  let o=`<path d="${d}" style="stroke:var(--red);stroke-width:2.4;fill:none;stroke-linecap:round;stroke-linejoin:round"/>`;
  if(w!=null&&L>5){const k=L*.72*Math.sin(w);o+=`<circle cx="${fx(x+k*c,1)}" cy="${fx(y+k*s,1)}" r="2.9" style="fill:var(--ink)"/>`}
  return o},
 /* أسلوب النقاط والأسهم: منظر جانبي. النقطة = اهتزاز عمودي على مستوى السقوط (موازٍ للسطح)، السهم = اهتزاز ضمن مستوى السقوط */
 mark(x,y,ux,uy,sa,pa,w){let o='';const L=8+14*pa,h=5.5;
  if(pa>.016){const x1=x-L*ux,y1=y-L*uy,x2=x+L*ux,y2=y+L*uy;let d=`M${fx(x1,1)} ${fx(y1,1)}L${fx(x2,1)} ${fx(y2,1)}`;
   for(const [px,py,sg] of [[x1,y1,1],[x2,y2,-1]])d+=`M${fx(px+sg*h*(ux-uy*.7),1)} ${fx(py+sg*h*(uy+ux*.7),1)}L${fx(px,1)} ${fx(py,1)}L${fx(px+sg*h*(ux+uy*.7),1)} ${fx(py+sg*h*(uy-ux*.7),1)}`;
   o+=`<path d="${d}" style="stroke:var(--red);stroke-width:2.4;fill:none;stroke-linecap:round;stroke-linejoin:round"/>`}
  if(sa>.016){const rr=(1.5+4.5*sa)*(w==null?1:.6+.4*Math.abs(Math.sin(w*1.13+1.9)));o+=`<circle cx="${fx(x,1)}" cy="${fx(y,1)}" r="${fx(6.2+3*sa,1)}" style="fill:var(--paper,#0b1220);stroke:var(--ok);stroke-width:1.4"/><circle cx="${fx(x,1)}" cy="${fx(y,1)}" r="${fx(rr,1)}" style="fill:var(--ok)"/>`}
  if(w!=null&&pa>.3){const k=L*.6*Math.sin(w);o+=`<circle cx="${fx(x+k*ux,1)}" cy="${fx(y+k*uy,1)}" r="2.4" style="fill:var(--red)"/>`}
  return o},
 /* رمز اهتزاز شعاع b عند (x,y). u: طول المسار حتى النقطة (لطور الموجة)، (px,py): العمودي على الشعاع ضمن الورقة */
 glyph(x,y,b,u,px,py){const s=this.s,k=this.kind(b);if(s.st===2||!k)return '';
  const m=Math.max(b.S,b.P),as=Math.sqrt(b.S/m),ap=Math.sqrt(b.P/m),w=s.mv?s.t*5.2-u/22:null;
  if(s.st===1)return this.mark(x,y,px,py,k===3&&as<ap?0:as,k===3&&ap<as?0:ap,w);
  let o='';if(k===1){for(let j=0;j<4;j++)o+=this.dar(x,y,j*Math.PI/4,16.5,w==null?null:w*(1+.09*j)+j*2.1);return o}
  if(as>=ap||k===2)o+=this.dar(x,y,0,Math.max(15*as,3.5),w);
  if(ap>=as||k===2)o+=this.dar(x,y,Math.PI/2,Math.max(15*ap,3.5),w==null?null:w*1.13+1.9);
  return o},
 draw(){const s=this.s,h=s.has,g=s.dir<0?-1:1,sw=g>0?1:0,X=x=>g>0?x:800-x,B=this.beams(),f=B.f,i=s.th*Math.PI/180,si=g*Math.sin(i),ci=Math.cos(i),st=g*Math.sin(f.t),ct=Math.cos(f.t),ox=400,oy=250,r=190,ri=200,rt=150,tb=this.tb(),at=Math.abs(s.th-tb)<.3,D=180/Math.PI;let o='';
  const T=(x,y,t,c='lbl sm',st='')=>`<text class="${c}" x="${x}" y="${y}" text-anchor="middle" direction="rtl"${st?` style="${st}"`:''}>${t}</text>`,OK='fill:var(--ok);font-weight:700',Lr=t=>'\u2066'+t+'\u2069';
  const P=(d,sw,op,cl='ray',ex='')=>`<path class="${cl}" style="stroke-width:${sw}${ex}" opacity="${fx(op,2)}" d="${d}"/>`;
  const seg=(x1,y1,x2,y2,op,hd=1)=>{const a=Math.atan2(y2-y1,x2-x1),q=11;let d=`M${fx(x1,1)} ${fx(y1,1)}L${fx(x2,1)} ${fx(y2,1)}`;if(hd)d+=`M${fx(x2-q*Math.cos(a-.42),1)} ${fx(y2-q*Math.sin(a-.42),1)}L${fx(x2,1)} ${fx(y2,1)}L${fx(x2-q*Math.cos(a+.42),1)} ${fx(y2-q*Math.sin(a+.42),1)}`;return P(d,2.6,op)};
  const op=I=>clamp(.22+I/100*2.6,.22,1),mat=s.mat===1.33?'ماء':s.mat===1.5?'زجاج':s.mat===2.42?'ماس':'الوسط';
  /* الوسطان والعمود المقام */
  o+=`<rect x="100" y="${oy}" width="600" height="160" fill="var(--hi)" fill-opacity=".3"/>`+Ph(`M100 ${oy}H700`)+Ph(`M${ox} 46V410`,'ghost')+T(X(660),oy-10,'هواء')+T(X(660),oy+24,mat+'  '+Lr('n = '+fx(s.n,2)));
  const dev0=(h.an||h.cell)&&s.th>=10&&B.r.I>1e-6;
  /* الزوايا */
  if(s.sa){const ra=38;
   if(s.th>=1)o+=Ph(`M${ox} ${oy-ra}A${ra} ${ra} 0 0 ${sw} ${fx(ox+ra*si,1)} ${fx(oy-ra*ci,1)}`,'ink thin')+(B.r.I>1e-6?Ph(`M${ox} ${oy-ra}A${ra} ${ra} 0 0 ${1-sw} ${fx(ox-ra*si,1)} ${fx(oy-ra*ci,1)}`,'ink thin'):'')+Ph(`M${ox} ${oy+44}A44 44 0 0 ${sw} ${fx(ox-44*st,1)} ${fx(oy+44*ct,1)}`,'ink thin');
   if(s.th>=(at?1:20)){const hb=i/2,rl=at?58:53;o+=Tx(fx(ox+g*rl*Math.sin(hb),1),fx(oy-rl*Math.cos(hb)+5,1),at?'θp':'θ','lbl')+(at||B.r.I<1e-6||dev0?'':Tx(fx(ox-g*rl*Math.sin(hb),1),fx(oy-rl*Math.cos(hb)+5,1),'θ','lbl'))}
   if(B.r.I>1e-6&&s.th>=1){if(at){const q=15;o+=Ph(`M${fx(ox-q*si,1)} ${fx(oy-q*ci,1)}L${fx(ox-q*si-q*st,1)} ${fx(oy-q*ci+q*ct,1)}L${fx(ox-q*st,1)} ${fx(oy+q*ct,1)}`,'ink thin')+Tx(ox-66*g,oy+21,'90°','lbl')}
    else o+=Ph(`M${fx(ox-22*si,1)} ${fx(oy-22*ci,1)}A22 22 0 0 ${1-sw} ${fx(ox-22*st,1)} ${fx(oy+22*ct,1)}`,'ghost')}}
  /* الشعاع الساقط: من اليمين كما في رسم الكتاب */
  const sx=ox+ri*si,sy=oy-ri*ci;o+=seg(sx,sy,ox,oy,1,0);
  {const d=122,q=11,a=Math.atan2(ci,-si);o+=P(`M${fx(ox+d*si-q*Math.cos(a-.42),1)} ${fx(oy-d*ci-q*Math.sin(a-.42),1)}L${fx(ox+d*si,1)} ${fx(oy-d*ci,1)}L${fx(ox+d*si-q*Math.cos(a+.42),1)} ${fx(oy-d*ci-q*Math.sin(a+.42),1)}`,2.6,1)}
  for(const d of [86,158])o+=this.glyph(ox+d*si,oy-d*ci,B.i,ri-d,ci,si);
  o+=`<circle cx="${fx(sx,1)}" cy="${fx(sy,1)}" r="9" style="fill:var(--hi);stroke:var(--paper,#0b1220);stroke-width:2;cursor:grab"/>`;
  /* الشعاع المنكسر (النافذ) */
  o+=seg(ox,oy,ox-rt*st,oy+rt*ct,op(B.t.I));for(const d of [78,126])o+=this.glyph(ox-d*st,oy+d*ct,B.t,ri+d,ct,st);
  /* الشعاع المنعكس، والمحلِّل والخلية في طريقه */
  const dev=dev0,Ia=h.an?this.Ia(B.r):B.r.I;
  if(B.r.I<1e-6)o+=P(`M${ox} ${oy}L${fx(ox-r*si,1)} ${fx(oy-r*ci,1)}`,1.3,1,'ghost');
  else if(!dev){o+=seg(ox,oy,ox-r*si,oy-r*ci,op(B.r.I));for(const d of s.th<8?[122]:[80,124,168])o+=this.glyph(ox-d*si,oy-d*ci,B.r,ri+d,ci,-si)}
  else{const da=h.an?112:0,de=h.cell?184:r,pt=d=>[ox-d*si,oy-d*ci],ln=(d,hl,sw,cl,ex)=>{const [x,y]=pt(d);return P(`M${fx(x-hl*ci,1)} ${fx(y+hl*si,1)}L${fx(x+hl*ci,1)} ${fx(y-hl*si,1)}`,sw,1,cl,ex)};
   if(h.an){o+=seg(ox,oy,...pt(da),op(B.r.I),0);if(Ia>1e-4)o+=seg(...pt(da),...pt(de),op(Ia),!h.cell)}else o+=seg(ox,oy,...pt(de),op(B.r.I),!h.cell);
   if(h.an){const hl=clamp((da*ci-4)/Math.max(Math.abs(si),.3),8,27),[x,y]=pt(da),up=s.th>=35?1:-1;o+=this.glyph(...pt(72),B.r,ri+72,ci,-si)+ln(da,hl,7,'ink',';stroke:var(--ok)')+T(fx(x+up*(hl+(up>0?20:32))*g*ci,1),fx(y-up*(hl+(up>0?20:32))*Math.abs(si)+4,1),'المحلِّل');
    if(Ia>1e-4&&s.st!==2){const [gx,gy]=pt(150),m=Math.max(B.r.S,B.r.P);o+=s.st===1?'':this.dar(gx,gy,s.ph*Math.PI/180,Math.max(15*Math.sqrt(Ia/m),3.5),s.mv?s.t*5.2-(ri+150)/22:null)}}
   else for(const d of [76,126])o+=this.glyph(...pt(d),B.r,ri+d,ci,-si);
   if(h.cell){const [x,y]=pt(de+27);o+=ln(de+3,15,9,'ink')+T(fx(x,1),fx(y+4,1),'الخلية')}}
  /* لوحة المحلِّل (منظر أمامي) ومقياس الخلية */
  if(h.an){const cx=X(52),cy=98,R=32,a=s.ph*Math.PI/180;o+=`<circle class="ink thin fillc" cx="${cx}" cy="${cy}" r="${R}"/>`+Ph(`M${cx-R+5} ${cy}H${cx+R-5}`,'ghost')+P(`M${fx(cx-(R-4)*Math.cos(a),1)} ${fx(cy+(R-4)*Math.sin(a),1)}L${fx(cx+(R-4)*Math.cos(a),1)} ${fx(cy-(R-4)*Math.sin(a),1)}`,4,1,'ink',';stroke:var(--ok)')+T(X(156),88,'محور المحلِّل')+T(X(156),108,s.ph%180===0?'موازٍ للسطح':s.ph===90?'ضمن مستوى السقوط':'يميل '+Lr(fx(s.ph,0)+'°')+' عن السطح','lbl sm',s.ph%90===0?OK:'')}
  if(h.cell){const mx=h.an?Math.max(B.r.S,B.r.P):B.r.I,fs=[1,3,10,30,100].find(v=>v>=mx-1e-9)||100;o+=gauge(X(112),204,'',dev?Ia:0,fs,dev?fx(Ia,Ia<1?2:1)+' %':'—')+T(X(112),153,'الخلية الضوئية · المدى '+Lr(fs+'%'))}
  /* حالة كل شعاع */
  const full=this.kind(B.r)===3;
  o+=T(X(604),34,'الضوء الساقط: '+this.state(B.i))+T(X(604),56,at?'زاوية السقوط = زاوية بروستر '+Lr('θp = '+fx(s.th,1)+'°'):'زاوية السقوط '+Lr('θ = '+fx(s.th,1)+'°'),'lbl sm',at?OK:'')+T(X(196),34,'الضوء المنعكس: '+this.state(B.r),'lbl sm',full?OK:'');
  o+=T(X(578),350,'الضوء المنكسر (النافذ): '+this.state(B.t))+T(X(578),372,'زاوية الانكسار = '+Lr(fx(f.t*D,1)+'°'))+(B.r.I>1e-6?T(X(578),394,'الزاوية بين المنعكس والمنكسر = '+Lr(fx(180-s.th-f.t*D,1)+'°')):'');
  /* مفتاح الرموز */
  if(s.st===0){const m=s.mv,G=(x,y,b)=>`<g transform="translate(${x} ${y}) scale(.6)">${this.glyph(0,0,b,0)}</g>`,y=425,z=447;s.mv=false;
   o+=G(722,y,{S:1,P:1,I:2,deg:0})+T(654,y+5,'غير مستقطب','lbl sm pencil')+G(560,y,{S:1,P:.3,I:1.3,deg:.5})+T(488,y+5,'مستقطب جزئياً','lbl sm pencil')+G(386,y,{S:1,P:0,I:1,deg:1})+T(288,y+5,'مستقطب استوائياً كلياً','lbl sm pencil')
    +G(722,z,{S:1,P:0,I:1,deg:1})+T(610,z+5,'اهتزاز موازٍ للسطح العاكس','lbl sm pencil')+G(470,z,{S:0,P:1,I:1,deg:1})+T(366,z+5,'اهتزاز ضمن مستوى السقوط','lbl sm pencil');s.mv=m}
  else if(s.st===1)o+=this.mark(676,436,0,1,1,0)+T(540,441,'النقطة: اهتزاز موازٍ للسطح العاكس','lbl sm pencil')+this.mark(372,436,1,0,0,1)+T(236,441,'السهم: اهتزاز ضمن مستوى السقوط','lbl sm pencil');
  return o},
 reads(){const s=this.s,B=this.beams(),f=B.f,tb=this.tb(),D=180/Math.PI,R=[['زاوية بروستر (زاوية الاستقطاب) θp',fx(tb,1)+'°'],['tan θp',fx(Math.tan(tb/D),2)+' = n'],['زاوية الانكسار',fx(f.t*D,1)+'°'],['الزاوية بين المنعكس والمنكسر',B.r.I>1e-6?fx(180-s.th-f.t*D,1)+'°':'—'],['الضوء المنعكس',this.state(B.r)],['الضوء المنكسر',this.state(B.t)],['شدة المنعكس',fx(B.r.I,B.r.I<1?2:1)+' % من الساقط'],['انعكاسية الاهتزاز الموازي للسطح',fx(f.Rs*100,1)+' %'],['انعكاسية الاهتزاز ضمن مستوى السقوط',fx(f.Rp*100,2)+' %']];
  if(s.has.an)R.splice(7,0,['الشدة بعد المحلِّل',s.th>=10?fx(this.Ia(B.r),2)+' % من الساقط':'—']);return R},
 diag(){const s=this.s,h=s.has,B=this.beams(),tb=this.tb(),at=Math.abs(s.th-tb)<.3,dg=fx(B.r.deg*100,0),o=[],Lr=t=>'\u2066'+t+'\u2069',TB=Lr(fx(tb,1)+'°');
  if(s.src===0){
   if(s.th===0)o.push(N('info','زاوية السقوط صفر: لا يحدث استقطاب. الاهتزازان ينعكسان بالنسبة نفسها، فيبقى الضوء المنعكس والمنكسر غير مستقطبين.'));
   else if(at)o.push(N('ok',`زاوية السقوط تساوي زاوية بروستر (زاوية الاستقطاب) ${Lr('θp = '+fx(tb,1)+'°')}: الضوء المنعكس مستقطب استوائياً كلياً واهتزازه موازٍ للسطح العاكس، والضوء المنكسر مستقطب جزئياً، والزاوية بين الشعاعين المنعكس والمنكسر قائمة (${Lr('90°')}). تحقّق من العلاقة: ${Lr('tan '+fx(tb,1)+'° = '+fx(s.n,2)+' = n')}.`));
   else if(B.r.deg<.01)o.push(N('info','الزاوية صغيرة جداً: الضوء المنعكس مستقطب جزئياً بدرجة لا تكاد تُذكر. زد زاوية السقوط لتزداد درجة الاستقطاب.'));
   else if(s.th<tb)o.push(N('info',`الضوء المنعكس مستقطب جزئياً (${dg}%): الاهتزاز الموازي للسطح ينعكس أكثر من الاهتزاز الذي ضمن مستوى السقوط. درجة الاستقطاب تزداد بزيادة زاوية السقوط حتى يصير الاستقطاب كلياً عند زاوية بروستر ${TB}.`));
   else o.push(N('info',`زاوية السقوط أكبر من زاوية بروستر (${TB}): الضوء المنعكس رجع مستقطباً جزئياً (${dg}%)، ودرجة استقطابه تقل كلما ابتعدت عنها.`));
   if(s.th>0)o.push(N('info','الضوء المنكسر مستقطب جزئياً عند كل الزوايا ('+(B.t.deg<.01?'أقل من 1':fx(B.t.deg*100,0))+'% الآن)، والغالب فيه الاهتزاز الذي ضمن مستوى السقوط.'))}
  else if(s.src===1)o.push(N('info','الضوء الساقط مستقطب واهتزازه موازٍ للسطح: ينعكس جزء منه عند كل الزوايا ولا تظهر زاوية بروستر. المنعكس والمنكسر يبقيان مستقطبين مثله.'));
  else o.push(at?N('ok','الضوء الساقط مستقطب واهتزازه ضمن مستوى السقوط: عند زاوية بروستر لا ينعكس منه شيء وينفذ كله إلى الوسط. لهذا السبب يخرج المنعكس من الضوء الاعتيادي مستقطباً كلياً: هذا الاهتزاز لا ينعكس عند هذه الزاوية فيبقى الاهتزاز الموازي للسطح وحده.'):N('info',`الضوء الساقط مستقطب واهتزازه ضمن مستوى السقوط: شدة المنعكس (${fx(B.r.I,2)}%) تهبط إلى الصفر عند زاوية بروستر ${TB}. جرّب «اضبط على زاوية بروستر».`));
  if(h.an||h.cell){
   if(s.th<10)o.push(N('warn',`الشعاع المنعكس قريب جداً من الساقط: لا يمكن وضع المحلِّل والخلية في طريق المنعكس وحده. اجعل زاوية السقوط ${Lr('10°')} أو أكثر.`));
   else if(B.r.I<1e-6)o.push(N('info','لا يوجد ضوء منعكس يصل إلى الخلية.'));
   else if(h.an){const mx=Math.max(B.r.S,B.r.P),mn=Math.min(B.r.S,B.r.P),k=this.kind(B.r),Ia=this.Ia(B.r);
    o.push(k===3?N(Ia<mx*1e-3?'ok':'info',Ia<mx*1e-3?'المحلِّل يحجب الضوء المنعكس كلياً: محوره عمودي على اتجاه اهتزاز الضوء. انعدام الضوء دليل عملي أن المنعكس مستقطب استوائياً كلياً.':`دوّر المحلِّل: الشدة تتغير بين ${fx(mx,2)}% وصفر. اجعل محوره عمودياً على اتجاه الاهتزاز لينعدم الضوء تماماً.`)
     :mx-mn<mx*.02?N('info','دوّر المحلِّل: الشدة لا تكاد تتغير، فالضوء المنعكس '+(k===1?'غير مستقطب':'استقطابه ضعيف جداً')+'. الشريحة تُنفذ نحو نصفه عند أي وضع.')
     :N('info',`دوّر المحلِّل: الشدة تتغير بين ${fx(mx,2)}% (المحور ${B.r.S>=B.r.P?'موازٍ للسطح':'ضمن مستوى السقوط'}) و ${fx(mn,2)}% لكنها لا تنعدم، فالضوء المنعكس مستقطب جزئياً.`));
    if(!h.cell)o.push(N('info','أضف الخلية الضوئية لتقرأ الشدة على مقياس.'))}
   else o.push(N('info','الخلية تقيس شدة الضوء المنعكس كله. أضف المحلِّل أمامها ودوّره لتكشف الاستقطاب.'))}
  else o.push(N('info','للتحقق العملي: أضف المحلِّل والخلية الضوئية في طريق الشعاع المنعكس ثم دوّر المحلِّل وراقب القراءة.'));
  o.push(N('info','تطبيق: نظارات الاستقطاب تحجب وهج الضوء المنعكس عن الماء والطرق لأن اهتزازه موازٍ للسطح.'));return o},
 record(){const s=this.s,B=this.beams(),k=s.pl;let x=s.th,y;
  if(k===2){if(!s.has.an)return 'أضف المحلِّل أولاً ثم سجّل الشدة عند كل زاوية لمحوره.';if(s.th<10||B.r.I<1e-6)return 'لا ضوء منعكس يصل إلى المحلِّل عند هذا الوضع.';x=s.ph;y=this.Ia(B.r)}
  else if(k===1)y=B.r.I;else{if(B.r.I<1e-6)return 'لا يوجد ضوء منعكس تُقاس درجة استقطابه.';y=B.r.deg*100}
  if(s.rec.some(q=>q.k===k&&Math.abs(q.x-x)<1e-6))return 'هذه القراءة مسجّلة. غيّر '+(k===2?'زاوية محور المحلِّل':'زاوية السقوط')+' وسجّل من جديد.';return {x,y,k}},
 plot(){const s=this.s,B=this.beams(),pts=s.rec.filter(q=>q.k===s.pl),tb='\u2066'+fx(this.tb(),1)+'°\u2069';
  if(s.pl===2){const A=p=>this.Ia(B.r,p),ok=s.has.an&&s.th>=10;return {title:'الشدة بعد المحلِّل مقابل زاوية محوره',xr:[0,180],yr:[0,Math.max(B.r.S,B.r.P,.01)*1.12],curves:[[A,'ps']],pts,mark:ok?[s.ph,A(s.ph)]:null,xl:'زاوية محور المحلِّل مع السطح (°)',yl:'الشدة (% من الساقط)',cap:s.has.an?'كلما نزل قاع المنحني نحو الصفر كان الضوء المنعكس أقرب إلى الاستقطاب الكلي. المنحني المستوي يعني ضوءاً غير مستقطب.':'أضف المحلِّل لترى كيف تتغير الشدة بتدويره.'}}
  if(s.pl===1)return {title:'شدة الضوء المنعكس مقابل زاوية السقوط',xr:[0,89],yr:[0,100],curves:[[t=>this.fr(t).Rs*100,'ps'],[t=>this.fr(t).Rp*100,'ps2']],pts,mark:[s.th,B.r.I],xl:'زاوية السقوط (°)',yl:'النسبة المنعكسة (%)',cap:`الأزرق: الاهتزاز الموازي للسطح. الأحمر: الاهتزاز ضمن مستوى السقوط، ويهبط إلى الصفر عند زاوية بروستر ${tb}. العلامة: شدة المنعكس كله.`};
  return {title:'درجة استقطاب الضوء المنعكس مقابل زاوية السقوط',xr:[0,89],yr:[0,105],curves:[[t=>this.beams(t).r.deg*100,'ps']],pts,mark:[s.th,B.r.deg*100],xl:'زاوية السقوط (°)',yl:'درجة الاستقطاب (%)',cap:`تبدأ من الصفر عند السقوط العمودي وتزداد حتى 100% عند زاوية بروستر ${tb} ثم تقل.`}}
});
/* منزلق محور المحلِّل يظهر مع المحلِّل فقط */
{const V=BW.vars;Object.defineProperty(BW,'vars',{get(){return this.s&&this.s.has&&!this.s.has.an?V.filter(v=>v.k!=='ph'):V}})}
