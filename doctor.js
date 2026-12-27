/* مرشد الخلل: يقرأ الدائرة كما هي، يسمّي الخطأ وسببه الفيزيائي بالأرقام الحيّة، ويقدر يصحّحه أمام الطلاب خطوة خطوة.
   كل خلل: {id, p:[قطع], w:[أسلاك], tm:[أطراف], what, why, right, plan:[[ما يُقال, ما يُفعل], …]} */
const DR=(()=>{
if(typeof B3==='undefined'||!B3.api)return null;
const A=B3.api,P=B3.parts,W=B3.wires,TY=A.TY,ab=Math.abs,nm=p=>TY[p.t].n+A.nth(p),f1=(v,d=1)=>(+v.toFixed(d)).toString(),L=t=>'\u2066'+t+'\u2069',k=t=>'<em>'+t+'</em>';
const src=p=>A.isSrc(p),dcs=p=>p.t==='bat'||p.t==='psu',el=p=>!TY[p.t].noterm&&p.t!=='jn',at=(w,p,i)=>(w.a.p===p&&w.a.i===i)||(w.b2.p===p&&w.b2.i===i),other=(w,p,i)=>w.a.p===p&&w.a.i===i?w.b2:w.a,T=(p,i)=>({p,i});
const ends=(p,i)=>W.filter(w=>at(w,p,i)).map(w=>other(w,p,i));
/* ── عمليات التصحيح ── */
function cut(w){if(!W.includes(w))return;A.ghostWire(w);A.delWire(w);A.kick()}
function join(a,b){if(a.p!==b.p||a.i!==b.i)B3.addWire(a,b);A.kick()}
function detach(p){for(const i of[0,1]){const E=ends(p,i).filter(t=>t.p!==p);W.filter(w=>at(w,p,i)).forEach(cut);for(let j=1;j<E.length;j++)join(E[0],E[j])}}
function shortOut(p){const a=ends(p,0).find(t=>t.p!==p),b=ends(p,1).find(t=>t.p!==p);detach(p);if(a&&b)join(a,b)}
/* يدخل القطعة q على التوالي عند الطرف t: كل ما كان يصل إلى t يصل إلى q، ثم q إلى t */
function series(t,q,inn){const E=ends(t.p,t.i).filter(o=>o.p!==q);W.filter(w=>at(w,t.p,t.i)&&other(w,t.p,t.i).p!==q).forEach(cut);E.forEach(o=>join(o,T(q,inn)));join(T(q,1-inn),t)}
function flip(p){const l=A.lock;A.lock=false;A.setSel(p);A.cmd('flip');A.setSel(null);A.lock=l}
const heal=p=>{p.bad=false;p.heat=0;p.th=0;p.pk=0;p.vd=0;A.kick();A.relabel()};
const newR=R=>{const q=A.addU('res',{R:Math.min(1e6,Math.max(1,Math.round(R)))});return q};
const E0=()=>Math.max(1.5,...P.filter(src).map(p=>p.t==='gen'?.0024*p.N*2*Math.PI*p.f:p.E||0));
/* أقصر طريق أسلاك بين طرفين متصلين مباشرة بلا أي قطعة بينهما */
function path(a,b){const key=t=>P.indexOf(t.p)*2+(t.p.t==='jn'?0:t.i),from=new Map([[key(a),null]]),q=[a];while(q.length){const t=q.shift();if(key(t)===key(b)){const o=[];let c=key(b);while(from.get(c)){const [w,p]=from.get(c);o.push(w);c=p}return o}for(const w of W)for(const [x,y] of[[w.a,w.b2],[w.b2,w.a]])if(key(x)===key(t)&&!from.has(key(y))){from.set(key(y),[w,key(t)]);q.push(y)}}return null}
/* التيار الآن، لا ذروته السابقة: المستمر لحظي، والمتناوب مقداره المؤثر (أو سعته إذا كان بطيئاً تُرى دوراته) */
const I=p=>p.acg?(p.rm?p.rms||0:p.hot||0):ab(p.i||0),MIN=()=>2e-6+3e-7*Math.max(0,...P.filter(p=>A.isSrc(p)).map(p=>p.E||0));
const fem=p=>/^(bat|cap|pcap|res|rheo|mag|compass)$/.test(p.t),caps=()=>P.filter(p=>(p.t==='cap'||p.t==='pcap')&&W.some(w=>w.a.p===p||w.b2.p===p)),CF=p=>A.capF(p);
const eng=(v,u)=>{const a=ab(v),[m,q]=a>=1?[1,'']:a>=1e-3?[1e3,'m']:a>=1e-6?[1e6,'µ']:a>=1e-9?[1e9,'n']:[1e12,'p'];const x=v*m;return L((ab(x)>=100?x.toFixed(0):ab(x)>=10?x.toFixed(1):x.toFixed(2))+' '+q+u)};
const DF={pcap:'المتسعة اللوحية',ac:'المصدر المتناوب',psu:'مجهّز القدرة',neon:'مصباح النيون',led:'الثنائي الباعث للضوء'},the=p=>A.nth(p)?nm(p):DF[p.t]||'ال'+TY[p.t].n;
const fC=v=>L(v>=1e-7?+(v*1e6).toPrecision(4)+' µF':+(v*1e12).toPrecision(4)+' pF');
/* شحنة المتسعات وما بينها: توالٍ (شحنة واحدة) أو توازٍ (جهد واحد) */
function held(){const C=caps().filter(p=>ab(p.v||0)>.05);if(!C.length)return '';const q=p=>CF(p)*ab(p.v),V=p=>L(f1(ab(p.v),2)+' V');
 if(C.length===2){const nt=A.nets(),r=p=>[nt.root(p,0),nt.root(p,1)].sort().join(),[a,b]=C,Ca=CF(a),Cb=CF(b);
  if(r(a)===r(b))return `المتسعتان على التوازي: فرق الجهد واحد ${V(a)}، والشحنة ${L('Q₁ + Q₂')} = ${eng(q(a),'C')} + ${eng(q(b),'C')}، وكأنهما متسعة واحدة سعتها ${fC(Ca+Cb)}.`;
  if(ab(q(a)-q(b))<.03*q(a)&&[0,1].some(i=>[0,1].some(j=>nt.root(a,i)===nt.root(b,j))))return `المتسعتان على التوالي: الشحنة واحدة ${eng(q(a),'C')}، وفرق الجهد يتوزع ${V(a)} + ${V(b)}، وكأنهما متسعة واحدة سعتها ${fC(Ca*Cb/(Ca+Cb))}.`}
 return C.slice(0,3).map(p=>`فرق جهد ${the(p)} ${V(p)} وشحنتها ${eng(q(p),'C')}`).join('، ')+'.'}
const serC=C=>{if(C.length<2)return false;const q=C.map(p=>CF(p)*ab(p.v||0));return Math.max(...q)-Math.min(...q)<.03*Math.max(...q)&&ab((C[0].v||0)-(C[1].v||0))>1e-6};
/* لو استُبدلت القطعة التالفة الآن، كم يمر فيها؟ إذا زال السبب نستبدلها فقط ولا نضيف شيئاً إلى الدائرة */
const RF=['vp','ip','vd','th','om','ph','Cl','avg','hot','vh','i','v','bad','heat','rms','acc','aT','lit','ng'];
function would(p){const keep=P.map(q=>RF.map(k=>q[k]));p.bad=false;p.heat=0;let i=0,v=0;try{for(let k=0;k<3;k++){B3.run(.03);if(p.bad){i=v=1e9;break}i=Math.max(i,ab(p.i||0));v=Math.max(v,ab(p.v||0))}}catch(_){}P.forEach((q,j)=>RF.forEach((k,n)=>q[k]=keep[j][n]));A.kick();return {i,v}}
const lim=p=>({am:4.9,fuse:p.In*.98,led:.09,dio:2.9,gal:.0098})[p.t],gone=p=>p.t==='lamp'?would(p).v<1.15*p.Vn:would(p).i<lim(p);
const swap=(p,w)=>({why:w,right:'زال السبب، فيكفي أن نبدّل القطعة التالفة.',plan:[['نبدّل '+the(p)+'.',()=>heal(p)]]});
/* ── التشخيص: الأخطر أولاً ── */
function scan(){const out=[],nt=A.nets(),R=p=>[nt.root(p,0),nt.root(p,1)],S=P.filter(src),ac=P.some(p=>p.t==='ac'||(p.t==='gen'&&p.f>0)),els=P.filter(el),pair=(p,q)=>{const a=R(p),b=R(q);return a[0]!==a[1]&&((a[0]===b[0]&&a[1]===b[1])?1:(a[0]===b[1]&&a[1]===b[0])?-1:0)};
 const looped=q0=>{const seen=new Set([nt.root(q0,0)]);for(const u of seen)for(const q of els)if(q!==q0&&!q.bad&&q.t!=='vm'&&(q.t!=='sw'||q.closed)){const [a,b]=R(q);if(u===a)seen.add(b);if(u===b)seen.add(a)}return seen.has(nt.root(q0,1))};
 /* محرك يدور بالقصور بعد فتح المفتاح يعكس التيار لحظات: هذا ليس خطأ ربط */const coast=P.some(p=>p.t==='motor'&&ab(p.om||0)>1)&&!S.some(p=>I(p)>2e-3);
 for(const p of S){const [a,b]=R(p);if(a===b){const w=path(T(p,0),T(p,1))||[],c=w[0];out.push({id:'short'+p.uid,p:[p],w,what:`${k('دائرة قصر')} على ${nm(p)}`,why:`السلك يوصل قطبي المصدر ببعضهما مباشرة، فلا مقاومة في الطريق إلا المقاومة الداخلية. التيار الآن ${L(f1(Math.max(I(p),p.hot||0))+' A')}، وكله يتحول إلى حرارة في المصدر.`,right:'يجب أن يمر التيار بحمل (مصباح أو مقاومة) قبل أن يرجع إلى القطب الآخر.',plan:[['نرفع السلك الذي يقصر المصدر.',()=>cut(c)]]})}}
 for(const a of P.filter(p=>p.t==='am')){const q=els.find(q=>q!==a&&q.t!=='vm'&&q.t!=='am'&&q.t!=='sw'&&pair(a,q));if(!q)continue;const s=src(q),d=pair(a,q),sgn=a.avg,QS=els.filter(z=>z!==a&&!['vm','am','sw'].includes(z.t)&&src(z)===s&&pair(a,z)).map(nm),QN=QS.length>2?QS.slice(0,-1).join('، ')+' و'+QS[QS.length-1]:QS.join(' و');out.push({id:'ampar'+a.uid,p:[a,q],w:W.filter(w=>w.a.p===a||w.b2.p===a),what:`${nm(a)} مربوط على ${k('التوازي')} مع ${QN}`,
  why:s?`مقاومة الأميتر صغيرة جداً (نحو ${L('0.05 Ω')})، فإذا وُضع بين قطبي المصدر صار دائرة قصر: التيار فيه ${L(f1(Math.max(a.hot||0,I(a)))+' A')} ومداه ${L('5 A')} فقط${a.bad?'، ولهذا احترق فيوزه':''}.`:`مقاومة الأميتر صغيرة جداً، فيأخذ التيار كله ويبقى ${nm(q)} بلا تيار تقريباً (${L(f1(I(q)*1e3)+' mA')}).`,
  right:`الأميتر يقيس التيار الذي يمر ${k('خلاله')}، فمكانه على ${k('التوالي')}: نقطع المسار ونضعه في مكان القطع.`,
  plan:[['نفصل الأميتر من مكانه الخاطئ.',()=>detach(a)],[`ندخله على التوالي مع ${nm(q)}، والتيار يدخل من طرفه الأحمر.`,()=>{if(a.bad)heal(a);if(s)series(T(q,0),a,1);else series(T(q,(sgn>=0)===(d>0)?0:1),a,0)}]],post:[a]})}
 for(const v of P.filter(p=>p.t==='vm')){for(const i of[0,1]){const m=nt.mates(v,i);if(m.length===1&&!src(m[0])&&m[0].t!=='vm'&&!nt.mates(v,1-i).includes(m[0])&&ends(v,1-i).length&&(v.vh||0)>.05){const q=m[0].t==='sw'||m[0].t==='am'?els.find(z=>!src(z)&&!['vm','sw','am','fuse'].includes(z.t))||m[0]:m[0];
   out.push({id:'vmser'+v.uid,p:[v],w:W.filter(w=>w.a.p===v||w.b2.p===v),what:`${nm(v)} مربوط على ${k('التوالي')}`,why:`مقاومة الفولطميتر عالية جداً (نحو ${L('10 MΩ')})، فلا يمر في الدائرة تيار محسوس، ويقرأ ${L(f1(ab(v.show||0))+' V')} أي فولطية المصدر تقريباً لا فولطية القطعة.`,right:`الفولطميتر يقيس فرق الجهد بين نقطتين، فمكانه على ${k('التوازي')} مع القطعة: طرف قبلها وطرف بعدها.`,
    plan:[['نرفع الفولطميتر من المسار ونوصل ما كان يقطعه.',()=>shortOut(v)],[`نضعه على التوازي مع ${nm(q)}.`,()=>{join(T(v,0),T(q,0));join(T(v,1),T(q,1))}]],post:[v]});break}}}
 /* طرفا الفولطميتر على نقطة واحدة: لا قطعة بينهما، فقراءته صفر دائماً */
 for(const v of P.filter(p=>p.t==='vm')){const [a,b]=R(v);if(a!==b||!ends(v,0).length||!ends(v,1).length)continue;const q=els.filter(z=>!src(z)&&!['vm','sw','am','fuse','gal'].includes(z.t)&&R(z)[0]!==R(z)[1]).sort((x,y)=>ab(y.v||0)-ab(x.v||0))[0]||els.find(src);out.push({id:'vmnode'+v.uid,p:[v],w:W.filter(w=>w.a.p===v||w.b2.p===v),soft:1,what:`طرفا ${nm(v)} على ${k('نقطة واحدة')}`,why:'الأسلاك توصل طرفيه ببعضهما ولا قطعة بينهما، ففرق الجهد صفر ويقرأ صفراً مهما كان التيار.',right:'الفولطميتر يقيس فرق الجهد بين نقطتين: طرف قبل القطعة وطرف بعدها.',plan:q?[['نفصل سلكي الفولطميتر.',()=>detach(v)],[`نضعه على التوازي مع ${nm(q)}.`,()=>{const d=(q.v||0)<0?1:0;join(T(v,0),T(q,d));join(T(v,1),T(q,1-d))}]]:[['نفصل سلكي الفولطميتر.',()=>detach(v)]],post:[v]})}
 for(const q of els){if(src(q)||q.t==='sw'||q.t==='am'||q.t==='vm'||q.t==='gal'||q.t==='fuse')continue;const [a,b]=R(q);if(a!==b)continue;const w=path(T(q,0),T(q,1))||[];if(!w.length)continue;out.push({id:'byp'+q.uid,p:[q],w,what:`${nm(q)} ${k(/ة/.test(TY[q.t].n)||q.t==='mag'?'مقصورة':'مقصور')} بسلك`,why:'السلك يوصل طرفي القطعة ببعضهما، ففرق الجهد بينهما صفر، والتيار يسلك السلك لأن مقاومته أصغر بكثير.',right:'القطعة تحتاج فرق جهد بين طرفيها. نرفع السلك الموازي لها فيرجع التيار إليها.',plan:[['نرفع السلك الذي يوصل طرفي القطعة.',()=>cut(w[w.length>1?w.length-1:0])]]})}
 for(let i=0;i<S.length;i++)for(let j=i+1;j<S.length;j++){const p=S[i],q=S[j],d=dcs(p)&&dcs(q)?pair(p,q):0;if(d===-1)out.push({id:'opp'+p.uid,p:[p,q],w:[],what:`مصدران في ${k('حلقة قصر')}`,why:`موجب كل مصدر موصول بسالب الآخر، ففولطيتاهما تتعاونان على تيار ${L(f1(Math.max(I(p),I(q)))+' A')} لا يحدّه إلا مقاومتاهما الداخليتان.`,right:'على التوازي يوصل الموجب بالموجب والسالب بالسالب.',plan:[[`نقلب ${nm(q)}.`,()=>flip(q)]]});
   else if(d===1&&ab(p.E-q.E)>.05)out.push({id:'neq'+p.uid,p:[p,q],w:[],what:`مصدران ${k('مختلفا الفولطية')} على التوازي`,why:`المصدر الأعلى يدفع تياراً في الأدنى حتى بلا حمل: ${L(f1(ab(p.E-q.E))+' V')} فرق بينهما.`,right:'على التوازي تُستعمل مصادر متساوية الفولطية.',plan:[[`نجعل فولطيتيهما متساويتين.`,()=>{const lo=Math.min(p.E,q.E),h=p.E>q.E?p:q;A.setVar(P.indexOf(h),'E',lo,true,true)}]]})}
 for(const p of P.filter(p=>p.bad)){const r=E0();
  if(p.t==='led')out.push({id:'ledb'+p.uid,p:[p],w:[],what:`${nm(p)} ${k('احترق')}`,why:`بعد ${L(p.Vf+' V')} يوصل بمقاومة شبه معدومة، فلا شيء يحدّ التيار. تيار تشغيله نحو ${L('20 mA')} وحدّه هنا ${L('100 mA')}.`,right:`نضع معه مقاومة على التوالي: ${L('R = (E − Vf) / I = ('+f1(r)+' − '+p.Vf+') / 0.02 = '+Math.round(Math.max(1,(r-p.Vf)/.02))+' Ω')}.`,plan:[['نضيف مقاومة حماية على التوالي.',()=>{const q=newR(Math.max(10,(r-p.Vf)/.02));if(q)series(T(p,0),q,0)}],['نبدّل الثنائي المحترق.',()=>heal(p)]]});
  else if(p.t==='dio')out.push({id:'diob'+p.uid,p:[p],w:[],what:`${nm(p)} ${k('احترق')}`,why:'بعد حاجز الجهد يوصل بمقاومة صغيرة جداً، وتجاوز تياره الحدّ لأن لا حمل معه.',right:'نضع معه حملاً على التوالي يحدّ التيار.',plan:[['نضيف مقاومة على التوالي.',()=>{const q=newR(Math.max(10,r/.5));if(q)series(T(p,0),q,0)}],['نبدّل الثنائي.',()=>heal(p)]]});
  else if(p.t==='lamp')out.push({id:'lmpb'+p.uid,p:[p],w:[],what:`${nm(p)} ${k('احترق')}`,why:`المصباح مصمَّم لـ ${L(p.Vn+' V')}، والفولطية التي وصلته نحو ${L(f1(Math.min(E0(),Math.max(p.vh||0,p.Vn*1.3)),0)+' V')}، فسخن فتيله وانقطع.`,right:'نجعل فولطية المصدر مساوية لفولطية المصباح، أو نضيف مقاومة تأخذ الفرق.',plan:[S.length===1&&dcs(S[0])?[`نجعل المصدر ${L(Math.min(p.Vn,S[0].t==='psu'?12:240)+' V')}.`,()=>A.setVar(P.indexOf(S[0]),'E',p.Vn,true,true)]:['نضيف مقاومة على التوالي مع المصباح تأخذ فرق الفولطية.',()=>{const q=newR(Math.max(1,(r-p.Vn)/(p.Pn/p.Vn)));if(q)series(T(p,0),q,0)}],['نبدّل المصباح.',()=>heal(p)]]});
  else if(p.t==='gal')out.push({id:'galb'+p.uid,p:[p],w:[],what:`${nm(p)} ${k('تلف')}`,why:`مداه ${L('10 mA')} فقط، ومرّ فيه تيار أكبر بكثير.`,right:'الكلفانوميتر للتيارات الصغيرة. مع مصدر نحميه بمقاومة كبيرة على التوالي.',plan:[['نضيف مقاومة كبيرة على التوالي.',()=>{const q=newR(r/.005);if(q)series(T(p,0),q,0)}],['نبدّل الكلفانوميتر.',()=>heal(p)]]});
  else if(p.t==='fuse')out.push({id:'fusb'+p.uid,p:[p],w:[],what:`${nm(p)} ${k('انقطع')}`,why:`التيار تجاوز ${L(p.In+' A')}، فذاب سلك الفيوز وفتح الدائرة. هذه وظيفته: حمى باقي القطع.`,right:'نعالج سبب زيادة التيار أولاً، ثم نبدّل الفيوز بمثله لا بأكبر منه.',plan:[['نزيد مقاومة المسار حتى يقل التيار عن حدّ الفيوز.',()=>{const q=newR(1.5*r/p.In);if(q)series(T(p,0),q,0)}],['نبدّل الفيوز.',()=>heal(p)]]});
  else if(p.t==='am'&&!out.some(o=>o.p.includes(p)))out.push({id:'ambr'+p.uid,p:[p],w:[],what:`فيوز ${nm(p)} ${k('محترق')}`,why:`مرّ فيه تيار أكبر من مداه (${L('5 A')}).`,right:'نقلّل التيار بزيادة المقاومة، ثم نبدّل الفيوز.',plan:[['نضيف مقاومة على التوالي.',()=>{const q=newR(r/2);if(q)series(T(p,0),q,0)}],['نبدّل الفيوز.',()=>heal(p)]]})}
 for(const p of S)if(!out.length&&!p.bad&&ab(p.show)>8)out.push({id:'over'+p.uid,p:[p],w:[],what:`تيار ${k('كبير جداً')} من ${nm(p)}`,why:`مقاومة المسار صغيرة، فيمر ${L(f1(ab(p.show))+' A')}. في المختبر الحقيقي تسخن الأسلاك ويتلف المصدر.`,right:'نضيف حملاً يحدّ التيار حسب قانون أوم.',plan:[['نضيف مقاومة على التوالي مع المصدر.',()=>{const q=newR(E0()/1);if(q)series(T(p,0),q,0)}]]});
 if(!ac&&S.length)for(const p of P){if(p.bad)continue;
  if(!coast&&p.t==='am'&&p.avg<-2e-3&&!out.some(o=>o.p.includes(p)))out.push({id:'amrev'+p.uid,p:[p],w:[],soft:1,what:`${nm(p)} ${k('معكوس')} القطبية`,why:`التيار يدخل من طرفه الأسود، فينحرف المؤشر عكسياً: ${L(f1(p.avg,2)+' A')}.`,right:'التيار يدخل الأميتر من طرفه الأحمر.',plan:[['نبدّل السلكين على طرفيه.',()=>flip(p)]]});
  if(!coast&&p.t==='vm'&&p.avg<-.02&&!out.some(o=>o.p.includes(p)))out.push({id:'vmrev'+p.uid,p:[p],w:[],soft:1,what:`${nm(p)} ${k('معكوس')} القطبية`,why:`طرفه الأحمر على الجهد الأقل، فقراءته سالبة: ${L(f1(p.avg,2)+' V')}.`,right:'الطرف الأحمر يوصل بالجهة الأقرب إلى القطب الموجب.',plan:[['نبدّل السلكين على طرفيه.',()=>flip(p)]]});
  if((p.t==='dio'||p.t==='led')&&(p.v||0)<-.6&&S.some(looped))out.push({id:'rev'+p.uid,p:[p],w:[],what:`${nm(p)} ${k('منحاز عكسياً')}`,why:`الثنائي يوصل باتجاه السهم فقط. طرفه الأحمر الآن على الجهد الأقل (${L(f1(p.v)+' V')}) فيحجب التيار.`,right:'نقلبه حتى يدخل التيار من طرفه الأحمر.',plan:[['نقلب الثنائي في مكانه.',()=>flip(p)]]})}
 if(!out.length&&S.length&&els.length>1&&els.every(p=>p.hot!=null&&I(p)<MIN())&&!S.some(looped)){const open=P.find(p=>p.t==='sw'&&!p.closed&&(()=>{p.closed=true;const r=S.some(looped);p.closed=false;return r})()),fr=[];for(const p of els)for(const i of[0,1])if(!ends(p,i).length)fr.push(T(p,i));
  if(open)out.push({id:'swo'+open.uid,p:[open],w:[],soft:1,what:`المفتاح ${k('مفتوح')}`,why:held()?`المسار مقطوع عند المفتاح، فلا تيار، والشحنة باقية. ${held()}`:'المسار مقطوع عند المفتاح، فلا تيار في أي مكان من الدائرة.',right:'نغلق المفتاح فيكتمل المسار.',plan:[['نغلق المفتاح.',()=>{open.closed=true;A.kick();A.relabel();A.panel()}]]});
  else if(W.length)out.push({id:'open'+fr.length+W.length,p:[],w:[],tm:fr.slice(0,6),soft:1,what:`الدائرة ${k('مفتوحة')}`,why:`التيار يحتاج مساراً مغلقاً ${S[0].t==='ac'||S[0].t==='gen'?'من أحد طرفي المصدر إلى طرفه الآخر':'من القطب الموجب إلى السالب'}، وهنا المسار ينقطع${fr.length?` عند ${fr.length===1?'طرف واحد':fr.length===2?'طرفين':fr.length+' أطراف'} بلا سلك`:''}.`,right:fr.length?`الأطراف غير الموصولة تضيء الآن: ${fr.slice(0,3).map(t=>nm(t.p)).filter((v,i,a)=>a.indexOf(v)===i).join('، ')}.`:'تتبّع المسار من القطب الموجب حتى تصل إلى مكان الانقطاع.',plan:fr.length===2&&fr[0].p!==fr[1].p?[['نوصل الطرفين المفتوحين.',()=>join(fr[0],fr[1])]]:null})}
 /* قطعة تالفة زال سبب تلفها: تبديل فقط */for(const o of out)if(/^(ledb|diob|lmpb|galb|fusb|ambr)/.test(o.id)){const p=o.p[0];if(o.g==null){const key=A.hist.length+'|'+W.length+'|'+P.length;if(GC.k!==key)GC={k:key};if(GC[p.uid]==null)GC[p.uid]=gone(p);if(GC[p.uid])Object.assign(o,swap(p,o.why))}}
 return out}
let GC={};
/* قراءة تلخّص الدائرة: لمقارنة قبل وبعد */
function gauge(){const S=P.filter(src);if(!S.length)return null;const s=S[0];return {i:I(s),p:s}}
/* هل بين طرفي المصدر مسار مغلق عبر باقي القطع؟ */
function closed(q0){const nt=A.nets(),seen=new Set([nt.root(q0,0)]),E=P.filter(p=>el(p)&&p!==q0&&!p.bad&&p.t!=='vm'&&(p.t!=='sw'||p.closed));for(const u of seen)for(const q of E){const a=nt.root(q,0),b=nt.root(q,1);if(u===a)seen.add(b);if(u===b)seen.add(a)}return seen.has(nt.root(q0,1))}
/* حالة الدائرة الآن، ومنها يُكتب الشريط ويُرسم الخيط: none بلا دائرة، run تيار، charge/drain متسعة تُشحن أو تتفرّغ، full ممتلئة، idle مغلقة بلا تيار */
function state(){const S=P.filter(src),C=caps(),s=S[0],i=s?I(s):0,m=MIN(),big=Math.max(0,...P.filter(p=>el(p)&&p.t!=='vm').map(I));if(!W.length||!P.some(el))return {k:'none',i:0};
 const ac=!!(s&&s.acg),dc=!P.some(p=>p.acg),top=C.reduce((a,p)=>!a||ab(p.i||0)>ab(a.i||0)?p:a,null),c=dc&&top;
 /* المتسعة اللوحية سعتها بالبيكوفاراد: تيار شحنها لا يُقاس، فلا يُعرض تيار المحاكاة المكبَّر */
 if(c&&c.t==='pcap'&&ab(c.i||0)>.9*big&&big>m)return {k:ab(c.v)>.05?'full':'idle',i:0,s,ac};
 /* اكتمال الشحن عملياً: بلغ جهدها 99% من جهد المصدر */const vc=C.map(p=>ab(p.v||0)),Vt=vc.length?(serC(C)?vc.reduce((a,b)=>a+b,0):Math.max(...vc)):0,done=s&&!ac&&S.length===1&&ab(c&&c.i||0)<2e-3&&Vt>.99*s.E;
 if(done&&big<2e-3)return {k:'full',i:0,s,ac};
 if(c&&c.t==='cap'&&ab(c.i||0)>Math.max(m,2e-5)){const up=c.i*c.v>=0||ab(c.v)<.02;return {k:up?'charge':'drain',i:ab(c.i),c,s,ac}}
 if(big<m){if(S.length&&!S.some(closed))return {k:'open',i:0,s,ac};return {k:C.some(p=>ab(p.v||0)>.05)&&!ac?'full':'idle',i:0,s,ac}}
 return {k:'run',i:Math.max(i,i<m?big:0),s,ac,own:i>=m}}
/* خلاصة الدائرة السليمة بجملة واحدة */
function summary(){const S=P.filter(src),els=P.filter(el);if(!P.length)return ['المنضدة فارغة',B3.ms&&B3.ms.kit&&B3.ms.kit.length?'اسحب قطع التجربة من خانة القطع، ثم اسحب سلكاً من طرف إلى طرف.':'اسحب بطارية ومصباحاً من خانة القطع، ثم اسحب سلكاً من طرف إلى طرف.'];
 if(!S.length&&P.some(p=>p.t==='mag'))return ['حرّك المغناطيس قرب الملف','كلما أسرعت الحركة زادت القوة الدافعة المحتثة.'];
 if(!S.length&&!caps().some(p=>ab(p.v||0)>.05))return ['لا يوجد مصدر','أضف مصدراً: بطارية أو مجهّز قدرة أو مصدراً متناوباً أو مولداً.'];
 if(!els.some(p=>!src(p)&&p.t!=='sw'))return ['أضف حملاً أولاً','مصباح أو مقاومة. لا توصل قطبي المصدر ببعضهما مباشرة، فهذه دائرة قصر.'];
 if(!W.length)return ['القطع جاهزة، والأسلاك ناقصة','اسحب من طرف إلى طرف لتوصلهما. إذا أفلتَّ السلك على سلك آخر تفرّع منه.'];
 const q=state(),amp=v=>k(L(v<1e-4?f1(v*1e3,3)+' mA':A.fmt(v,'A')));
 if(q.k==='charge')return [`المتسعة ${k('تُشحن')}: التيار ${amp(q.i)} ويتناقص`,`فرق جهد ${the(q.c)} الآن ${L(f1(ab(q.c.v),2)+' V')} ويزداد، وكلما اقترب من فولطية المصدر قلّ التيار.`];
 if(q.k==='drain')return [`المتسعة ${k('تتفرّغ')}: التيار ${amp(q.i)} ويتناقص`,`المتسعة تعمل الآن مصدراً، وفرق جهدها ${L(f1(ab(q.c.v),2)+' V')} وينقص، والتيار يعاكس اتجاه تيار الشحن.`];
 if(q.k==='full'){const n=caps().length>1;return [n?`اكتمل شحن المتسعتين، ${k('والتيار صفر')}`.replace('المتسعتين',caps().length===2?'المتسعتين':'المتسعات'):`اكتمل شحن المتسعة، ${k('والتيار صفر')}`,held()+(q.s&&!n?' جهدها يعاكس فولطية المصدر، فالمتسعة المشحونة تقطع التيار المستمر.':'')]}
 if(q.k==='open')return ['الدائرة مفتوحة','لا تيار: المسار بين طرفي المصدر مقطوع.'];
 if(q.k==='idle')return q.s&&q.s.t==='gen'&&!(q.s.f>0)?['المولد متوقف','بلا دوران لا يتغير الفيض، فلا قوة دافعة محتثة. زد سرعة الدوران.']:['لا تيار الآن','المسار مغلق لكن لا شيء يدفع تياراً محسوساً.'];
 const s=q.s,i=q.i,ac=q.ac;if(!q.own)return [`يمر تيار ${amp(i)} بلا مصدر`,'طاقته من ملف أو محرك، وهو يتلاشى.'];const F=fem(s),v=ac?null:Math.max(0,ab(s.v||0));
 const loads=els.filter(p=>!src(p)&&!['am','vm','gal','sw','fuse'].includes(p.t)&&I(p)>MIN()),nt=A.nets(),rt=p=>[nt.root(p,0),nt.root(p,1)],Rn=p=>ab(p.v||0)/Math.max(1e-9,ab(p.i||0));
 let rel='';if(!ac&&loads.length===2&&loads.every(p=>/^(res|rheo|lamp)$/.test(p.t))){const [a,b]=loads,x=rt(a),y=rt(b);rel=x.slice().sort().join()===y.slice().sort().join()?'على التوازي':ab(I(a)-I(b))<.02*I(a)&&x.some(u=>y.includes(u))?'على التوالي':''}
 return [`الدائرة تعمل: ${amp(i)} من ${nm(s)}`,ac?`${s.t==='gen'?'مولد':'مصدر متناوب'} ${L(s.f+' Hz')}${s.rm?'، والمقاييس تقرأ المقدار المؤثر':'، بطيء حتى تُرى دوراته'}.`:`فرق الجهد بين ${F?'طرفيها':'طرفيه'} ${L(f1(v,2)+' V')}، والقدرة التي ${F?'تعطيها':'يعطيها'} ${L(f1(v*i,2)+' W')}${loads.length?`، والحمل: ${loads.slice(0,3).map(nm).join(' و')}${rel?' '+rel:''}، ومقاومته المكافئة ${L(f1(v/i,v/i<100?1:0)+' Ω')}`:''}.`]}
/* كيف تعمل كل قطعة، وكيف تُربط، وأشهر خطأ فيها */
const HOW={bat:['تحوّل الطاقة الكيميائية إلى كهربائية وتحافظ على فرق جهد بين قطبيها. لها مقاومة داخلية r، ففولطيتها تهبط كلما زاد التيار: V = ε − I r.','التيار يخرج من القطب الأحمر (+) ويرجع إلى الأسود (−) بعد أن يمر بحمل.','توصيل القطبين بسلك مباشرة: دائرة قصر.'],
psu:['يعطي فولطية مستمرة تضبطها بيدك من 0 إلى 12 V.','مثل البطارية: من الأحمر إلى الحمل ثم إلى الأسود.','البدء بفولطية عالية. ابدأ من الصفر وارفع تدريجياً.'],
ac:['فولطيته تتغير جيبياً مع الزمن وينعكس اتجاهها كل نصف دورة. الرقم المكتوب هو القيمة العظمى، والمقدار المؤثر = العظمى ÷ √2.','ليس له قطبان ثابتان، فلا يهم أي طرف.','مقارنة قراءة الفولطميتر بالقيمة العظمى بدل المقدار المؤثر.'],
gen:['ملف يدور في مجال مغناطيسي فيتغير الفيض خلاله وتتولد قوة دافعة: E = N B A ω sin ωt.','زد سرعة الدوران أو عدد اللفات فتزداد الفولطية.','توقّع فولطية وهو متوقف: بلا دوران لا حث.'],
res:['تحدّ التيار وتحوّل الطاقة إلى حرارة: I = V / R و P = I² R. الألوان عليها تعطي قيمتها.','على التوالي مع القطعة لتقليل التيار. لا يهم اتجاهها.','وضعها على التوازي مع القطعة بنية حمايتها: لا تحدّ تيارها.'],
rheo:['مقاومة متغيرة: تحريك المنزلق يغيّر طول السلك الداخل في الدائرة.','على التوالي مع الحمل للتحكم بتياره.','تنزيلها إلى الصفر مع حمل صغير المقاومة: يقفز التيار.'],
cap:['تخزن الشحنة على لوحيها: Q = C V. تشحن بتيار كبير يتناقص، ثم تقطع التيار المستمر عندما تمتلئ.','على التوالي مع مقاومة لترى الشحن. ثابت الزمن τ = R C.','توقّع استمرار التيار بعد اكتمال الشحن.'],
pcap:['لوحان متوازيان: C = κ ε₀ A / d. قرّب اللوحين أو أدخل عازلاً فتزداد السعة.','اشحنها ثم افصل المصدر وغيّر البعد: الشحنة ثابتة والفولطية تتغير.','تغيير البعد والمصدر موصول مع توقّع ثبات الشحنة: الثابت هنا هو الفولطية.'],
ind:['يقاوم تغيّر التيار لا التيار نفسه: قوة دافعة ذاتية = −L ΔI/Δt.','على التوالي مع مصباح يتأخر توهجه. وقربه من ملف آخر أو مغناطيس يولّد حثاً.','توقّع أثر له بعد استقرار التيار المستمر: يبقى فقط أثر مقاومة سلكه.'],
lamp:['فتيله يسخن فيضيء. مقاومته وهو بارد أصغر بكثير من مقاومته وهو ساخن، لذلك تيار البدء كبير.','أي اتجاه. الفولطية المناسبة مكتوبة عليه.','إعطاؤه فولطية أعلى من المكتوبة: يحترق.'],
led:['ثنائي يضيء عندما يمر فيه التيار باتجاه السهم فقط، بعد أن يبلغ جهده Vf.','الأحمر إلى جهة الموجب، ومعه مقاومة على التوالي: R = (E − Vf) / 0.02.','وصله مباشرة بالبطارية بلا مقاومة: يحترق.'],
neon:['غاز يتأيّن ويتوهج فقط إذا تجاوزت الفولطية نحو 80 V.','على التوازي مع ملف: يومض عند فتح المفتاح بفعل الحث الذاتي.','انتظار توهّجه ببطارية صغيرة.'],
sw:['يفتح المسار أو يغلقه. انقره لتبدّل حالته.','على التوالي مع ما تريد التحكم به.','وضعه على التوازي مع المصدر: عند غلقه دائرة قصر.'],
dio:['يوصل التيار باتجاه السهم فقط بعد نحو 0.7 V، ويحجبه بالعكس.','الأحمر إلى جهة الموجب، ومعه حمل على التوالي.','وضعه بلا حمل: تيار كبير يحرقه.'],
fuse:['سلك رفيع ينصهر إذا تجاوز التيار حدّه فيقطع الدائرة ويحميها.','على التوالي بعد المصدر مباشرة.','تبديله بفيوز أكبر بدل معالجة السبب.'],
jn:['نقطة تلتقي فيها أسلاك. مجموع التيارات الداخلة يساوي مجموع الخارجة (قانون كيرشوف الأول).','أفلت طرف أي سلك على سلك آخر فتُزرع نقطة توصيل بينهما.','رفعها يلحم الأسلاك ببعضها ولا يقطع الدائرة.'],
am:['يقيس التيار الذي يمر خلاله. مقاومته صغيرة جداً حتى لا يغيّر الدائرة.','على التوالي، والتيار يدخل من طرفه الأحمر.','وضعه على التوازي: يصير دائرة قصر ويحترق فيوزه.'],
vm:['يقيس فرق الجهد بين نقطتين. مقاومته عالية جداً فلا يسحب تياراً يُذكر.','على التوازي مع القطعة، والأحمر إلى جهة الموجب.','وضعه على التوالي: يكاد يقطع التيار.'],
gal:['يكشف التيارات الصغيرة واتجاهها. صفره في الوسط، ومداه 10 mA أو 1 mA تختاره من لوحته.','مع ملف ومغناطيس لكشف التيار المحتث.','وصله بمصدر مباشرة: يتلف.'],
mag:['يولّد مجالاً مغناطيسياً. الحركة قرب ملف تغيّر الفيض فتولّد قوة دافعة.','اسحبه نحو الملف بسرعة، ثم ببطء، وقارن الانحراف.','تركه ساكناً داخل الملف وتوقّع تياراً: الفيض ثابت فلا حث.'],
core:['حديد مطاوع يجمع خطوط الفيض ويوصل فيض ملف إلى ملف آخر، كما في المحوّلة.','ضع ملفين على ضلعه الأمامي: V₂/V₁ = N₂/N₁.','وضع مصدر مستمر على الابتدائي: لا فولطية في الثانوي بعد الاستقرار.'],
compass:['إبرتها تتجه مع محصلة المجال المغناطيسي حولها.','قرّبها من ملف يمر فيه تيار، ثم اقلب التيار.','وضعها قرب مغناطيس قوي عند فحص مجال ملف ضعيف.'],
motor:['التيار في ملف داخل مجال يولّد عزماً يدوّره. ومع الدوران تتولد قوة دافعة مضادة تقلل التيار.','الأحمر إلى الموجب. اقلب القطبية فينعكس الدوران.','زيادة الحمل حتى يتوقف: تختفي القوة المضادة ويكبر التيار.']};
return {scan,summary,state,held,gauge,HOW,nm,_:{cut,join,detach,series,shortOut,flip,path}}})();
