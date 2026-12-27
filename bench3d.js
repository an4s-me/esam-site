/* المنضدة ثلاثية الأبعاد — هوية عصام الشمري (كحلي/أصفر) وإنتاج SPACE EYE (سماوي، مدارات).
   قطع تُسحب باليد، أسلاك تُوصَّل بين الأطراف، ومحلِّل دوائر يحسب ما بُني فعلاً. */
const B3=(()=>{
const el=id=>document.getElementById(id),V3=THREE.Vector3,MU=THREE.MathUtils;
const BR={navy:0x052046,deep:0x0a0e1c,surf:0x121a2e,light:0xf2f5fa,yellow:0xfcd904,cyan:0x00d9ff,grey:0x9aa3b8,violet:0x7b61ff,red:0xff5a5f,green:0x3ddc97,brass:0xd9ae3c,cu:0xc9773b};
const WC=[BR.yellow,BR.cyan,BR.light,BR.violet,BR.green,BR.red];
/* المظهر: عالم المشهد وألوان بطاقات القيم وهوية المدرّس. تغيّره skins.js دون مسّ الفيزياء */
const ENV={},SK={base:{plate:0xc6c9bd,face:0xdcdfd5,foot:0x292d30,ink:'#052046',neg:0x1c1e23,post:0xc49a55,body:0x202c34},world:'orbit',hover:0,tagK:1,cam:{dist:1,elev:0},tag:{bg:'rgba(10,14,28,.8)',line:'rgba(255,255,255,.16)',name:'#9AA3B8',val:'#F2F5FA',meter:'#00D9FF',hot:'#FCD904',fb:'"Readex Pro",Tahoma,sans-serif',fm:'"Readex Pro","STIX Two Text",Tahoma,sans-serif'},
 brand:{title:'مختبر ظاهرة الفيزياء',teacher:'الأستاذ عصام الشمري',logo:'esam',batt:'ESAM LAB'},bench:null,wire:null,sc:{grid:'rgba(0,217,255,.12)',axis:'rgba(154,163,184,.5)',am:'#FCD904',vm:'#00D9FF',gal:'#B9A6FF'}};
const RM=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
let scene,cam,ren,ctl,wrap,cv,ray=new THREE.Raycaster(),ptr=new THREE.Vector2(),plane=new THREE.Plane(new V3(0,1,0),0);
const parts=[],wires=[],deco=[];let orb,planet,ringTex,sel=null,act=null,spawn=null,ms=null,simT=0,live=false,rmsMode=false,flashN=null,hover=null,last=0,fc=0,A=[],bv,xv,camGo=null,selRing,glowTex,haloTex,benchCv,benchTex;
const C=h=>new THREE.Color(h).convertSRGBToLinear();
/* ملمس السطوح: المعدن يحمل خدوش تلميع باتجاه واحد، والبلاستك حبيبات ناعمة. خريطتان صغيرتان تتكرران على كل القطع */
const SF={};function surfTex(k){if(SF[k])return SF[k];const n=256,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),im=x.createImageData(n,n);let sd=k==='brush'?77:33;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
 if(k==='brush'){for(let j=0;j<n;j++){let v=.62+.38*r();for(let i=0;i<n;i++){v+=(r()-.5)*.05;v=Math.min(1,Math.max(.5,v));const o=(j*n+i)*4,q=255*v;im.data[o]=im.data[o+1]=im.data[o+2]=q;im.data[o+3]=255}}}
 else{const g=[...Array(n*n)].map(()=>r());for(let j=0;j<n;j++)for(let i=0;i<n;i++){let a=0;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++)a+=g[((j+v+n)%n)*n+(i+u+n)%n];const o=(j*n+i)*4,q=255*(.72+.28*Math.min(1,Math.max(0,(a/9-.3)*2.5)));im.data[o]=im.data[o+1]=im.data[o+2]=q;im.data[o+3]=255}}
 x.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(k!=='brush')t.repeat.set(3,3);return SF[k]=t}
function surf(m){if(m.transparent||m.emissiveIntensity>1||m.map)return m;if(m.metalness>=.55){m.roughnessMap=surfTex('brush');m.roughness=Math.min(1,m.roughness*1.12);m.metalness=Math.max(m.metalness,.94);m.envMapIntensity=1.25}else{m.roughnessMap=surfTex('grain');m.roughness=Math.min(1,m.roughness*1.1)}return m}
/* زجاج: شفاف من الأمام ولامع عند الحواف (فرينل)، والانعكاس يبقى ظاهراً مهما كانت الشفافية */
function fresGlass(m){m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );','float fz = pow( 1.0 - abs( dot( normalize( vViewPosition ), normal ) ), 2.2 ); float sp = dot( reflectedLight.directSpecular + reflectedLight.indirectSpecular, vec3( .5 ) ); gl_FragColor = vec4( outgoingLight, clamp( mix( diffuseColor.a * .55, .62, fz ) + sp * .55, 0.0, .96 ) );')};return m}
const mats={},M=(c,o)=>{const k=c+JSON.stringify(o||0);if(mats[k])return mats[k];const q=Object.assign({color:C(c),roughness:.5,metalness:.05},o);if(q.emissive!=null)q.emissive=C(q.emissive);const m=new THREE.MeshStandardMaterial(q);surf(m);return mats[k]=m};
const mesh=(g,m,x=0,y=0,z=0)=>{const k=new THREE.Mesh(g,m);k.position.set(x,y,z);k.castShadow=true;k.receiveShadow=true;return k};
const box=(w,h,d,m,x,y,z)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z);
const cyl=(r,h,m,x,y,z)=>mesh(new THREE.CylinderGeometry(r,r,h,32),m,x,y,z);
const sph=(r,m,x,y,z)=>mesh(new THREE.SphereGeometry(r,28,18),m,x,y,z);
const fmt=(v,u)=>{const a=Math.abs(v);return a<5e-5?'0.00 '+u:a<.1?(v*1e3).toFixed(a<.01?2:1)+' m'+u:v.toFixed(a<1?3:2)+' '+u};
const say3=(t,x)=>{flashN=[t,x]},HK={};let ghost=null,ghostM;
const radTex=(c0,c1)=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,c0);g.addColorStop(.35,c1);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)};
const rr=(x,a,b,w,h,r)=>{x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()};

/* ── أنواع القطع ── vars: [القيمة, أدنى, أعلى, خطوة, الوحدة, التسمية] */
const LR=t=>'\u2066'+t+'\u2069',nz=t=>/^-0\.?0*$/.test(t)?t.slice(1):t;let guess=false; /* «تنبّأ»: قراءات المقاييس مخفية حتى يكشفها المدرّس */
const TY={
 bat:{n:'بطارية',pol:1,vars:{E:[9,1.5,24,1.5,'V','القوة الدافعة',0,240],r:[.5,0,10,.1,'Ω','المقاومة الداخلية',0,1000]},val:p=>p.E+' V'},
 ac:{n:'مصدر متناوب',vars:{E:[12,2,30,1,'V','القيمة العظمى',0,340],f:[5,.5,60,.5,'Hz','التردد',.1,100]},val:p=>'Vm = '+p.E+' V · '+p.f+' Hz'},
 res:{n:'مقاومة',vars:{R:[20,1,2000,1,'Ω','المقاومة',1,1e6]},val:p=>p.R>=1e4?+(p.R/1e3).toPrecision(4)+' kΩ':p.R+' Ω'},
 lamp:{n:'مصباح',vars:{Vn:[12,1.5,24,.5,'V','فولطية التشغيل',1.5,240],Pn:[6,.5,24,.5,'W','القدرة المقننة',.1,200]},val:p=>p.bad?'احترق':p.Vn+' V · '+p.Pn+' W'},
 cap:{n:'متسعة',vars:{C:[1000,50,5000,50,'µF','السعة',1,50000]},val:p=>p.C+' µF'},
 ind:{n:'ملف',vars:{N:[300,100,650,50,'لفة','عدد اللفات N',30,1300],L:[1,.05,5,.05,'H','معامل الحث L',.01,20],r:[4,0,40,1,'Ω','مقاومة الملف',0,1000]},val:p=>LR(p.L+' H')+' · '+turns(p)+' لفة'},
 sw:{n:'مفتاح',vars:{},val:p=>p.closed?'مغلق':'مفتوح'},
 am:{n:'أميتر',pol:1,vars:{},val:p=>p.bad?'الفيوز محترق':guess?'؟':fmt(p.show,'A')},
 vm:{n:'فولطميتر',pol:1,vars:{},val:p=>guess?'؟':fmt(p.show,'V')},
 gal:{n:'كلفانوميتر',pol:1,vars:{S:[10,1,10,9,'mA','مدى التدريج']},val:p=>p.bad?'تلف الملف':guess?'؟':nz((p.avg*1e3).toFixed(Math.abs(p.avg)<9.95e-4?2:1))+' mA'},
 dio:{n:'ثنائي',pol:1,vars:{},val:p=>p.bad?'احترق':'يوصل باتجاه السهم'},
 neon:{n:'مصباح نيون',vars:{},val:()=>'يتوهج عند 80 V'},
 mag:{n:'ساق مغناطيسية',noterm:1,vars:{B:[1,.2,3,.1,'×','شدة المغناطيس']},val:p=>'N — S'+(p.B===1?'':' · ×'+p.B)},
 rheo:{n:'ريوستات',vars:{R:[10,0,50,1,'Ω','المقاومة',0,50]},val:p=>p.R+' Ω'},
 led:{n:'ثنائي باعث للضوء',pol:1,vars:{Vf:[2,1.8,3.2,.1,'V','جهد الإضاءة (يحدّد اللون)']},val:p=>p.bad?'احترق':'LED · '+p.Vf+' V'},
 fuse:{n:'فيوز',vars:{In:[1,.1,5,.1,'A','التيار المقنن',.01,30]},val:p=>p.bad?'انقطع':p.In+' A'},
 motor:{n:'محرك',pol:1,vars:{T:[0,0,60,2,'mN·m','الحمل على المحور']},val:p=>Math.round(Math.abs(p.om||0)*9.549)+' rpm'},
 pcap:{n:'متسعة لوحية',vars:{d:[2,1,10,.5,'mm','البعد بين الصفيحتين'],k:[1,1,8,.5,'κ','ثابت العزل']},val:p=>pF(p).toFixed(1)+' pF'},
 gen:{n:'مولد',vars:{f:[2,0,10,.5,'Hz','سرعة الدوران',0,50],N:[100,20,300,20,'لفة','عدد اللفات',1,1000]},val:p=>'εm = '+(GK*p.N*2*Math.PI*p.f).toFixed(1)+' V'},
 compass:{n:'بوصلة',noterm:1,vars:{},val:()=>'تتبع المجال'},
 psu:{n:'مجهّز قدرة مستمر',pol:1,vars:{E:[3,0,12,.1,'V','الفولطية']},val:p=>p.E.toFixed(1)+' V'},
 jn:{n:'نقطة توصيل',vars:{},val:()=>'تجمع أسلاكاً'},
 core:{n:'قلب حديد مغلق',noterm:1,vars:{},val:()=>'حديد مطاوع'}
};
const ledC=p=>p.Vf<2.05?[0xff1722,'أحمر']:p.Vf<2.25?[0xffa012,'أصفر']:p.Vf<2.75?[0x18e05a,'أخضر']:[0x2a6bff,'أزرق'];
const turns=p=>Math.round(300*Math.sqrt(p.L)),GK=.0024,pF=p=>88.5419*p.k/p.d,capC=p=>(p.t==='cap'?p.C:1000*p.k/p.d)*1e-6,isSrc=p=>p.t==='bat'||p.t==='ac'||p.t==='gen'||p.t==='psu';
const ICON={jn:'<path d="M4 12h32M20 12v9"/><circle cx="20" cy="12" r="3.4"/>',psu:'<path d="M2 12h14M24 12h14M16 4v16"/><path d="M24 8v8" stroke-width="3.4"/><path d="M11 21L29 3m0 0h-5m5 0v5" stroke-width="1.1"/>',core:'<path d="M5 7h30v10H5z"/><path d="M9 10.5h22M9 13.5h22" stroke-width=".8"/>',bat:'<path d="M2 12h14M24 12h14M16 4v16"/><path d="M24 8v8" stroke-width="3.4"/>',ac:'<path d="M2 12h10M28 12h10M15 12q2.5-6 5 0t5 0"/><circle cx="20" cy="12" r="8"/>',res:'<path d="M2 12h8l2-6 4 12 4-12 4 12 4-12 2 6h8"/>',
 lamp:'<path d="M2 12h10M28 12h10M14.5 6.5l11 11M25.5 6.5l-11 11"/><circle cx="20" cy="12" r="8"/>',cap:'<path d="M2 12h15M23 12h15M17 4v16M23 4v16"/>',ind:'<path d="M2 12h6a4 5 0 0 1 8 0a4 5 0 0 1 8 0a4 5 0 0 1 8 0h6"/>',
 sw:'<path d="M2 12h10M28 12h10M12 12l14-7"/>',swc:'<path d="M2 12h36"/><circle cx="12" cy="12" r="1.6"/><circle cx="28" cy="12" r="1.6"/>',am:'<path d="M2 12h10M28 12h10"/><circle cx="20" cy="12" r="8"/><text x="20" y="16">A</text>',vm:'<path d="M2 12h10M28 12h10"/><circle cx="20" cy="12" r="8"/><text x="20" y="16">V</text>',
 gal:'<path d="M2 12h10M28 12h10"/><circle cx="20" cy="12" r="8"/><text x="20" y="16">G</text>',dio:'<path d="M2 12h12M26 12h12M14 5v14l12-7zM26 5v14"/>',neon:'<path d="M2 12h9M29 12h9M16 8v8M24 8v8"/><rect x="11" y="5" width="18" height="14" rx="7"/>',mag:'<rect x="6" y="6" width="28" height="12" rx="2"/><path d="M20 6v12"/>',rheo:'<path d="M2 12h8l2-6 4 12 4-12 4 12 4-12 2 6h8"/><path d="M10 22l20-20M30 2l-5.5.8M30 2l-.8 5.5"/>',led:'<path d="M2 12h12M26 12h12M14 5v14l12-7zM26 5v14"/><path d="M28 5l4-4M32 1l-3.4.4M32 1l-.4 3.4M33 9l4-4M37 5l-3.4.4M37 5l-.4 3.4" stroke-width="1.1"/>',fuse:'<path d="M2 12h36"/><rect x="11" y="7" width="18" height="10" rx="1"/>',motor:'<path d="M2 12h10M28 12h10"/><circle cx="20" cy="12" r="8"/><text x="20" y="16">M</text>',pcap:'<path d="M2 12h12M26 12h12M14 3v18M26 3v18"/><path d="M18 5v14M22 5v14" stroke-width="0.7"/>',gen:'<path d="M2 12h8M30 12h8M15 12q2.5-6 5 0t5 0"/><circle cx="20" cy="12" r="8"/><circle cx="20" cy="12" r="10"/>',compass:'<circle cx="20" cy="12" r="9"/><path d="M20 5l3 7-3 7-3-7z"/>'};
function dialTex(t){const c=document.createElement('canvas');c.width=256;c.height=160;const x=c.getContext('2d');x.fillStyle='#F2F5FA';x.fillRect(0,0,256,160);x.strokeStyle='#052046';x.fillStyle='#052046';x.lineWidth=5;x.beginPath();x.arc(128,150,105,Math.PI*1.18,Math.PI*1.82);x.stroke();
 x.font='400 17px "Space Mono",monospace';x.textAlign='center';const lab=t==='am'?['0','','','','','5']:t==='vm'?['0','','','','','30']:['−10','','','0','','','+10'];const n=t==='gal'?12:10;
 for(let i=0;i<=n;i++){const a=Math.PI*(1.18+.64*i/n);x.lineWidth=i%(n/2)?2:5;x.beginPath();x.moveTo(128+105*Math.cos(a),150+105*Math.sin(a));x.lineTo(128+90*Math.cos(a),150+90*Math.sin(a));x.stroke()}
 x.fillText(lab[0],34,112);x.fillText(lab[lab.length-1],222,112);if(t==='gal')x.fillText('0',128,66);
 x.font='700 42px "Space Grotesk","Space Mono",monospace';x.fillText(t==='am'?'A':t==='vm'?'V':'G',128,134);const tx=new THREE.CanvasTexture(c);tx.encoding=THREE.sRGBEncoding;return tx}
/* ── أشكال القطع: أجهزة مختبر مدرسي حقيقية. كل قطعة على لوح تركيب بمربطين 4 مم، ورمزها في الدائرة مطبوع على اللوح أمامها ── */
const V2=THREE.Vector2,TX={},TXD=[],SMC={},THB={};let GLS,BATM,CAPM;
const tex=(k,w,h,draw)=>TX[k]||(TX[k]=(()=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;TXD.push([c,draw,t]);return t})());
const reprint=()=>TXD.forEach(([c,draw,t])=>{const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);x.shadowBlur=0;draw(x,c.width,c.height);t.needsUpdate=true});
const lat=(pts,m,x,y,z,s=36)=>mesh(new THREE.LatheGeometry(pts.map(q=>new V2(q[0],q[1])),s),m,x,y,z);
const AX=o=>{o.rotation.z=-Math.PI/2;return o};
const ring=(R,t,m,x,y,z)=>{const k=mesh(new THREE.TorusGeometry(R,t,8,40),m,x,y,z);k.rotation.x=Math.PI/2;return k};
const lead=(g,pts,m,r=.022)=>{const k=mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q=>new V3(q[0],q[1],q[2]))),16,r,7),m);g.add(k);return k};
const glassM=()=>GLS||(GLS=new THREE.MeshPhysicalMaterial({color:0xffffff,transparent:true,opacity:.1,roughness:.02,metalness:0,clearcoat:1,clearcoatRoughness:.03,depthWrite:false}));
const MT={get pl(){return M(0x15171c,{roughness:.4,metalness:.06})},get brs(){return M(BR.brass,{metalness:.95,roughness:.22})},get stl(){return M(0xcfd4dc,{metalness:.95,roughness:.2})},get cu(){return M(0xb5622a,{metalness:.8,roughness:.3})},get abs(){return M(0xeceff3,{roughness:.58})},get blk(){return M(0x17181c,{roughness:.5})},get redw(){return M(0xd62a2a,{roughness:.5})},get ink(){return M(parseInt(SK.base.ink.slice(1),16),{roughness:.9})}};
const symTex=t=>tex('sy'+t,320,192,x=>{x.scale(8,8);x.lineCap=x.lineJoin='round';x.strokeStyle=x.fillStyle=SK.base.ink;const s=ICON[t];x.lineWidth=1.7;
 s.replace(/<path d="([^"]+)"(?: stroke-width="([\d.]+)")?\/>/g,(m,d,w)=>{x.lineWidth=w?+w:1.7;x.stroke(new Path2D(d));x.lineWidth=1.7});
 s.replace(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"\/>/g,(m,a,b,r)=>{x.beginPath();x.arc(+a,+b,+r,0,7);x.stroke()});
 s.replace(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" rx="([\d.]+)"\/>/g,(m,a,b,c,d,r)=>{rr(x,+a,+b,+c,+d,+r);x.stroke()});
 s.replace(/<text x="([\d.]+)" y="([\d.]+)">(.)<\/text>/g,(m,a,b,c)=>{x.font='700 10px "Space Grotesk",Arial,sans-serif';x.textAlign='center';x.fillText(c,+a,+b)})});
const drawBat=(x,w,h)=>{x.fillStyle='#0b2a5e';x.fillRect(0,0,w,h);x.fillStyle='#FCD904';x.fillRect(0,h*.76,w,h*.24);x.fillStyle='#F2F5FA';x.fillRect(0,h*.735,w,h*.025);
 for(const u of[.875,.542,.208]){x.save();x.translate(u*w,0);x.rotate(-Math.PI/2);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#052046';x.font='700 46px Arial,sans-serif';x.fillText('+',-h*.88,0);x.fillStyle='#F2F5FA';x.font='700 '+(SK.brand.batt.length>8?21:26)+'px "Space Grotesk",Arial,sans-serif';x.fillText(SK.brand.batt,-h*.42,0);x.font='700 48px Arial,sans-serif';x.fillText('−',-h*.045,0);x.restore()}};
const drawDcP=(x,w,h)=>{x.fillStyle='#10182b';x.fillRect(0,0,w,h);x.strokeStyle='rgba(242,245,250,.32)';x.lineWidth=3;rr(x,8,8,w-16,h-16,14);x.stroke();x.strokeStyle=x.fillStyle='#F2F5FA';x.lineCap='round';x.lineWidth=8;x.beginPath();x.moveTo(60,58);x.lineTo(176,58);x.stroke();x.setLineDash([24,20]);x.beginPath();x.moveTo(60,94);x.lineTo(176,94);x.stroke();x.setLineDash([]);x.font='700 46px "Space Grotesk",sans-serif';x.textBaseline='middle';x.textAlign='left';x.fillText('DC 0–12 V',56,h-38);for(const [cx,r,l] of[[w*.78,76,'V'],[w*.467,60,'A']]){for(let i=0;i<=10;i++){const a=Math.PI*(.75+1.5*i/10),e=r+(i%5?9:16);x.lineWidth=i%5?2.5:5;x.beginPath();x.moveTo(cx+r*Math.cos(a),h/2+r*Math.sin(a));x.lineTo(cx+e*Math.cos(a),h/2+e*Math.sin(a));x.stroke()}x.font='700 24px "Space Grotesk",Arial,sans-serif';x.textAlign='center';x.fillText(l,cx,h-14)}},drawAcP=(x,w,h)=>{x.fillStyle='#10182b';x.fillRect(0,0,w,h);x.strokeStyle='rgba(242,245,250,.32)';x.lineWidth=3;rr(x,8,8,w-16,h-16,14);x.stroke();x.strokeStyle=x.fillStyle='#F2F5FA';x.lineCap='round';
 const dl=(cx,r,lab)=>{for(let i=0;i<=10;i++){const a=Math.PI*(.75+1.5*i/10),e=r+(i%5?9:16);x.lineWidth=i%5?2.5:5;x.beginPath();x.moveTo(cx+r*Math.cos(a),h/2+r*Math.sin(a));x.lineTo(cx+e*Math.cos(a),h/2+e*Math.sin(a));x.stroke()}x.font='700 24px "Space Grotesk",Arial,sans-serif';x.textAlign='center';x.fillText(lab,cx,h-14)};
 dl(w*.78,76,'V');dl(w*.467,60,'Hz');x.lineWidth=7;x.strokeStyle='#00D9FF';x.beginPath();for(let i=0;i<=40;i++){const X=w*.06+i*3.3,Y=h*.42-Math.sin(i/40*Math.PI*2)*34;i?x.lineTo(X,Y):x.moveTo(X,Y)}x.stroke();
 x.fillStyle='#F2F5FA';x.font='600 23px "Space Grotesk",Arial,sans-serif';x.textAlign='left';x.fillText('AC  0–30 V',w*.055,h-24)};
const drawCap=(x,w,h)=>{x.fillStyle='#0c1d45';x.fillRect(0,0,w,h);x.fillStyle='#FCD904';x.fillRect(0,h*.05,w,h*.035);x.fillStyle='#c9d3e6';x.fillRect(w*.64,0,w*.1,h);x.fillStyle='#0c1d45';for(let i=0;i<4;i++){rr(x,w*.665,h*(.12+i*.22),w*.05,h*.07,4);x.fill()}
 x.fillStyle='#F2F5FA';x.textAlign='center';x.font='700 46px "Space Grotesk",Arial,sans-serif';x.fillText('µF',w*.5,h*.52);x.font='600 22px "Space Grotesk",Arial,sans-serif';x.fillText('50 V',w*.5,h*.72);x.fillText('85°C',w*.5,h*.87)};
const RCODE=[0x17171a,0x7a4a21,0xd62828,0xf77f00,0xfcd904,0x2a9d3f,0x1d5fd6,0x8e44ad,0x8d99ae,0xf8f9fa];
function resBands(p){if(!p.bands)return;let R=Math.max(1,Math.round(p.R)),e=0;while(R>=100){R=Math.round(R/10);e++}const d1=R<10?R:Math.floor(R/10),d2=R<10?0:R%10,m=R<10?-1:e;
 [RCODE[d1],RCODE[d2],m<0?0xd4af37:RCODE[m],0xd4af37].forEach((c,i)=>{p.bands[i].color.copy(C(c));p.bands[i].metalness=c===0xd4af37?.8:.05})}
const PA={
 sym(g,t){const s=mesh(new THREE.PlaneGeometry(1,.6),SMC[t]||(SMC[t]=new THREE.MeshStandardMaterial({map:symTex(t),transparent:true,roughness:.9,depthWrite:false})),0,.1765,.4);s.rotation.x=-Math.PI/2;s.castShadow=false;g.add(s,box(.21,.003,.036,MT.ink,-.575,.1745,.4),box(.21,.003,.036,MT.ink,.575,.1745,.4))},
 bat(g,p){const y=.55,z=-.2,L=1.16,r=.3,x0=.02;BUILD.slab(g,1.62,.76,.075,.07,MT.pl,0,.168,z);g.add(box(.07,.52,.7,MT.pl,-.765,.43,z),box(.07,.52,.7,MT.pl,.765,.43,z),box(1.46,.14,.05,MT.pl,0,.31,z+.345),box(1.46,.14,.05,MT.pl,0,.31,z-.345));
  g.add(AX(mesh(new THREE.CylinderGeometry(r,r,L,44,1),BATM||(BATM=new THREE.MeshStandardMaterial({map:tex('bat',512,256,drawBat),roughness:.32,metalness:.3})),x0,y,z)),AX(cyl(r*.97,.025,MT.stl,x0-L/2-.012,y,z)),AX(cyl(.1,.07,MT.stl,x0-L/2-.055,y,z)),box(.02,.3,.3,MT.stl,-.722,y,z),AX(cyl(r*.97,.02,MT.stl,x0+L/2+.01,y,z)));
  for(let i=0;i<4;i++){const t=mesh(new THREE.TorusGeometry(.17-i*.035,.013,6,20),MT.stl,x0+L/2+.035+i*.03,y,z);t.rotation.y=Math.PI/2;g.add(t)}
  g.add(box(.02,.1,.12,MT.stl,-.81,.55,z+.2),box(.02,.1,.12,MT.stl,.81,.55,z+.2));lead(g,[[-.82,.55,z+.2],[-.92,.4,.06],[-.87,.26,.3],[-.8,.2,.4]],MT.redw);lead(g,[[.82,.55,z+.2],[.92,.4,.06],[.87,.26,.3],[.8,.2,.4]],MT.blk)},
 psu(g,p){PA.ac(g,p,1)},
 ac(g,p,dc){const z=-.22,en=M(0xd9dee6,{roughness:.42,metalness:.45}),s=new THREE.Shape(),nx=.585,nz=.811;s.moveTo(-.34,0);s.lineTo(.36,0);s.lineTo(.36,.3);s.lineTo(.1,.66);s.lineTo(-.34,.66);s.lineTo(-.34,0);
  const e=mesh(new THREE.ExtrudeGeometry(s,{depth:1.56,bevelEnabled:true,bevelThickness:.015,bevelSize:.015,bevelSegments:2}),en,.78,.18,z);e.rotation.y=-Math.PI/2;g.add(e);
  const pn=mesh(new THREE.PlaneGeometry(1.5,.4),new THREE.MeshStandardMaterial({map:tex(dc?'dcp':'acp',768,205,dc?drawDcP:drawAcP),roughness:.5,metalness:.2}),0,.66+nx*.02,z+.23+nz*.02);pn.rotation.x=-.625;pn.castShadow=false;g.add(pn);
  for(const [x,r] of[[.42,.13],[-.05,.1]]){const k=new THREE.Group();k.position.set(x,.66+nx*.022,z+.23+nz*.022);k.rotation.x=Math.PI/2-.625;k.add(mesh(new THREE.CylinderGeometry(r,r*1.08,.09,18),M(0x15171c,{roughness:.35,flatShading:true}),0,.045,0),cyl(r*.78,.02,M(0x2a2d35,{roughness:.3}),0,.1,0),box(.018,.012,r*.7,M(BR.light,{roughness:.4}),0,.112,-r*.4));g.add(k)}
  g.add(sph(.032,M(BR.cyan,{emissive:BR.cyan,emissiveIntensity:1.8}),-.63,.66+.1*nz+nx*.03,z+.23-.1*nx+nz*.03));for(let i=0;i<5;i++)g.add(box(.55,.006,.028,M(0x0b0c0f,{roughness:.6}),-.35,.845,z-.28+i*.065));
  for(const sg of[-1,1])lead(g,[[sg*.6,.24,z+.37],[sg*.72,.2,.22],[sg*.8,.2,.4]],M(0x2b3c66,{roughness:.5}))},
 res(g,p){const y=.5,z=-.15;g.add(AX(lat([[0,-.5],[.16,-.5],[.2,-.45],[.2,-.31],[.165,-.25],[.165,.25],[.2,.31],[.2,.45],[.16,.5],[0,.5]],M(0xd8c59c,{roughness:.5}),0,y,z)));
  p.bands=[-.17,-.07,.03,.17].map(x=>{const b=AX(cyl(.1675,.062,new THREE.MeshStandardMaterial({roughness:.45}),x,y,z));g.add(b);return b.material});
  for(const s of[-1,1]){lead(g,[[s*.5,y,z],[s*.7,y,z],[s*.79,y-.08,z+.12],[s*.8,.3,.36],[s*.8,.2,.41]],MT.stl,.02);g.add(cyl(.045,.3,M(0xf1ede4,{roughness:.4}),s*.66,.32,z),box(.1,.03,.1,MT.brs,s*.66,.485,z))}resBands(p)},
 cap(g,p){const z=-.16,sl=mesh(new THREE.CylinderGeometry(.318,.318,.808,40,1,true),CAPM||(CAPM=new THREE.MeshStandardMaterial({map:tex('cap',512,200,drawCap),roughness:.38,metalness:.2})),0,.765,z);sl.rotation.y=Math.PI;
  g.add(lat([[0,.263],[.277,.263],[.312,.29],[.318,.32],[.304,.35],[.315,.38],[.315,1.14],[.308,1.19],[.28,1.208],[0,1.208]],M(0xc3c9d1,{metalness:.88,roughness:.27}),0,0,z),sl);
  for(let i=0;i<3;i++){const a=i*2.094,v=box(.2,.006,.012,M(0x6b7078,{roughness:.5}),.1*Math.cos(a),1.211,z+.1*Math.sin(a));v.rotation.y=-a;g.add(v)}
  for(const s of[-1,1])lead(g,[[s*.13,.27,z+.02],[s*.2,.2,z+.2],[s*.52,.2,.22],[s*.8,.2,.4]],MT.stl,.02)},
 sw(g,p){const z=-.15,cu=M(0xc87533,{metalness:.95,roughness:.22});BUILD.slab(g,1.52,.52,.12,.07,M(0x1b1d23,{roughness:.25,metalness:.1}),0,.168,z);
  for(const s of[-1,1]){const x=s*.5;for(const k of[-1,1])g.add(box(.16,.3,.018,MT.brs,x,.44,z+k*.034));g.add(box(.22,.025,.22,MT.brs,x,.3,z),cyl(.04,.03,MT.stl,x+s*.07,.325,z+.07));lead(g,[[x,.3,z+.11],[s*.7,.23,.2],[s*.8,.2,.4]],MT.brs,.02)}
  const pin=cyl(.022,.11,MT.stl,-.5,.46,z);pin.rotation.x=Math.PI/2;g.add(pin);p.lev=new THREE.Group();p.lev.position.set(-.5,.46,z);p.lev.add(box(1.08,.12,.026,cu,.5,0,0),AX(lat([[0,0],[.045,0],[.05,.03],[.085,.07],[.095,.2],[.08,.3],[.05,.36],[0,.37]],MT.pl,1.02,0,0)));g.add(p.lev)},
 dio(g,p){const y=.47,z=-.15;g.add(AX(lat([[0,-.33],[.13,-.33],[.17,-.29],[.17,.29],[.13,.33],[0,.33]],M(0x0f1013,{roughness:.28,metalness:.1}),0,y,z)),AX(cyl(.174,.085,M(0xe3e6ea,{roughness:.45,metalness:.2}),.19,y,z)));
  for(const s of[-1,1]){lead(g,[[s*.33,y,z],[s*.62,y,z],[s*.78,y-.06,z+.1],[s*.8,.3,.36],[s*.8,.2,.41]],MT.stl,.028);g.add(cyl(.05,.28,MT.brs,s*.58,.31,z),box(.12,.05,.12,MT.brs,s*.58,.455,z))}},
 mag(g,p){const h=.36,d=.5,L=.85,mk=(c,l)=>{const top=new THREE.MeshStandardMaterial({map:tex('mg'+l,256,150,(x,w,q)=>{x.fillStyle=c;x.fillRect(0,0,w,q);x.fillStyle='rgba(255,255,255,.95)';x.font='700 96px "Space Grotesk",Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(l,w/2,q/2+4)}),roughness:.35,metalness:.25}),s=new THREE.MeshStandardMaterial({color:C(parseInt(c.slice(1),16)),roughness:.35,metalness:.25});return [s,s,top,s,top,top]};
  g.add(mesh(new THREE.BoxGeometry(L,h,d),mk('#c81e2b','N'),L/2,h/2+.02,0),mesh(new THREE.BoxGeometry(L,h,d),mk('#1746a2','S'),-L/2,h/2+.02,0),box(.02,h*.96,d*.96,MT.stl,L+.01,h/2+.02,0),box(.02,h*.96,d*.96,MT.stl,-L-.01,h/2+.02,0))}
};
/* أشكال من تصميم ChatGPT (فازت بالمقارنة): اللوح المدوّر، المرابط المخروطة، المصباح، الملف، المقاييس، مصباح النيون */
const BUILD={
 cache:new Map(), ink:0x202c34, steel:0xb7bfbd, gold:0xc49a55, ivory:0xece8d8,
 get body(){return M(SK.base.body,{roughness:.42,metalness:.04})},
 keep(k,f){if(!BUILD.cache.has(k))BUILD.cache.set(k,f());return BUILD.cache.get(k)},
 metal(h){return M(h,{metalness:.95,roughness:.27})},
 group(g,x=0,y=0,z=0){const q=new THREE.Group();q.position.set(x,y,z);g.add(q);return q},
 put(g,geo,m,x,y,z){const q=mesh(geo,m,x,y,z);q.castShadow=!m.transparent;q.receiveShadow=!m.transparent;g.add(q);return q},
 bar(g,w,h,d,m,x,y,z){const b=BUILD;return b.put(g,b.keep('box',()=>new THREE.BoxGeometry(1,1,1)),m,x,y,z).scale.set(w,h,d)},
 drum(g,r,h,m,x,y,z,n=24){const b=BUILD,q=b.put(g,b.keep('c'+n,()=>new THREE.CylinderGeometry(1,1,1,n)),m,x,y,z);q.scale.set(r,h,r);return q},
 turn(g,key,pts,n,m,x,y,z,flute=0){const b=BUILD,geo=b.keep('l'+key,()=>{
 const a=new THREE.LatheGeometry(pts.map(v=>new THREE.Vector2(...v)),n);
 if(flute){const p=a.attributes.position;for(let i=0;i<p.count;i++){const j=i%pts.length,k=Math.floor(i/pts.length),s=(j===2||j===3)&&k%2?1-flute:1;p.setXYZ(i,p.getX(i)*s,p.getY(i),p.getZ(i)*s)}a.computeVertexNormals()}return a});
 return b.put(g,geo,m,x,y,z)},
 slab(g,w,d,h,r,m,x,y,z){const b=BUILD,k=['s',w,d,h,r].join(),a=b.keep(k,()=>{
 const s=new THREE.Shape(),u=w/2,v=d/2;s.moveTo(-u+r,-v);s.lineTo(u-r,-v);s.quadraticCurveTo(u,-v,u,-v+r);s.lineTo(u,v-r);s.quadraticCurveTo(u,v,u-r,v);s.lineTo(-u+r,v);s.quadraticCurveTo(-u,v,-u,v-r);s.lineTo(-u,-v+r);s.quadraticCurveTo(-u,-v,-u+r,-v);
 const e=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelSegments:1,bevelSize:.008,bevelThickness:.008,curveSegments:3});e.rotateX(-Math.PI/2);return e});return b.put(g,a,m,x,y,z)},
 rod(g,a,c,r,m,n=10){const b=BUILD,v=new THREE.Vector3(...a),w=new THREE.Vector3(...c).sub(v),q=b.drum(g,r,w.length(),m,v.x+w.x/2,v.y+w.y/2,v.z+w.z/2,n);q.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),w.normalize());return q},
 wire(g,key,fn,steps,r,m,x,y,z,n=5){const b=BUILD,a=b.keep('w'+key,()=>{class Path extends THREE.Curve{getPoint(t,v=new THREE.Vector3()){return v.set(...fn(t))}}return new THREE.TubeGeometry(new Path(),steps,r,n,false)});return b.put(g,a,m,x,y,z)},
 css(h){return '#'+C(h).clone().convertLinearToSRGB().getHexString()},
 sheet(k,w,h,paint){const b=BUILD;return b.keep('t'+k,()=>{const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return new THREE.MeshStandardMaterial({color:C(0xffffff),map:t,roughness:.67})})},
 tile(g,m,w,h,x,y,z,rx=0,row=0,rows=1){const b=BUILD,a=b.keep('uv'+row+'/'+rows,()=>{const a=new THREE.PlaneGeometry(1,1),u=a.attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,(rows-1-row+u.getY(i))/rows);return a});const q=b.put(g,a,m,x,y,z);q.scale.set(w,h,1);q.rotation.x=rx;q.castShadow=false;return q},
 screw(g,x,y,z){const b=BUILD;b.drum(g,.042,.014,b.metal(b.steel),x,y,z,12);b.rod(g,[x-.024,y+.006,z-.009],[x+.024,y+.006,z+.009],.006,M(b.ink),5)},
 post(g,x,hex){const b=BUILD,z=.42,m=b.metal(b.gold);b.turn(g,'stud',[[.108,.154],[.108,.19],[.067,.20],[.067,.32],[.096,.33]],18,m,x,0,z);
 b.turn(g,'grip',[[.066,.293],[.096,.311],[.113,.327],[.113,.444],[.097,.463],[.057,.467]],40,M(hex,{roughness:.37}),x,0,z,.11);
 b.turn(g,'socket',[[.057,.462],[.061,.481],[.054,.498],[.04,.498],[.04,.427]],20,m,x,0,z);b.drum(g,.0405,.005,M(0x171715),x,.426,z,20)},
 base(g,t){const b=BUILD;b.slab(g,2.12,1.29,.036,.10,M(SK.base.foot,{roughness:.8}),0,.008,0);b.slab(g,2.16,1.33,.092,.11,M(SK.base.plate,{roughness:.46,metalness:.03}),0,.056,0);b.slab(g,2.02,1.19,.004,.075,M(SK.base.face,{roughness:.6}),0,.156,0);
 for(const x of [-.93,.93])b.screw(g,x,.17,-.51)},
 soot(){const b=BUILD;return b.keep('soot',()=>new THREE.MeshPhysicalMaterial({color:C(0x1c1815),metalness:0,roughness:.42,clearcoat:.7,clearcoatRoughness:.3,transparent:true,opacity:.72,depthWrite:false}))},
 glass(){const b=BUILD;return b.keep('glass',()=>fresGlass(new THREE.MeshPhysicalMaterial({color:C(0xdff0f2),metalness:0,roughness:.05,clearcoat:1,clearcoatRoughness:.03,transparent:true,opacity:.16,depthWrite:false,envMapIntensity:1.6})))},
 lamp(g,p){const b=BUILD,z=-.15;
 b.turn(g,'china',[[.33,.164],[.35,.19],[.35,.23],[.29,.25],[.245,.30],[.20,.40],[.196,.51],[.166,.535]],28,M(0xede9d8,{roughness:.22}),0,0,z);
 const m=b.metal(b.gold);b.drum(g,.151,.205,m,0,.592,z);b.wire(g,'thread',t=>[.15*Math.cos(6*Math.PI*t),.53+.15*t,.15*Math.sin(6*Math.PI*t)],60,.012,m,0,0,z);
 p.bulb=b.turn(g,'bulb',[[.128,.663],[.145,.72],[.20,.80],[.286,.90],[.328,1.02],[.334,1.13],[.31,1.23],[.252,1.315],[.163,1.374],[.077,1.405],[0,1.412]],32,b.glass(),0,0,z);
 b.turn(g,'stem',[[.10,.666],[.07,.73],[.046,.84],[.025,.86]],16,b.glass(),0,0,z);
 for(const s of [-1,1])b.rod(g,[s*.04,.71,z],[s*.125,1.063,z+.018],.010,b.metal(b.steel));
 const f=M(0x655442,{emissive:0xffa12d}).clone();f.emissiveIntensity=0;p.fil=b.wire(g,'fil',t=>[(t-.5)*.25,1.052+.011*Math.cos(20*Math.PI*t),.011*Math.sin(20*Math.PI*t)],100,.0065,f,0,0,z+.018);
 p.glow=b.halo(g,0,1.07,z,0xffad54,.65);p.pl=new THREE.PointLight(C(0xffb56b),0,3,2);p.pl.position.set(0,1.09,z);g.add(p.pl)},
 halo(g,x,y,z,h,s){const q=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(h),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:0}));q.position.set(x,y,z);q.scale.set(s,s,1);q.renderOrder=3;g.add(q);return q},
 ind(g,p){const b=BUILD,z=-.16,y=.545,m=b.metal(0x484c4c),cu=M(0xb66231,{metalness:.57,roughness:.24});
 const S0=p.cs=b.group(g),S1=p.ch=b.group(g);S1.visible=false;
 {const ins=M(0x3a2a26,{roughness:.8}),y1=.62;for(const s of [-1,1]){b.bar(S1,.09,.2,.5,b.body,s*.54,.2,z);const f=mesh(new THREE.TorusGeometry(.425,.055,10,40),ins,s*.55,y1,z);f.rotation.y=Math.PI/2;S1.add(f)}
  const tb=mesh(new THREE.CylinderGeometry(.39,.39,1.08,36,1,true),new THREE.MeshStandardMaterial({color:C(0x8a4a24),roughness:.45,metalness:.45,side:THREE.DoubleSide}),0,y1,z);tb.rotation.z=Math.PI/2;S1.add(tb);
  b.wire(S1,'coilH',t=>[(t-.5)*1.02,.405*Math.cos(36*Math.PI*t),.405*Math.sin(36*Math.PI*t)],260,.025,cu,0,y1,z);
  for(const s of [-1,1]){b.rod(S1,[s*.51,y1+.405,z],[s*.66,.6,z+.2],.017,cu);b.rod(S1,[s*.66,.6,z+.2],[s*.80,.235,.42],.017,cu)}}
 for(let i=0;i<5;i++)b.bar(S0,1.47,.053,.25,m,0,y+(i-2)*.057,z);
 for(const s of [-1,1]){b.bar(S0,.09,.28,.38,b.body,s*.54,.31,z);b.drum(S0,.355,.07,M(0x46312c),s*.57,y,z).rotation.z=Math.PI/2}
 b.drum(S0,.276,1.08,cu,0,y,z).rotation.z=Math.PI/2;
 b.wire(S0,'coil',t=>[(t-.5)*1.06,.277*Math.cos(36*Math.PI*t),.277*Math.sin(36*Math.PI*t)],216,.025,cu,0,y,z);
 for(const s of [-1,1]){b.rod(S0,[s*.53,y+.277,z],[s*.66,.55,z+.13],.017,cu);b.rod(S0,[s*.66,.55,z+.13],[s*.80,.235,.42],.017,cu)}},
 meter(g,p,kind){const b=BUILD,k=['am','vm','gal'].indexOf(kind),z=-.19;
 const a=-.57,q=b.group(g,0,.80,z),w=1.84,h=.92;q.rotation.x=a;
 b.slab(g,1.82,.76,.21,.08,b.body,0,.175,-.20);
 const shell=b.group(q,0,0,-.13);shell.rotation.x=Math.PI/2;b.slab(shell,1.99,1.065,.24,.077,M(0x303c42),0,-.12,0);
 const m=b.sheet('faces',1024,2048,c=>{for(let k=0;k<4;k++){c.save();c.translate(0,k*512);c.fillStyle=b.css(0xf2efdf);c.fillRect(0,0,1024,512);c.translate(512,449);
 const arc=(r,col,width)=>{c.beginPath();c.strokeStyle=b.css(col);c.lineWidth=width;c.arc(0,0,r,-Math.PI/2-.95,-Math.PI/2+.95);c.stroke()};
 arc(308,0xb8bbb1,18);arc(306,0xe5e8df,4);arc(376,b.ink,3);
 const n=[50,60,40,40][k],maj=10;for(let i=0;i<=n;i++){const a=-.95+1.9*i/n,s=Math.sin(a),v=-Math.cos(a),big=i%maj===0,r=big?344:i%5===0?353:363;c.beginPath();c.strokeStyle=b.css(b.ink);c.lineWidth=big?4:2;c.moveTo(r*s,r*v);c.lineTo(376*s,376*v);c.stroke();if(big){c.fillStyle=b.css(b.ink);c.textAlign='center';c.textBaseline='middle';c.font='bold 38px sans-serif';const val=[i/10,i/2,i/2-10,(i-20)/20][k];c.fillText(k>1&&val>0?'+'+val:String(val),409*s,409*v)}}
 c.textAlign='center';c.fillStyle=b.css(b.ink);c.font='bold 77px serif';c.fillText(['A','V','mA','mA'][k],0,-196);c.font='22px sans-serif';c.fillText('MOVING COIL   ⎓',0,-127);c.restore()}});
 p.face=b.tile(q,m,w,h,0,0,.008,0,k,4);if(k===2)p.face1=[p.face.geometry,b.keep('uv3/4',()=>{const a=new THREE.PlaneGeometry(1,1),u=a.attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,u.getY(i)/4);return a})];
 const pivot=(.5-449/512)*h,nd=p.nd=b.group(q,0,pivot,.019),len=374*h/512;
 const tip=b.keep('pointer',()=>{const s=new THREE.Shape();s.moveTo(-.014,-.055);s.lineTo(.014,-.055);s.lineTo(.005,len);s.lineTo(-.005,len);s.closePath();return new THREE.ExtrudeGeometry(s,{depth:.006,bevelEnabled:false})});b.put(nd,tip,M(0x692d24),0,0,0);nd.rotation.z=k===2?0:.95;
 b.rod(q,[0,pivot,.023],[0,pivot,.042],.048,b.metal(b.gold),20);b.tile(q,b.glass(),w+.018,h+.018,0,0,.054);
 for(const s of [-1,1]){b.bar(q,w+.06,.022,.062,b.body,0,s*(h/2+.013),.026);b.bar(q,.022,h+.006,.062,b.body,s*(w/2+.013),0,.026)}
 for(const x of [-.953,.953])b.rod(q,[x,-.453,.001],[x,-.453,.014],.023,b.metal(b.steel),10)},
 neon(g,p){const b=BUILD,z=-.16;
 b.turn(g,'neonsock',[[.275,.164],[.28,.20],[.24,.23],[.166,.27],[.166,.43],[.14,.465]],24,M(0x45332c),0,0,z);
 b.turn(g,'neonglass',[[.118,.425],[.13,.50],[.166,.57],[.17,.91],[.161,.997],[.125,1.055],[.060,1.082],[.029,1.10],[.019,1.144],[0,1.15]],28,b.glass(),0,0,z);
 const m=b.metal(b.steel);for(const s of [-1,1]){b.rod(g,[s*.051,.43,z],[s*.061,.68,z],.013,m);b.drum(g,.042,.259,m,s*.061,.792,z,16)}
 const f=M(0,{emissive:0xff651d,transparent:true,opacity:.66}).clone();f.emissiveIntensity=0;f.depthWrite=false;f.blending=THREE.AdditiveBlending;
 const a=b.keep('discharge',()=>{const pts=[[0,.66],[.047,.665],[.051,.68],[.051,.909],[.047,.924],[0,.93]],a=new THREE.LatheGeometry(pts.concat(pts).map(v=>new THREE.Vector2(...v)),16),v=a.attributes.position;for(let i=0;i<v.count;i++)v.setX(i,v.getX(i)+(i%12<6?-.061:.061));a.computeVertexNormals();return a});p.nfil=b.put(g,a,f,0,0,z);p.nfil.renderOrder=2;
 p.glow=b.halo(g,0,.795,z,0xff661b,.39)}
};
/* الدفعة الثانية من أشكال ChatGPT: ريوستات، ثنائي ضوئي، فيوز، محرك، متسعة لوحية بعازل، مولد، بوصلة */
const BUILD2={
 rheo(g,p){const b=BUILD,z=-.19,y=.51,m=b.metal(b.steel),w=M(0x897c70,{metalness:.68,roughness:.39}),i=b.body,a=b.metal(b.gold);
 b.slab(g,1.55,.67,.055,.045,i,0,.174,-.13);
 b.drum(g,.139,1.23,M(0xe5decc),0,y,z).rotation.z=1.571;
 b.wire(g,'2rh',t=>[t-.5,.145*Math.cos(44*Math.PI*t),.145*Math.sin(44*Math.PI*t)],264,.012,w,0,y,z,4);
 b.rod(g,[-.63,.77,z],[.63,.77,z],.033,a);
 for(const s of [-1,1]){b.bar(g,.082,.535,.25,i,s*.612,.5,z);b.drum(g,.16,.035,m,s*.55,y,z).rotation.z=1.571;
 b.rod(g,[s*.612,s<0?y:.77,z],[s*.66,.245,.04],.028,a);b.rod(g,[s*.66,.245,.04],[s*.8,.2,.36],.026,a)}
 b.rod(g,[-.5,.655,z],[-.576,.51,z],.015,w);
 const q=p.sld=b.group(g,0,.77,z);b.drum(q,.063,.15,m,0,0,0).rotation.z=1.571;b.rod(q,[0,-.01,.037],[0,-.109,0],.023,a);
 b.turn(q,'2slide',[[.034,.043],[.034,.083],[.096,.093],[.102,.155],[.087,.17],[0,.17]],24,i,0,0,0,.09);
 const t=b.sheet('2scaleR',512,64,c=>{c.fillStyle=b.css(b.ivory);c.fillRect(0,0,512,64);c.fillStyle=b.css(b.ink);c.textAlign='center';c.font='bold 24px Arial';for(let j=0;j<=20;j++){const x=32+22.4*j;c.fillRect(x,0,2,j%5?13:27);if(!(j%5))c.fillText(j*5+'%',x,55)}});
 b.tile(g,t,8/7,.135,0,.239,.113,-Math.PI/2);b.rod(q,[0,-.025,.043],[0,-.105,.24],.013,m);b.rod(q,[0,-.105,.24],[0,-.514,.24],.011,m)},
 led(g,p){const b=BUILD,z=-.16,m=b.metal(b.steel),y=.54;
 b.slab(g,.8,.52,.076,.055,M(0x39474a),0,.178,z);b.drum(g,.181,.09,b.body,0,.298,z);b.drum(g,.148,.024,m,0,.353,z);
 for(const s of [-1,1]){b.rod(g,[s*.047,.35,z],[s*.047,.587,z],.013,m);b.rod(g,[s*.047,.254,z],[s*.30,.254,.005],.017,m);b.rod(g,[s*.30,.254,.005],[s*.8,.2,.36],.02,m)}
 b.rod(g,[.047,.577,z],[.012,.615,z],.017,m);b.turn(g,'2cup',[[.016,.60],[.041,.624],[.039,.633],[.016,.619],[0,.619]],16,m,.009,0,z);
 b.wire(g,'2bond',t=>[-.047+.056*t,.584+.037*t+.036*Math.sin(Math.PI*t),.006],10,.003,b.metal(b.gold),0,0,z);
 const a=b.keep('2led',()=>{const v=[[0,0],[.118,0],[.118,.029],[.1,.031],[.1,.132],[.096,.161],[.083,.188],[.06,.211],[.032,.225],[0,.231]],a=new THREE.LatheGeometry(v.map(k=>new THREE.Vector2(...k)),32),u=a.attributes.position;
 for(let j=0;j<u.count;j++)u.setX(j,Math.min(.091,u.getX(j)));a.computeVertexNormals();return a}),f=fresGlass(b.glass().clone());f.emissive.copy(C(0xff1722));f.emissiveIntensity=0;f.opacity=.36;
 p.fil=b.put(g,a,f,0,y,z);p.glow=b.halo(g,0,y+.12,z,0xff2830,.43);b.screw(g,-.32,.267,z);b.screw(g,.32,.267,z)},
 fuse(g,p){const b=BUILD,z=-.17,y=.437,m=b.metal(b.steel),a=b.metal(0xc3a06c);
 b.slab(g,1.16,.44,.082,.05,M(0x513d32),0,.176,z);const q=b.group(g,0,y,z);q.rotation.z=-1.5708;
 b.turn(q,'2tube',[[.096,-.34],[.106,-.34],[.106,.34],[.096,.34]],28,b.glass(),0,0,0);
 p.fw=b.wire(q,'2wire',t=>[.015*Math.sin(Math.PI*t),.73*(t-.5),0],16,.006,m,0,0,0);
 const jaw=b.keep('2clip',()=>new THREE.LatheGeometry([[.113,-.051],[.129,-.051],[.129,.051],[.113,.051],[.113,-.051]].map(v=>new THREE.Vector2(...v)),24,-.83,4.80159));
 for(const s of [-1,1]){const x=s*.365;b.turn(q,'2end',[[0,-.084],[.109,-.084],[.115,-.074],[.115,.073],[.109,.084],[0,.084]],24,m,0,x,0);
 b.put(q,jaw,a,0,x,0);for(const k of [-1,1])b.rod(g,[x,y+.089,z+k*.081],[x,y+.112,z+k*.096],.012,a);
 b.bar(g,.103,.067,.1,a,x,.295,z);b.rod(g,[x,.273,z],[s*.8,.2,.36],.024,a);b.screw(g,s*.502,.269,z)}},
 motor(g,p){const b=BUILD,y=.68,z=-.18,i=b.body,m=b.metal(b.steel),a=b.metal(b.gold),cu=b.metal(0xc37749);
 for(const s of [-1,1]){const k=M(s<0?0xb93d34:0x365e88);
 b.slab(g,.62,.14,.34,.024,k,0,.43,z+s*.332);b.bar(g,.55,.22,.04,m,0,y,z+s*.253);
 const n=s<0?'N':'S',t=b.sheet('2'+n,64,64,c=>{c.fillStyle=b.css(b.ivory);c.font='bold 58px Arial';c.fillText(n,9,54)});t.alphaTest=.4;b.tile(g,t,.115,.115,0,.779,z+s*.332,-1.571);
 b.bar(g,.53,.1,.12,i,0,.38,z+s*.33);b.bar(g,.1,.23,.12,i,0,.275,z+s*.33);
 const x=s*.659;b.slab(g,.19,.37,.045,.024,i,x,.18,z);b.bar(g,.071,.44,.17,m,x,.45,z);b.drum(g,.088,.106,a,x,y,z).rotation.z=1.571}
 const q=p.spin=b.group(g,0,y,z);b.rod(q,[-.79,0,0],[.765,0,0],.033,m);
 const lam=b.keep('2lam',()=>{const s=new THREE.Shape(),v=[[-.087,-.203],[.087,-.203],[.09,-.168],[.054,-.14],[.054,.14],[.09,.168],[.087,.203],[-.087,.203],[-.09,.168],[-.054,.14],[-.054,-.14],[-.09,-.168]];v.forEach(([x,y],j)=>j?s.lineTo(x,y):s.moveTo(x,y));s.closePath();const a=new THREE.ExtrudeGeometry(s,{depth:.056,bevelEnabled:false});a.rotateY(Math.PI/2);return a});
 for(let j=0;j<6;j++)b.put(q,lam,m,-.18+j*.061,0,0);
 b.wire(q,'2arm',t=>{const h=20*Math.PI*t,c=Math.cos(h),s=Math.sin(h),d=Math.max(Math.abs(c),Math.abs(s));return [.192*c/d,(t-.5)*.275,.072*s/d]},160,.012,cu,0,0,0,5);
 b.drum(q,.085,.195,i,.4,0,0).rotation.z=1.571;
 const seg=b.keep('2split',()=>new THREE.LatheGeometry([[.084,-.087],[.096,-.087],[.096,.087],[.084,.087]].map(v=>new THREE.Vector2(...v)),16,1.62,3.04159));
 for(const s of [-1,1]){const h=b.group(q,.4,0,0);h.rotation.x=s<0?0:Math.PI;b.put(h,seg,cu,0,0,0).rotation.z=-Math.PI/2;
 b.rod(q,[.192,s*.137,0],[.318,0,s*.09],.012,cu);
 b.bar(g,.105,.074,.097,i,.4,y,z+s*.144);b.bar(g,.122,.08,.063,a,.4,y,z+s*.212);
 b.rod(g,[.4,y,z+s*.216],[.4,.219,z+s*.216],.023,a);b.rod(g,[.4,.219,z+s*.216],[s*.8,.2,.36],.023,a)}},
 pcap(g,p){const b=BUILD,z=-.17,y=.606,m=b.metal(0xcbd1d4),a=b.metal(b.gold),i=M(0x44362e);
 b.slab(g,1.29,.6,.045,.04,b.body,0,.176,-.08);b.rod(g,[-.27,.264,z],[.57,.264,z],.032,a);
 const q=p.plate=b.group(g,.09,0,0),l=b.group(g,-.35,0,0);
 for(const [h,s] of [[l,-1],[q,1]]){const x=s*.063;b.slab(h,.121,.22,.059,.022,a,x,.231,z);b.turn(h,'2pillar',[[.053,.293],[.06,.31],[.043,.337],[.043,.435],[.063,.459],[.063,.481]],18,i,x,0,z);
 b.bar(h,.08,.132,.08,a,x,.525,z);b.drum(h,.095,.099,m,x,y,z).rotation.z=1.571;b.turn(h,'2disc',[[0,-.012],[.318,-.012],[.326,-.006],[.326,.006],[.318,.012],[0,.012]],48,m,s*.012,y,z).rotation.z=1.571}
 b.rod(g,[-.413,.264,z],[-.8,.2,.36],.021,a);b.rod(g,[.57,.264,z],[.8,.2,.36],.021,a);
 const t=b.sheet('2mm',1024,128,c=>{c.fillStyle=b.css(b.ivory);c.fillRect(0,0,1024,128);c.fillStyle=b.css(b.ink);c.font='bold 38px Arial';c.textAlign='center';for(let j=0;j<=40;j++){const x=48+23*j;c.fillRect(x,5,2,j%5?26:52);if(!(j%10))c.fillText(j,x,99)}c.fillText('mm',864,99)});
 b.tile(g,t,1024/1150,.124,-.35+(512-48)/1150,.231,.133,-Math.PI/2);b.rod(q,[.055,.279,z+.06],[0,.245,.107],.012,a);
 const mid=b.group(g);mid.updateMatrix=function(){this.position.x=(q.position.x-.35)/2;THREE.Object3D.prototype.updateMatrix.call(this)};
 const d=p.diel=b.group(mid);const f=b.keep('2acrylic',()=>{const f=fresGlass(b.glass().clone());f.color.copy(C(0x87cbdc));f.opacity=.41;return f});
 b.slab(d,.047,.67,.63,.012,f,0,.291,z);b.bar(d,.072,.033,.19,i,0,.931,z)},
 gen(g,p){const b=BUILD,z=-.18,y=.714,m=b.metal(b.steel),a=b.metal(b.gold),i=b.body,cu=b.metal(0xc07b4b);
 b.bar(g,.46,.86,.09,m,0,.652,-.506);
 for(const s of [-1,1]){const h=y+s*.329;b.bar(g,.48,.078,.34,m,0,h,-.352);b.slab(g,.49,.34,.088,.024,M(s>0?0xad3933:0x365c88),0,h-.044,z);
 b.bar(g,.48,.025,.32,m,0,h-s*.066,z);const n=s>0?'N':'S',t=b.sheet('2'+n,64,64,c=>{c.fillStyle=b.css(b.ivory);c.font='bold 58px Arial';c.fillText(n,9,54)});t.alphaTest=.4;b.tile(g,t,.09,.083,0,h,0)}
 b.bar(g,.48,.17,.3,i,0,.255,-.35);
 const q=p.spin=b.group(g,0,y,z);b.rod(q,[-.84,0,0],[.85,0,0],.027,m);
 b.wire(q,'2loop',t=>{const h=8*Math.PI*t,c=Math.cos(h),s=Math.sin(h),d=Math.max(Math.abs(c),Math.abs(s));return [.301*c/d,.213*s/d,(t-.5)*.092]},112,.013,cu,0,0,0);
 b.bar(q,.038,.417,.039,i,0,0,0);b.drum(q,.058,.045,a,0,0,0).rotation.z=1.571;
 for(const s of [-1,1]){const x=.503+s*.088;
 b.drum(q,.076,.084,i,x,0,0).rotation.z=1.571;b.drum(q,.083,.059,a,x,0,0).rotation.z=1.571;
 b.rod(q,[.301,0,s*.046],[x,0,s*.067],.012,cu);
 b.bar(g,.052,.068,.08,i,x,y,z+.121);b.rod(g,[x,y,z+.166],[x,.254,.105],.023,a);b.rod(g,[x,.254,.105],[s*.8,.2,.36],.021,a);
 const u=s<0?-.54:.746;b.slab(g,.169,.39,.048,.022,i,u,.174,z);b.bar(g,.07,.47,.14,m,u,.465,z);b.drum(g,.079,.1,a,u,y,z).rotation.z=1.571}
 const rim=b.keep('2wheel',()=>new THREE.TorusGeometry(.207,.023,8,32));b.put(q,rim,m,-.771,0,0).rotation.y=1.571;
 for(let j=0;j<3;j++){const h=j*2.094;b.rod(q,[-.771,0,0],[-.771,.208*Math.sin(h),.208*Math.cos(h)],.017,m)}
 b.rod(q,[-.769,0,.207],[-.97,0,.207],.032,i)},
 core(g,p){const b=BUILD,y=.545,z=-.16,m=M(0x3a4046,{metalness:.55,roughness:.5}),e=M(0x7b848d,{metalness:.7,roughness:.35});
  b.bar(g,5.9,.17,.17,m,0,y,z);b.bar(g,5.9,.17,.17,m,0,y,z-1.3);
  for(const q of[-1,1]){b.bar(g,.17,.17,1.47,m,q*2.865,y,z-.65);for(const w of[0,-1.3])b.bar(g,.22,y-.09,.22,e,q*2.865,(y-.09)/2,z+w)}
  for(let i=-5;i<=5;i++)b.bar(g,.014,.185,.185,e,i*.5,y,z-1.3);
  const pk=mesh(new THREE.BoxGeometry(6,.5,1.75),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}),0,y,z-.65);pk.castShadow=pk.receiveShadow=false;g.add(pk)},
 compass(g,p){const b=BUILD,m=b.metal(b.gold);
 b.turn(g,'2bowl',[[0,0],[.385,0],[.417,.021],[.432,.042],[.432,.117],[.421,.138],[.392,.138],[.386,.119],[.382,.038],[0,.038]],48,m,0,0,0);
 const t=b.sheet('2rose',512,512,c=>{c.fillStyle=b.css(b.ivory);c.fillRect(0,0,512,512);c.translate(256,256);c.textAlign='center';c.textBaseline='middle';
 for(let j=0;j<180;j++){const h=j*Math.PI/90,cx=Math.cos(h),cy=Math.sin(h),r=j%5?233:218;c.strokeStyle=b.css(b.ink);c.lineWidth=j%5?1.8:3;c.beginPath();c.moveTo(r*cx,r*cy);c.lineTo(248*cx,248*cy);c.stroke();if(!(j%15)){const card=j%45===0;c.fillStyle=b.css(j===0?0xa0332e:b.ink);c.font=card?'bold 58px serif':'24px Arial';const d=card?176:192;c.fillText(card?'NESW'[j/45]:2*j,d*cx,d*cy)}}});
 b.put(g,b.keep('2card',()=>new THREE.CircleGeometry(.381,48)),t,0,.041,0).rotation.x=-Math.PI/2;
 const q=p.ndl=b.group(g,0,.078,0),v=b.keep('2hand',()=>{const s=new THREE.Shape();s.moveTo(0,-.045);s.lineTo(.309,0);s.lineTo(0,.045);s.closePath();const a=new THREE.ExtrudeGeometry(s,{depth:.009,bevelEnabled:false});a.rotateX(-Math.PI/2);return a});
 for(const s of [-1,1])b.put(q,v,s>0?M(0xba3931):b.metal(0xc9ced0),0,0,0).rotation.y=s>0?0:Math.PI;
 b.drum(g,.029,.054,m,0,.072,0);b.drum(g,.016,.013,M(0x673b40),0,.104,0);b.turn(g,'2lens',[[.39,.122],[.28,.134],[0,.143]],48,b.glass(),0,0,0)}
};
const GSET={lamp:1,ind:1,neon:1,am:1,vm:1,gal:1};function pcapPose(p,k){p.plate.position.x+=(-.23+(p.d-1)/9*.58-p.plate.position.x)*k;p.diel.position.y+=((p.k>1?0:.8)-p.diel.position.y)*k;p.diel.visible=p.diel.position.y<.76}
function build(p){const g=new THREE.Group(),t=p.t;p.term=[];
 if(t==='jn'){const b=BUILD,m=b.metal(b.gold);b.drum(g,.25,.05,M(SK.base.plate,{roughness:.46}),0,.03,0,36);b.turn(g,'jnp',[[.15,.05],[.15,.09],[.085,.11],[.085,.17],[.13,.19],[.13,.245],[.1,.262],[0,.262]],32,m,0,0,0);
  const pk=sph(.36,new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}),0,.2,0);pk.castShadow=pk.receiveShadow=false;pk.userData.term={p,i:0};const h=new THREE.Sprite(new THREE.SpriteMaterial({map:haloTex,color:C(BR.cyan),transparent:true,depthTest:false,blending:THREE.AdditiveBlending}));h.scale.setScalar(.8);h.visible=false;pk.add(h);pk.userData.halo=h;g.add(pk);p.term.push(pk)}
 else if(!TY[t].noterm){BUILD.base(g,t);PA.sym(g,t);for(const i of[0,1]){const x=i?.8:-.8;BUILD.post(g,x,TY[t].pol?(i?SK.base.neg:0xd62a2a):SK.base.post);
   const pk=sph(.34,new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}),x,.5,.42);pk.castShadow=pk.receiveShadow=false;pk.userData.term={p,i};
   const h=new THREE.Sprite(new THREE.SpriteMaterial({map:haloTex,color:C(BR.cyan),transparent:true,depthTest:false,blending:THREE.AdditiveBlending}));h.scale.setScalar(.9);h.visible=false;pk.add(h);pk.userData.halo=h;g.add(pk);p.term.push(pk)}}
 if(GSET[t]){BUILD[t]?BUILD[t](g,p):BUILD.meter(g,p,t);if(p.nd)p.nd.children[0].material=M(0xd62a2a,{emissive:0xd62a2a,emissiveIntensity:.3,roughness:.4});
  if(t==='lamp'||t==='neon')for(const s of[-1,1])lead(g,[[s*(t==='lamp'?.32:.26),.2,-.12],[s*.6,.2,-.06],[s*.82,.2,.1],[s*.8,.2,.36]],MT.blk,.02)}
 else if(t==='jn'){}else if(BUILD2[t]){BUILD2[t](g,p);if(t==='pcap')p.gapX=pcapPose}else if(PA[t])PA[t](g,p);else g.add(box(.9,.5,.5,MT.pl,0,.42,-.15));
 p.lc=document.createElement('canvas');p.lc.width=320;p.lc.height=116;p.lt=new THREE.CanvasTexture(p.lc);p.lt.encoding=THREE.sRGBEncoding;const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:p.lt,depthTest:false,transparent:true,sizeAttenuation:false}));sp.scale.set(.09*LS*SK.tagK,.0326*LS*SK.tagK,1);p.sp=sp;SK.tag.front?sp.position.set(0,.05,TY[t].noterm?.62:1.0):sp.position.set(0,t==='mag'||t==='compass'||t==='core'?1.05:(t==='am'||t==='vm'||t==='gal')?1.95:t==='lamp'?2.05:1.85,-.3);sp.renderOrder=5;sp.visible=t!=='jn';g.add(sp);
 p.fr=new THREE.Mesh(new THREE.PlaneGeometry(3.5,2.5),new THREE.MeshBasicMaterial({map:ringTex,color:C(BR.red),transparent:true,depthWrite:false}));p.fr.rotation.x=-Math.PI/2;p.fr.position.y=.03;p.fr.renderOrder=3;p.fr.visible=false;g.add(p.fr);
 if(!TY[t].noterm&&t!=='jn'){const sh=new THREE.Mesh(SHG||(SHG=new THREE.PlaneGeometry(3.15,2.3)),SHM||(SHM=new THREE.MeshBasicMaterial({map:shTex(),transparent:true,depthWrite:false,opacity:.6})));sh.rotation.x=-Math.PI/2;sh.position.y=.009;sh.renderOrder=1;sh.raycast=()=>{};sh.castShadow=sh.receiveShadow=false;p.csh=sh;g.add(sh)}
 g.traverse(o=>{if(!o.userData.term&&!o.isSprite&&o!==p.fr&&o!==p.csh)o.userData.part=p});p.g=g;return g}
/* صور المكتبة: تُرسم من النماذج نفسها، فما يراه الأستاذ في الشريط هو ما ينزل على المنضدة */
const LIB=[['المصادر',['bat','psu','ac','gen']],['عناصر R‑L‑C',['res','rheo','cap','pcap','ind']],['مصابيح وكواشف',['lamp','led','neon']],['تحكّم وحماية',['sw','dio','fuse','jn']],['أجهزة القياس',['am','vm','gal']],['مغناطيسية وحركة',['mag','core','compass','motor']]];
function freePart(p){const keep=new Set([SHG,...BUILD.cache.values()]);p.g.traverse(o=>{if(o.isMesh&&o.geometry&&!keep.has(o.geometry))o.geometry.dispose()});if(p.lt)p.lt.dispose();if(p.sp)p.sp.material.dispose();if(p.fr)p.fr.material.dispose();for(const t of p.term||[]){t.material.dispose();if(t.userData.halo)t.userData.halo.material.dispose()}}
function thumb(t,w=384,h=288){const sc=new THREE.Scene(),p={t,closed:true,bad:false};for(const k in TY[t].vars)p[k]=TY[t].vars[k][0];sc.background=new THREE.Color(SK.thumbBg||0x1a2545);sc.environment=scene.environment;
 sc.add(new THREE.HemisphereLight(0xdde6ff,0x1a2238,.55));const d=new THREE.DirectionalLight(0xfff2d8,1.5);d.position.set(3,6,5);sc.add(d);const g=build(p);p.sp.visible=false;p.fr.visible=false;if(p.lev)p.lev.rotation.z=.32;if(p.nd)p.nd.rotation.z=t==='gal'?.25:.5;sc.add(g);
 const big=t==='am'||t==='vm'||t==='gal',c=new THREE.PerspectiveCamera(27,w/h,.1,50);const sm=TY[t].noterm;c.position.set(sm?1.25:1.95,sm?1.5:big?2.4:2.15,sm?2.3:big?4.3:3.7);c.lookAt(0,big?.58:sm?.12:t==='lamp'?.7:t==='neon'||t==='cap'||t==='gen'?.6:.46,-.03);
 ren.setRenderTarget(null);ren.setSize(w,h,false);ren.render(sc,c);const k=document.createElement('canvas');k.width=w;k.height=h;k.getContext('2d').drawImage(ren.domElement,0,0,w,h);g.traverse(o=>{if(o.geometry)o.geometry.dispose()});return k.toDataURL('image/webp',.88)}
function thumbsAll(){const pr=ren.getPixelRatio();try{ren.setPixelRatio(1);for(const t in TY)THB[t]=thumb(t)}catch(e){console.error(e)}ren.setPixelRatio(pr);size();dockUI()}
function dockUI(){const it=k=>`<button class="dk" data-t="${k}" title="${TY[k].n}: اسحبها إلى المنضدة">${THB[k]?`<img src="${THB[k]}" alt="" draggable="false">`:`<svg viewBox="0 0 40 24" aria-hidden="true">${ICON[k]}</svg>`}<span>${DN[k]||TY[k].n}</span></button>`;
 el('b3dock').innerHTML='<div class="lcats" role="tablist" aria-label="تصنيفات المكتبة">'+[['كل القطع']].concat(LIB).map((c,i)=>`<button role="tab" aria-selected="${i-1===libCat}" data-c="${i-1}">${c[0]}</button>`).join('')+'</div><div class="lgi">'+(libCat<0?LIB.map(c=>c[1].map(it).join('')).join('<i class="lsep" aria-hidden="true"></i>'):LIB[libCat][1].map(it).join(''))+'</div>'}
function label(p,force){const meter=p.t==='am'||p.t==='vm'||p.t==='gal',s=TY[p.t].val(p),key=s+(p===sel)+p.bad+p.flag+nth(p);if(!force&&key===p.ls)return;p.ls=key;if(p.t==='res')resBands(p);const x=p.lc.getContext('2d'),G=SK.tag,hot=p.flag==='err'?'#FF5A5F':p.flag==='warn'?'#FFB020':p===sel?G.hot:null;
 x.clearRect(0,0,320,116);if(SK.tag.front){const nm=p.t==='mag'?'':p.nm&&p.t!=='sw'?(DN[p.t]||TY[p.t].n)+' '+p.nm:p.nm||(p.t==='led'?'LED':(DN[p.t]||TY[p.t].n)+nth(p)),ft='600 40px ';let f1='600 34px '+G.fb,f2=ft+G.fm;x.textBaseline='middle';x.font=f1;const w1=x.measureText(nm).width;x.font=f2;const v=p.t==='mag'?'شدة '+p.B:TY[p.t].noterm||p.t==='dio'?(p.bad?s:''):s.replace(/^LED · /,''),w2=v?x.measureText(v).width:0,tw=w1+w2+(v?22:0),k=Math.min(1,284/tw);p.lw=(tw+36)*k/320;x.save();x.translate(160,58);x.scale(k,k);rr(x,-tw/2-18,-31,tw+36,62,14);x.fillStyle=hot||G.bg;x.fill();x.textAlign='right';x.direction='rtl';x.font=f1;x.fillStyle=hot?'#171619':G.name;x.fillText(nm,tw/2,2);if(v){x.textAlign='left';x.direction=/[\u0600-\u06FF]/.test(v)?'rtl':'ltr';x.font=f2;x.fillStyle=hot?'#171619':meter?G.meter:G.val;x.fillText(v,-tw/2,2)}x.restore();x.direction='inherit';x.textBaseline='alphabetic';p.lt.needsUpdate=true;return}p.lw=.96;rr(x,6,6,308,104,30);x.fillStyle=G.bg;x.fill();x.lineWidth=hot?5:2;x.strokeStyle=hot||G.line;x.stroke();
 x.textAlign='center';x.fillStyle=hot||G.name;x.font='500 27px '+G.fb;x.fillText(p.nm||TY[p.t].n,160,45);x.fillStyle=p.bad?'#FF5A5F':meter?G.meter:G.val;x.font=(meter?'700 34px ':'400 30px ')+G.fm;x.fillText(s,160,92);p.lt.needsUpdate=true}

/* ── إضافة وحذف وأسلاك ── */
function place(p,x,z){if(SPC)return place3(p,x,p.ty||0,z);p.tx=MU.clamp(Math.round(x*4)/4,-6.75,6.75);p.tz=MU.clamp(Math.round(z*4)/4,-2.5,3)}
/* التثبيت: القطع ذات الألواح لا تتراكب. إذا أُفلتت قطعة فوق أخرى تنزاح إلى أقرب موضع فارغ على الشبكة (المغناطيس والبوصلة حرّان ليقتربا من الملف) */
const foot=p=>p.t==='jn'?[.5,.5]:Math.round(p.rot/(Math.PI/2))%2?[1.42,2.26]:[2.26,1.42],hits=(p,x,z)=>SPC?hit3(p,x,p.ty||0,z):parts.some(q=>q!==p&&!TY[q.t].noterm&&Math.abs(q.tx-x)<(foot(p)[0]+foot(q)[0])/2&&Math.abs(q.tz-z)<(foot(p)[1]+foot(q)[1])/2);
const FULL='المنضدة ممتلئة: احذف قطعة لتضيف غيرها.';
function addU(t,vals){const p=add(t,null,null,vals);if(t==='sw'&&!vals&&ms&&!ms.sol.length)p.closed=false;if(!TY[t].noterm&&hits(p,p.tx,p.tz)&&!settle(p)){delPart(p);say3('warn',FULL);return null}return p}
function freeSpot(p){let b=null,bd=1e9;for(let x=-6.75;x<=6.75;x+=.25)for(let z=-2.5;z<=3;z+=.25){const d=(x-p.tx)**2+(z-p.tz)**2;if(d<bd&&!hits(p,x,z)){bd=d;b=[x,z]}}return b}
/* قطعة بلا أسلاك أُفلتت فوق سلك: يمكن إدراجها على التوالي في مساره */
function insWire(p){if(TY[p.t].noterm||wires.some(w=>w.a.p===p||w.b2.p===p))return null;let b=null,bd=1.5*1.5;for(const w of wires){if(!w.c||w.sy)continue;for(let k=2;k<=18;k++){const q=w.c.getPoint(k/20),d=(q.x-p.tx)**2+(q.z-p.tz)**2+(SPC?(q.y-(p.ty||0)-.4)**2:0);if(d<bd){bd=d;b=w}}}return b}
function settle(p){if(SPC)return !TY[p.t].noterm&&settle3(p);if(TY[p.t].noterm||!hits(p,p.tx,p.tz))return false;let b=null,bd=1e9;for(let x=-6.75;x<=6.75;x+=.25)for(let z=-2.5;z<=3;z+=.25){const d=(x-p.tx)**2+(z-p.tz)**2;if(d<bd&&!hits(p,x,z)){bd=d;b=[x,z]}}
 if(!b)return false;p.tx=b[0];p.tz=b[1];say3('info','أُزيحت القطعة إلى أقرب مكان فارغ حتى لا تتراكب مع قطعة أخرى.');return true}
let UID=0;const KEEP=new Map(),RUN=['vp','ip','vd','th','om','ph','Cl','avg','hot','vh','lum','sa'];
/* لافتات متراكبة: نزيح اللاحقة على الشاشة بقدر التراكب فقط، فتُقرأ كلها */
let dcT=0;const dcV=new V3();function declutter(t){if(t-dcT<140)return;dcT=t;const W=wrap.clientWidth,H=wrap.clientHeight;if(!W||!H)return;const L=[],P5=cam.projectionMatrix.elements[5],P0=cam.projectionMatrix.elements[0];
 for(const p of parts){const s=p.sp;if(!s||!s.visible||!p.lw)continue;s.getWorldPosition(dcV);dcV.project(cam);if(dcV.z>1)continue;const w=s.scale.x*P0*W/2*p.lw,h=s.scale.y*P5*H/2*.5;L.push({p,x:(dcV.x+1)/2*W,y:(1-dcV.y)/2*H,w,h,hh:s.scale.y*P5*H/2})}
 L.sort((a,b)=>b.y-a.y||a.x-b.x);const D=[];for(const a of L){let dy=0;for(let k=0;k<6;k++){const c=D.find(b=>Math.abs(a.x-b.x)<(a.w+b.w)/2-2&&Math.abs(a.y+dy-b.Y)<(a.h+b.h)/2-1);if(!c)break;dy=c.Y-(a.h+c.h)/2-a.y}if(dy<-2.6*a.h)dy=-2.6*a.h;a.Y=a.y+dy;D.push(a);const q=.5+dy/a.hh,s=a.p.sp;if(Math.abs(s.center.y-q)>.004)s.center.y+=(q-s.center.y)*.6}}
/* لافتة القطعة المقلوبة تبقى أمامها لا خلفها */
function tagZ(p){if(!SK.tag.front||!p.sp)return;const z0=TY[p.t].noterm?.62:1;p.sp.position.z=Math.cos(p.g.rotation.y)<-.2?-z0:z0}
function add(t,x,z,vals){const p={t,closed:t==='sw',bad:false,i:0,v:0,vp:0,ip:0,vd:0,pk:0,avg:0,show:0,H:[],rot:0,dl:0,lam:null,th:0,heat:0,lit:0,ng:0,vk:0,vh:0,flag:null,uid:++UID};for(const k in TY[t].vars)p[k]=TY[t].vars[k][0];Object.assign(p,vals);if(t==='ind'){if(vals&&vals.N!=null&&vals.L==null)p.L=(vals.N/300)**2;p.N=turns(p)}if(t==='vm'&&p.nm)p.nm0=p.nm;p.ty=SPC?p.y||0:0;delete p.y;if(!SPC)p.tilt=p.pin=0;
 if(x==null&&SPC){const c=ctl.target;p.tx=c.x;p.ty=MU.clamp(c.y-.5,SPB[1],SPB[2]);p.tz=c.z;place3(p,p.tx,p.ty,p.tz);settle3(p,1);x=p.tx;z=p.tz}
 else if(x==null){let ok=false;for(let zz=-1.5;zz<=2.6&&!ok;zz+=1.95)for(let xx=-5.4;xx<=5.4&&!ok;xx+=2.7)if(!parts.some(q=>Math.abs(q.tx-xx)<2.5&&Math.abs(q.tz-zz)<1.7)){x=xx;z=zz;ok=true}if(!ok){x=0;z=0}}
 place(p,x,z);scene.add(build(p));p.g.rotation.order='YXZ';p.g.position.set(p.tx,SPC?p.ty+(RM?0:.7):RM?0:2.4,p.tz);p.g.rotation.y=p.rot;p.g.rotation.x=p.tilt||0;tagZ(p);parts.push(p);label(p,1);return p}
function delWire(w){scene.remove(w.m);w.m.geometry.dispose();w.m.material.dispose();w.b.forEach(b=>b.material.dispose());w.pl.forEach(k=>scene.remove(k));w.b.forEach(b=>scene.remove(b));wires.splice(wires.indexOf(w),1);recolor();wires.forEach(q=>{if(same(q.a,w.a)||same(q.a,w.b2)||same(q.b2,w.a)||same(q.b2,w.b2))wireGeo(q)})}
function delPart(p){KEEP.delete(p.uid);KEEP.set(p.uid,RUN.map(k=>p[k]));if(KEEP.size>200)KEEP.delete(KEEP.keys().next().value);if(act&&(act.p===p||(act.from&&act.from.p===p)||(act.to&&act.to.p===p)))drop();if(arm&&arm.p===p)arm=null;if(hover&&hover.p===p)hover=null;if(spawn&&spawn.p===p)spawn=null;wires.filter(w=>w.a.p===p||w.b2.p===p).forEach(delWire);scene.remove(p.g);if(p.sh3)scene.remove(p.sh3);freePart(p);parts.splice(parts.indexOf(p),1)}
function tpos(t){return t.p.t==='jn'?t.p.g.localToWorld(new V3(0,.2,0)):t.p.g.localToWorld(new V3(t.i?.8:-.8,.56,.42))}
function curve(a,b){const d=a.distanceTo(b),m=a.clone().add(b).multiplyScalar(.5);m.y+=.6+d*.17;return new THREE.QuadraticBezierCurve3(a,m,b)}
let PLG;const plugGeo=()=>PLG||(PLG=new THREE.LatheGeometry([[.03,0],[.064,.012],[.068,.17],[.05,.21],[.036,.3],[0,.3]].map(q=>new V2(q[0],q[1])),14));
/* ── مسار السلك على المنضدة ──
   يخرج السلك من المقبس، ينزل إلى سطح المنضدة، يلتفّ حول القطع ولا يخترقها، ثم يصعد إلى الطرف الثاني (كأسلاك المختبر الحقيقية).
   المسار أقصر طريق في مخطّط رؤية رؤوسه زوايا القطع. في العوالم التي تطفو فيها القطع يبقى قوساً في الهواء. */
let SPC=false;const WR=.052,BND=[-7.82,-3.06,7.82,4.66],PADW=.11,WCOL={pos:0xe5383b,neg:0x3b82f6},WPAL=[0xfcd904,0x3ddc97,0xf2f5fa,0xb58cff,0xff9f43,0x35d4f0];
const WNM=()=>['أحمر','أزرق','أصفر','أخضر',WPAL[2]===0x171619?'أسود':'أبيض','بنفسجي','برتقالي','سماوي'];
const segHit=(ax,az,bx,bz,r)=>{let t0=0,t1=1;const dx=bx-ax,dz=bz-az;for(const [q,d] of[[-dx,ax-r[0]],[dx,r[2]-ax],[-dz,az-r[1]],[dz,r[3]-az]]){if(Math.abs(q)<1e-9){if(d<=0)return false}else{const t=d/q;if(q<0){if(t>t1)return false;if(t>t0)t0=t}else{if(t<t0)return false;if(t<t1)t1=t}}}return t1-t0>1e-6};
const inR=(x,z,r)=>x>r[0]&&x<r[2]&&z>r[1]&&z<r[3],inB=(x,z)=>x>=BND[0]&&x<=BND[2]&&z>=BND[1]&&z<=BND[3];
/* ── ترتيب الأسلاك على المنضدة ──
   كرسم الدائرة في الكتاب: خطوط بزوايا قائمة، كل سلك في ممرّ خاص به، يلتفّ حول القطع، وإذا اضطر أن يعبر سلكاً آخر عبره بجسر صغير.
   البحث أقصر مسار على شبكة (الموضع مع الاتجاه): الانعطاف والمشي فوق سلك آخر والتقاطع كلها لها كلفة. */
const GS=.22,GW=71,GH=35,GX0=-7.7,GZ0=-2.95,GN=GW*GH,DI=[1,0,-1,0],DJ=[0,1,0,-1],gX=i=>GX0+i*GS,gZ=j=>GZ0+j*GS;
/* موضع الطرف حسب مكان القطعة النهائي، لا مكانها وهي تتحرك */
function tposT(t){const p=t.p;if(p.t==='jn')return {x:p.tx,z:p.tz};const c=Math.cos(p.rot),s=Math.sin(p.rot),lx=t.i?.8:-.8,lz=.42;return {x:p.tx+c*lx+s*lz,z:p.tz-s*lx+c*lz}}
function rects(){return parts.filter(q=>!TY[q.t].noterm).map(q=>{if(SK.wire&&q.t!=='jn'){/* الرمز أصغر من اللوح، ومركزه على خط الطرفين */const c=Math.cos(q.rot),s=Math.sin(q.rot),x=q.tx+s*.42,z=q.tz+c*.42,hx=Math.abs(c)*.64+Math.abs(s)*.36,hz=Math.abs(s)*.64+Math.abs(c)*.36;return [x-hx,z-hz,x+hx,z+hz,q]}const f=foot(q);return [q.tx-f[0]/2-PADW,q.tz-f[1]/2-PADW,q.tx+f[0]/2+PADW,q.tz+f[1]/2+PADW,q]})}
const layKey=()=>parts.map(q=>TY[q.t].noterm?'':q.uid+':'+q.tx+','+q.tz+','+(Math.round(q.rot/(Math.PI/2))&3)).join('|')+'#'+wires.map(w=>w.a.p.uid+'.'+w.a.i+'-'+w.b2.p.uid+'.'+w.b2.i+(w.via?'@'+w.via:'')).join('|');
/* مخارج الطرف: من أمام اللوح (ثلاثة ممرات متجاورة) أو من جانبه */
function ports(t,R){const T=t.isVector3?t:tposT(t),o=[],free=(i,j,own)=>i>=0&&j>=0&&i<GW&&j<GH&&!R.some(r=>r[4]!==own&&inR(gX(i),gZ(j),r));
 if(t.isVector3){const i=MU.clamp(Math.round((T.x-GX0)/GS),0,GW-1),j=MU.clamp(Math.round((T.z-GZ0)/GS),0,GH-1);for(let d=0;d<4;d++)o.push({i,j,d,c:0,x:T.x,z:T.z});return o}
 const me=R.find(r=>r[4]===t.p),go=(ux,uz,c,lanes)=>{const d=ux>.5?0:uz>.5?1:ux<-.5?2:3;for(const k of lanes){let i,j,x,z;if(d&1){x=T.x+k*GS;i=Math.round((T.x-GX0)/GS)+k;j=d===1?Math.ceil((me[3]-GZ0)/GS+.05):Math.floor((me[1]-GZ0)/GS-.05);z=gZ(j)}else{z=T.z+k*GS;j=Math.round((T.z-GZ0)/GS)+k;i=d===0?Math.ceil((me[2]-GX0)/GS+.05):Math.floor((me[0]-GX0)/GS-.05);x=gX(i)}if(free(i,j,t.p))o.push({i,j,d,c:c+Math.abs(k)*.3,x,z,ax:d&1})}};
 if(t.p.t==='jn'){for(const [x,z] of[[1,0],[0,1],[-1,0],[0,-1]])go(x,z,0,[0]);return o}
 const c=Math.cos(t.p.rot),s=Math.sin(t.p.rot),sg=t.i?1:-1;if(SK.wire){go(sg*c,-sg*s,0,[0]);go(s,c,.12,[0]);go(-s,-c,.12,[0]);return o}go(s,c,0,[0,1,-1]);go(sg*c,-sg*s,.2,[0,1]);return o}
const _g=new Float32Array(GN*4),_f=new Int32Array(GN*4),_b=new Uint8Array(GN);
function astar(S,D,R,H,V){_g.fill(1e9);_f.fill(-1);_b.fill(0);for(const r of R){const i0=Math.max(0,Math.ceil((r[0]-GX0)/GS)),i1=Math.min(GW-1,Math.floor((r[2]-GX0)/GS)),j0=Math.max(0,Math.ceil((r[1]-GZ0)/GS)),j1=Math.min(GH-1,Math.floor((r[3]-GZ0)/GS));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)_b[j*GW+i]=1;if(SK.tag.front&&r[4].t!=='jn'){const q=r[4],s=Math.round(Math.sin(q.rot)),c=Math.round(Math.cos(q.rot)),cx=q.tx+s*1.12,cz=q.tz+c*1.12,hx=s?.3:.62,hz=s?.62:.3;for(let j=0;j<GH;j++)for(let i=0;i<GW;i++)if(Math.abs(gX(i)-cx)<hx&&Math.abs(gZ(j)-cz)<hz&&!_b[j*GW+i])_b[j*GW+i]=2}}
 const hp=[],hk=[],push=(k,v)=>{let c=hp.length;hp.push(v);hk.push(k);while(c){const q=(c-1)>>1;if(hk[q]<=k)break;hp[c]=hp[q];hk[c]=hk[q];c=q}hp[c]=v;hk[c]=k},pop=()=>{const r=hp[0],v=hp.pop(),k=hk.pop(),n=hp.length;if(n){let c=0;for(;;){let q=2*c+1;if(q>=n)break;if(q+1<n&&hk[q+1]<hk[q])q++;if(hk[q]>=k)break;hp[c]=hp[q];hk[c]=hk[q];c=q}hp[c]=v;hk[c]=k}return r};
 const est=(i,j)=>{let m=1e9;for(const e of D){const d=(Math.abs(e.i-i)+Math.abs(e.j-j))*GS+e.c;if(d<m)m=d}return m},SS=new Map(),TURN=.42;
 for(const e of S){const v=(e.j*GW+e.i)*4+e.d;if(e.c<_g[v]){_g[v]=e.c;SS.set(v,e);push(e.c+est(e.i,e.j),v)}}
 const DD=new Map();for(const e of D){const k=e.j*GW+e.i;if(!DD.has(k))DD.set(k,[]);DD.get(k).push(e)}let best=1e9,end=-1,de=null;
 while(hp.length){if(hk[0]>=best)break;const v=pop(),d=v&3,n=v>>2,i=n%GW,j=(n/GW)|0,g=_g[v];const dl=DD.get(n);if(dl)for(const e of dl){const c=g+e.c+(e.free||((d+2)&3)===e.d?0:TURN);if(c<best){best=c;end=v;de=e}}
  for(let q=0;q<4;q++){if(((q+2)&3)===d)continue;const a=i+DI[q],b=j+DJ[q];if(a<0||b<0||a>=GW||b>=GH)continue;const m=b*GW+a;if(_b[m]===1)continue;const hz=!(q&1),c=g+GS+(_b[m]===2?.13:0)+(q===d?0:TURN)+(hz?(H[m]?1.4:0)+(H[n]&&H[m]?1.4:0)+(V[m]?.55:0):(V[m]?1.4:0)+(V[n]&&V[m]?1.4:0)+(H[m]?.55:0)),u=m*4+q;if(c<_g[u]-1e-6){_g[u]=c;_f[u]=v;push(c+est(a,b),u)}}}
 if(end<0)return null;const N=[];let v=end;for(;;){N.push([(v>>2)%GW,((v>>2)/GW)|0]);if(_f[v]<0)break;v=_f[v]}return {N:N.reverse(),s:SS.get(v),d:de}}
const occ=skip=>{const H=new Uint8Array(GN),V=new Uint8Array(GN);for(const w of wires)if(w!==skip&&w.N)for(const N of w.N)for(let k=0;k<N.length;k++){const a=N[k],m=a[1]*GW+a[0],p=N[k-1],n=N[k+1],h=(p&&p[1]===a[1])||(n&&n[1]===a[1]),v=(p&&p[0]===a[0])||(n&&n[0]===a[0]);if(h)H[m]=1;if(v)V[m]=1}return [H,V]};
/* من عُقد الشبكة إلى نقاط: تُدمج المستقيمات، وتُضبط أول وآخر قطعة على خط الطرف تماماً */
function poly(r,a,b){const C=[];r.N.forEach((n,k)=>{const p=r.N[k-1],q=r.N[k+1];if(!p||!q||(q[0]-n[0]!==n[0]-p[0])||(q[1]-n[1]!==n[1]-p[1]))C.push([gX(n[0]),gZ(n[1])])});if(C.length===1)C.push(C[0].slice());
 const fit=(k,k2,e)=>{const c=C[k],o=C[k2],vert=Math.abs(c[0]-o[0])<1e-6&&Math.abs(c[1]-o[1])>1e-6;if(e.ax===undefined){if(vert){c[0]=o[0]=e.x;c[1]=e.z}else{c[1]=o[1]=e.z;c[0]=e.x}return}if(e.ax){if(vert)o[0]=e.x;c[0]=e.x}else{if(!vert)o[1]=e.z;c[1]=e.z}};
 fit(0,1,r.s);fit(C.length-1,C.length-2,r.d);const E=t=>{const T=t.isVector3?t:tposT(t);return [T.x,T.z]},P=[E(a)];for(const c of C){const l=P[P.length-1];if(Math.hypot(c[0]-l[0],c[1]-l[1])>.03)P.push(c)}const z=E(b),l=P[P.length-1];if(Math.hypot(z[0]-l[0],z[1]-l[1])>.03||P.length<2)P.push(z);return P}
function route(a,b,skip,O,R){R=R||rects();O=O||occ(skip);const S=ports(a,R),D=ports(b,R);if(b.isVector3)D.forEach(e=>e.free=1);if(!S.length||!D.length)return null;const r=astar(S,D,R,O[0],O[1]);if(!r)return null;const P=poly(r,a,b);P.N=[r.N];return P}
function routeW(w,O,R){if(w.via){const v=new V3(w.via[0],0,w.via[1]),a=route(w.a,v,w,O,R),b=a&&route(w.b2,v,w,O,R);if(a&&b){const P=a.concat(b.slice().reverse().slice(1));P.N=[a.N[0],b.N[0]];return P}}return route(w.a,w.b2,w,O,R)}
/* ترتيب كل الأسلاك معاً: الأقصر أولاً فيأخذ الممر المباشر. أثناء السحب تُرتَّب أسلاك القطعة المسحوبة فقط */
let LKEY='';function lanes(all){if(SK.hover>.05||SPC)return;const key=layKey();if(key===LKEY&&!all)return;LKEY=key;const R=rects(),mv=!all&&act&&act.k==='part'&&act.moved?act.p:null,rr0=mv&&R.find(r=>r[4]===mv),cut=w=>w.P&&rr0&&w.P.some((q,k)=>k&&segHit(w.P[k-1][0],w.P[k-1][1],q[0],q[1],rr0));
 const L=wires.filter(w=>!mv||!w.P||w.a.p===mv||w.b2.p===mv||cut(w)),d=w=>{const a=tposT(w.a),b=tposT(w.b2);return Math.abs(a.x-b.x)+Math.abs(a.z-b.z)+(w.via?50:0)};for(const w of L)w.N=null;L.sort((a,b)=>d(a)-d(b)||a.a.p.uid-b.a.p.uid);
 for(const w of L){const P=routeW(w,occ(w),R);w.P=P;w.N=P?P.N:null;w.dirty=1}
 if(!mv&&L.length>2)for(const w of L.slice(0,-1)){const P=routeW(w,occ(w),R);if(P){w.P=P;w.N=P.N}}
 bridges()}
/* الجسور: عند كل تقاطع يرتفع السلك الأحدث فوق الأقدم */
function bridges(){const sg=w=>{const o=[];if(w.P)for(let k=1;k<w.P.length;k++){const a=w.P[k-1],b=w.P[k];o.push([a[0],a[1],b[0],b[1]])}return o},G=wires.map(sg);wires.forEach((w,j)=>{const o=[];for(let i=0;i<j;i++)for(const s of G[j])for(const q of G[i]){const h1=Math.abs(s[1]-s[3])<.02,h2=Math.abs(q[1]-q[3])<.02;if(h1===h2)continue;const [h,v]=h1?[s,q]:[q,s],x=v[0],z=h[1];if(x>Math.min(h[0],h[2])+.04&&x<Math.max(h[0],h[2])-.04&&z>Math.min(v[1],v[3])+.04&&z<Math.max(v[1],v[3])-.04)o.push([x,z])}const k=JSON.stringify(o);if(k!==w.hk){w.hk=k;w.hop=o;w.dirty=1}})}
/* من مسار مسطّح إلى سلك: زوايا مدوّرة صغيرة، نزول قصير من المقبس إلى المنضدة، وارتفاع فوق الجسور */
function lay(P,yA,yB,free,hop){const O=[P[0]];for(let i=1;i<P.length-1;i++){const a=P[i-1],v=P[i],b=P[i+1],l1=Math.hypot(v[0]-a[0],v[1]-a[1]),l2=Math.hypot(b[0]-v[0],b[1]-v[1]),c=Math.min(.17,l1*.48,l2*.48);if(c<.02){O.push(v);continue}
  const p=[v[0]+(a[0]-v[0])/l1*c,v[1]+(a[1]-v[1])/l1*c],q=[v[0]+(b[0]-v[0])/l2*c,v[1]+(b[1]-v[1])/l2*c];for(let k=0;k<=4;k++){const u=k/4,w=1-u;O.push([w*w*p[0]+2*w*u*v[0]+u*u*q[0],w*w*p[1]+2*w*u*v[1]+u*u*q[1]])}}O.push(P[P.length-1]);
 const L=[0];for(let i=1;i<O.length;i++)L.push(L[i-1]+Math.hypot(O[i][0]-O[i-1][0],O[i][1]-O[i-1][1]));const T=Math.max(L[L.length-1],.05),n=MU.clamp(Math.round(T/.1),10,150),La=Math.min(.6,T*.46),f=u=>(1-u)*(1-u)*(1+2*u),HB=.2,HW=.3,
  yb=SK.hover+WR+.006+(Math.min(yA,yB)-SK.hover)*Math.max(0,1-T/1.1)*.6,pts=[];let j=0;
 for(let k=0;k<=n;k++){const sd=T*k/n;while(j<L.length-2&&L[j+1]<sd)j++;const u=(sd-L[j])/Math.max(1e-6,L[j+1]-L[j]),ua=sd/La,ub=(T-sd)/La,X=O[j][0]+(O[j+1][0]-O[j][0])*u,Z=O[j][1]+(O[j+1][1]-O[j][1])*u;let y=yb;if(hop)for(const h of hop){const d=Math.hypot(h[0]-X,h[1]-Z);if(d<HW){const c=Math.cos(d/HW*Math.PI/2);y=Math.max(y,yb+HB*c*c)}}if(ua<1)y+=(yA-y)*f(ua);if(ub<1)y+=(yB-y)*f(ub);
  pts.push(new V3(X,y,Z))}
 const c=new THREE.CatmullRomCurve3(pts,false,'centripetal');c.lay=1;return c}
const stackOf=(w,t)=>{let k=0;for(const q of wires){if(q===w)break;if(same(q.a,t)||same(q.b2,t))k++}return k};
function wireGeo(w){const A=tpos(w.a),B=tpos(w.b2),ka=stackOf(w,w.a)*.17,kb=stackOf(w,w.b2)*.17;w.dirty=0;if(w.pl){w.pl[0].position.set(A.x,A.y-.06+ka,A.z);w.pl[1].position.set(B.x,B.y-.06+kb,B.z)}let g;
 if(SK.wire){if(SK.hover<=.05&&!w.P){w.P=routeW(w);w.N=w.P?w.P.N:null}const o=SK.wire(A,B,w);w.c=o.c;g=new THREE.TubeGeometry(o.c,o.n,o.r,6)}
 else if(SPC){w.c=span(w,ka,kb);g=new THREE.TubeGeometry(w.c,Math.min(160,w.c.points.length*2),WR,8)}
 else{const flat=SK.hover<=.05;if(flat&&!w.P){w.P=routeW(w);w.N=w.P?w.P.N:null}const P=flat&&w.P?w.P.slice():null;if(P){P[0]=[A.x,A.z];P[P.length-1]=[B.x,B.z];w.c=lay(P,A.y+.2+ka,B.y+.2+kb,false,w.hop);g=new THREE.TubeGeometry(w.c,Math.min(240,w.c.points.length*2),WR,8)}else{A.y+=.22+ka;B.y+=.22+kb;w.c=curve(A,B);g=new THREE.TubeGeometry(w.c,30,WR,10)}}
 if(w.m){w.m.geometry.dispose();w.m.geometry=g}w.n=g.index.count;w.len=w.c.getLength();return g}
/* لون واحد لكل عقدة كهربائية: كل ما هو على لونٍ واحد على جهد واحد. الموجب أحمر والسالب أزرق، ولون يختاره المدرّس بيده يبقى */
function recolor(){if(!wires.length)return;const N=nets(),role=new Map();for(const p of parts)if(p.t==='bat'||p.t==='psu')for(const i of[0,1]){const r=N.root(p,i);role.set(r,(role.get(r)||0)|(i?2:1))}
 const pal=WPAL.slice(),mp=new Map();let k=0;for(const w of wires){const r=N.root(w.a.p,w.a.i);if(!mp.has(r)){const o=role.get(r);mp.set(r,o===1?WCOL.pos:o===2?WCOL.neg:pal[k++%pal.length])}if(w.uc)continue;const c=mp.get(r);if(c!==w.col){w.col=c;if(w.sy)w.oc=c;else w.m.material.color.copy(C(c));if(sel&&sel.w===w)w.m.material.emissive.copy(C(c)).multiplyScalar(.45)}}}
/* ── المنضدة الفضائية ──
   بلا سطح: القطعة توضع في أي نقطة من الفراغ. السحب يمشي في المستوي المواجه للناظر، فبتغيير زاوية النظر يتحرك في أي اتجاه، والعجلة أثناء السحب تقرّبها أو تبعدها.
   زر «ثبّت» يجعل القطعة ثابتة: السحب عليها بعد ذلك يدير المنظر ولا يحركها. */
const SPB=[8.5,-3.6,5,6.5],EU=new THREE.Euler(),QT=new THREE.Quaternion(),half=p=>p.t==='jn'?[.22,.22,.22]:[1.125,.72,.705],spq=p=>QT.setFromEuler(EU.set(p.tilt||0,p.rot,0,'YXZ'));
function box3(p,x,y,z){const h=half(p),q=spq(p).clone(),c=new V3(0,p.t==='jn'?.2:.62,0).applyQuaternion(q),e=[0,0,0];for(const [k,v] of[[0,new V3(1,0,0)],[1,new V3(0,1,0)],[2,new V3(0,0,1)]]){v.applyQuaternion(q);e[0]+=Math.abs(v.x)*h[k];e[1]+=Math.abs(v.y)*h[k];e[2]+=Math.abs(v.z)*h[k]}return [x+c.x-e[0],y+c.y-e[1],z+c.z-e[2],x+c.x+e[0],y+c.y+e[1],z+c.z+e[2]]}
const hit3=(p,x,y,z)=>{if(TY[p.t].noterm)return false;const a=box3(p,x,y,z);return parts.some(q=>{if(q===p||TY[q.t].noterm)return false;const b=box3(q,q.tx,q.ty||0,q.tz);const E=.02;return a[0]<b[3]-E&&b[0]<a[3]-E&&a[1]<b[4]-E&&b[1]<a[4]-E&&a[2]<b[5]-E&&b[2]<a[5]-E})};
function place3(p,x,y,z,snap){const r=v=>Math.round(v*20)/20;if(snap)for(const q of parts){if(q===p||q.t==='jn')continue;if(Math.abs(q.tx-x)<.13)x=q.tx;if(Math.abs((q.ty||0)-y)<.13)y=q.ty||0;if(Math.abs(q.tz-z)<.13)z=q.tz}
 p.tx=MU.clamp(r(x),-SPB[0],SPB[0]);p.ty=MU.clamp(r(y),SPB[1],SPB[2]);p.tz=MU.clamp(r(z),-SPB[3],SPB[3])}
function settle3(p,quiet){if(!hit3(p,p.tx,p.ty,p.tz))return false;const R=new V3(1,0,0).applyQuaternion(cam.quaternion),U=new V3(0,1,0).applyQuaternion(cam.quaternion),F=R.clone().cross(U);let b=null;
 for(let r=.25;r<9&&!b;r+=.25)for(let k=0;k<20&&!b;k++){const a=k*Math.PI/8,v=k<16?R.clone().multiplyScalar(Math.cos(a)).addScaledVector(U,Math.sin(a)):F.clone().multiplyScalar(k&1?1:-1);const x=p.tx+v.x*r,y=p.ty+v.y*r,z=p.tz+v.z*r;if(Math.abs(x)<=SPB[0]&&y>=SPB[1]&&y<=SPB[2]&&Math.abs(z)<=SPB[3]&&!hit3(p,x,y,z))b=[x,y,z]}
 if(!b)return false;place3(p,...b);if(!quiet)say3('info','أُزيحت القطعة قليلاً حتى لا تتداخل مع قطعة أخرى.');return true}
const camDir=()=>cam.getWorldDirection(new V3());
function planeAt(v){return new THREE.Plane().setFromNormalAndCoplanarPoint(camDir().negate(),v)}
/* نقطة على السلك تحت المؤشر: منها يتفرّع السلك في الفراغ */
function onWire(w,e){let b=null,bd=1e9;for(let k=0;k<=60;k++){const v=w.c.getPoint(k/60),q=scrOf(v),d=(q[0]-e.clientX)**2+(q[1]-e.clientY)**2;if(d<bd){bd=d;b=v.clone()}}return b}
const tapAt=(w,e)=>SPC?onWire(w,e):ground();
/* سلك في الفراغ: يخرج من واجهة القطعة ثم يمشي على المحاور الثلاثة بزوايا قائمة، ويختار أقل المسارات طولاً وانعطافاً واصطداماً */
const XYZ=['x','y','z'],PERM=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
function mouth(t,k,to){if(t.p.t==='jn'){const c=tpos(t);if(!to)return [c,c.clone()];const d=to.clone().sub(c),m=Math.abs(d.x)>Math.abs(d.y)?(Math.abs(d.x)>Math.abs(d.z)?0:2):(Math.abs(d.y)>Math.abs(d.z)?1:2),e=c.clone();e.setComponent(m,e.getComponent(m)+Math.sign(d.getComponent(m)||1)*.32);return [c,e]}
 const q=t.p.g.quaternion,u=new V3(0,1,0).applyQuaternion(q),f=new V3(0,0,1).applyQuaternion(q),a=tpos(t).addScaledVector(u,.2+k);return [a,a.clone().addScaledVector(f,.58).addScaledVector(u,-.14)]}
const segBox=(a,b,r)=>{for(let k=0;k<3;k++){const c=XYZ[k];if(Math.max(a[c],b[c])<r[k]-.07||Math.min(a[c],b[c])>r[k+3]+.07)return false}return true};
function near2(a,b,c,d){/* قطعتان متوازيتان ومتلاصقتان */const i=XYZ.findIndex(k=>Math.abs(a[k]-b[k])>.05),j=XYZ.findIndex(k=>Math.abs(c[k]-d[k])>.05);if(i<0||i!==j)return 0;for(let k=0;k<3;k++)if(k!==i&&Math.abs(a[XYZ[k]]-c[XYZ[k]])>.15)return 0;const m=XYZ[i];return Math.max(0,Math.min(Math.max(a[m],b[m]),Math.max(c[m],d[m]))-Math.max(Math.min(a[m],b[m]),Math.min(c[m],d[m])))}
function path3(p,q,own,skip){const B=parts.filter(o=>!TY[o.t].noterm&&o.t!=='jn').map(o=>box3(o,o.tx,o.ty||0,o.tz)),W=[];for(const w of wires)if(w!==skip&&w.S)for(let k=1;k<w.S.length;k++)W.push([w.S[k-1],w.S[k]]);
 const go=(from,to,o)=>{const P=[];let c=from.clone();for(const k of o){if(Math.abs(c[XYZ[k]]-to[XYZ[k]])<.02){c[XYZ[k]]=to[XYZ[k]];continue}c=c.clone();c[XYZ[k]]=to[XYZ[k]];P.push(c)}return P};
 let best=null,bc=1e9;const tryP=P=>{let c=0;for(let k=1;k<P.length;k++){const a=P[k-1],b=P[k];c+=a.distanceTo(b)+.3;if(c>=bc)return;for(const r of B)if(segBox(a,b,r))c+=5;for(const s of W)c+=near2(a,b,s[0],s[1])*2.2}if(c<bc){bc=c;best=P}};
 for(const o of PERM)tryP([p,...go(p,q,o)]);
 for(let k=0;k<3;k++)for(const f of[.5,.3,.7]){const m=p.clone();m[XYZ[k]]+=(q[XYZ[k]]-p[XYZ[k]])*f;for(const o of PERM)if(o[2]===k)tryP([p,m,...go(m,q,o)])}
 if(bc>4)for(let k=0;k<3;k++)for(const d of[.45,-.45,.9,-.9,1.5,-1.5,2.2,-2.2]){const m=p.clone();m[XYZ[k]]+=d;const n=q.clone();n[XYZ[k]]=m[XYZ[k]];for(const o of PERM)if(o[2]===k)tryP([p,m,...go(m,n,o),q])}
 return best}
function bend3(P,r){const O=[P[0].clone()];for(let i=1;i<P.length-1;i++){const a=P[i-1],v=P[i],b=P[i+1],l1=v.distanceTo(a),l2=v.distanceTo(b),c=Math.min(r,l1*.48,l2*.48);if(c<.02){if(v.distanceTo(O[O.length-1])>.02)O.push(v.clone());continue}const p=v.clone().lerp(a,c/l1),q=v.clone().lerp(b,c/l2);for(let k=0;k<=5;k++){const u=k/5,w=1-u;O.push(p.clone().multiplyScalar(w*w).addScaledVector(v,2*w*u).addScaledVector(q,u*u))}}O.push(P[P.length-1].clone());
 const D=[O[0]];for(let i=1;i<O.length;i++){const a=D[D.length-1],l=a.distanceTo(O[i]);if(l<.015)continue;const n=Math.max(1,Math.round(l/.5));for(let k=1;k<=n;k++)D.push(a.clone().lerp(O[i],k/n))}if(D.length<2)D.push(O[O.length-1].clone().add(new V3(.02,0,0)));const c=new THREE.CatmullRomCurve3(D,false,'centripetal');c.lay=1;return c}
function span(w,ka,kb){const a=mouth(w.a,ka,tpos(w.b2)),b=mouth(w.b2,kb,tpos(w.a)),P=path3(a[1],b[1],w,w)||[a[1],b[1]];w.S=P;return bend3([a[0],...P,b[0]],.2)}
function spanTo(from,to,b){const a=mouth(from,0,b);if(to){const c=mouth(to,0,tpos(from));return bend3([a[0],...(path3(a[1],c[1])||[a[1],c[1]]),c[0]],.2)}return bend3([a[0],a[1],b.clone()],.3)}
let SKEY='';function lanes3(){const key=parts.map(p=>[p.uid,p.tx,p.ty,p.tz,p.rot.toFixed(2),(p.tilt||0).toFixed(2)]).join('|')+'#'+wires.map(w=>w.a.p.uid+'.'+w.a.i+'-'+w.b2.p.uid+'.'+w.b2.i).join('|');if(key===SKEY)return;SKEY=key;const mv=act&&act.k==='part'&&act.moved?act.p:null;for(const w of wires)if(!mv||w.a.p===mv||w.b2.p===mv||!w.S)w.dirty=1}
/* الكاميرا: تدور حول مركز الدائرة من كل الجهات، والانتقال بين المناظر على قوس لا على خط مستقيم */
const VW={front:[0,1.36],back:[Math.PI,1.36],right:[Math.PI/2,1.36],left:[-Math.PI/2,1.36],top:[0,.03],under:[0,3.11],home:[.34,1.02]};let viewGo=null,spin=false;
function fit3(th,ph){const Q=[];for(const p of parts){const b=TY[p.t].noterm?[p.tx-1.4,p.ty,p.tz-.6,p.tx+1.4,p.ty+1,p.tz+.6]:box3(p,p.tx,p.ty||0,p.tz);for(let k=0;k<8;k++)Q.push(new V3(b[k&1?3:0],b[k&2?4:1],b[k&4?5:2]))}if(!Q.length)return {c:new V3(0,.6,0),r:11};
 const F=new V3().setFromSpherical(new THREE.Spherical(1,MU.clamp(ph,.02,3.12),th)),R=new V3(0,1,0).cross(F).normalize(),U=F.clone().cross(R),v=Math.tan(MU.degToRad(cam.fov)/2),h=v*cam.aspect,mm=A=>{let a=1e9,b=-1e9;for(const q of Q){const d=q.dot(A);a=Math.min(a,d);b=Math.max(b,d)}return (a+b)/2},c=new V3().addScaledVector(F,mm(F)).addScaledVector(R,mm(R)).addScaledVector(U,mm(U)-.15);
 let d=5.5;for(const q0 of Q){const q=q0.clone().sub(c),z=q.dot(F);d=Math.max(d,(Math.abs(q.dot(R))+.5)/(h*(cam.aspect>1.6?.72:.92))+z,(Math.abs(q.dot(U))+.35)/(v*(cam.aspect>1.6?.74:.7))+z)}return {c,r:MU.clamp(d,5.5,36)}}
function view(n){const s=new THREE.Spherical().setFromVector3(cam.position.clone().sub(ctl.target)),v=VW[n],f=fit3(v?v[0]:s.theta,v?v[1]:s.phi);TG.copy(f.c);camGo=null;viewGo={th:v?v[0]:s.theta,ph:v?v[1]:s.phi,r:f.r,c:f.c,n}}
function spin3(v){spin=!!v;ctl.autoRotate=spin;ctl.autoRotateSpeed=1.7;spBar()}
function spCam(dt){if(!viewGo)return;const q=1-Math.exp(-dt*4.2),s=new THREE.Spherical().setFromVector3(cam.position.clone().sub(ctl.target));let d=(viewGo.th-s.theta)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;s.theta+=d*q;s.phi+=(viewGo.ph-s.phi)*q;s.radius+=(viewGo.r-s.radius)*q;ctl.target.lerp(viewGo.c,q);cam.position.setFromSpherical(s).add(ctl.target);if(Math.abs(d)<.004&&Math.abs(viewGo.ph-s.phi)<.004&&Math.abs(viewGo.r-s.radius)<.03)viewGo=null}
/* مرجع الفراغ: دوائر خافتة تحت القطع وظل لكل قطعة عليها، وخط شاقولي أثناء السحب، حتى يُعرف بُعد القطعة وارتفاعها */
let spG=null,spL=null;const SPY=-4.4;
function spaceRef(){if(spG)return spG;spG=new THREE.Group();const ink=new THREE.LineBasicMaterial({color:0x26333a,transparent:true,opacity:.2,depthWrite:false}),ring=r=>{const q=[];for(let k=0;k<=96;k++){const a=k/96*Math.PI*2;q.push(new V3(Math.cos(a)*r,SPY,Math.sin(a)*r))}return new THREE.Line(new THREE.BufferGeometry().setFromPoints(q),ink)};for(const r of[2.5,5,7.5,10])spG.add(ring(r));
 for(let k=0;k<6;k++){const a=k/6*Math.PI;spG.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new V3(Math.cos(a)*10,SPY,Math.sin(a)*10),new V3(-Math.cos(a)*10,SPY,-Math.sin(a)*10)]),ink))}spG.userData.ink=ink;
 spL=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new V3(),new V3(0,1,0)]),new THREE.LineDashedMaterial({color:0x26333a,transparent:true,opacity:.6,dashSize:.16,gapSize:.12,depthWrite:false}));spL.visible=false;spL.frustumCulled=false;spG.add(spL);spG.raycast=()=>{};scene.add(spG);return spG}
function spFrame(t){for(const p of parts){if(!p.sh3){p.sh3=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:radTex('rgba(20,30,36,.9)','rgba(20,30,36,.35)'),transparent:true,depthWrite:false,side:THREE.DoubleSide}));p.sh3.rotation.x=-Math.PI/2;p.sh3.raycast=()=>{};scene.add(p.sh3)}const g=p.g.position,s=p.t==='jn'?.6:1;p.sh3.visible=true;p.sh3.position.set(g.x,SPY+.02,g.z);p.sh3.rotation.z=-p.g.rotation.y;p.sh3.scale.set(3.4*s,2.6*s,1);p.sh3.material.opacity=MU.clamp(.3-(g.y-SPY)*.028,.05,.24)}
 const m=act&&act.k==='part'&&act.moved?act.p:null;spL.visible=!!m;if(m){const g=m.g.position,A=spL.geometry.attributes.position;A.setXYZ(0,g.x,g.y,g.z);A.setXYZ(1,g.x,SPY,g.z);A.needsUpdate=true;spL.computeLineDistances()}}
/* زر التثبيت يقف فوق القطعة المختارة، وشريط الجهات أسفل المشهد */
let pinB=null,spb=null;
function spUI(){if(pinB)return;pinB=document.createElement('button');pinB.type='button';pinB.className='pinb';pinB.hidden=true;wrap.appendChild(pinB);pinB.addEventListener('click',()=>cmd('pin'));
 spb=document.createElement('div');spb.className='spbar';spb.hidden=true;spb.setAttribute('role','toolbar');spb.setAttribute('aria-label','جهات النظر');spb.innerHTML='<span>انظر من</span>'+[['front','أمام'],['back','خلف'],['right','يمين'],['left','يسار'],['top','فوق'],['under','تحت']].map(v=>`<button type="button" data-v="${v[0]}">${v[1]}</button>`).join('')+'<button type="button" data-v="spin" aria-pressed="false">دوران</button><button type="button" data-v="stand">أوقف الشكل</button><button type="button" data-v="pinall">ثبّت الكل</button>';wrap.appendChild(spb);
 spb.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const v=b.dataset.v;if(v==='spin')spin3(!spin);else if(v==='pinall'||v==='stand')cmd(v);else{spin3(false);view(v)}})}
function spBar(){if(!spb)return;spb.hidden=!SPC;const all=parts.length>0&&parts.every(p=>p.pin);spb.querySelector('[data-v=spin]').setAttribute('aria-pressed',spin);const b=spb.querySelector('[data-v=pinall]');b.textContent=all?'حرّر الكل':'ثبّت الكل';b.setAttribute('aria-pressed',all);const st=parts.length>0&&parts.every(p=>TY[p.t].noterm||p.t==='jn'||(p.tilt||0)>.1);spb.querySelector('[data-v=stand]').textContent=st?'اجعله أفقياً':'أوقف الشكل'}
let pinK='';function pinTick(){if(!pinB)return;const p=SPC&&sel&&!sel.w&&parts.includes(sel)?sel:null,vis=!!p&&!(act&&act.moved);if(pinB.hidden===vis)pinB.hidden=!vis;if(!vis)return;const g=p.g.position,bx=TY[p.t].noterm?[g.x-1,g.y,g.z-.4,g.x+1,g.y+.8,g.z+.4]:box3(p,g.x,g.y,g.z),v={x:0,y:-9};for(let i=0;i<8;i++){const q=new V3(bx[i&1?3:0],bx[i&2?4:1],bx[i&4?5:2]).project(cam);v.x+=q.x/8;v.y=Math.max(v.y,q.y)}v.y+=.05;const w=wrap.clientWidth,h=wrap.clientHeight,k=p.uid+(p.pin?'1':'0');if(k!==pinK){pinK=k;pinB.textContent=p.pin?'مثبّتة، اضغط لتحريرها':'ثبّتها هنا';pinB.dataset.p=p.pin?1:0}
 const W=pinB.offsetWidth/2+6;pinB.style.transform=`translate(${MU.clamp((v.x+1)/2*w,W,w-W).toFixed(1)}px,${MU.clamp((1-v.y)/2*h,60,h-70).toFixed(1)}px) translate(-50%,-100%)`}
/* الدخول والخروج. عند الرجوع إلى المنضدة تنزل القطع إلى السطح وتُرتَّب بلا تراكب */
function setSpace(v,quiet){v=!!v;if(v===SPC)return;SPC=v;act=null;viewGo=null;camTop=false;spin3(false);spUI();spaceRef().visible=v;el('b3').classList.toggle('space',v);
 ctl.minPolarAngle=v?.02:.06;ctl.maxPolarAngle=v?3.12:1.32;ctl.screenSpacePanning=v;ctl.touches.ONE=v?THREE.TOUCH.ROTATE:-1;ctl.minDistance=v?3.5:5;
 for(const p of parts){if(v){p.ty=p.ty||0;if(p.csh)p.csh.visible=false}else{p.ty=0;p.tilt=0;p.pin=0;p.rot=Math.round(p.rot/(Math.PI/2))*Math.PI/2;place(p,p.tx,p.tz);if(p.sh3)p.sh3.visible=false}}
 if(!v)for(const p of parts)settle(p);for(const w of wires){w.P=w.N=w.S=null;w.hk=null;w.hop=null}LKEY=SKEY='';if(HK.space)HK.space(v);if(v){lanes3();view('home')}else{TG.set(0,SK.cam.ty||0,1.15);lanes(1);camGo=camHome();tgGo=true}
 for(const w of wires)w.dirty=1;spBar();tools();ctx();if(!quiet){commit();say3('info',v?'منضدة فضائية: اسحب القطعة إلى أي مكان في الفراغ ثم اضغط «ثبّتها هنا». السحب على الفراغ يدير المنظر من كل الجهات.':'رجعت القطع إلى سطح المنضدة.')}}

/* لون السلك: أحمر من القطب الموجب للمصدر وأزرق من السالب، وغير ذلك من لوحة ألوان تتوزّع بالتساوي */
const srcT=t=>t&&(t.p.t==='bat'||t.p.t==='psu')?(t.i?'neg':'pos'):null;
function wireCol(a,b){const k=srcT(a)||srcT(b);if(k)return WCOL[k];const use=WPAL.map(c=>wires.filter(w=>w.col===c).length);return WPAL[use.indexOf(Math.min(...use))]}
const tname=t=>TY[t.p.t].n+nth(t.p)+(TY[t.p.t].pol?(t.i?' · القطب السالب −':' · القطب الموجب +'):'');
const same=(a,b)=>a.p===b.p&&a.i===b.i;
function addWire(a,b,col,via){if(same(a,b)||!parts.includes(a.p)||!parts.includes(b.p))return;if(wires.some(w=>(same(w.a,a)&&same(w.b2,b))||(same(w.a,b)&&same(w.b2,a))))return say3('info','هذان الطرفان موصولان بسلك من قبل.');
 const w={a,b2:b,i:0,ph:0,grow:RM?1:0,ln:wires.length,col:col||wireCol(a,b),uc:!!col,via:via||null},wm=new THREE.MeshStandardMaterial({color:C(w.col),roughness:.5,metalness:0});w.pl=[0,1].map(()=>{const k=mesh(plugGeo(),wm);scene.add(k);return k});w.m=mesh(wireGeo(w),wm);w.m.userData.wire=w;
 w.b=[...Array(9)].map(()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(flowE?BR.cyan:0xffffff),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));s.scale.setScalar(.19);s.visible=false;scene.add(s);return s});scene.add(w.m);wires.push(w);recolor();return w}
/* سلك من سلك: تُزرع نقطة توصيل على السلك الأول فينقسم حولها ويخرج منها السلك الجديد */
function tapWire(from,w,x,z,y){if(!wires.includes(w)||w.sy)return null;const A0=w.a,B0=w.b2,c=w.uc?w.col:undefined;if(same(from,A0)||same(from,B0))return null;const p=add('jn',x,z,SPC?{y:y-.2}:undefined);if(hits(p,p.tx,p.tz)&&!settle(p)){delPart(p);return addWire(from,A0)}
 const col=w.col;delWire(w);addWire(A0,{p,i:0},c||col);addWire({p,i:0},B0,c||col);const nw=addWire(from,{p,i:0});beN=4;return nw}
/* رفع نقطة توصيل لا يقطع الدائرة: أسلاكها تلتحم ببعضها */
function dropJn(p){const E=wires.filter(w=>w.a.p===p||w.b2.p===p).map(w=>w.a.p===p?w.b2:w.a).filter(t=>t.p!==p);delPart(p);for(let i=1;i<E.length;i++)addWire(E[0],E[i])}
function setWireCol(w,c){w.col=c;w.uc=true;w.oc=null;w.m.material.color.copy(C(c))}
function clear(){while(parts.length)delPart(parts[0]);sel=null}

/* ── محلِّل الدوائر: تحليل عقدي بخطوة زمنية ثابتة مستقلة عن معدّل الإطارات. طريقة θ = 0.52 للمتسعة والملف (شبه معدومة التخميد العددي)
   مع أويلر الخلفي لبضع خطوات بعد كل تغيّر مفاجئ في الدائرة، نيوتن للثنائي، مصباح بفتيلة حرارية، فيوز I²t، وحثّ من حركة المغناطيس ── */
let TH=1,beN=4,accT=0,ideal=false;
const BURN={am:'احترق فيوز الأميتر: مرّ فيه تيار أكبر من مداه (5 A) لمدة كافية. مقاومة الأميتر صغيرة جداً، فإذا رُبط على التوازي أو مباشرة بين قطبي المصدر صار دائرة قصر.',
 gal:'تلف الكلفانوميتر: هو مقياس حسّاس مداه 10 mA فقط، ولا يُربط مباشرة بمصدر. يُستعمل لكشف التيارات المحتثة الصغيرة.',
 lamp:'احترق المصباح: الفولطية عليه تجاوزت كثيراً فولطية تشغيله المكتوبة عليه. خفّض فولطية المصدر أو أضف مقاومة على التوالي.',
 dio:'احترق الثنائي: تياره تجاوز 3 A، فبعد حاجز الجهد لا يحدّه شيء. يجب أن يكون معه حمل (مقاومة أو مصباح) على التوالي.'};
BURN.led='احترق الثنائي الباعث للضوء: تياره تجاوز 100 mA. اربط معه مقاومة حماية على التوالي (نحو 330 Ω مع بطارية 9 V).';BURN.fuse='انقطع الفيوز: التيار تجاوز قيمته المقننة فقطع الدائرة وحمى باقي القطع.';
/* فتيل المصباح: مقاومته ساخناً V²/P وبارداً عُشرها. مقاومة التنغستن تتبع قدرته بأس 0.29، وهو ما يعطي العلاقة المعروفة I ∝ V^0.55 */
const lampR=p=>p.Vn*p.Vn/p.Pn*Math.max(.1,Math.pow(Math.min(Math.max(p.th||0,0),1.6),.29));
function burn(p){p.bad=true;beN=4;say3(p.t==='fuse'?'warn':'err',BURN[p.t])}
function stamp(dt,t){const n=parts.length*2;for(let i=0;i<n;i++){A[i].fill(0);A[i][i]=1e-9;bv[i]=0}
 const st=(a,c,G,J)=>{A[a][a]+=G;A[c][c]+=G;A[a][c]-=G;A[c][a]-=G;bv[a]-=J;bv[c]+=J},sg=ideal?1e3:2;
 parts.forEach((p,k)=>{let G=0,J=0;
  switch(p.t){case'bat':G=ideal?1e3:1/Math.max(p.r,1e-3);J=-p.E*G;break;case'psu':G=sg;J=-p.E*sg;break;case'ac':G=sg;J=-p.E*Math.sin(2*Math.PI*p.f*t)*sg;break;case'res':G=1/p.R;break;case'rheo':G=1/Math.max(p.R,.02);break;case'fuse':G=p.bad?1e-9:10;break;case'motor':G=1/6;J=-.05*(p.om||0)/6;break;
   case'gen':{const q=ideal?1e3:.5;G=q;J=-GK*p.N*2*Math.PI*p.f*Math.sin(p.ph||0)*q;break}
   case'led':if(p.bad){G=1e-9;break}{const n=.05*p.Vf,e=Math.exp(Math.min(p.vd/n,60));G=4e-11*e/n+1e-9;J=4e-11*(e-1)-G*p.vd}break;
   case'lamp':G=p.bad?1e-9:1/lampR(p);break;
   case'cap':case'pcap':{const c=capC(p);if(p.Cl&&p.Cl!==c){p.vp*=p.Cl/c;beN=4}p.Cl=c;G=c/(TH*dt);J=-G*p.vp-(1-TH)/TH*p.ip;break}
   case'ind':{if(p.cg)return;const q=p.L/dt+TH*p.r;G=TH/q;J=(p.ip*(p.L/dt-(1-TH)*p.r)+(1-TH)*p.vp-p.dl)/q;break}
   case'jn':G=1e4;break;case'sw':G=p.closed?1e3:1e-8;break;case'am':G=p.bad?1e-9:ideal?1e3:20;break;case'gal':G=p.bad?1e-9:.02;break;case'vm':G=p.cv?1e-11:ideal?1e-9:1e-7;break;/* على طرفي متسعة: لا يفرّغها ولا يزحف توزيع الجهد مع الوقت */case'mag':case'compass':case'core':return;
   case'neon':if(p.lit){G=.002;J=-60*p.lit*.002}else G=1e-8;break;
   case'dio':if(p.bad){G=1e-9;break}{const e=Math.exp(Math.min(p.vd/.052,60));G=2e-9*e/.052+1e-9;J=2e-9*(e-1)-G*p.vd}}
  p.G=G;p.J=J;st(k*2,k*2+1,G,J)});
 for(const g of CGR){if(g.some(p=>!parts.includes(p)))continue;const n=g.length,Lm=g.map((p,i)=>g.map((q,j)=>i===j?p.L:0)),dMm=g.map(()=>g.map(()=>0));
  for(const c of CPL){const i=g.indexOf(c.a),j=g.indexOf(c.b);if(i>=0&&j>=0){Lm[i][j]=Lm[j][i]=c.k*Math.sqrt(c.a.L*c.b.L);dMm[i][j]=dMm[j][i]=c.dM||0}}
  const Y=inv(Lm.map((r,i)=>r.map((v,j)=>v/dt+(i===j?TH*g[i].r:0)))),h=g.map((p,i)=>(1-TH)*(p.vp-p.r*p.ip)-p.dl-dMm[i].reduce((a,v,j)=>a+v*g[j].ip,0)+Lm[i].reduce((a,v,j)=>a+v/dt*g[j].ip,0));
  g.forEach((p,i)=>{const a=parts.indexOf(p)*2;let J=0;p.xg=[];for(let j=0;j<n;j++){J+=Y[i][j]*h[j];const G=TH*Y[i][j];if(j===i)p.G=G;else{const b=parts.indexOf(g[j])*2;p.xg.push([b/2,G]);A[a][b]+=G;A[a][b+1]-=G;A[a+1][b]-=G;A[a+1][b+1]+=G}}p.J=J;st(a,a+1,p.G,J)})}
 for(const w of wires)st(parts.indexOf(w.a.p)*2+w.a.i,parts.indexOf(w.b2.p)*2+w.b2.i,1e3,0)}
function gauss(n){for(let c=0;c<n;c++){let m=c;for(let r=c+1;r<n;r++)if(Math.abs(A[r][c])>Math.abs(A[m][c]))m=r;if(m!==c){const t=A[m];A[m]=A[c];A[c]=t;const u=bv[m];bv[m]=bv[c];bv[c]=u}
  const d=A[c][c];if(Math.abs(d)<1e-30)continue;for(let r=c+1;r<n;r++){const f=A[r][c]/d;if(!f)continue;for(let k=c;k<n;k++)A[r][k]-=f*A[c][k];bv[r]-=f*bv[c]}}
 for(let r=n-1;r>=0;r--){let s=bv[r];for(let k=r+1;k<n;k++)s-=A[r][k]*xv[k];xv[r]=s/A[r][r]}}
/* المحرك: عزم الملف 0.05·I، احتكاك لزج 2e-5·ω، وحمل على المحور (احتكاك جاف). إذا لم يغلب العزم الحمل بقي المحور ساكناً ولا ق.د.ك مضادة */
function spinUp(p,dt){const w=p.om||0,T=(p.T||0)*1e-3,k=.05*p.i;if(!w&&Math.abs(k)<=T)return 0;const s=w?Math.sign(w):Math.sign(k),n=w+(k-2e-5*w-s*T)/2e-4*dt;return w&&n*w<0&&Math.abs(k)<=T?0:n}
function step(dt){const n=parts.length*2;if(!n)return;if(A.length!==n){A=Array.from({length:n},()=>new Float64Array(n));bv=new Float64Array(n);xv=new Float64Array(n)}
 TH=beN>0?1:.52;if(beN>0)beN--;const nl=parts.some(p=>((p.t==='dio'||p.t==='led')&&!p.bad)||p.t==='neon');simT+=dt;
 for(let it=0;it<(nl?30:1);it++){stamp(dt,simT);gauss(n);if(!nl)break;let dm=0;
  parts.forEach((p,k)=>{const v=xv[k*2]-xv[k*2+1];
   if((p.t==='dio'||p.t==='led')&&!p.bad){let u=v;const lm=p.t==='led'?.15:.08;if(v>0)u=Math.min(v,Math.max(0,p.vd)+lm);dm=Math.max(dm,Math.abs(u-p.vd));p.vd=u}
   else if(p.t==='neon'&&!p.lit&&Math.abs(v)>80){p.lit=Math.sign(v);p.fl=p.nf=1;dm=1}});
  if(dm<1e-5)break}
 parts.forEach((p,k)=>{if(TY[p.t].noterm)return;p.v=xv[k*2]-xv[k*2+1];p.i=p.G*p.v+p.J;if(p.cg)for(const x of p.xg)p.i+=x[1]*(xv[x[0]*2]-xv[x[0]*2+1]);const a=Math.abs(p.i),u=Math.abs(p.v);if(a>p.pk)p.pk=a;if(u>p.vk)p.vk=u;
  if(p.t==='cap'||p.t==='pcap'||p.t==='ind'){p.vp=p.v;p.ip=p.i}
  else if(p.t==='motor')p.om=spinUp(p,dt);else if(p.t==='gen')p.ph=((p.ph||0)+2*Math.PI*p.f*dt)%(2*Math.PI);
  else if(p.t==='led'&&!p.bad){p.lum=Math.max(0,p.i)/.02;if(a>.1)burn(p)}
  else if(p.t==='fuse'&&!p.bad){p.heat=Math.max(0,p.heat+(p.i*p.i-p.In*p.In)*dt);if(p.heat>.5*p.In*p.In)burn(p)}
  else if(p.t==='lamp'){if(!p.bad){p.th+=(p.i*p.i*lampR(p)/p.Pn-p.th)*(1-Math.exp(-dt/.08));if(p.th>1.5)burn(p)}else p.th*=Math.exp(-dt/.08)}
  else if(p.t==='neon'){if(p.lit&&p.i*p.lit<1e-4){p.lit=0;beN=3}}
  else if(p.t==='am'&&!p.bad){p.heat=Math.max(0,p.heat+(p.i*p.i-25)*dt);if(p.heat>6)burn(p)}
  else if(p.t==='gal'&&!p.bad&&p.hs){p.heat=Math.max(0,p.heat+(p.i*p.i-.01)*dt);if(p.heat>.003)burn(p)}
  else if(p.t==='dio'&&!p.bad){const ih=Math.min(a,60);p.heat=Math.max(0,(p.heat||0)+(ih*ih-9)*dt);if(p.heat>20)burn(p)}});
 for(const w of wires)w.i=1e3*(xv[parts.indexOf(w.a.p)*2+w.a.i]-xv[parts.indexOf(w.b2.p)*2+w.b2.i])}
const hasAC=()=>parts.some(p=>p.t==='ac'||(p.t==='gen'&&p.f>0));
/* الحث المتبادل: معامل الاقتران k من هندسة الملفين؛ على قلب حديد مغلق مشترك k ≈ 0.998 */
let CPL=[],CGR=[];
function inv(m){const n=m.length,a=m.map((r,i)=>[...r,...r.map((_,j)=>+(i===j))]);for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(a[r][c])>Math.abs(a[p][c]))p=r;[a[c],a[p]]=[a[p],a[c]];const d=a[c][c];for(let k=0;k<2*n;k++)a[c][k]/=d;for(let r=0;r<n;r++)if(r!==c){const f=a[r][c];if(f)for(let k=0;k<2*n;k++)a[r][k]-=f*a[c][k]}}return a.map(r=>r.slice(n))}
const onCore=(c,p)=>{const d=p.g.position.clone().sub(c.g.position).applyAxisAngle(new V3(0,1,0),-c.g.rotation.y);return Math.abs(d.x)<=2.75&&(!SPC||Math.abs(d.y)<.6)&&Math.abs(d.z)<=.75&&Math.abs(Math.cos(p.g.rotation.y-c.g.rotation.y))>.9};
function couple(){const L=parts.filter(p=>p.t==='ind'),cores=parts.filter(p=>p.t==='core');CPL=[];
 for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],ax=new V3(1,0,0).applyQuaternion(a.g.quaternion),bx=new V3(1,0,0).applyQuaternion(b.g.quaternion),r=b.g.position.clone().sub(a.g.position);if(!SPC)r.y=0;const d=r.length()||1e-3,rh=r.clone().divideScalar(d),dot=ax.dot(bx);
  let k=.13*(3*ax.dot(rh)*bx.dot(rh)-dot)/(1+Math.pow(d/2.4,3));const co=cores.find(c=>onCore(c,a)&&onCore(c,b));if(co)k=.998*(dot<0?-1:1);
  if(Math.abs(k)>.004)CPL.push({a,b,k,core:!!co})}
 const gid=new Map();L.forEach(p=>{p.cg=null;gid.set(p,p)});const f=p=>{while(gid.get(p)!==p)p=gid.get(p);return p};for(const c of CPL)gid.set(f(c.a),f(c.b));
 const G=new Map();for(const c of CPL)for(const p of[c.a,c.b]){const r=f(p);if(!G.has(r))G.set(r,[]);if(!G.get(r).includes(p))G.get(r).push(p)}CGR=[...G.values()];for(const g of CGR)for(const p of g)p.cg=g}
const MPV=new Map();let muid=0;
function induce(fdt){couple();
 /* ملف يحمل تياراً ثابتاً ويتحرك نحو ملف آخر: الحث المتبادل M يتغير، فيتولد في الآخر ε = −I dM/dt حتى بلا تغيّر في التيار */
 {const L=parts.filter(p=>p.t==='ind'),seen=new Set();for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];a.uid=a.uid||++muid;b.uid=b.uid||++muid;const key=a.uid+'|'+b.uid,c=CPL.find(q=>q.a===a&&q.b===b),M=c?c.k*Math.sqrt(a.L*b.L):0;seen.add(key);
   let r=MPV.get(key);if(!r){r={M,La:a.L,Lb:b.L,d:0};MPV.set(key,r)}const raw=r.La===a.L&&r.Lb===b.L&&fdt>0?(M-r.M)/fdt:0;r.d+=(raw-r.d)*.6;if(Math.abs(r.d)<1e-9)r.d=0;r.M=M;r.La=a.L;r.Lb=b.L;if(c)c.dM=r.d}
  for(const k of MPV.keys())if(!seen.has(k))MPV.delete(k)}
 const mg=parts.filter(p=>p.t==='mag');for(const c of parts){if(c.t!=='ind')continue;let lam=0;const a=new V3(1,0,0).applyQuaternion(c.g.quaternion);
  for(const m of mg){const mh=new V3(1,0,0).applyQuaternion(m.g.quaternion),r=c.g.position.clone().sub(m.g.position);if(!SPC)r.y=0;const d2=r.lengthSq()+1.2;lam+=.16*Math.sqrt(c.L)*m.B*(3*mh.dot(r)*a.dot(r)/d2+(3.6/d2-1)*mh.dot(a))/Math.pow(d2,1.5)}
  const raw=c.lam==null?0:(lam-c.lam)/fdt;c.lam=lam;c.dl+=(raw-c.dl)*.6}}
let rsig='';let hT=0,scT=1/60,scW=0;const gcd=(a,b)=>b?gcd(b,a%b):a;
function simulate(fdt){if(!parts.length)return;const src=parts.filter(p=>p.t==='ac'||(p.t==='gen'&&p.f>0)),fs=src.map(p=>p.f),fm=Math.max(0,...fs),dt=Math.min(1/600,fm?1/(fm*MU.clamp(Math.round(12000/fm),150,600)):1);
 parts.forEach(p=>{p.pk=0;p.vk=0});/* عرض الراسم ثابت ما دامت فيه دورتان إلى اثنتي عشرة: زيادة التردد تُرى تقارباً في الموجات، لا رسماً يعيد نفسه */if(fm>1.6){const n=fm*(scW||0);if(!(n>=2&&n<=12))scW=[.05,.1,.2,.5,1,2,5].reduce((a,b)=>Math.abs(Math.log(b*fm/4))<Math.abs(Math.log(a*fm/4))?b:a)}else scW=0;const Ts=scW?scW/259:1/60;if(Ts!==scT){scT=Ts;hT=0;parts.forEach(p=>{p.H.length=0})}
 /* وضع المقياس لكل دائرة على حدة: المقياس يقرأ قيمة فعّالة فقط إذا كانت دائرته (بأسلاكها أو باقترانها المغناطيسي) فيها مصدر متناوب */
 const np=parts.length,par=[...Array(np).keys()],fd=i=>par[i]===i?i:(par[i]=fd(par[i])),ix=q=>typeof q==='number'?q:parts.indexOf(q),un=(a,b)=>{if(a>=0&&b>=0)par[fd(a)]=fd(b)};
 for(const w of wires)un(parts.indexOf(w.a.p),parts.indexOf(w.b2.p));for(const c of CPL)un(ix(c.a),ix(c.b));
 const hs=new Set();parts.forEach((p,i)=>{if(isSrc(p)||(p.t==='cap'||p.t==='pcap')&&Math.abs(p.vp)>.5)hs.add(fd(i))});parts.forEach((p,i)=>p.hs=hs.has(fd(i)));
 const grp={};src.forEach(p=>{const r=fd(parts.indexOf(p));(grp[r]=grp[r]||[]).push(p.f)});let sig='';rmsMode=false;
 parts.forEach((p,i)=>{const f=grp[fd(i)];p.acg=!!f;/* تجارب الرادّة والممانعة تقسم V على I، فالمقياس فيها يقرأ القيمة المؤثرة عند كل تردد */p.rm=!!f&&(Math.max(...f)>=3||!!ms&&/^(react|reactL|xc|xcC|rlc|rlz|trafo|rac|rlcs|rlcp)$/.test(ms.id));if(p.rm)rmsMode=true;p.Tw=f?(f.every(q=>Math.abs(2*q-Math.round(2*q))<1e-6)?2/f.map(q=>Math.round(2*q)).reduce(gcd):1/Math.min(...f)):.25;sig+=(p.rm?1:0)+':'+p.Tw+','});
 if(sig!==rsig){rsig=sig;wreset()}
 const a=1-Math.exp(-dt/.1);accT=Math.min(accT+fdt,.2);let n=0;
 /* القيمة الفعّالة وأدنى/أعلى قيمة تُحسب بخطوات المحلِّل على نافذة من دورات كاملة، وعيّنات الراسم تؤخذ كل 1/60 s من زمن المحاكاة: لا علاقة لها بمعدّل الإطارات */
 while(accT>=dt&&n<900){step(dt);accT-=dt;n++;hT+=dt;const smp=hT>=Ts-1e-12;if(smp)hT-=Ts;
  for(const p of parts){const x=p.t==='vm'?p.v:p.i;p.avg+=(x-p.avg)*a;p.acc=(p.acc||0)+x*x*dt;p.aT=(p.aT||0)+dt;p.a2=(p.a2||0)+p.v*p.v*dt;p.aw=(p.aw||0)+p.v*p.i*dt;if(!(x>=p.wl))p.wl=x;if(!(x<=p.wh))p.wh=x;
   if(p.aT>=p.Tw-dt*1e-6){p.rmsP=p.rms;p.rms=Math.sqrt(p.acc/p.aT);p.vr=Math.sqrt(p.a2/p.aT);p.wv=p.aw/p.aT;p.a2=p.aw=0;p.lo=p.wl;p.hi=p.wh;p.acc=p.aT=0;p.wl=p.wh=undefined}
   if(smp&&(p.t==='am'||p.t==='vm'||p.t==='gal')){p.H.push(p.sm?0:x);if(p.H.length>260)p.H.shift()}}}
 /* مقياس بلا مسار بين طرفيه (طرف سائب أو سلك إلى قطعة معزولة) يقرأ صفراً */
 for(let m=0;m<np;m++){const p=parts[m];if(p.t!=='am'&&p.t!=='vm'&&p.t!=='gal')continue;const u=Array.from({length:np*2},(_,i)=>i),g=i=>{while(u[i]!==i)i=u[i]=u[u[i]];return i},j=(a,b)=>{u[g(a)]=g(b)};let e0=0,e1=0;
  for(const w of wires){const a=parts.indexOf(w.a.p)*2+w.a.i,b=parts.indexOf(w.b2.p)*2+w.b2.i;if(a<0||b<0)continue;j(a,b);if((a>>1)===m)a&1?e1=1:e0=1;if((b>>1)===m)b&1?e1=1:e0=1}
  const same=p.sm=p.t==='vm'&&!!e0&&!!e1&&g(m*2)===g(m*2+1);/* طرفاه على نقطة واحدة بالأسلاك: صفر، لا ميليفولتات من مقاومة السلك */
  p.cv=p.t==='vm'&&parts.some((q,k)=>{if(q.t!=='cap'&&q.t!=='pcap')return false;const a=g(k*2),b=g(k*2+1),c=g(m*2),d=g(m*2+1);return a===c&&b===d||a===d&&b===c});
  parts.forEach((q,k)=>{if(k!==m&&!TY[q.t].noterm&&q.t!=='vm'&&!(q.t==='sw'&&!q.closed)&&!(q.t==='neon'&&!q.lit)&&!(q.bad))j(k*2,k*2+1)});
  p.nc=!(e0&&e1);if(same||g(m*2)!==g(m*2+1)){p.avg=0;p.rms=0;p.i=0;if(p.t==='vm')p.v=0}}
 for(const p of parts){p.hot=Math.max(p.pk,(p.hot||0)*Math.exp(-fdt/1.5));p.vh=Math.max(p.vk,(p.vh||0)*Math.exp(-fdt/1.5));p.show=p.rm?(p.rms||0):p.avg;
  if(p.t==='neon'){p.ng=Math.max((p.ng||0)-fdt/1.1,p.lit||p.fl?1.6:0);p.fl=0}}}
/* دائرة متناوبة بمصدر واحد: الممانعة والرادتان وفرق الطور وعامل القدرة من القياس نفسه، لا من قيم مفترضة */
const capF=p=>p.t==='cap'?p.C*1e-6:pF(p)*1e-12;
function acInfo(){const S=parts.filter(p=>p.t==='ac');if(S.length!==1)return null;const s=S[0],I=s.rms,V=s.vr;if(!(I>1e-5)||!(V>1e-3)||s.wv==null)return null;const w=2*Math.PI*s.f,L=[],K=[],E=[];
 for(const p of parts){if(p===s||p.t==='vm'||TY[p.t].noterm||!(p.rms>1e-6))continue;if(p.t==='ind')L.push(p);else if(p.t==='cap'||p.t==='pcap')K.push(p);else if(p.t!=='am'&&p.t!=='sw'&&p.t!=='fuse')E.push(p)}
 const ser=[...L,...K,...E].every(p=>Math.abs(p.rms-I)<.03*I),Z=V/I,P=Math.abs(s.wv),pf=Math.min(1,P/(V*I)),XL=L.reduce((a,p)=>a+w*p.L,0),XC=K.reduce((a,p)=>a+1/(w*capF(p)),0),R=ser?P/(I*I):null,X=ser?XL-XC:null;
 /* على التوازي: الإشارة من جمع التيارين المتعامدين */const Q=ser?X:L.reduce((a,p)=>a+p.vr*p.vr/(w*p.L),0)-K.reduce((a,p)=>a+p.vr*p.vr*w*capF(p),0),sg=Math.abs(Q)<1e-6?0:Math.sign(Q);
 return {f:s.f,V,I,Z,P,pf,ser,R,XL:L.length?XL:null,XC:K.length?XC:null,phi:Math.acos(pf)*180/Math.PI*(sg||1),VR:ser?I*R:null,VL:L.length&&ser?I*XL:null,VC:K.length&&ser?I*XC:null,
  IR:ser?null:E.reduce((a,p)=>a+p.rms,0),IL:ser||!L.length?null:L.reduce((a,p)=>a+p.rms,0),IC:ser||!K.length?null:K.reduce((a,p)=>a+p.rms,0)}}
function wreset(){for(const p of parts){p.acc=p.aT=p.a2=p.aw=0;p.wl=p.wh=undefined;p.lo=p.hi=null}}
/* البوصلة: الإبرة تتبع محصلة مجال المغانط والملفات التي يمر فيها تيار، مع مجال أرضي ضعيف باتجاه علامة N على قرصها وهي غير مدوّرة */
function needle(p,dt){let bx=.012,bz=0;const P=p.g.position;for(const q of parts){const m=q.t==='mag'?q.B:q.t==='ind'?MU.clamp(q.i*Math.sqrt(q.L)*1.6,-3,3):0;if(!m)continue;const a=new V3(1,0,0).applyQuaternion(q.g.quaternion),rx=P.x-q.g.position.x,rz=P.z-q.g.position.z,r2=rx*rx+rz*rz+.5,r=Math.sqrt(r2),ux=rx/r,uz=rz/r,dd=a.x*ux+a.z*uz,f=m/(r2*r);bx+=f*(3*dd*ux-a.x);bz+=f*(3*dd*uz-a.z)}
 const tg=Math.atan2(-bz,bx)-p.g.rotation.y;let d=tg-(p.na||0);d=Math.atan2(Math.sin(d),Math.cos(d));p.nw=((p.nw||0)+d*60*Math.min(dt,.03))*Math.exp(-5*Math.min(dt,.03));p.na=(p.na||0)+p.nw*Math.min(dt,.03);p.ndl.rotation.y=p.na}
function run(T,fr){fr=fr||1/60;const t0=simT;let g=0;while(simT-t0<T-1e-9&&g++<1e6)simulate(fr)}

/* ── المهمّات ── kit: [النوع, x, z, قيم] ، sol: [قطعة, طرف, قطعة, طرف] */
const ser=(a,b)=>Math.abs(a.show)>1e-4&&Math.abs(Math.abs(a.show)-Math.abs(b.show))<.03*Math.abs(a.show);
const one=t=>parts.find(p=>p.t===t),all=t=>parts.filter(p=>p.t===t);
const MS=[
 {id:'ohm',ch:'تمهيد',n:'قانون أوم',law:'V = I · R',steps:['صِل البطارية والمفتاح والأميتر والمقاومة على التوالي في مسار مغلق.','صِل طرفي الفولطميتر بطرفي المقاومة (على التوازي).','غيّر القوة الدافعة للبطارية من لوحة التحكّم واقرأ V و I في كل مرة.'],concl:'الاستنتاج: النسبة V ÷ I ثابتة وتساوي المقاومة.',goal:'صِل الأميتر على التوالي والفولطميتر على التوازي مع المقاومة، ثم غيّر فولطية البطارية وراقب النسبة V ÷ I.',
  kit:[['bat',-4.6,2.4],['sw',0,2.4],['am',4.6,2.4],['res',4.6,-1.4],['vm',0,-1.6]],sol:[[0,0,1,0],[1,1,2,0],[2,1,3,0],[3,1,0,1],[4,0,3,0],[4,1,3,1]],
  chk(){const a=one('am'),v=one('vm'),r=one('res');if(!a||!v||!r)return ['info','هذه المهمّة تحتاج بطارية ومقاومة وأميتراً وفولطميتراً.'];
   if(a.show>1e-3&&Math.abs(v.show-Math.abs(r.i*r.R))<.03*Math.abs(v.show)+.01&&ser(a,r))return ['ok',`الربط صحيح. V ÷ I = ${(v.show/a.show).toFixed(2)} Ω والمقاومة المركّبة ${r.R} Ω. غيّر فولطية البطارية: النسبة تبقى ثابتة.`];
   return ['info','الهدف: الأميتر في مسار التيار نفسه مع المقاومة (توالٍ)، وطرفا الفولطميتر على طرفي المقاومة (توازٍ).']}},
 {id:'rc',ch:'الفصل 1',n:'شحن المتسعة وتفريغها',law:'I = (V / R) e^(−t / RC)',steps:['دائرة الشحن: بطارية، مفتاح، مقاومة، أميتر، متسعة على التوالي.','الفولطميتر على طرفي المتسعة.','دائرة التفريغ: مفتاح ثانٍ ومصباح على طرفي المتسعة.','أغلق مفتاح الشحن وراقب، ثم افتحه وأغلق مفتاح التفريغ.'],concl:'الاستنتاج: تيار الشحن يبدأ بأعظم مقدار ثم يتناقص إلى الصفر، وتيار التفريغ يعاكسه في الاتجاه.',goal:'اشحن المتسعة عبر المقاومة وراقب الأميتر، ثم افتح مفتاح الشحن وأغلق مفتاح التفريغ ليتوهج المصباح لحظة.',
  kit:[['bat',-5.4,2.4,{E:12}],['sw',-1.8,2.4],['res',1.8,2.4,{R:400}],['am',5.4,2.4],['cap',5.4,-1.5,{C:5000}],['vm',1.8,-1.7],['sw',-1.8,-1.5,{closed:false}],['lamp',-5.4,-1.5]],
  sol:[[0,0,1,0],[1,1,2,0],[2,1,3,0],[3,1,4,0],[4,1,0,1],[5,0,4,0],[5,1,4,1],[4,0,6,0],[6,1,7,0],[7,1,4,1]],
  chk(){const c=one('cap'),b=one('bat'),r=one('res');if(!c||!b)return ['info','هذه المهمّة تحتاج بطارية ومتسعة ومقاومة.'];const f=c.v/b.E;
   if(f>.97)return ['ok','اكتمل الشحن: فرق جهد المتسعة يساوي فولطية البطارية والتيار انعدم. افتح مفتاح الشحن ثم أغلق مفتاح التفريغ.'];
   if(Math.abs(c.i)>1e-4)return ['info',`المتسعة ${c.i>0?'تُشحن':'تتفرّغ'}: التيار يبدأ كبيراً ثم يتناقص أُسّياً.${r?` ثابت الزمن RC = ${(r.R*c.C*1e-6).toFixed(1)} s.`:''}`];
   return ['info','صِل البطارية والمفتاح والمقاومة والمتسعة على التوالي لتبدأ عملية الشحن.']}},
 {id:'pcap',ch:'الفصل 1',n:'المتسعة ذات الصفيحتين والعازل',law:'C = κ ε₀ A / d',goal:'اشحن المتسعة اللوحية من البطارية، ثم غيّر البعد بين الصفيحتين أو أدخل العازل مرة والبطارية موصولة ومرة بعد فصلها.',
  steps:['صِل البطارية والمفتاح والمتسعة اللوحية على التوالي، والفولطميتر (إلكترومتر لا يسحب شحنة) بين صفيحتيها.','أغلق المفتاح لتُشحن المتسعة، ثم غيّر البعد وثابت العزل وراقب السعة.','افتح المفتاح لتعزل المتسعة، ثم أدخل العازل أو قرّب الصفيحتين وراقب قراءة الفولطميتر.'],
  concl:'الاستنتاج: والبطارية موصولة يبقى فرق الجهد ثابتاً وتتغير الشحنة مع السعة. وبعد فصلها تبقى الشحنة ثابتة فينقص فرق الجهد كلما زادت السعة.',
  kit:[['bat',-5,1.4,{E:12}],['sw',-1.7,1.4],['pcap',2,1.4],['vm',2,-1.5]],sol:[[0,0,1,0],[1,1,2,0],[2,1,0,1],[3,0,2,0],[3,1,2,1]],
  chk(){const c=one('pcap'),w=one('sw');if(!c||!w||!one('bat'))return ['info','هذه المهمّة تحتاج بطارية ومفتاحاً ومتسعة لوحية.'];const C=pF(c),V=Math.abs(c.v),Q=(C*V/1000).toFixed(3);if(V<.05)return ['info','المتسعة غير مشحونة. أكمل التوصيل وأغلق المفتاح.'];
   return w.closed?['ok',`البطارية موصولة: فرق الجهد ثابت ${V.toFixed(1)} V، والسعة C = κ ε₀ A / d = ${C.toFixed(1)} pF، فالشحنة Q = C·V = ${Q} nC تتبع السعة. افتح المفتاح ثم أدخل العازل.`]:['ok',`المتسعة معزولة: الشحنة محفوظة Q = ${Q} nC. السعة الآن ${C.toFixed(1)} pF ففرق الجهد V = Q / C = ${V.toFixed(1)} V.`]}},
 {id:'gen',ch:'الفصل 2',n:'المولد الكهربائي',law:'ε = N B A ω sin ωt',goal:'صِل المولد بالمصباح والأميتر، ثم زد سرعة الدوران وعدد اللفات وراقب توهّج المصباح وشكل الموجة.',
  steps:['صِل المولد والمصباح والأميتر على التوالي.','زد سرعة دوران الملف وراقب المصباح وراسم الإشارة.','ضاعف عدد اللفات وقارن القيمة العظمى للقوة الدافعة.'],concl:'الاستنتاج: القوة الدافعة المحتثة في المولد متناوبة جيبية، وقيمتها العظمى تتناسب طردياً مع عدد اللفات وسرعة الدوران.',
  kit:[['gen',-4.4,.8],['lamp',-.3,.8],['am',3.8,.8]],sol:[[0,1,1,0],[1,1,2,0],[2,1,0,0]],
  chk(){const g=one('gen'),l=one('lamp');if(!g||!l)return ['info','هذه المهمّة تحتاج مولداً ومصباحاً.'];if(g.f<.1)return ['info','المولد ساكن: الفيض خلال الملف لا يتغير فلا قوة دافعة محتثة. زد سرعة الدوران.'];
   return ['ok',`القيمة العظمى ε = N B A ω = ${(GK*g.N*2*Math.PI*g.f).toFixed(1)} V عند ${g.f} Hz و${g.N} لفة. ضاعف أحدهما تتضاعف، ويشتد توهّج المصباح.`]}},
 {id:'faraday',ch:'الفصل 2',n:'المغناطيس والملف',law:'ε = −N ΔΦ / Δt',steps:['صِل طرفي الملف بطرفي الكلفانوميتر.','اسحب الساق المغناطيسية نحو الملف بسرعة، ثم أبعدها عنه.','أوقفها قرب الملف وراقب المؤشر.','انقر المغناطيس نقرتين ليواجه الملف بقطبه الآخر وأعد التجربة.'],concl:'الاستنتاج: يتولد تيار محتث فقط عند تغيّر الفيض المغناطيسي، واتجاهه يعاكس التغيّر الذي سبّبه (قانون لنز).',goal:'صِل طرفي الملف بالكلفانوميتر، ثم اسحب الساق المغناطيسية بيدك نحو الملف وأبعدها عنه وراقب المؤشر.',
  kit:[['gal',-4.8,.4],['ind',-.4,.4,{L:2,r:4}],['mag',4.2,.4,{rot:Math.PI}]],sol:[[0,0,1,0],[0,1,1,1]],st:{},
  chk(){const g=one('gal'),c=one('ind'),m=one('mag');if(!g||!c||!m)return ['info','هذه المهمّة تحتاج ملفاً وكلفانوميتراً وساقاً مغناطيسية.'];const s=this.st,d=c.g.position.distanceTo(m.g.position),dv=s.d==null?0:d-s.d;s.d=d;
   if(!wires.some(w=>(w.a.p===g&&w.b2.p===c)||(w.a.p===c&&w.b2.p===g)))return ['info','صِل طرفي الملف بطرفي الكلفانوميتر بسلكين.'];
   if(Math.abs(g.avg)>2e-4){if(dv<0)s.app=1;if(dv>0)s.rec=1;return ['ok',dv<=0?'المغناطيس يقترب: الفيض خلال الملف يتزايد، فيتولد تيار محتث يعاكس هذا التزايد وينحرف المؤشر إلى جهة.':'المغناطيس يبتعد: الفيض يتناقص، فينعكس اتجاه التيار المحتث وينحرف المؤشر إلى الجهة الأخرى.']}
   return s.app&&s.rec?['ok','لاحظت الحالتين: انحراف باتجاهين متعاكسين عند التقريب والإبعاد، وصفر عند السكون. التيار المحتث يتولد فقط عند تغيّر الفيض، ويزداد بزيادة سرعة الحركة وعدد لفات الملف.']:['info','المغناطيس ساكن بالنسبة للملف: الفيض ثابت فلا تيار محتث مهما كان قريباً. اسحبه بيدك نحو الملف أو بعيداً عنه.']}},
 {id:'self',ch:'الفصل 2',n:'الحث الذاتي للملف',law:'ε = −L ΔI / Δt',steps:['فرع أول: مصباح على التوالي مع الملف.','فرع ثانٍ: مصباح على التوالي مع مقاومة تساوي مقاومة الملف.','اربط الفرعين على التوازي مع البطارية والمفتاح.','أغلق المفتاح وراقب المصباحين. جرّب السرعة ×¼ لترى التأخر بوضوح.'],concl:'الاستنتاج: مصباح الملف يتأخر في توهّجه لأن ق.د.ك المحتثة الذاتية تعاكس نمو التيار.',goal:'مصباحان متماثلان على التوازي: أحدهما مع ملف والآخر مع مقاومة تساوي مقاومة الملف. أغلق المفتاح وراقب أيهما يتأخر.',
  kit:[['bat',-5.4,2.4,{E:12}],['sw',-1.8,2.4,{closed:false}],['lamp',1.8,2.4],['ind',5.4,2.4,{L:5,r:4}],['lamp',1.8,-1.5],['res',5.4,-1.5,{R:4}]],
  sol:[[0,0,1,0],[1,1,2,0],[2,1,3,0],[3,1,0,1],[1,1,4,0],[4,1,5,0],[5,1,0,1]],
  chk(){const L=one('ind'),l=all('lamp');if(!L||l.length<2)return ['info','هذه المهمّة تحتاج مصباحين وملفاً ومقاومة.'];const a=l.find(x=>ser(x,L)),b=l.find(x=>x!==a);
   if(a&&b&&Math.abs(b.show)>.05){const d=Math.abs(a.show)/Math.abs(b.show);return d<.93?['ok','المصباح المربوط مع الملف يتأخر في توهّجه: ق.د.ك المحتثة الذاتية تعاكس نمو التيار (قانون لنز). المصباح الآخر توهّج فوراً.']:['ok','استقر التيار: المصباحان بالتوهّج نفسه لأن مقاومة الفرعين متساوية. انقر المفتاح لفتحه ثم أغلقه وراقب لحظة الإغلاق.']}
   return ['info','اربط كل مصباح بفرع: فرع فيه الملف وفرع فيه المقاومة، والفرعان على التوازي مع البطارية والمفتاح. ثم انقر المفتاح لإغلاقه.']}},
 {id:'neon',ch:'الفصل 2',n:'ق.د.ك المحتثة الذاتية ومصباح النيون',law:'ε = −L ΔI / Δt',goal:'بطارية 9 V لا تكفي لتوهّج مصباح نيون يحتاج 80 V. اربطه على التوازي مع الملف ثم افتح المفتاح.',
  steps:['صِل البطارية والمفتاح والملف على التوالي.','صِل مصباح النيون على التوازي مع الملف.','أغلق المفتاح وانتظر استقرار التيار: المصباح لا يتوهج.','افتح المفتاح وراقب المصباح. جرّب السرعة ×¼.'],concl:'الاستنتاج: التلاشي السريع للتيار يولّد على طرفي الملف ق.د.ك ذاتية كبيرة تكفي لتوهّج المصباح مع أن البطارية مفصولة.',
  kit:[['bat',-4.6,2.4,{E:9}],['sw',0,2.4],['ind',4.6,2.4,{L:5,r:20}],['neon',4.6,-1.5]],sol:[[0,0,1,0],[1,1,2,0],[2,1,0,1],[3,0,2,0],[3,1,2,1]],st:{},
  chk(){const L=one('ind'),nn=one('neon'),sw=one('sw'),b=one('bat');if(!L||!nn||!sw||!b)return ['info','هذه المهمّة تحتاج بطارية ومفتاحاً وملفاً ومصباح نيون.'];const s=this.st;if(nn.ng>.2||nn.nf){s.fl=1;nn.nf=0}
   if(nn.ng>.2)return ['ok','توهّج النيون مع أن البطارية 9 V فقط: التلاشي السريع للتيار ولّد على طرفي الملف ق.د.ك ذاتية تجاوزت 80 V. الملف عمل كمصدر وجهّز المصباح بطاقته المخزونة ½LI².'];
   if(sw.closed)return Math.abs(L.i)>.9*b.E/(L.r+(b.r==null?.5:b.r))?['info','التيار استقر والمصباح مطفأ لأن الفولطية عليه لا تتجاوز 9 V. افتح المفتاح الآن.']:['info','التيار ينمو تدريجياً في الملف. انتظر حتى يستقر ثم افتح المفتاح.'];
   return s.fl?['ok','المصباح ومض لحظة فتح المفتاح ثم انطفأ عندما نفدت طاقة الملف. أغلق المفتاح وأعد التجربة بمعامل حث مختلف.']:['info','أغلق المفتاح أولاً ليمر تيار في الملف، ثم افتحه.']}},
 {id:'react',ch:'الفصل 3',n:'رادة الحث',law:'X_L = 2π f L',steps:['صِل المصدر المتناوب والأميتر والملف على التوالي، والفولطميتر على طرفي الملف.','زد تردد المصدر من لوحة التحكّم وراقب قراءة الأميتر.','اقسم قراءة الفولطميتر على قراءة الأميتر عند كل تردد: هذه رادة الحث.'],concl:'الاستنتاج: رادة الحث تتناسب طردياً مع التردد.',goal:'مصدر متناوب مع ملف وأميتر: حدّد المصدر وزد تردده وراقب قراءة الأميتر تنقص.',
  kit:[['ac',-4.6,2.4,{E:12,f:5}],['am',0,2.4],['ind',4.6,2.4,{L:1,r:2}],['vm',4.6,-1.5]],sol:[[0,0,1,0],[1,1,2,0],[2,1,0,1],[3,0,2,0],[3,1,2,1]],
  chk(){const s=one('ac'),a=one('am');if(!s||!a)return ['info','هذه المهمّة تحتاج مصدراً متناوباً وأميتراً وملفاً أو متسعة.'];const L=parts.find(p=>p.t==='ind'&&ser(p,a)),c=parts.find(p=>p.t==='cap'&&ser(p,a));
   if(L)return ['ok',`رادة الحث X_L = 2πfL = ${(2*Math.PI*s.f*L.L).toFixed(1)} Ω عند ${s.f} Hz. زد التردد: الرادة تكبر وقراءة الأميتر تنقص.`];
   if(c)return ['ok',`رادة السعة X_C = 1/(2πfC) = ${(1/(2*Math.PI*s.f*c.C*1e-6)).toFixed(1)} Ω عند ${s.f} Hz. زد التردد: الرادة تصغر وقراءة الأميتر تزداد.`];
   return ['info','صِل المصدر والأميتر والملف على التوالي، والفولطميتر على طرفي الملف.']}},
 {id:'rlc',ch:'الفصل 3',n:'رنين دائرة R‑L‑C',law:'f_r = 1 / (2π √(L C))',steps:['صِل المصدر المتناوب والأميتر والمصباح والملف والمتسعة على التوالي.','غيّر تردد المصدر ببطء وراقب توهّج المصباح وقراءة الأميتر.','عند أشدّ توهّج غيّر L أو C وابحث عن التردد الجديد.'],concl:'الاستنتاج: عند الرنين X_L = X_C فتصير الممانعة أقل ما يمكن والتيار أعظم ما يمكن.',goal:'مصباح وملف ومتسعة على التوالي مع مصدر متناوب. حدّد المصدر وغيّر تردده حتى يبلغ توهّج المصباح أشدّه.',
  kit:[['ac',-5.4,2.4,{E:12,f:4}],['am',-1.8,2.4],['lamp',1.8,2.4],['ind',5.4,2.4,{L:1,r:1}],['cap',5.4,-1.5,{C:250}]],sol:[[0,0,1,0],[1,1,2,0],[2,1,3,0],[3,1,4,0],[4,1,0,1]],
  chk(){const s=one('ac'),L=one('ind'),c=one('cap'),l=one('lamp');if(!s||!L||!c||!l)return ['info','هذه المهمّة تحتاج مصدراً متناوباً ومصباحاً وملفاً ومتسعة.'];const fr=1/(2*Math.PI*Math.sqrt(L.L*c.C*1e-6));
   if(!ser(l,L)||!ser(l,c))return ['info','صِل المصباح والملف والمتسعة والمصدر في مسار واحد على التوالي.'];
   return Math.abs(s.f-fr)<=Math.max(.26,.025*fr)?['ok',`رنين: عند ${s.f} Hz تتساوى رادة الحث ورادة السعة فتلغي إحداهما الأخرى، والتيار في أعظم مقدار له. تردد الرنين المحسوب ${fr.toFixed(1)} Hz.`]:['info',`المصباح خافت: التردد ${s.f>fr?'أعلى':'أقل'} من تردد الرنين، والدائرة ذات خواص ${s.f>fr?'حثية':'سعوية'}. ${s.f>fr?'اخفض':'ارفع'} التردد وراقب الأميتر.`]}},
 {id:'rect',ch:'الفصل 7',n:'تقويم نصف الموجة',law:'الثنائي يوصل باتجاه واحد',steps:['صِل المصدر المتناوب والثنائي والمصباح والأميتر على التوالي.','افتح تبويب راسم الإشارة وراقب شكل التيار.','حدّد الثنائي واضغط «اقلب القطبية» وقارن شكل التيار.'],concl:'الاستنتاج: الثنائي يمرّر نصف الدورة المنحاز فيه أمامياً ويحجب النصف الآخر.',goal:'ضع الثنائي على التوالي مع المصباح والمصدر المتناوب، وراقب راسم الإشارة: نصف الموجة السالب يختفي.',
  kit:[['ac',-4.6,2.4,{E:12,f:1}],['dio',0,2.4],['lamp',4.6,2.4],['am',0,-1.5]],sol:[[0,0,1,0],[1,1,2,0],[2,1,3,0],[3,1,0,1]],
  chk(){const d=one('dio'),a=one('am');if(!d||!a)return ['info','هذه المهمّة تحتاج مصدراً متناوباً وثنائياً ومصباحاً وأميتراً.'];if(a.H.length<30||Math.max(...a.H.map(Math.abs))<.01)return ['info','صِل المصدر والثنائي والمصباح والأميتر على التوالي.'];
   const mn=Math.min(...a.H),mx=Math.max(...a.H);return mn>-.01*mx||mx<-.01*mn?['ok','تقويم نصف موجة: الثنائي يوصل في نصف الدورة الذي ينحاز فيه أمامياً ويحجب النصف الآخر، فالتيار يمر باتجاه واحد والمصباح يومض مرة في كل دورة.']:['warn','التيار يمر بالاتجاهين: الثنائي ليس في مسار التيار. يجب أن يكون على التوالي مع الحمل.']}},
 {id:'free',ch:'حرّ',n:'منضدة حرة',goal:'ابنِ أي دائرة تريدها: اسحب القطع من الشريط السفلي ورتّبها وصِلها بيدك.',kit:[],sol:[],chk(){return null}}
];
function load(m,wired){if(ms!==m&&strokes.length){strokes=[];inkDraw()}ms=m;if(m.st)m.st={};clear();if(SPC&&m.sol.length)setSpace(false,1);simT=0;flashN=null;paused=false;arm=null;hintT=0;beN=4;m.kit.forEach(k=>add(k[0],k[1],k[2],k[3]));if(wired)m.sol.forEach(s=>addWire({p:parts[s[0]],i:s[1]},{p:parts[s[2]],i:s[3]}));if(m.real)ideal=false;hist=[];redo=[];commit();ui3();if(HK.load)HK.load(m,wired)}

function nets(){const id=new Map();let n=0;const key=t=>parts.indexOf(t.p)*2+t.i,find=k=>{while(id.get(k)!==k)k=id.get(k);return k};
 parts.forEach((p,k)=>{if(!TY[p.t].noterm){id.set(k*2,k*2);id.set(k*2+1,p.t==='jn'?k*2:k*2+1)}});for(const w of wires){const a=find(key(w.a)),b=find(key(w.b2));if(a!==b)id.set(a,b)}
 return {root:(p,i)=>find(parts.indexOf(p)*2+i),mates(p,i){const r=find(parts.indexOf(p)*2+i),o=[];parts.forEach((q,k)=>{if(TY[q.t].noterm||q.t==='jn')return;for(const j of[0,1])if(!(q===p&&j===i)&&find(k*2+j)===r)o.push(q)});return o}}}
/* ── ملاحظات الأستاذ: تميّز بين خطأ يتلف القطعة، خطأ قياس، وعدم اكتمال المهمّة، وتعلّم القطعة المعنيّة ── */
function teach(){const o=teach0();return HK.notes?HK.notes(o):o}
function teach0(){const o=[];parts.forEach(p=>p.flag=null);if(flashN)o.push([flashN[0],flashN[1],1]);
 if(!parts.length){o.push(['info','المنضدة فارغة. اسحب قطعة من الشريط السفلي إلى المنضدة، ثم اسحب سلكاً من طرف إلى طرف.']);return o}
 const m=HK.verdict?HK.verdict(ms.chk()):ms.chk();if(m)o.push(m);const nt=nets(),dc=!hasAC(),src=parts.filter(isSrc),el_=parts.filter(p=>!TY[p.t].noterm&&p.t!=='jn'),F=(p,t,x)=>{p.flag=t;o.push([t,x])};
 for(const p of parts){
  if(p.t==='am'&&p.bad)F(p,'err','فيوز الأميتر محترق. صحّح الربط ثم انقر على الأميتر لتبديل الفيوز.');
  if(p.t==='gal'&&p.bad)F(p,'err','الكلفانوميتر تالف. افصله عن المصدر ثم انقر عليه لتبديله.');
  if(p.t==='am'&&!p.bad&&dc&&p.avg<-2e-3)F(p,'warn','خطأ قياس: مؤشر الأميتر ينحرف عكسياً. التيار يجب أن يدخل من طرفه الأحمر، فبدّل السلكين على طرفيه.');
  if(p.t==='vm'&&dc&&p.avg<-.02)F(p,'warn','خطأ قياس: مؤشر الفولطميتر ينحرف عكسياً. طرفه الأحمر يجب أن يتصل بالجهة الأقرب للقطب الموجب.');
  if(p.t==='vm'&&(p.vh||0)>.05&&[0,1].some(i=>{const mt=nt.mates(p,i);return mt.length===1&&!['bat','psu','ac','gen','vm'].includes(mt[0].t)&&!nt.mates(p,1-i).includes(mt[0])}))F(p,'err','خطأ قياس: الفولطميتر مربوط على التوالي. مقاومته عالية جداً فيكاد يقطع التيار، وقراءته تقترب من فولطية المصدر. مكانه على التوازي مع العنصر المراد قياس فرق جهده.');
  if(isSrc(p)){const a=nt.root(p,0),b=nt.root(p,1),tw=p.t==='bat'&&a!==b&&src.find(q=>q!==p&&q.t==='bat'&&((nt.root(q,0)===a&&nt.root(q,1)===b&&q.E!==p.E)||(nt.root(q,0)===b&&nt.root(q,1)===a)));
   if(tw){p.flag='err';if(parts.indexOf(p)<parts.indexOf(tw))o.push(['err',nt.root(tw,0)===a?`بطاريتان مختلفتا الفولطية (${p.E} V و ${tw.E} V) على التوازي: يمر بينهما تيار دوّار حتى بلا حمل فتُفرَّغ الأعلى في الأدنى وتسخنان. التوازي يكون لبطاريات متساوية الفولطية.`:'بطاريتان موصولتان موجباً بسالب في حلقة مغلقة واحدة: هذه دائرة قصر لكلتيهما. اعكس إحداهما أو افصل أحد السلكين.'])}
   else if((a===b&&p.hot>1)||Math.abs(p.show)>8)F(p,'err',`دائرة قصر: يمر في المصدر ${Math.max(Math.abs(p.show),p.pk).toFixed(1)} A لأن لا مقاومة كافية في المسار. في المختبر الحقيقي تسخن الأسلاك ويتلف المصدر.`)}
  if(p.t==='lamp'&&p.bad)F(p,'err','مصباح محترق. عالج السبب ثم انقر عليه لتبديله.');
  if(p.t==='dio'&&p.bad)F(p,'err','ثنائي محترق. أضف حملاً على التوالي ثم انقر عليه لتبديله.')}
 const fr=el_.reduce((a,p)=>a+[0,1].filter(i=>!wires.some(w=>(w.a.p===p&&w.a.i===i)||(w.b2.p===p&&w.b2.i===i))).length,0);
 const dead=src.length&&el_.length>1&&el_.every(p=>(p.hot||0)<2e-6),looped=q0=>{const seen=new Set([nt.root(q0,0)]);for(const u of seen)for(const q of el_)if(q!==q0&&!q.bad&&q.t!=='vm'&&(q.t!=='sw'||q.closed)){const a=nt.root(q,0),b=nt.root(q,1);if(u===a)seen.add(b);if(u===b)seen.add(a)}return seen.has(nt.root(q0,1))};
 if(dead&&el_.every(p=>p.hot!=null)){const blk=parts.find(p=>!p.bad&&((p.t==='dio'&&p.vh>.6)||(p.t==='led'&&p.vh>1.3))),idle=parts.find(p=>p.t==='neon'&&!p.lit&&p.vh>1),lp=src.filter(looped),cc=parts.find(p=>(p.t==='cap'||p.t==='pcap')&&p.vh>.05);
  if(blk)F(blk,'warn',(blk.t==='led'?'الثنائي الباعث للضوء':'الثنائي')+' منحاز عكسياً فيحجب التيار كلّه. حدّده واضغط «اقلب القطبية» ليدخل التيار من طرفه الأحمر.');
  else if(idle)o.push(['info',`الدائرة مغلقة لكن مصباح النيون لا يتوهّج: يحتاج نحو 80 V ليتأيّن غازه، والفولطية عليه الآن ${idle.vh.toFixed(0)} V فقط.`]);
  else if(lp.length&&cc&&parts.filter(p=>p.t==='cap'||p.t==='pcap').length>1)o.push(['info','اكتمل الشحن: فرق الجهد بين طرفي المتسعات كلها صار يساوي فولطية المصدر ويعاكسها، فتوقّف التيار. المتسعة المشحونة تقطع التيار المستمر.']);
  else if(lp.length&&cc)o.push(['info',`اكتمل شحن المتسعة: فرق الجهد بين لوحيها صار ${cc.vh.toFixed(1)} V ويعاكس المصدر تماماً فتوقّف التيار. المتسعة المشحونة تقطع التيار المستمر.`]);
  else if(lp.length&&lp.every(q=>q.t==='gen'&&!(q.f>0)))o.push(['info','المولّد متوقّف (f = 0): لا ق.د.ك محتثة بلا دوران. ارفع تردد الدوران من لوحة التحكم.']);
  else if(lp.length){if(!parts.some(p=>p.t==='vm'&&p.flag==='err'))o.push(['info','الدائرة مغلقة لكن لا يمر فيها تيار محسوس. تحقّق من أن المصادر غير متعاكسة.'])}
  else if(el_.some(p=>!isSrc(p)&&p.t!=='vm'))o.push(['info','لا يمر تيار: الدائرة مفتوحة. التيار يحتاج مساراً مغلقاً من أحد قطبي المصدر إلى الآخر.'+(fr?` عدد الأطراف غير الموصولة: ${fr}.`:' تحقق من المفتاح.')]);}
 else if(!src.length&&!one('mag'))o.push(['info','لا يوجد مصدر على المنضدة.']);
 parts.forEach(p=>{if(p.bad&&p.t==='led'){p.flag='err';o.push(['err','الثنائي الباعث للضوء محترق: لا يتحمل أكثر من 20 mA تقريباً. اربط معه مقاومة على التوالي ثم انقر عليه لتبديله.'])}else if(p.bad&&p.t==='fuse'){p.flag='warn';o.push(['warn','الفيوز مقطوع، وهذه وظيفته. عالج سبب التيار الزائد ثم انقر عليه لتبديله.'])}});
 if(one('pcap'))o.push(['info','صفيحتا المتسعة اللوحية مساحة كل منهما 100 cm²، فسعتها بالبيكوفاراد: C = κ ε₀ A / d. الفولطميتر الموصول بها إلكتروستاتي (إلكترومتر) لا يسحب شحنة، ولهذا تبقى الشحنة محفوظة بعد فصل البطارية.']);
 if(ideal)o.push(['info','وضع القطع المثالية: لا مقاومة داخلية للمصدر ولا للأميتر، والفولطميتر لا يسحب تياراً، فتطابق القراءات مسائل الكتاب.']);
 return o}

/* ── الواجهة: لوحة الدرس (شرح، قراءات كبيرة، راسم، تحكّم بكل المتغيرات) وأدوات العرض على شاشة التدريس ── */
let LS=1;const MK={err:'✕',warn:'!',ok:'✓',info:'i'},DN={mag:'مغناطيس',neon:'نيون',ac:'مصدر متناوب',pcap:'متسعة لوحية',led:'ثنائي باعث LED'};let libCat=-1;let tgGo=false,tab='exp',paused=false,speed=1,pen=false,strokes=[],flowE=false,camTop=false,helpOn=false,lock=false,arm=null,hintT=0,hintTerms=[],hist=[],redo=[];
const tot=t=>parts.filter(p=>p.t===t).length,nth=p=>p.nm?' '+p.nm:tot(p.t)>1?' '+(parts.filter(q=>q.t===p.t).indexOf(p)+1):'';
const vrow=(p,k)=>{const d=TY[p.t].vars[k],i=parts.indexOf(p);if(HK.vrow)return HK.vrow(p,k,i,d);return `<div class="var"><span>${d[5]}</span><output data-o="${i}-${k}">${p[k]} ${d[4]}</output><div class="rng"><button class="pm" data-i="${i}" data-k="${k}" data-d="-1" aria-label="أنقص ${d[5]}">−</button><input type="range" aria-label="${d[5]}" data-i="${i}" data-k="${k}" min="${d[1]}" max="${d[2]}" step="${d[3]}" value="${p[k]}"><button class="pm" data-i="${i}" data-k="${k}" data-d="1" aria-label="زد ${d[5]}">+</button></div></div>`};
function setVar(i,k,v,fin,raw){const p=parts[i];if(!p||!TY[p.t].vars[k])return;if(p.t==='ind'&&k==='N'){const d=TY.ind.vars.N,u=d[3],n=raw?MU.clamp(Math.round(v),d[6],d[7]):MU.clamp(Math.abs(Math.abs(v-p.N)-u)<1e-6&&p.N%u?(v>p.N?Math.ceil(p.N/u):Math.floor(p.N/u))*u:Math.round(v/u)*u,d[1],d[2]);setVar(i,'L',(n/300)**2,fin,true);p.N=n;document.querySelectorAll(`[data-o="${i}-N"]`).forEach(o=>o.textContent=n+' '+d[4]);document.querySelectorAll(`input[data-i="${i}"][data-k="N"]`).forEach(e=>{if(+e.value!==n)e.value=n});label(p,1);return}const d=TY[p.t].vars[k];{const lo=d[6]!=null?d[6]:d[1],hi=d[7]!=null?d[7]:d[2];p[k]=raw?+MU.clamp(+(+v).toPrecision(5),lo,hi).toFixed(4):+MU.clamp(Math.round(v/d[3])*d[3],Math.min(d[1],p[k]),Math.max(d[2],p[k])).toFixed(4)}flashN=null;
 document.querySelectorAll(`[data-o="${i}-${k}"]`).forEach(o=>o.textContent=p[k]+' '+d[4]);document.querySelectorAll(`input[data-i="${i}"][data-k="${k}"]`).forEach(e=>{if(+e.value!==p[k])e.value=p[k]});if(p.t==='ind'&&k==='L'){p.N=turns(p);document.querySelectorAll(`[data-o="${i}-N"]`).forEach(o=>o.textContent=p.N+' '+TY.ind.vars.N[4]);document.querySelectorAll(`input[data-i="${i}"][data-k="N"]`).forEach(e=>e.value=p.N)}if(HK.vset)HK.vset(i,k,p[k],d);if(k==='B'||(p.t==='ind'&&k==='L'))for(const c of parts)if(c.t==='ind'){c.lam=null;c.dl=0}if(fin)commit()}
function bindVars(root){root.addEventListener('input',e=>{const t=e.target;if(t.type==='range')setVar(+t.dataset.i,t.dataset.k,+t.value,false)});
 root.addEventListener('change',e=>{const t=e.target;if(t.type==='range')setVar(+t.dataset.i,t.dataset.k,+t.value,true)});
 root.addEventListener('click',e=>{const b=e.target.closest('.pm');if(b){const p=parts[+b.dataset.i];if(p)setVar(+b.dataset.i,b.dataset.k,p[b.dataset.k]+(+b.dataset.d)*TY[p.t].vars[b.dataset.k][3],true)}})}
function notes3(){el('b3notes').innerHTML=teach().map(n=>`<li class="${n[0]}${n[2]?' fl':''}"><b>${MK[n[0]]}</b><span>${typeof niceH==='function'?niceH(n[1]):n[1]}</span></li>`).join('')}
function board(){const mt=parts.filter(p=>p.t==='am'||p.t==='vm'||p.t==='gal');
 el('b3board').innerHTML=mt.length?mt.map(p=>`<div class="rd ${p.t}${p.bad?' bad':''}"><span>${TY[p.t].n}${nth(p)}</span><b dir="ltr">${TY[p.t].val(p)}</b></div>`).join(''):'<p class="hint">ضع أميتراً أو فولطميتراً على المنضدة لتظهر قراءته هنا بخط كبير.</p>'}
const swRow=(t,sub,on,attr,lab)=>`<div class="swrow"><span><b>${t}</b>${sub?`<small>${sub}</small>`:''}</span><button class="switch" role="switch" aria-checked="${!!on}" aria-label="${lab}" ${attr}><i></i></button><em class="swst">${on?'مشغّل':'مطفأ'}</em></div>`;
function panel(){let h=swRow('قطع مثالية','بلا مقاومات داخلية، كما في مسائل الكتاب',ideal,'data-x="ideal"','قطع مثالية');
 parts.forEach((p,k)=>{const vs=Object.keys(TY[p.t].vars);if(!vs.length&&p.t!=='sw')return;
  h+=`<section class="pv${p===sel?' on':''}"><h4>${TY[p.t].n}${nth(p)}</h4>`+(p.t==='sw'?swRow(p.closed?'مغلق: التيار يمر':'مفتوح: الدائرة مقطوعة','',p.closed,`data-sw="${k}"`,'المفتاح'):'')+vs.map(v=>vrow(p,v)).join('')+'</section>'});
 el('b3t-ctl').innerHTML=h+(ms&&!ms.sol.length?'<div class="pinrow"><button class="btn" data-x="pinCircuit" title="احفظ القطع والأسلاك والقيم كما هي الآن">احفظ التركيب</button><button class="btn" data-x="backCircuit"'+(baseCircuit?'':' disabled')+' title="ارجع إلى التركيب المحفوظ">استعد التركيب</button></div>':'')+'<button class="btn quiet" data-x="clr">أفرغ المنضدة</button>'}
/* قيم القطعة المختارة الآن: ما يكتبه المدرّس على السبورة بجانب الشكل */
function liveVals(p){const ac=p.acg&&p.rm,V=ac?p.vr:Math.abs(p.v||0),I=ac?p.rms:Math.abs(p.i||0),P=ac?Math.abs(p.wv||0):V*I,o=[],f=(v,u)=>fmt(v,u);if(p.bad||V==null||I==null)return o;
 if(p.t==='cap'||p.t==='pcap'){const C=capF(p);if(ac)o.push(['رادة السعة',f(1/(2*Math.PI*parts.find(q=>q.t==='ac').f*C),'Ω')],['فرق الجهد',f(V,'V')],['التيار',f(I,'A')]);else o.push(['فرق الجهد',f(V,'V')],['الشحنة Q = C V',qf(C*V)],['الطاقة ½ C V²',f(.5*C*V*V,'J')])}
 else if(p.t==='lamp')o.push(['فرق الجهد',f(V,'V')],['التيار',f(I,'A')],['مقاومته الآن',f(lampR(p),'Ω')],['قدرته الآن',f(P,'W')]);
 else if(p.t==='res'||p.t==='rheo')o.push(['فرق الجهد',f(V,'V')],['التيار',f(I,'A')],['القدرة',f(P,'W')]);
 else if(p.t==='ind'){if(ac)o.push(['رادة الحث',f(2*Math.PI*((parts.find(q=>q.t==='ac')||{}).f||0)*p.L,'Ω')],['فرق الجهد',f(V,'V')],['التيار',f(I,'A')]);else o.push(['التيار',f(I,'A')],['الطاقة ½ L I²',f(.5*p.L*I*I,'J')])}
 else if(p.t==='bat'||p.t==='psu')o.push(['بين طرفيها',f(V,'V')],['التيار منها',f(I,'A')],['قدرتها',f(P,'W')]);
 else if(p.t==='ac'){const a=acInfo();o.push(['المقدار المؤثر',f(V,'V')],['التيار منه',f(I,'A')]);if(a)o.push(['الممانعة Z',f(a.Z,'Ω')],['عامل القدرة',a.pf.toFixed(2)])}
 return o}
const qf=q=>q>=.1?q.toFixed(2)+' C':q>=1e-4?+(q*1e3).toPrecision(3)+' mC':q>=1e-7?+(q*1e6).toPrecision(3)+' µC':+(q*1e9).toPrecision(3)+' nC';
function liveUpd(){const b=el('b3live');if(!b||!sel||sel.w)return;const L=guess?[]:liveVals(sel),h=L.map(r=>`<div><dt>${r[0]}</dt><dd dir="ltr">${r[1]}</dd></div>`).join('');if(b.dataset.h!==h){b.dataset.h=h;b.innerHTML=h}b.hidden=!h}
/* اتجاه التيار الاصطلاحي في السلك بالكلام، والمقدار موجب */
const wireTxt=w=>{const on=Math.abs(w.i)>1e-5,a=w.i>=0?w.a:w.b2,b=w.i>=0?w.b2:w.a;return on?`التيار من ${tname(a)} إلى ${tname(b)}`:'لا تيار فيه الآن'};
function ctx(){const b=el('b3ctx');
 if(!sel&&arm&&parts.includes(arm.p)){const L=wires.filter(w=>same(w.a,arm)||same(w.b2,arm));if(L.length){b.hidden=false;b.innerHTML=`<div class="cxh"><b>${tname(arm)}</b></div><p class="cxn">الأسلاك الموصولة بهذا الطرف:</p>`+L.map(w=>`<div class="cxw"><i style="background:#${w.col.toString(16).padStart(6,'0')}"></i><span>إلى ${tname(same(w.a,arm)?w.b2:w.a)}</span><button type="button" class="btn" data-x="unw1" data-w="${wires.indexOf(w)}">افصله</button></div>`).join('')+'<p class="cxn">أو انقر طرفاً آخر لتمدّ منه سلكاً جديداً.</p>';return}}
 if(!sel){b.hidden=true;return}b.hidden=false;
 if(sel.w){const w=sel.w;b.innerHTML=`<div class="cxh"><b>سلك</b><span dir="ltr" class="num">${guess?'؟':fmt(Math.abs(w.i),'A')}</span></div><p class="cxn wd">${wireTxt(w)}</p><div class="wcols" role="group" aria-label="لون السلك">${[WCOL.pos,WCOL.neg].concat(WPAL).map((c,i)=>`<button type="button" class="wc" data-x="wcol" data-c="${c}" aria-pressed="${w.col===c}" style="--c:#${c.toString(16).padStart(6,'0')}" aria-label="${WNM()[i]}" title="${WNM()[i]}"></button>`).join('')}</div><p class="cxn">اسحب أحد طرفيه المضيئين لتنقله إلى طرف آخر، أو أبعده عن الأطراف ليُفصل.</p><div class="acts"><button class="btn" data-x="del">افصل السلك</button></div>`;return}
 const p=sel,mtr=p.t==='am'||p.t==='vm'||p.t==='gal';b.innerHTML=`<div class="cxh"><b>${TY[p.t].n}${nth(p)}</b></div>`+(mtr?'<canvas class="dial" id="b3dial" width="360" height="190" aria-hidden="true"></canvas>':'')+Object.keys(TY[p.t].vars).map(k=>vrow(p,k)).join('')+(mtr?'':'<dl class="plv" id="b3live" hidden></dl>')
  +`<div class="acts">${p.t==='sw'?`<button class="btn pri" data-x="tog">${p.closed?'افتحه':'أغلقه'}</button>`:''}${p.bad?'<button class="btn pri" data-x="fix">بدّلها بسليمة</button>':''}${insWire(p)?'<button class="btn pri" data-x="ins">أدرجها على السلك</button>':''}${TY[p.t].pol?'<button class="btn" data-x="flip">اقلب القطبية</button>':p.t==='ind'?'<button class="btn" data-x="flip">اعكس اللف</button>':''}${p.t==='cap'||p.t==='pcap'?'<button class="btn" data-x="zero">فرّغها</button>':''}<button class="btn" data-x="zoom">كبّر المنظر عليها</button><button class="btn" data-x="rot">دوّرها</button>${SPC?`<button class="btn" data-x="tilt">أمِلها</button><button class="btn${p.pin?'':' pri'}" data-x="pin">${p.pin?'حرّرها':'ثبّتها'}</button>`:''}<button class="btn" data-x="dup">انسخها</button><button class="btn" data-x="del">ارفعها</button></div>`}
const TI={book:'<path d="M12 6.200c-2-1.500-4.800-2-8-1.900v13.400c3.200-.1 6 .4 8 1.900 2-1.500 4.800-2 8-1.900V4.300c-3.200-.1-6 .4-8 1.900z"/><path d="M12 6.200v13.400"/>',space:'<path d="M12 3.2 19.6 7.600v8.800L12 20.800 4.400 16.400V7.600z"/><path d="M4.400 7.600 12 12l7.600-4.400M12 12v8.800"/>',more:'<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',undo:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',redo:'<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>',pause:'<path d="M9 5v14M15 5v14"/>',play:'<path d="M8.5 5.5v13l10-6.5z" fill="currentColor"/>',speed:'<path d="M5 17a8 8 0 1 1 14 0"/><path d="m12 14 3.5-4.5"/>',flow:'<path d="M4 12h15"/><path d="m14 7 5 5-5 5"/>',guess:'<path d="M2.8 12s3.4-6.3 9.2-6.3 9.2 6.3 9.2 6.3-3.4 6.3-9.2 6.3S2.8 12 2.8 12z"/><circle cx="12" cy="12" r="2.7"/>',eyeoff:'<path d="M4 4l16 16"/><path d="M9.4 5.9A9.6 9.6 0 0 1 12 5.7c5.800 0 9.200 6.300 9.200 6.300a16 16 0 0 1-2.900 3.600M6.300 7.500A16 16 0 0 0 2.800 12s3.400 6.300 9.200 6.300a9 9 0 0 0 3.500-.700"/>',pen:'<path d="m4 20 1-4L16.5 4.5a2.12 2.12 0 0 1 3 3L8 19z"/>',lock:'<rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',wipe:'<path d="M8 20h11"/><path d="m4.5 14.5 9-9 5.5 5.5-8 8H8z"/>',cam:'<rect x="4.5" y="4.5" width="15" height="15" rx="2.5"/><path d="M4.5 12h15M12 4.5v15"/>',full:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',exit:'<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',help:'<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.6a2.5 2.5 0 1 1 3.6 2.2c-.8.5-1.2 1-1.2 1.9"/><path d="M12 16.8h.01"/>'};
const sv=(d,c)=>`<svg viewBox="0 0 24 24" aria-hidden="true"${c?` class="${c}"`:''}>${d}</svg>`;
function toolsInit(){const T=(x,ic,lb,o={})=>`<button class="tl${o.ico?' ico':''}${o.flip?' flip':''}" data-x="${x}" title="${lb}" aria-label="${lb}">${o.b?`<span class="sw">${sv(TI[ic],'a')}${sv(TI[o.b],'b')}</span>`:sv(TI[ic])}${o.ico?'':`<span class="lb">${lb}</span>`}</button>`,S='<i class="tsep" aria-hidden="true"></i>';
 el('b3tools').innerHTML=T('undo','undo','تراجع',{ico:1,flip:1})+T('redo','redo','إعادة',{ico:1,flip:1})+S+T('pause','pause','إيقاف',{b:'play'})+T('speed','speed','×1')+S+T('flow','flow','تيار اصطلاحي')+T('guess','guess','تنبّأ',{b:'eyeoff'})+S+T('pen','pen','قلم')+T('wipe','wipe','امسح الخط',{ico:1})+S+T('lock','lock','تثبيت القطع')+T('book','book','مثل الكتاب')+T('space','space','منضدة فضائية')+T('cam','cam','منظر علوي')+T('full','full','ملء الشاشة',{b:'exit'})+S+T('help','help','طريقة الاستعمال',{ico:1})+T('more','more','أدوات أكثر',{ico:1})}
function tools(){const box=el('b3tools');if(!box.firstChild)toolsInit();const q=x=>box.querySelector(`[data-x="${x}"]`),P=(x,on,lb,tip)=>{const b=q(x);b.setAttribute('aria-pressed',!!on);if(lb!=null){const t=b.querySelector('.lb');if(t)t.textContent=lb;b.title=tip||lb;b.setAttribute('aria-label',tip||lb)}},fs=!!document.fullscreenElement,sp=speed===1?'1':speed===.5?'½':'¼';
 q('undo').disabled=hist.length<2;q('redo').disabled=!redo.length;P('pause',paused,paused?'تشغيل':'إيقاف');P('speed',speed<1,'السرعة ×'+sp,'سرعة المحاكاة ×'+sp);P('flow',flowE||flowOff,flowOff?'التيار مخفي':flowE?'إلكترونات':'تيار اصطلاحي',flowOff?'حركة التيار مخفية: اضغط لإظهارها':flowE?'الحركة المعروضة: إلكترونات':'الحركة المعروضة: تيار اصطلاحي');
 P('guess',guess,guess?'اكشف':'تنبّأ',guess?'القراءات مخفية: اضغط لتكشفها':'أخفِ قراءات المقاييس ليتنبأ بها الطلاب قبل كشفها');P('pen',pen,'قلم','قلم الشرح');P('lock',lock,lock?'القطع مثبّتة':'تثبيت القطع');q('wipe').hidden=!(pen||strokes.length);{const k=ms&&ms.sol.length;P('book',HK.bookOn&&HK.bookOn()?1:0,k?'مثل الكتاب':'رتّبها',k?'رتّب التجربة كشكل الكتاب بقطعها وقيمها':'رتّب دائرتي كرسم الكتاب')}P('space',SPC,SPC?'رجوع إلى المنضدة':'منضدة فضائية','منضدة بلا سطح: ضع القطع في الفراغ وانظر إليها من كل الجهات');P('cam',camTop,camTop?'منظر مائل':'منظر علوي');P('full',fs,fs?'خروج':'ملء الشاشة');P('help',helpOn);el('b3help').hidden=!helpOn}
function setTab(t){tab=t;el('b3tabs').style.setProperty('--i',t==='exp'?0:1);document.querySelectorAll('#b3tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===t));for(const k of['exp','ctl'])el('b3t-'+k).hidden=k!==t}
function ui3(){el('b3pick').innerHTML=[...new Set(MS.map(m=>m.ch))].map(c=>`<optgroup label="${c}">`+MS.filter(m=>m.ch===c).map(m=>`<option value="${m.id}"${m===ms?' selected':''}>${m.n}</option>`).join('')+'</optgroup>').join('');el('b3ch').textContent=ms.ch;
 el('b3name').textContent=ms.n;el('b3goal').textContent=ms.goal;
 el('b3steps').innerHTML=(ms.steps||[]).map(x=>`<li>${x}</li>`).join('');el('b3steps').hidden=!ms.steps;
 el('b3concl').innerHTML=typeof niceH==='function'?niceH(ms.concl||''):ms.concl||'';el('b3concl').hidden=!ms.concl;el('b3law').innerHTML=ms.law?(window.FX?FX(ms.law):ms.law):'';el('b3law').hidden=!ms.law;
 dockUI();
 el('b3acts').innerHTML=ms.sol.length?`<button class="btn pri" data-x="unw">ابدأ بلا أسلاك</button><button class="btn" data-x="hint">تلميح</button><button class="btn" data-x="sol">الحل</button>`:'<span class="hint">منضدة حرة: اسحب ما تشاء من القطع وصِلها.</span><button class="btn" data-x="clr">أفرغ المنضدة</button>';
 tools();panel();ctx();if(HK.ui)HK.ui();notes3();board()}
function setSel(s){const o=sel;sel=s;if(s&&helpOn){helpOn=false;tools()}if(o&&!o.w)label(o,1);if(s&&!s.w)label(s,1);wires.forEach(w=>{const on=sel&&sel.w===w;w.m.material.emissive.copy(on?w.m.material.color:C(0)).multiplyScalar(on?.45:0)});ctx();panel()}
/* حفظ الحالة: تراجع/إعادة وحفظ تلقائي لآخر منضدة */
function snap(){return {m:ms.id,i:ideal?1:0,...(SPC?{sp:1}:{}),p:parts.map(p=>{const o={t:p.t,u:p.uid,x:p.tx,z:p.tz,rot:p.rot,closed:p.closed};if(p.ex)o.ex=p.ex;if(p.nm)o.nm=p.nm;if(SPC){o.y=p.ty;if(p.tilt)o.tilt=p.tilt;if(p.pin)o.pin=1}for(const k in TY[p.t].vars)o[k]=p[k];return o}),w:wires.map(w=>{const o=[parts.indexOf(w.a.p),w.a.i,parts.indexOf(w.b2.p),w.b2.i];if(w.uc||w.via)o.push(w.uc?w.col:0);if(w.via)o.push(w.via);return o})}}
function restore(o){clear();if(!!o.sp!==SPC)setSpace(!!o.sp,1);o.p.forEach(q=>{const v=Object.assign({},q);delete v.t;delete v.x;delete v.z;delete v.u;const p=add(q.t,q.x,q.z,v),st=q.u&&KEEP.get(q.u);if(q.u){p.uid=q.u;UID=Math.max(UID,q.u)}if(st)RUN.forEach((k,i)=>{if(st[i]!==undefined)p[k]=st[i]})});if(o.i!=null)ideal=!!o.i;o.w.forEach(w=>{if(parts[w[0]]&&parts[w[2]])addWire({p:parts[w[0]],i:w[1]},{p:parts[w[2]],i:w[3]},w[4]||undefined,w[5])});beN=4;arm=null;flashN=null;panel();ctx();notes3()}
function afterHistory(){try{localStorage.setItem((window.LABNS||'b3')+':last',hist[hist.length-1])}catch(_){}board();tools();if(HK.restored)HK.restored();if(HK.saved)HK.saved()}
/* اسم الفولطميتر (R أو L أو C أو المصدر) يبقى ما دام موصولاً على طرفي تلك القطعة فعلاً */
const VMT={R:['res','rheo'],L:['ind'],C:['cap','pcap'],'المصدر':['ac','bat','psu','gen']};
function vmn(){if(!parts.some(p=>p.nm0))return;const nt=nets(),r=p=>[nt.root(p,0),nt.root(p,1)].sort().join();for(const p of parts){if(!p.nm0)continue;const n=!wires.some(w=>w.a.p===p||w.b2.p===p)||parts.some(q=>(VMT[p.nm0]||[]).includes(q.t)&&r(q)===r(p))?p.nm0:undefined;if(p.nm!==n){p.nm=n;parts.forEach(q=>label(q,1))}}}
function commit(){vmn();const j=JSON.stringify(snap());if(hist[hist.length-1]===j)return;hist.push(j);if(hist.length>80)hist.shift();redo.length=0;wreset();tools();try{localStorage.setItem((window.LABNS||'b3')+':last',j)}catch(_){}if(HK.change)HK.change()}
function hint(){if(!(ms.kit.length&&ms.kit.every((k,i)=>parts[i]&&parts[i].t===k[0])))return say3('info','التلميح يعمل مع قطع المهمّة الأصلية. اضغط «ابدأ بلا أسلاك» أولاً.');
 const has=(a,i,b,j)=>wires.some(w=>{const x=parts.indexOf(w.a.p),y=parts.indexOf(w.b2.p);return (x===a&&w.a.i===i&&y===b&&w.b2.i===j)||(x===b&&w.a.i===j&&y===a&&w.b2.i===i)}),q=ms.sol.find(q=>!has(q[0],q[1],q[2],q[3]));
 if(!q)return say3('ok','كل أسلاك التوصيل النموذجي موجودة.');hintTerms=[{p:parts[q[0]],i:q[1]},{p:parts[q[2]],i:q[3]}];hintT=6;
 say3('info',`تلميح: صِل ${TY[parts[q[0]].t].n}${nth(parts[q[0]])} بـ${TY[parts[q[2]].t].n}${nth(parts[q[2]])} بين الطرفين المضيئين.`)}
const TG=new V3(0,0,1.15),g0y=p=>p.g.position.y-SK.hover;
/* المظاهر ذات «fit»: الكاميرا تؤطّر القطع الموجودة لا المنضدة كلها، فتكبر الأجهزة في التجارب القليلة القطع */
let ownV=false;const FIT=()=>SK.cam.fit||camTop||SK.cam.room;let INS=0;
function frameParts(){if(!FIT()){return [27.5,11.6]}let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of parts){const f=TY[p.t].noterm?[p.t==='core'?6:1.8,1.2]:foot(p);x0=Math.min(x0,p.tx-f[0]/2);x1=Math.max(x1,p.tx+f[0]/2);z0=Math.min(z0,p.tz-f[1]/2);z1=Math.max(z1,p.tz+f[1]/2)}if(!parts.length){TG.x=0;TG.z=camTop?.8:1.15;return [27.5,camTop?14.5:11.6]}
 if(camTop){TG.x=MU.clamp((x0+x1)/2,-4,4);TG.z=MU.clamp((z0+z1)/2-.15,-2,3);return [Math.max(x1-x0+(cam.aspect>1.5?5.2:1.6),8)*1.56,MU.clamp((z1-z0+2.7)*1.56,8.2,17)]}
 const w=Math.max(x1-x0+3.2,9),d=Math.max(z1-z0+2.6,4.6);TG.x=MU.clamp((x0+x1)/2,-3,3);TG.z=MU.clamp((z0+z1)/2+.35,-.6,2);return [Math.min(27.5,w*1.62),MU.clamp(d*1.62+1.6,8.2,11.6)]}
/* بطاقات القراءة تغطي طرف المشهد: نزيح مركز الصورة بنصف عرضها فلا تختفي تحتها قطعة */
const inset=()=>{const W=wrap.clientWidth||1,p=SK.cam.pad&&!SPC?SK.cam.pad():0;return Math.max(-.34*W,Math.min(.34*W,p))};
const insetB=()=>SK.cam.padB&&!SPC?SK.cam.padB():0;
function lens(c,p,q){const W=wrap.clientWidth,H=wrap.clientHeight;if(!W||!H)return;const t=W<520&&!SPC&&q?Math.min(20,(q||0)*.4):0;/* الهاتف: ننزل المشهد قليلاً عن شريط الأدوات */if(p||q)c.setViewOffset(W,H,p/2,(q||0)*.45-t,W,H);else if(c.view)c.clearViewOffset();c.updateProjectionMatrix()}
function camHome(){const pd=inset(),pb=insetB(),ik=pd+pb*1e4;if(cam.isPerspectiveCamera&&INS!==ik){INS=ik;lens(cam,pd,pb)}if(SPC){const f=fit3(...VW.home);TG.copy(f.c);return new V3().setFromSpherical(new THREE.Spherical(f.r,VW.home[1],VW.home[0])).add(f.c)}const a=cam.aspect,ft=frameParts(),D=(FIT()?MU.clamp(Math.max(ft[0]/(a*(1-Math.abs(pd)/(wrap.clientWidth||1))),ft[1]/(camTop?1-pb/(wrap.clientHeight||1):1)),8.2,36):MU.clamp(28.5/a*(1+Math.max(0,a-1.3)*.32),15,36))*SK.cam.dist,ph=camTop?1.5:MU.degToRad(MU.clamp(35+(1.78-a)*26,33,56)-SK.cam.elev);return new V3(TG.x,TG.y+D*Math.sin(ph),TG.z+D*Math.cos(ph))}
/* القلم: كل نقطة تُحفظ في مكانها من المشهد، فيبقى الرسم ملتصقاً بالتجربة عند التقريب والتدوير وتغيّر حجم اللوح */
let inkC=0,inkK='';const PENC=()=>HK.light&&!HK.light()?['#ff7b7b','#7cc4ff','#ffffff']:['#c9202c','#1557b8','#16191d'],PENN=['أحمر','أزرق',''];
function inkPt(nx,ny){const n=cam.getWorldDirection(new V3()),q=new V3(nx*2-1,1-ny*2,.5).unproject(cam).sub(cam.position).normalize(),k=q.dot(n),d=ctl.target.clone().sub(cam.position).dot(n);return q.multiplyScalar(d/Math.max(.05,k)).add(cam.position)}
function inkDraw(){const c=el('b3ink'),x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);if(!cam)return;x.lineCap=x.lineJoin='round';x.lineWidth=Math.max(3.5,c.width*.0042);const L=PENC(),v=new V3();
 for(const st of strokes){x.strokeStyle=L[st.c]||L[0];x.beginPath();let on=0;for(const q of st.p){v.copy(q).project(cam);if(v.z>1){on=0;continue}const X=(v.x+1)/2*c.width,Y=(1-v.y)/2*c.height;on?x.lineTo(X,Y):x.moveTo(X,Y);if(!on&&st.p.length===1)x.lineTo(X+.1,Y);on=1}x.stroke()}}
const inkSync=()=>{if(!strokes.length)return;const e=cam.projectionMatrix.elements,k=[...cam.position.toArray(),...cam.quaternion.toArray(),e[0],e[5],e[8],e[9]].map(v=>v.toFixed(4)).join();if(k!==inkK){inkK=k;inkDraw()}};
function inkBar(){let b=el('b3pen');if(!pen){if(b)b.remove();return}if(!b){b=document.createElement('div');b.id='b3pen';b.setAttribute('role','toolbar');b.setAttribute('aria-label','القلم');wrap.appendChild(b);b.addEventListener('click',e=>{const q=e.target.closest('button');if(!q)return;const k=q.dataset.k;if(q.dataset.c!=null)inkC=+q.dataset.c;else if(k==='undo'){strokes.pop();inkDraw()}else if(k==='wipe'){strokes=[];inkDraw()}else if(k==='x')return cmd('pen');tools();inkBar()})}
 const L=PENC();b.innerHTML=L.map((c,i)=>`<button type="button" class="pc" data-c="${i}" aria-pressed="${inkC===i}" style="--c:${c}" aria-label="قلم ${PENN[i]||(L[2]==='#ffffff'?'أبيض':'أسود')}" title="${PENN[i]||(L[2]==='#ffffff'?'أبيض':'أسود')}"></button>`).join('')+`<button type="button" data-k="undo"${strokes.length?'':' disabled'}>امسح آخر خط</button><button type="button" data-k="wipe"${strokes.length?'':' disabled'}>امسح الكل</button><button type="button" class="p" data-k="x">أنهِ الرسم</button>`}
/* مفتاحان في مجموعة واحدة (مفتاح مزدوج): غلق أحدهما يفتح الآخر */
function tglSw(p){p.closed=!p.closed;if(p.closed&&p.ex)for(const q of parts)if(q!==p&&q.ex===p.ex)q.closed=false}
function fix(p){p.bad=false;p.heat=0;p.th=0;p.pk=0;p.vd=0;beN=4}
let baseCircuit=null;try{baseCircuit=localStorage.getItem((window.LABNS||'b3')+':pin')}catch(_){}
function cmd(x,src){if(x==='more'){const b=el('b3tools');b.classList.toggle('open');b.querySelector('[data-x="more"]').setAttribute('aria-expanded',b.classList.contains('open'));return}flashN=null;
 if(x==='dismiss'){arm=null;hover=null;flashN=null;setSel(null);ctx();notes3();return}
 if(x==='pinCircuit'&&!ms.sol.length&&!act&&!spawn){const j=JSON.stringify(snap());try{localStorage.setItem((window.LABNS||'b3')+':pin',j)}catch(_){}baseCircuit=j;panel();say3('ok','حُفظ هذا التركيب. «استعد التركيب» يرجّعه متى شئت.')}
 else if(x==='backCircuit'&&!ms.sol.length&&!act&&!spawn){if(!baseCircuit)say3('info','احفظ تركيباً أولاً.');else{restore(JSON.parse(baseCircuit));commit();say3('ok','استُعيد التركيب المحفوظ. «تراجع» يرجّع ما كان قبله.')}}
 else if(x==='del'&&sel){const nm=sel.w?'فُصل السلك':sel.t==='jn'?'رُفعت نقطة التوصيل':'رُفعت القطعة: '+TY[sel.t].n+nth(sel);if(sel.w)delWire(sel.w);else if(sel.t==='jn')dropJn(sel);else delPart(sel);sel=null;beN=4;ctx();panel();commit();if(HK.tell)HK.tell(nm,'','undo','تراجع')}
 else if(x==='rot'&&sel&&!sel.w){if(lock||SPC&&sel.pin)say3('info',SPC?'القطعة مثبّتة. حرّرها أولاً.':'القطع مثبّتة. حرّرها أولاً من زر «تثبيت القطع».');else{sel.rot+=Math.PI/2;if(!settle(sel)&&hits(sel,sel.tx,sel.tz))sel.rot-=Math.PI/2;commit()}}
 else if(x==='lock'){lock=!lock;say3('info',lock?'ثُبّتت القطع: اللمس الآن يوصل الأسلاك ويشغّل المفاتيح فقط ولا يحرّك شيئاً.':'حُرّرت القطع: يمكنك تحريكها من جديد.')}
 else if(x==='home'&&SPC)view('home');
 else if(x==='book'){if(HK.book)HK.book()}
 else if(x==='space'){if(/[23]/.test(el('b3').dataset.tu||''))say3('info','أكمل خطوات التركيب على المنضدة أولاً، وبعدها يفتح الفضاء.');else setSpace(!SPC)}
 else if(x==='pin'&&sel&&!sel.w){sel.pin=sel.pin?0:1;pinK='';spBar();commit();say3('info',sel.pin?'ثُبّتت القطعة في مكانها. السحب عليها الآن يدير المنظر.':'حُرّرت القطعة: اسحبها إلى مكان آخر.')}
 else if(x==='pinall'&&SPC){const all=parts.every(p=>p.pin);parts.forEach(p=>p.pin=all?0:1);pinK='';spBar();commit();say3('info',all?'حُرّرت كل القطع.':'ثُبّت الشكل كله. دوّره وانظر إليه من أي جهة.')}
 else if(x==='stand'&&SPC&&parts.length){const up=!parts.every(p=>TY[p.t].noterm||p.t==='jn'||(p.tilt||0)>.1),f=fit3(0,1.36).c;for(const p of parts){const y=p.ty-f.y,z=p.tz-f.z;if(p.t!=='jn')p.tilt=up?Math.PI/2:0;place3(p,p.tx,up?f.y-z:f.y+z,up?f.z+y:f.z-y)}for(const p of parts)settle3(p,1);commit();view(up?'front':'home');spBar();say3('info',up?'وقف الشكل كلوحة أمامك. دوّره لترى جانبه وخلفه.':'رجع الشكل أفقياً كما على المنضدة.')}
 else if(x==='tilt'&&SPC&&sel&&!sel.w){if(sel.pin)say3('info','القطعة مثبّتة. حرّرها أولاً.');else{const o=sel.tilt||0;sel.tilt=o>.1?-Math.PI/2:o<-.1?0:Math.PI/2;if(hits(sel,sel.tx,sel.tz)&&!settle(sel))sel.tilt=o;commit()}}
 else if(x==='home'){ownV=false;camTop=false;tgTo=null;camGo=camHome();tgGo=true}
 else if(x==='unw1'&&src&&wires[+src.dataset.w]){delWire(wires[+src.dataset.w]);arm=null;beN=4;ctx();panel();commit();say3('info','فُصل السلك. زر «تراجع» يرجّعه.')}
 else if(x==='zoom'&&sel&&!sel.w&&SPC){const s=new THREE.Spherical().setFromVector3(cam.position.clone().sub(ctl.target));viewGo={th:s.theta,ph:s.phi,r:5.6,c:new V3(sel.tx,(sel.ty||0)+.5,sel.tz)}}
 else if(x==='zoom'&&sel&&!sel.w){camTop=false;tgGo=false;tgTo=new V3(sel.tx,.45,sel.tz);camGo=new V3(sel.tx+.6,4.1,sel.tz+5.6);if(HK.tell)HK.tell('كُبّر المنظر على '+TY[sel.t].n+nth(sel),'','home','رجّع المنظر كله');else say3('info','قُرّب المنظر على القطعة. نقرتان على الفراغ ترجّعان المنضدة كلها.')}
 else if(x==='ins'&&sel&&!sel.w&&insWire(sel)){const p=sel,w=insWire(p),a=w.a,b=w.b2,c=w.uc?w.col:undefined;delWire(w);addWire(a,{p,i:0},c);addWire({p,i:1},b);beN=4;ctx();panel();commit();say3('info',TY[p.t].n+' صار على التوالي في مسار هذا السلك. إن كان ذا قطبين فتأكد من اتجاهه.')}
 else if(x==='wcol'&&sel&&sel.w&&src){setWireCol(sel.w,+src.dataset.c);ctx();commit()}
 else if(x==='tog'&&sel&&sel.t==='sw'){tglSw(sel);beN=4;ctx();panel();commit()}
 else if(x==='fix'&&sel&&!sel.w){fix(sel);ctx()}
 else if(x==='flip'&&sel&&!sel.w&&!TY[sel.t].noterm){if(lock)say3('info','القطع مثبّتة. حرّرها أولاً من زر «تثبيت القطع».');else{const p=sel;p.rot+=Math.PI;if(SPC)p.tilt=-(p.tilt||0);for(const w of wires){if(w.a.p===p)w.a.i^=1;if(w.b2.p===p)w.b2.i^=1}beN=4;commit();say3('info','قُلبت القطعة في مكانها: الأسلاك لم تتحرك، لكن طرفَيها تبادلا فانعكس اتجاهها في الدائرة.')}}
 else if(x==='unw')load(ms,false);else if(x==='sol')load(ms,true);else if(x==='hint')hint();
 else if(x==='undo'){if(hist.length>1){const su=sel&&!sel.w?sel.uid:null;redo.push(hist.pop());restore(JSON.parse(hist[hist.length-1]));afterHistory();const q=su&&parts.find(p=>p.uid===su);if(q)setSel(q)}else say3('info','لا شيء للتراجع عنه.')}
 else if(x==='redo'){if(redo.length){const j=redo.pop();hist.push(j);restore(JSON.parse(j));afterHistory()}}
 else if(x==='cam'&&SPC)view('top');
 else if(x==='cam'){ownV=false;camTop=!camTop;camGo=camHome();tgTo=null;tgGo=true;tools()}
 else if(x==='clr'){if(!parts.length)return;clear();beN=4;ctx();panel();commit()}
 else if(x==='ideal'){ideal=!ideal;beN=4;panel();commit()}
 else if(x==='zero'&&sel&&(sel.t==='cap'||sel.t==='pcap')){sel.vp=sel.ip=0;beN=4;ctx();say3('info','فُرِّغت المتسعة: وُصل طرفاها لحظة فتعادلت شحنتاهما. إن بقيت في دائرة مغلقة فستُشحن من جديد.')}
 else if(x==='dup'&&sel&&!sel.w){const o=sel,v={rot:o.rot,closed:o.closed};for(const k in TY[o.t].vars)v[k]=o[k];const p=addU(o.t,v);if(p){beN=4;setSel(p);commit()}}
 else if(x==='help'){helpOn=!helpOn;if(helpOn)setSel(null)}
 else if(x==='pause'){paused=!paused}
 else if(x==='speed'){speed=speed===1?.5:speed===.5?.25:1;tools()}
 else if(x==='guess'){guess=!guess;document.documentElement.classList.toggle('guess',guess);parts.forEach(p=>label(p,true));beN=4;ctx();if(sel&&!sel.w)dialDraw(sel);tools();say3('info',guess?'القراءات مخفية. اسأل الطلاب: كم سيقرأ كل مقياس؟ ثم اضغط «اكشف القراءات».':'كُشفت القراءات: قارنها بما توقعه الطلاب.')}
 else if(x==='flow'){if(flowOff){flowOff=false;flowE=false}else if(flowE)flowOff=true;else flowE=true;for(const w of wires)w.b.forEach(b=>b.material.color.copy(C(flowE?BR.cyan:0xffffff)));tools()}
 else if(x==='pen'){pen=!pen;wrap.classList.toggle('pen',pen);tools();inkBar()}
 else if(x==='wipe'){strokes=[];inkDraw();tools();inkBar()}
 else if(x==='full'){const no=()=>{say3('info','المتصفح منع ملء الشاشة داخل هذا الإطار. افتح الصفحة في نافذة مستقلة ثم أعد المحاولة.');notes3()};try{const r=document.fullscreenElement?document.exitFullscreen():el('b3').requestFullscreen();if(r&&r.catch)r.catch(no)}catch(_){no()}}
 tools();notes3()}

/* ── اللمس والسحب: إصبع واحد يحرّك القطعة أو يسحب السلك؛ التوصيل ممكن أيضاً بنقر طرف ثم طرف ── */
function setPtr(e){const r=cv.getBoundingClientRect();ptr.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(ptr,cam)}
const scrV=new V3(),scrOf=v=>{const r=cv.getBoundingClientRect();scrV.copy(v).project(cam);return [r.left+(scrV.x+1)/2*r.width,r.top+(1-scrV.y)/2*r.height,scrV.z]};
/* مغناطيس الأطراف: أقرب طرف إلى الإصبع على الشاشة ضمن نصف قطر، فلا يحتاج التوصيل تصويباً دقيقاً */
function nearTerm(e,ex,R){let b=null,bd=R*R;for(const p of parts)for(const tm of p.term){const t=tm.userData.term;if(ex&&same(t,ex))continue;const q=scrOf(tpos(t)),d=(q[0]-e.clientX)**2+(q[1]-e.clientY)**2;if(d<bd&&q[2]<1){bd=d;b=t}}return b}
/* السلك رفيع: يُلتقط إذا مرّ المؤشر قريباً منه */
function nearWire(e,R){let b=null,bd=R*R;for(const w of wires){if(!w.c||!w.m.visible)continue;let a=scrOf(w.c.getPoint(0)).slice();for(let k=1;k<=28;k++){const q=scrOf(w.c.getPoint(k/28)).slice(),dx=q[0]-a[0],dy=q[1]-a[1],L=dx*dx+dy*dy||1,t=MU.clamp(((e.clientX-a[0])*dx+(e.clientY-a[1])*dy)/L,0,1),d=(a[0]+dx*t-e.clientX)**2+(a[1]+dy*t-e.clientY)**2;if(d<bd){bd=d;b=w}a=q}}return b}
const RT=e=>e&&e.pointerType==='touch';
/* اللمس: وسط القطعة يختارها، وثلثاها الخارجيان لطرفيها. بلا هذا يبتلع الطرفان القطعة كلها على شاشة الهاتف */
function touchTerm(e,R){let b=null,bd=R*R;for(const p of parts){const q=p.term.map(tm=>{const s=scrOf(tpos(tm.userData.term));return [s[0],s[1],s[2],tm.userData.term]});if(!q.length)continue;const cx=q.reduce((a,s)=>a+s[0],0)/q.length,cy=q.reduce((a,s)=>a+s[1],0)/q.length;
 for(const s of q){const d=(s[0]-e.clientX)**2+(s[1]-e.clientY)**2;if(d>=bd||s[2]>=1)continue;const ux=s[0]-cx,uy=s[1]-cy,L=ux*ux+uy*uy;if(L>1&&((e.clientX-cx)*ux+(e.clientY-cy)*uy)/L<.5)continue;bd=d;b=s[3]}}return b}
function pick(e,nt){let h=nt?[]:ray.intersectObjects(parts.flatMap(p=>p.term));if(h.length)return {term:h[0].object.userData.term};
 h=ray.intersectObjects(parts.map(p=>p.g),true).filter(x=>x.object.userData.part);const hw=ray.intersectObjects(wires.map(w=>w.m));
 if(h.length)return {part:h[0].object.userData.part};if(hw.length)return {wire:hw[0].object.userData.wire};const nw=e&&e.clientX!=null?nearWire(e,RT(e)?24:13):null;return nw?{wire:nw}:{}}
/* خط المعاينة أثناء السحب يسلك المسار نفسه الذي سيسلكه السلك */
function previewGeo(from,to,g){const a=tpos(from),flat=!(SK.hover>.05||SK.wire||SPC),b=to?tpos(to):(g||a.clone());if(SPC){const c=spanTo(from,to,b);return new THREE.TubeGeometry(c,Math.min(120,c.points.length*2),WR,8)}if(!to)b.y=SK.hover+.42;const P=flat?route(from,to||b,act&&act.re||null):null;
 return P?new THREE.TubeGeometry(lay(P,a.y+.2,to?b.y+.2:b.y),Math.min(200,P.length*14+60),WR,8):new THREE.TubeGeometry(curve(a.setY(a.y+.22),to?b.setY(b.y+.22):b),22,WR,8)}
function wireShow(w,v){w.m.visible=v;w.pl.forEach(q=>q.visible=v&&!w.sy);if(!v)w.b.forEach(b=>b.visible=false)}
function ground(){const v=new V3();if(SPC)return ray.ray.intersectPlane(planeAt(act&&act.k==='wire'?tpos(act.from):ctl.target),v)?v:null;return ray.ray.intersectPlane(plane,v)?v:null}
function drop(){if(!act)return;if(act.k==='via'){act.w.via=act.v0;lanes()}else if(act.k==='wire'){scene.remove(act.line);act.line.geometry.dispose();act.line.material.dispose();if(act.re)wireShow(act.re,true)}else if(act.moved&&act.s3)place3(act.p,...act.s3);else if(act.moved&&act.sx!=null)place(act.p,act.sx,act.sz);act=null;ctl.enabled=true;cv.style.cursor=''}
/* إصبع ثانية: تُلغى أي حركة بدأتها الأولى، وتُسلَّم الاثنتان إلى التقريب */
let feed=0;function pinch(){const a=act;drop();if(arm){arm=null;ctx()}if(!a||a.id==null||ctl.enabled===false)return;feed=1;try{cv.dispatchEvent(new PointerEvent('pointerdown',{pointerId:a.id,pointerType:'touch',isPrimary:true,clientX:a.lx==null?a.x:a.lx,clientY:a.ly==null?a.y:a.ly,button:0,buttons:1}))}catch(_){}feed=0}
function down(e){if(feed)return;if(e.pointerType==='touch'&&!e.isPrimary){pinch();return}if(e.button>0)return;if(act)drop();const fa=document.activeElement;if(fa&&fa!==document.body&&fa.blur)fa.blur();setPtr(e);if(!SPC&&HK.down&&HK.down(e))return;camGo=null;viewGo=null;if(spin)spin3(false);
 /* سلك مختار: سحب أحد طرفيه ينقله إلى طرف آخر، وإبعاده يفصله */
 if(sel&&sel.w&&wires.includes(sel.w)&&!sel.w.sy){const w=sel.w,R=RT(e)?46:30,k=[w.a,w.b2].findIndex(t=>{const q=scrOf(tpos(t));return Math.hypot(q[0]-e.clientX,q[1]-e.clientY)<R});
  if(k>=0){arm=null;act={k:'wire',id:e.pointerId,from:k?w.a:w.b2,re:w,end:k?'b2':'a',x:e.clientX,y:e.clientY,far:false};ctl.enabled=false;wireShow(w,false);act.line=new THREE.Mesh(previewGeo(act.from,k?w.b2:w.a),new THREE.MeshStandardMaterial({color:C(w.col),emissive:C(w.col),emissiveIntensity:.35,roughness:.4}));scene.add(act.line);try{cv.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault();return}}
 let h;if(RT(e)){const t=touchTerm(e,28);h=t?{term:t}:pick(e,1)}else{h=pick(e);if(!h.term){const nt=nearTerm(e,null,15);if(nt)h={term:nt}}}
 if(h.term){if(arm&&!same(arm,h.term)&&RT(e)){act={k:'join',id:e.pointerId,to:h.term,x:e.clientX,y:e.clientY};ctl.enabled=false;try{cv.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault();return}
  if(arm&&!same(arm,h.term)){flashN=null;const w=addWire(arm,h.term);arm=null;beN=4;ctx();commit();if(w&&HK.wire)HK.wire(w);notes3();return}
  act={k:'wire',id:e.pointerId,from:h.term,x:e.clientX,y:e.clientY,far:false};ctl.enabled=false;const wc=wireCol(h.term,null);act.line=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshStandardMaterial({color:C(wc),emissive:C(wc),emissiveIntensity:.4,roughness:.4}));scene.add(act.line)}
 else if(h.part&&SPC){arm=null;const p=h.part,o=new V3(p.tx,p.ty,p.tz),pl=planeAt(o),v=new V3(),fx=p.pin||lock;act={k:'part',id:e.pointerId,p,s3:[p.tx,p.ty,p.tz],x:e.clientX,y:e.clientY,pl,off:ray.ray.intersectPlane(pl,v)?o.sub(v):new V3(),fix:fx,moved:false};if(!fx)ctl.enabled=false;setSel(p);if(fx)return}
 else if(h.part){arm=null;const g=ground();act={k:'part',id:e.pointerId,p:h.part,sx:h.part.tx,sz:h.part.tz,x:e.clientX,y:e.clientY,ox:g?h.part.tx-g.x:0,oz:g?h.part.tz-g.z:0,moved:false};ctl.enabled=false;setSel(h.part)}
 else if(h.wire&&arm&&!h.wire.sy){const g=tapAt(h.wire,e),w=g&&tapWire(arm,h.wire,g.x,g.z,g.y);arm=null;ctx();commit();if(w){say3('ok','تفرّع السلك من السلك الآخر عند نقطة توصيل.');if(HK.wire)HK.wire(w)}notes3();return}
 else if(h.wire){arm=null;if(h.wire.sy||lock||SPC){setSel({w:h.wire});return}act={k:'via',id:e.pointerId,w:h.wire,x:e.clientX,y:e.clientY,moved:false,v0:h.wire.via};ctl.enabled=false}else{arm=null;setSel(null);return}
 try{cv.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()}
function move(e){if(act&&act.id!=null&&act.id!==e.pointerId)return;setPtr(e);if(act){act.lx=e.clientX;act.ly=e.clientY;if(act.k==='join')return}if(!act){const h=pick(e),c=h.term?'crosshair':h.part?'grab':h.wire?'pointer':'';if(cv.style.cursor!==c)cv.style.cursor=c;hover=h.term||nearTerm(e,null,15)||null;return}
 if(act.k==='via'){if(!act.moved&&Math.hypot(e.clientX-act.x,e.clientY-act.y)<8)return;act.moved=true;cv.style.cursor='grabbing';const g=ground();if(g){const x=MU.clamp(g.x,BND[0]+.2,BND[2]-.2),z=MU.clamp(g.z,BND[1]+.2,BND[3]-.2);if(!rects().some(o=>inR(x,z,o))){act.w.via=[x,z];lanes()}}return}
 if(act.k==='part'&&SPC){if(act.fix){if(Math.hypot(e.clientX-act.x,e.clientY-act.y)>=6)act.warn=1;return}if(!act.moved&&Math.hypot(e.clientX-act.x,e.clientY-act.y)<6)return;act.moved=true;cv.style.cursor='grabbing';drag3();return}
 if(act.k==='part'){if(lock&&!(spawn&&spawn.p===act.p)){if(!act.warn&&Math.hypot(e.clientX-act.x,e.clientY-act.y)>=6){act.warn=1;say3('info','القطع مثبّتة في أماكنها. اضغط «تثبيت القطع» في الشريط لتحريرها.');notes3()}return}if(!act.moved&&Math.hypot(e.clientX-act.x,e.clientY-act.y)<6)return;act.moved=true;cv.style.cursor='grabbing';const g=ground();if(g)place(act.p,g.x+act.ox,g.z+act.oz)}
 else{if(Math.hypot(e.clientX-act.x,e.clientY-act.y)>10)act.far=true;const h=pick(),t=h.term&&!same(h.term,act.from)?h.term:(act.far?nearTerm(e,act.from,RT(e)?62:44):null);act.to=t||null;act.ow=!t&&act.far&&!act.re?pick(e).wire||null:null;
  act.line.geometry.dispose();act.line.geometry=previewGeo(act.from,act.to,act.to?null:ground())}}
/* السحب في الفراغ: في المستوي المواجه للناظر، مع محاذاة خفيفة لباقي القطع */
function drag3(){if(!act.pl){act.pl=planeAt(ctl.target);act.off=new V3(0,-.4,0)}const v=new V3();if(!ray.ray.intersectPlane(act.pl,v))return;v.add(act.off);place3(act.p,v.x,v.y,v.z,1)}
function up(e){if(!act||(e&&act.id!=null&&act.id!==e.pointerId))return;ctl.enabled=true;flashN=null;
 if(act.k==='join'){const t=act.to;act=null;if(arm&&parts.includes(t.p)){const w=addWire(arm,t);arm=null;beN=4;ctx();commit();if(w&&HK.wire)HK.wire(w)}notes3();return}
 if(act.k==='via'){const w=act.w,mv=act.moved;act=null;cv.style.cursor='';if(mv){commit();say3('info','ثُبّت مسار السلك حيث سحبته. نقرتان على السلك ترجّعانه إلى أقصر طريق.')}setSel({w});notes3();return}
 if(act.k==='wire'){if(e&&e.clientX!=null){setPtr(e);if(Math.hypot(e.clientX-act.x,e.clientY-act.y)>10)act.far=true;const t=pick().term;act.to=t&&!same(t,act.from)?t:(act.far?nearTerm(e,act.from,RT(e)?62:44):null);if(!act.to&&act.far&&!act.re){const hw=pick(e).wire,g=hw&&tapAt(hw,e);if(g)act.tap=[hw,g.x,g.z,g.y]}else act.tap=null}scene.remove(act.line);act.line.geometry.dispose();act.line.material.dispose();
  if(act.re){const w=act.re,old=w[act.end];wireShow(w,true);
   if(act.to&&!same(act.to,old)){if(wires.some(q=>q!==w&&((same(q.a,act.from)&&same(q.b2,act.to))||(same(q.a,act.to)&&same(q.b2,act.from)))))say3('info','هذان الطرفان موصولان بسلك من قبل، فبقي السلك في مكانه.');else{w[act.end]=act.to;if(!w.uc){w.col=wireCol(w.a,w.b2);w.m.material.color.copy(C(w.col))}recolor();lanes();wires.forEach(wireGeo);beN=4;commit();say3('info','نُقل طرف السلك إلى '+tname(act.to)+'.');if(HK.wire)HK.wire(w)}}
   else if(!act.to&&act.far){delWire(w);sel=null;beN=4;ctx();panel();commit();say3('info','فُصل السلك. زر «تراجع» يرجّعه.')}}
  else if(act.tap){const w=tapWire(act.from,...act.tap);commit();if(w){say3('ok','تفرّع السلك من السلك الآخر عند نقطة توصيل. انقر النقطة وارفعها لتلتحم الأسلاك من جديد.');if(HK.wire)HK.wire(w)}}
  else if(act.to){const w=addWire(act.from,act.to);beN=4;commit();if(w&&HK.wire)HK.wire(w)}else if(!act.far){arm=act.from;ctx();say3('info','اختر الآن الطرف الثاني لإكمال السلك، أو انقر الفراغ للإلغاء.')}}
 else if(act.moved){if(!TY[act.p.t].noterm&&!settle(act.p)&&hits(act.p,act.p.tx,act.p.tz)){if(SPC&&act.s3)place3(act.p,...act.s3);else place(act.p,act.sx,act.sz)}commit();ctx()}
 else if(!act.warn){const p=act.p;if(p.t==='sw'){tglSw(p);beN=4;ctx();panel();commit()}else if(p.bad){fix(p);ctx()}}
 act=null;cv.style.cursor='';notes3()}

/* ── راسم الإشارة ── */
let flowOff=false,tgTo=null,dropM=null,SHG=null,SHM=null;const fades=[];
function ghostWire(w){if(!w||!w.m)return;const m=new THREE.Mesh(w.m.geometry.clone(),new THREE.MeshBasicMaterial({color:C(0xff766f),transparent:true,opacity:1,depthWrite:false}));m.raycast=()=>{};scene.add(m);fades.push({m,t:1.5})}
const shTex=()=>tex('csh',256,192,(x,W,H)=>{x.shadowColor='rgba(0,0,0,.95)';x.shadowBlur=30;x.fillStyle='rgba(0,0,0,.9)';rr(x,52,46,W-104,H-92,22);x.fill()});
/* عدّاد تناظري مكبّر في لوحة المقياس: التدريج نفسه الذي على الجهاز */
function dialDraw(p){const c=el('b3dial');if(!c)return;const x=c.getContext('2d'),W=c.width,H=c.height,g=p.t==='gal',mx=p.t==='am'?5:p.t==='vm'?30:p.S,st=p.t==='am'?.1:p.t==='vm'?.5:p.S/20,big=p.t==='am'?1:p.t==='vm'?5:p.S/2,cx=W/2,cy=H*1.02,R=H*.8,a0=-.92,a1=.92,v=p.bad||guess?0:g?p.avg*1e3:p.show,
  ang=q=>g?(q/mx)*a1:a0+(q/mx)*(a1-a0);x.clearRect(0,0,W,H);rr(x,2,2,W-4,H-4,16);x.fillStyle='#f6f1e3';x.fill();x.strokeStyle='#27313a';x.lineWidth=3;x.stroke();
 x.strokeStyle='#1d2730';x.fillStyle='#1d2730';x.textAlign='center';x.textBaseline='middle';x.font='600 17px "STIX Two Text",Georgia,serif';
 for(let q=g?-mx:0;q<=mx+1e-9;q+=st){const a=ang(q),B=Math.abs(q/big-Math.round(q/big))<1e-6,mid=!B&&Math.abs(q/(big/2)-Math.round(q/(big/2)))<1e-6,l=B?16:mid?11:6;x.lineWidth=B?2.4:1.1;x.beginPath();x.moveTo(cx+Math.sin(a)*R,cy-Math.cos(a)*R);x.lineTo(cx+Math.sin(a)*(R-l),cy-Math.cos(a)*(R-l));x.stroke();if(B)x.fillText(String(+q.toFixed(1)),cx+Math.sin(a)*(R-31),cy-Math.cos(a)*(R-31))}
 x.font='italic 600 24px "STIX Two Text",Georgia,serif';x.fillText(p.t==='am'?'A':p.t==='vm'?'V':'mA',cx,H*.6);
 if(guess&&!p.bad){x.font='700 64px "STIX Two Text",Georgia,serif';x.fillStyle='#b3261e';x.fillText('؟',cx,H*.36);return}
 const a=ang(MU.clamp(v,g?-mx*1.06:-mx*.03,mx*1.06));x.strokeStyle='#d62a2a';x.lineWidth=3;x.lineCap='round';x.beginPath();x.moveTo(cx+Math.sin(a)*R*.18,cy-Math.cos(a)*R*.18);x.lineTo(cx+Math.sin(a)*(R-8),cy-Math.cos(a)*(R-8));x.stroke();x.lineCap='butt'}
/* بطاقة صغيرة فوق الطرف: اسمه وقطبيته، وما سيحدث عند الإفلات */
let tipEl=null,tipKey='',tipT=0;
function tipUpd(){if(!tipEl)return;const wiring=act&&act.k==='wire',t=wiring?act.to||(act.ow&&wires.includes(act.ow)?act.from:null):(arm||(!act&&hover)||null);if(!t||!parts.includes(t.p)){if(!tipEl.hidden){tipEl.hidden=true;tipKey=''}return}
 const txt=wiring&&!act.to?'أفلت ليتفرّع من هذا السلك':wiring?(act.re?'أفلت لنقل السلك إلى: ':'أفلت للتوصيل بـ: ')+tname(t):arm&&same(arm,t)?tname(t)+' — انقر الطرف الثاني':tname(t)+' — اسحب منه سلكاً',key=txt;if(key!==tipKey){tipKey=key;tipT=performance.now();tipEl.textContent=txt;tipEl.dataset.k=wiring?'to':arm?'arm':'hv'}
 if(!wiring&&!arm&&performance.now()-tipT>2400){tipEl.hidden=true;return}/* تلميح الطرف يكفي مرة، فلا يغطي وجه المقياس */
 const q=scrOf(tpos(t)),r=wrap.getBoundingClientRect();tipEl.hidden=false;const pad=Math.min(r.width/2,tipEl.offsetWidth/2+6);tipEl.style.left=MU.clamp(q[0]-r.left,pad,Math.max(pad,r.width-pad))+'px';tipEl.style.top=Math.max(tipEl.offsetHeight+6,q[1]-r.top-30)+'px'}
const SCX={vm:['','#0F8A5F','#A855F7','#D1495B'],am:['','#D97706','#DB2777','#0891B2'],gal:['','#0891B2','#D97706','#A855F7']};
function scopeDraw(){const c=el('b3scope'),x=c.getContext('2d');{const k=Math.min(devicePixelRatio||1,2),w=Math.round(c.clientWidth*k),h=Math.round(c.clientHeight*k);if(w>40&&h>40&&(c.width!==w||c.height!==h)){c.width=w;c.height=h}}const W=c.width,H=c.height,U=Math.max(1,W/420);x.clearRect(0,0,W,H);x.setLineDash([]);x.strokeStyle=SK.sc.grid;x.lineWidth=1;for(let i=0;i<=10;i++){x.beginPath();x.moveTo(i*W/10,0);x.lineTo(i*W/10,H);x.stroke()}for(let i=0;i<=4;i++){x.beginPath();x.moveTo(0,i*H/4);x.lineTo(W,i*H/4);x.stroke()}
 x.strokeStyle=SK.sc.axis;x.lineWidth=1.6*U;x.beginPath();x.moveTo(0,H/2);x.lineTo(W,H/2);x.stroke();
 /* المقاييس من النوع نفسه على تدريج واحد، فتُقارن سعاتها بالعين. والتيار أقصر من الفولطية قليلاً، فلا يختفي أحد المنحنيين تحت الآخر حين يتفقان بالطور */
 const mt=parts.filter(p=>p.t==='am'||p.t==='vm'||p.t==='gal'),pk=p=>p.H.reduce((a,v)=>Math.max(a,Math.abs(v)),0),mx={},cnt={},two=mt.some(p=>p.t==='vm')&&mt.some(p=>p.t!=='vm');mt.forEach(p=>mx[p.t]=Math.max(mx[p.t]||(p.t==='gal'?1e-3:p.t==='am'?.02:.3),pk(p)));let leg='';
 mt.forEach(p=>{const n=cnt[p.t]=(cnt[p.t]||0)+1,col=SCX[p.t][n-1]||(p.t==='am'?SK.sc.am:p.t==='vm'?SK.sc.vm:SK.sc.gal),h=H/2*(p.t==='vm'?.93:mt.some(q=>q.t==='vm')?.7:.93),P=pk(p),u=p.t==='vm'?'V':'A';x.strokeStyle=col;x.lineWidth=(p.t==='vm'?2.2:2.5)*U;x.lineJoin='round';x.setLineDash(p.t==='vm'||!two?[]:[9*U,5*U]);x.beginPath();p.H.forEach((v,i)=>{const X=i/259*W,Y=H/2-v/mx[p.t]*h;i?x.lineTo(X,Y):x.moveTo(X,Y)});x.stroke();
  leg+=`<span style="color:${col}"><i style="border-top:3px ${p.t==='vm'||!two?'solid':'dashed'} ${col}"></i>${TY[p.t].n}${nth(p)}: العظمى <span dir="ltr">${P<1e-5?'0 '+u:fmt(P,u)}</span></span>`});x.setLineDash([]);
 const dv=260*scT/10;el('b3leg').innerHTML=leg?leg+`<span class="scw">كل مربع <span dir="ltr">${dv>=1?dv.toFixed(1)+' s':+(dv*1e3).toPrecision(3)+' ms'}</span></span>`:'أضف أميتراً أو فولطميتراً أو كلفانوميتراً ليظهر رسمه هنا.'}

/* ── المشهد ── */
function paintBench(){const c=benchCv,x=c.getContext('2d'),W=c.width,H=c.height;if(SK.bench){x.clearRect(0,0,W,H);SK.bench(x,W,H,rr);if(benchTex)benchTex.needsUpdate=true;return}x.fillStyle='#0c1730';x.fillRect(0,0,W,H);const g=x.createRadialGradient(W/2,H*.45,60,W/2,H*.45,W*.62);g.addColorStop(0,'rgba(18,50,104,.75)');g.addColorStop(1,'rgba(10,14,28,0)');x.fillStyle=g;x.fillRect(0,0,W,H);
 for(let i=0;i<=64;i++){x.strokeStyle=i%4?'rgba(0,217,255,.055)':'rgba(0,217,255,.15)';x.lineWidth=i%4?1:2;x.beginPath();x.moveTo(i*32,0);x.lineTo(i*32,H);x.stroke()}
 for(let i=0;i<=40;i++){x.strokeStyle=i%4?'rgba(0,217,255,.055)':'rgba(0,217,255,.15)';x.lineWidth=i%4?1:2;x.beginPath();x.moveTo(0,i*32);x.lineTo(W,i*32);x.stroke()}
 x.strokeStyle='rgba(242,245,250,.28)';x.lineWidth=3;rr(x,22,22,W-44,H-44,40);x.stroke();
 x.fillStyle='rgba(10,14,28,.72)';x.fillRect(24,H-178,W-48,154);x.strokeStyle='rgba(252,217,4,.8)';x.lineWidth=3;x.beginPath();x.moveTo(24,H-178);x.lineTo(W-24,H-178);x.stroke();
 const pe=document.querySelector('#lg-esam path'),ps=document.querySelector('#lg-se path');
 const B=SK.brand,lg=pe&&B.logo==='esam';if(lg){x.save();x.translate(W-196,H-168);x.scale(1.34,1.34);x.fillStyle='#FCD904';x.fill(new Path2D(pe.getAttribute('d')));x.restore()}
 x.textAlign='right';x.fillStyle='#F2F5FA';x.font='700 58px '+(SK.tag.fd||SK.tag.fb);x.fillText(B.title,W-(lg?222:64),H-98);x.fillStyle='#FCD904';x.font='500 32px '+SK.tag.fb;x.fillText(B.teacher,W-(lg?222:64),H-52);
 if(ps){x.save();x.translate(64,H-160);x.scale(1.18,1.18);x.strokeStyle='#F2F5FA';x.lineWidth=1.2;x.lineJoin='round';x.fillStyle='#F2F5FA';const q=new Path2D(ps.getAttribute('d'));x.fill(q,'evenodd');x.stroke(q);x.restore()}
 x.textAlign='left';x.fillStyle='#F2F5FA';x.font='500 46px "Space Grotesk","Space Mono",sans-serif';x.fillText('SPACE EYE',204,H-92);x.fillStyle='#00D9FF';x.font='400 24px "Space Mono",monospace';x.fillText('VISION BEYOND ORBIT',206,H-52);
 if(benchTex)benchTex.needsUpdate=true}
function makeEnv(kind){const s=new THREE.Scene();s.background=new THREE.Color(0x05080f);const pm=new THREE.PMREMGenerator(ren);
 const pl=(c,k,w,h,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:C(c).multiplyScalar(k),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
 if(kind==='studio'){s.background=C(0x8f8b80).multiplyScalar(.30);pl(0xffffff,5.2,7,5,4,11,4);pl(0xffffff,3.4,2.2,11,-12,5,2);pl(0xfff6e0,2.4,2.2,11,12,5,1);pl(0xffffff,1.1,18,2.4,0,5,-13);pl(0x9aa6aa,.22,30,30,0,-9,0);pl(0x0c0c0e,1,30,3,0,1,13);const t=pm.fromScene(s,.02).texture;pm.dispose();return t}
 pl(0xfff0d2,5,10,7,7,11,7);pl(0x00d9ff,2.2,9,6,-11,4,-7);pl(0xffffff,1.6,16,3,0,10,-11);pl(0xfcd904,1.2,5,5,11,2,-5);pl(0x7b61ff,.8,6,6,-8,3,9);const t=pm.fromScene(s,.035).texture;pm.dispose();return t}
ENV.env=k=>{if(!scene||ENV.ek===k)return;ENV.ek=k;const o=scene.environment;scene.environment=makeEnv(k||0);if(o)o.dispose()};ENV.pal=a=>{WPAL.splice(0,WPAL.length,...a)};
/* ضابط الجودة: يرفع دقة الرسم على الأجهزة القوية (تنعيم أدق من شاشة الصف) وينزلها إذا ثقل الرسم */
const QL={v:0,lo:1,hi:2,t:0,n:0,k:0};function quality(ms){if(!QL.v||document.hidden)return;QL.t+=ms;if(++QL.n<45)return;const a=QL.t/QL.n;QL.t=QL.n=0;let v=QL.v;if(a>24)v=Math.max(QL.lo,v-.25);else if(a<14&&QL.k<6)v=Math.min(QL.hi,v+.25);if(v!==QL.v){if(v<QL.v)QL.k+=2;QL.v=v;ren.setPixelRatio(v);size()}}
function init(){wrap=el('b3wrap');cv=el('b3c');tipEl=document.createElement('div');tipEl.className='ttip';tipEl.hidden=true;tipEl.setAttribute('role','status');const weak=(navigator.deviceMemory||8)<=2||(navigator.hardwareConcurrency||8)<=2,small=matchMedia('(max-width:600px)').matches;ren=new THREE.WebGLRenderer({canvas:cv,antialias:!weak,powerPreference:'high-performance'});wrap.appendChild(tipEl);{const d=devicePixelRatio||1;QL.lo=weak?1:Math.min(d,1);QL.hi=weak?1.25:small?Math.min(2,d):Math.max(2,Math.min(d,2.5));QL.v=weak?Math.min(d,1.25):Math.min(QL.hi,Math.max(d,small?1.5:1.5));ren.setPixelRatio(QL.v)}ren.shadowMap.enabled=!weak;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.outputEncoding=THREE.sRGBEncoding;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.08;
 scene=new THREE.Scene();scene.background=C(0x070b18);scene.environment=makeEnv();
 cam=new THREE.PerspectiveCamera(36,16/9,.1,300);
 cv.addEventListener('pointerdown',down);cv.addEventListener('pointermove',move);cv.addEventListener('pointerup',up);for(const k of['pointercancel','lostpointercapture'])cv.addEventListener(k,e=>{if(act&&act.id===e.pointerId){drop();notes3()}});
 cv.addEventListener('pointerleave',()=>{if(!act)hover=null});
 cv.addEventListener('dblclick',e=>{setPtr(e);const h=pick(e);if(h.wire&&h.wire.via){h.wire.via=null;lanes();commit();notes3()}else if(h.part){if(h.part.t!=='sw'&&!lock){h.part.rot+=Math.PI/2;if(!settle(h.part)&&hits(h.part,h.part.tx,h.part.tz))h.part.rot-=Math.PI/2;commit();notes3()}}else if(!h.term&&!h.wire)cmd('home')});
 cv.addEventListener('wheel',e=>{viewGo=null;if(!SPC||!act||act.k!=='part'||act.fix||!act.moved)return;e.preventDefault();e.stopImmediatePropagation();if(!act.pl)drag3();act.pl.constant-=0;const d=camDir().multiplyScalar(MU.clamp(-e.deltaY*.006,-.6,.6));act.pl.translate(d);setPtr(e);drag3()},{passive:false});
 ctl=new THREE.OrbitControls(cam,cv);ctl.addEventListener('start',()=>{viewGo=null;ownV=true;if(spin)spin3(false)});ctl.enableDamping=true;ctl.dampingFactor=.07;ctl.rotateSpeed=.6;ctl.minDistance=5;ctl.maxDistance=38;ctl.minPolarAngle=.06;ctl.maxPolarAngle=1.32;ctl.target.copy(TG);ctl.screenSpacePanning=false;ctl.touches.ONE=-1;ctl.touches.TWO=THREE.TOUCH.DOLLY_ROTATE;ctl.addEventListener('change',()=>{if(SPC)return;const t=ctl.target,x=MU.clamp(t.x,-7,7),z=MU.clamp(t.z,-3.5,4.5);if(x!==t.x||z!==t.z){cam.position.x+=x-t.x;cam.position.z+=z-t.z;t.x=x;t.z=z}});
 glowTex=radTex('rgba(255,244,190,1)','rgba(252,217,4,.45)');ringTex=(()=>{const c=document.createElement('canvas');c.width=512;c.height=384;const x=c.getContext('2d');x.strokeStyle='#fff';x.shadowColor='#fff';x.shadowBlur=34;x.lineWidth=22;rr(x,62,62,388,260,46);x.stroke();x.shadowBlur=0;x.lineWidth=13;x.stroke();return new THREE.CanvasTexture(c)})();haloTex=radTex('rgba(255,255,255,0)','rgba(255,255,255,.9)');
 ENV.hemi=new THREE.HemisphereLight(0xbcd0ff,0x0a0e1c,.38);scene.add(ENV.hemi);ENV.table=new THREE.Group();ENV.space=new THREE.Group();scene.add(ENV.table,ENV.space);const d=ENV.sun=new THREE.DirectionalLight(0xfff2d8,1.75);d.position.set(6,13,7);d.castShadow=true;d.shadow.mapSize.set(2048,2048);Object.assign(d.shadow.camera,{left:-11,right:11,top:9,bottom:-9,near:1,far:40});d.shadow.bias=-.0002;d.shadow.normalBias=.02;d.shadow.radius=5;scene.add(d);
 const rim=ENV.rim=new THREE.DirectionalLight(C(BR.cyan),.55);rim.position.set(-9,5,-8);scene.add(rim);
 benchCv=document.createElement('canvas');benchCv.width=2048;benchCv.height=1024;benchTex=new THREE.CanvasTexture(benchCv);benchTex.encoding=THREE.sRGBEncoding;benchTex.anisotropy=ren.capabilities.getMaxAnisotropy();paintBench();
 const side=M(BR.deep,{roughness:.4,metalness:.3}),top=new THREE.MeshStandardMaterial({map:benchTex,roughness:.55,metalness:.12});ENV.sideM=side;ENV.topM=top;
 const slab=mesh(new THREE.BoxGeometry(16,.4,8),[side,side,top,side,side,side],0,-.2,.8);slab.castShadow=false;ENV.slab=slab;ENV.table.add(slab);
 const trim=new THREE.MeshStandardMaterial({color:C(BR.yellow),emissive:C(BR.yellow),emissiveIntensity:.9,roughness:.4});ENV.trim=trim;ENV.table.add(box(16.04,.05,.05,trim,0,-.1,4.82),box(.05,.05,8.04,trim,-8.02,-.1,.8),box(.05,.05,8.04,trim,8.02,-.1,.8),box(16.04,.05,.05,trim,0,-.1,-3.22));
 const under=new THREE.Mesh(new THREE.PlaneGeometry(34,24),new THREE.MeshBasicMaterial({map:radTex('rgba(0,217,255,.35)','rgba(5,32,70,.35)'),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));under.rotation.x=-Math.PI/2;under.position.set(0,-1.6,.8);ENV.under=under;ENV.table.add(under);
 {const c=document.createElement('canvas');c.width=416;c.height=288;const x=c.getContext('2d');x.strokeStyle='#FCD904';x.lineWidth=7;x.setLineDash([26,16]);x.lineCap='round';x.beginPath();const R=34,W=400,H=272;x.moveTo(8+R,8);x.arcTo(8+W,8,8+W,8+H,R);x.arcTo(8+W,8+H,8,8+H,R);x.arcTo(8,8+H,8,8,R);x.arcTo(8,8,8+W,8,R);x.closePath();x.stroke();x.fillStyle='rgba(252,217,4,.10)';x.fill();
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;ghostM=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1.8),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));ghostM.rotation.x=-Math.PI/2;ghostM.visible=false;ghostM.renderOrder=2;ENV.ghost=ghostM;scene.add(ghostM)}
 selRing=new THREE.Mesh(new THREE.PlaneGeometry(3.3,2.3),new THREE.MeshBasicMaterial({side:THREE.DoubleSide,map:radTex('rgba(252,217,4,.0)','rgba(252,217,4,.55)'),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));selRing.rotation.x=-Math.PI/2;ENV.selRing=selRing;selRing.visible=false;scene.add(selRing);
 dropM=new THREE.Mesh(new THREE.PlaneGeometry(3.3,2.3),new THREE.MeshBasicMaterial({map:ringTex,transparent:true,depthWrite:false}));dropM.rotation.x=-Math.PI/2;dropM.renderOrder=2;dropM.visible=false;dropM.raycast=()=>{};scene.add(dropM);
 /* خلفية فضائية: سماء متدرجة، نجوم، مدارات (SPACE EYE)، وكوكب حلقي أصفر (شعار عصام) — تُوضَع نسبةً إلى زاوية العرض */
 const gc=document.createElement('canvas');gc.width=4;gc.height=256;const gx=gc.getContext('2d'),gg=gx.createLinearGradient(0,0,0,256);gg.addColorStop(0,'#04060d');gg.addColorStop(.46,'#0a1a3c');gg.addColorStop(.56,'#0b2350');gg.addColorStop(1,'#04060d');gx.fillStyle=gg;gx.fillRect(0,0,4,256);
 const gt=new THREE.CanvasTexture(gc);gt.encoding=THREE.sRGBEncoding;ENV.space.add(new THREE.Mesh(new THREE.SphereGeometry(150,32,24),new THREE.MeshBasicMaterial({map:gt,side:THREE.BackSide,depthWrite:false,fog:false})));
 for(const [n,sz,col,op] of[[1100,1.6,0xdfe8ff,.8],[160,2.6,0xfff1b0,.9],[90,2.4,0x9fefff,.85]]){const sp=new Float32Array(n*3);for(let i=0;i<n;i++){const u=Math.random()*2-1,a=Math.random()*6.283,q=Math.sqrt(1-u*u);sp[i*3]=130*q*Math.cos(a);sp[i*3+1]=130*u;sp[i*3+2]=130*q*Math.sin(a)}
  const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sp,3));ENV.space.add(new THREE.Points(sg,new THREE.PointsMaterial({color:C(col),size:sz,sizeAttenuation:false,transparent:true,opacity:op,depthWrite:false})))}
 orb=new THREE.Group();[[26,BR.cyan,.28,.5,.12],[34,BR.grey,.2,-.3,.34],[43,BR.cyan,.14,.18,-.26]].forEach(([r,c,o,rx,rz],i)=>{const t=new THREE.Mesh(new THREE.TorusGeometry(r,.06,6,200),new THREE.MeshBasicMaterial({color:C(c),transparent:true,opacity:o,depthWrite:false}));t.rotation.set(Math.PI/2+rx,0,rz);t.userData.sp=(i%2?-1:1)*.02/(i+1);orb.add(t);deco.push(t)});ENV.space.add(orb);
 planet=new THREE.Group();planet.add(new THREE.Mesh(new THREE.SphereGeometry(3,40,24),new THREE.MeshStandardMaterial({color:C(BR.yellow),emissive:C(BR.yellow),emissiveIntensity:.75,roughness:.6})));const rg=new THREE.Mesh(new THREE.TorusGeometry(5.2,.16,8,120),new THREE.MeshBasicMaterial({color:C(BR.yellow)}));rg.rotation.set(Math.PI/2-.5,.35,0);planet.add(rg);
 const hl=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.55}));hl.scale.setScalar(22);planet.add(hl);ENV.space.add(planet);
 new ResizeObserver(size).observe(wrap);size();{const dw=wrap.querySelector('.dockwrap');if(dw)new ResizeObserver(()=>wrap.style.setProperty('--dockh',dw.offsetHeight+'px')).observe(dw)} /* شبكة أدوات عرض الصف تقف فوق شريط القطع مهما كان ارتفاعه */
 cam.position.copy(camHome());if(!RM){cam.position.multiplyScalar(1.9);camGo=camHome()}
 el('b3pick').addEventListener('change',e=>load(MS.find(m=>m.id===e.target.value),false));
 el('b3tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setTab(b.dataset.tab)});
 el('b3tools').addEventListener('click',e=>{const b=e.target.closest('.tl');if(b)cmd(b.dataset.x)});
 el('b3ctx').addEventListener('click',e=>{const b=e.target.closest('.btn,.wc');if(b)cmd(b.dataset.x,b)});bindVars(el('b3ctx'));
 const ctlBox=el('b3t-ctl');bindVars(ctlBox);ctlBox.addEventListener('click',e=>{const b=e.target.closest('[data-sw]'),x=e.target.closest('[data-x]');if(b){const p=parts[+b.dataset.sw];tglSw(p);beN=4;flashN=null;panel();ctx();commit();notes3()}else if(x)cmd(x.dataset.x)});
 document.addEventListener('fullscreenchange',()=>{tools();size()});
 const ink=el('b3ink');let inkOn=null;const ip=e=>{const r=ink.getBoundingClientRect();return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]};
 ink.addEventListener('pointerdown',e=>{if(!pen||inkOn!==null)return;inkOn=e.pointerId;strokes.push({c:inkC,p:[inkPt(...ip(e))]});try{ink.setPointerCapture(e.pointerId)}catch(_){}inkDraw();e.preventDefault()});
 ink.addEventListener('pointermove',e=>{if(inkOn!==e.pointerId||!strokes.length)return;strokes[strokes.length-1].p.push(inkPt(...ip(e)));inkDraw()});
 const inkUp=e=>{if(inkOn===e.pointerId){inkOn=null;tools();inkBar()}};ink.addEventListener('pointerup',inkUp);ink.addEventListener('pointercancel',inkUp);ink.addEventListener('lostpointercapture',inkUp);
 const scrollers=b=>{let v=null,h=null;for(let q=b.parentElement;q&&q!==document.body;q=q.parentElement){const s=getComputedStyle(q);if(!v&&q.scrollHeight>q.clientHeight+2&&/auto|scroll/.test(s.overflowY))v=q;if(!h&&q.scrollWidth>q.clientWidth+2&&/auto|scroll/.test(s.overflowX))h=q}return [v,h]};const dock=el('b3dock');dock.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-t]');if(!b||e.button>0||spawn||act)return;spawn={id:e.pointerId,t:b.dataset.t,p:null,x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,sc:e.pointerType==='touch'?scrollers(b):null};e.preventDefault()});
 dock.addEventListener('click',e=>{const c=e.target.closest('[data-c]');if(c){libCat=+c.dataset.c;dockUI();return}const b=e.target.closest('[data-t]');if(b&&e.detail===0){const p=addU(b.dataset.t);if(p){setSel(p);commit();if(HK.part)HK.part(p)}notes3()}});
 window.addEventListener('pointermove',e=>{if(!spawn||(spawn.id!=null&&e.pointerId!==spawn.id))return;const r=cv.getBoundingClientRect();if(!spawn.p&&Math.hypot(e.clientX-spawn.x,e.clientY-spawn.y)<8)return;if(!spawn.p){spawn.far=1;if(spawn.sc){const [v,h]=spawn.sc;if(v)v.scrollTop-=e.clientY-spawn.ly;if(h)h.scrollLeft-=e.clientX-spawn.lx;spawn.lx=e.clientX;spawn.ly=e.clientY}}if(e.clientY>r.top&&e.clientY<r.bottom-64&&e.clientX>r.left&&e.clientX<r.right){setPtr(e);const g=ground();if(!g)return;if(!spawn.p){spawn.p=add(spawn.t,g.x,g.z);spawn.p.g.position.set(spawn.p.tx,.6,spawn.p.tz);setSel(spawn.p);act={k:'part',p:spawn.p,moved:true,ox:0,oz:0}}if(SPC)drag3();else place(spawn.p,g.x,g.z)}});
 const spawnEnd=e=>{const sp=spawn;if(!sp||(sp.id!=null&&e.pointerId!==sp.id))return;spawn=null;flashN=null;if(!sp.p){if(e.type==='pointercancel'||sp.far)return;/* إصبع مرّر القائمة: لا تُضاف قطعة */const p=addU(sp.t);if(p)setSel(p)}else{if(act&&act.k==='part'&&act.p===sp.p)act=null;if(!settle(sp.p)&&hits(sp.p,sp.p.tx,sp.p.tz)){delPart(sp.p);setSel(null);say3('warn',FULL)}}beN=4;panel();commit();ctx();const np=sp.p?(parts.includes(sp.p)?sp.p:null):(sel&&!sel.w?sel:null);if(np&&HK.part&&e.type!=='pointercancel')HK.part(np);notes3()};window.addEventListener('pointerup',spawnEnd);window.addEventListener('pointercancel',spawnEnd);
 el('b3acts').addEventListener('click',e=>{const b=e.target.closest('.btn');if(b)cmd(b.dataset.x)});
 window.addEventListener('keydown',e=>{if(!live||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;const k=e.key,mod=e.ctrlKey||e.metaKey;
  if(mod&&k.toLowerCase()==='z'){cmd(e.shiftKey?'redo':'undo');e.preventDefault()}else if(mod&&k.toLowerCase()==='y'){cmd('redo');e.preventDefault()}
  else if(k==='Escape'){arm=null;tgTo=null;if(spawn){if(spawn.p)delPart(spawn.p);spawn=null;act=null;ctl.enabled=true}drop();setSel(null);notes3()}
  else if(e.target.tagName==='BUTTON')return;
  else if(k==='Delete'||k==='Backspace')cmd('del');else if(k==='r'||k==='R')cmd('rot');else if(k==='f'||k==='F')cmd('flip');else if(k==='d'||k==='D')cmd('dup');
  else if(sel&&!sel.w&&k.startsWith('Arrow')){e.preventDefault();if(lock||SPC&&sel.pin)return;if(SPC){const o=[sel.tx,sel.ty,sel.tz],R=new V3(1,0,0).applyQuaternion(cam.quaternion),U=new V3(0,1,0).applyQuaternion(cam.quaternion),D=camDir(),v=k==='ArrowLeft'?R.negate():k==='ArrowRight'?R:e.shiftKey?(k==='ArrowUp'?D:D.negate()):k==='ArrowUp'?U:U.negate();place3(sel,o[0]+v.x*.25,o[1]+v.y*.25,o[2]+v.z*.25);if(hits(sel,sel.tx,sel.tz))place3(sel,...o);else commit();return}const d={ArrowLeft:[-.25,0],ArrowRight:[.25,0],ArrowUp:[0,-.25],ArrowDown:[0,.25]}[k],ox=sel.tx,oz=sel.tz;place(sel,ox+d[0],oz+d[1]);if(hits(sel,sel.tx,sel.tz)){sel.tx=ox;sel.tz=oz}else commit()}});
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{paintBench();reprint();thumbsAll();parts.forEach(p=>label(p,1))});
 if(!RM){el('b3').classList.add('boot');setTimeout(()=>el('b3').classList.remove('boot'),1500)}
 let ok=false;try{const o=JSON.parse(localStorage.getItem((window.LABNS||'b3')+':last')||'null');if(o&&MS.some(m=>m.id===o.m)&&o.p&&o.p.length){ms=MS.find(m=>m.id===o.m);restore(o);hist=[JSON.stringify(snap())];ui3();ok=true}}catch(_){}
 if(!ok)load(MS[0],true);thumbsAll();requestAnimationFrame(loop)}
function placeDeco(){const h=camHome(),c=new THREE.PerspectiveCamera(cam.fov,cam.aspect,.1,300);c.position.copy(h);c.lookAt(TG);c.updateMatrixWorld();lens(c,inset(),insetB());
 const at=(x,y,d)=>new V3(x,y,.5).unproject(c).sub(h).normalize().multiplyScalar(d).add(h);planet.position.copy(at(.76,.66,104));orb.position.copy(at(0,.1,64));orb.position.y-=6}
function size(){const w=wrap.clientWidth,h=wrap.clientHeight;if(!w||!h)return;ren.setSize(w,h,false);cam.aspect=w/h;INS=NaN;cam.updateProjectionMatrix();const ink=el('b3ink');ink.width=w;ink.height=h;inkDraw();LS=MU.clamp(880/h,1,w<520?1.85:1.5);parts.forEach(p=>p.sp&&p.sp.scale.set(.09*LS*SK.tagK,.0326*LS*SK.tagK,1));if(scene){if(SPC)view();else if(ownV)lens(cam,inset(),insetB());else camGo=camHome();placeDeco();/* تغيير القياس يمسح اللوحة: نرسم فوراً فلا تسودّ الشاشة لحظة */if(cam.position.lengthSq()>1)ren.render(scene,cam)}}
const hlV=new THREE.Vector3();
const magY=m=>{const base=act&&act.k==='part'&&act.p===m&&act.moved?.42:0;for(const c of parts){if(c.t!=='ind')continue;const dx=m.tx-c.tx,dz=m.tz-(c.tz-.16*Math.cos(c.rot)),cs=Math.cos(c.rot),sn=Math.sin(c.rot),ax=Math.abs(dx*cs-dz*sn),of=Math.abs(dx*sn+dz*cs);if(ax<2.1&&of<1.1)return .42}return base};
function loop(t){requestAnimationFrame(loop);if(!live){last=0;return}const dt=last?Math.min((t-last)/1000,.05):.016;last=t;quality(dt*1e3);const k=1-Math.exp(-dt*15);
 for(const p of parts){const g=p.g,ty=!SPC&&p.t==='mag'?magY(p)+SK.hover:SPC?p.ty+(p.pin||RM||p.t==='jn'||act&&act.p===p||wires.some(w=>w.a.p===p||w.b2.p===p)?0:.05*Math.sin(t/620+p.uid)):(act&&act.k==='part'&&act.p===p&&act.moved?.5:0)+SK.hover,dt2=(p.tilt||0)-g.rotation.x,dx=p.tx-g.position.x,dz=p.tz-g.position.z,dy=ty-g.position.y,dr=p.rot-g.rotation.y;
  p.mv=Math.abs(dx)+Math.abs(dz)+Math.abs(dy)+Math.abs(dr)+Math.abs(dt2)>1e-3;if(p.mv){g.position.x+=dx*k;g.position.z+=dz*k;g.position.y+=dy*(1-Math.exp(-dt*11));g.rotation.y+=dr*k;g.rotation.x+=dt2*k;tagZ(p);g.updateMatrixWorld(true)}if(p.t==='mag'&&p.sp)p.sp.visible=p.B!==1||p===sel}
 induce(dt);if(!paused)simulate(dt*speed);inkSync();declutter(t);if(HK.frame)HK.frame(dt);if(HK.loop)HK.loop(t,dt);if(hintT>0)hintT-=dt;
 const pu=1+.14*Math.sin(t/140),wiring=act&&act.k==='wire';
 const anyMag=parts.some(q=>q.t==='mag'),anyCore=parts.some(q=>q.t==='core');
 for(const p of parts){if(p.ch&&p.ch.visible!==(anyMag&&!anyCore)){p.ch.visible=anyMag&&!anyCore;p.cs.visible=!p.ch.visible}if(p.lev)p.lev.rotation.z+=((p.closed?-.085:.55)-p.lev.rotation.z)*k;
  if(p.face1){const f=p.face1[p.S<5?1:0];if(p.face.geometry!==f)p.face.geometry=f}if(p.nd){const v=p.bad||guess?0:p.t==='gal'?p.avg:p.show,tg=p.t==='gal'?-MU.clamp(v*1e3/p.S,-1.08,1.08)*.95:-MU.clamp(v/(p.t==='am'?5:30),-.12,1.05)*1.9+.95;p.nd.rotation.z+=(tg-p.nd.rotation.z)*Math.min(1,dt*10)}
  if(p.t==='lamp'){if(p.bulb&&p.soot!==!!p.bad){p.soot=!!p.bad;p.bulb.material=p.bad?BUILD.soot():BUILD.glass();p.fil.scale.x=p.bad?.36:1}const b=p.bad?0:Math.min(1.6,Math.pow(p.th,1.5));p.fil.material.emissive.copy(C(0xda692d)).lerp(C(0xfff1c0),Math.min(1,b*.85));p.fil.material.emissiveIntensity=b*3;p.pl.intensity=b*2.2;p.glow.material.opacity=Math.min(1,b*1.2);p.glow.scale.setScalar(1.2+b*1.6)}
  if(p.t==='led'){const b=p.bad?0:Math.min(1.2,p.lum||0),lc=ledC(p)[0];if(p.lcol!==lc){p.lcol=lc;p.fil.material.emissive.copy(C(lc));p.fil.material.color.copy(C(lc)).lerp(C(0xffffff),.45);if(p.glow)p.glow.material.color.copy(C(lc))}p.fil.material.emissiveIntensity=b*4;if(p.glow){p.glow.material.opacity=Math.min(1,b);p.glow.scale.setScalar(.5+b*.8)}}
  if(p.sld)p.sld.position.x+=(MU.clamp(p.R/50,0,1)-.5-p.sld.position.x)*k;if(p.fw)p.fw.visible=!p.bad;
  if(p.spin){p.sa=(p.sa||0)+MU.clamp(p.t==='gen'?2*Math.PI*p.f:p.om||0,-14,14)*(paused?0:dt*speed);p.spin.rotation.x=p.sa}
  if(p.plate&&p.gapX){p.gapX(p,k)}
  if(p.ndl)needle(p,dt);
  if(p.nfil){p.nfil.material.emissiveIntensity=p.ng*4;p.glow.material.opacity=Math.min(1,p.ng);p.glow.scale.setScalar(.8+p.ng*2)}
  if(p.csh)p.csh.visible=!SPC&&SK.hover<.05&&!p.symOn&&g0y(p)<.12;p.fr.visible=!!p.flag;if(p.flag){p.fr.material.color.copy(C(p.flag==='err'?BR.red:0xffb020));p.fr.material.opacity=.72+.28*Math.sin(t/170);p.fr.scale.setScalar(1+.03*Math.sin(t/170))}
  for(const tm of p.term){const tt=tm.userData.term,hl=tm.userData.halo,isArm=arm&&same(arm,tt),isHint=hintT>0&&hintTerms.some(q=>same(q,tt)),isTo=wiring&&act.to&&same(act.to,tt),isEnd=!act&&sel&&sel.w&&!sel.w.sy&&(same(sel.w.a,tt)||same(sel.w.b2,tt));
   hl.visible=!!(isArm||isHint||isEnd||(wiring&&!same(act.from,tt))||(!act&&hover&&same(hover,tt)));if(hl.visible){/* الهالة بلون صريح (أغمق على المظاهر الفاتحة)، وقطرها على الشاشة لا يتجاوز حداً مهما قرّبت الكاميرا */
    const lt=document.documentElement.dataset.light==='1',mk=isArm||isHint||isEnd;hl.material.color.copy(C(mk?lt?0xd98a00:BR.yellow:isTo?lt?0x0a9a55:BR.green:lt?0x0a86c2:BR.cyan));
    const px=wrap.clientHeight/(2*Math.tan(cam.fov*Math.PI/360)*Math.max(.5,cam.position.distanceTo(tm.getWorldPosition(hlV))));hl.scale.setScalar(Math.min(isTo?2:mk?1.6:.95,(isTo?118:mk?100:74)/px)*pu)}}}
 tipUpd();
 const fsg=(paused?0:speed)*(flowE?-1:1);
 if(SPC){lanes3();spFrame(t)}else lanes();for(const w of wires){if(w.dirty||w.a.p.mv||w.b2.p.mv)wireGeo(w);if(w.grow<1){w.grow=Math.min(1,w.grow+dt*4.5);w.m.geometry.setDrawRange(0,Math.floor(w.n*w.grow/3)*3)}else if(w.m.geometry.drawRange.count!==Infinity&&w.m.geometry.drawRange.count<w.n)w.m.geometry.setDrawRange(0,Infinity);
  const on=Math.abs(w.i)>2e-4&&w.grow>=1&&w.m.visible&&!flowOff,L=w.len||3,nb=MU.clamp(Math.round(L/.85),3,w.b.length);w.ph=(w.ph+fsg*dt*Math.sign(w.i)*5.5*Math.pow(Math.abs(w.i)/(Math.abs(w.i)+.35),.6)/L+1)%1;
  w.b.forEach((b,j)=>{const v=on&&j<nb;b.visible=v;if(v){const u=(w.ph+j/nb)%1;b.position.copy(w.c.lay?w.c.getPointAt(u):w.c.getPoint(u));b.position.y+=.02}})}
 ghostM.visible=!!ghost;if(ghost){ghostM.position.set(ghost.x,.016,ghost.z);ghostM.rotation.z=-(ghost.rot||0);ghostM.material.opacity=.62+.33*Math.sin(t/170)}
 {const dp=!SPC&&act&&act.k==='part'&&act.moved&&!TY[act.p.t].noterm?act.p:null;if(dp){const hit=hits(dp,dp.tx,dp.tz),f=hit?freeSpot(dp):[dp.tx,dp.tz];dropM.visible=!!f;if(f){dropM.position.set(f[0],.022+SK.hover,f[1]);dropM.rotation.z=-dp.rot;dropM.material.color.copy(C(hit?0xffb020:BR.green));dropM.material.opacity=.9}}else if(dropM.visible)dropM.visible=false}
 for(let i=fades.length-1;i>=0;i--){const f=fades[i];f.t-=dt;f.m.material.opacity=Math.max(0,Math.min(1,f.t/.5))*(.55+.45*Math.sin(t/60));if(f.t<=0){scene.remove(f.m);f.m.geometry.dispose();f.m.material.dispose();fades.splice(i,1)}}
 if(sel&&!sel.w){const dg=act&&act.k==='part'&&act.moved&&act.p===sel,bad=dg&&hits(sel,sel.tx,sel.tz);selRing.visible=true;selRing.position.set(dg?sel.tx:sel.g.position.x,.012,dg?sel.tz:sel.g.position.z);selRing.rotation.z=-sel.g.rotation.y;selRing.material.color.copy(C(bad?BR.red:BR.yellow));selRing.material.opacity=dg?1:.75+.2*Math.sin(t/260)}else selRing.visible=false;if(SPC&&sel&&!sel.w){const g=sel.g;selRing.position.set(0,-.05,0).applyQuaternion(g.quaternion).add(g.position);selRing.quaternion.copy(g.quaternion).multiply(QT.setFromEuler(EU.set(-Math.PI/2,0,0)))}else selRing.rotation.set(-Math.PI/2,0,selRing.rotation.z);pinTick();if(SPC)spCam(dt);
 if(!RM&&!paused&&!pen){for(const d of deco)d.rotation.z+=d.userData.sp*dt;planet.rotation.y+=dt*.05}
 if(camGo){const q=1-Math.exp(-dt*3.2);cam.position.lerp(camGo,q);if(tgGo)ctl.target.lerp(TG,q);else if(tgTo)ctl.target.lerp(tgTo,q);if(cam.position.distanceTo(camGo)<.03){camGo=null;tgTo=null;if(tgGo){ctl.target.copy(TG);tgGo=false}}}
 if(fc%2===0&&sel&&!sel.w&&(sel.t==='am'||sel.t==='vm'||sel.t==='gal'))dialDraw(sel);
 if(++fc%8===0){parts.forEach(p=>label(p));board();scopeDraw();liveUpd()}if(fc%20===0){notes3();if(sel&&sel.w){const o=el('b3ctx').querySelector('.num'),d=el('b3ctx').querySelector('.wd');if(o)o.textContent=guess?'؟':fmt(Math.abs(sel.w.i),'A');if(d&&!guess)d.textContent=wireTxt(sel.w)}}
 ctl.update();ren.render(scene,cam)}
return {init,run,dbg:{sim:f=>simulate(f),ind:f=>induce(f),get view(){const o=cam.position.clone().sub(ctl.target);return {d:+o.length().toFixed(2),pol:+Math.acos(o.y/o.length()).toFixed(3),az:+Math.atan2(o.x,o.z).toFixed(3),tg:ctl.target.toArray().map(v=>+v.toFixed(2))}},get info(){return {calls:ren.info.render.calls,tris:ren.info.render.triangles,geo:ren.info.memory.geometries,tex:ren.info.memory.textures}},get sel(){return sel?(sel.w?'wire':parts.indexOf(sel)):null},pickAt(x,y){setPtr({clientX:x,clientY:y});const h=pick(),all=ray.intersectObjects(parts.map(p=>p.g),true).slice(0,4).map(o=>(o.object.type||'')+(o.object.userData.part?'*':'')+':'+o.distance.toFixed(1));return (h.term?'term':h.part?'part':h.wire?'wire':'none')+' | '+all.join(' ')},home(){camTop=false;camGo=null;cam.position.copy(camHome());ctl.target.copy(TG);ctl.update()},get still(){return parts.every(p=>Math.abs(p.g.position.y)<.02&&!p.mv)},proj(k,v){const q=new V3(v[0],v[1],v[2]);parts[k].g.localToWorld(q);q.project(cam);const r=cv.getBoundingClientRect();return [r.left+(q.x+1)/2*r.width,r.top+(1-q.y)/2*r.height]},thumb,val:p=>TY[p.t].val(p),get simT(){return simT},cpl:()=>CPL.map(c=>[parts.indexOf(c.a),parts.indexOf(c.b),c.k]),set ideal(v){ideal=v;beN=4},reset(){simT=0;accT=0;beN=4},kick(){beN=4},get act(){return act&&act.k+(act.moved?':moved':'')},get cam(){return cam.position.toArray()},get hist(){return hist.length},get arm(){return arm},get beads(){return wires.map(w=>w.i)}},scr(k,i){const v=(i==null?parts[k].g.position.clone().setY(.3):tpos({p:parts[k],i})).project(cam),r=cv.getBoundingClientRect();return [r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]},show(v){live=v;if(v&&ren)size()},parts,wires,MS,load,teach,add,addWire,cmd,setTab,get ms(){return ms},api:{get guess(){return guess},TY,ICON,HK,snap,restore,ghostWire,insWire,ENV,SK,BR,build,paintBench,thumbsAll,relabel(){parts.forEach(p=>label(p,1))},resize(){size()},spawnStart(t,e){spawn={id:e.pointerId,t,p:null,x:e.clientX,y:e.clientY}},get scene(){return scene},get cam(){return cam},get ctl(){return ctl},get ren(){return ren},get ray(){return ray},get TG(){return TG},get arm(){return arm},get act(){return act},get wires(){return wires},rewire(){lanes(1);wires.forEach(w=>wireGeo(w))},recolor,lanes,lay,camHome,setTop(v){camTop=!!v;camGo=camHome();tgTo=null;tgGo=true;tools()},get camTop(){return camTop},addU,tapWire,dropJn,same,tname,cmd,reprint,get parts(){return parts},get space(){return SPC},setSpace,view,hit3,place3,box3,get ownV(){return ownV},goHome(soft){if(SPC)return soft?0:view();if(soft&&ownV){lens(cam,inset(),insetB());return}ownV=false;camGo=camHome();tgTo=null;tgGo=true},DN,LIB,one,all,ser,nth,fmt,nets,turns,say3:(a,b)=>say3(a,b),notes3,delWire,delPart,clear,commit,place,settle,hits,setSel,panel,ui3,tools,board,capC,acInfo,lampR,capF,isSrc,tpos,bindVars,vrow,setVar,hint(q,t){hintTerms=q||[];hintT=t||0},set ghost(v){ghost=v},get ghost(){return ghost},get ideal(){return ideal},set ideal(v){ideal=v;beN=4;panel()},get simT(){return simT},get paused(){return paused},set paused(v){paused=v;tools()},get lock(){return lock},set lock(v){lock=v;tools()},kick(){beN=4},get sel(){return sel},get CPL(){return CPL},get hist(){return hist}}};
})();
