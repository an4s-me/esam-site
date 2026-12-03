/* المعلّم: يعلّم تركيب أي تجربة على أربع مراحل
   ١ شاهد (يركّبها أمامك ويشرح السبب) ← ٢ ركّب معي (إرشاد عند كل قطعة وسلك) ← ٣ ركّب وحدك (من المخطط فقط)
   ← ٤ قِس واستنتج (جدول قراءات، خط ملاءمة، مقارنة بالنظري، سؤال).
   الخطوات والمخطط والفحص البنيوي كلها تُولَّد من kit و sol لكل تجربة، فتعمل مع أي تجربة تُضاف. */
const TU=(()=>{
if(typeof B3==='undefined'||!B3.api)return null;
const A=B3.api,{TY,ICON,HK}=A,P=B3.parts,W=B3.wires,$=i=>document.getElementById(i),PI=Math.PI,ab=Math.abs;
let PR={};try{PR=JSON.parse(localStorage.getItem('b3:prog')||'{}')||{}}catch(_){}
const store=()=>{try{localStorage.setItem('b3:prog',JSON.stringify(PR))}catch(_){}},pr=id=>PR[id]||(PR[id]={});
const FIRST=!PR._s;
const T={id:null,st:0,k:0,play:0,nt:0,err:0,hint:0,asst:0,rows:[],ob:[],os:{},qz:{},fb:null,busy:0,sch:true,done:0,fin:0,mt:null,dirty:0,gt:0,gal:false};
const STG=[null,['شاهد','الأستاذ يركّبها أمامك'],['ركّب معي','إرشاد عند كل خطوة'],['ركّب وحدك','من المخطط فقط'],['قِس واستنتج','القراءات والقانون']],DG='٠١٢٣٤٥٦٧٨٩',ar=n=>String(n).replace(/\d/g,d=>DG[d]);
const ROLE={bat:'مصدر القوة الدافعة: يدفع الشحنات في الدائرة من قطبه الموجب (الأحمر) إلى السالب.',psu:'مجهّز قدرة مستمر: يعمل كالبطارية لكن نغيّر فولطيته بخطوات صغيرة.',ac:'مصدر متناوب: فولطيته تنعكس دورياً بالتردد الذي نختاره.',gen:'المولّد: يحوّل الدوران إلى قوة دافعة متناوبة.',
 sw:'المفتاح: يفتح المسار ويغلقه، فنتحكم بلحظة مرور التيار.',am:'الأميتر يقيس التيار، لذلك مكانه في مسار التيار نفسه (على التوالي).',vm:'الفولطميتر يقيس فرق الجهد بين نقطتين، لذلك يُربط على طرفي العنصر (على التوازي).',gal:'الكلفانوميتر يكشف التيارات الصغيرة جداً واتجاهها.',
 res:'المقاومة: الحِمل الذي نقيس عليه، وهي التي تحدد مقدار التيار.',rheo:'الريوستات: مقاومة متغيرة نتحكم بها بمقدار التيار.',cap:'المتسعة: تخزن الشحنة والطاقة الكهربائية بين صفيحتيها.',pcap:'متسعة ذات صفيحتين: نغيّر البعد بين صفيحتيها ونوع العازل.',
 ind:'الملف: يولّد مجالاً مغناطيسياً عند مرور التيار ويعاكس تغيّره.',lamp:'المصباح: حِمل نرى به مرور التيار وشدته.',led:'الثنائي الضوئي: يضيء عند مرور تيار أمامي صغير.',neon:'مصباح النيون: لا يتوهج إلا إذا تجاوزت الفولطية عليه نحو 80 V.',
 dio:'الثنائي البلوري: يمرّر التيار باتجاه واحد، من طرفه الأحمر (الأنود) إلى الأسود (الكاثود).',fuse:'الفيوز: سلك رفيع ينصهر ويقطع الدائرة إذا تجاوز التيار حدّه.',motor:'المحرك: يحوّل الطاقة الكهربائية إلى دوران.',
 mag:'الساق المغناطيسية: مصدر الفيض الذي نغيّره بتحريكها.',compass:'البوصلة: إبرتها تكشف اتجاه المجال المغناطيسي.',core:'القلب الحديدي المغلق: يجمع الفيض ويمرّره كله تقريباً خلال الملفين.'};

/* ───── خطوات التركيب ───── */
const NS=m=>m.kit.length+m.sol.length;
const DEF={bat:['البطارية',1],psu:['مجهّز القدرة',0],ac:['المصدر المتناوب',0],gen:['المولّد',0],res:['المقاومة',1],rheo:['الريوستات',0],cap:['المتسعة',1],pcap:['المتسعة اللوحية',1],ind:['الملف',0],lamp:['المصباح',0],led:['الثنائي الضوئي',0],neon:['مصباح النيون',0],sw:['المفتاح',0],dio:['الثنائي',0],fuse:['الفيوز',0],am:['الأميتر',0],vm:['الفولطميتر',0],gal:['الكلفانوميتر',0],mag:['الساق المغناطيسية',1],compass:['البوصلة',1],motor:['المحرك',0],core:['القلب الحديدي',0]},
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
function schem(m,o={}){const S=34,K=m.kit,pos=K.map(k=>({x:k[1],z:k[2],r:(k[3]&&k[3].rot)||0,t:k[0]})),xs=pos.map(p=>p.x),zs=pos.map(p=>p.z);
 const x0=Math.min(...xs)-1.7,x1=Math.max(...xs)+1.7,z0=Math.min(...zs)-1.15,z1=Math.max(...zs)+1.5,Wd=(x1-x0)*S,H=(z1-z0)*S;
 const tp=(i,t)=>{const p=pos[i],s=t?1:-1;return [+((p.x+s*.8*Math.cos(p.r)-x0)*S).toFixed(1),+((p.z-s*.8*Math.sin(p.r)-z0)*S).toFixed(1)]};
 const np=o.parts==null?K.length:o.parts,nw=o.wires==null?m.sol.length:o.wires,cnt={};let h=`<svg viewBox="0 0 ${Wd.toFixed(0)} ${H.toFixed(0)}" class="sch${o.mini?' mini':''}" role="img" aria-label="مخطط الدائرة">`;
 m.sol.forEach((w,j)=>{const a=tp(w[0],w[1]),b=tp(w[2],w[3]),c=j<nw?'on':j===o.next?'nx':'off',dx=ab(a[0]-b[0]),dy=ab(a[1]-b[1]),q=(j%3-1)*5;let d;
  const btw=pos.some((p,i)=>i!==w[0]&&i!==w[2]&&!TY[p.t].noterm&&ab((p.z-z0)*S-a[1])<.6*S&&(p.x-x0)*S>Math.min(a[0],b[0])+4&&(p.x-x0)*S<Math.max(a[0],b[0])-4);
  if(dy<3)d=!btw?`M${a[0]} ${a[1]}H${b[0]}`:`M${a[0]} ${a[1]}V${(a[1]+1.05*S+q+5).toFixed(1)}H${b[0]}V${b[1]}`;
  else if(dx<3)d=`M${a[0]} ${a[1]}V${b[1]}`;else{const ym=((a[1]+b[1])/2+q).toFixed(1);d=`M${a[0]} ${a[1]}V${ym}H${b[0]}V${b[1]}`}
  h+=`<path class="swr ${c}" d="${d}"/>`;if(j<nw||j===o.next)for(const e of[a,b]){const k=e.join();cnt[k]=(cnt[k]||0)+1}});
 for(const k in cnt)if(cnt[k]>1){const e=k.split(',');h+=`<circle class="sdot" cx="${e[0]}" cy="${e[1]}" r="3.2"/>`}
 pos.forEach((p,i)=>{const cx=((p.x-x0)*S).toFixed(1),cy=((p.z-z0)*S).toFixed(1),c=i<np?'on':i===o.nextP?'nx':'off',pl=TY[p.t].pol;
  h+=`<g class="spt ${c}" transform="translate(${cx} ${cy}) rotate(${(-p.r*180/PI).toFixed(0)}) scale(${(.8*S/18).toFixed(3)}) translate(-20 -12)"><rect class="spb" x="7" y="3" width="26" height="18"/>${ICON[p.t]||'<rect x="8" y="6" width="24" height="12" rx="2"/>'}${pl&&!o.mini?'<text class="spl" x="5" y="7">+</text>':''}</g>`});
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
 rec(0);best=best||{wok:0,bad:0,mw:0,asg:{},fl:{}};const core=K.some(k=>k[0]==='core'),cOk=!core||A.CPL.some(c=>c.core)||P.filter(p=>p.t==='ind').length<2;
 return Object.assign(best,{ok:!miss.length&&best.wok===m.sol.length&&best.bad===0,have,need:n,wn:m.sol.length,miss,cOk})}
const bt=(mt,i,t)=>({p:mt.asg[i],i:mt.fl[i]?1-t:t});

/* ───── المنضدة: بناء جزئي حتى الخطوة k ───── */
const putPart=(m,i)=>{const k=m.kit[i];return B3.add(k[0],k[1],k[2],k[3])},putWire=(m,j)=>{const s=m.sol[j];return B3.addWire({p:P[s[0]],i:s[1]},{p:P[s[2]],i:s[3]})};
function setTo(m,k){T.busy++;A.clear();const K=m.kit.length;for(let i=0;i<Math.min(k,K);i++)putPart(m,i);for(let j=0;j<k-K;j++)putWire(m,j);A.hist.length=0;A.kick();A.panel();A.commit();T.busy--}
const first=m=>{const p=PR[m.id]||{};return !p.w?1:!p.g?2:!p.s?3:4};

function enter(s,keepBench){const m=B3.ms;T.id=m.id;T.st=m.sol.length?s:0;T.k=0;T.play=0;T.err=0;T.hint=0;T.asst=0;T.fb=null;T.done=0;T.fin=0;T.mt=null;A.ghost=null;A.hint([],0);A.lock=false;
 if(T.st===1){setTo(m,0);A.lock=true}
 else if(T.st===2)setTo(m,0);
 else if(T.st===3){if(!keepBench)setTo(m,0);T.dirty=1}
 else if(T.st===4){if(!keepBench||!match(m).ok){T.busy++;B3.load(m,true);T.busy--}T.rows=[];T.ob=(m.obs||[]).map(()=>0);T.os={};T.qz={}}
 PR._s={id:m.id,st:T.st};store();if(T.st&&T.st<4)B3.setTab('exp');aim();render();A.notes3()}
function aim(){const m=B3.ms;A.ghost=null;if(T.st===2&&!T.done){const K=m.kit.length;if(T.k<K){const k=m.kit[T.k];A.ghost={x:k[1],z:k[2],rot:(k[3]&&k[3].rot)||0}}else{const s=m.sol[T.k-K];if(s&&P[s[0]]&&P[s[2]])A.hint([{p:P[s[0]],i:s[1]},{p:P[s[2]],i:s[3]}],2)}}}

/* ───── ١ شاهد ───── */
function wNext(){const m=B3.ms,N=NS(m),K=m.kit.length;if(T.k>=N)return;T.busy++;
 if(T.k<K){const p=putPart(m,T.k);A.ghost={x:p.tx,z:p.tz,rot:p.rot};T.gt=performance.now()+1500}else{const s=m.sol[T.k-K];putWire(m,T.k-K);A.hint([{p:P[s[0]],i:s[1]},{p:P[s[2]],i:s[3]}],2.6)}
 T.k++;A.kick();A.commit();T.busy--;T.nt=performance.now();if(T.k>=N){T.play=0;pr(m.id).w=1;store()}render();A.notes3()}
function wPrev(){if(T.k>0){T.k--;T.play=0;setTo(B3.ms,T.k);render();A.notes3()}}

/* ───── ٢ ركّب معي ───── */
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
    :`هذا السلك يربط بين ${kn(m,ia)} و${kn(m,ib)}، وليس هذا المطلوب الآن. صِل الطرفين المضيئين.`;A.delWire(w);A.setSel(null);A.commit()}
  T.busy--}
 else if(P.length!==np||W.length!==nw){setTo(m,T.k);T.fb='أرجعتُ المنضدة إلى آخر خطوة صحيحة لنكمل منها.'}
 gDone();aim();render();A.notes3()}
function gAuto(){const m=B3.ms,K=m.kit.length;if(T.k>=NS(m))return;T.busy++;if(T.k<K)putPart(m,T.k);else putWire(m,T.k-K);T.k++;T.asst++;T.fb=null;A.kick();A.panel();A.commit();T.busy--;gDone();aim();render();A.notes3()}

/* ───── ٣ ركّب وحدك ───── */
function sCheck(){const m=B3.ms;T.mt=match(m);if(T.mt.ok&&!T.done){T.done=1;T.busy++;m.kit.forEach((k,i)=>{const p=T.mt.asg[i];if(p&&k[3])for(const q in k[3])if(q!=='rot')p[q]=k[3][q]});if(m.real)A.ideal=false;A.kick();A.panel();A.commit();T.busy--;
  const st=T.hint===0?3:T.hint<=2?2:1,q=pr(m.id);q.s=Math.max(q.s||0,st);T.stars=st;store();A.hint([],0)}
 render();A.notes3()}
function sHint(){const m=B3.ms,mt=T.mt=match(m);T.hint++;
 if(mt.miss.length)T.fb='ينقص المنضدة: '+mt.miss.join('، ')+'.';
 else if(mt.bad&&mt.bp){const b=mt.bp;T.fb=`توصيلة في غير مكانها: ${tnm(m,b[0],b[1])} موصول كهربائياً مع ${tnm(m,b[2],b[3])}، وهما في المخطط غير متصلين مباشرة. الطرفان مضيئان: ارفع السلك الخطأ بينهما.`;A.hint([bt(mt,b[0],b[1]),bt(mt,b[2],b[3])],6)}
 else if(mt.mw>=0&&mt.wok<mt.wn){const s=m.sol[mt.mw];T.fb=`ينقص: ${stepInfo(m,m.kit.length+mt.mw).title}.`;if(mt.asg[s[0]]&&mt.asg[s[2]])A.hint([bt(mt,s[0],s[1]),bt(mt,s[2],s[3])],6)}
 else T.fb='التوصيل مطابق للمخطط.';render()}

/* ───── ٤ قِس واستنتج ───── */
const nf=v=>{if(!isFinite(v))return '—';const a=ab(v);return a===0?'0':a>=1000?v.toFixed(0):a>=100?v.toFixed(1):a>=10?v.toFixed(2):a>=.1?v.toFixed(3):a>=.001?v.toFixed(4):v.toExponential(2)};
function fitOf(L,D){if(!L.fit||D.length<2)return null;const n=D.length;let sx=0,sy=0,sxx=0,sxy=0;for(const [x,y] of D){sx+=x;sy+=y;sxx+=x*x;sxy+=x*y}let m,c=0;
 if(L.fit==='org')m=sxy/sxx;else{const d=n*sxx-sx*sx;if(ab(d)<1e-12)return null;m=(n*sxy-sx*sy)/d;c=(sy-m*sx)/n}
 const my=sy/n;let sr=0,stt=0;for(const [x,y] of D){sr+=(y-m*x-c)**2;stt+=(y-my)**2}return {m,c,r2:stt>0?1-sr/stt:1}}
function chart(L,D,f){const Wd=320,H=188,l=44,r=12,t=10,b=34,xs=D.map(d=>d[0]),ys=D.map(d=>d[1]);let x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
 if(L.fit==='org'||x0>0&&x0<.35*x1)x0=0;if(L.fit==='org'||y0>0&&y0<.35*y1)y0=0;if(x1===x0)x1=x0+1;if(y1===y0)y1=y0+1;const px=(x1-x0)*.07,py=(y1-y0)*.1;x1+=px;y1+=py;if(x0!==0)x0-=px;if(y0!==0)y0-=py;
 const X=x=>l+(x-x0)/(x1-x0)*(Wd-l-r),Y=y=>H-b-(y-y0)/(y1-y0)*(H-t-b);let h=`<svg viewBox="0 0 ${Wd} ${H}" class="tuchart" role="img" aria-label="الرسم البياني">`;
 for(let i=0;i<=4;i++){const gx=x0+(x1-x0)*i/4,gy=y0+(y1-y0)*i/4;h+=`<path class="gr" d="M${X(gx).toFixed(1)} ${t}V${H-b}M${l} ${Y(gy).toFixed(1)}H${Wd-r}"/><text class="tk" x="${X(gx).toFixed(1)}" y="${H-b+13}" text-anchor="middle">${+gx.toPrecision(3)}</text><text class="tk" x="${l-5}" y="${(Y(gy)+3.5).toFixed(1)}" text-anchor="end">${+gy.toPrecision(3)}</text>`}
 h+=`<path class="ax" d="M${l} ${t}V${H-b}H${Wd-r}"/><text class="al" x="${(l+Wd-r)/2}" y="${H-4}" text-anchor="middle">${L.x.n}${L.x.u?' ('+L.x.u+')':''}</text><text class="al" transform="translate(11 ${(t+H-b)/2}) rotate(-90)" text-anchor="middle">${L.y.n}${L.y.u?' ('+L.y.u+')':''}</text>`;
 if(f){const a=[x0,f.m*x0+f.c],c=[x1,f.m*x1+f.c];h+=`<path class="ft" d="M${X(a[0]).toFixed(1)} ${Y(a[1]).toFixed(1)}L${X(c[0]).toFixed(1)} ${Y(c[1]).toFixed(1)}"/>`}
 else if(D.length>1){const s=D.slice().sort((p,q)=>p[0]-q[0]);h+=`<path class="cv" d="M${s.map(p=>X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join('L')}"/>`}
 for(const d of D)h+=`<circle class="pt" cx="${X(d[0]).toFixed(1)}" cy="${Y(d[1]).toFixed(1)}" r="4"/>`;return h+'</svg>'}
const vpart=L=>L.vary?A.all(L.vary[0])[L.vary[2]||0]:null;
function live(L){let x=NaN,y=NaN;try{x=L.x.get();y=L.y.get()}catch(_){}return [x,y]}
function rec(){const L=B3.ms.lab,[x,y]=live(L);if(!isFinite(x)||!isFinite(y)){T.fb='لا توجد قراءة صالحة الآن: تأكد أن الدائرة تعمل وأن المقاييس تقرأ.';return render()}
 const dx=L.dx!=null?L.dx:Math.max(1e-9,.03*Math.max(ab(x),...T.rows.map(r=>ab(r[0]))));if(T.rows.some(r=>ab(r[0]-x)<dx)){T.fb='هذه القراءة قريبة جداً من قراءة مسجَّلة. غيّر المتغيّر أولاً ثم سجّل.';return render()}
 T.rows.push([x,y]);T.fb=null;render()}
function labDone(){const m=B3.ms;return m.lab?T.rows.length>=m.lab.n:(m.obs||[]).every((_,i)=>T.ob[i])}
function answer(qi,oi){const q=B3.ms.quiz[qi];if(T.qz[qi]&&T.qz[qi].ok)return;T.qz[qi]={pick:oi,ok:oi===q.a,tries:((T.qz[qi]||{}).tries||0)+1};
 if(B3.ms.quiz.every((_,i)=>T.qz[i]&&T.qz[i].ok)){T.fin=1;pr(B3.ms.id).l=1;store()}render()}

/* ───── الواجهة ───── */
const stars=n=>`<span class="stars" aria-label="${n} من 3">${[1,2,3].map(i=>`<i class="${i<=n?'on':''}">★</i>`).join('')}</span>`;
const fbH=()=>T.fb?`<p class="tufb" role="alert">${T.fb}</p>`:'';
const now=(t,w,c='')=>`<div class="tunow ${c}"><b>${t}</b>${w?`<span>${w}</span>`:''}</div>`;
const prog=(k,n)=>`<div class="tuprog" style="--p:${n?k/n:0}"><i></i><span>${ar(k)} / ${ar(n)}</span></div>`;
function body(){const m=B3.ms,N=NS(m),K=m.kit.length,np=Math.min(T.k,K),nw=Math.max(0,T.k-K);
 if(T.st===1){const si=T.k?stepInfo(m,T.k-1):null,end=T.k>=N;
  return `<p class="tugoal">${m.goal}</p>`+schem(m,{parts:np,wires:nw})+(end?now('اكتمل التركيب: هذه هي الدائرة كاملة.','راجع المخطط، ثم ركّبها أنت بإرشادي.','ok'):si?now(si.title,si.why):now('شاهد كيف تُركَّب هذه التجربة.','في كل خطوة أضع قطعة أو سلكاً وأقول لك لماذا.'))+prog(T.k,N)}
 if(T.st===2){if(T.done)return schem(m)+now('ركّبتَ الدائرة كاملة.',T.err||T.asst?`أخطاء صُحّحت: ${ar(T.err)}، وخطوات نفّذتُها عنك: ${ar(T.asst)}. المرة القادمة بلا إرشاد.`:'بلا أي خطأ. المرة القادمة بلا إرشاد: من المخطط فقط.','ok');
  const si=stepInfo(m,T.k);return schem(m,{parts:np,wires:nw,next:si.w,nextP:si.p})+now(si.title,si.why,'act')+(si.p!=null?'<p class="tutip">اسحب القطعة المضيئة من الصندوق وأفلتها على المنضدة.</p>':'<p class="tutip">اسحب من أحد الطرفين المضيئين إلى الآخر، أو انقر الأول ثم الثاني.</p>')+fbH()+prog(T.k,N)}
 if(T.st===3){const mt=T.mt||{have:0,need:K,wok:0,wn:m.sol.length,bad:0};
  if(T.done)return schem(m)+`<div class="tuwin"><b>دائرتك تطابق المخطط</b>${stars(T.stars||1)}<span>${T.hint?`استعملتَ التلميح ${ar(T.hint)} مرة.`:'بلا أي تلميح.'} ضبطتُ قيم القطع على قيم التجربة.</span></div>`;
  return '<p class="tugoal">ركّب الدائرة بنفسك: اختر القطع من الصندوق وصِلها كما في المخطط. لا إرشاد هذه المرة.</p>'+(T.sch?schem(m):'')+`<div class="tumeter"><div><span>القطع</span><b>${ar(mt.have)} / ${ar(mt.need)}</b></div><div><span>التوصيلات الصحيحة</span><b>${ar(mt.wok)} / ${ar(mt.wn)}</b></div>${mt.bad?`<div class="bad"><span>في غير مكانها</span><b>${ar(Math.max(1,Math.round(mt.bad/2)))}</b></div>`:''}</div>`+fbH()}
 if(T.st===4){if(T.fin){const q=PR[m.id]||{},i=B3.MS.indexOf(m),nx=B3.MS[i+1];return `<div class="tuwin big"><b>أتممتَ التجربة</b>${stars(q.s||0)}<span>${m.concl||''}</span>${m.law?`<p class="lawbig" dir="auto">${m.law}</p>`:''}</div>`+(nx&&nx.sol.length?`<p class="tutip">التجربة التالية: ${nx.n}</p>`:'')}
  const L=m.lab;let h='';
  if(L){const D=T.rows,f=fitOf(L,D),vp=vpart(L),full=D.length>=L.n;
   h+=`<p class="tugoal">${L.do}</p>`+(vp?`<div class="tuvary">${A.vrow(vp,L.vary[1])}</div>`:'')+`<div class="tulive"><div><span>${L.x.n}</span><b id="tuX" dir="ltr">—</b></div><div><span>${L.y.n}</span><b id="tuY" dir="ltr">—</b></div><button class="btn pri" data-t="rec">سجّل القراءة</button></div>`+fbH();
   if(D.length){h+=`<table class="tutbl"><thead><tr><th>#</th><th dir="ltr">${L.x.n}${L.x.u?' ('+L.x.u+')':''}</th><th dir="ltr">${L.y.n}${L.y.u?' ('+L.y.u+')':''}</th><th></th></tr></thead><tbody>`+D.map((d,i)=>`<tr><td>${ar(i+1)}</td><td dir="ltr">${nf(d[0])}</td><td dir="ltr">${nf(d[1])}</td><td><button class="tux" data-t="del" data-i="${i}" aria-label="احذف القراءة ${i+1}">×</button></td></tr>`).join('')+'</tbody></table>'}
   h+=prog(Math.min(D.length,L.n),L.n);if(D.length>1)h+=chart(L,D,f);
   if(full){let rs=[];try{rs=L.res(f||{},D)}catch(_){}
    h+='<div class="tures">'+(f?`<p class="eq" dir="ltr">${L.y.n} = ${nf(f.m)} · ${L.x.n}${L.fit==='lin'?(f.c<0?' − ':' + ')+nf(ab(f.c)):''}   (R² = ${f.r2.toFixed(4)})</p>`:'')+rs.map(r=>{const d=r.th?ab(r.v-r.th)/ab(r.th)*100:null,c=d==null?'':d<=5?'ok':d<=15?'warn':'err';return `<div class="rr ${c}"><span>${r.n}</span><b dir="ltr">${nf(r.v)} ${r.u}</b>${r.th!=null?`<small>${r.tn||'النظري'}: <span dir="ltr">${nf(r.th)} ${r.u}</span> · الفرق ${d.toFixed(1)}%${c==='err'?' · راجع قراءاتك':''}</small>`:''}</div>`}).join('')+(L.note?`<p class="tutip">${L.note}</p>`:'')+(rs.some(r=>r.th!=null)?'<p class="tutip">فرق صغير عن القيمة النظرية طبيعي في أي قياس: سببه دقة تدريج المقاييس.</p>':'')+'</div>'}}
  else{h+='<p class="tugoal">نفّذ التجربة على المنضدة. كل مشاهدة تتحقق تُؤشَّر تلقائياً.</p><ul class="tuobs">'+(m.obs||[]).map((o,i)=>`<li class="${T.ob[i]?'on':''}"><i>${T.ob[i]?'✓':ar(i+1)}</i><span>${o.t}</span></li>`).join('')+'</ul>'}
  if(labDone()&&m.quiz)h+=m.quiz.map((q,qi)=>{const a=T.qz[qi];return `<div class="tuq"><b>${q.q}</b>`+q.o.map((o,oi)=>`<button class="qo${a&&a.pick===oi?(a.ok?' ok':' no'):''}" data-t="ans" data-q="${qi}" data-o="${oi}"${a&&a.ok?' disabled':''}>${o}</button>`).join('')+(a?`<p class="${a.ok?'qy':'qn'}">${a.ok?'صحيح. '+q.why:'ليست هذه. فكّر في القانون وحاول ثانية.'}</p>`:'')+'</div>'}).join('');
  return h}
 return ''}
function foot(){const m=B3.ms,N=NS(m);
 if(T.st===1)return T.k>=N?'<button class="btn pri" data-t="go" data-s="2">ركّبها معي الآن</button><button class="btn" data-t="again">أعد العرض</button>':`<button class="btn pri" data-t="play">${T.play?'أوقف':'شغّل العرض'}</button><button class="btn" data-t="prev"${T.k?'':' disabled'}>السابق</button><button class="btn" data-t="next">التالي</button>`;
 if(T.st===2)return T.done?'<button class="btn pri" data-t="go" data-s="3">ركّبها وحدك الآن</button><button class="btn" data-t="go" data-s="4">إلى القياس</button>':'<button class="btn" data-t="auto">نفّذ هذه الخطوة عني</button><button class="btn quiet" data-t="go" data-s="2">ابدأ من جديد</button>';
 if(T.st===3)return T.done?'<button class="btn pri" data-t="go" data-s="4" data-k="1">قِس واستنتج</button>':`<button class="btn" data-t="hint">أين الخطأ؟</button><button class="btn" data-t="sch">${T.sch?'أخفِ المخطط':'أظهر المخطط'}</button><button class="btn quiet" data-t="go" data-s="3">أفرغ المنضدة</button>`;
 if(T.st===4){if(T.fin){const i=B3.MS.indexOf(m),nx=B3.MS[i+1];return (nx&&nx.sol.length?`<button class="btn pri" data-t="open" data-id="${nx.id}">التجربة التالية</button>`:'')+'<button class="btn" data-t="gal">كل التجارب</button>'}
  return '<button class="btn" data-t="go" data-s="4">أعد التركيب النموذجي</button>'+(m.lab&&T.rows.length?'<button class="btn quiet" data-t="clr">امسح القراءات</button>':'')}
 return ''}
function render(){const m=B3.ms;if(!m)return;const on=!!T.st,q=PR[m.id]||{},dn=[0,q.w,q.g,q.s,q.l],app=$('b3'),ls=app.querySelector('.lesson');
 app.dataset.tu=T.st;app.dataset.lab=T.st===4&&m.lab?1:0;ls.classList.toggle('tu',on);$('tuStep').hidden=!on;$('tuBody').hidden=!on;
 if(on){$('tuStep').innerHTML=[1,2,3,4].map(s=>`<button role="tab" data-s="${s}" aria-selected="${T.st===s}" class="${dn[s]?'dn':''}" title="${STG[s][1]}"><i>${dn[s]&&T.st!==s?'✓':ar(s)}</i><span>${STG[s][0]}</span></button>`).join('');
  $('tuBody').innerHTML=body();$('b3acts').innerHTML=foot()}
 const cap=$('tuCap');if(T.st===1){const si=T.k?stepInfo(m,T.k-1):null;cap.hidden=false;cap.innerHTML=T.k>=NS(m)?'<b>اكتمل التركيب</b>':si?`<b>${si.title}</b><span>${si.why}</span>`:'<b>اضغط «شغّل العرض»</b><span>سأركّب التجربة أمامك خطوة بخطوة.</span>'}
 else if(T.st===2&&!T.done){const si=stepInfo(m,T.k);cap.hidden=false;cap.innerHTML=`<b>${si.title}</b>`+(T.fb?`<span class="bad">${T.fb}</span>`:'')}else cap.hidden=true;
 mark();upd()}
function mark(){const m=B3.ms,need=T.st===2&&!T.done&&T.k<m.kit.length?m.kit[T.k][0]:null;document.querySelectorAll('#b3dock .dk').forEach(b=>b.classList.toggle('need',b.dataset.t===need));
 if(need&&!document.querySelector('#b3dock .dk.need')){const all=document.querySelector('#b3dock .lcats button');if(all)all.click()}}
function upd(){const m=B3.ms;if(T.st!==4||!m.lab||T.fin)return;const [x,y]=live(m.lab),a=$('tuX'),b=$('tuY');if(a)a.textContent=nf(x)+(m.lab.x.u?' '+m.lab.x.u:'');if(b)b.textContent=nf(y)+(m.lab.y.u?' '+m.lab.y.u:'')}

/* ───── معرض التجارب ───── */
const LV=['','سهلة','متوسطة','متقدمة'];
function card(m){const q=PR[m.id]||{},free=!m.sol.length;return `<button class="gc${free?' free':''}${q.l?' fin':''}" data-id="${m.id}">${free?'<div class="gth"><svg viewBox="0 0 24 24" class="plus"><path d="M12 5v14M5 12h14"/></svg></div>':`<div class="gth">${schem(m,{mini:1})}</div>`}<b>${m.n}</b>${m.law&&!free?`<code dir="auto">${m.law}</code>`:''}<div class="gm">${free?'<span>ابنِ أي دائرة تريدها</span>':`<span class="lv l${m.lv}">${LV[m.lv]}</span><span class="pips">${['w','g','s','l'].map(k=>`<i class="${q[k]?'on':''}"></i>`).join('')}</span>${q.s?stars(q.s):''}`}</div></button>`}
function gallery(open){const g=$('tuGal');T.gal=!!open;if(!open){g.hidden=true;return}const ms=B3.MS.filter(m=>m.sol.length),dn=ms.filter(m=>(PR[m.id]||{}).l).length;
 g.innerHTML=`<div class="galin"><header><div><h2>تجارب المنضدة</h2><p>${ar(ms.length)} تجربة. في كل واحدة تتعلم التركيب ثم تنفّذه وحدك ثم تقيس وتستنتج. أتممتَ ${ar(dn)} منها.</p></div><button class="btn" data-g="x">إغلاق</button></header>`+
  [...new Set(B3.MS.map(m=>m.ch))].map(c=>`<section><h3>${(B3.CHN||{})[c]||c}</h3><div class="galgrid">${B3.MS.filter(m=>m.ch===c).map(card).join('')}</div></section>`).join('')+'</div>';g.hidden=false;g.scrollTop=0}
function open(id,st){const m=B3.MS.find(x=>x.id===id);if(!m)return;gallery(false);T.busy++;B3.load(m,false);T.busy--;enter(st||first(m))}

/* ───── الربط مع المنضدة ───── */
HK.ui=()=>{if(T.busy)return;const m=B3.ms;if(T.off){T.st=0;T.id=m.id;A.lock=false;A.ghost=null;return render()}if(m.id!==T.id){A.lock=false;A.ghost=null;const s=PR._s&&PR._s.id===m.id?PR._s.st:null;T.busy++;if(!m.sol.length){T.id=m.id;T.st=0}else if(W.length&&match(m).ok)enter(4,true);else if(s>=3)enter(s,true);else enter(s||first(m));T.busy--}render()};
HK.change=()=>{if(T.busy)return;if(T.st===1&&(P.length!==Math.min(T.k,B3.ms.kit.length)||W.length!==Math.max(0,T.k-B3.ms.kit.length)))setTo(B3.ms,T.k);else if(T.st===2)gChange();else if(T.st===3)T.dirty=1};
/* أثناء التركيب لا نزحم الطالب بملاحظة «الدائرة مفتوحة»: تبقى الأخطاء الكهربائية الحقيقية فقط */
HK.notes=o=>(T.st===1||T.st===2&&!T.done||T.st===3&&!T.done)?o.filter((n,i)=>n[0]==='err'||n[0]==='warn'||(T.st===3&&i===0)):o;
HK.verdict=v=>{const m=B3.ms;if(!T.st)return v;if(T.st===1)return null;if(T.st===2)return T.done?v:null;
 if(T.st===3&&!T.done)return ['info','ركّب الدائرة من المخطط. سأنبّهك هنا إلى الأخطاء الكهربائية فقط (قصر، مقياس معكوس، قطعة محترقة).'];return v};
function tick(){if(!B3.ms||$('b3').hidden)return;const t=performance.now(),m=B3.ms;
 if(T.st===1){if(T.play&&t-T.nt>(T.k<=m.kit.length?1900:2700))wNext();if(A.ghost&&t>T.gt)A.ghost=null}
 else if(T.st===2){aim();mark()}
 else if(T.st===3&&T.dirty){T.dirty=0;sCheck()}
 else if(T.st===4&&!T.fin){upd();if(T.rr){T.rr=0;render()}}}
/* المشاهدات تُفحص في كل إطار حتى لا تفوت نبضة قصيرة (ركلة كلفانوميتر، وميض) */
HK.frame=()=>{const m=B3.ms;if(T.st!==4||T.fin||!m||m.lab||!m.obs)return;m.obs.forEach((o,i)=>{if(!T.ob[i]){let ok=false;try{ok=!!o.ok(T.os)}catch(_){}if(ok){T.ob[i]=1;T.rr=1}}})};
function init(){const b=$('tuBody');if(!b)return;A.bindVars(b);
 b.addEventListener('click',e=>{const x=e.target.closest('[data-t]');if(x)act(x)});$('b3acts').addEventListener('click',e=>{const x=e.target.closest('[data-t]');if(x)act(x)});
 $('tuStep').addEventListener('click',e=>{const x=e.target.closest('[data-s]');if(x)enter(+x.dataset.s,+x.dataset.s===4)});
 $('tuOpen').addEventListener('click',()=>gallery(true));
 $('tuGal').addEventListener('click',e=>{const c=e.target.closest('[data-id]');if(c)open(c.dataset.id);else if(e.target.closest('[data-g]'))gallery(false)});
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&T.gal)gallery(false)});setInterval(tick,250);
 if(FIRST)gallery(true)}
function act(x){const t=x.dataset.t;T.fb=t==='rec'||t==='hint'?T.fb:null;
 if(t==='play'){T.play=!T.play;if(T.play){T.nt=0;if(T.k>=NS(B3.ms)){setTo(B3.ms,0);T.k=0}}render()}
 else if(t==='next'){T.play=0;wNext()}else if(t==='prev')wPrev();else if(t==='again')enter(1);
 else if(t==='go')enter(+x.dataset.s,!!x.dataset.k);else if(t==='auto')gAuto();else if(t==='hint')sHint();else if(t==='sch'){T.sch=!T.sch;render()}
 else if(t==='rec')rec();else if(t==='del'){T.rows.splice(+x.dataset.i,1);render()}else if(t==='clr'){T.rows=[];render()}
 else if(t==='ans')answer(+x.dataset.q,+x.dataset.o);else if(t==='open')open(x.dataset.id);else if(t==='gal')gallery(true)}
return {init,open,enter,gallery,match,schem,tick,frame:()=>HK.frame(),get T(){return T},get PR(){return PR},steps:m=>[...Array(NS(m)).keys()].map(k=>stepInfo(m,k)),auto:gAuto,next:wNext,rec,answer,reset(){PR={};store()}}
})();
