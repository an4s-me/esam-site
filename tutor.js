/* المعلّم: يعلّم تركيب أي تجربة على أربع مراحل
   1 شاهد (يركّبها أمامك ويشرح السبب) ← 2 ركّب معي (إرشاد عند كل قطعة وسلك) ← 3 ركّب وحدك (من المخطط فقط)
   ← 4 قِس واستنتج (جدول قراءات، خط ملاءمة، مقارنة بالنظري، سؤال).
   الخطوات والمخطط والفحص البنيوي كلها تُولَّد من kit و sol لكل تجربة، فتعمل مع أي تجربة تُضاف. */
const TU=(()=>{
if(typeof B3==='undefined'||!B3.api)return null;
const A=B3.api,{TY,ICON,HK}=A,P=B3.parts,W=B3.wires,$=i=>document.getElementById(i),PI=Math.PI,ab=Math.abs;
let PR={};try{PR=JSON.parse(localStorage.getItem((window.LABNS||'b3')+':prog')||'{}')||{}}catch(_){}
const store=()=>{try{localStorage.setItem((window.LABNS||'b3')+':prog',JSON.stringify(PR))}catch(_){}},pr=id=>PR[id]||(PR[id]={});
const FIRST=!PR._s;
/* ما يُطلب من الطالب قبل أن تتحقق المشاهدة: فعل يقوم به وسؤال يفكر فيه، لا نتيجة تحرق الجواب */
const DO={fuse:['ابدأ بتيار أقل من تيار الفيوز، وراقب الأميتر والفيوز.','قلّل المقاومة حتى يتجاوز التيار حدّ الفيوز. ماذا يحدث له؟','راقب الأميتر بعد ذلك: هل تضرّر؟'],
 capser:['اجمع قراءتي الفولطميترين، وقارن المجموع بفولطية البطارية.','أي المتسعتين عليها فرق جهد أكبر: الأكبر سعةً أم الأصغر؟','انقر إحدى المتسعتين وغيّر سعتها. كيف يتوزع فرق الجهد الآن؟'],
 cappar:['قارن قراءتي الفولطميترين بفولطية البطارية.','أي المتسعتين خزنت شحنة أكبر؟ احسبها من Q = C V.'],
 mutual:['أغلق المفتاح، وراقب مؤشر الكلفانوميتر لحظة الغلق.','اترك المفتاح مغلقاً. أين يقف المؤشر؟','افتح المفتاح، وقارن اتجاه الانحراف بما رأيته عند الغلق.'],
 emag:['مرّر التيار في الملف، وراقب إبرة البوصلة.','غيّر مقدار التيار، وراقب مقدار الانحراف.','اعكس اتجاه التيار: انقر البطارية ثم «اقلب القطبية».'],
 motor:['راقب تيار المحرك لحظة البدء وهو ساكن.','انتظر حتى تستقر سرعته، وقارن التيار بتيار البدء.'],
 rac:['افتح «الراسم»: هل يبلغ فرق الجهد والتيار القيمة العظمى في اللحظة نفسها؟','غيّر تردد المصدر. هل تغيّرت قراءة الأميتر؟','احسب V × I، ثم احسب I² × R، وقارن الناتجين.'],
 rlcs:['اجمع قراءات V_R و V_L و V_C جمعاً عادياً، وقارنها بفولطميتر المصدر.','احسب √(V_R² + (V_L − V_C)²)، وقارنه بفولطميتر المصدر.','زد التردد حتى تصير V_L أكبر من V_C. ماذا صارت خواص الدائرة؟','اضبط التردد حتى تتساوى V_L و V_C. كم زاوية فرق الطور الآن؟'],
 rlcp:['اجمع قراءات أميترات الفروع الثلاثة جمعاً عادياً، وقارنها بالأميتر الرئيس.','احسب √(I_R² + (I_C − I_L)²)، وقارنه بالأميتر الرئيس.','زد التردد، وراقب تيار كل فرع. أيها قلّ وأيها زاد؟'],
 rlz:['اجمع قراءتي الفولطميترين جمعاً عادياً، وقارنها بقراءة فولطميتر المصدر.','احسب √(V_R² + V_L²)، وقارنه بقراءة فولطميتر المصدر.','زد تردد المصدر، وراقب V_R و V_L.'],
 led:['أغلق الدائرة، وراقب الثنائي والتيار.','انقر الثنائي واقلب قطبيته. ماذا يحدث؟'],
 bridge:['افتح «الراسم»: هل يغيّر تيار الحِمل اتجاهه؟','هل ضاع نصف الدورة السالب أم مرّ أيضاً؟'],
 filter:['افتح «الراسم» وراقب فولطية الحِمل بلا متسعة.','أدخل المتسعة بغلق مفتاحها، وراقب التموّج.','زد السعة، وقارن التموّج.'],
 rc:['راقب الأميتر من لحظة غلق مفتاح الشحن.','انتظر، وراقب الفولطميتر. عند أي قيمة يقف؟','افتح مفتاح الشحن، ثم أغلق مفتاح التفريغ، وراقب المصباح.'],
 pcap:['والمفتاح مغلق: راقب الفولطميتر.','افتح المفتاح، ثم أدخل العازل. ماذا يحدث لفرق الجهد؟','والمفتاح مفتوح: أبعد الصفيحتين، وراقب الفولطميتر.'],
 faraday:['قرّب المغناطيس من الملف وأدخله فيه، وراقب المؤشر.','أبعد المغناطيس، وقارن اتجاه الانحراف.','أوقف المغناطيس قرب الملف. أين يقف المؤشر؟'],
 gen:['أدر المولّد، وراقب المصباح.','زد سرعة الدوران، وراقب التيار.'],
 neon:['والمفتاح مغلق: هل أضاء النيون؟ ولماذا؟','افتح المفتاح، وراقب النيون في تلك اللحظة.'],
 rect:['افتح «الراسم» وراقب شكل تيار الحِمل.','قارن نصفي الدورة: أيهما يمر؟'],
 movecoil:['تيار ثابت وملفان ساكنان: أين المؤشر؟','قرّب الملف الابتدائي من الثانوي، وراقب المؤشر.','أبعده، وقارن اتجاه الانحراف.']};
const task=(m,i)=>(DO[m.id]||[])[i]||m.obs[i].t;
let SLOW=0;try{SLOW=+localStorage.getItem('lab:slow')||0}catch(_){}
/* مدة الخطوة على قدر ما فيها من كلام، حتى يُقرأ ويُشرح */
const pace=()=>{const si=T.k?stepInfo(B3.ms,T.k-1):null,n=si?(si.title+si.why).length:0;return Math.min(6200,Math.max(2300,1300+26*n))*(SLOW?1.9:1)};
const watch=t=>t.replace(/^ضع /,'نضع ').replace(/^صِل /,'نصل ');
const T={id:null,st:0,k:0,play:0,nt:0,err:0,hint:0,asst:0,rows:[],ob:[],os:{},qz:{},fb:null,busy:0,sch:true,done:0,fin:0,mt:null,dirty:0,gt:0,gal:false};
const STG=[null,['شاهد','الأستاذ يركّبها أمامك'],['ركّب معي','إرشاد عند كل خطوة'],['ركّب وحدك','من المخطط فقط'],['قِس واستنتج','القراءات والقانون']],ar=n=>String(n);
const ROLE={bat:'مصدر القوة الدافعة: يعطي الشحنات طاقتها. خارج البطارية يسري التيار الاصطلاحي من قطبها الموجب (الأحمر) إلى السالب، والإلكترونات بالاتجاه المعاكس.',psu:'مجهّز قدرة مستمر: يعمل كالبطارية لكن نغيّر فولطيته بخطوات صغيرة.',ac:'مصدر متناوب: فولطيته تنعكس دورياً بالتردد الذي نختاره.',gen:'المولّد: يحوّل الدوران إلى قوة دافعة متناوبة.',
 sw:'المفتاح: يفتح المسار ويغلقه، فنتحكم بلحظة مرور التيار.',am:'الأميتر يقيس التيار، لذلك مكانه في مسار التيار نفسه (على التوالي).',vm:'الفولطميتر يقيس فرق الجهد بين نقطتين، لذلك يُربط على طرفي العنصر (على التوازي).',gal:'الكلفانوميتر يكشف التيارات الصغيرة جداً واتجاهها.',
 res:'المقاومة: الحِمل الذي نقيس عليه. تيارها يتبع فرق الجهد بين طرفيها ومقدارها.',rheo:'الريوستات: مقاومة متغيرة نتحكم بها بمقدار التيار.',cap:'المتسعة: تتجمع على صفيحتيها شحنتان متساويتان مقداراً ومتعاكستان إشارةً، وتُختزن الطاقة في المجال الكهربائي بينهما.',pcap:'متسعة ذات صفيحتين: نغيّر البعد بين صفيحتيها ونوع العازل.',
 ind:'الملف: يولّد مجالاً مغناطيسياً عند مرور التيار ويعاكس تغيّره.',lamp:'المصباح: حِمل يتبع توهّجه القدرة المتبددة فيه ودرجة حرارة فتيله.',led:'الثنائي الباعث للضوء: يضيء عند مرور تيار أمامي صغير.',neon:'مصباح النيون: لا يتوهج إلا إذا تجاوزت الفولطية عليه نحو 80 V.',
 dio:'الثنائي البلوري: يمرّر التيار باتجاه واحد، من طرفه الأحمر (الأنود) إلى الأسود (الكاثود).',fuse:'الفيوز: سلك رفيع ينصهر ويقطع الدائرة إذا تجاوز التيار حدّه.',motor:'المحرك: يحوّل الطاقة الكهربائية إلى دوران.',
 mag:'الساق المغناطيسية: مصدر الفيض الذي نغيّره بتحريكها.',compass:'البوصلة: إبرتها تكشف اتجاه المجال المغناطيسي.',core:'القلب الحديدي المغلق: يجمع الفيض ويمرّره كله تقريباً خلال الملفين.'};

/* ───── خطوات التركيب ───── */
const NS=m=>m.kit.length+m.sol.length;
const DEF={bat:['البطارية',1],psu:['مجهّز القدرة',0],ac:['المصدر المتناوب',0],gen:['المولّد',0],res:['المقاومة',1],rheo:['الريوستات',0],cap:['المتسعة',1],pcap:['المتسعة اللوحية',1],ind:['الملف',0],lamp:['المصباح',0],led:['الثنائي الباعث للضوء',0],neon:['مصباح النيون',0],sw:['المفتاح',0],dio:['الثنائي',0],fuse:['الفيوز',0],am:['الأميتر',0],vm:['الفولطميتر',0],gal:['الكلفانوميتر',0],mag:['الساق المغناطيسية',1],compass:['البوصلة',1],motor:['المحرك',0],core:['القلب الحديدي',0]},
 ORD=[['الأول','الثاني','الثالث','الرابع','الخامس','السادس'],['الأولى','الثانية','الثالثة','الرابعة','الخامسة','السادسة']],dn=t=>(DEF[t]||[TY[t].n])[0];
const kn=(m,i)=>{const t=m.kit[i][0],d=DEF[t]||[TY[t].n,0];return m.kit.filter(k=>k[0]===t).length<2?d[0]:d[0]+' '+ORD[d[1]][m.kit.slice(0,i+1).filter(k=>k[0]===t).length-1]};
const tnm=(m,i,j)=>{const t=m.kit[i][0];return (TY[t].pol?(j?'الطرف الأسود (−) من ':'الطرف الأحمر (+) من '):'طرف ')+kn(m,i)};
function wwhy(m,j){if(m.wy&&m.wy[j])return m.wy[j];const [a,,b]=m.sol[j],ta=m.kit[a][0],tb=m.kit[b][0];
 if(ta==='vm'||tb==='vm'){const v=ta==='vm'?a:b,o=ta==='vm'?b:a,second=m.sol.slice(0,j).some(s=>s[0]===v||s[2]===v);return second?'الطرف الثاني للفولطميتر: صار على التوازي، ويقيس فرق الجهد بين نقطتَي ربطه.':`الفولطميتر على التوازي: طرفه الأول على أحد طرفي ${kn(m,o)}.`}
 const n=m.kit.length,uf=[...Array(n*2).keys()],f=x=>{while(uf[x]!==x)x=uf[x]=uf[uf[x]];return x},un=(x,y)=>{uf[f(x)]=f(y)};
 m.kit.forEach((k,i)=>{if(!TY[k[0]].noterm&&k[0]!=='vm')un(i*2,i*2+1)});let loops=0,cl=false;
 m.sol.slice(0,j+1).forEach((s,q)=>{if(m.kit[s[0]][0]==='vm'||m.kit[s[2]][0]==='vm')return;const x=s[0]*2+s[1],y=s[2]*2+s[3];if(f(x)===f(y)){loops++;if(q===j)cl=true}else un(x,y)});
 if(cl)return loops===1?'بهذا السلك يكتمل المسار المغلق: صار للتيار طريق من قطب المصدر إلى قطبه الآخر.':'اكتمل فرع آخر على التوازي: التيار يتوزع الآن بين الفرعين.';
 if(ta==='am'||tb==='am')return 'الأميتر على التوالي: التيار كله يمر خلاله فيقيسه.';
 if(ta==='gal'||tb==='gal')return 'الكلفانوميتر في حلقة واحدة مع الملف: أي تيار محتث يمر فيه.';
 return `على التوالي: التيار الخارج من ${kn(m,a)} يدخل ${kn(m,b)}.`}
function stepInfo(m,k){const K=m.kit.length;if(k<K){const t=m.kit[k][0];return {p:k,title:`ضع ${kn(m,k)} على المنضدة`,why:(m.why&&m.why[k])||ROLE[t]||''}}
 const j=k-K,s=m.sol[j];if(!s)return {title:'اكتمل التركيب',why:''};return {w:j,title:`صِل ${tnm(m,s[0],s[1])} إلى ${tnm(m,s[2],s[3])}`,why:wwhy(m,j)}}

/* ───── مخطط الدائرة (يُرسم من مواضع القطع والتوصيل النموذجي) ───── */
/* موجّه أسلاك المخطط الصغير: مسارات قائمة لا تمر من رمز، ولا يركب سلك على سلك عقدة أخرى، والتقاطع العمودي وحده مسموح ويُرسم بفراغ */
const RTC={};
function route(m){return RTC[m.id]||(RTC[m.id]=rout(m.kit.map(k=>({x:k[1],z:k[2],r:(k[3]&&k[3].rot)||0,t:k[0]})),m.sol))}
/* pos: القطع {x,z,r,t}، sol: الأسلاك [قطعة، طرف، قطعة، طرف]، lab: مكان الكتابة تحت الرمز فيُتجنّب */
function rout(K,sol,lab){const Q=.25,rd=v=>Math.round(v/Q),pos=K.map(k=>({x:rd(k.x)*Q,z:rd(k.z)*Q,r:k.r,t:k.t})),xs=pos.map(p=>p.x),zs=pos.map(p=>p.z);if(!pos.length)return [];
 const B=[rd(Math.min(...xs)-1.7),rd(Math.min(...zs)-1.5),rd(Math.max(...xs)+1.7),rd(Math.max(...zs)+1.5)],tp=(i,t)=>{const p=pos[i],q=p.t==='jn'?0:t?.75:-.75;return [rd(p.x+q*Math.cos(p.r)),rd(p.z-q*Math.sin(p.r))]};
 const N=[...Array(K.length*2).keys()],f=x=>{while(N[x]!==x)x=N[x]=N[N[x]];return x};pos.forEach((p,i)=>{if(p.t==='jn')N[f(i*2)]=f(i*2+1)});sol.forEach(w=>{N[f(w[0]*2+w[1])]=f(w[2]*2+w[3])});
 const own=new Map(),soft=new Map(),k2=(a,b)=>a+','+b;pos.forEach((p,i)=>{if(TY[p.t].noterm){for(let a=rd(p.x-.25);a<=rd(p.x+.25);a++)for(let b=rd(p.z-.25);b<=rd(p.z+.25);b++)own.set(k2(a,b),-1);return}
  if(p.t!=='jn')for(let a=rd(p.x-.5);a<=rd(p.x+.5);a++)for(let b=rd(p.z-.5);b<=rd(p.z+.5);b++)own.set(k2(a,b),-1);
  if(lab&&p.t!=='jn')for(let a=rd(p.x-1);a<=rd(p.x+1);a++)for(let b=rd(p.z+.5);b<=rd(p.z+.75);b++)soft.set(k2(a,b),6);
  for(const t of[0,1]){const e=tp(i,t);own.set(k2(...e),f(i*2+t))}});
 const eg=new Map(),nd=new Map(),D=[[1,0],[0,1],[-1,0],[0,-1]],out=[];
 for(const w of sol){const A=tp(w[0],w[1]),Z=tp(w[2],w[3]),n=f(w[0]*2+w[1]),best=new Map(),q=[[0,A[0],A[1],-1,null]];let end=null,gd=0;
  while(q.length&&gd++<60000){let mi=0;for(let u=1;u<q.length;u++)if(q[u][0]<q[mi][0])mi=u;const c=q.splice(mi,1)[0],[co,x,z,d]=c,ky=x+','+z+','+d;if(best.has(ky))continue;best.set(ky,1);if(x===Z[0]&&z===Z[1]){end=c;break}
   for(let e=0;e<4;e++){if(d>=0&&(e+2)%4===d)continue;const X=x+D[e][0],Y=z+D[e][1];if(X<B[0]||X>B[2]||Y<B[1]||Y>B[3])continue;const h=own.get(k2(X,Y));if(h!==undefined&&h!==n)continue;
    const key=e%2?k2(x,Math.min(z,Y))+'v':k2(Math.min(x,X),z)+'h',o=eg.get(key);if(o!==undefined&&o!==n)continue;const here=nd.get(k2(x,z)),alien=here&&here.n!==n;if(alien&&(d<0||e!==d))continue;const th=nd.get(k2(X,Y));if(th&&th.n!==n&&(th.turn||th.ax===e%2))continue;
    q.push([co+(o===n?.35:1)+(soft.get(k2(X,Y))||0)+(d>=0&&e!==d?3:0)+(th&&th.n!==n?9:0),X,Y,e,c])}}
  if(!end){out.push(null);continue}const P=[];for(let c=end;c;c=c[4])P.push([c[1],c[2],c[3]]);P.reverse();const X=[];
  for(let u=1;u<P.length;u++){const a=P[u-1],b=P[u],e=b[2];eg.set(e%2?k2(a[0],Math.min(a[1],b[1]))+'v':k2(Math.min(a[0],b[0]),a[1])+'h',n)}
  P.forEach((a,u)=>{const ky=k2(a[0],a[1]),was=nd.get(ky),tr=u>0&&u<P.length-1?P[u+1][2]!==a[2]:true;if(was&&was.n!==n)X.push([a[0]*Q,a[1]*Q,a[2]%2]);else nd.set(ky,{n,ax:(u?a[2]:P[1]?P[1][2]:0)%2,turn:tr||(was&&(was.turn||was.ax!==a[2]%2))})});
  out.push({p:P.filter((a,u)=>!u||u===P.length-1||P[u+1][2]!==a[2]).map(a=>[a[0]*Q,a[1]*Q]),x:X})}
 /* نقطة التفرّع: ثلاثة أسلاك فأكثر من العقدة نفسها */const dg=new Map();for(const [k,n] of eg){const h=k.endsWith('h'),[a,b]=k.slice(0,-1).split(',').map(Number);for(const c of[[a,b],h?[a+1,b]:[a,b+1]]){const q=k2(...c)+'|'+n;dg.set(q,(dg.get(q)||0)+1)}}
 pos.forEach((p,i)=>{if(TY[p.t].noterm||p.t==='jn')return;for(const t of[0,1]){const q=k2(...tp(i,t))+'|'+f(i*2+t);if(dg.has(q))dg.set(q,dg.get(q)+1)}});
 out.d=[...dg].filter(e=>e[1]>2).map(e=>e[0].split('|')[0].split(',').map(v=>v*Q));return out}
function schem(m,o={}){const S=34,K=m.kit,sn=v=>Math.round(v*4)/4,pos=K.map(k=>({x:sn(k[1]),z:sn(k[2]),r:(k[3]&&k[3].rot)||0,t:k[0]})),R=route(m),xs=pos.map(p=>p.x),zs=pos.map(p=>p.z),rx=R.flatMap(r=>r?r.p.map(q=>q[0]):[]),rz=R.flatMap(r=>r?r.p.map(q=>q[1]):[]);
 const x0=Math.min(Math.min(...xs)-1.2,...rx.map(v=>v-.3)),x1=Math.max(Math.max(...xs)+1.2,...rx.map(v=>v+.3)),z0=Math.min(Math.min(...zs)-.9,...rz.map(v=>v-.3)),z1=Math.max(Math.max(...zs)+.9,...rz.map(v=>v+.3)),Wd=(x1-x0)*S,H=(z1-z0)*S,X=v=>((v-x0)*S).toFixed(1),Z=v=>((v-z0)*S).toFixed(1);
 const tp=(i,t)=>{const p=pos[i],q=t?.75:-.75;return [Math.round((p.x+q*Math.cos(p.r))*4)/4,Math.round((p.z-q*Math.sin(p.r))*4)/4]};
 const np=o.parts==null?K.length:o.parts,nw=o.wires==null?m.sol.length:o.wires,cnt={};let h=`<svg viewBox="0 0 ${Wd.toFixed(0)} ${H.toFixed(0)}" class="sch${o.mini?' mini':''}" role="img" aria-label="مخطط الدائرة">`;
 m.sol.forEach((w,j)=>{const a=tp(w[0],w[1]),b=tp(w[2],w[3]),c=j<nw?'on':j===o.next?'nx':'off',r=R[j];
  if(r)for(const q of r.x)if(c!=='off')h+=`<path class="sgap" d="M${X(q[0]-(q[2]?0:.16))} ${Z(q[1]-(q[2]?.16:0))}L${X(q[0]+(q[2]?0:.16))} ${Z(q[1]+(q[2]?.16:0))}"/>`;
  h+=`<path class="swr ${c}" d="${(r?r.p:[a,b]).map((q,u)=>(u?'L':'M')+X(q[0])+' '+Z(q[1])).join('')}"/>`;if(j<nw||j===o.next)for(const e of[a,b]){const k=e.join();cnt[k]=(cnt[k]||0)+1}});
 for(const k in cnt)if(cnt[k]>1){const e=k.split(',');if(!R.d.some(q=>ab(q[0]-e[0])<.01&&ab(q[1]-e[1])<.01))h+=`<circle class="sdot" cx="${X(+e[0])}" cy="${Z(+e[1])}" r="3.2"/>`}
 if(nw>=m.sol.length)for(const q of R.d)h+=`<circle class="sdot" cx="${X(q[0])}" cy="${Z(q[1])}" r="3.2"/>`;
 pos.forEach((p,i)=>{const c=i<np?'on':i===o.nextP?'nx':'off',pl=TY[p.t].pol;
  h+=`<g class="spt ${c}" transform="translate(${X(p.x)} ${Z(p.z)}) rotate(${(-p.r*180/PI).toFixed(0)}) scale(${(.75*S/18).toFixed(3)}) translate(-20 -12)"><rect class="spb" x="7" y="3" width="26" height="18"/>${ICON[p.t]||'<rect x="8" y="6" width="24" height="12" rx="2"/>'}${pl&&!o.mini?'<text class="spl" x="5" y="7">+</text>':''}</g>`});
 return h+'</svg>'}

/* ───── الفحص البنيوي: هل دائرة الطالب تكافئ التوصيل النموذجي؟ ───── */
function match(m){const K=m.kit,n=K.length,nt=A.nets(),R=new Map();let rc=0;const root=(p,i)=>{const r=nt.root(p,i);if(!R.has(r))R.set(r,rc++);return R.get(r)};
 const uf=[...Array(n*2).keys()],f=x=>{while(uf[x]!==x)x=uf[x]=uf[uf[x]];return x};m.sol.forEach(s=>{uf[f(s[0]*2+s[1])]=f(s[2]*2+s[3])});
 const types=[...new Set(K.map(k=>k[0]))],miss=[];let have=0;const slots=[];
 for(const t of types){const ids=K.map((k,i)=>k[0]===t?i:-1).filter(i=>i>=0),got=P.filter(p=>p.t===t);have+=Math.min(ids.length,got.length);if(got.length<ids.length)miss.push(TY[t].n+(ids.length-got.length>1?' ×'+(ids.length-got.length):''));
  if(!TY[t].noterm)slots.push({ids,got:got.slice(0,ids.length+2)})}
 const tk=slots.flatMap(s=>s.ids),asg={};let best=null;
 const score=()=>{const on=tk.filter(i=>asg[i]),pl=on.filter(i=>TY[K[i][0]].pol),np=on.filter(i=>!TY[K[i][0]].pol),r0={},r1={};for(const i of on){r0[i]=root(asg[i],0);r1[i]=root(asg[i],1)}
  for(let g=0;g<(pl.length?2:1);g++)for(let mk=0;mk<1<<np.length;mk++){const fl={};pl.forEach(i=>fl[i]=g);np.forEach((i,b)=>fl[i]=mk>>b&1);const rt=(i,t)=>(fl[i]?!t:t)?r1[i]:r0[i];
   let wok=0,mw=-1;m.sol.forEach((s,j)=>{if(asg[s[0]]&&asg[s[2]]&&rt(s[0],s[1])===rt(s[2],s[3]))wok++;else if(mw<0)mw=j});
   let bad=0,bp=null;for(let x=0;x<on.length;x++)for(let y=x;y<on.length;y++)for(const u of[0,1])for(const v of[0,1]){const i=on[x],j=on[y];if(i===j&&u>=v)continue;if(rt(i,u)===rt(j,v)&&f(i*2+u)!==f(j*2+v)){bad++;if(!bp)bp=[i,u,j,v]}}
   const sc=wok*100-bad*7-(g?1:0);if(!best||sc>best.sc)best={sc,wok,bad,mw,bp,asg:Object.assign({},asg),fl}}};
 const rec=si=>{if(si===slots.length)return score();const s=slots[si],used=new Set(),go=q=>{if(q===s.ids.length)return rec(si+1);let any=false;for(const p of s.got)if(!used.has(p)){any=true;used.add(p);asg[s.ids[q]]=p;go(q+1);used.delete(p)}if(!any){asg[s.ids[q]]=null;go(q+1)}asg[s.ids[q]]=null};go(0)};
 rec(0);best=best||{wok:0,bad:0,mw:0,asg:{},fl:{}};const core=K.some(k=>k[0]==='core'),cOk=!core||A.CPL.some(c=>c.core);
 const used=new Set(Object.values(best.asg).filter(Boolean)),cr=new Set();for(const p of used){cr.add(nt.root(p,0));cr.add(nt.root(p,1))}
 const ex=P.filter(p=>{if(used.has(p)||TY[p.t].noterm)return false;const a=nt.root(p,0),b=nt.root(p,1);return a!==b&&cr.has(a)&&cr.has(b)});
 return Object.assign(best,{ok:!miss.length&&best.wok===m.sol.length&&best.bad===0&&cOk&&!ex.length,have,need:n,wn:m.sol.length,miss,cOk,ex})}
const bt=(mt,i,t)=>({p:mt.asg[i],i:mt.fl[i]?1-t:t});

/* ───── المنضدة: بناء جزئي حتى الخطوة k ───── */
const putPart=(m,i)=>{const k=m.kit[i];return B3.add(k[0],k[1],k[2],k[3])},putWire=(m,j)=>{const s=m.sol[j];return B3.addWire({p:P[s[0]],i:s[1]},{p:P[s[2]],i:s[3]})};
function setTo(m,k){T.busy++;A.clear();const K=m.kit.length;for(let i=0;i<Math.min(k,K);i++)putPart(m,i);for(let j=0;j<k-K;j++)putWire(m,j);A.hist.length=0;A.kick();A.panel();A.commit();T.busy--}
const first=m=>{const p=PR[m.id]||{};return !p.w?1:!p.g?2:!p.s?3:4};

/* دائرة كل تجربة محفوظة: يخرج منها ويرجع فيجدها كما تركها. التركيب الحرّ يبقى دائماً، والتجارب الموجّهة ما دام التبويب مفتوحاً */
const CK=id=>(window.LABNS||'b3')+':c:'+id,box=m=>m.sol.length?sessionStorage:localStorage;
const keepC=()=>{const m=B3.ms;if(!m||T.busy||typeof BK!=='undefined'&&BK.on||T.st&&T.st!==4)return;try{box(m).setItem(CK(m.id),JSON.stringify(A.snap()))}catch(_){}},savedC=m=>{try{const o=JSON.parse(box(m).getItem(CK(m.id))||'null');return o&&o.m===m.id&&o.p&&o.p.length?o:null}catch(_){return null}};
let SG={};try{SG=JSON.parse(sessionStorage.getItem('lab:stage')||'{}')||{}}catch(_){}
const bring=o=>{T.busy++;A.restore(o);A.hist.length=0;A.kick();A.panel();A.commit();T.busy--};
function enter(s,keepBench){const m=B3.ms;T.id=m.id;T.st=m.sol.length?s:0;T.k=0;T.play=0;T.err=0;T.hint=0;T.asst=0;T.fb=null;T.done=0;T.fin=0;T.mt=null;A.ghost=null;A.hint([],0);A.lock=false;
 if(T.st===1){setTo(m,0);A.lock=true}
 else if(T.st===2)setTo(m,0);
 else if(T.st===3){if(!keepBench)setTo(m,0);T.dirty=1}
 else if(T.st===4){if(!keepBench||!match(m).ok){const was=T.redoM?JSON.stringify(A.snap()):null;T.busy++;B3.load(m,true);T.busy--;const o=T.back&&savedC(m);if(o)bring(o);if(was){A.hist.unshift(was);A.tools();T.redoM=0;keepC();A.HK.tell&&A.HK.tell('رجع التركيب النموذجي','','undo','رجّع تركيبي')}}T.back=0;const d=(PR[m.id]||{}).d||{},allOb=(m.obs||[]).length&&(d.ob||[]).length===m.obs.length&&d.ob.every(Boolean);T.rows=d.rows||[];T.old=d.old||[];T.sig=d.sig||null;T.ob=(m.obs||[]).map((_,i)=>allOb?d.ob[i]:0);T.obv=-1;T.obr=0;T.obK='';T.os={};T.qz=d.qz||{};T.ask=null;T.selr=-1;if(m.quiz&&labDone()&&m.quiz.every((_,i)=>T.qz[i]&&T.qz[i].ok))T.fin=1}
 document.querySelectorAll('.lesson .ltab').forEach(e=>e.scrollTop=0);T.obK='';PR._s={id:m.id,st:T.st};store();if(m.sol.length&&!T.busy){SG[m.id]=T.st;try{sessionStorage.setItem('lab:stage',JSON.stringify(SG))}catch(_){}}if(T.st&&T.st<4)B3.setTab('exp');aim();render();A.notes3()}
function aim(){const m=B3.ms;A.ghost=null;if(T.st===2&&!T.done){const K=m.kit.length;if(T.k<K){const k=m.kit[T.k];A.ghost={x:k[1],z:k[2],rot:(k[3]&&k[3].rot)||0}}else{const s=m.sol[T.k-K];if(s&&P[s[0]]&&P[s[2]])A.hint([{p:P[s[0]],i:s[1]},{p:P[s[2]],i:s[3]}],2)}}}

/* ───── 1 شاهد ───── */
function wNext(){const m=B3.ms,N=NS(m),K=m.kit.length;if(T.k>=N)return;T.busy++;
 if(T.k<K){const p=putPart(m,T.k);A.ghost={x:p.tx,z:p.tz,rot:p.rot};T.gt=performance.now()+1500}else{const s=m.sol[T.k-K];putWire(m,T.k-K);A.hint([{p:P[s[0]],i:s[1]},{p:P[s[2]],i:s[3]}],2.6)}
 T.k++;A.kick();A.commit();T.busy--;T.nt=performance.now();if(T.k>=N){T.play=0;pr(m.id).w=1;store();A.lock=false}render();A.notes3()}
function wPrev(){if(T.k>0){T.k--;T.play=0;setTo(B3.ms,T.k);render();A.notes3()}}

/* ───── 2 ركّب معي ───── */
function gDone(){const m=B3.ms;if(T.k>=NS(m)&&!T.done){T.done=1;pr(m.id).g=1;store();A.ghost=null;A.hint([],0)}}
function gChange(){const m=B3.ms,N=NS(m),K=m.kit.length;if(T.done)return;const np=Math.min(T.k,K),nw=Math.max(0,T.k-K);
 if(T.k<K&&P.length===np+1&&W.length===0){const p=P[np],k=m.kit[T.k];T.busy++;
  if(p.t===k[0]){Object.assign(p,k[3]||{});A.place(p,k[1],k[2]);p.rot=(k[3]&&k[3].rot)||0;p.g.rotation.y=p.rot;A.setSel(null);T.fb=null;T.k++;A.panel();A.commit()}
  else{T.err++;T.fb=`سحبتَ ${dn(p.t)}، والمطلوب الآن ${kn(m,T.k)}. ابحث عنها في صندوق القطع: هي المضيئة بالأصفر.`;A.delPart(p);A.setSel(null);A.commit()}
  T.busy--}
 else if(T.k>=K&&P.length===K&&W.length===nw+1){const w=W[nw],s=m.sol[nw],uf=[...Array(K*2).keys()],f=x=>{while(uf[x]!==x)x=uf[x]=uf[uf[x]];return x};m.sol.slice(0,nw).forEach(q=>{uf[f(q[0]*2+q[1])]=f(q[2]*2+q[3])});
  const ia=P.indexOf(w.a.p),ib=P.indexOf(w.b2.p),x=f(ia*2+w.a.i),y=f(ib*2+w.b2.i),ea=f(s[0]*2+s[1]),eb=f(s[2]*2+s[3]);T.busy++;
  if((x===ea&&y===eb)||(x===eb&&y===ea)){T.fb=null;T.k++}
  else{T.err++;const sameParts=(ia===s[0]&&ib===s[2])||(ia===s[2]&&ib===s[0]);
   T.fb=ia===ib?`وصّلتَ طرفَي ${kn(m,ia)} أحدهما بالآخر: هكذا يتجاوزها التيار كله (قصر على القطعة). صِل الطرفين المضيئين.`
    :sameParts?`القطعتان صحيحتان لكن أحد الطرفين معكوس. ${TY[m.kit[s[0]][0]].pol||TY[m.kit[s[2]][0]].pol?'لهذه القطعة قطبية: الأحمر موجب والأسود سالب. ':''}استعمل الطرفين المضيئين.`
    :`هذا السلك يربط بين ${kn(m,ia)} و${kn(m,ib)}، وليس هذا المطلوب الآن. صِل الطرفين المضيئين.`;if(A.ghostWire)A.ghostWire(w);A.delWire(w);A.setSel(null);A.commit()}
  T.busy--}
 else if(P.length!==np||W.length!==nw){setTo(m,T.k);T.fb='أرجعتُ المنضدة إلى آخر خطوة صحيحة لنكمل منها.'}
 gDone();aim();render();A.notes3()}
function gAuto(){const m=B3.ms,K=m.kit.length;if(T.k>=NS(m))return;T.busy++;if(T.k<K)putPart(m,T.k);else putWire(m,T.k-K);T.k++;T.asst++;T.fb=null;A.kick();A.panel();A.commit();T.busy--;gDone();aim();render();A.notes3()}

/* ───── 3 ركّب وحدك ───── */
function sCheck(){const m=B3.ms;T.mt=match(m);if(T.mt.ok&&!T.done){T.done=1;T.busy++;T.kept=[];m.kit.forEach((k,i)=>{const p=T.mt.asg[i];if(p&&k[3])for(const q in k[3]){if(q==='rot')continue;const d=TY[p.t].vars[q];if(d&&p[q]!==d[0]&&p[q]!==k[3][q]){T.kept.push(TY[p.t].n+' '+p[q]+' '+d[4]);continue}p[q]=k[3][q]}});if(m.real)A.ideal=false;A.kick();A.panel();A.commit();T.busy--;
  const st=T.hint===0?3:T.hint<=2?2:1,q=pr(m.id);q.s=Math.max(q.s||0,st);T.stars=st;store();A.hint([],0)}
 render();A.notes3()}
function sHint(){const m=B3.ms,mt=T.mt=match(m);T.hint++;
 if(mt.miss.length)T.fb='ينقص المنضدة: '+mt.miss.join('، ')+'.';
 else if(mt.bad&&mt.bp){const b=mt.bp;T.fb=`توصيلة في غير مكانها: ${tnm(m,b[0],b[1])} موصول كهربائياً مع ${tnm(m,b[2],b[3])}، وهما في المخطط غير متصلين مباشرة. الطرفان مضيئان: ارفع السلك الخطأ بينهما.`;A.hint([bt(mt,b[0],b[1]),bt(mt,b[2],b[3])],6)}
 else if(mt.mw>=0&&mt.wok<mt.wn){const s=m.sol[mt.mw];T.fb=`ينقص: ${stepInfo(m,m.kit.length+mt.mw).title}.`;if(mt.asg[s[0]]&&mt.asg[s[2]])A.hint([bt(mt,s[0],s[1]),bt(mt,s[2],s[3])],6)}
 else if(mt.ex.length){T.fb=`قطعة زائدة موصولة بين نقطتين من الدائرة: ${mt.ex.map(p=>TY[p.t].n).join('، ')}. ارفعها أو افصل أحد طرفيها، فهي تغيّر الدائرة.`;A.hint([{p:mt.ex[0],i:0},{p:mt.ex[0],i:1}],6)}
 else if(!mt.cOk)T.fb='ضع الملفين على القلب نفسه: المحوّلة تحتاج قلباً حديدياً مشتركاً يمر فيه الفيض.';
 else T.fb='التوصيل مطابق للمخطط.';render()}

/* ───── 4 قِس واستنتج ───── */
const nf=v=>{if(!isFinite(v))return '—';const a=ab(v);return a===0?'0':a>=1000?v.toFixed(0):a>=100?v.toFixed(1):a>=10?v.toFixed(2):a>=.1?v.toFixed(3):a>=.001?v.toFixed(4):v.toExponential(2)};
function fitOf(L,D){if(!L.fit||D.length<2)return null;const n=D.length;let sx=0,sy=0,sxx=0,sxy=0;for(const [x,y] of D){sx+=x;sy+=y;sxx+=x*x;sxy+=x*y}let m,c=0;
 if(L.fit==='org')m=sxy/sxx;else{const d=n*sxx-sx*sx;if(ab(d)<1e-12)return null;m=(n*sxy-sx*sy)/d;c=(sy-m*sx)/n}
 const my=sy/n;let sr=0,stt=0;for(const [x,y] of D){sr+=(y-m*x-c)**2;stt+=(y-my)**2}return {m,c,r2:stt>1e-18?1-sr/stt:null}}
function chart(L,D,f,old,sel){const Wd=320,H=188,l=44,r=12,t=10,b=34,O=(old||[]).flat(),xs=D.concat(O).map(d=>d[0]),ys=D.concat(O).map(d=>d[1]);let x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
 if(L.fit==='org'||x0>0&&x0<.35*x1)x0=0;if(L.fit==='org'||y0>0&&y0<.35*y1)y0=0;if(x1===x0)x1=x0+1;if(y1===y0)y1=y0+1;const px=(x1-x0)*.07,py=(y1-y0)*.1;x1+=px;y1+=py;if(x0!==0)x0-=px;if(y0!==0)y0-=py;
 const X=x=>l+(x-x0)/(x1-x0)*(Wd-l-r),Y=y=>H-b-(y-y0)/(y1-y0)*(H-t-b);let h=`<svg viewBox="0 0 ${Wd} ${H}" class="tuchart" role="img" aria-label="الرسم البياني">`;
 for(let i=0;i<=4;i++){const gx=x0+(x1-x0)*i/4,gy=y0+(y1-y0)*i/4;h+=`<path class="gr" d="M${X(gx).toFixed(1)} ${t}V${H-b}M${l} ${Y(gy).toFixed(1)}H${Wd-r}"/><text class="tk" x="${X(gx).toFixed(1)}" y="${H-b+13}" text-anchor="middle">${+gx.toPrecision(3)}</text><text class="tk" x="${l-5}" y="${(Y(gy)+3.5).toFixed(1)}" text-anchor="end">${+gy.toPrecision(3)}</text>`}
 h+=`<path class="ax" d="M${l} ${t}V${H-b}H${Wd-r}"/><text class="al" x="${(l+Wd-r)/2}" y="${H-4}" text-anchor="middle">${L.x.n}${L.x.u?' ('+L.x.u+')':''}</text><text class="al" transform="translate(11 ${(t+H-b)/2}) rotate(-90)" text-anchor="middle">${L.y.n}${L.y.u?' ('+L.y.u+')':''}</text>`;
 if(f){const a=[x0,f.m*x0+f.c],c=[x1,f.m*x1+f.c];h+=`<path class="ft" d="M${X(a[0]).toFixed(1)} ${Y(a[1]).toFixed(1)}L${X(c[0]).toFixed(1)} ${Y(c[1]).toFixed(1)}"/>`}
 else if(D.length>1){const s=D.slice().sort((p,q)=>p[0]-q[0]);h+=`<path class="cv" d="M${s.map(p=>X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join('L')}"/>`}
 for(const d of O)h+=`<circle class="po" cx="${X(d[0]).toFixed(1)}" cy="${Y(d[1]).toFixed(1)}" r="3"/>`;D.forEach((d,i)=>{h+=`<circle class="pt${i===sel?' sel':''}" data-t="row" data-i="${i}" cx="${X(d[0]).toFixed(1)}" cy="${Y(d[1]).toFixed(1)}" r="${i===sel?6:4}"/>`});return h+'</svg>'}
/* المتجهات الطورية وقيم دائرة المتناوب: تُحسب من القياس الجاري، وتتبدل مع كل تغيير */
let ACV=0;const AC_ID=/^(react|reactL|xc|xcC|rlc|rlz|rac|rlcs|rlcp)$/;
const n2=v=>v==null?'—':ab(v)<.095?(+v).toFixed(3):ab(v)<9.95?(+v).toFixed(2):(+v).toFixed(1);
function phasor(a){const W=300,H=176,ser=a.ser,x=ser?(ACV?a.R:a.VR):a.IR,u=ser?(ACV?a.XL||0:a.VL||0):a.IC||0,d=ser?(ACV?a.XC||0:a.VC||0):a.IL||0,q=u-d,U=ACV&&ser?'Ω':ser?'V':'A',m=Math.max(x,u,d,Math.hypot(x,q),1e-9),top=Math.max(u,q,0)/m,bot=Math.max(d,-q,0)/m,k=Math.min(168/m/Math.max(x/m,.2),(H-46)/(m*Math.max(top+bot,.2)),150/m),ox=74,oy=20+Math.max(u,q,0)*k+4,
 N=ser?(ACV?['R','X_L','X_C','Z']:['V_R','V_L','V_C','V_T']):['I_R','I_C','I_L','I_T'],X=ox+x*k,Y=oy-q*k,ar=(x1,y1,x2,y2,c,w=3)=>{const L=Math.hypot(x2-x1,y2-y1);if(L<3)return '';const e=Math.min(9,L*.5),A=Math.atan2(y2-y1,x2-x1),p=t=>`${(x2-e*Math.cos(A+t)).toFixed(1)},${(y2-e*Math.sin(A+t)).toFixed(1)}`;return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${(x2-e*.7*Math.cos(A)).toFixed(1)} ${(y2-e*.7*Math.sin(A)).toFixed(1)}" stroke="${c}" stroke-width="${w}"/><path d="M${x2.toFixed(1)},${y2.toFixed(1)}L${p(.42)}L${p(-.42)}z" fill="${c}"/>`},
 tx=(X,Y,t,c,an='start')=>`<text x="${X.toFixed(1)}" y="${Y.toFixed(1)}" fill="${c}" text-anchor="${an}">${subS(t)}</text>`,phi=Math.atan2(q,x),r=Math.min(34,Math.max(16,x*k*.4));
 return `<svg viewBox="0 0 ${W} ${H}" class="phs" direction="ltr" role="img" aria-label="المخطط الطوري"><path d="M${ox-14} ${oy}H${W-8}M${ox} 8V${H-6}" stroke="var(--rule)" stroke-width="1"/>`
  +(u>0&&d>0&&ab(q)>m*.02?`<path d="M${X.toFixed(1)} ${oy}V${Y.toFixed(1)}M${ox} ${Y.toFixed(1)}H${X.toFixed(1)}" stroke="var(--pencil)" stroke-dasharray="4 4" fill="none"/>`:ab(q)>m*.02?`<path d="M${X.toFixed(1)} ${oy}V${Y.toFixed(1)}H${ox}" stroke="var(--pencil)" stroke-dasharray="4 4" fill="none"/>`:'')
  +ar(ox,oy,X,oy,'#1F6FD6')+(u?ar(ox,oy,ox,oy-u*k,'#C2412D'):'')+(d?ar(ox,oy,ox,oy+d*k,'#0F8A5F'):'')+(ab(q)>m*.02||!x?ar(ox,oy,X,Y,'var(--ink)',4):'')
  +(ab(phi)>.05&&x>m*.03?`<path d="M${(ox+r).toFixed(1)} ${oy}A${r} ${r} 0 0 ${phi>0?0:1} ${(ox+r*Math.cos(phi)).toFixed(1)} ${(oy-r*Math.sin(phi)).toFixed(1)}" stroke="var(--ink)" stroke-width="1.6" fill="none"/>${tx(ox+r*1.18*Math.cos(phi/2)+2,oy-r*1.18*Math.sin(phi/2)+5,'φ','var(--ink)')}`:'')
  +tx(Math.min(X+5,W-70),oy+(q<0?-7:15),N[0]+' = '+n2(x)+' '+U,'#1F6FD6')+(u?tx(ox-5,oy-u*k+(u*k<14?-3:9),N[1]+' = '+n2(u),'#C2412D','end'):'')+(d?tx(ox-5,oy+d*k+(d*k<14?11:0),N[2]+' = '+n2(d),'#0F8A5F','end'):'')+(ab(q)>m*.02?tx(Math.min(X+6,W-78),Y+(q>0?2:10),N[3]+' = '+n2(Math.hypot(x,q))+' '+U,'var(--ink)'):'')+'</svg>'}
function acBox(){const a=A.acInfo&&A.acInfo();if(!a)return '';const row=(n,v)=>v==null||v===''?'':`<div><dt>${n}</dt><dd dir="ltr">${v}</dd></div>`,L=B3.parts.some(p=>p.t==='ind'),ph=a.phi,ps=ab(ph)<1.5?'الطور نفسه':ph>0?'الفولطية تتقدم على التيار':'التيار يتقدم على الفولطية';
 return `<div class="acb"><h4>المتجهات الطورية${a.ser?`<button type="button" class="btn" data-t="acv">${ACV?'بالفولطيات':'بالممانعات'}</button>`:''}</h4>${phasor(a)}<dl>${row('رادة الحث X_L'.replace('X_L','<bdi dir="ltr">X<sub>L</sub></bdi>'),a.XL==null?null:n2(a.XL)+' Ω')}${row('رادة السعة <bdi dir="ltr">X<sub>C</sub></bdi>',a.XC==null?null:n2(a.XC)+' Ω')}${row('المقاومة <bdi>R</bdi>',a.R==null?null:n2(a.R)+' Ω')}${row('الممانعة <bdi>Z</bdi>',n2(a.Z)+' Ω')}${row('زاوية فرق الطور <bdi>φ</bdi>',ab(ph).toFixed(ab(ph)<10?1:0)+'°')}${row('عامل القدرة <bdi>cos φ</bdi>',a.pf.toFixed(2))}</dl><p>${ps}${ab(ph)<1.5?'':'، فالدائرة '+(ph>0?'ذات خواص حثية':'ذات خواص سعوية')}.</p></div>`}
let acH='',acT=0;function acUpd(){const e=$('tuAC');if(!e)return;const t=performance.now();if(t-acT<350)return;acT=t;const h=A.guess?'':acBox();if(h!==acH||!e.firstChild&&h){acH=h;e.innerHTML=h}}
/* عرض الصف: القيمة التي تتغير تُضبط من الشريط نفسه، بلا لوح يغطي الدائرة */
const vq=L=>{const p=vpart(L),k=L.vary&&L.vary[1],i=p?P.indexOf(p):-1,d=p&&TY[p.t].vars[k];return d?`<div class="vq"><button type="button" class="pm" data-i="${i}" data-k="${k}" data-d="-1" aria-label="أنقص ${d[5]}">−</button><button type="button" class="vnum" data-kp="${i}|${k}" aria-label="اكتب قيمة ${d[5]}"><output data-o="${i}-${k}">${p[k]} ${d[4]}</output></button><button type="button" class="pm" data-i="${i}" data-k="${k}" data-d="1" aria-label="زد ${d[5]}">+</button></div>`:''};
const vpart=L=>L.vary?A.all(L.vary[0])[L.vary[2]||0]:null;
function live(L){let x=NaN,y=NaN;try{x=L.x.get();y=L.y.get()}catch(_){}return [x,y]}
const saveD=()=>{const m=B3.ms;if(!m||T.st!==4)return;pr(m.id).d={rows:T.rows,old:T.old,sig:T.sig,ob:T.ob,qz:T.qz};store()};
/* توقيع المتغيّرات الثابتة: كل قيم القطع عدا المتغيّر الذي تطلب التجربة تغييره */
function ctl(L){const vp=vpart(L),o={};P.forEach((p,i)=>{for(const k in TY[p.t].vars)if(!(p===vp&&k===L.vary[1])&&!(p.t==='ind'&&k==='N'))o[i+k]=[TY[p.t].n,p[k]]});return o}
function rec(force){const m=B3.ms,L=m.lab,[x,y]=live(L);T.ask=null;if(!isFinite(x)||!isFinite(y)){T.fb='لا توجد قراءة صالحة الآن: تأكد أن الدائرة تعمل وأن المقاييس تقرأ.';return render()}
 if(!match(m).ok){T.fb='الدائرة لم تعد تطابق مخطط التجربة، فهذه القراءة لا تخصّها. أعد التوصيل أو اضغط «أعد التركيب النموذجي».';return render()}
 if(x===0&&y===0||y===0&&!L.z0){T.fb='القراءة صفر: الدائرة مفتوحة أو المقياس غير موصول. أغلق المفتاح وتأكد من التوصيل ثم سجّل.';return render()}
 if(settling()&&!/^t$/.test(L.x.n)){T.fb='القراءة ما زالت تتغير بعد التعديل. انتظر لحظة حتى تستقر ثم سجّل.';T.fbS=1;return render()}
 const c=ctl(L),sg=JSON.stringify(c);if(T.rows.length&&T.sig&&sg!==T.sig&&!force){let who='قطعة';try{const o=JSON.parse(T.sig);for(const k in c)if(!o[k]||o[k][1]!==c[k][1]){who=c[k][0];break}}catch(_){}T.ask=who;T.fb=null;return render()}
 if(force){T.old.push(T.rows);T.rows=[]}
 const dx=L.dx!=null?L.dx:Math.max(1e-9,.03*Math.max(ab(x),...T.rows.map(r=>ab(r[0]))));if(T.rows.some(r=>ab(r[0]-x)<dx)){T.fb='هذه القراءة قريبة جداً من قراءة مسجَّلة. غيّر المتغيّر أولاً ثم سجّل.';return render()}
 const vp=vpart(L);T.rows.push([x,y,vp?vp[L.vary[1]]:null]);T.sig=sg;T.fb=null;T.selr=-1;saveD();render()}
/* علامة القياس: اختيار قراءة يرجّع المتغيّر إلى قيمته عندها ويضيء المقاييس التي جاءت منها */
function selRow(i){const m=B3.ms,L=m.lab,r=T.rows[i];if(!r)return;T.selr=T.selr===i?-1:i;if(T.selr>=0){const vp=vpart(L);if(vp&&r[2]!=null&&vp[L.vary[1]]!==r[2])A.setVar(P.indexOf(vp),L.vary[1],r[2],true);
  A.hint(P.filter(p=>p.t==='am'||p.t==='vm'||p.t==='gal').flatMap(p=>[{p,i:0},{p,i:1}]),8)}else A.hint([],0);render()}
function labDone(){const m=B3.ms;return m.lab?T.rows.length>=m.lab.n:(m.obs||[]).every((_,i)=>T.ob[i])}
function answer(qi,oi){const q=B3.ms.quiz[qi];if(T.qz[qi]&&T.qz[qi].ok)return;T.qz[qi]={pick:oi,ok:oi===q.a,tries:((T.qz[qi]||{}).tries||0)+1};
 if(B3.ms.quiz.every((_,i)=>T.qz[i]&&T.qz[i].ok)){T.fin=1;const p=pr(B3.ms.id);p.l=1;if(p.q1==null)p.q1=B3.ms.quiz.every((_,i)=>T.qz[i].tries===1)?1:0}saveD();render()}

/* ───── الواجهة ───── */
const stars=n=>`<span class="stars" aria-label="${n} من 3">${[1,2,3].map(i=>`<i class="${i<=n?'on':''}">★</i>`).join('')}</span>`;
const fbH=()=>T.fb?`<p class="tufb" role="alert">${niceH(T.fb)}</p>`:'';
const now=(t,w,c='')=>`<div class="tunow ${c}"><b>${t}</b>${w?`<span>${w}</span>`:''}</div>`;
const prog=(k,n)=>`<div class="tuprog" style="--p:${n?k/n:0}"><i></i><span>${ar(k)} من ${ar(n)}</span></div>`;
const fluxH=m=>typeof FLX!=='undefined'&&FLX&&m.ch==='الفصل 2'&&m.kit.some(k=>k[0]==='mag'||k[0]==='ind')?`<button type="button" class="btn tuflx" data-t="flux" aria-pressed="${FLX.on}">${FLX.on?'أخفِ خطوط الفيض':'أظهر خطوط الفيض'}</button>`:'';
function body(){const m=B3.ms,N=NS(m),K=m.kit.length,np=Math.min(T.k,K),nw=Math.max(0,T.k-K);
 if(T.st===1){const si=T.k?stepInfo(m,T.k-1):null,end=T.k>=N;
  return `<p class="tugoal">${niceH(m.goal)}</p>`+schem(m,{parts:np,wires:nw})+(end?fluxH(m)+now('اكتمل التركيب: هذه هي الدائرة كاملة.','راجع المخطط، ثم ركّبها أنت بإرشادي.','ok'):si?now(watch(si.title),niceH(si.why)):now('شاهد كيف تُركَّب هذه التجربة.','في كل خطوة نضع قطعة أو سلكاً ونقول لماذا.'))+prog(T.k,N)}
 if(T.st===2){if(T.done)return schem(m)+now('ركّبتَ الدائرة كاملة.',T.err||T.asst?`أخطاء صُحّحت: ${ar(T.err)}، وخطوات نفّذتُها عنك: ${ar(T.asst)}. المرة القادمة بلا إرشاد.`:'بلا أي خطأ. المرة القادمة بلا إرشاد: من المخطط فقط.','ok');
  const si=stepInfo(m,T.k);return schem(m,{parts:np,wires:nw,next:si.w,nextP:si.p})+now(si.title,si.why,'act')+(si.p!=null?'<p class="tutip">اسحب القطعة المضيئة من الصندوق وأفلتها على المنضدة.</p>':'<p class="tutip">اسحب من أحد الطرفين المضيئين إلى الآخر، أو انقر الأول ثم الثاني.</p>')+fbH()+prog(T.k,N)}
 if(T.st===3){const mt=T.mt||{have:0,need:K,wok:0,wn:m.sol.length,bad:0};
  if(T.done)return schem(m)+`<div class="tuwin"><b>دائرتك تطابق المخطط</b>${stars(T.stars||1)}<span>${T.hint?`استعملتَ التلميح ${ar(T.hint)} مرة.`:'بلا أي تلميح.'} ${(T.kept||[]).length?`أبقيتُ القيم التي اخترتها (${T.kept.join('، ')}) وضبطتُ الباقي على قيم التجربة.`:'ضبطتُ قيم القطع على قيم التجربة.'}</span></div>`;
  return '<p class="tugoal">ركّب الدائرة بنفسك: اختر القطع من الصندوق وصِلها كما في المخطط. لا إرشاد هذه المرة.</p>'+(T.sch?schem(m):'')+`<div class="tumeter"><div><span>القطع</span><b>${ar(mt.have)} من ${ar(mt.need)}</b></div><div><span>التوصيلات الصحيحة</span><b>${ar(mt.wok)} من ${ar(mt.wn)}</b></div>${mt.bad?`<div class="bad"><span>في غير مكانها</span><b>${ar(Math.max(1,Math.round(mt.bad/2)))}</b></div>`:''}${(mt.ex||[]).length?`<div class="bad"><span>قطع زائدة</span><b>${ar(mt.ex.length)}</b></div>`:''}</div>`+(mt.wn&&mt.wok===mt.wn&&!mt.bad&&mt.have===mt.need&&!(mt.ex||[]).length&&mt.cOk===false?'<p class="tutip">التوصيل صحيح. بقي أن تضع الملفين على القلب الحديدي نفسه.</p>':'')+fbH()}
 if(T.st===4){let h='';const fin=T.fin;if(fin){const q=PR[m.id]||{};h=`<div class="tuwin big"><b>أتممتَ التجربة</b>${stars(Math.min(q.s||0,q.q1===0?2:3))}${Math.min(q.s||0,q.q1===0?2:3)<3?`<small>${!q.s?'النجوم لمن يركّبها وحده: ادخل «ركّب وحدك» وركّبها بلا تلميح.':q.q1===0?'النجمة الثالثة لمن يجيب عن السؤال من أول محاولة.':'النجمة الثالثة لمن يركّبها وحده بلا أي تلميح.'}</small>`:''}<span>${niceH(m.concl||'')}</span>${q.q1===0?'<small>أجبتَ عن السؤال بعد أكثر من محاولة: راجع التعليل قبل التجربة التالية.</small>':''}${m.law?`<p class="lawbig" dir="auto">${FX(m.law)}</p>`:''}</div>`}
  const L=m.lab;
  if(L){const D=T.rows,f=fitOf(L,D),vp=vpart(L),full=D.length>=L.n;
   if(!fin)h+=`<p class="tugoal">${niceH(L.do)}</p>`+(vp?`<div class="tuvary">${A.vrow(vp,L.vary[1])}</div>`:'')+`<div class="tulive"><div><span dir="ltr">${subH(L.x.n)}</span><b id="tuX" dir="ltr">—</b></div><div><span dir="ltr">${subH(L.y.n)}</span><b id="tuY" dir="ltr">—</b></div><button class="btn pri" data-t="rec">سجّل القراءة</button></div>`+fbH()+(T.ask?`<div class="tuask" role="alert"><p>تغيّرت قيمة «${T.ask}». القراءات السابقة أُخذت بقيمة أخرى، فلا تُجمع معها في خط واحد.</p><div><button class="btn pri" data-t="ser">ابدأ سلسلة جديدة</button><button class="btn" data-t="noser">ألغِ</button></div></div>`:'');
   if(D.length){h+=`<table class="tutbl"><thead><tr><th>#</th><th dir="ltr">${subH(L.x.n)}${L.x.u?' ('+L.x.u+')':''}</th><th dir="ltr">${subH(L.y.n)}${L.y.u?' ('+L.y.u+')':''}</th><th></th></tr></thead><tbody>`+D.map((d,i)=>`<tr data-t="row" data-i="${i}" class="${i===T.selr?'sel':''}" title="من أين جاءت هذه القراءة؟"><td>${ar(i+1)}</td><td dir="ltr">${nf(d[0])}</td><td dir="ltr">${nf(d[1])}</td><td><button class="tux" data-t="del" data-i="${i}" aria-label="احذف القراءة ${i+1}">×</button></td></tr>`).join('')+'</tbody></table>';const r=D[T.selr];if(r)h+=`<p class="tumark"><b>القراءة ${ar(T.selr+1)}</b> <span dir="ltr">${L.x.n} = ${nf(r[0])}${L.x.u?' '+L.x.u:''}</span> و <span dir="ltr">${L.y.n} = ${nf(r[1])}${L.y.u?' '+L.y.u:''}</span>${vp&&r[2]!=null?` عند ${TY[vp.t].n} <span dir="ltr">${r[2]} ${TY[vp.t].vars[L.vary[1]][4]}</span>`:''}. المقاييس المضيئة على المنضدة هي التي قرأتها.</p>`}
   if((T.old||[]).length)h+=`<p class="tutip">سلاسل سابقة محفوظة: ${ar(T.old.length)} (${ar(T.old.reduce((a,b)=>a+b.length,0))} قراءات)، تظهر بالرمادي في الرسم.</p>`;
   h+=prog(Math.min(D.length,L.n),L.n);if(D.length>1||D.length&&(T.old||[]).length)h+=chart(L,D,f,T.old,T.selr);
   if(full){let rs=[];try{rs=L.res(f||{},D)}catch(_){}
    h+='<div class="tures">'+(f?`<p class="eq" dir="ltr">${FX(L.y.n+' = '+nf(f.m)+' · '+L.x.n+(L.fit==='lin'?(f.c<0?' − ':' + ')+nf(ab(f.c)):'')+'   '+(f.r2==null?'':'(R² = '+f.r2.toFixed(4)+')'))}</p>${f.r2==null?'<p class="tutip">لا يمكن حساب معامل التحديد لأن القراءات متساوية.</p>':''}`:'')+rs.map(r=>{const d=r.th?ab(r.v-r.th)/ab(r.th)*100:null,c=d==null?'':d<=5?'ok':d<=15?'warn':'err';return `<div class="rr ${c}"><span>${r.n}</span><b dir="ltr">${nf(r.v)} ${r.u}</b>${r.th!=null?`<small>${r.tn||'النظري'}: <span dir="ltr">${nf(r.th)} ${r.u}</span> · الفرق ${d.toFixed(1)}%${c==='err'?' · راجع قراءاتك':''}</small>`:''}</div>`}).join('')+(L.note?`<p class="tutip">${niceH(L.note)}</p>`:'')+(rs.some(r=>r.th!=null)?'<p class="tutip">فرق صغير عن القيمة النظرية طبيعي في أي قياس: سببه دقة تدريج المقاييس.</p>':'')+'</div>'}}
  else{h+=`<p class="tugoal">${niceH(m.goal)}</p><ul class="tuobs">`+(m.obs||[]).map((o,i)=>{const c=T.ob.findIndex(v=>!v);return `<li class="${T.ob[i]?'on':i===c?'cur':''}"><i>${T.ob[i]===1?'✓':ar(i+1)}</i><span>${niceH(T.ob[i]?o.t:task(m,i))}${i===c?`<button type="button" class="btn${T.obr?' pri':''}" data-t="obs">أظهر النتيجة</button>`:''}</span></li>`}).join('')+'</ul>'+fluxH(m)}
  if(AC_ID.test(m.id)){h+='<div id="tuAC">'+acH+'</div>'}
  if(labDone()&&m.quiz)h+=m.quiz.map((q,qi)=>{const a=T.qz[qi];return `<div class="tuq"><b>${niceH(q.q)}</b>`+q.o.map((o,oi)=>`<button class="qo${a&&a.pick===oi?(a.ok?' ok':' no'):''}" data-t="ans" data-q="${qi}" data-o="${oi}"${a&&a.ok?' disabled':''}>${/[\u0600-\u06FF]/.test(o)?niceH(o):`<bdi dir="ltr">${subH(o)}</bdi>`}</button>`).join('')+(a?`<p class="${a.ok?'qy':'qn'}">${a.ok?'صحيح. '+niceH(q.why):(a.tries>1?'ليست هذه. '+niceH(q.why):'ليست هذه.'+(m.law&&/[=]/.test(m.law)?' ارجع إلى القانون: <bdi dir="ltr">'+FX(m.law)+'</bdi>':' راجع ما شاهدته في التجربة وحاول ثانية.'))}</p>`:'')+'</div>'}).join('');
  return h}
 return ''}
function foot(){const m=B3.ms,N=NS(m);
 if(T.st===1)return T.k>=N?'<button class="btn pri" data-t="go" data-s="2">ركّبها معي الآن</button><button class="btn" data-t="again">أعد العرض</button>':`<button class="btn" data-t="prev"${T.k?'':' disabled'}>السابق</button><button class="btn" data-t="next">التالي</button><button class="btn pri" data-t="ready">الدائرة جاهزة</button>`;
 if(T.st===2)return T.done?'<button class="btn pri" data-t="go" data-s="3">ركّبها وحدك الآن</button><button class="btn" data-t="go" data-s="4">إلى القياس</button>':'<button class="btn" data-t="auto">نفّذ هذه الخطوة عني</button><button class="btn quiet" data-t="go" data-s="2">ابدأ من جديد</button>';
 if(T.st===3)return T.done?'<button class="btn pri" data-t="go" data-s="4" data-k="1">قِس واستنتج</button>':`<button class="btn" data-t="hint">أين الخطأ؟</button><button class="btn" data-t="sch">${T.sch?'أخفِ المخطط':'أظهر المخطط'}</button><button class="btn quiet" data-t="go" data-s="3">أفرغ المنضدة</button>`;
 if(T.st===4){if(T.fin){const i=B3.MS.indexOf(m),nx=B3.MS[i+1];return (nx&&nx.sol.length?`<button class="btn pri" data-t="open" data-id="${nx.id}">التجربة التالية</button>`:'')+'<button class="btn" data-t="gal">كل التجارب</button><button class="btn quiet" data-t="redo">أعد القياس</button>'}
  return '<button class="btn" data-t="go" data-s="4" data-m="1">أعد التركيب النموذجي</button>'+(m.lab&&(T.rows.length||(T.old||[]).length)?'<button class="btn quiet" data-t="clr">امسح القراءات</button>':'')}
 return ''}
function render(){const m=B3.ms;if(!m)return;const on=!!T.st,q=PR[m.id]||{},dn=[0,q.w,q.g,q.s,q.l],app=$('b3'),ls=app.querySelector('.lesson');
 app.dataset.tu=T.st;app.dataset.lab=T.st===4&&m.lab?1:0;ls.classList.toggle('tu',on);const stp=on||!T.off&&m.sol.length>0;$('tuStep').hidden=!stp;$('tuBody').hidden=!on;
 if(stp)$('tuStep').innerHTML=[1,2,3,4].map(s=>`<button role="tab" data-s="${s}" aria-selected="${T.st===s}" class="${dn[s]?'dn':''}" title="${STG[s][1]}"><i>${dn[s]&&T.st!==s?'✓':ar(s)}</i><span>${STG[s][0]}</span></button>`).join('');
 if(on){$('tuBody').innerHTML=body();$('b3acts').innerHTML=foot();if(T.st===4&&m.lab&&(T.rows.length||(T.old||[]).some(r=>r.length)))$('tuBody').insertAdjacentHTML('beforeend','<button class="btn csvb" data-t="csv" title="ملف يفتحه Excel: كل القراءات المسجّلة">نزّل القراءات (CSV)</button>')}
 const cap=$('tuCap');if(T.st===1){const si=T.k?stepInfo(m,T.k-1):null;cap.hidden=false;const end=T.k>=NS(m),slow=`<button type="button" data-t="slow" aria-pressed="${!!SLOW}">أبطأ</button>`;
  cap.innerHTML=(end?'<b>اكتمل التركيب</b><span>هذه هي الدائرة كاملة.</span>':si?`<b>${watch(si.title)}</b><span>${niceH(si.why)}</span>`:'<b>نركّبها أمامك خطوة خطوة</b><span>أو اعرض الدائرة جاهزة بضغطة واحدة.</span>')+`<div class="pr">${end?'<button type="button" class="pri" data-t="go" data-s="4" data-k="1">قِس واستنتج</button><button type="button" data-t="go" data-s="2">ركّبها معي</button>':T.play?`<button type="button" class="pri" data-t="play">أوقف</button>${slow}`:T.k?'<button type="button" class="pri" data-t="next">الخطوة التالية</button><button type="button" data-t="play">تلقائي</button>':'<button type="button" class="pri" data-t="play">شغّل العرض</button><button type="button" data-t="ready">الدائرة جاهزة</button>'}</div>`}
 else if(T.st===2&&!T.done){const si=stepInfo(m,T.k);cap.hidden=false;cap.innerHTML=`<b>${si.title}</b>`+(T.fb?`<span class="bad">${T.fb}</span>`:'')}
 /* على الموبايل: القراءة وزر التسجيل يبقيان فوق المنضدة، فلا يغيب الجهاز عن العين عند القياس */
 else if(T.st===4&&!T.fin&&m.lab){cap.hidden=false;cap.innerHTML=T.ask?`<span class="bad">تغيّرت قيمة «${T.ask}».</span><div class="pr"><button class="btn pri" data-t="ser">سلسلة جديدة</button><button class="btn" data-t="noser">ألغِ</button></div>`:`<b>${niceH(m.lab.do)}</b>`+(T.fb?`<span class="bad">${niceH(T.fb)}</span>`:`<div class="rdg"><b id="tuPX">—</b><b id="tuPY">—</b></div>`)+vq(m.lab)+`<div class="pr"><button type="button" class="pri" data-t="rec" id="tuPR">سجّل القراءة (${ar(Math.min(T.rows.length,m.lab.n))} من ${ar(m.lab.n)})</button></div>`}
 else if(T.st===4&&!T.fin&&m.obs&&T.obv>=0){const i=T.obv;cap.hidden=false;cap.innerHTML=`<span class="n ok">${T.ob[i]===1?'✓':ar(i+1)}</span><b>${niceH(m.obs[i].t)}</b><div class="pr"><button type="button" class="pri" data-t="obn">${T.ob.some(v=>!v)?'المهمة التالية':'إلى السؤال'}</button></div>`}
 else if(T.st===4&&!T.fin&&m.obs&&T.ob.some(v=>!v)){const i=T.ob.findIndex(v=>!v);cap.hidden=false;cap.innerHTML=`<span class="n">${ar(i+1)} من ${ar(m.obs.length)}</span><b>${niceH(task(m,i))}</b><div class="pr"><button type="button"${T.obr?' class="pri"':''} data-t="obs">أظهر النتيجة</button></div>`}
 else if(T.st===4&&!T.fin&&m.quiz&&labDone()){const q=m.quiz.find((_,i)=>!(T.qz[i]&&T.qz[i].ok))||m.quiz[0],qi=m.quiz.indexOf(q),pk=T.qz[qi];cap.hidden=false;cap.innerHTML=`<b>${niceH(q.q)}</b><div class="pr"><button type="button" class="pri" data-t="qz">الخيارات</button></div><div class="qz3">${q.o.map((o,oi)=>`<button type="button" data-t="ans" data-q="${qi}" data-o="${oi}"${pk&&!pk.ok&&pk.pick===oi?' class="no"':''}>${/[\u0600-\u06FF]/.test(o)?niceH(o):`<bdi dir="ltr">${subH(o)}</bdi>`}</button>`).join('')}</div>`}
 else if(T.st===4&&T.fin){const nx=B3.MS[B3.MS.indexOf(m)+1];cap.hidden=false;cap.innerHTML=`<b>الاستنتاج</b><span class="cn">${niceH((m.concl||'').replace(/^الاستنتاج:\s*/,''))}</span>`+(nx&&nx.sol.length?`<div class="pr"><button type="button" data-t="open" data-id="${nx.id}">التجربة التالية</button></div>`:'')}
 else cap.hidden=true;cap.classList.toggle('pin',T.st===4);{const tb=cap.querySelector(':scope>b');cap.classList.toggle('lng',!!tb&&tb.textContent.length>44)}
 mark();upd()}
function mark(){const m=B3.ms,need=T.st===2&&!T.done&&T.k<m.kit.length?m.kit[T.k][0]:null;document.querySelectorAll('#b3dock .dk').forEach(b=>b.classList.toggle('need',b.dataset.t===need));
 if(need&&!document.querySelector('#b3dock .dk.need')){const all=document.querySelector('#b3dock .lcats button');if(all)all.click()}}
const settling=()=>P.some(p=>(p.t==='am'||p.t==='vm')&&(p.rm?p.rms==null||p.rmsP==null||p.rms>1e-6&&ab(p.rms-p.rmsP)>.004*p.rms:!p.acg&&ab((p.t==='vm'?p.v:p.i)-p.avg)>.01*ab(p.avg)+1e-6));
function upd(){const m=B3.ms;if(T.st!==4||!m.lab||T.fin)return;const [x,y]=live(m.lab),a=$('tuX'),b=$('tuY');if(a)a.textContent=nf(x)+(m.lab.x.u?' '+m.lab.x.u:'');if(b)b.textContent=nf(y)+(m.lab.y.u?' '+m.lab.y.u:'');const px=$('tuPX'),py=$('tuPY');const h=(o,v)=>subH(o.n)+' = '+nf(v)+(o.u?' '+o.u:''),st=settling();if(px)px.innerHTML=h(m.lab.x,x);if(py){py.innerHTML=st&&!m.lab.x.n.startsWith('t')?subH(m.lab.y.n)+' <i>تستقر…</i>':h(m.lab.y,y);py.classList.toggle('wt',st)}if(b)b.classList.toggle('wt',st);if(!st&&T.fbS&&T.fb){T.fb=null;T.fbS=0;render()}}

/* ───── معرض التجارب ───── */
/* ───── فهرس واحد لكل التجارب: تجارب المنضدة ومحاكاة الدفتر تحت فصول الكتاب نفسها ───── */
const CHO=['تمهيد','الفصل 1','الفصل 2','الفصل 3','الفصل 4','الفصل 5','الفصل 6','الفصل 7','الفصل 8','الفصل 9'],
 CHT={'تمهيد':'تمهيد: القياس والدوائر الأساسية','الفصل 1':'الفصل 1: المتسعات','الفصل 2':'الفصل 2: الحث الكهرومغناطيسي','الفصل 3':'الفصل 3: التيار المتناوب','الفصل 4':'الفصل 4: الموجات الكهرومغناطيسية','الفصل 5':'الفصل 5: البصريات الفيزيائية','الفصل 6':'الفصل 6: الفيزياء الحديثة','الفصل 7':'الفصل 7: إلكترونيات الحالة الصلبة','الفصل 8':'الفصل 8: الأطياف الذرية والليزر','الفصل 9':'الفصل 9: الفيزياء النووية'},
 NBCH={c1:'الفصل 1',c2:'الفصل 2',c3:'الفصل 3',c4:'الفصل 4',c5:'الفصل 5',c6:'الفصل 6',c7:'الفصل 7',c8:'الفصل 8',c9:'الفصل 9'},
 /* تجربة الدفتر التي لها نظير على المنضدة تُعرض مرة واحدة: النظير يفتح إذا اشتغلت المنضدة، وإلا تفتح نسخة الدفتر */
 TWIN={circuit:'ohm',dielectric:'pcap',rc:'rc',magnet:'faraday',ring:'mutual',self:'neon',gen:'gen',react:'react',rlc:'rlc',diode:'diode'},
 AKA={young:'يونغ young شق مزدوج تداخل الضوء',compton:'كومبتون compton',ruth:'رذرفورد rutherford نواة',photo:'كهروضوئي photoelectric بلانك خلية',xray:'اشعة سينية x-ray اكس',spectra:'طيف هيدروجين بالمر بور',polar:'استقطاب مالوس malus',brewster:'بروستر brewster',diff:'حيود محزز شق',ripple:'حوض الموجات تداخل',mod:'تضمين am fm راديو',bjt:'ترانزستور transistor',eddy:'تيارات دوامة كبح',rod:'ساق منزلقة سكة',pendulum:'بندول',lens:'عدسة',trafo:'محولة transformer',rlc:'رنين',led:'led',filter:'تنعيم ترشيح',bridge:'قنطرة تقويم'};
const KEYS={ohm:'تيار فولطية ميل',react:'محث صرف ملف متناوب ممانعة',xc:'متسعة صرف متناوب ممانعة',rlz:'زاوية فرق الطور عامل القدرة متناوب ممانعة',rlc:'رنين متناوب ممانعة عامل القدرة تردد',rac:'مقاومة صرف متناوب اومية حمل',rlcs:'ممانعة زاوية فرق الطور عامل القدرة متجهات متوالية',rlcp:'متوازية ربط تواز متناوب متجهات',faraday:'فراداي لنز حث فيض',mutual:'حث متبادل',self:'حث ذاتي',neon:'نيون حث ذاتي',capser:'مكافئة شحنة',cappar:'مكافئة شحنة',pcap:'عازل سعة صفيحتين',series:'مكافئة توالي',parallel:'مكافئة توازي',emf:'مقاومة داخلية بطارية',trafo:'محولة لفات'};
const nz=s=>(s||'').replace(/[ً-ْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').toLowerCase();
function items(){const L=[],nb=typeof ORDER!=='undefined'?ORDER:[];
 for(const m of B3.MS)if(m.sol.length)L.push({k:m.id,ch:m.ch,n:m.n,law:m.law,b:1,off:!T.up,aka:AKA[m.id]});
 if(typeof LX!=='undefined'&&T.up)for(const m of LX.MS)L.push({k:'lx:'+m.id,ch:'الفصل 5',n:m.n+(m.id==='free'?' (مختبر الضوء)':''),law:m.law||'ركّب المصدر والشرائح والشقوق كما تشاء',lx:1,aka:{young:'يونغ young تداخل',slit:'حيود',grating:'محزز طيف',malus:'استقطاب مالوس malus',brew:'بروستر brewster',free:'بصريات ليزر'}[m.id]+' ليزر مختبر الضوء'});
 for(const e of nb){const tw=TWIN[e.id];if(tw&&T.up)continue;const dup=L.some(x=>x.lx&&nz(x.n)===nz(e.name));L.push({k:'nb:'+e.id,ch:NBCH[e.ch]||'تمهيد',n:e.name+(dup?' (نسخة مسطّحة للأجهزة الضعيفة)':''),law:e.law,aka:AKA[e.id]})}
 return T.up?L:L.filter(x=>!x.b||!Object.values(TWIN).includes(x.k))}
function card(x){const q=PR[x.k]||{},fin=x.b?q.l:0,beg=x.b?(q.w||q.g||q.s):q.v;
 return `<button class="gc${fin?' fin':''}" data-id="${x.k}" data-q="${nz(x.n+' '+(x.law||'')+' '+(x.aka||'')+' '+(CHT[x.ch]||'')+' '+(KEYS[x.k]||''))}"${x.off?' disabled':''}><b>${x.n}</b>${x.law?(/[=∝]/.test(x.law)?`<code dir="auto">${FX(x.law)}</code>`:`<small>${x.law}</small>`):''}<span class="gm"><i class="tg${x.b||x.lx?' b':''}">${x.off?'تحتاج المنضدة ثلاثية الأبعاد':x.lx?'مختبر الضوء ثلاثي الأبعاد':x.b?'منضدة ثلاثية الأبعاد':'محاكاة تفاعلية'}</i>${fin?`<span class="st ok">✓ ${q.s?stars(Math.min(q.s,q.q1===0?2:3)):''}</span>`:beg?'<span class="st">بدأتها</span>':''}</span></button>`}
function gallery(open){const g=$('tuGal');T.gal=!!open;document.documentElement.classList.toggle('galopen',!!open);if(!open){g.hidden=true;return}
 const L=items(),dn=L.filter(x=>x.b&&(PR[x.k]||{}).l).length,ls=PR._s&&T.up?B3.MS.find(m=>m.id===PR._s.id&&m.sol.length):null,lp=ls&&PR[ls.id]||{},prg=lp.w||lp.g||lp.s||lp.l||(lp.d&&(lp.d.rows||[]).length);
 g.innerHTML=`<div class="galin"><header><div><h2>ماذا تريد أن تجرّب؟</h2><p>${ar(L.length)} تجربة مرتّبة حسب فصول فيزياء السادس الإعدادي.${dn?` أتممتَ ${ar(dn)} منها.`:''}</p></div><button class="btn" data-g="x">إغلاق</button></header>
  <div class="galbar"><input id="galQ" type="search" placeholder="ابحث باسم التجربة أو الموضوع" aria-label="ابحث باسم التجربة أو الموضوع" autocomplete="off" enterkeyhint="search">${ls?(prg?`<button class="btn pri" data-g="cont">تابع تجربتك: ${ls.n}</button>`:`<button class="btn pri" data-id="ohm">ابدأ من هنا: قانون أوم</button>`):''}${T.up?'<button class="btn" data-id="free">التركيب الحرّ</button>':''}</div>`+
  CHO.map(c=>{const S=L.filter(x=>x.ch===c);return S.length?`<section><h3>${CHT[c]}</h3><div class="galgrid">${S.map(card).join('')}</div></section>`:''}).join('')+'<p class="galno" id="galNo" hidden>لا توجد تجربة بهذا الاسم. جرّب كلمة من عنوان الفصل، مثل: متسعة، حث، رنين، ضوء. أو ركّبها بنفسك في «التركيب الحرّ».</p></div>';
 g.hidden=false;g.scrollTop=0;{const lx=document.getElementById('lx'),id=lx&&!lx.hidden&&typeof LX!=='undefined'?'lx:'+LX.S.ms.id:B3.ms&&B3.ms.id,c=!FIRST&&id&&g.querySelector(`[data-id="${id}"]`);if(c){c.classList.add('now');const s=c.closest('section'),bar=g.querySelector('.galbar');if(s&&s.previousElementSibling&&s.previousElementSibling.tagName==='SECTION')g.scrollTop=Math.max(0,s.offsetTop-(bar?bar.offsetHeight:0)-8)}}const q=$('galQ');q.addEventListener('input',()=>{const s=nz(q.value.trim());let n=0;g.querySelectorAll('section').forEach(sec=>{let k=0;sec.querySelectorAll('.gc').forEach(c=>{const on=!s||c.dataset.q.includes(s);c.hidden=!on;if(on)k++});sec.hidden=!k;n+=k});$('galNo').hidden=n>0})}
function open(id,st){if(id.startsWith('lx:')){gallery(false);pr(id).v=1;store();return openLight(id.slice(3))}if(id.startsWith('nb:')){gallery(false);pr(id).v=1;store();const m2=document.getElementById('m2');if(m2)m2.click();if(typeof go==='function')go(id.slice(3));return}
 const m=B3.MS.find(x=>x.id===id);if(!m||!T.up)return;gallery(false);if($('b3').hidden){const m3=document.getElementById('m3');if(m3)m3.click()}T.busy++;B3.load(m,false);T.busy--;T.back=1;enter(st||SG[m.id]||first(m));if(!m.sol.length){const o=savedC(m);if(o){bring(o);if(typeof SH!=='undefined'&&SH)SH.tell('رجعت دائرتك كما تركتها','كل تركيب حرّ يُحفظ وحده على هذا الجهاز.',SH.B('empty','منضدة فارغة'))}}if(innerWidth<=860)$('b3').scrollIntoView({block:'start'})}

/* ───── الربط مع المنضدة ───── */
HK.saved=()=>keepC();
HK.ui=()=>{if(T.busy)return;const m=B3.ms;if(T.off){T.st=0;T.id=m.id;A.lock=false;A.ghost=null;return render()}if(m.id!==T.id){A.lock=false;A.ghost=null;const s=PR._s&&PR._s.id===m.id?PR._s.st:null;T.busy++;if(!m.sol.length){T.id=m.id;T.st=0}else if(W.length&&match(m).ok)enter(4,true);else if(s>=3)enter(s,true);else enter(s||first(m));T.busy--}render()};
HK.change=()=>{if(T.busy)return;keepC();if(T.st===1&&(P.length!==Math.min(T.k,B3.ms.kit.length)||W.length!==Math.max(0,T.k-B3.ms.kit.length)))setTo(B3.ms,T.k);else if(T.st===2)gChange();else if(T.st===3)T.dirty=1};
/* أثناء التركيب لا نزحم الطالب بملاحظة «الدائرة مفتوحة»: تبقى الأخطاء الكهربائية الحقيقية فقط */
HK.notes=o=>(T.st===1||T.st===2&&!T.done||T.st===3&&!T.done)?o.filter((n,i)=>n[0]==='err'||n[0]==='warn'||(T.st===3&&i===0)):o;
HK.verdict=v=>{const m=B3.ms;if(!T.st)return v;if(T.st===1)return null;if(T.st===2)return T.done?v:null;
 if(T.st===3&&!T.done)return ['info','ركّب الدائرة من المخطط. سأنبّهك هنا إلى الأخطاء الكهربائية فقط (قصر، مقياس معكوس، قطعة محترقة).'];return v};
function tick(){if(!B3.ms||$('b3').hidden)return;const t=performance.now(),m=B3.ms;
 if(T.st===1){if(T.play&&t-T.nt>pace())wNext();if(A.ghost&&t>T.gt)A.ghost=null}
 else if(T.st===2){aim();mark()}
 else if(T.st===3&&T.dirty){T.dirty=0;sCheck()}
 if(T.st===4&&AC_ID.test(m.id))acUpd();
 if(T.st===4&&!T.fin){upd();if(T.rr){T.rr=0;saveD();render()}}}
/* المشاهدات تُفحص في كل إطار حتى لا تفوت نبضة قصيرة (ركلة كلفانوميتر، وميض) */
/* المهمة الحالية تُفحص كل إطار. إذا تحققت يضيء زر «أظهر النتيجة»، فيسأل الأستاذ صفه أولاً ثم يكشفها */
HK.frame=()=>{const m=B3.ms;if(T.st!==4||T.fin||!m||m.lab||!m.obs)return;const now=performance.now(),cur=T.ob.findIndex(v=>!v);if(T.obK!==m.id+cur){T.obK=m.id+cur;T.obT=now;T.obr=0}
 m.obs.forEach((o,i)=>{if(T.ob[i]===1)return;let ok=false;try{ok=!!o.ok(T.os)}catch(_){}if(!ok)return;if(T.ob[i]===2){T.ob[i]=1;T.rr=1}else if(i===cur&&!T.obr&&now-T.obT>500){T.obr=1;T.rr=1}})};
/* الفهرس يعمل حتى لو لم تشتغل المنضدة (بلا WebGL): يُربط مرة واحدة */
function boot(){if(T.bt)return;T.bt=1;const g=$('tuGal');if(!g)return;
 g.addEventListener('click',e=>{const c=e.target.closest('[data-id]');if(c)return open(c.dataset.id);const x=e.target.closest('[data-g]');if(x){gallery(false);if(x.dataset.g==='cont'&&$('b3').hidden){const m3=document.getElementById('m3');if(m3)m3.click()}}});
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&T.gal)gallery(false)});const a=document.getElementById('allx');if(a)a.addEventListener('click',()=>gallery(true))}
function init(){const b=$('tuBody');if(!b)return;T.up=1;boot();A.bindVars(b);A.bindVars($('tuCap'));
 b.addEventListener('click',e=>{const x=e.target.closest('[data-t]');if(x)act(x)});$('b3acts').addEventListener('click',e=>{const x=e.target.closest('[data-t]');if(x)act(x)});
 $('tuStep').addEventListener('click',e=>{const x=e.target.closest('[data-s]');if(x)enter(+x.dataset.s,+x.dataset.s===4)});
 $('tuCap').addEventListener('click',e=>{const x=e.target.closest('[data-t]');if(x)act(x)});
 $('tuOpen').addEventListener('click',()=>gallery(true));

 setInterval(tick,250);
 /* رابط يفتح تجربة بعينها: لا نغطيها بالفهرس */if(FIRST&&!(typeof H0!=='undefined'&&(/^(lx|b)-\w+$/.test(H0)||EX[H0])))gallery(true)}
function exportRows(){const m=B3.ms,L=m&&m.lab;if(!L)return;const series=[...(T.old||[]),T.rows],head=a=>a.n+(a.u?' ('+a.u+')':''),rows=[['السلسلة',head(L.x),head(L.y)]];series.forEach((set,i)=>set.forEach(([x,y])=>rows.push([i+1,x,y])));if(rows.length===1)return;const q=v=>'"'+String(v).replace(/"/g,'""')+'"',csv=rows.map(r=>r.map(q).join(',')).join('\r\n'),a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));a.download=m.id+'.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
HK.restored=()=>{if(T.st===4){T.selr=-1;render()}else if(T.st===3)T.dirty=1};
function act(x){const t=x.dataset.t;T.fb=t==='rec'||t==='ser'||t==='hint'?T.fb:null;
 if(t==='csv')return exportRows();
 if(t==='play'){T.play=!T.play;if(T.play){T.nt=0;if(T.k>=NS(B3.ms)){setTo(B3.ms,0);T.k=0}}render()}
 else if(t==='flux')FLX.set(!FLX.on);else if(t==='slow'){SLOW=SLOW?0:1;try{localStorage.setItem('lab:slow',SLOW)}catch(_){}render()}else if(t==='acv'){ACV=ACV?0:1;acT=0;acUpd()}else if(t==='ready')enter(4);else if(t==='obs'){const i=T.ob.findIndex(v=>!v);if(i>=0){T.ob[i]=T.obr?1:2;T.obv=i;T.obr=0;saveD();render()}}else if(t==='obn'){T.obv=-1;render();if(!T.ob.some(v=>!v)&&typeof SH!=='undefined'&&SH&&SH.open&&!(document.documentElement.classList.contains('room2')&&matchMedia('(min-width:1000px) and (min-height:560px)').matches))SH.open('les')}else if(t==='qz'){if(typeof SH!=='undefined'&&SH&&SH.open)SH.open('les');const q=document.querySelector('.tuq');if(q)q.scrollIntoView({block:'nearest'})}else if(t==='next'){T.play=0;wNext()}else if(t==='prev')wPrev();else if(t==='again')enter(1);
 else if(t==='go'){if(x.dataset.m)T.redoM=1;enter(+x.dataset.s,!!x.dataset.k);T.redoM=0}else if(t==='auto')gAuto();else if(t==='hint')sHint();else if(t==='sch'){T.sch=!T.sch;render()}
 else if(t==='rec')rec();else if(t==='ser')rec(1);else if(t==='noser'){T.ask=null;render()}else if(t==='row')selRow(+x.dataset.i);else if(t==='redo'){delete pr(B3.ms.id).d;store();enter(4,true)}
 else if(t==='del'){T.rows.splice(+x.dataset.i,1);T.selr=-1;if(!T.rows.length)T.sig=null;saveD();render()}else if(t==='clr'){T.rows=[];T.old=[];T.sig=null;T.selr=-1;T.ask=null;saveD();render()}
 else if(t==='ans')answer(+x.dataset.q,+x.dataset.o);else if(t==='open')open(x.dataset.id);else if(t==='gal')gallery(true)}
function leave(){T.st=0;T.id=B3.ms.id;T.play=0;T.fin=0;A.lock=false;A.ghost=null;A.hint([],0);A.ui3()}
return {init,boot,saved:m=>savedC(m),put:(m,o)=>{try{box(m).setItem(CK(m.id),JSON.stringify(o))}catch(_){}},items,open,enter,leave,gallery,match,schem,route,rout,tick,frame:()=>HK.frame(),get T(){return T},get PR(){return PR},steps:m=>[...Array(NS(m)).keys()].map(k=>stepInfo(m,k)),auto:gAuto,next:wNext,rec,answer,reset(){PR={};store()}}
})();
