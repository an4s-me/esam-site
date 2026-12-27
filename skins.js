/* ───── المظاهر (skins): محرّك واحد وواجهات متعددة ─────
   المظهر = عالم المشهد + الألوان + الخطوط + طريقة انتقاء الأجهزة + شكل القراءات + هوية المدرّس.
   الفيزياء والقياس والتقييم لا تتغير بتغيّر المظهر. الرابط يحدد المظهر:  ?skin=madrasa&n=اسم المدرّس  */
const SKN=(()=>{
const $=id=>document.getElementById(id),doc=document.documentElement,HAS=typeof B3!=='undefined',A=HAS?B3.api:null,K=HAS?A.SK:{tag:{},brand:{},cam:{},sc:{}};
let Q;try{Q=new URLSearchParams(location.search)}catch(_){Q=new URLSearchParams('')}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rgb=h=>{const n=parseInt(h.slice(1),16);return [(n>>16)&255,(n>>8)&255,n&255]},hx=h=>parseInt(h.slice(1),16);
const ab=Math.abs,cl=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ── تعريف المظاهر الثمانية ── */
const DARK_TAG=(bg,line,name,val,meter,hot)=>({bg,line,name,val,meter,hot});
const S={
 zahira:{n:'استوديو الظاهرة',line:'خلفية رمادية هادئة للعين وأجهزة على ألواح سوداء، والأصفر علامة صغيرة على المهم فقط.',sig:'هادئة للعين، واضحة من آخر الصف',world:'studio',read:'lcd',light:1,front:1,
  c:{paper:'#E4E8E8',card:'#F5F7F6',ink:'#1D2226',pencil:'#535B60',hi:'#1D2226',hiInk:'#1D2226',onHi:'#F5F7F6',ok:'#1F5FA8',stage:'#EEF1F0',stage2:'#F8F9F9',cardHi:'#EBEFEE',halo:'rgba(255,255,255,0)'},
  f:{d:'Alexandria',b:'IBM Plex Sans Arabic',m:'Lexend',dg:0.64,ch:'Alexandria'},
  base:{plate:0x1b1a1e,face:0x26252a,foot:0x0c0c0e,ink:'#FFFFFF',neg:0x2a2f3a,post:0xa9adb4,body:0xc6cac8},wpal:[0xf2a900,0x169c55,0x171619,0x8447d6,0xf0641e,0x009fc2],
  tag:DARK_TAG('rgba(29,34,38,.94)','rgba(29,34,38,0)','#CFD5D7','#F5F7F6','#EBCB55','#EBCB55'),pv:['#AEB9BD','#1D2226']},
 madar:{n:'مدار',line:'منضدة تسبح في الفضاء بين الكوكب والمدارات.',sig:'هوية فضائية كاملة',world:'orbit',read:'lcd',
  c:{paper:'#0A0E1C',card:'#121A2E',ink:'#F2F5FA',pencil:'#9AA3B8',hi:'#FCD904',hiInk:'#FCD904',onHi:'#0A0E1C',ok:'#00D9FF',stage:'#070b18',stage2:'#0b1224',cardHi:'#17213a',halo:'rgba(5,32,70,.95)'},
  f:{d:'Readex Pro',b:'Readex Pro',m:'Readex Pro',dg:0.66,ch:'Readex Pro'},
  tag:DARK_TAG('rgba(10,14,28,.8)','rgba(255,255,255,.16)','#9AA3B8','#F2F5FA','#00D9FF','#FCD904'),pv:['#0A0E1C','#123268']},
 madrasa:{n:'مختبر المدرسة',line:'منضدة خشب وسبّورة خضراء يُكتب عليها القانون والقراءة الحيّة بالطباشير.',sig:'القراءة تُكتب على السبّورة',world:'school',read:'board',light:1,
  c:{paper:'#EEE8D9',card:'#FBF7EC',ink:'#142D2B',pencil:'#5A6A64',hi:'#F3B735',hiInk:'#8A5200',onHi:'#142D2B',ok:'#0F6A61',stage:'#E4DCC8',stage2:'#D9CFB8',cardHi:'#FFFFFF',halo:'rgba(255,255,255,.75)'},
  f:{d:'Noto Kufi Arabic',b:'Almarai',m:'Lexend',dg:0.66,ch:'Aref Ruqaa'},
  tag:DARK_TAG('rgba(251,247,236,.95)','rgba(20,45,43,.35)','#34433E','#142D2B','#0F6A61','#B4530A'),pv:['#E8E2D2','#D9B783']},
 fadaa:{n:'المجال المفتوح',line:'بلا منضدة: الأجهزة تطفو فوق شبكة نقاط، ولمس طرف يلوّن كل ما يتصل به كهربائياً.',sig:'لمسة تكشف العقدة الكهربائية',world:'void',read:'lcd',
  c:{paper:'#091528',card:'#142944',ink:'#F3F7FF',pencil:'#9FB0CC',hi:'#5EE6C8',hiInk:'#5EE6C8',onHi:'#06202A',ok:'#FFD166',stage:'#060F1E',stage2:'#0A1830',cardHi:'#1B3558',halo:'rgba(20,60,110,.8)'},
  f:{d:'Alexandria',b:'Alexandria',m:'Space Grotesk',dg:0.64,ch:'Alexandria'},
  tag:DARK_TAG('rgba(9,21,40,.74)','rgba(94,230,200,.45)','#9FB0CC','#F3F7FF','#FFD166','#5EE6C8'),pv:['#091528','#142944']},
 khizana:{n:'خزانة الأجهزة',line:'كل الأجهزة على رفوف أمامك: المس الجهاز فينزل إلى المنضدة.',sig:'الانتقاء من الحائط',world:'cabinet',read:'analog',light:1,pick:'wall',
  c:{paper:'#E9E0D2',card:'#F8F2E7',ink:'#28221C',pencil:'#6A5E53',hi:'#963C25',hiInk:'#8A3520',onHi:'#FFFFFF',ok:'#17625D',stage:'#DDD2C0',stage2:'#D2C5B0',cardHi:'#FFFFFF',halo:'rgba(255,255,255,.7)'},
  f:{d:'El Messiri',b:'Tajawal',m:'Lexend',dg:0.66,ch:'El Messiri'},
  tag:DARK_TAG('rgba(248,242,231,.95)','rgba(40,34,28,.32)','#463C33','#28221C','#17625D','#963C25'),pv:['#E7DCCB','#C9AE87']},
 wizari:{n:'ورقة الوزاري',line:'الدائرة برموزها كما في ورقة الامتحان، وبلمسة ترجع أجهزة حقيقية.',sig:'من الجهاز إلى الرمز',world:'paper',read:'plain',light:1,sym:1,
  c:{paper:'#F4EEDD',card:'#FFFDF6',ink:'#172C47',pencil:'#5A6A80',hi:'#A23D2A',hiInk:'#96341F',onHi:'#FFFFFF',ok:'#1F5F70',stage:'#ECE5D0',stage2:'#E2DAC2',cardHi:'#FFFFFF',halo:'rgba(255,255,255,.8)'},
  f:{d:'Noto Naskh Arabic',b:'Noto Naskh Arabic',m:'STIX Two Text',dg:0.54,ch:'Noto Naskh Arabic'},
  tag:DARK_TAG('rgba(255,253,246,.96)','rgba(23,44,71,.4)','#33435A','#172C47','#1F5F70','#A23D2A'),pv:['#F4EEDD','#FFFDF6']},
 sabbura:{n:'السبّورة',line:'منضدة من لوح أخضر وخطوط طباشير، بهدوء صف الدرس.',sig:'طباشير على لوح أخضر',world:'slate',read:'plain',
  c:{paper:'#10231E',card:'#17332B',ink:'#F4F1E6',pencil:'#A9B8AE',hi:'#FFD257',hiInk:'#FFD257',onHi:'#10231E',ok:'#9BE3D0',stage:'#0C1A16',stage2:'#122821',cardHi:'#1E4136',halo:'rgba(31,74,60,.9)'},
  f:{d:'Aref Ruqaa',b:'Cairo',m:'Lexend',dg:0.66,ch:'Aref Ruqaa'},
  tag:DARK_TAG('rgba(16,35,30,.84)','rgba(244,241,230,.3)','#A9B8AE','#F4F1E6','#9BE3D0','#FFD257'),pv:['#10231E','#1F4A3C']},
 mukhattat:{n:'المخطّط الأزرق',line:'لوح رسم هندسي بشبكة بيضاء وإطار بيانات كمخططات المهندسين.',sig:'دقّة المخطط الهندسي',world:'blueprint',read:'lcd',
  c:{paper:'#10253C',card:'#193954',ink:'#F3F8FC',pencil:'#A6BBD0',hi:'#FFD257',hiInk:'#FFD257',onHi:'#10253C',ok:'#69D8EF',stage:'#0B1C30',stage2:'#12304C',cardHi:'#20466A',halo:'rgba(25,57,84,.95)'},
  f:{d:'Kufam',b:'IBM Plex Sans Arabic',m:'JetBrains Mono',dg:0.62,ch:'Kufam'},
  tag:DARK_TAG('rgba(16,37,60,.84)','rgba(243,248,252,.32)','#A6BBD0','#F3F8FC','#69D8EF','#FFD257'),pv:['#10253C','#1C4467']},
 neon:{n:'ليل النيون',line:'منضدة زجاج أسود بحواف مضيئة لمن يريد مختبراً بطابع الألعاب.',sig:'حواف نيون مضيئة',world:'neon',read:'lcd',
  c:{paper:'#0D0A1A',card:'#171233',ink:'#F4F0FF',pencil:'#A79FC9',hi:'#FF4FD8',hiInk:'#FF7BE2',onHi:'#14061A',ok:'#4DF3FF',stage:'#07040F',stage2:'#110C26',cardHi:'#221A4A',halo:'rgba(70,20,110,.8)'},
  f:{d:'Changa',b:'Changa',m:'Oxanium',dg:0.6,ch:'Changa'},
  tag:DARK_TAG('rgba(13,10,26,.82)','rgba(255,79,216,.5)','#A79FC9','#F4F0FF','#4DF3FF','#FF4FD8'),pv:['#0D0A1A','#1B1340']}
};
const ORDER=['zahira','madrasa','wizari','khizana','fadaa','madar','sabbura','mukhattat','neon'];

/* ── الهوية: اسم المدرّس من الرابط يظهر على اللوحة والسبّورة والترويسة ── */
const HON=/^(الأستاذة|الاستاذة|الأستاذ|الاستاذ|الدكتورة|الدكتور|المدرّسة|المدرّس|المدرسة|المدرس|الست|أ\.|د\.|م\.)\s*/;
const clean=s=>String(s||'').replace(/[<>{}\[\]\\]/g,'').replace(/\s+/g,' ').trim().slice(0,40);
const ST={id:'madar',name:'',esam:true,demo:false,sym:false,room:false,side:'r',big:false,up:false,cmp:null,fault:null};
function brand(){const nm=clean(ST.name);
 if(ST.esam)return {title:'مختبر ظاهرة الفيزياء',teacher:'الأستاذ عصام الشمري',eye:'الأستاذ عصام الشمري، فيزياء السادس الإعدادي',logo:'esam',batt:'ESAM LAB',who:'الأستاذ عصام الشمري',mono:''};
 const full=nm?(HON.test(nm)?nm:'الأستاذ '+nm):'',bare=nm.replace(HON,'');
 return {title:full?'مختبر '+full:'مختبر الفيزياء',teacher:'فيزياء السادس الإعدادي',eye:full?full+'، فيزياء السادس الإعدادي':ST.demo?'اسم المدرّس هنا، فيزياء السادس الإعدادي':'فيزياء السادس الإعدادي',logo:'mono',batt:'PHYSICS LAB',who:full,mono:(bare||'ف').charAt(0)}}
function header(){const b=brand(),t=$('brTitle'),e=$('brEye'),l=$('brLogo'),m=$('brMono');if(!t)return;
 t.textContent=ST.esam?b.title:'مختبر الفيزياء';e.textContent=b.eye;l.style.display=b.logo==='esam'?'':'none';m.hidden=b.logo==='esam';m.textContent=b.mono;
 try{document.title=ST.esam?'مختبر ظاهرة الفيزياء':(b.who?b.title:'مختبر الفيزياء')}catch(_){}}

/* ── تطبيق المظهر على الصفحة: متغيّرات الألوان والخطوط ── */
const FSAMPLE='أبجد هوز مختبر ABC xyz 0123456789 ε';
function fontsReady(s){if(!document.fonts||!document.fonts.load)return Promise.resolve();const q=[`700 40px "${s.f.d}"`,`400 20px "${s.f.b}"`,`700 20px "${s.f.b}"`,`600 40px "${s.f.m}"`,`700 40px "${s.f.ch}"`,'italic 400 40px "STIX Two Text"','400 40px "STIX Two Text"','italic 600 40px "STIX Two Text"','600 40px "STIX Two Text"','500 40px "Space Grotesk"','400 20px "Space Mono"'];
 return Promise.all(q.map(f=>document.fonts.load(f,FSAMPLE).catch(()=>{}))).then(()=>{})}
const fonts=()=>{};
function css(s){const c=s.c,st=doc.style,set=(k,v)=>st.setProperty(k,v);
 set('--paper',c.paper);set('--card',c.card);set('--ink',c.ink);set('--pencil',c.pencil);set('--hi',c.hi);set('--hi-ink',c.hiInk);set('--on-hi',c.onHi);set('--ok',c.ok);set('--stage',c.stage);set('--stage2',c.stage2);set('--card-hi',c.cardHi);set('--halo',c.halo);
 for(const [k,h] of [['hi',c.hi],['ok',c.ok],['ink',c.ink],['pencil',c.pencil],['paper',c.paper]])set('--'+k+'-rgb',rgb(h).join(','));
 const fb=`'${s.f.b}','Readex Pro','Segoe UI',Tahoma,sans-serif`;set('--f-body',fb);set('--f-display',`'${s.f.d}',${fb}`);set('--f-mono',`'${s.f.m}','STIX Two Text',${fb}`);set('--dgw',s.f.dg+'em');
 doc.dataset.skin=s.id;if(s.light)doc.dataset.light='1';else delete doc.dataset.light;if(s.pick==='wall')doc.dataset.pick='wall';else delete doc.dataset.pick;
 const m=document.querySelector('meta[name="theme-color"]');if(m)m.content=c.paper}
function engine(s){if(!HAS)return;const b=brand(),fb=`"${s.f.b}","Readex Pro",Tahoma,sans-serif`;
 Object.assign(K.tag,s.tag,{fb,fd:`"${s.f.d}",`+fb,fc:`"${s.f.ch}",`+fb,fm:`"${s.f.m}","STIX Two Text",`+fb});
 Object.assign(K.brand,{title:b.title,teacher:b.teacher,logo:b.logo,batt:b.batt});
 Object.assign(K.sc,{grid:`rgba(${rgb(s.c.ok).join(',')},.14)`,axis:`rgba(${rgb(s.c.pencil).join(',')},.6)`,am:s.c.hiInk,vm:s.c.ok,gal:s.light?'#5B3FD6':'#B9A6FF'});
 K.tag.front=!!s.front;
 K.thumbBg=s.light?hx(s.c.cardHi==='#FFFFFF'?'#EFE9DC':s.c.cardHi):hx(s.id==='madar'?'#1a2545':s.c.cardHi);
 Object.assign(K.base,s.base||{plate:0xc6c9bd,face:0xdcdfd5,foot:0x292d30,ink:'#052046',neg:0x1c1e23,post:0xc49a55,body:0x202c34});if(A.ENV.pal)A.ENV.pal(s.wpal||[0xfcd904,0x3ddc97,0xf2f5fa,0xb58cff,0xff9f43,0x35d4f0]);K.bench=s.world==='orbit'?null:(PAINT[s.world]||null)}

/* ── رسّامو سطح المنضدة لكل عالم (قماش 2048×1024 يغطي 16×8 وحدة) ── */
function strip(x,W,H,o){const B=K.brand;if(o.bg){x.fillStyle=o.bg;x.fillRect(24,H-178,W-48,154)}x.strokeStyle=o.line;x.lineWidth=3;x.beginPath();x.moveTo(24,H-178);x.lineTo(W-24,H-178);x.stroke();
 x.textAlign='right';x.textBaseline='alphabetic';x.fillStyle=o.title;x.font='700 56px '+K.tag.fd;x.fillText(B.title,W-64,H-98);x.fillStyle=o.sub;x.font='500 30px '+K.tag.fd;x.fillText(B.teacher,W-64,H-52);
 x.textAlign='left';x.fillStyle=o.title;x.font='500 44px "Space Grotesk",sans-serif';x.fillText('SPACE EYE',64,H-92);x.fillStyle=o.se||o.sub;x.font='400 22px "Space Mono",monospace';x.fillText('VISION BEYOND ORBIT',66,H-52)}
function grid(x,W,H,a,b,step){for(let i=0;i<=W/step;i++){x.strokeStyle=i%4?a:b;x.lineWidth=i%4?1:2;x.beginPath();x.moveTo(i*step,0);x.lineTo(i*step,H);x.stroke()}for(let i=0;i<=H/step;i++){x.strokeStyle=i%4?a:b;x.lineWidth=i%4?1:2;x.beginPath();x.moveTo(0,i*step);x.lineTo(W,i*step);x.stroke()}}
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function wood(x,W,H,base,dark,light,planks){seed=11;x.fillStyle=base;x.fillRect(0,0,W,H);const ph=H/planks;
 for(let p=0;p<planks;p++){const y0=p*ph;x.fillStyle=`rgba(${p%2?'255,240,210':'90,50,10'},${.035+rnd()*.05})`;x.fillRect(0,y0,W,ph);
  for(let i=0;i<70;i++){const y=y0+rnd()*ph,a=.05+rnd()*.11;x.strokeStyle=rnd()>.5?`rgba(${dark},${a})`:`rgba(${light},${a})`;x.lineWidth=.6+rnd()*1.8;x.beginPath();x.moveTo(0,y);let yy=y;for(let k=1;k<=8;k++){yy+=(rnd()-.5)*5;x.lineTo(k*W/8,yy)}x.stroke()}
  x.strokeStyle=`rgba(${dark},.5)`;x.lineWidth=3;x.beginPath();x.moveTo(0,y0);x.lineTo(W,y0);x.stroke();
  for(let i=0;i<2;i++){const jx=rnd()*W;x.strokeStyle=`rgba(${dark},.42)`;x.lineWidth=2.5;x.beginPath();x.moveTo(jx,y0);x.lineTo(jx,y0+ph);x.stroke()}}}
function plate(x,W,H,bg,ink,rim,rr){const B=K.brand,w=760,h=132,px=W-70-w,py=H-168;x.save();x.shadowColor='rgba(0,0,0,.35)';x.shadowBlur=14;x.shadowOffsetY=5;rr(x,px,py,w,h,22);x.fillStyle=bg;x.fill();x.restore();
 rr(x,px+7,py+7,w-14,h-14,16);x.strokeStyle=rim;x.lineWidth=3;x.stroke();for(const [sx,sy] of [[px+24,py+24],[px+w-24,py+24],[px+24,py+h-24],[px+w-24,py+h-24]]){x.fillStyle=rim;x.beginPath();x.arc(sx,sy,6,0,7);x.fill()}
 x.textAlign='center';x.textBaseline='alphabetic';x.fillStyle=ink;let fs=54;x.font=`700 ${fs}px `+K.tag.fd;while(x.measureText(B.title).width>w-120&&fs>30){fs-=3;x.font=`700 ${fs}px `+K.tag.fd}x.fillText(B.title,px+w/2,py+66);x.font='500 28px '+K.tag.fb;x.globalAlpha=.8;x.fillText(B.teacher,px+w/2,py+108);x.globalAlpha=1;
 x.textAlign='left';x.fillStyle='rgba(40,25,10,.55)';x.font='600 30px "Space Grotesk",sans-serif';x.fillText('SPACE EYE',70,H-70)}
const PAINT={
 /* لوح العمل: سطح فاتح بشبكة سنتيمترية ومسطرة على الحافة، والاسم والشعار بحبر أسود */
 studio(x,W,H,rr){x.fillStyle='#A8AEAC';x.fillRect(0,0,W,H);seed=4;for(let i=0;i<5200;i++){x.fillStyle=rnd()>.5?'rgba(255,255,255,.4)':'rgba(84,96,100,.10)';x.fillRect(rnd()*W,rnd()*H,1+rnd()*2,1+rnd()*2)}
  grid(x,W,H,'rgba(23,22,25,.045)','rgba(23,22,25,.12)',32);x.fillStyle='#171619';for(let i=1;i<64;i++){const h=i%8===0?30:i%4===0?20:11;x.fillRect(i*32-1.5,0,3,h);x.fillRect(i*32-1.5,H-h,3,h)}
  const B=K.brand,pe=document.querySelector('#lg-esam path'),ps=document.querySelector('#lg-se path');x.textAlign='right';x.textBaseline='alphabetic';let X=W-56;
  if(pe&&B.logo==='esam'){x.save();x.translate(W-150,H-138);x.scale(.92,.92);x.fillStyle='rgba(23,22,25,.52)';x.fill(new Path2D(pe.getAttribute('d')));x.restore();X=W-172}
  x.fillStyle='rgba(23,22,25,.52)';x.font='800 50px '+K.tag.fd;x.fillText(B.title,X,H-84);x.font='500 28px '+K.tag.fb;x.fillStyle='rgba(23,22,25,.46)';x.fillText(B.teacher,X,H-46);
  if(ps){x.save();x.translate(56,H-128);x.scale(.86,.86);x.fillStyle='rgba(23,22,25,.52)';x.fill(new Path2D(ps.getAttribute('d')),'evenodd');x.restore()}
  x.textAlign='left';x.fillStyle='#171619';x.font='500 36px "Space Grotesk",sans-serif';x.fillText('SPACE EYE',158,H-70)},
 school(x,W,H,rr){wood(x,W,H,'#D2A86C','92,52,16','255,236,196',8);x.strokeStyle='rgba(70,40,12,.55)';x.lineWidth=10;x.strokeRect(5,5,W-10,H-10);plate(x,W,H,'#F6F1E2','#173C33','#B58A2A',rr)},
 cabinet(x,W,H,rr){wood(x,W,H,'#DDC29A','120,84,44','255,246,224',6);x.strokeStyle='rgba(96,62,28,.5)';x.lineWidth=10;x.strokeRect(5,5,W-10,H-10);plate(x,W,H,'#2B241D','#F4E9D6','#C9A46A',rr)},
 void(x,W,H){x.clearRect(0,0,W,H)},
 paper(x,W,H,rr){const B=K.brand;x.fillStyle='#FFFDF6';x.fillRect(0,0,W,H);grid(x,W,H,'rgba(23,44,71,.055)','rgba(23,44,71,.11)',32);x.strokeStyle='rgba(162,61,42,.55)';x.lineWidth=3;x.beginPath();x.moveTo(W-96,0);x.lineTo(W-96,H);x.stroke();
  x.strokeStyle='#172C47';x.lineWidth=5;x.strokeRect(28,28,W-56,H-56);x.lineWidth=2;x.beginPath();x.moveTo(28,H-150);x.lineTo(W-28,H-150);x.stroke();
  x.textAlign='right';x.fillStyle='#172C47';x.font='700 54px '+K.tag.fd;x.fillText(B.title,W-128,H-82);x.font='500 28px '+K.tag.fb;x.fillStyle='#5A6A80';x.fillText(B.teacher+' · ورقة عمل',W-128,H-46);
  x.textAlign='left';x.fillStyle='#172C47';x.font='500 30px "Space Mono",monospace';x.fillText('SPACE EYE',60,H-70)},
 slate(x,W,H,rr){seed=5;const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#1f4a3c');g.addColorStop(1,'#173a2f');x.fillStyle=g;x.fillRect(0,0,W,H);
  for(let i=0;i<46;i++){x.strokeStyle=`rgba(255,255,255,${.012+rnd()*.03})`;x.lineWidth=18+rnd()*70;x.lineCap='round';x.beginPath();const y=rnd()*H,sx=rnd()*W;x.moveTo(sx,y);x.lineTo(sx+200+rnd()*700,y+(rnd()-.5)*90);x.stroke()}
  x.setLineDash([3,7]);grid(x,W,H,'rgba(244,241,230,.07)','rgba(244,241,230,.16)',32);x.setLineDash([]);x.strokeStyle='rgba(244,241,230,.72)';x.lineWidth=5;rr(x,26,26,W-52,H-52,26);x.stroke();
  strip(x,W,H,{bg:null,line:'rgba(255,210,87,.85)',title:'#F4F1E6',sub:'#FFD257',se:'#9BE3D0'})},
 blueprint(x,W,H,rr){const B=K.brand;x.fillStyle='#16395C';x.fillRect(0,0,W,H);const g=x.createRadialGradient(W/2,H*.45,80,W/2,H*.45,W*.66);g.addColorStop(0,'rgba(60,120,180,.35)');g.addColorStop(1,'rgba(8,24,44,.45)');x.fillStyle=g;x.fillRect(0,0,W,H);
  grid(x,W,H,'rgba(243,248,252,.09)','rgba(243,248,252,.24)',32);x.strokeStyle='rgba(243,248,252,.85)';x.lineWidth=4;x.strokeRect(30,30,W-60,H-60);x.lineWidth=2;x.strokeRect(42,42,W-84,H-84);
  const bw=820,bh=150,bx=W-42-bw,by=H-42-bh;x.fillStyle='rgba(11,28,48,.86)';x.fillRect(bx,by,bw,bh);x.strokeStyle='rgba(243,248,252,.85)';x.lineWidth=3;x.strokeRect(bx,by,bw,bh);x.beginPath();x.moveTo(bx,by+92);x.lineTo(bx+bw,by+92);x.moveTo(bx+250,by+92);x.lineTo(bx+250,by+bh);x.stroke();
  x.textAlign='right';x.fillStyle='#F3F8FC';let fs=52;x.font=`700 ${fs}px `+K.tag.fd;while(x.measureText(B.title).width>bw-50&&fs>30){fs-=3;x.font=`700 ${fs}px `+K.tag.fd}x.fillText(B.title,bx+bw-24,by+64);x.font='500 26px '+K.tag.fb;x.fillStyle='#FFD257';x.fillText(B.teacher,bx+bw-24,by+bh-18);
  x.textAlign='left';x.fillStyle='#69D8EF';x.font='500 24px "Space Mono",monospace';x.fillText('SCALE 1 : 1',bx+22,by+bh-18);x.fillStyle='#F3F8FC';x.font='500 40px "Space Grotesk",sans-serif';x.fillText('SPACE EYE',70,H-72)},
 neon(x,W,H,rr){x.fillStyle='#0B0718';x.fillRect(0,0,W,H);const g=x.createRadialGradient(W/2,H*.5,60,W/2,H*.5,W*.6);g.addColorStop(0,'rgba(120,40,190,.38)');g.addColorStop(1,'rgba(6,3,14,0)');x.fillStyle=g;x.fillRect(0,0,W,H);
  grid(x,W,H,'rgba(77,243,255,.07)','rgba(255,79,216,.26)',32);x.shadowColor='#FF4FD8';x.shadowBlur=26;x.strokeStyle='#FF4FD8';x.lineWidth=5;rr(x,26,26,W-52,H-52,34);x.stroke();x.shadowBlur=0;
  strip(x,W,H,{bg:'rgba(10,6,22,.78)',line:'#4DF3FF',title:'#F4F0FF',sub:'#FF7BE2',se:'#4DF3FF'})}
};

/* ═════ العوالم ثلاثية الأبعاد ═════ */
const T=HAS?THREE:null,WG={},WD={};let cur=null,boardC,boardT,boardKey='',wallItems=[],lastWall=null;
const ctex=(w,h,draw,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep[0],rep[1])}return t};
const LC=h=>new T.Color(h).convertSRGBToLinear(),lin=o=>{if(typeof o.color==='number')o.color=LC(o.color);return o},std=o=>new T.MeshStandardMaterial(lin(o)),bas=o=>new T.MeshBasicMaterial(lin(o));
const bx=(w,h,d,m,x,y,z,sh)=>{const k=new T.Mesh(new T.BoxGeometry(w,h,d),m);k.position.set(x,y,z);k.receiveShadow=true;k.castShadow=!!sh;return k};
const pln=(w,h,m,x,y,z,rx)=>{const k=new T.Mesh(new T.PlaneGeometry(w,h),m);k.position.set(x,y,z);if(rx)k.rotation.x=rx;k.receiveShadow=true;return k};
const BASE={table:1,space:1,bg:0x070b18,hemi:[0xbcd0ff,0x0a0e1c,.38],sun:[0xfff2d8,1.75,[6,13,7]],rim:[0x00d9ff,.55],exp:1.08,side:[0x0a0e1c,.4,.3],top:[.55,.12],trim:[0xfcd904,.9,1],under:[1,0xffffff],cam:{dist:1,elev:0,ty:0},hover:0};
const CFG={orbit:{},
 studio:{space:0,env:'studio',bg:0xaeb9bd,hemi:[0xffffff,0xcfd6d8,.2],topEnv:.22,sun:[0xfff6e6,1.85,[5.5,13,7.5]],rim:[0xffffff,.22],exp:.98,side:[0x171619,.5,.1],top:[.9,0],trim:[0,0,0],under:[0],cam:{dist:1,elev:-3,ty:.1,fit:1}},
 school:{space:0,bg:0xe9e2d0,hemi:[0xffffff,0xa39579,.82],sun:[0xfff3dc,1.25,[-7,14,9]],rim:[0xfff0d0,.12],exp:1,side:[0x7a5230,.75,0],top:[.62,.02],trim:[0,0,0],under:[0],cam:{dist:1.06,elev:12,ty:1.5}},
 cabinet:{space:0,bg:0xe6dccb,hemi:[0xffffff,0xa89a84,.86],sun:[0xfff6e6,1.15,[6,14,10]],rim:[0xfff0d0,.1],exp:1,side:[0x8a6a44,.75,0],top:[.6,.02],trim:[0,0,0],under:[0],cam:{dist:1.08,elev:10,ty:2.2}},
 void:{table:0,space:0,bg:0x060f1e,hemi:[0x9fc4ff,0x050a18,.55],sun:[0xe4ecff,1.25,[5,12,8]],rim:[0x5ee6c8,.8],exp:1.1,under:[0],cam:{dist:1,elev:0,ty:0},hover:.42},
 paper:{space:0,bg:0xe9e2cd,hemi:[0xffffff,0xd8cfb8,.95],sun:[0xffffff,.85,[3,14,6]],rim:[0xffffff,.05],exp:1,side:[0xe9e2cc,.9,0],top:[.92,0],trim:[0,0,0],under:[0]},
 slate:{space:0,bg:0x16302a,hemi:[0xdfeee6,0x08120f,.5],sun:[0xfff6e0,1.5,[6,13,7]],rim:[0x9be3d0,.3],side:[0x5a3b1e,.7,0],top:[.9,0],trim:[0xffd257,.25,1],under:[0]},
 blueprint:{space:0,bg:0x0b1c30,hemi:[0xcfe4ff,0x07101c,.48],sun:[0xf2f8ff,1.5,[6,13,7]],rim:[0x69d8ef,.5],side:[0x0b1c30,.5,.2],top:[.7,.05],trim:[0xf3f8fc,.55,1],under:[1,0x69d8ef]},
 neon:{space:1,bg:0x07040f,hemi:[0xc9b8ff,0x08040f,.36],sun:[0xf0e6ff,1.45,[6,13,7]],rim:[0xff4fd8,.9],side:[0x0b0718,.25,.6],top:[.28,.35],trim:[0xff4fd8,1.6,1],under:[1,0xff4fd8]}};
function tiles(x,W,H){x.fillStyle='#DDE6DF';x.fillRect(0,0,W,H);for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=`rgba(255,255,255,${.06+((i*3+j*5)%4)*.035})`;x.fillRect(i*W/4+3,j*H/4+3,W/4-6,H/4-6)}x.strokeStyle='#B7C3BB';x.lineWidth=5;for(let i=0;i<=4;i++){x.beginPath();x.moveTo(i*W/4,0);x.lineTo(i*W/4,H);x.moveTo(0,i*H/4);x.lineTo(W,i*H/4);x.stroke()}}
function floorTex(c1,c2){return ctex(256,256,(x,W,H)=>{seed=3;x.fillStyle=c1;x.fillRect(0,0,W,H);for(let i=0;i<900;i++){x.fillStyle=`rgba(${rnd()>.5?'255,255,255':'60,50,40'},${.04+rnd()*.07})`;x.fillRect(rnd()*W,rnd()*H,1+rnd()*2.5,1+rnd()*2.5)}x.strokeStyle=c2;x.lineWidth=3;x.strokeRect(0,0,W,H)},[14,12])}
function doors(col,line,knob,n){return ctex(1024,256,(x,W,H)=>{x.fillStyle=col;x.fillRect(0,0,W,H);const w=W/n;for(let i=0;i<n;i++){x.strokeStyle=line;x.lineWidth=5;x.strokeRect(i*w+12,16,w-24,H-40);x.strokeStyle='rgba(255,255,255,.1)';x.lineWidth=2;x.strokeRect(i*w+26,30,w-52,H-68);x.fillStyle=knob;x.beginPath();x.arc(i*w+(i%2?40:w-40),H/2,9,0,7);x.fill()}x.fillStyle='rgba(0,0,0,.28)';x.fillRect(0,H-22,W,22)})}
function room(g,o){ /* أرضية وجدار خلفي وهيكل منضدة حقيقية تحت اللوح */
 g.add(pln(90,70,std({map:floorTex(o.floor,o.grout),roughness:.85}),0,-3.3,6,-Math.PI/2));
 g.add(pln(90,26,std({color:o.wall,roughness:.95}),0,9.7,-5.3));
 if(o.tile){g.add(pln(90,o.tile+3.3,std({map:ctex(256,256,tiles,[36,Math.round((o.tile+3.3)/1.25)]),roughness:.35}),0,(o.tile-3.3)/2,-5.28));g.add(bx(90,.16,.12,std({color:o.rail,roughness:.6}),0,o.tile+.05,-5.22))}
 const body=std({map:doors(o.body,o.bodyLine,o.knob,6),roughness:.7});g.add(bx(15.3,2.75,7.3,[std({color:o.bodySide,roughness:.75}),std({color:o.bodySide,roughness:.75}),std({color:o.bodySide}),std({color:o.bodySide}),body,std({color:o.bodySide})],0,-1.78,.8,1));
 g.add(bx(15.5,.22,7.5,std({color:0x2a2622,roughness:.8}),0,-3.19,.8))}
function chalk(x,txt,X,Y,font,col,align){x.font=font;x.textAlign=align;x.textBaseline='alphabetic';x.fillStyle=col;x.globalAlpha=.3;x.fillText(txt,X+2,Y+2);x.globalAlpha=.95;x.fillText(txt,X,Y);x.globalAlpha=1}
/* رسم صيغة على القماش بأسلوب الكتاب: الرموز مائلة والأدلّة منخفضة */
function fxTokens(s){const out=[],re=/\b(sin|cos|tan|ln|log|max|min)\b|_\{?([A-Za-z0-9]+)\}?|\^\(([^()]*(?:\([^()]*\)[^()]*)*)\)|([₀-₉]+)|([A-Za-z\u03B1-\u03C9\u03D5\u2113])|([\s\S])/g;let m;
 while((m=re.exec(s))){if(m[1])out.push({t:m[1]});else if(m[2])out.push({t:m[2],it:m[2].length===1&&/[A-Za-z]/.test(m[2]),l:-1});else if(m[3])fxTokens(m[3]).forEach(q=>out.push(Object.assign(q,{l:1})));else if(m[4])out.push({t:[...m[4]].map(c=>'₀₁₂₃₄₅₆₇₈₉'.indexOf(c)).join(''),l:-1});else if(m[5])out.push({t:m[5],it:1});else out.push({t:m[6]})}return out}
function drawFX(x,s,X,Y,size,col,align){const T2=fxTokens(s),f=q=>`${q.it?'italic ':''}600 ${Math.round(size*(q.l?.66:1))}px "STIX Two Text",${K.tag.fm}`;let w=0;for(const q of T2){x.font=f(q);q.w=x.measureText(q.t).width;w+=q.w}
 let px=align==='right'?X-w:align==='center'?X-w/2:X;x.textAlign='left';x.textBaseline='alphabetic';x.fillStyle=col;for(const q of T2){x.font=f(q);const y=Y+(q.l<0?size*.2:q.l>0?-size*.4:0);x.globalAlpha=.3;x.fillText(q.t,px+2,y+2);x.globalAlpha=.95;x.fillText(q.t,px,y);px+=q.w}x.globalAlpha=1}
function boardRows(){const out=[];let ni={am:0,vm:0,gal:0};const P=A.parts,cnt={};P.forEach(p=>{cnt[p.t]=(cnt[p.t]||0)+1});
 for(const p of P){if(p.t!=='am'&&p.t!=='vm'&&p.t!=='gal')continue;const k=++ni[p.t],sym=(p.t==='vm'?'V':'I')+(p.t==='gal'?'ᴳ':'')+(cnt[p.t]>1?['₁','₂','₃','₄'][k-1]||'':'');let v=A.TY[p.t].val(p);if(p.bad)v='—';out.push(sym+' = '+v.replace(/^-/,'−'));if(out.length>=3)break}return out}
function paintBoard(force){if(!boardC||!B3.ms)return;const m=B3.ms,rows=doc.dataset.rd==='stage'?[]:boardRows(),key=m.id+'|'+rows.join('|')+'|'+K.brand.title+'|'+K.tag.fc;if(!force&&key===boardKey)return;boardKey=key;
 const x=boardC.getContext('2d'),W=boardC.width,H=boardC.height;seed=9;const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#21503f');g.addColorStop(1,'#183c30');x.fillStyle=g;x.fillRect(0,0,W,H);
 for(let i=0;i<34;i++){x.strokeStyle=`rgba(255,255,255,${.012+rnd()*.028})`;x.lineWidth=20+rnd()*60;x.lineCap='round';x.beginPath();const y=rnd()*H,sx=rnd()*W;x.moveTo(sx,y);x.lineTo(sx+240+rnd()*700,y+(rnd()-.5)*70);x.stroke()}
 const fb=K.tag.fc,fm=K.tag.fm;chalk(x,m.n||'',W-70,124,'700 104px '+fb,'#F6F3E7','right');
 x.strokeStyle='rgba(246,243,231,.75)';x.lineWidth=5;x.lineCap='round';x.beginPath();x.moveTo(W-70,156);x.lineTo(W-70-Math.min(1000,x.measureText(m.n||'').width),156);x.stroke();
 const law=m.law||'';if(/[=∝]/.test(law)&&!/[\u0600-\u06FF]/.test(law)){x.direction='ltr';drawFX(x,law,W-70,296,law.length>24?68:law.length>16?86:104,'#FFD86B','right');x.direction='inherit'}else chalk(x,law,W-70,286,'700 '+(law.length>30?60:72)+'px '+fb,'#FFD86B','right');
 if(rows.length){chalk(x,'القراءة الآن',70,84,'700 52px '+fb,'rgba(246,243,231,.8)','left');x.direction='ltr';const rf=rows.length>2?92:112;rows.forEach((r,i)=>chalk(x,r,70,(rows.length>2?184:206)+i*(rows.length>2?112:136),'600 '+rf+'px '+fm,i?'#F6F3E7':'#9BE8D4','left'));x.direction='inherit'}
 chalk(x,K.brand.title,W-70,H-40,'400 46px '+fb,'rgba(246,243,231,.72)','right');boardT.needsUpdate=true}
const WB={
 /* خلفية تصوير بلا زوايا: أصفر الشعار نفسه لا يمسّه ضوء ولا معالجة لون، وتحت المنضدة ظلّها فقط */
 studio(g){const sky=ctex(8,512,(x,W,H)=>{const q=x.createLinearGradient(0,0,0,H);q.addColorStop(0,'#C6CFD1');q.addColorStop(.3,'#BDC7CA');q.addColorStop(.5,'#B1BCC0');q.addColorStop(.62,'#A3AFB3');q.addColorStop(1,'#93A0A5');x.fillStyle=q;x.fillRect(0,0,W,H)}),dm=bas({map:sky,side:T.BackSide,depthWrite:false,fog:false});dm.toneMapped=false;g.add(new T.Mesh(new T.SphereGeometry(150,32,24),dm));
  const sh=ctex(512,320,(x,W,H)=>{const q=x.createRadialGradient(W/2,H/2,10,W/2,H/2,W/2);q.addColorStop(0,'rgba(28,38,44,.5)');q.addColorStop(.55,'rgba(40,52,58,.26)');q.addColorStop(1,'rgba(60,72,78,0)');x.fillStyle=q;x.scale(1,H/W);x.fillRect(0,0,W,W)}),m=bas({map:sh,transparent:true,depthWrite:false});m.toneMapped=false;const p=pln(30,17,m,0,-2.6,1.6,-Math.PI/2);p.receiveShadow=false;g.add(p);
  const k=std({color:0x171619,roughness:.55,metalness:.1});for(const X of[-6.2,6.2])g.add(bx(.5,2.2,6.6,k,X,-1.5,.8));g.add(bx(16.06,.07,8.06,std({color:0xd8b43c,roughness:.6}),0,-.43,.8))},
 school(g){room(g,{floor:'#CFC8B6',grout:'rgba(120,110,95,.5)',wall:0xEEE8D9,tile:.72,rail:0x8b6238,body:'#3F6A5E',bodyLine:'rgba(15,40,34,.6)',knob:'#D8C08A',bodySide:0x35594f});
  const fr=std({color:0x8b6238,roughness:.6});g.add(bx(12.8,3.6,.14,fr,0,2.78,-5.16));boardC=document.createElement('canvas');boardC.width=2048;boardC.height=528;boardT=new T.CanvasTexture(boardC);boardT.encoding=T.sRGBEncoding;boardT.anisotropy=8;
  g.add(pln(12.4,3.2,std({map:boardT,roughness:.95}),0,2.78,-5.08));g.add(bx(12.4,.09,.3,fr,0,1.1,-4.98));for(const [cx,c] of [[-4.6,0xf6f3e7],[-4.1,0xffd86b],[4.9,0x9be8d4]])g.add(bx(.42,.07,.07,std({color:c,roughness:.9}),cx,1.18,-4.95));
  /* ملصق بادئات الوحدات: ما يسأل عنه الطالب كل درس */
  g.add(pln(3.5,3.5,std({map:ctex(512,512,(x,W,H)=>{x.fillStyle='#FBF7EC';x.fillRect(0,0,W,H);x.strokeStyle='#14736A';x.lineWidth=10;x.strokeRect(10,10,W-20,H-20);x.fillStyle='#142D2B';x.textAlign='center';x.font='700 54px '+K.tag.fb;x.fillText('بادئات الوحدات',W/2,86);x.direction='ltr';x.font='600 50px '+K.tag.fm;x.textAlign='left';[['k','10³'],['m','10⁻³'],['µ','10⁻⁶'],['n','10⁻⁹'],['p','10⁻¹²']].forEach(([a,b],i)=>{x.fillStyle='#8A5200';x.fillText(a,120,176+i*72);x.fillStyle='#142D2B';x.fillText('= '+b,200,176+i*72)})}),roughness:.8}),-9.6,2.9,-5.26));
  /* نافذة: مصدر ضوء النهار */
  const wf=std({color:0xf4efe2,roughness:.6});g.add(bx(4.2,4.4,.12,wf,10.2,3.3,-5.22));g.add(pln(3.8,4,bas({map:ctex(64,128,(x,W,H)=>{const q=x.createLinearGradient(0,0,0,H);q.addColorStop(0,'#BFE3F7');q.addColorStop(.7,'#E9F6FD');q.addColorStop(1,'#F5F1DE');x.fillStyle=q;x.fillRect(0,0,W,H)})}),10.2,3.3,-5.15));g.add(bx(.1,4,.06,wf,10.2,3.3,-5.12),bx(3.8,.1,.06,wf,10.2,3.3,-5.12))},
 cabinet(g){room(g,{floor:'#C9BBA4',grout:'rgba(110,90,70,.45)',wall:0xEFE6D6,tile:0,rail:0,body:'#C7A77A',bodyLine:'rgba(80,52,24,.55)',knob:'#3A2E24',bodySide:0xb8966a});
  const birch=std({map:ctex(512,256,(x,W,H)=>wood(x,W,H,'#DCC39A','120,84,44','255,246,224',3),[3,1]),roughness:.7}),dark=std({color:0x9c7b52,roughness:.75}),back=std({color:0xf3ead9,roughness:.9});
  const SH=[1.45,3.07,4.69],Z=-4.2,SC=.8,DX=2.15;g.add(bx(17.8,5.3,.14,back,0,3.75,-4.95));g.add(bx(.2,5.5,1.5,dark,-9,3.75,Z),bx(.2,5.5,1.5,dark,9,3.75,Z),bx(18.2,.2,1.6,dark,0,6.5,Z));
  const ROWS=[['bat','sw','res','lamp','am','vm','cap','ind'],['psu','ac','rheo','pcap','led','dio','fuse','gal'],['gen','motor','neon','mag','core','compass']];wallItems=[];
  ROWS.forEach((row,r)=>{const y=SH[r];g.add(bx(17.8,.13,1.42,birch,0,y-.065,Z));
   row.forEach((t,i)=>{if(!A.TY[t])return;const X=(row.length-1)/2*DX-i*DX,p={t,closed:true,bad:false,wall:true};for(const k in A.TY[t].vars)p[k]=A.TY[t].vars[k][0];const d=A.build(p);p.sp.visible=false;p.fr.visible=false;d.scale.setScalar(SC);d.position.set(X,y,Z+.1);d.traverse(o=>{o.castShadow=false});g.add(d);
    const nm=A.DN[t]||A.TY[t].n;wallItems.push({t,g:d,p,x:X,y,z:Z+.1,pop:0,n:nm,sc:SC});
    g.add(pln(1.96,.5,bas({map:ctex(392,100,(x,W,H)=>{x.fillStyle='#F8F2E7';x.fillRect(0,0,W,H);x.fillStyle='rgba(150,60,37,.16)';x.fillRect(0,0,W,H);x.fillStyle='#28221C';x.textAlign='center';x.textBaseline='middle';let fs=56;x.font=`700 ${fs}px `+K.tag.fd;while(x.measureText(nm).width>W-24&&fs>30){fs-=3;x.font=`700 ${fs}px `+K.tag.fd}x.fillText(nm,W/2,H/2+3)})}),X,y-.38,Z+.74))})})},
 void(g){const sky=ctex(8,256,(x,W,H)=>{const q=x.createLinearGradient(0,0,0,H);q.addColorStop(0,'#030812');q.addColorStop(.5,'#0b1f3d');q.addColorStop(.62,'#0f2b52');q.addColorStop(1,'#030812');x.fillStyle=q;x.fillRect(0,0,W,H)});g.add(new T.Mesh(new T.SphereGeometry(150,24,16),bas({map:sky,side:T.BackSide,depthWrite:false,fog:false})));
  const n=420,sp=new Float32Array(n*3);seed=21;for(let i=0;i<n;i++){const u=rnd()*2-1,a=rnd()*6.283,q=Math.sqrt(1-u*u);sp[i*3]=130*q*Math.cos(a);sp[i*3+1]=130*u;sp[i*3+2]=130*q*Math.sin(a)}const sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(sp,3));g.add(new T.Points(sg,new T.PointsMaterial({color:LC(0xbfd4ff),size:1.5,sizeAttenuation:false,transparent:true,opacity:.55,depthWrite:false})));
  const dots=ctex(1024,512,(x,W,H)=>{x.clearRect(0,0,W,H);for(let i=0;i<=40;i++)for(let j=0;j<=20;j++){const X=i*W/40,Y=j*H/20,d=Math.hypot((X-W/2)/(W/2),(Y-H/2)/(H/2)),a=Math.max(0,1-d*d)*(i%4===0&&j%4===0?.95:.42);if(a<=0)continue;x.fillStyle=`rgba(${i%4===0&&j%4===0?'94,230,200':'159,196,255'},${a})`;x.beginPath();x.arc(X,Y,i%4===0&&j%4===0?3.4:2,0,7);x.fill()}});
  const gp=pln(40,20,bas({map:dots,transparent:true,depthWrite:false}),0,-.01,.8,-Math.PI/2);gp.receiveShadow=false;g.add(gp);
  WD.blob=ctex(128,128,(x,W,H)=>{const q=x.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(94,230,200,.5)');q.addColorStop(.5,'rgba(94,230,200,.16)');q.addColorStop(1,'rgba(94,230,200,0)');x.fillStyle=q;x.fillRect(0,0,W,H)})},
 paper(g){g.add(pln(90,70,std({map:ctex(512,256,(x,W,H)=>wood(x,W,H,'#B99468','80,48,18','255,236,200',4),[5,6]),roughness:.8}),0,-.42,6,-Math.PI/2))}
};
function setWorld(id){if(!HAS||!ST.up)return;const E=A.ENV,c=Object.assign({},BASE,CFG[id]||{}),sc=A.scene;
 for(const k in WG)WG[k].visible=false;if(WB[id]){if(!WG[id]){WG[id]=new T.Group();WB[id](WG[id]);sc.add(WG[id])}WG[id].visible=true}
 if(E.env)E.env(c.env||null);E.table.visible=!!c.table;E.space.visible=!!c.space;sc.background=LC(c.bg);
 E.hemi.color.setHex(c.hemi[0]);E.hemi.groundColor.setHex(c.hemi[1]);E.hemi.intensity=c.hemi[2];E.sun.color.setHex(c.sun[0]);E.sun.intensity=c.sun[1];E.sun.position.set(...c.sun[2]);E.rim.color.copy(LC(c.rim[0]));E.rim.intensity=c.rim[1];A.ren.toneMappingExposure=c.exp;
 E.sideM.color.copy(LC(c.side[0]));E.sideM.roughness=c.side[1];E.sideM.metalness=c.side[2];E.topM.envMapIntensity=c.topEnv||1;E.topM.roughness=c.top[0];E.topM.metalness=c.top[1];
 if(E.ghost)E.ghost.material.color.copy(LC(id==='studio'?0x171619:0xffffff));E.trim.visible=!!c.trim[2];if(c.trim[2]){E.trim.color.copy(LC(c.trim[0]));E.trim.emissive.copy(LC(c.trim[0]));E.trim.emissiveIntensity=c.trim[1]}
 E.under.visible=!!c.under[0];if(c.under[0])E.under.material.color.copy(LC(c.under[1]));
 const nb=S[ST.id].light?T.NormalBlending:T.AdditiveBlending;if(E.selRing&&E.selRing.material.blending!==nb){E.selRing.material.blending=nb;E.selRing.material.needsUpdate=true}Object.assign(K.cam,{fit:0},c.cam);K.hover=c.hover;A.TG.y=c.cam.ty;A.ctl.target.y=c.cam.ty;cur=id;boardKey='';if(A.space)setSky(true);
 A.paintBench();A.relabel();A.resize();A.goHome();if(id==='school')paintBoard(true)}

/* الفضاء: تختفي المنضدة وغرفتها، ويبقى فراغ هادئ بلون المظهر (المظاهر الداكنة تبقى على سمائها) */
let SKY3=null;function setSky(v){if(!HAS)return;const E=A.ENV,L=S[ST.id].light;if(SKY3)SKY3.visible=false;if(!v){setWorld(cur);return}
 for(const k in WG)WG[k].visible=false;E.table.visible=false;E.under.visible=false;K.hover=0;E.space.visible=!L;if(L){if(!SKY3){const m=bas({map:ctex(8,512,(x,W,H)=>{const q=x.createLinearGradient(0,0,0,H);q.addColorStop(0,'#CBD3D5');q.addColorStop(.42,'#BCC6C9');q.addColorStop(.62,'#AEB9BD');q.addColorStop(1,'#97A3A8');x.fillStyle=q;x.fillRect(0,0,W,H)}),side:T.BackSide,depthWrite:false,fog:false});m.toneMapped=false;SKY3=new T.Mesh(new T.SphereGeometry(150,32,24),m);A.scene.add(SKY3)}SKY3.visible=true}}
/* ═════ من الجهاز إلى الرمز: الدائرة نفسها برموز الكتاب ═════ */
const SYT={},SKT=Object.assign({},K.tag);
function symTex(t){if(SYT[t])return SYT[t];return SYT[t]=ctex(800,480,x=>{x.scale(20,20);x.lineCap=x.lineJoin='round';x.strokeStyle=x.fillStyle='#fff';const s=A.ICON[t]||'';x.lineWidth=1.7;
  s.replace(/<path d="([^"]+)"(?: stroke-width="([\d.]+)")?\/>/g,(m,d,w)=>{x.lineWidth=w?+w*1.1:1.7;x.stroke(new Path2D(d));x.lineWidth=1.7});
  s.replace(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"\/>/g,(m,a,b,r)=>{x.beginPath();x.arc(+a,+b,+r,0,7);x.stroke()});
  s.replace(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" rx="([\d.]+)"\/>/g,(m,a,b,c,d,r)=>{x.beginPath();x.rect(+a,+b,+c,+d);x.stroke()});
  s.replace(/<text x="([\d.]+)" y="([\d.]+)">(.)<\/text>/g,(m,a,b,c)=>{x.font='700 10px "Space Grotesk",Arial,sans-serif';x.textAlign='center';x.fillText(c,+a,+b)});
  for(const cx of [4,36]){x.beginPath();x.arc(cx,12,1.25,0,7);x.fill()}if(t==='am'||t==='vm'||t==='gal'){x.font='700 7px "Space Grotesk",Arial,sans-serif';x.textAlign='center';x.fillText('+',4,7)}})}
function symPart(p){if(p.sy||A.TY[p.t].noterm||p.t==='jn')return;const g=p.g,body=new T.Group();[...g.children].forEach(o=>{if(o.isSprite||o===p.fr||o.userData.term)return;body.add(o)});g.add(body);p.bodyG=body;
 const m=bas({map:symTex(p.t==='sw'&&p.closed?'swc':p.t),transparent:true,depthWrite:false,opacity:0}),s=new T.Mesh(new T.PlaneGeometry(2,1.2),m);s.rotation.x=-Math.PI/2;s.position.set(0,.03,.42);s.renderOrder=2;s.userData.part=p;s.visible=false;g.add(s);p.sy=s}
const inkCol=()=>LC(hx(S[ST.id].c.ink));
let Elbow=null;
function elbow(a,e,b){if(!Elbow){Elbow=class extends T.Curve{constructor(a,e,b){super();this.a=a;this.e=e;this.b=b;this.d1=e.clone().sub(a).normalize();this.d2=b.clone().sub(e).normalize();this.dm=this.d1.clone().add(this.d2).normalize()}
  getPoint(t,o){o=o||new T.Vector3();return t<.5?o.lerpVectors(this.a,this.e,t*2):o.lerpVectors(this.e,this.b,t*2-1)}getPointAt(u,o){return this.getPoint(u,o)}
  getTangent(t,o){o=o||new T.Vector3();return o.copy(Math.abs(t-.5)<1e-4?this.dm:t<.5?this.d1:this.d2)}getTangentAt(u,o){return this.getTangent(u,o)}getLength(){return this.a.distanceTo(this.e)+this.e.distanceTo(this.b)}}}
 return new Elbow(a,e,b)}
/* برموز الكتاب: السلك يتبع المسار المرتّب نفسه الذي يدور حول القطع، فلا يمر خط فوق رمز ولا يبدو طرفان مقصورين */
/* أسلاك رمز الدائرة: موجّه المخطط نفسه على أماكن القطع الحالية، فلا يمر سلك من رمز ولا من اسمه، والتقاطع بقوس عبور */
let SYR={k:'',m:new Map()};
function symKey(){const P=A.parts;return JSON.stringify([P.map(p=>[p.t,+p.tx.toFixed(2),+p.tz.toFixed(2),+(p.rot||0).toFixed(2)]),A.wires.map(w=>[P.indexOf(w.a.p),w.a.i,P.indexOf(w.b2.p),w.b2.i])])}
function symRoute(k){const P=A.parts,W=A.wires,m=new Map(),R=typeof TU!=='undefined'&&TU&&TU.rout?TU.rout(P.map(p=>{const j=p.t==='jn',n=A.TY[p.t].noterm;return {t:p.t,r:p.rot||0,x:p.tx+(j||n?0:Math.sin(p.rot||0)*.42),z:p.tz+(j||n?0:Math.cos(p.rot||0)*.42)-.42}}),W.map(w=>[P.indexOf(w.a.p),w.a.i,P.indexOf(w.b2.p),w.b2.i]),1):[];
 W.forEach((w,i)=>{if(R[i])m.set(w,{p:R[i].p.map(q=>[q[0],q[1]+.42]),x:R[i].x.map(q=>[q[0],q[1]+.42])})});symDots((R.d||[]).map(q=>[q[0],q[1]+.42]));SYR={k,m}}
let SDG=null;function symDots(L){const sc=A.wires[0]&&A.wires[0].m.parent;if(!sc)return;if(!SDG){SDG=new T.Group();SDG.g=new T.CircleGeometry(.085,20);SDG.m=new T.MeshBasicMaterial({color:0});sc.add(SDG)}SDG.m.color.copy(inkCol());while(SDG.children.length)SDG.remove(SDG.children[0]);for(const q of L){const d=new T.Mesh(SDG.g,SDG.m);d.rotation.x=-Math.PI/2;d.position.set(q[0],K.hover+.12,q[1]);SDG.add(d)}SDG.visible=ST.sym}
function flatWire(Aw,Bw,w){const y=K.hover+.06,a=new T.Vector3(Aw.x,y,Aw.z),b=new T.Vector3(Bw.x,y,Bw.z),P=A.parts,sr=w&&!w.a.p.mv&&!w.b2.p.mv&&SYR.k===symKey()&&SYR.m.get(w);if(sr){const Q=sr.p.map(q=>q.slice()),n=Q.length-1;if(n>1){if(ab(Q[0][1]-Q[1][1])<.01)Q[1][1]=Aw.z;else Q[1][0]=Aw.x;if(ab(Q[n][1]-Q[n-1][1])<.01)Q[n-1][1]=Bw.z;else Q[n-1][0]=Bw.x}Q[0]=[Aw.x,Aw.z];Q[n]=[Bw.x,Bw.z];/* قوس عبور فوق السلك الآخر، كرسم الكتاب */const O=[Q[0]],r=.13;for(let i=1;i<=n;i++){const a=Q[i-1],b=Q[i],h=ab(a[1]-b[1])<ab(a[0]-b[0]),L=sr.x.filter(c=>h?ab(c[1]-a[1])<.1&&c[0]>Math.min(a[0],b[0])&&c[0]<Math.max(a[0],b[0]):ab(c[0]-a[0])<.1&&c[1]>Math.min(a[1],b[1])&&c[1]<Math.max(a[1],b[1])).sort((u,v)=>h?(u[0]-v[0])*(b[0]-a[0]):(u[1]-v[1])*(b[1]-a[1]));
  for(const c of L){const s=Math.sign(h?b[0]-a[0]:b[1]-a[1]);for(let k=0;k<=4;k++){const t=Math.PI*k/4,u=-Math.cos(t)*r*s,v=Math.sin(t)*r;O.push(h?[c[0]+u,a[1]-v]:[a[0]+v,c[1]+u])}}O.push(b)}
 const c=A.lay(O,y,y,false,null);return {c,n:Math.min(240,c.points.length*2),r:.034}}if(w&&w.P&&w.P.length>1){const Q=w.P.slice();Q[0]=[Aw.x,Aw.z];Q[Q.length-1]=[Bw.x,Bw.z];const c=A.lay(Q,y,y,false,null);return {c,n:Math.min(240,c.points.length*2),r:.034}}const hit=(p,q)=>{let n=0;for(const k of P){if(A.TY[k.t].noterm)continue;const cx=k.tx,cz=k.tz+(Math.abs(Math.cos(k.rot))>.5?.42*Math.sign(Math.cos(k.rot)):0),hw=Math.abs(Math.cos(k.rot))>.5?.62:.5,hz=Math.abs(Math.cos(k.rot))>.5?.5:.62;
    const x0=Math.min(p.x,q.x),x1=Math.max(p.x,q.x),z0=Math.min(p.z,q.z),z1=Math.max(p.z,q.z);if(x1>cx-hw&&x0<cx+hw&&z1>cz-hz&&z0<cz+hz)n++}return n};
 if(ab(a.x-b.x)<.2||ab(a.z-b.z)<.2){const c=new T.LineCurve3(a,b);return {c,n:2,r:.034}}
 const e1=new T.Vector3(b.x,y,a.z),e2=new T.Vector3(a.x,y,b.z),s1=hit(a,e1)+hit(e1,b),s2=hit(a,e2)+hit(e2,b),e=s2<s1?e2:e1;return {c:elbow(a,e,b),n:2,r:.034}}
function symApply(){if(!HAS)return;const on=ST.sym,ink=inkCol(),hi=LC(hx(S[ST.id].c.hi));
 Object.assign(K.tag,on?{bg:'rgba(0,0,0,0)',line:'rgba(0,0,0,0)',name:S[ST.id].c.ink,val:S[ST.id].c.ink,meter:S[ST.id].c.ink}:Object.assign({name:SKT.name,val:SKT.val,meter:SKT.meter},S[ST.id].tag));
 for(const p of A.parts){if(A.TY[p.t].noterm)continue;if(on)symPart(p);if(!p.sy)continue;p.sy.visible=on;p.sy.material.opacity=on?1:0;p.sy.material.color.copy(ink);p.bodyG.visible=!on;p.symOn=on;p.ls=null}
 K.wire=on?flatWire:null;for(const w of A.wires){if(on){if(w.oc==null)w.oc=w.m.material.color.getHex();w.m.material.color.copy(ink)}else if(w.oc!=null){w.m.material.color.setHex(w.oc);w.oc=null}if(w.pl)w.pl.forEach(q=>q.visible=!on);w.b.forEach(b=>{if(on){if(b.oc==null)b.oc=b.material.color.getHex();b.material.color.copy(hi)}else if(b.oc!=null){b.material.color.setHex(b.oc);b.oc=null}});w.sy=on}
 A.rewire();A.relabel()}
function setSym(v){if(!HAS||!ST.up)return;if(SDG)SDG.visible=!!v;if(v&&A.space)A.setSpace(false);ST.sym=!!v;symApply();A.setTop(ST.sym);extras()}
function symTick(){if(!ST.sym)return;const ink=inkCol(),hi=LC(hx(S[ST.id].c.hi)),red=LC(0xff5a5f);let dirty=false;
 for(const p of A.parts){if(A.TY[p.t].noterm||p.t==='jn')continue;if(!p.symOn){dirty=true;break}if(p.t==='sw'&&p.sy){const mp=symTex(p.closed?'swc':'sw');if(p.sy.material.map!==mp){p.sy.material.map=mp;p.sy.material.needsUpdate=true}}const lit=p.t==='lamp'?p.th>.35:p.t==='led'?(p.lum||0)>.15:p.t==='neon'?(p.ng||0)>.2:false;p.sy.material.color.copy(p.bad?red:lit?hi:ink)}
 if(!dirty)for(const w of A.wires)if(!w.sy){dirty=true;break}if(!A.act&&!A.parts.some(p=>p.mv)){const k=symKey();if(k!==SYR.k){symRoute(k);if(!dirty)A.rewire()}}if(dirty)symApply()}

/* ═════ القراءات المثبّتة فوق المشهد ═════ */
let rdKey='',rdEls=[],rkN=0;const FS=[.002,.005,.01,.02,.05,.1,.2,.5,1,2,5,10,20,50,100,500];
const meters=()=>A.parts.filter(p=>p.t==='am'||p.t==='vm'||p.t==='gal').slice(0,5);
const mval=p=>A.guess?0:p.t==='gal'?p.avg:p.show,munit=p=>p.t==='vm'?'V':'A';
const fmtD=(p,d)=>p.t==='gal'?(d>=0?'+':'−')+ab(d*1e3).toFixed(1)+' mA':(d>=0?'+':'−')+A.fmt(ab(d),munit(p));
function readBuild(M){const box=$('skRead'),st=S[ST.id].read==='board'?'plain':S[ST.id].read;rdEls=[];
 box.innerHTML=M.map((p,i)=>`<button type="button" class="rc ${p.t} ${st}" data-rc="${i}" aria-label="كبّر القراءة أو صغّرها"><span class="rh"><span class="rn">${M.length>4&&p.nm?`<i class="rk0">${A.TY[p.t].n} </i>${p.nm.length===1?`V<sub>${p.nm}</sub>`.replace(/^V<sub>/,'<i class="rk1">V</i><sub>'):p.nm}`:A.TY[p.t].n+A.nth(p)}</span><span class="rm"></span></span>${st==='analog'?'<span class="ra"><svg class="rg" viewBox="0 0 120 66" aria-hidden="true"><path d="M12 58A48 48 0 0 1 108 58"/>'+[-60,-30,0,30,60].map(a=>`<line x1="60" y1="${a?13:9}" x2="60" y2="18" transform="rotate(${a} 60 58)"/>`).join('')+'<line class="nd" x1="60" y1="58" x2="60" y2="17"/><circle cx="60" cy="58" r="4"/></svg><span class="rv"><b>—</b><i></i></span></span>':'<span class="rv"><b>—</b><i></i></span><span class="rb"><u></u><s></s></span>'}<span class="rx" hidden></span></button>`).join('')
  +(M.length?`<div class="rtools"><button type="button" data-r="cmp" aria-pressed="false">ثبّت «قبل»</button>${M.some(p=>p.t==='gal')?'<button type="button" data-r="pk" title="يصفّر أعلى انحراف">قياس جديد</button>':''}</div>`:'');
 box.querySelectorAll('.rc').forEach((c,i)=>rdEls.push({p:M[i],c,m:c.querySelector('.rm'),b:c.querySelector('.rv b'),u:c.querySelector('.rv i'),bar:c.querySelector('.rb u'),zero:c.querySelector('.rb s'),nd:c.querySelector('.nd'),x:c.querySelector('.rx'),pk:0}));readCmp()}
function readCmp(){const b=$('skRead').querySelector('[data-r="cmp"]');if(b){b.setAttribute('aria-pressed',!!ST.cmp);b.textContent=ST.cmp?'امسح المقارنة':'ثبّت «قبل»'}}
/* عرض بطاقات القراءة فوق المشهد، موجبٌ إذا كانت يمينه */
if(HAS)K.cam.padB=()=>{const b=$('skRead'),w=$('b3wrap'),tb=document.querySelector('.tools');/* رمز الدائرة بعرض الصف: الرسم كله فوق شريط الأدوات */if(ST.room&&w&&tb&&A.camTop&&w.clientWidth>=1000)return Math.min(tb.offsetHeight+22,w.clientHeight*.35);if(!b||!w||getComputedStyle(b).flexDirection!=='row'||!b.querySelector('.rc')||getComputedStyle(b).visibility==='hidden'||doc.dataset.rd!=='stage')return 0;return Math.min(b.offsetHeight+6,w.clientHeight*.4)};
if(HAS)K.cam.pad=()=>{const b=$('skRead'),w=$('b3wrap');if(!b||!w||getComputedStyle(b).flexDirection==='row'||!b.offsetWidth||!b.children.length||doc.dataset.rd!=='stage')return 0;const r=b.getBoundingClientRect(),q=w.getBoundingClientRect(),right=r.left+r.width/2>q.left+q.width/2;return (right?q.right-r.left:-(r.right-q.left))*.86};
function readMode(){const box=$('skRead');if(!box)return;const s=S[ST.id],off=s.read==='board'&&!ST.room;box.classList.toggle('off',off);const vis=!off&&getComputedStyle(box).display!=='none';const v=vis?'stage':off?'board':'side';if(doc.dataset.rd!==v)doc.dataset.rd=v}
function readTick(){if(!HAS)return;readMode();if(doc.dataset.rd!=='stage')return;const M=meters(),key=M.map(p=>p.t+(p.rk=p.rk||++rkN)).join(',')+'|'+S[ST.id].read+'|'+A.parts.length;if(key!==rdKey){rdKey=key;readBuild(M);$('skRead').dataset.n=M.length;if(A.goHome&&!A.act)A.goHome(1)}
 for(const e of rdEls){const p=e.p,s=A.TY[p.t].val(p),v=mval(p)||0,m=/^(-?[\d.]+)\s*(\S+)/.exec(s),wait=p.rm&&p.rms==null&&p.t!=='gal';
  const gs=A.guess&&!p.bad;e.c.classList.toggle('gs',gs);e.c.classList.toggle('bad',!gs&&(!!p.bad||!m));e.c.classList.toggle('wait',!gs&&!!wait);e.m.textContent=p.bad?'':p.nc?'غير موصول':p.t==='gal'?'التيار الآن':p.rm?'المقدار المؤثر':'';
  if(gs){e.nt=null;e.b.textContent='؟';e.u.textContent=''}else if(wait){e.nt=null;e.b.textContent='جارٍ القياس';e.u.textContent=''}else if(p.bad||!m){e.nt=null;e.b.textContent=s;e.u.textContent=''}else{const nt=m[1].replace('-','−');if(e.nt!==nt){e.nt=nt;e.b.innerHTML=nt.replace(/\d/g,d=>'<span class="dg">'+d+'</span>').replace('.','<span class="dp">.</span>')}e.u.textContent=m[2]}
  const a=ab(v);let fs=FS.find(f=>f>=a*1.02)||1000;if(e.fs&&e.fs>=a*1.02&&e.fs<=fs*10)fs=e.fs;e.fs=fs;const r=cl(v/fs,-1,1),uni=p.rm&&p.t!=='gal';
  if(e.bar){if(uni){e.bar.style.left='0';e.bar.style.width=(ab(r)*100).toFixed(1)+'%';e.zero.style.display='none'}else{e.zero.style.display='';e.bar.style.left=(r<0?50+r*50:50).toFixed(1)+'%';e.bar.style.width=(ab(r)*50).toFixed(1)+'%'}}
  if(e.nd)e.nd.style.transform=`rotate(${(uni?-60+ab(r)*120:r*60).toFixed(1)}deg)`;
  if(p.t==='gal'&&ab(v)>ab(e.pk))e.pk=v;let x='';
  if(ST.cmp&&ST.cmp.has(p)){const o=ST.cmp.get(p);x=`قبل: <em dir="ltr">${esc(o.s.replace(/^-/,'−'))}</em>${p.t==='gal'?`، بعد: <em dir="ltr">${(e.pk<0?'−':'+')+ab(e.pk*1e3).toFixed(2)} mA</em>`:''}، الفرق: <em dir="ltr">${fmtD(p,(p.t==='gal'?e.pk:v)-o.v)}</em>`}
  else if(p.t==='gal'&&ab(e.pk)>2e-5)x=`أعلى انحراف: <em dir="ltr">${(e.pk<0?'−':'+')+ab(e.pk*1e3).toFixed(2)} mA</em>`;
  if(gs)x='';if(e.xs!==x){e.xs=x;e.x.innerHTML=x;e.x.hidden=!x}}}
function readInit(){const box=$('skRead');if(!box)return;box.addEventListener('click',e=>{const r=e.target.closest('[data-r]');if(r){if(r.dataset.r==='cmp'){if(ST.cmp)ST.cmp=null;else{ST.cmp=new Map();for(const p of meters()){const q=rdEls.find(q=>q.p===p);/* الحث: القراءة اللحظية ترجع صفراً، فالمقارنة بأعلى انحراف */if(p.t==='gal'&&q&&ab(q.pk)>2e-5){ST.cmp.set(p,{s:(q.pk*1e3).toFixed(2)+' mA',v:q.pk});q.pk=0}else ST.cmp.set(p,{s:A.TY[p.t].val(p),v:mval(p)||0})}}readCmp();rdEls.forEach(q=>q.xs=null)}else rdEls.forEach(q=>q.pk=0);return}
  if(e.target.closest('.rc')){ST.big=!ST.big;box.classList.toggle('big',ST.big)}})}

/* ═════ تغيير القيم بالإصبع: منزلق عريض، ± مع ضغط مطوّل، قيم جاهزة، لوحة أرقام ═════ */
const PRE={V:[1.5,3,6,9,12,24],'Ω':[1,5,10,20,50,100,200,500,1000],'µF':[100,250,500,1000,2000,4000],H:[.5,1,2,4],Hz:[1,5,10,25,50],mm:[1,2,4,8],'κ':[1,2,4,8]};
function presets(d){const ok=v=>v>=d[1]-1e-9&&v<=d[2]+1e-9&&ab(Math.round(v/d[3])*d[3]-v)<1e-6;let L=(PRE[d[4]]||[]).filter(ok);if(L.length<2)L=[d[1],+((d[1]+d[2])/2/d[3]).toFixed(0)*d[3],d[2]].filter((v,i,a)=>ok(v)&&a.indexOf(v)===i);
 if(L.length>5){const n=L.length;L=[0,1,2,3,4].map(i=>L[n-5+i]);if(d[4]==='Ω')L=[1,10,50,100,500].filter(ok)}return L}
function vrow(p,k,i,d){const lb=typeof TU!=='undefined'&&TU&&TU.T.st===4&&B3.ms.lab,P=lb&&lb.pre&&lb.vary[0]===p.t&&lb.vary[1]===k?lb.pre:presets(d);return `<div class="var v2"><div class="vh"><span>${d[5]}</span><button type="button" class="vnum" data-kp="${i}|${k}" aria-label="اكتب قيمة ${d[5]}" title="اكتب القيمة بالأرقام"><output data-o="${i}-${k}">${p[k]} ${d[4]}</output><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="3" width="15" height="18" rx="2.6"/><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/></svg></button></div>
 <div class="rng"><button class="pm" data-i="${i}" data-k="${k}" data-d="-1" aria-label="أنقص ${d[5]}">−</button><input type="range" aria-label="${d[5]}" data-i="${i}" data-k="${k}" min="${d[1]}" max="${d[2]}" step="${d[3]}" value="${p[k]}"><button class="pm" data-i="${i}" data-k="${k}" data-d="1" aria-label="زد ${d[5]}">+</button></div>
 ${P.length>1?`<div class="vp" data-pp="${i}|${k}">${P.map(v=>`<button type="button" data-ps="${i}|${k}|${v}" aria-pressed="${p[k]===v}">${v}</button>`).join('')}</div>`:''}</div>`}
function vset(i,k,v){{const q=A.parts[i];if(q&&(q.t==='mag'||q.t==='ind'))rdEls.forEach(e=>e.pk=0)}document.querySelectorAll(`[data-pp="${i}|${k}"] button`).forEach(b=>b.setAttribute('aria-pressed',+b.dataset.ps.split('|')[2]===v))}
const AR='٠١٢٣٤٥٦٧٨٩',norm=s=>s.replace(/[٠-٩]/g,c=>AR.indexOf(c)).replace(/[٫,،]/g,'.');
let KP=null;const lo=d=>d[6]!=null?d[6]:d[1],hi=d=>d[7]!=null?d[7]:d[2];
function kpOpen(i,k){const p=A.parts[i];if(!p)return;const d=A.TY[p.t].vars[k];if(!d)return;kpClose();const el=document.createElement('div');el.className='kp';el.id='skKp';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','إدخال قيمة');
 el.innerHTML=`<div class="kpb"><h4>${d[5]} · ${A.TY[p.t].n}${A.nth(p)}</h4><div class="kpd"><span id="kpV"></span><small>${d[4]}</small></div><p class="kpm" id="kpM">المدى من ${lo(d)} إلى ${hi(d)} ${d[4]}</p>
 <div class="kpg">${['7','8','9','⌫','4','5','6','C','1','2','3','.','0'].map(c=>`<button type="button" data-kk="${c}"${c==='⌫'?' aria-label="امسح رقماً"':c==='C'?' aria-label="امسح الكل"':''}>${c}</button>`).join('')}<button type="button" class="ok" data-kk="ok">تطبيق</button><button type="button" data-kk="no" style="font:600 .95em var(--f-body)">إلغاء</button></div></div>`;
 document.body.appendChild(el);KP={i,k,d,s:'',el};kpShow();el.addEventListener('click',e=>{const b=e.target.closest('[data-kk]');if(b)kpKey(b.dataset.kk);else if(e.target===el)kpClose()})}
function kpShow(){const v=$('kpV');if(v)v.textContent=KP.s||'—'}
function kpKey(c){if(!KP)return;const d=KP.d,M=$('kpM');if(c==='no')return kpClose();if(c==='C')KP.s='';else if(c==='⌫')KP.s=KP.s.slice(0,-1);
 else if(c==='ok'){const v=parseFloat(norm(KP.s));if(!isFinite(v)){M.textContent='اكتب رقماً أولاً.';M.className='kpm bad';return}if(v<lo(d)-1e-9||v>hi(d)+1e-9){M.textContent=`القيمة ${KP.s} خارج المدى. المسموح من ${lo(d)} إلى ${hi(d)} ${d[4]}.`;M.className='kpm bad';return}A.setVar(KP.i,KP.k,v,true,true);return kpClose()}
 else if(c==='.'){if(!KP.s.includes('.'))KP.s+=KP.s?'.':'0.'}else if(/^\d$/.test(c)){if(KP.s.replace('.','').length<7)KP.s+=c}
 M.textContent=`المدى من ${lo(d)} إلى ${hi(d)} ${d[4]}`;M.className='kpm';kpShow()}
function kpClose(){if(KP){KP.el.remove();KP=null}}
function valInit(){if(!HAS)return;A.HK.vrow=vrow;A.HK.vset=vset;const root=$('b3');
 root.addEventListener('click',e=>{const ps=e.target.closest('[data-ps]');if(ps){const [i,k,v]=ps.dataset.ps.split('|');A.setVar(+i,k,+v,true);return}const kp=e.target.closest('[data-kp]');if(kp){const [i,k]=kp.dataset.kp.split('|');kpOpen(+i,k)}});
 /* ضغط مطوّل على − أو + يكرّر الخطوة */
 let rep=null,held=false;const stop=()=>{if(rep){clearTimeout(rep.t);clearInterval(rep.iv);rep=null}};
 root.addEventListener('pointerdown',e=>{const b=e.target.closest('.pm');if(!b||b.dataset.i==null)return;stop();held=false;rep={t:setTimeout(()=>{held=true;rep.iv=setInterval(()=>{const p=A.parts[+b.dataset.i];if(!p)return stop();A.setVar(+b.dataset.i,b.dataset.k,p[b.dataset.k]+(+b.dataset.d)*A.TY[p.t].vars[b.dataset.k][3],false)},70)},420)}});
 for(const ev of ['pointerup','pointercancel','pointerleave'])root.addEventListener(ev,e=>{if(rep&&held&&ev==='pointerup'){const b=e.target.closest('.pm');if(b){const p=A.parts[+b.dataset.i];if(p)A.setVar(+b.dataset.i,b.dataset.k,p[b.dataset.k],true)}}stop()},true);
 root.addEventListener('click',e=>{if(held&&e.target.closest('.pm')){held=false;e.stopPropagation()}},true);
 window.addEventListener('keydown',e=>{if(!KP)return;e.stopImmediatePropagation();const k=norm(e.key);if(/^\d$/.test(k)||k==='.')kpKey(k);else if(e.key==='Backspace')kpKey('⌫');else if(e.key==='Enter')kpKey('ok');else if(e.key==='Escape')kpKey('no');else if(e.key.length===1&&!e.ctrlKey&&!e.metaKey){const M=$('kpM');M.textContent=k==='-'||k==='−'?'القيمة موجبة دائماً. لعكس القطبية استعمل «اقلب القطبية».':'أرقام فقط.';M.className='kpm bad'}else return;e.preventDefault()},true);
 /* بطاقة القطعة المختارة تفتح بجانبها لا في زاوية بعيدة */
 if(UI2())return;const cx=$('b3ctx'),wrap=$('b3wrap');wrap.appendChild(cx);cx.classList.add('float');new MutationObserver(()=>ctxPos()).observe(cx,{attributes:true,attributeFilter:['hidden'],childList:true})}
let tapXY=null;
const UI2=()=>doc.classList.contains('ui2');
function ctxPos(){if(UI2())return;const cx=$('b3ctx'),wrap=$('b3wrap');if(!cx||cx.hidden)return;
 if(!cx.querySelector('.cxx')){const x=document.createElement('button');x.type='button';x.className='cxx';x.setAttribute('aria-label','أغلق لوحة القطعة');x.textContent='×';x.addEventListener('click',()=>A.cmd('dismiss'));cx.insertBefore(x,cx.firstChild)}
 if(ST.room&&innerWidth>860){if(cx.parentNode!==$('b3'))$('b3').appendChild(cx);cx.style.left=cx.style.top='';return}if(cx.parentNode!==wrap)wrap.appendChild(cx);const R=wrap.getBoundingClientRect(),w=cx.offsetWidth,h=cx.offsetHeight,sel=A.sel;let px,py;
 if(sel&&!sel.w){const i=A.parts.indexOf(sel);if(i<0)return;const s=B3.scr(i);px=s[0]-R.left;py=s[1]-R.top}else if(tapXY){px=tapXY[0]-R.left;py=tapXY[1]-R.top}else{px=R.width/2;py=R.height/2}
 const gap=Math.max(70,R.width*.07),m=10;let x=px>R.width/2?px-gap-w:px+gap;if(x<m||x+w>R.width-m)x=cl(px-w/2,m,R.width-w-m);let y=cl(py-h/2,m+56,R.height-h-m-(doc.dataset.pick==='wall'?0:96));if(y<m)y=m;
 if(x<=px+60&&x+w>=px-60&&y<=py+50&&y+h>=py-50){const up=py-h-70;y=up>m?up:Math.min(R.height-h-m,py+80)}
 /* سلك مختار: اللوحة لا تغطّي طرفيه، فهما مقبضا نقله */
 if(sel&&sel.w){const E=[sel.w.a,sel.w.b2].map(t=>{const q=B3.scr(A.parts.indexOf(t.p),t.i);return [q[0]-R.left,q[1]-R.top]}),bad=(X,Y)=>X<m||Y<m+50||X+w>R.width-m||Y+h>R.height-m||E.some(q=>q[0]>X-40&&q[0]<X+w+40&&q[1]>Y-40&&q[1]<Y+h+40);
  if(bad(x,y)){const yc=cl(py-h/2,m+56,R.height-h-m-96),xc=cl(px-w/2,m,R.width-w-m),C=[[px+gap,yc],[px-gap-w,yc],[xc,py-h-70],[xc,py+70],[R.width-w-m,m+56],[m,m+56],[m,R.height-h-m-96],[R.width-w-m,R.height-h-m-96]],k=C.find(c=>!bad(c[0],c[1]));if(k){x=k[0];y=k[1]}}}
 cx.style.left=x+'px';cx.style.top=y+'px'}

/* ═════ أدوات إضافية في الشريط: رمز الدائرة، عرض الصف، اكشف الخلل ═════ */
const XI={share:'<circle cx="6" cy="12" r="2.6"/><circle cx="17.500" cy="5.500" r="2.6"/><circle cx="17.500" cy="18.500" r="2.6"/><path d="m8.300 10.700 6.900-3.900M8.300 13.300l6.900 3.900"/>',ideal:'<path d="M5 12.500 10 17.500 19 7"/>',flux:'<path d="M9 9.5h6v5H9z"/><path d="M9 10.500C4.500 9 4.500 4.500 12 4.500s7.500 4.500 3 6M9 13.500c-4.500 1.500-4.500 6 3 6s7.500-4.500 3-6"/>',sym:'<circle cx="12" cy="12" r="5.2"/><path d="M2.5 12h4.3M17.2 12h4.3M9.4 9.4l5.2 5.2M14.6 9.4l-5.2 5.2"/>',room:'<rect x="3" y="4.5" width="18" height="12" rx="1.8"/><path d="M8 20h8M12 16.5V20"/>',fault:'<path d="M12 3.5 21 19.5H3z"/><path d="M12 10v4.5M12 17.2h.01"/>',side:'<path d="M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4"/>',skin:'<rect x="3.5" y="4.5" width="7.5" height="7.5" rx="1.6"/><rect x="13" y="4.5" width="7.5" height="7.5" rx="1.6"/><rect x="3.5" y="14" width="7.5" height="6" rx="1.6"/><rect x="13" y="14" width="7.5" height="6" rx="1.6"/>'};
function extras(){if(!HAS)return;const box=$('b3tools');if(!box||!box.firstChild)return;if(!box.querySelector('.xt')){const more=box.querySelector('[data-x="more"]'),mk=(s,lb)=>{const b=document.createElement('button');b.className='tl xt';b.dataset.s=s;b.type='button';b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${XI[s]}</svg><span class="lb"></span>`;box.insertBefore(b,more);return b};
   mk('sym');mk('room');mk('side');mk('fault');mk('flux');mk('ideal');mk('share');box.addEventListener('click',e=>{const b=e.target.closest('.xt');if(!b)return;e.stopPropagation();const s=b.dataset.s;if(s==='sym')setSym(!ST.sym);else if(s==='room')setRoom(!ST.room);else if(s==='side')setSide(ST.side==='r'?'l':'r');else if(s==='fault')ST.fault?faultEnd():faultStart();else if(s==='share'){if(typeof LNK!=='undefined'&&LNK)LNK.show()}else if(s==='ideal'){A.cmd('ideal');extras()}else if(s==='flux'&&typeof FLX!=='undefined'&&FLX)FLX.set(!FLX.on)},true)}
 const set=(s,on,lb,tip,hide)=>{const b=box.querySelector(`[data-s="${s}"]`);if(!b)return;b.setAttribute('aria-pressed',!!on);b.querySelector('.lb').textContent=lb;b.title=tip||lb;b.setAttribute('aria-label',tip||lb);b.hidden=!!hide};
 set('sym',ST.sym,ST.sym?'الأجهزة':'رمز الدائرة',ST.sym?'ارجع إلى الأجهزة الحقيقية':'اعرض الدائرة برموز الكتاب');set('room',ST.room,ST.room?'خروج':'عرض الصف',ST.room?'اخرج من عرض الصف':'عرض الصف: للشاشة اللمسية الكبيرة');
 set('side',false,'بدّل الجهة','انقل الأدوات إلى الجهة الأخرى من الشاشة',!ST.room);set('fault',!!ST.fault,'اكشف الخلل','تحدٍّ: عطل واحد في الدائرة، جِده وأصلحه');set('ideal',A.ideal,A.ideal?'قطع مثالية: مشغّلة':'قطع مثالية: مطفأة','بلا مقاومات داخلية للمصدر والمقاييس، فتطابق القراءات مسائل الكتاب');set('share',false,'مشاركة وحفظ','رابط هذه التجربة أو دائرتك، وصورة لها، ودوائرك المحفوظة');
 {const f=typeof FLX!=='undefined'&&FLX;set('flux',f&&f.on,'خطوط الفيض','خطوط مجال المغناطيس وقطبا الملف اللذان يصنعهما تياره',!f||!A.parts.some(p=>p.t==='mag'||p.t==='ind'))}}
const tagK=()=>!ST.room?1:innerWidth<700?1:innerWidth<1000?1.2:1.75;
addEventListener('resize',()=>{if(HAS&&ST.up&&ST.room&&K.tagK!==tagK()){K.tagK=tagK();A.resize()}});
function setRoom(v){ST.room=!!v;rdKey='';boardKey='';doc.classList.toggle(UI2()?'room2':'room',ST.room);doc.classList.toggle('side-l',!UI2()&&ST.room&&ST.side==='l');{const r=$('roomX');if(r){r.textContent=ST.room?'إنهاء العرض':'عرض الصف';r.setAttribute('aria-pressed',ST.room)}}if(UI2())try{if(ST.room&&!document.fullscreenElement)doc.requestFullscreen().catch(()=>{});else if(!ST.room&&document.fullscreenElement)document.exitFullscreen()}catch(_){}if(HAS&&ST.up){K.tagK=tagK();K.cam.room=ST.room?1:0;A.resize()}if(ST.room)window.scrollTo(0,0);extras();setTimeout(()=>{if(HAS&&ST.up)A.resize();ctxPos()},60)}
function setSide(s){ST.side=s;try{localStorage.setItem('lab:side',s)}catch(_){}doc.classList.toggle('side-l',ST.room&&s==='l');setTimeout(()=>{if(HAS&&ST.up)A.resize()},60)}

/* ═════ اكشف الخلل: عطل واحد مقصود، والطالب يجده بالقراءات ويصلحه ═════ */
function card(html,won){const c=$('skCard');if(!c)return;if(!html){c.hidden=true;c.innerHTML='';return}c.hidden=false;c.classList.toggle('won',!!won);c.innerHTML=html}
/* نص التحدّي يظهر في الشريط الثابت تحت المشهد، فلا تغطي بطاقةٌ جهازاً قد يكون هو المعطوب */
function fcard(a,b,btns,won){if(UI2()){ST.fc={a,b,btns,won};if(typeof SH!=='undefined'&&SH)SH.tick();return}card(`<b>${a}</b><p>${b}</p><div class="acts">${btns.map(([c,t,p])=>`<button class="btn${p?' pri':''}" data-fc="${c}">${t}</button>`).join('')}</div>`,won)}
/* دائرة ركّبها المدرّس بنفسه تصلح للتحدّي أيضاً: نقارن الإصلاح بها كما كانت */
const own=()=>{const P=A.parts,W=A.wires.filter(w=>!w.sy);return {id:'own',kit:P.map(p=>[p.t,p.tx,p.tz,{}]),sol:W.map(w=>[P.indexOf(w.a.p),w.a.i,P.indexOf(w.b2.p),w.b2.i])}};
function faultStart(){if(!HAS||typeof TU==='undefined')return;const m=B3.ms,free=!m||!m.sol.length;if(free&&(A.parts.length<3||A.wires.length<3||DR.scan().some(f=>!f.soft))){fcard('اكشف الخلل يحتاج دائرة سليمة أولاً','ركّب دائرة تعمل، أو اختر تجربة من الفهرس، ثم اضغط الزر.',[['x','حسناً',1]]);return}
 if(!free)TU.open(m.id,4);const M=free?own():m,orig=JSON.stringify(A.snap()),first=A.parts[0],stamp=JSON.stringify(A.snap());setTimeout(()=>{if(B3.ms!==m||!free&&TU.T.st!==4||A.parts[0]!==first||TU.T.gal||JSON.stringify(A.snap())!==stamp)return;const P=A.parts,W=A.wires,opts=[];if(W.length)opts.push('wire','wire');const pol=P.filter(p=>p.t==='dio'||p.t==='led'||p.t==='am'||p.t==='vm'||p.t==='bat'&&P.filter(q=>q.t==='am'||q.t==='dio'||q.t==='led').length);if(pol.length)opts.push('flip');const brn=P.filter(p=>p.t==='lamp'||p.t==='fuse');if(brn.length)opts.push('burn');if(!opts.length)return;
  const k=opts[Math.floor(Math.random()*opts.length)];let what='',hint='';TU.T.busy++;
  if(k==='wire'){const w=W[Math.floor(Math.random()*W.length)],a=A.TY[w.a.p.t].n+A.nth(w.a.p),b=A.TY[w.b2.p.t].n+A.nth(w.b2.p);what=`سلك مفصول بين ${a} و${b}`;hint='تتبّع مسار التيار من قطب المصدر الموجب إلى السالب: أين ينقطع؟';A.delWire(w)}
  else if(k==='flip'){const p=pol[Math.floor(Math.random()*pol.length)];what=`قطبية ${A.TY[p.t].n}${A.nth(p)} معكوسة`;hint='راقب إشارة القراءات واتجاه القطع ذات القطبين (الأحمر موجب).';A.setSel(p);A.cmd('flip');A.setSel(null)}
  else{const p=brn[Math.floor(Math.random()*brn.length)];what=`${A.TY[p.t].n}${A.nth(p)}: قطعة تالفة`;hint='قطعة تالفة تقطع مسارها. أي قطعة لا تعمل والتوصيل حولها سليم؟';p.bad=true;A.relabel()}
  A.commit();TU.T.busy--;ST.fault={what,hint,t0:Date.now(),shown:0,m:M,orig};faultCard();extras()},900)}
function faultCard(){const f=ST.fault;if(!f)return;fcard(f.shown?(f.shown>1?'العطل: '+esc(f.what):esc(f.hint)):'في هذه الدائرة عطل واحد. جِده وأصلحه','تتبّع المسار واقرأ المقاييس، ثم أصلح العطل على المنضدة نفسها.',[...(f.shown>1?[]:[['h',f.shown?'اكشف العطل':'تلميح',1]]),['x','أنهِ التحدّي']])}
function faultEnd(){const f=ST.fault;ST.fault=null;ST.fc=null;card(null);if(f&&!f.done&&f.orig){if(typeof TU!=='undefined'&&TU)TU.T.busy++;try{A.restore(JSON.parse(f.orig));A.commit()}catch(_){}if(typeof TU!=='undefined'&&TU)TU.T.busy--}extras()}
function fcAct(k){if(k==='x')faultEnd();else if(k==='n'){ST.fault=null;ST.fc=null;faultStart()}else if(k==='h'&&ST.fault){ST.fault.shown++;faultCard()}}
function faultTick(){const f=ST.fault;if(!f||f.done||typeof TU==='undefined'||Date.now()-f.t0<1500)return;let ok=false;try{ok=TU.match(f.m||B3.ms).ok&&!A.parts.some(p=>p.bad)}catch(_){}
 if(ok){f.done=1;const s=Math.round((Date.now()-f.t0)/1000);fcard('أصلحتَ الدائرة',`العطل كان: ${esc(f.what)}. الزمن ${s} ثانية${f.shown?'، مع تلميح':'، بلا تلميح'}.`,[['n','عطل آخر',1],['x','تم']],true)}}

/* ═════ معرض الواجهات: يُفتح أمام المدرّس واسمه مكتوب على كل واجهة ═════ */
function link(id){const u=new URL(location.href);u.search='';u.hash='';u.searchParams.set('skin',id||ST.id);const nm=clean(ST.name);if(nm&&!ST.esam)u.searchParams.set('n',nm);return u.toString()}
function show(open){const box=$('skShow');if(!box)return;if(!open){box.hidden=true;doc.classList.remove('galopen');return}doc.classList.add('galopen');
 const prev=id=>{const s=S[id],b=brandFor(id);return `<div class="skp" style="--p-bg:${s.pv[0]};--p-hi:${s.c.hi};--p-fd:'${s.f.d}','Readex Pro',sans-serif;--p-fb:'${s.f.b}','Readex Pro',sans-serif;background-image:url(img/sk-${id}.webp)"><div class="tt">${esc(b.title)}<small>${esc(b.teacher)}</small></div></div>`};
 box.innerHTML=`<div class="skin"><header><div><h2>اختر واجهة مختبرك</h2><p>المحرّك نفسه والتجارب نفسها والقياس نفسه. الذي يتغيّر هو المكان الذي يدرّس فيه المدرّس: شكله وألوانه وخطوطه وطريقة انتقاء الأجهزة فيه.</p></div><button type="button" data-sk="x">إغلاق</button></header>
  <div class="skname"><label for="skN">اسم المدرّس على الواجهة</label><input id="skN" type="text" maxlength="40" placeholder="مثال: أحمد الجبوري" autocomplete="off" value="${esc(ST.esam?'':clean(ST.name))}"><button type="button" data-sk="esam">نسخة الأستاذ عصام</button></div>
  <div class="skgrid">${ORDER.map(id=>`<button type="button" class="skc" data-sk="${id}" aria-current="${id===ST.id}">${prev(id)}<span class="skm"><i>${S[id].sig}</i><b>${S[id].n}</b><span>${S[id].line}</span></span></button>`).join('')}</div>
  <div class="sklink"><span>رابط هذه الواجهة للمدرّس وطلابه</span><code id="skL">${esc(link())}</code><button type="button" data-sk="copy">انسخ الرابط</button></div>${/claude/.test(location.hostname)?'':'<div class="sklink"><span>لمدرّسي الرياضيات: مختبر الهندسة الفضائية بستة مظاهر</span><a href="geo/?demo=1" style="margin-inline-start:auto;padding:.6em 1.1em;border-radius:999px;border:1px solid currentColor;color:inherit;text-decoration:none;white-space:nowrap">افتح مختبر الهندسة الفضائية</a></div>'}</div>`;
 box.hidden=false;box.scrollTop=0;const inp=$('skN');inp.addEventListener('input',()=>{ST.name=inp.value;ST.esam=!clean(ST.name)&&ST.id==='zahira'&&ST.esam0;if(clean(ST.name))ST.esam=false;box.querySelectorAll('.skc').forEach(c=>{const b=brandFor(c.dataset.sk);c.querySelector('.tt').innerHTML=esc(b.title)+'<small>'+esc(b.teacher)+'</small>'});$('skL').textContent=link();rebrand()})}
function brandFor(){return brand()}
function rebrand(){header();if(HAS){engine(S[ST.id]);if(ST.up){A.reprint();A.paintBench();boardKey='';if(cur==='school')paintBoard(true)}}urlSync()}
function urlSync(){if(!ST.demo&&!Q.has('skin')&&!Q.has('n'))return;try{const u=new URL(location.href),p=u.searchParams;p.set('skin',ST.id);const nm=clean(ST.name);if(nm&&!ST.esam)p.set('n',nm);else p.delete('n');history.replaceState(history.state,'',u.pathname+'?'+p.toString()+u.hash)}catch(_){}}

/* ═════ التطبيق والتهيئة ═════ */
function repaint(){if(!HAS||!ST.up)return;A.paintBench();A.reprint();A.relabel();boardKey='';if(cur==='school')paintBoard(true);rdKey=''}
function apply(id,quiet){const s=S[id]||S.madar;ST.id=S[id]?id:'madar';css(s);header();engine(s);
 if(HAS&&ST.up){setWorld(s.world);A.thumbsAll();if(ST.sym!==!!s.sym)setSym(!!s.sym);else if(ST.sym)symApply();rdKey='';fontsReady(s).then(()=>{if(ST.id===s.id){repaint();A.thumbsAll()}})}
 if(!quiet)urlSync()}
for(const k in S)S[k].id=k;
/* من الرابط */
{const t=(Q.get('t')||'').toLowerCase(),sk=Q.get('skin'),nm=clean(Q.get('n'));ST.demo=Q.has('demo');ST.name=nm;ST.esam=!nm&&(t==='esam'||!t);ST.esam0=ST.esam;ST.id=S[sk]?sk:ST.esam?'zahira':'madar';try{ST.side=localStorage.getItem('lab:side')==='l'||Q.get('side')==='l'?'l':'r'}catch(_){}
 apply(ST.id,true)}
function init(){if(!HAS)return;ST.up=true;const s=S[ST.id];valInit();readInit();
 A.HK.down=e=>{tapXY=[e.clientX,e.clientY];if(cur!=='cabinet'||!WG.cabinet||A.lock)return false;const hit=A.ray.intersectObjects(wallItems.map(w=>w.g),true).find(h=>!h.object.isSprite);if(!hit)return false;const near=A.ray.intersectObjects(A.parts.map(p=>p.g).concat(A.wires.map(w=>w.m)),true).find(h=>!h.object.isSprite);if(near&&near.distance<hit.distance)return false;let o=hit.object,it=null;while(o&&!it){it=wallItems.find(w=>w.g===o);o=o.parent}if(!it)return false;
  it.drag=false;lastWall=it;wallPick=true;it.pop=1;A.ctl.enabled=false;A.spawnStart(it.t,e);e.preventDefault();return true};
 window.addEventListener('pointermove',e=>{if(lastWall&&wallPick&&!lastWall.drag&&Math.hypot(e.clientX-tapXY[0],e.clientY-tapXY[1])>8)lastWall.drag=true});
 let wallPick=false;for(const ev of ['pointerup','pointercancel'])window.addEventListener(ev,()=>{if(wallPick){wallPick=false;A.ctl.enabled=true}});
 /* مرور المؤشر على جهاز في الخزانة يكتب اسمه */
 const cv=$('b3c'),wh=document.querySelector('.wallhint'),WH0=wh?wh.textContent:'';let hv=null,hvT=0;
 cv.addEventListener('pointermove',e=>{if(cur!=='cabinet'||e.pointerType==='touch'||e.buttons)return;const n=performance.now();if(n-hvT<70)return;hvT=n;const r=cv.getBoundingClientRect(),rc=new T.Raycaster();rc.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:-((e.clientY-r.top)/r.height)*2+1},A.cam);
  const h=rc.intersectObjects(wallItems.map(w=>w.g),true).find(q=>!q.object.isSprite);let it=null;if(h){let o=h.object;while(o&&!it){it=wallItems.find(w=>w.g===o);o=o.parent}}
  if(it!==hv){hv=it;if(wh)wh.textContent=it?it.n+': المسه لينزل إلى المنضدة، أو اسحبه إلى مكانه':WH0;cv.style.cursor=it?'pointer':''}});
 A.HK.space=v=>{if(v&&ST.sym)setSym(false);setSky(v)};
 A.HK.part=p=>{if(lastWall&&cur==='cabinet'&&p&&p.t===lastWall.t&&p.g){if(!lastWall.drag)p.g.position.set(lastWall.x,lastWall.y,lastWall.z);A.setSel(null)}lastWall=null};
 let fc=0,armK=null;
 let tA=0,tB=0,tC=0;A.HK.load=()=>{boardKey='';rdKey='';tA=tB=0};
 A.HK.light=()=>!!S[ST.id].light;
 A.HK.loop=(t,dt)=>{fc++;if(typeof FLX!=='undefined'&&FLX)FLX.tick(t,dt);const slow=t-tB>450;if(t-tA>90){tA=t;readTick();symTick()}if(slow){tB=t;if(cur==='school')paintBoard();faultTick();const nb=S[ST.id].light?T.NormalBlending:T.AdditiveBlending;for(const p of A.parts)if(p.hb!==nb){p.hb=nb;p.term.forEach(pk=>{const h=pk.userData.halo;if(h){h.material.blending=nb;h.material.needsUpdate=true}})}}
  for(const w of wallItems){if(w.pop>0){w.pop=Math.max(0,w.pop-dt*3.2);w.g.scale.setScalar(w.sc*(1+.2*Math.sin(w.pop*Math.PI)))}}
  if(cur==='void'&&WD.blob)for(const p of A.parts){if(!p.vglow&&p.g){const m=new T.Mesh(new T.PlaneGeometry(3.4,3.4),bas({map:WD.blob,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));m.rotation.x=-Math.PI/2;m.position.y=-K.hover+.012;m.renderOrder=1;p.g.add(m);p.vglow=m}if(p.vglow)p.vglow.visible=true}
  else if(slow)for(const p of A.parts)if(p.vglow)p.vglow.visible=false;
  /* لمس طرف يلوّن كل الأطراف المتصلة به كهربائياً (العقدة) */
  const arm=A.arm,ak=arm?A.parts.indexOf(arm.p)+':'+arm.i+':'+A.wires.length:null;if(ak!==armK){armK=ak;const st=typeof TU!=='undefined'?TU.T.st:0;if(st!==1&&st!==2){if(arm){const nt=A.nets(),r=nt.root(arm.p,arm.i),q=[];A.parts.forEach(p=>{if(A.TY[p.t].noterm)return;for(const i of[0,1])if(nt.root(p,i)===r)q.push({p,i})});A.hint(q,60)}else A.hint([],0)}}
  if(t-tC>180&&!$('b3ctx').hidden){tC=t;const a=A.act;$('b3ctx').style.visibility=a&&a.k==='part'&&a.moved?'hidden':'';if(!a)ctxPos()}};
 $('skCard').addEventListener('click',e=>{const b=e.target.closest('[data-fc]');if(b)fcAct(b.dataset.fc)});
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!KP){if(!$('skShow').hidden)show(false);else if(ST.room&&!document.querySelector('#tuGal:not([hidden])'))setRoom(false)}});
 window.addEventListener('resize',()=>ctxPos());
 setWorld(s.world);A.thumbsAll();fontsReady(s).then(()=>{repaint();A.thumbsAll()});if(s.sym)setTimeout(()=>setSym(true),700);extras();if(Q.get('room')==='1')setRoom(true);
 /* شريط الأدوات يُعاد بناؤه؟ نتأكد أن أزرارنا باقية */
 setInterval(extras,1500)}
function boot(){const b=$('skOpen'),box=$('skShow');if(b){b.hidden=!ST.demo;b.addEventListener('click',()=>show(true))}
 if(box)box.addEventListener('click',e=>{const x=e.target.closest('[data-sk]');if(!x)return;const k=x.dataset.sk;if(k==='x')return show(false);
  if(k==='copy'){const t=link();const done=()=>{x.textContent='نُسخ الرابط';setTimeout(()=>{x.textContent='انسخ الرابط'},1600)};try{navigator.clipboard.writeText(t).then(done,()=>{})}catch(_){}return}
  if(k==='esam'){ST.name='';ST.esam=true;ST.esam0=true;apply('zahira');rebrand();return show(false)}
  if(S[k]){if(k!=='zahira'&&k!=='madar'&&ST.esam&&!clean(ST.name)){ST.esam=false}apply(k);rebrand();show(false);const s=$('b3');if(s&&!s.hidden)s.scrollIntoView({block:'start'})}});
 if(ST.demo&&Q.get('demo')==='1')setTimeout(()=>show(true),600)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
return {init,light:()=>!!S[ST.id].light,apply,show,setSym,setRoom,setSide,faultStart,faultEnd,fcAct,S,ST,ORDER,link,get world(){return cur},paintBoard,kpOpen,kpKey,get wall(){return wallItems}};
})();
