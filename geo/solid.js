/* مجسمات السؤال بالكلام: هرم منتظم، موشور، مكعب، متوازي مستطيلات، ذو أربعة وجوه، مخروط، أسطوانة، كرة.
   يقرأ الوصف كما في الكتاب («هرم رباعي منتظم طول ضلع قاعدته 12 وارتفاعه الجانبي 10 ، جد ارتفاعه وحجمه»)، ثم يشتق
   المطلوب من المعطى بسلسلة قوانين معروفة، ويحتفظ بخطوات السلسلة نفسها. رياضيات صِرفة بلا واجهة. */
import {D2R,dist,nf,ex,exn,exp,eqx} from './m.js';

const PI=Math.PI,R2=Math.SQRT2,R3=Math.sqrt(3),sq=x=>x*x,root=x=>x>0?Math.sqrt(x):NaN;
const L=n=>n.replace(/'/g,'′');
/* الأعداد داخل الخطوات: مضبوطة إن أمكن */
const E=exn,Ep=exp,/* نسبة طولين: 4 / (3√2) = 2√2/3 ، بلا تكرار إذا كانت مبسّطة أصلاً */rt=(a,b)=>{const t=ex(a/b),u=E(a)+'/'+E(b);return `${Ep(a)} / ${Ep(b)}`+(t&&t!==u?' = '+t:'')},eq=x=>eqx(x,2),dg=x=>{const r=Math.round(x*100)/100;return (Math.abs(x-r)<1e-7?'= ':'≈ ')+nf(x,2)+'°'};

/* ───── القوانين: [المجهول، ما يلزمه، الحساب، نص الخطوة] ───── */
const T=(k,d,f,s)=>({k,d,f,s});
const tri=(k,a,b)=>{const z=[k,a,b];return z.includes('ha')?'t3':z.includes('q')||z.includes('r')?'t2':'t1'},hyp=(k,a,b,n,why='')=>T(k,[a,b],q=>Math.hypot(q[a],q[b]),(q,N)=>`${why&&'في المثلث القائم $'+N(tri(k,a,b))+'$: '}$${N(k)} = √(${N(a)}² + ${N(b)}²) = √(${E(sq(q[a]))} + ${E(sq(q[b]))}) ${eq(q[k])}$.`);
const leg=(k,h,b,why='')=>T(k,[h,b],q=>root(sq(q[h])-sq(q[b])),(q,N)=>`${why&&'في المثلث القائم $'+N(tri(k,h,b))+'$: '}$${N(k)} = √(${N(h)}² − ${N(b)}²) = √(${E(sq(q[h]))} − ${E(sq(q[b]))}) ${eq(q[k])}$.`);
/* هرم منتظم قاعدته ذات n ضلع: m بُعد المركز عن الضلع، q بُعده عن الرأس */
const PYR={4:{m:.5,mt:'a / 2',q:R2/2,qt:'a√2 / 2',B:1,Bt:'a²',bn:'مربع',qn:'نصف قطر المربع'},3:{m:R3/6,mt:'a√3 / 6',q:R3/3,qt:'a√3 / 3',B:R3/4,Bt:'(√3 / 4) a²',bn:'مثلث متساوي الأضلاع',qn:'ثلثا الارتفاع في المثلث'},6:{m:R3/2,mt:'a√3 / 2',q:1,qt:'a',B:1.5*R3,Bt:'(3√3 / 2) a²',bn:'سداسي منتظم',qn:'نصف قطر الدائرة المارة برؤوس السداسي'}};
const pyr=n=>{const c=PYR[n];return [
 T('m',['a'],q=>c.m*q.a,(q,N)=>`$${N('m')} = ${c.mt} ${eq(q.m)}$ (بُعد مركز القاعدة عن ضلعها).`),
 T('q',['a'],q=>c.q*q.a,(q,N)=>`$${N('q')} = ${c.qt} ${eq(q.q)}$ (${c.qn}).`),
 T('a',['m'],q=>q.m/c.m,(q)=>`$a ${eq(q.a)}$ لأن بُعد المركز عن الضلع $= ${c.mt}$.`),
 T('a',['q'],q=>q.q/c.q,(q)=>`$a ${eq(q.a)}$ لأن بُعد المركز عن رأس القاعدة $= ${c.qt}$.`),
 T('a',['B'],q=>root(q.B/c.B),(q)=>`مساحة القاعدة $= ${c.Bt}$ ⇒ $a ${eq(q.a)}$.`),
 T('a',['P'],q=>q.P/n,(q)=>`محيط القاعدة $= ${n}a$ ⇒ $a ${eq(q.a)}$.`),
 T('P',['a'],q=>n*q.a,(q)=>`محيط القاعدة $= ${n}a = ${n} × ${Ep(q.a)} ${eq(q.P)}$.`),
 T('B',['a'],q=>c.B*q.a*q.a,(q)=>`مساحة القاعدة $= ${c.Bt} ${eq(q.B)}$.`),
 leg('h','s','m','في المثلث القائم: '),leg('h','e','q','في المثلث القائم: '),
 T('h',['V','B'],q=>3*q.V/q.B,(q,N)=>`الحجم $= ⅓ × $ مساحة القاعدة × الارتفاع ⇒ $${N('h')} = 3 × ${Ep(q.V)} / ${Ep(q.B)} ${eq(q.h)}$.`),
 T('h',['al','m'],q=>q.m*Math.tan(q.al*D2R),(q,N)=>`$${N('h')} = ${N('m')} × tan ${nf(q.al,2)}° ${eq(q.h)}$.`),
 T('h',['be','q'],q=>q.q*Math.tan(q.be*D2R),(q,N)=>`$${N('h')} = ${N('q')} × tan ${nf(q.be,2)}° ${eq(q.h)}$.`),
 hyp('s','h','m',0,'في المثلث القائم: '),leg('s','e','ha','في المثلث القائم: '),
 T('s',['LA','P'],q=>2*q.LA/q.P,(q,N)=>`المساحة الجانبية $= ½ ×$ محيط القاعدة × الارتفاع الجانبي ⇒ $${N('s')} = 2 × ${Ep(q.LA)} / ${Ep(q.P)} ${eq(q.s)}$.`),
 T('ha',['a'],q=>q.a/2,(q)=>`نصف ضلع القاعدة $= ${E(q.a/2)}$.`),
 hyp('e','h','q',0,'في المثلث القائم: '),hyp('e','s','ha',0,'في المثلث القائم: '),
 leg('m','s','h','في المثلث القائم: '),leg('q','e','h','في المثلث القائم: '),leg('ha','e','s','في المثلث القائم: '),
 T('a',['ha'],q=>2*q.ha,(q)=>`$a = 2 × ${Ep(q.ha)} ${eq(q.a)}$.`),
 T('m',['h','al'],q=>q.h/Math.tan(q.al*D2R),(q,N)=>`$${N('m')} = ${N('h')} / tan ${nf(q.al,2)}° ${eq(q.m)}$.`),
 T('q',['h','be'],q=>q.h/Math.tan(q.be*D2R),(q,N)=>`$${N('q')} = ${N('h')} / tan ${nf(q.be,2)}° ${eq(q.q)}$.`),
 T('B',['V','h'],q=>3*q.V/q.h,(q)=>`الحجم $= ⅓ ×$ مساحة القاعدة × الارتفاع ⇒ مساحة القاعدة $= 3 × ${Ep(q.V)} / ${Ep(q.h)} ${eq(q.B)}$.`),
 T('LA',['TA','B'],q=>q.TA-q.B,(q)=>`المساحة الجانبية = الكلية − القاعدة $= ${E(q.TA)} − ${E(q.B)} ${eq(q.LA)}$.`),
 T('B',['TA','LA'],q=>q.TA-q.LA,(q)=>`مساحة القاعدة = الكلية − الجانبية $= ${E(q.TA)} − ${E(q.LA)} ${eq(q.B)}$.`),
 T('LA',['P','s'],q=>q.P*q.s/2,(q)=>`المساحة الجانبية $= ½ ×$ محيط القاعدة × الارتفاع الجانبي $= ½ × ${Ep(q.P)} × ${Ep(q.s)} ${eq(q.LA)}$.`),
 T('TA',['LA','B'],q=>q.LA+q.B,(q)=>`المساحة الكلية = الجانبية + القاعدة $= ${E(q.LA)} + ${E(q.B)} ${eq(q.TA)}$.`),
 T('V',['B','h'],q=>q.B*q.h/3,(q)=>`الحجم $= ⅓ ×$ مساحة القاعدة × الارتفاع $= ⅓ × ${Ep(q.B)} × ${Ep(q.h)} ${eq(q.V)}$.`),
 T('al',['h','m'],q=>Math.atan2(q.h,q.m)/D2R,(q,N)=>`زاوية ميل الوجه: $tan ${N('al')} = ${N('h')} / ${N('m')} = ${rt(q.h,q.m)}$ ⇒ $${N('al')} ${dg(q.al)}$.`),
 T('be',['h','q'],q=>Math.atan2(q.h,q.q)/D2R,(q,N)=>`زاوية ميل الحرف: $tan ${N('be')} = ${N('h')} / ${N('q')} = ${rt(q.h,q.q)}$ ⇒ $${N('be')} ${dg(q.be)}$.`)]};
const pr=(n,B,Bt)=>[
 T('P',['a'],q=>n*q.a,(q)=>`محيط القاعدة $= ${n} × ${Ep(q.a)} ${eq(q.P)}$.`),
 T('B',['a'],q=>B*q.a*q.a,(q)=>`مساحة القاعدة $= ${Bt} ${eq(q.B)}$.`),
 T('a',['B'],q=>root(q.B/B),(q)=>`مساحة القاعدة $= ${Bt}$ ⇒ $a ${eq(q.a)}$.`),
 T('a',['P'],q=>q.P/n,(q)=>`محيط القاعدة $= ${n}a$ ⇒ $a ${eq(q.a)}$.`),...PRI()];
function PRI(){return [
 T('h',['V','B'],q=>q.V/q.B,(q)=>`الحجم = مساحة القاعدة × الارتفاع ⇒ $h = ${Ep(q.V)} / ${Ep(q.B)} ${eq(q.h)}$.`),
 T('h',['LA','P'],q=>q.LA/q.P,(q)=>`المساحة الجانبية = محيط القاعدة × الارتفاع ⇒ $h = ${Ep(q.LA)} / ${Ep(q.P)} ${eq(q.h)}$.`),
 T('B',['V','h'],q=>q.V/q.h,(q)=>`مساحة القاعدة = الحجم ÷ الارتفاع $= ${Ep(q.V)} / ${Ep(q.h)} ${eq(q.B)}$.`),
 T('P',['LA','h'],q=>q.LA/q.h,(q)=>`محيط القاعدة = الجانبية ÷ الارتفاع $= ${Ep(q.LA)} / ${Ep(q.h)} ${eq(q.P)}$.`),
 T('LA',['P','h'],q=>q.P*q.h,(q)=>`المساحة الجانبية = محيط القاعدة × الارتفاع $= ${Ep(q.P)} × ${Ep(q.h)} ${eq(q.LA)}$.`),
 T('LA',['TA','B'],q=>q.TA-2*q.B,(q)=>`المساحة الجانبية = الكلية − القاعدتين $= ${E(q.TA)} − ${E(2*q.B)} ${eq(q.LA)}$.`),
 T('B',['TA','LA'],q=>(q.TA-q.LA)/2,(q)=>`مساحة القاعدة = نصف (الكلية − الجانبية) ${eq(q.B)}.`),
 T('TA',['LA','B'],q=>q.LA+2*q.B,(q)=>`المساحة الكلية = الجانبية + القاعدتين $= ${E(q.LA)} + ${E(2*q.B)} ${eq(q.TA)}$.`),
 T('V',['B','h'],q=>q.B*q.h,(q)=>`الحجم = مساحة القاعدة × الارتفاع $= ${Ep(q.B)} × ${Ep(q.h)} ${eq(q.V)}$.`)]}
const RND=[
 T('r',['d'],q=>q.d/2,(q)=>`$r = ${Ep(q.d)} / 2 ${eq(q.r)}$.`),T('d',['r'],q=>2*q.r,(q)=>`القطر $= 2r ${eq(q.d)}$.`),
 T('r',['P'],q=>q.P/(2*PI),(q)=>`محيط القاعدة $= 2πr$ ⇒ $r ${eq(q.r)}$.`),T('r',['B'],q=>root(q.B/PI),(q)=>`مساحة القاعدة $= πr²$ ⇒ $r ${eq(q.r)}$.`),
 T('P',['r'],q=>2*PI*q.r,(q)=>`محيط القاعدة $= 2πr ${eq(q.P)}$.`),T('B',['r'],q=>PI*q.r*q.r,(q)=>`مساحة القاعدة $= πr² = π × ${Ep(q.r)}² ${eq(q.B)}$.`)];
const LAWS={
 cone:[...RND,leg('h','l','r','في المثلث القائم: '),leg('r','l','h','في المثلث القائم: '),
  T('h',['V','B'],q=>3*q.V/q.B,(q)=>`الحجم $= ⅓πr²h$ ⇒ $h = 3 × ${Ep(q.V)} / ${Ep(q.B)} ${eq(q.h)}$.`),T('h',['be','r'],q=>q.r*Math.tan(q.be*D2R),(q)=>`$h = r × tan ${nf(q.be,2)}° ${eq(q.h)}$.`),
  T('r',['be','l'],q=>q.l*Math.cos(q.be*D2R),(q)=>`$r = ℓ × cos ${nf(q.be,2)}° ${eq(q.r)}$.`),T('r',['be','h'],q=>q.h/Math.tan(q.be*D2R),(q)=>`$r = h / tan ${nf(q.be,2)}° ${eq(q.r)}$.`),
  T('l',['LA','r'],q=>q.LA/(PI*q.r),(q)=>`المساحة الجانبية $= πrℓ$ ⇒ $ℓ = ${Ep(q.LA)} / (π × ${Ep(q.r)}) ${eq(q.l)}$.`),T('r',['LA','l'],q=>q.LA/(PI*q.l),(q)=>`المساحة الجانبية $= πrℓ$ ⇒ $r ${eq(q.r)}$.`),
  T('B',['V','h'],q=>3*q.V/q.h,(q)=>`الحجم $= ⅓ ×$ مساحة القاعدة × الارتفاع ⇒ مساحة القاعدة $${eq(q.B)}$.`),
  T('LA',['TA','B'],q=>q.TA-q.B,(q)=>`المساحة الجانبية = الكلية − القاعدة $${eq(q.LA)}$.`),
  hyp('l','r','h',0,'في المثلث القائم: '),T('LA',['r','l'],q=>PI*q.r*q.l,(q)=>`المساحة الجانبية $= πrℓ = π × ${Ep(q.r)} × ${Ep(q.l)} ${eq(q.LA)}$.`),
  T('TA',['r','l','LA'],q=>PI*q.r*(q.r+q.l),(q)=>`المساحة الكلية $= πr(r + ℓ) = π × ${Ep(q.r)} × (${E(q.r)} + ${E(q.l)}) ${eq(q.TA)}$.`),
  T('V',['r','h'],q=>PI*q.r*q.r*q.h/3,(q)=>`الحجم $= ⅓πr²h = ⅓ × π × ${E(q.r*q.r)} × ${Ep(q.h)} ${eq(q.V)}$.`),
  T('be',['h','r'],q=>Math.atan2(q.h,q.r)/D2R,(q)=>`زاوية ميل المولّد: $tan θ = h / r = ${rt(q.h,q.r)}$ ⇒ $θ ${dg(q.be)}$.`)],
 cyl:[...RND,T('r',['V','LA'],q=>2*q.V/q.LA,(q)=>`الحجم ÷ الجانبية $= πr²h / 2πrh = r / 2$ ⇒ $r = 2 × ${Ep(q.V)} / ${Ep(q.LA)} ${eq(q.r)}$.`),
  T('h',['LA','r'],q=>q.LA/(2*PI*q.r),(q)=>`المساحة الجانبية $= 2πrh$ ⇒ $h = ${Ep(q.LA)} / (2π × ${Ep(q.r)}) ${eq(q.h)}$.`),T('h',['V','r'],q=>q.V/(PI*q.r*q.r),(q)=>`الحجم $= πr²h$ ⇒ $h = ${Ep(q.V)} / (π × ${E(q.r*q.r)}) ${eq(q.h)}$.`),
  T('r',['LA','h'],q=>q.LA/(2*PI*q.h),(q)=>`المساحة الجانبية $= 2πrh$ ⇒ $r ${eq(q.r)}$.`),T('r',['V','h'],q=>root(q.V/(PI*q.h)),(q)=>`الحجم $= πr²h$ ⇒ $r ${eq(q.r)}$.`),
  T('LA',['TA','B'],q=>q.TA-2*q.B,(q)=>`المساحة الجانبية = الكلية − القاعدتين $${eq(q.LA)}$.`),
  T('LA',['r','h'],q=>2*PI*q.r*q.h,(q)=>`المساحة الجانبية $= 2πrh = 2π × ${Ep(q.r)} × ${Ep(q.h)} ${eq(q.LA)}$.`),
  T('TA',['r','h','LA'],q=>2*PI*q.r*(q.r+q.h),(q)=>`المساحة الكلية $= 2πrh + 2πr² = 2πr(r + h) ${eq(q.TA)}$.`),T('V',['r','h'],q=>PI*q.r*q.r*q.h,(q)=>`الحجم $= πr²h = π × ${E(q.r*q.r)} × ${Ep(q.h)} ${eq(q.V)}$.`)],
 sph:[T('r',['d'],q=>q.d/2,(q)=>`$r = ${Ep(q.d)} / 2 ${eq(q.r)}$.`),T('d',['r'],q=>2*q.r,(q)=>`القطر $= 2r ${eq(q.d)}$.`),
  T('r',['TA'],q=>root(q.TA/(4*PI)),(q)=>`المساحة السطحية $= 4πr²$ ⇒ $r² = ${E(q.TA/(4*PI))}$ ⇒ $r ${eq(q.r)}$.`),T('r',['V'],q=>Math.cbrt(3*q.V/(4*PI)),(q)=>`الحجم $= (4/3)πr³$ ⇒ $r³ = ${E(3*q.V/(4*PI))}$ ⇒ $r ${eq(q.r)}$.`),
  T('TA',['r'],q=>4*PI*q.r*q.r,(q)=>`المساحة السطحية $= 4πr² = 4π × ${E(q.r*q.r)} ${eq(q.TA)}$.`),T('V',['r'],q=>4/3*PI*q.r**3,(q)=>`الحجم $= (4/3)πr³ = (4/3)π × ${E(q.r**3)} ${eq(q.V)}$.`)],
 cube:[T('a',['D'],q=>q.D/R3,(q)=>`قطر المكعب $= a√3$ ⇒ $a = ${Ep(q.D)} / √3 ${eq(q.a)}$.`),T('a',['f'],q=>q.f/R2,(q)=>`قطر الوجه $= a√2$ ⇒ $a = ${Ep(q.f)} / √2 ${eq(q.a)}$.`),
  T('a',['V'],q=>Math.cbrt(q.V),(q)=>`الحجم $= a³$ ⇒ $a ${eq(q.a)}$.`),T('a',['TA'],q=>root(q.TA/6),(q)=>`المساحة الكلية $= 6a²$ ⇒ $a ${eq(q.a)}$.`),T('a',['LA'],q=>root(q.LA/4),(q)=>`المساحة الجانبية $= 4a²$ ⇒ $a ${eq(q.a)}$.`),
  T('f',['a'],q=>q.a*R2,(q)=>`قطر الوجه $= a√2 ${eq(q.f)}$.`),T('D',['a'],q=>q.a*R3,(q)=>`قطر المكعب $= a√3 ${eq(q.D)}$.`),T('LA',['a'],q=>4*q.a*q.a,(q)=>`المساحة الجانبية $= 4a² ${eq(q.LA)}$.`),T('TA',['a'],q=>6*q.a*q.a,(q)=>`المساحة الكلية $= 6a² ${eq(q.TA)}$.`),T('V',['a'],q=>q.a**3,(q)=>`الحجم $= a³ ${eq(q.V)}$.`),
  T('be',['a'],()=>Math.atan(1/R2)/D2R,()=>`ميل القطر على القاعدة: $tan θ = a / a√2 = √2/2$ ⇒ $θ ≈ 35.26°$.`)],
 box:[T('D',['x','y','z'],q=>Math.hypot(q.x,q.y,q.z),(q)=>`القطر $= √(${E(sq(q.x))} + ${E(sq(q.y))} + ${E(sq(q.z))}) ${eq(q.D)}$.`),T('z',['D','x','y'],q=>root(sq(q.D)-sq(q.x)-sq(q.y)),(q)=>`الارتفاع $= √(${E(sq(q.D))} − ${E(sq(q.x))} − ${E(sq(q.y))}) ${eq(q.z)}$.`),T('z',['V','x','y'],q=>q.V/(q.x*q.y),(q)=>`الارتفاع = الحجم ÷ مساحة القاعدة $${eq(q.z)}$.`),
  T('z',['LA','x','y'],q=>q.LA/(2*(q.x+q.y)),(q)=>`الارتفاع = الجانبية ÷ محيط القاعدة $${eq(q.z)}$.`),T('LA',['x','y','z'],q=>2*(q.x+q.y)*q.z,(q)=>`المساحة الجانبية = محيط القاعدة × الارتفاع $= ${E(2*(q.x+q.y))} × ${Ep(q.z)} ${eq(q.LA)}$.`),
  T('B',['x','y'],q=>q.x*q.y,(q)=>`مساحة القاعدة $= ${Ep(q.x)} × ${Ep(q.y)} ${eq(q.B)}$.`),T('TA',['LA','B'],q=>q.LA+2*q.B,(q)=>`المساحة الكلية = الجانبية + القاعدتين $= ${E(q.LA)} + ${E(2*q.B)} ${eq(q.TA)}$.`),T('V',['x','y','z'],q=>q.x*q.y*q.z,(q)=>`الحجم $= ${Ep(q.x)} × ${Ep(q.y)} × ${Ep(q.z)} ${eq(q.V)}$.`),
  T('be',['x','y','z'],q=>Math.atan2(q.z,Math.hypot(q.x,q.y))/D2R,(q)=>`ميل القطر على القاعدة: $tan θ = ${rt(q.z,Math.hypot(q.x,q.y))}$ ⇒ $θ ${dg(q.be)}$.`)],
 pr3:pr(3,R3/4,'(√3 / 4) a²'),pr4:pr(4,1,'a²'),pr6:pr(6,1.5*R3,'(3√3 / 2) a²'),
 prr:[T('w',['u','v'],q=>Math.hypot(q.u,q.v),(q)=>`وتر القاعدة $= √(${E(sq(q.u))} + ${E(sq(q.v))}) ${eq(q.w)}$.`),T('P',['u','v','w'],q=>q.u+q.v+q.w,(q)=>`محيط القاعدة $= ${E(q.u)} + ${E(q.v)} + ${E(q.w)} ${eq(q.P)}$.`),T('B',['u','v'],q=>q.u*q.v/2,(q)=>`مساحة القاعدة $= ½ × ${Ep(q.u)} × ${Ep(q.v)} ${eq(q.B)}$.`),...PRI()],
 py4:pyr(4),py3:pyr(3),py6:pyr(6),
 tet:[T('a',['V'],q=>Math.cbrt(12*q.V/R2),(q)=>`الحجم $= a³√2 / 12$ ⇒ $a ${eq(q.a)}$.`),T('a',['TA'],q=>root(q.TA/R3),(q)=>`المساحة الكلية $= a²√3$ ⇒ $a ${eq(q.a)}$.`),T('a',['h'],q=>q.h*3/Math.sqrt(6),(q)=>`الارتفاع $= a√6 / 3$ ⇒ $a ${eq(q.a)}$.`),
  T('s',['a'],q=>q.a*R3/2,(q)=>`ارتفاع الوجه $= a√3 / 2 ${eq(q.s)}$.`),T('q',['a'],q=>q.a*R3/3,(q,N)=>`$${N('q')} = a√3 / 3 ${eq(q.q)}$ (بُعد المركز عن رأس القاعدة).`),leg('h','a','q','في المثلث القائم: '),T('B',['a'],q=>q.a*q.a*R3/4,(q)=>`مساحة الوجه $= (√3 / 4) a² ${eq(q.B)}$.`),
  T('LA',['B'],q=>3*q.B,(q)=>`المساحة الجانبية = ثلاثة أوجه $${eq(q.LA)}$.`),T('TA',['B'],q=>4*q.B,(q)=>`المساحة الكلية = أربعة أوجه $= 4 × ${Ep(q.B)} ${eq(q.TA)}$.`),T('V',['B','h'],q=>q.B*q.h/3,(q)=>`الحجم $= ⅓ ×$ مساحة القاعدة × الارتفاع $= ⅓ × ${Ep(q.B)} × ${Ep(q.h)} ${eq(q.V)}$.`)]};
const DEG={al:1,be:1},UN={V:'³',B:'²',LA:'²',TA:'²'};
const NAMES={py:{a:'طول ضلع القاعدة',h:'الارتفاع',s:'الارتفاع الجانبي',e:'طول الحرف الجانبي',V:'الحجم',LA:'المساحة الجانبية',TA:'المساحة الكلية',B:'مساحة القاعدة',P:'محيط القاعدة',al:'زاوية ميل الوجه الجانبي على القاعدة',be:'زاوية ميل الحرف الجانبي على القاعدة',q:'بُعد المركز عن رأس القاعدة',m:'بُعد المركز عن ضلع القاعدة'},
 pr:{a:'طول ضلع القاعدة',h:'الارتفاع',V:'الحجم',LA:'المساحة الجانبية',TA:'المساحة الكلية',B:'مساحة القاعدة',P:'محيط القاعدة',u:'الضلع القائم الأول',v:'الضلع القائم الثاني',w:'وتر القاعدة'},
 co:{r:'نصف قطر القاعدة',d:'قطر القاعدة',h:'الارتفاع',l:'طول المولّد',V:'الحجم',LA:'المساحة الجانبية',TA:'المساحة الكلية',B:'مساحة القاعدة',P:'محيط القاعدة',be:'زاوية ميل المولّد على القاعدة'},
 sp:{r:'نصف القطر',d:'القطر',TA:'المساحة السطحية',V:'الحجم'},cu:{a:'طول الحرف',f:'قطر الوجه',D:'طول القطر',V:'الحجم',TA:'المساحة الكلية',LA:'المساحة الجانبية',be:'زاوية ميل القطر على القاعدة'},
 bx:{x:'الطول',y:'العرض',z:'الارتفاع',D:'طول القطر',V:'الحجم',TA:'المساحة الكلية',LA:'المساحة الجانبية',B:'مساحة القاعدة',be:'زاوية ميل القطر على القاعدة'},te:{a:'طول الحرف',h:'الارتفاع',s:'ارتفاع الوجه',V:'الحجم',TA:'المساحة الكلية',LA:'المساحة الجانبية',B:'مساحة الوجه'}};
const FAM=k=>k.startsWith('py')?'py':k.startsWith('pr')?'pr':{cone:'co',cyl:'co',sph:'sp',cube:'cu',box:'bx',tet:'te'}[k];
/* ما يكمل السؤال الناقص، بأقرب عبارة إلى الكتاب */
const HINT={py:['a','h','s','e'],pr:['a','h','u','v'],co:['r','h','l'],sp:['r'],cu:['a'],bx:['x','y','z'],te:['a']};

/* ───── قراءة الوصف ───── */
const DIG=s=>s.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/٫/g,'.');
const fold=s=>s.replace(/[\u064B-\u0652\u0640\u200e\u200f\u2066-\u2069]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[′’‘ʹ`´]/g,"'").replace(/[–—−]/g,'-');
const NM='(?:(?:\\d+(?:\\.\\d+)?)?\\s*√\\s*\\d+(?:\\.\\d+)?|\\d+(?:\\.\\d+)?)(?:\\s*\\/\\s*\\d+)?';
const val=t=>{t=t.replace(/\s+/g,'');let d=1;const q=t.split('/');if(q[1])d=+q[1];const m=/^(\d+(?:\.\d+)?)?√(\d+(?:\.\d+)?)$/.exec(q[0]);return (m?(m[1]?+m[1]:1)*Math.sqrt(+m[2]):+q[0])/d};
const AL='(?:ال)?',W='(?<![\\u0621-\\u064A])(?:و|ب|ل)?',SGN='(?:\\s*[A-Z]\'?\\s*[A-Z]\'?(?![A-Z\']))?',OF='(?:\\s+(?:ال)?(?:هرم|مخروط|اسطوانه|موشور|منشور|كره|مكعب|متوازي(?:\\s+ال?مستطيلات)?))?';
/* أسماء المقادير بالترتيب: الأطول أولاً حتى لا يُقرأ «الارتفاع الجانبي» ارتفاعاً */
const Q={
 LA:`${W}${AL}مساح(?:تها|ته|ه)${OF}\\s+(?:السطحيه\\s+)?${AL}جانبيه${OF}`,TA:`${W}${AL}مساح(?:تها|ته|ه)${OF}\\s+(?:${AL}سطحيه(?:\\s+${AL}كليه)?|${AL}كليه|${AL}سطح(?:ها|ه)?${OF})${OF}`,BA:`${W}(?:مساحه\\s+${AL}قاعد(?:تها|ته|ه))`,PB:`${W}محيط\\s+${AL}قاعد(?:تها|ته|ه)`,
 V:`${W}${AL}حجم(?:ها|ه)?${OF}`,
 al:`${W}(?:قياس\\s+)?(?:${AL}زاويه\\s+)?(?:ميل|§)\\s*(?:احد\\s+|اي\\s+|كل\\s+)?${AL}(?:وجه|اوجه)(?:ها|ه)?(?:\\s+${AL}جانبي(?:ه)?)?(?:\\s*(?:علي|عن|مع)\\s*(?:مستوي\\s+)?${AL}قاعد(?:تها|ته|ه))?`,
 be:`${W}(?:قياس\\s+)?(?:${AL}زاويه\\s+)?ميل\\s*(?:احد\\s+|كل\\s+)?${AL}(?:حرف|احرف|مولد|راسم|قطر)(?:ها|ه)?(?:\\s+${AL}جانبي(?:ه)?)?(?:\\s*(?:علي|عن|مع)\\s*(?:مستوي\\s+)?${AL}قاعد(?:تها|ته|ه))?`,
 s:`${W}(?:طول\\s+)?(?:${AL}ارتفاع(?:ها|ه)?\\s+${AL}جانبي|ارتفاع\\s+(?:احد\\s+|كل\\s+)?(?:وجه(?:ها|ه)?|اوجهه|الوجه)(?:\\s+${AL}جانبي(?:ه)?)?|${AL}عامد(?:ه)?)`,
 e:`${W}(?:طول\\s+)?${AL}(?:حرف|احرف)(?:ها|ه)?\\s+${AL}جانبي(?:ه)?`,
 a:`${W}(?:طول\\s+)?(?:${AL}ضلع\\s+(?:${AL}قاعد(?:تها|ته|ه)|${AL}مربع|${AL}مثلث)(?:\\s+${AL}مربعه)?|ضلع(?:ها|ه))`,
 h:`${W}(?:طول\\s+)?${AL}ارتفاع(?:ها|ه)?${OF}(?!\\s+${AL}جانبي)`,
 r:`${W}(?:طول\\s+)?${AL}نصف\\s+${AL}قطر(?:ها|ه)?(?:\\s+${AL}قاعد(?:تها|ته|ه))?${OF}`,d:`${W}(?:طول\\s+)?(?<!نصف\\s*)${AL}قطر(?:ها|ه)?(?:\\s+${AL}قاعد(?:تها|ته|ه))?${OF}`,
 l:`${W}(?:طول\\s+)?${AL}(?:مولد|راسم)(?:ها|ه)?${OF}`,f:`${W}(?:طول\\s+)?قطر\\s+(?:احد\\s+)?(?:${AL}وجه|اوجه)(?:ها|ه)?`,ed:`${W}(?:طول\\s+)?${AL}(?:حرف|ضلع)(?:ها|ه)?${OF}`,
 x:`${W}${AL}طول(?:ها|ه)?(?!\\s+${AL}(?:ضلع|حرف|قطر|نصف))`,y:`${W}${AL}عرض(?:ها|ه)?`};
const KEYS={py:['LA','TA','BA','PB','V','al','be','s','e','a','h'],pr:['LA','TA','BA','PB','V','a','h'],co:['LA','TA','BA','PB','V','be','l','h','r','d'],sp:['TA','V','r','d'],cu:['LA','TA','V','be','f','D','ed'],bx:['LA','TA','BA','V','be','D','x','y','h'],te:['LA','TA','V','s','h','ed']};
const MAP={cu:{ed:'a'},te:{ed:'a'},bx:{h:'z',BA:'B'},py:{BA:'B',PB:'P'},pr:{BA:'B',PB:'P'},co:{BA:'B',PB:'P'}};Q.D=`${W}(?:طول\\s+)?${AL}قطر(?:ها|ه)?${OF}`;
const RQ=/(?<![\u0621-\u064A])(?:فجد|جد|اوجد|فاوجد|احسب|فاحسب|المطلوب|كم(?=\s)|[فو]?ما(?=\s+(?:هو\s+|هي\s+|مقدار\s+)?(?:طول|قياس|مساح|محيط|بعد|نوع|ارتفاع|حجم)))/;
const FILL=/(?<![\u0621-\u064A])(?:في|من|علي|و|ان|اذا|كان|كانت|له|لها|فيه|فيها|ثم|حيث|ليكن|لتكن|لدينا|اعطي|معطي|هو|هي|كل|يساوي|تساوي|قياسها|قياسه|مقدارها|مقداره|بزاويه|زاويه|زاويته|طول|طوله|طولها|منتظم|منتظمه|قائم|قائمه|دائري|دائريه|رباعي|ثلاثي|سداسي|رباعيه|ثلاثيه|قاعدته|قاعدتها|القاعده|قاعده|مربع|المربع|مربعه|المربعه|الشكل|شكل|عمود|عموديا|عمودي|العمود|مستوي|مستويها|راسه|راسها|مركزها|مركزه|ومركزها|مركز|الهرم|هرم|المخروط|مخروط|الاسطوانه|اسطوانه|الكره|كره|المكعب|مكعب|الموشور|موشور|منشور|المنشور|متوازي|المستطيلات|مستطيلات|ابعاده|ابعادها|كلا|كلها|كلاهما|درجه|درجات|مثلث|المثلث|متساوي|الاضلاع|الزاويه|سم|بدلاله|بدلالة|بالسنتمتر|السنتمتر|وحده|وحدات|نفسه|نفسها|الي|او|مع|لقاعدته|لها|ذو|ذي|الوجوه|وجوه|الاربعه|اربعه|حرف|ضلع|اي|يميل|تميل|راس|بين)(?![\u0621-\u064A])/g;

function kind(s){let m;
 const sq4=/قاعدته\s+(?:ال)?(?:مربع|مربعه)|رباعي/.test(s),t3=/قاعدته\s+(?:ال)?مثلث|ثلاثي/.test(s);
 if(/هرم/.test(s)){if(/ثلاثي|قاعدته\s+(?:ال)?مثلث/.test(s))return /منتظم|متساوي\s+(?:ال)?اضلاع/.test(s)?'py3':null;if(/سداسي/.test(s))return 'py6';return sq4||/منتظم/.test(s)?(/مستطيل/.test(s)?null:'py4'):null}
 if(/مخروط/.test(s))return /ناقص/.test(s)?null:'cone';if(/اسطوان/.test(s))return 'cyl';if(/(?<![\u0621-\u064A])(?:ال)?كره(?![\u0621-\u064A])/.test(s))return 'sph';
 if(/مكعب/.test(s))return 'cube';if(/متوازي\s+(?:ال)?مستطيلات|متوازي\s+(?:ال)?سطوح\s+(?:ال)?مستطيل/.test(s))return 'box';
 if(/موشور|منشور/.test(s)){if(/قاعدته\s+(?:ال)?مثلث\s+قائم|قائم\s+الزاويه/.test(s))return 'prr';if(t3)return 'pr3';if(/سداسي/.test(s))return 'pr6';return sq4?'pr4':null}
 if(/(?:ذو|ذي|رباعي)\s+(?:(?:ال)?وجوه|(?:ال)?اربعه)/.test(s)&&/منتظم/.test(s))return 'tet';return null}

/* الأحرف المذكورة: V-ABCD أو VABCD أو «قاعدته المربع ABCD ومركزها O» */
function names(s,n){const v={V:'V',O:'O',M:'M',b:'ABCDEF'.slice(0,n).split('')};let given=false;const cut=t=>t.match(/[A-Z]'?/g)||[];
 let m=/([A-Z]'?)\s*-\s*((?:\s*[A-Z]'?){3,6})(?![A-Z])/.exec(s);if(m&&cut(m[2]).length===n){v.V=m[1];v.b=cut(m[2]);given=true}
 if(!given&&(m=new RegExp(`(?:هرم|منتظم|قائم)\\s*((?:[A-Z]'?){${n+1}})(?![A-Z'])`).exec(s))){const q=cut(m[1]);v.V=q[0];v.b=q.slice(1);given=true}
 if(m=new RegExp(`(?:مربع|مثلث|قاعدته|قاعده|القاعده)\\s*\\(?((?:[A-Z]'?){${n}})(?![A-Z'])`).exec(s)){v.b=cut(m[1]);given=true}
 if(m=/مركز(?:ها|ه)?\s*(?:هو\s+|النقطه\s+)?([A-Z])(?![A-Z'])/.exec(s)){v.O=m[1];given=true}
 if(m=/(?:راس(?:ها|ه)|راس\s+الهرم)\s*(?:هو\s+|النقطه\s+)?([A-Z])(?![A-Z'])/.exec(s)){v.V=m[1];given=true}
 const use=new Set([v.V,v.O,...v.b]);if(use.size<n+2){for(const k of ['V','O'])if(v.b.includes(v[k])||(k==='O'&&v.O===v.V))v[k]=[...'VOSTPQ'].find(c=>!v.b.includes(c)&&c!==v.V&&c!==v.O)||'V'}
 v.M=[...'MNFGHK'].find(c=>!v.b.includes(c)&&c!==v.V&&c!==v.O);v.given=given;return v}

/* ───── الاشتقاق ───── */
function derive(laws,K0){const K={...K0},by={};for(let r=0;r<14;r++){let ch=false;const add=[];for(const f of laws){if(K[f.k]!=null||add.some(a=>a[0]===f.k)||!f.d.every(k=>K[k]!=null))continue;const v=f.f(K);if(!(v>0)||!isFinite(v))continue;add.push([f.k,v,f])}for(const [k,v,f] of add){K[k]=v;by[k]=f;ch=true}if(!ch)break}return {K,by}}
const chain=(by,k,o=[],seen=new Set())=>{const f=by[k];if(!f||seen.has(k))return o;seen.add(k);for(const d of f.d)chain(by,d,o,seen);o.push(k);return o};
const clash=(laws,G)=>{const ks=Object.keys(G);if(ks.length<2)return false;/* كل معطى يُحسب من البقية ويُقارن */for(const k of ks){const rest={...G};delete rest[k];const {K}=derive(laws,rest);if(K[k]!=null&&Math.abs(K[k]-G[k])>1e-5*Math.max(1,G[k]))return true}
 /* مقادير لا يجتمع بعضها مع بعض: وتر أقصر من ضلع قائم */for(const f of laws)if(f.d.every(d=>G[d]!=null)&&G[f.k]==null&&!(f.f(G)>0))return true;
 const {K}=derive(laws,G);for(const f of laws)if(f.d.every(d=>K[d]!=null)&&K[f.k]!=null){const v=f.f(K);if(!(Math.abs(v-K[f.k])<=1e-5*Math.max(1,K[f.k])))return true}return false};

/* ───── الشكل ───── */
function shape(k,K,N){const P={},faces=[],segs=[],els=[],hl={};const S=(...a)=>a.forEach(([x,y])=>segs.push([x,y]));const has=(...q)=>q.every(z=>K[z]!=null);
 if(k==='cone'){if(!has('r','h'))return null;Object.assign(P,{O:[0,0,0],V:[0,K.h,0],A:[K.r,0,0]});els.push({k:'cone',id:'co',a:P.O,b:P.V,r:K.r,c:0});S(['V','O'],['O','A'],['V','A']);return {P,faces,segs,els,hl:{l:{s:[['V','A']]},h:{s:[['V','O']]},r:{s:[['O','A']]},be:{a:[['V','A','O']],s:[['V','A'],['O','A']]}},dim:{r:['O','A'],h:['V','O'],l:['V','A']},ra:[['O','V','A']]}}
 if(k==='cyl'){if(!has('r','h'))return null;Object.assign(P,{O:[0,0,0],"O'":[0,K.h,0],A:[K.r,0,0],"A'":[K.r,K.h,0]});els.push({k:'cyl',id:'cy',a:P.O,b:P["O'"],r:K.r,c:0});S(["O'",'O'],['O','A'],["A'",'A']);return {P,faces,segs,els,hl:{h:{s:[["O'",'O']]},r:{s:[['O','A']]}},dim:{r:['O','A'],h:["O'",'O']},ra:[['O',"O'",'A']]}}
 if(k==='sph'){if(!has('r'))return null;Object.assign(P,{O:[0,0,0],A:[K.r,0,0]});els.push({k:'sph',id:'sp',o:P.O,r:K.r,c:0},{k:'circ',id:'gc',o:P.O,n:[0,1,0],r:K.r,c:1});S(['O','A']);return {P,faces,segs,els,hl:{r:{s:[['O','A']]}},dim:{r:['O','A']},ra:[]}}
 if(k==='cube'||k==='box'||k==='pr4'){let x,y,z;if(k==='cube'){if(!has('a'))return null;x=y=z=K.a}else if(k==='pr4'){if(!has('a','h'))return null;x=y=K.a;z=K.h}else{if(!has('x','y','z'))return null;({x,y,z}=K)}const b=N.b.length===4?N.b:['A','B','C','D'],c=[[-x/2,y/2],[x/2,y/2],[x/2,-y/2],[-x/2,-y/2]];b.forEach((n,i)=>{P[n]=[c[i][0],0,c[i][1]];P[n+"'"]=[c[i][0],z,c[i][1]]});faces.push([...b],b.map(n=>n+"'"));b.forEach((n,i)=>{const m=b[(i+1)%4];S([n,m],[n+"'",m+"'"],[n,n+"'"])});const [a0,b0,c0]=b;return {P,faces,segs,els,hl:{D:{s:[[a0,c0+"'"]]},f:{s:[[a0,b0+"'"]]},be:{s:[[a0,c0+"'"],[a0,c0]],a:[[c0+"'",a0,c0]]}},dim:{a:[a0,b0],x:[a0,b0],y:[b0,c0],z:[b0,b0+"'"],h:[b0,b0+"'"],D:[a0,c0+"'"],f:[a0,b0+"'"]},ra:[[b0,a0,c0],[b0,b0+"'",c0]]}}
 if(k==='pr3'||k==='pr6'||k==='prr'){let c;const n=k==='pr6'?6:3,b='ABCDEF'.slice(0,n).split('');if(k==='prr'){if(!has('u','v','h'))return null;c=[[-K.v/2,K.u/2],[K.v/2,K.u/2],[-K.v/2,-K.u/2]];/* القائمة في A */}else{if(!has('a','h'))return null;const R=n===6?K.a:K.a*R3/3;c=b.map((_,i)=>{const t=(n===6?120:210)*D2R+i*2*PI/n;return [R*Math.cos(t),-R*Math.sin(t)]})}b.forEach((q,i)=>{P[q]=[c[i][0],0,c[i][1]];P[q+"'"]=[c[i][0],K.h,c[i][1]]});faces.push([...b],b.map(q=>q+"'"));b.forEach((q,i)=>{const m=b[(i+1)%n];S([q,m],[q+"'",m+"'"],[q,q+"'"])});return {P,faces,segs,els,hl:{},dim:{a:['A','B'],h:['B',"B'"],u:['A','C'],v:['A','B'],w:['B','C']},ra:k==='prr'?[['A','B','C'],['B','A',"B'"]]:[['B','A',"B'"]]}}
 /* الأهرام وذو الأربعة وجوه */
 const n=k==='py4'?4:k==='py6'?6:3,te=k==='tet';if(!has('a','h'))return null;const b=N.b,R=n===4?K.a*R2/2:n===6?K.a:K.a*R3/3,t0=n===4?225:n===6?240:210;b.forEach((q,i)=>{const t=t0*D2R+i*2*PI/n;P[q]=[R*Math.cos(t),0,-R*Math.sin(t)]});P[N.V]=[0,K.h,0];P[N.O]=[0,0,0];const [A0,B0,C0]=b,mid=[(P[B0][0]+P[C0][0])/2,0,(P[B0][2]+P[C0][2])/2];
 faces.push([...b]);b.forEach((q,i)=>S([q,b[(i+1)%n]],[N.V,q]));S([N.V,N.O]);const M=N.M;
 return {P,faces,segs,els,M:[M,mid],hl:{s:{s:[[N.V,M],[N.O,M]],m:1},m:{s:[[N.O,M]],m:1},al:{s:[[N.V,M],[N.O,M]],a:[[N.V,M,N.O]],m:1},e:{s:[[N.V,B0],[N.O,B0]]},q:{s:[[N.O,B0]]},be:{s:[[N.V,B0],[N.O,B0]],a:[[N.V,B0,N.O]]},h:{s:[[N.V,N.O]]}},dim:{a:[A0,B0],h:[N.V,N.O],e:[N.V,B0],s:[N.V,M]},ra:[[N.O,N.V,B0]]}}

/* ───── الدخول ───── */
export function solid(text,NUMRE){const s0=fold(DIG(text)).replace(/(\d+(?:\.\d+)?)?\s*(?:ال)?جذر\s*(?:ال)?(\d+)/g,(m,a,b)=>(a||'')+'√'+b).replace(/[a-z]/g,c=>c.toUpperCase());
 const k=kind(s0);if(!k)return null;const fam=FAM(k),laws=LAWS[k],n=k==='py4'||k==='pr4'||k==='cube'||k==='box'?4:k==='py6'||k==='pr6'?6:3;
 /* حذف الوحدات مع الحفاظ على ترتيب الأعداد، فالترتيب نفسه يُستعمل لتعديل العدد في النص الأصلي */
 let s=s0.replace(/(\d|π)\s*(?:CM|سم|سنتيمترا?|سنتمترا?|وحدات|وحده|متر|م)(?:\s*[²2³3](?!\d)|\s*(?:مربع|مكعب)(?:ا|ه)?)?(?![\u0621-\u064Aa-zA-Z0-9])/g,'$1 ').replace(/(\d)\s*(?:°|درجات|درجه)/g,'$1 ').replace(/§/g,' ').replace(/(?:ال)?زاويه\s+(?:ال)?زوجيه\s+بين\s+(?:ال)?وجه\s+(?:ال)?جانبي\s+و\s*(?:ال)?قاعد(?:ته|ه)/g,'ميل الوجه الجانبي');
 const nums=[];{const r=new RegExp(NM,'g');let m;while(m=r.exec(s))nums.push(m.index)}const ord=i=>{let q=-1;nums.forEach((x,j)=>{if(x<=i+1)q=j});return q};
 const z=RQ.exec(s),cutAt=z?z.index:s.length,N=names(s,n);let g=s.slice(0,cutAt),f=s.slice(cutAt).replace(RQ,m=>' '.repeat(m.length));const giv=[],G={},req=[],map=MAP[fam]||{},nmz=NAMES[fam],used=[];
 const put=(key,t,at,pi)=>{const v=val(t)*(pi?PI:1);if(G[key]!=null&&key!=='x')return;G[key]=v;giv.push({lab:(nmz[key]||key)+(pi?' (× π)':''),i:giv.length,v,t:t.replace(/\s+/g,''),k:ord(at),u:DEG[key]?'°':'',key})};
 const blank=(m)=>' '.repeat(m.length);
 /* أبعاد متوازي المستطيلات، وضلعا الموشور القائم القاعدة */
 if(k==='box')g=g.replace(new RegExp(`ابعاد(?:ها|ه)\\s*(?:هي\\s*)?[=:]?\\s*(${NM})\\s*[،,و×X*]*\\s*(${NM})\\s*[،,و×X*]*\\s*(${NM})`),(m,a,b,c,at)=>{let p=at;for(const [q,t] of [['x',a],['y',b],['z',c]]){p=s.indexOf(t,p);put(q,t,p);p+=t.length}return blank(m)});
 if(k==='prr')g=g.replace(new RegExp(`(?:طولا?\\s+)?(?:ال)?ضلع(?:يه|يها|اه|اها|ين|ي|ان|ا)?\\s*(?:ال)?(?:قائمه|قائمين|القائمين|القائمه|الزاويه\\s+القائمه)?\\s*[=:]?\\s*(${NM})\\s*[،,و]*\\s*(${NM})`),(m,a,b,at)=>{let p=s.indexOf(a,at);put('u',a,p);p=s.indexOf(b,p+a.length);put('v',b,p);return blank(m)});
 /* قطعة بحرفين: AB ، VO ، AC′ تُعرف من مكانها في الشكل */
 const pair=(a,b)=>{const V=N.V,O=N.O,i=N.b.indexOf(a.replace("'",'')),j=N.b.indexOf(b.replace("'",'')),pa=a.includes("'"),pb=b.includes("'");
  if(fam==='py'||fam==='te'){if((a===V&&b===O)||(a===O&&b===V))return 'h';if((a===V&&j>=0)||(b===V&&i>=0))return fam==='te'?'a':'e';if((a===O&&j>=0)||(b===O&&i>=0))return 'q';if(i>=0&&j>=0){const d=Math.abs(i-j);return d===1||d===n-1?'a':null}return null}
  if(fam==='co'){if(k==='cone'){if((a==='V'&&b==='O')||(a==='O'&&b==='V'))return 'h';if(a==='V'||b==='V')return 'l';if(a==='O'||b==='O')return 'r'}return null}if(fam==='sp')return a==='O'||b==='O'?'r':'d';
  if(i<0||j<0)return null;const ds=Math.abs(i-j)%4,adj=ds===1||ds===3,opp=ds===2,up=pa!==pb;if(k==='cube')return (!up&&adj)||(up&&i===j)?'a':(up&&opp)?'D':(!up&&opp)||(up&&adj)?'f':null;
  if(k==='box')return up&&opp?'D':up&&i===j?'z':!up&&adj?(Math.min(i,j)%2===0&&ds===1?'x':'y'):null;if(fam==='pr')return up&&i===j?'h':!up&&(adj||n===3)?'a':null;return null};
 const SG2="(?<![A-Z'])([A-Z]'?)\\s*([A-Z]'?)(?![A-Z'])";
 /* المعطيات: اسم المقدار ثم عدده */
 for(const q of KEYS[fam]){const key=map[q]||q;g=g.replace(new RegExp(`(${Q[q]})${SGN}\\s*(?:هو|هي|يساوي|تساوي|=|:)?\\s*(?:قياسها|قياسه|مقدارها|طوله|طولها|طول)?\\s*(${NM})(\\s*π)?`,'g'),(m,nm,t,pi,at)=>{const p=s.indexOf(t,at+m.length-t.length-(pi||'').length-1);put(key,t,p<0?at:p,!!pi);return blank(m)})}
 /* عبارات الميل: «يميل وجهه الجانبي على القاعدة بزاوية 60» */
 g=g.replace(new RegExp(`(?:و)?(?:يميل|تميل)\\s+(?:كل\\s+)?(?:ال)?(وجه|اوجه|حرف|احرف|مولد|راسم|قطر)(?:ها|ه)?(?:\\s+(?:ال)?جانبي(?:ه)?)?\\s+(?:علي|عن)\\s+(?:مستوي\\s+)?(?:ال)?قاعد(?:تها|ته|ه)\\s*(?:بزاويه)?\\s*(?:قياسها|مقدارها)?\\s*(${NM})`,'g'),(m,w,t,at)=>{put(/وجه/.test(w)?'al':'be',t,s.indexOf(t,at+m.length-t.length-1));return blank(m)});
 g=g.replace(new RegExp(`(?:و)?(?:يميل|تميل|يصنع)\\s+(?:علي|عن|مع)\\s+(?:مستوي\\s+)?(?:ال)?قاعد(?:تها|ته|ه)\\s*(?:بزاويه|زاويه)?\\s*(?:قياسها|مقدارها)?\\s*(${NM})`,'g'),(m,t,at)=>{const b=s.slice(0,at),i=Math.max(b.lastIndexOf('حرف'),b.lastIndexOf('مولد'),b.lastIndexOf('راسم'),b.lastIndexOf('قطر')),j=Math.max(b.lastIndexOf('وجه'),b.lastIndexOf('وجه'));if(i<0&&j<0)return m;put(i>j?'be':'al',t,s.indexOf(t,at+m.length-t.length-1));return blank(m)});
 g=g.replace(new RegExp(`(?:طول\\s+)?${SG2}\\s*(?:=|يساوي|طوله|طولها|:)?\\s*(${NM})(\\s*π)?`,'g'),(m,a,b,t,pi,at)=>{const key=pair(a,b);if(!key)return m;put(key,t,s.indexOf(t,at),!!pi);return blank(m)});
 giv.sort((a,b)=>a.k-b.k).forEach((q,i)=>q.i=i);
 /* المطلوب */
 const ask=(key,at,lab)=>{if(req.some(r=>r.key===key))return;req.push({t:'sv',key,at,lab:lab||nmz[key],u:DEG[key]?'°':UN[key]||''})};
 for(const q of KEYS[fam]){const key=map[q]||q;f=f.replace(new RegExp(`(${Q[q]})(${SGN})`,'g'),(m,a,b,at)=>{ask(key,at);return blank(m)})}
 /* «مساحته الجانبية والكلية» */if(/و(?:ال)كليه/.test(f)&&nmz.TA)f=f.replace(/و(?:ال)كليه/,(m,at)=>{ask('TA',at);return blank(m)});if(/و(?:ال)جانبيه/.test(f)&&nmz.LA)f=f.replace(/و(?:ال)جانبيه/,(m,at)=>{ask('LA',at);return blank(m)});
 if(k==='box'&&/ابعاد/.test(f)){['x','y','z'].forEach((q,i)=>ask(q,i));f=f.replace(/(?:و)?ابعاد(?:ها|ه)?/,blank)}
 const named=req.slice(),f1=f;/* ما يُطلب بالأحرف يبقى في النص للمحلّل العام إن احتجنا إليه */
 f=f.replace(new RegExp(`(?:طول\\s+)?${SG2}`,'g'),(m,a,b,at)=>{const key=/-\s*$/.test(f1.slice(0,at))?null:pair(a,b);if(!key)return m;ask(key,at,'طول $'+L(a+b)+'$');return blank(m)});req.sort((a,b)=>a.at-b.at);
 /* ما بقي */
 const clean=t=>{const L2=new Set([N.V,N.O,...N.b,...N.b.map(x=>x+"'")]);return t.replace(/قاعدته|قاعدتها/g,' ').replace(FILL,' ').split(/[\s،,؛;.:(){}\-=؟?!]+/).filter(w=>w&&!L2.has(w)&&!/^(?:[A-Z]'?)+$/.test(w)&&w!=='و')};
 const restG=clean(g),restF=clean(f),geo=/[⊥∥∈⊂∩∠]|-\s*[A-Z]{2}\s*-|منتصف|زوجيه/.test(g+f)||/(?:[A-Z]'?){2}/.test(f);
 const {K,by}=derive(laws,G),bad=clash(laws,G);
 return {k,fam,N,G,K,by,laws,giv,req,unread:[...restG,...restF],geo,named,restText:{g,f:f1},bad,n}}

/* النتيجة بصيغة يقرأها المُنشئ مثل أي سؤال آخر */
export function solidResult(R,raw){const {k,fam,N,K,by,giv,req}=R,X=shape(k,K,N),pt=[],nm={a:'a',P:'P',ha:'½a',r:'r',l:'ℓ',d:'d',w:'w',al:'θ',be:'θ'};
 if(fam==='py'||fam==='te')Object.assign(nm,{h:N.V+N.O,s:N.V+N.M,m:N.O+N.M,e:N.V+N.b[1],q:N.O+N.b[1],t1:N.V+N.O+N.M,t2:N.V+N.O+N.b[1],t3:N.V+N.M+N.b[1],al:`∠${N.V}${N.M}${N.O}`,be:`∠${N.V}${N.b[1]}${N.O}`});else Object.assign(nm,{h:'h',t2:'VOA',t1:'VOA'});
 const NN=q=>L(nm[q]||q),p={giv,req,unread:R.unread,notes:[],pts:[],C:[],segs:[],faces:[],named:[],circ:[],text:raw};
 if(R.bad)return {p,st:'bad',bad:giv.map(g=>g.i),assume:[]};
 const need=()=>{const o=[];for(const h of HINT[fam])if(K[h]==null&&(NAMES[fam][h])){const d=derive(R.laws,{...R.G,[h]:1.234567});if(req.every(q=>d.K[q.key]!=null)&&X===null||req.every(q=>d.K[q.key]!=null))o.push(NAMES[fam][h])}return o};
 if(!X)return {p,st:'need',need:need(),bad:[],assume:[]};
 /* المعطى الذي ليس حرفاً (قطر المكعب، الارتفاع الجانبي) يُرسم من البداية وعليه رقمه */
 for(const g of giv){if(g.key==='s'&&X.M&&!X.P[X.M[0]]){X.P[X.M[0]]=X.M[1];X.segs.push([N.V,X.M[0]],[N.O,X.M[0]])}else if((g.key==='D'||g.key==='f')&&X.dim[g.key])X.segs.push(X.dim[g.key])}
 Object.assign(p,{pts:Object.keys(X.P),segs:X.segs,faces:X.faces});const els=[...X.els];
 for(const g of giv){const d=X.dim[g.key];if(d&&(X.P[d[0]]&&X.P[d[1]]))els.push({k:'dim',id:'d'+d.map(L).join(''),a:L(d[0]),b:L(d[1]),lab:ex(g.v)||nf(g.v,2)})}
 for(const [v,a,b] of X.ra)els.push({k:'ra',id:'r'+v+a+b,p:L(v),a:L(a),b:L(b)});
 const res=req.map(q=>({v:K[q.key],det:K[q.key]!=null,two:false,all:[K[q.key]]}));
 const sol=req.map((q,i)=>{if(!res[i].det)return null;const ch=chain(by,q.key),steps=ch.map(c=>by[c].s(K,NN).replace(/\$\s+\$/g,' ')),S={pts:[],segs:[],angs:[],faces:[],P:{...X.P},steps:steps.length?steps:['معطى في السؤال.']};
  for(const c of [...new Set([...ch,q.key])]){const h=X.hl[c];if(!h)continue;if(h.m&&X.M&&!S.pts.includes(X.M[0])){S.pts.push(X.M[0]);S.P[X.M[0]]=X.M[1]}for(const e of h.s||[])if(!S.segs.some(z=>z[0]===e[0]&&z[1]===e[1]))S.segs.push([...e,'hi']);if(h.a&&c===q.key)S.angs.push(...h.a)}return S});
 const miss=res.some(r=>!r.det);return {p,st:'ok',bad:[],assume:[],P:X.P,pl:()=>({n:[0,1,0],o:[0,0,0]}),res,sol,dof:miss?1:0,need:miss?need():[],els,solid:k}}

/* نص مكافئ بالرموز: يُستعمل حين يحوي السؤال علاقات أخرى (زاوية زوجية بأحرف، منتصف حرف…) فيحلّه المحلّل العام */
export function rewrite(R){const {k,N,K,restText}=R,nu=x=>ex(x).replace(/π.*/,'')||String(+x.toFixed(9));if(K.a==null&&K.x==null)return null;const b=N.b;let g='';
 if(k==='py4'&&K.h)g=`مربع ${b.join('')} ، ${b[0]}${b[1]} = ${nu(K.a)} ، ${N.O} منتصف ${b[0]}${b[2]} ، ${N.O} منتصف ${b[1]}${b[3]} ، ${N.V}${N.O} ⊥ (${b.join('')}) ، ${N.V}${N.O} = ${nu(K.h)}`;
 else if(k==='py3'&&K.h)g=`مثلث ${b.join('')} متساوي الأضلاع ، ${b[0]}${b[1]} = ${nu(K.a)} ، ${N.V}${N.O} ⊥ (${b.join('')}) ، ${N.O} ∈ (${b.join('')}) ، ${N.V}${N.O} = ${nu(K.h)} ، ${N.V}${b[0]} = ${N.V}${b[1]} ، ${N.V}${b[1]} = ${N.V}${b[2]}`;
 else if(k==='cube')g=`مكعب ${b.join('')}${b.map(x=>x+"'").join('')} طول حرفه ${nu(K.a)}`;
 else if(k==='box'&&K.z)g=`متوازي مستطيلات ${b.join('')}${b.map(x=>x+"'").join('')} ابعاده ${nu(K.x)} و ${nu(K.y)} و ${nu(K.z)}`;
 else return null;const sq=t=>t.replace(/\s+/g,' ').replace(/^[\s،,.؛و]+/,'').trim(),drop=t=>sq(t.replace(/(?<![\u0621-\u064A])(?:ال)?(?:هرم|مكعب|متوازي\s+(?:ال)?مستطيلات|رباعي|ثلاثي|منتظم|قائم|قاعدته|طول)(?![\u0621-\u064A])/g,' ').replace(new RegExp(`${N.V}\\s*-\\s*${b.join('')}`),' ').replace(new RegExp(`(?:ال)?(?:مربع|مثلث)?\\s*${b.join('')}(?:${b.map(x=>x+"'").join('')})?`),' ').replace(/(?:و)?مركزها\s*[A-Z]|(?:و)?عمود\s+علي\s+(?:مستوي\s+)?(?:ال)?قاعده/g,' '));
 const f2=sq(restText.f).replace(/(?:مستوي\s+)?(?:ال)?(?:قاعدته|قاعده)(?!\s*[A-Z])/g,'('+b.join('')+')');return {base:g,text:g+' ، '+drop(restText.g)+' . جد '+f2}}
/* جواب المحلّل العام + ما طُلب بأسمائه (الحجم، المساحة…) من القوانين، على الشكل نفسه */
export function mergeSolid(R,g,raw,baseLabs){const r={...g,p:{...g.p,text:raw},solid:R.k};r.p.giv=[...R.giv,...g.p.giv.filter(x=>!baseLabs.has(x.lab)).map(x=>({...x,lab:x.lab+(x.t!=null?' = '+x.t+(x.u||''):''),t:null}))].map((x,i)=>({...x,i}));
 if(R.named.length){const E=solidResult({...R,req:R.named,unread:[]},raw);if(E.st==='ok'){const b=R.N.b,m=g.P[b[1]]&&g.P[b[2]]?[0,1,2].map(i=>(g.P[b[1]][i]+g.P[b[2]][i])/2):null;r.p.req=[...R.named,...g.p.req];r.res=[...E.res,...g.res];r.sol=[...E.sol.map(S=>S&&{...S,pts:m?S.pts:[],P:{...g.P,...(m?Object.fromEntries(S.pts.map(n=>[n,m])):{})}}),...g.sol]}}return r}
