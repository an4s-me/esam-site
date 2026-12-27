/* «اكتب السؤال»: يقرأ نص مسألة بالعربية، يحوّل معطياتها إلى قيود، يحلّها عددياً فيُبنى الشكل بمقاساته،
   ثم يحسب المطلوب ويفحص هل المعطيات كافية أو ناقصة أو متناقضة. رياضيات صِرفة بلا واجهة. */
import {D2R,add,sub,mul,dot,cross,len,norm,dist,mid,ang,foot,footP,nf,ex,exn,exp,eqx} from './m.js';
import {solid,solidResult,rewrite,mergeSolid} from './solid.js';

const DIG=s=>s.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/٫/g,'.');
const fold=s=>s.replace(/[\u064B-\u0652\u0640\u200e\u200f\u2066-\u2069]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه');
const NUM='(?:(?:\\d+(?:\\.\\d+)?)?\\s*√\\s*\\d+(?:\\.\\d+)?|\\d+(?:\\.\\d+)?)(?:\\s*\\/\\s*\\d+)?';
const numVal=t=>{t=t.replace(/\s+/g,'');let d=1;const q=t.split('/');if(q[1])d=+q[1];const m=/^(\d+(?:\.\d+)?)?√(\d+(?:\.\d+)?)$/.exec(q[0]);return (m?(m[1]?+m[1]:1)*Math.sqrt(+m[2]):+q[0])/d};
const p1="[A-Z]'*",SG=`(?<![A-Z'{])(${p1})(${p1})(?![A-Z'])`,PT=`(?<![A-Z'{])(${p1})(?![A-Z'])`,PL='\\{([^}]+)\\}',TR=`(?<![A-Z'{])(${p1})(${p1})(${p1})(?![A-Z'])`,QD=`(?<![A-Z'{])(${p1})(${p1})(${p1})(${p1})(?![A-Z'])`;
const L=n=>n.replace(/'/g,'′'),spl=s=>s.match(/[A-Z]'*/g)||[];

/* ---------- توحيد الصياغة ---------- */
function canon(raw){let s=fold(DIG(raw)).replace(/(\d+(?:\.\d+)?)?\s*(?:ال)?جذر\s*(?:ال)?(\d+)/g,(m,a,b)=>(a||'')+'√'+b).replace(/(\d)\s*(?:درجات|درجه)(?![\u0621-\u064A])/g,'$1 ').replace(/[$△▲]/g,' ').replace(/[′’‘ʹ`´]/g,"'").replace(/[–—−]/g,'-').replace(/\\/g,' ');
 s=s.replace(/(\d)\s*(?:cm|CM|Cm|سم|سنتيمترا?|سنتمترا?|وحدات|وحده|امتار|مترا|متر|م)(?:\s*[²2])?(?![\u0621-\u064Aa-zA-Z0-9])/g,'$1 ').replace(/(\d)\s*(?:°|درجات|درجه|º)/g,'$1 ');
 s=s.replace(/\bm\s*(?=[∠<(])/g,'').replace(/<\s*(?=[A-Za-z]{1,3})/g,'∠').replace(/[a-z]/g,c=>c.toUpperCase());
 const R=(a,b)=>{s=s.replace(a,b)};
 R(/(?:ال)?(مثلث|مربع|مستطيل|معين|شكل|رباعي)\s*\(\s*([A-Z' ]+)\)/g,'$1 $2');R(/([A-Z])\s+(?=[A-Z]'*\s*[A-Z]?'*(?:\s|$))(?=[A-Z]\s+[A-Z])/g,'$1');
 R(/(?<![\u0621-\u064A])(مثلث|مربع|مستطيل|معين|عمود|منتصف|قطر|مركز)ا(?![\u0621-\u064A])/g,'$1');R(/قائما(?=\s)/g,'قائم');R(/متساويا?(?=\s+(?:الاضلاع|الساقين))/g,'متساوي');
 /* (D)-AC-(B): حرف مفرد بين قوسين يكون نقطة إن ظهر في اسم قطعة، وإلا فهو مستوٍ */
 R(/\(\s*([A-Z])\s*\)\s*-\s*([A-Z]'*[A-Z]'*)\s*-\s*\(\s*([A-Z])\s*\)/g,(m,a,e,b)=>[a,b].every(c=>new RegExp('[A-Z]\'?'+c+'|'+c+'\'?[A-Z]').test(s))?a+'-'+e+'-'+b:m);
 /* المستويات */
 R(/(?:ال)?مستوي(?:ات|ين|ان)?\s*(?:ال)?(?:مثلث|مربع|مستطيل|معين|متوازي\s+الاضلاع|شكل|قاعده)\s*([A-Z][A-Z']*)/g,'{$1}');R(/(?:ال)?مستوي\s+(?:هذه\s+)?الدائره/g,'{@c}');R(/(?:ال)?مستوي\s+(?:ال)?(?:مثلث|مربع|مستطيل|معين|شكل|قاعده)(?![\u0621-\u064A])/g,'{@}');R(/مستوي(?:ه|ها)(?![\u0621-\u064A])/g,'{@}');
 R(/(?:ال)?(?:مستويين|مستويان|مستوي)?\s*\(\s*([A-Z]'*(?:\s*[A-Z]'*){0,3})\s*\)/g,(m,a)=>'{'+a.replace(/\s/g,'')+'}');R(/(?:ال)?مستوي\s+([A-Z][A-Z']{0,5})(?![A-Z'])/g,'{$1}');
 /* «عمودي على القاعدة ABCD» ثم «O في القاعدة»: القاعدة هي المستوي (ABCD) */
 R(/(?<![\u0621-\u064A])((?:و)?(?:علي|في|من|عن))\s+(?:مستوي\s+)?(?:ال)?قاعد(?:ته|تها|ه)\s+(?:ال)?(?:مربع|مستطيل|مثلث)?\s*([A-Z]'?[A-Z]'?[A-Z]'?(?:[A-Z]'?)?)(?![A-Z'])/g,'$1 {$2}');{const bs=/(?:قاعده|قاعدته|قاعدتها)\s+(?:ال)?(?:مربع|مستطيل|مثلث)?\s*([A-Z]'?[A-Z]'?[A-Z]'?(?:[A-Z]'?)?)(?![A-Z'])/.exec(s)||/(?:مربع|مستطيل)\s+([A-Z]{4})(?![A-Z'])/.exec(s)||/(?<![A-Z'])([A-Z]{4})\s*(?:هو\s+)?(?:مربع|مستطيل|معين)/.exec(s)||/\{([A-Z]{3,4})\}/.exec(s);if(bs)R(/(?<![\u0621-\u064A])(?:(و)?(علي|في|من|عن)\s+(?:مستوي\s+)?(?:ال)?قاعد(?:ته|تها|ه)|(و)?بالقاعده)(?![\u0621-\u064A])/g,(m,w,p,w2)=>(w||w2||'')+(p||'في')+' {'+bs[1]+'}')}
 /* صيغ الميل كلها على لفظ واحد */
 R(/(?<![\u0621-\u064A])(و)?(?:تميل|تمايل)(?![\u0621-\u064A])/g,'$1يميل');R(/(?<![\u0621-\u064A])(و)?(?:تصنع)(?![\u0621-\u064A])/g,'$1يصنع');R(/(?<![\u0621-\u064A])مائله(?![\u0621-\u064A])/g,'مائل');R(/(?:ال)?قطعه\s+مستقيمه?\s+(?=[A-Z])/g,'');/* «AB طولها 8 تميل على…»: الفاعل يتكرر حتى يُقرأ الطول والميل كلاهما */R(/(?<![A-Z'])([A-Z]'?[A-Z]'?)\s+طوله?ا?\s+([^،.\n]{1,18}?)\s*(?:و\s*)?(?=(?:يميل|يصنع)(?![\u0621-\u064A]))/g,'$1 = $2 ، $1 ');
 /* علاقات بالكلمات */
 R(/(?:عموديان?|عموديه|عمودي|عمود|متعامد(?:ان|ه|ين)?)\s+(?:علي|مع)/g,'⊥');R(/(?<![\u0621-\u064A])(?:و)?(?:يعامد|تعامد)(?![\u0621-\u064A])/g,'⊥');
 R(/(?<![\u0621-\u064A])(?:يوازي|توازي)(?![\u0621-\u064A])|موازيه?\s+(?:ل(?:ل)?)|\/\/|\|\|/g,'∥');
 R(/(?<![\u0621-\u064A])(?:حيث\s+)?(?:تنتمي|ينتمي)\s+(?:الي|ل)/g,'∈');R(/(?:محتوي?|محتواه)\s+في|(?<![\u0621-\u064A])جزء\s+من/g,'⊂');R(/(?<![\u0621-\u064A])(?:يقع|تقع|واقعه?|مرسومه?)\s+(?:في|علي)/g,'⊂');
 R(/(?<![\u0621-\u064A])(?:يساوي|تساوي|يساويان)(?![\u0621-\u064A])/g,'=');/* الزاوية بين مستويين، أو ميل مستوٍ على مستوٍ: هي الزاوية الزوجية */
 R(/(?:ال)?زاويه\s+(?:ال)?(?:محصوره\s+)?بين\s*(?=\{[^}]*\}\s*و\s*\{)/g,'§ بين ');R(/(?<![\u0621-\u064A])(?:(?:ال)?زاويه\s+)?(?:ال)?ميل\s*(\{[^}]*\})\s*(?:علي|عن)\s*(\{[^}]*\})/g,'§ بين $1 و $2');R(/(?:لل|ال|ل)?(?:زاويه\s+)?(?:لل|ال)?زوجيه/g,'§');
 R(/(?:قياس\s+)?(?:ال)?زاويه\s*∠?\s*(?=[A-Z])/g,'∠');R(/قياس\s+∠/g,'∠');R(/∠\s*\(?\s*([A-Z][A-Z' ]*)\)?/g,(m,a)=>'∠'+a.replace(/\s/g,'')+' ');
 R(/(?<![\u0621-\u064A])(?:ال)?(?:مستقيم|قطعه\s+المستقيمه?|قطعه\s+المستقيم|قطعه|ضلع|حرف|شعاع|مائل|وتر)\s+(?=[A-Z])/g,'');
 return s}

/* ---------- القراءة ---------- */
const RQ=/(?<![\u0621-\u064A])(?:فجد|جد|اوجد|فاوجد|احسب|فاحسب|المطلوب|كم(?=\s)|[فو]?ما(?=\s+(?:هو\s+|هي\s+|مقدار\s+)?(?:طول|قياس|مساحه|بعد|المسافه|محيط|زاويه|ميل))|(?:و?(?:برهن|فبرهن|اثبت|فاثبت|بين|فبين|بيّن))\s+(?:علي\s+)?ان)(?![\u0621-\u064A])/g;
const STOP=new Set('في من علي الي و ان اذا كان كانت كانا فان ثم حيث لتكن ليكن لدينا نقطه النقطه نقاط النقاط هو هي به بها له لها التي الذي طول الطول قياس يساوي مع كل كلا كلاهما بحيث علما اذ عند احدي احد خارج مرسوم مرسومه رسم رسمنا ارسم اعطيت اعطي معطي المعطيات اقيم اقمنا انزل انزلنا نازل النازل العمود عمودا عمود قطعه مستقيم المستقيم مستوي المستوي مثلث المثلث بزاويه زاويه الزاويه مقدارها قياسها طوله طولها ما كم الشكل فيه فيها بين لا تقع يقع هذا هذه ذلك نقطتين نقطتان مختلفتان وكان وكانت وليكن ولتكن فيكون يكون تكون وان والنقطه الاتيه نرسم نصل وصلنا مد من خط هما هم ايضا او فقط'.split(' '));

export function parse(raw){
 const base=canon(raw),nums=[];{const r=new RegExp(NUM,'g');let m;while(m=r.exec(base))nums.push(m.index)}
 let s=base;const pts=new Set(),C=[],segs=[],faces=[],req=[],named=[],circ=[],giv=[];let lastPoly=null;const notes=[];
 /* تقسيم إلى معطيات ومطلوب */
 const marks=[];{RQ.lastIndex=0;let m;while(m=RQ.exec(base))marks.push([m.index,m[0],/برهن|اثبت|بين|بيّن/.test(m[0])?'prove':'find',m[0].length]);const g=/(?:اذا\s+علمت|اذا\s+كان|علما\s+ان|علما\s+بان|اذا\s+علم|(?<![\u0621-\u064A])حيث(?![\u0621-\u064A]))/g;while(m=g.exec(base))marks.push([m.index,m[0],'given',m[0].length])}
 marks.sort((a,b)=>a[0]-b[0]);const zone=i=>{let z='given';for(const k of marks)if(k[0]<=i)z=k[2];return z};
 for(const k of marks)s=s.slice(0,k[0])+'\u0001'.repeat(k[3])+s.slice(k[0]+k[3]);
 const P=n=>{pts.add(n);return n},seg=(a,b)=>{P(a);P(b);if(a!==b&&!segs.some(q=>(q[0]===a&&q[1]===b)||(q[0]===b&&q[1]===a)))segs.push([a,b]);return [a,b]},
  plane=k=>{if(k==='@c')return {c:0};if(k==='@')return lastPoly?{p:lastPoly}:null;const q=spl(k);if(q.length===1){if(!named.includes(k))named.push(k);return {n:k}}if(q.length<3)return null;q.forEach(P);if(!faces.some(f=>f.length===q.length&&q.every(x=>f.includes(x))))faces.push(q);return {p:q}},
  ord=(m,g)=>{const i=m.index+m[0].lastIndexOf(m[g]);let k=-1;for(let j=0;j<nums.length;j++)if(nums[j]<=i+1)k=j;return k},
  G=(lab,c,num,unit)=>{const g={lab,i:giv.length,at:AT};if(num){g.v=numVal(num.t);g.t=num.t.replace(/\s+/g,'');g.k=num.k;g.u=unit||''}giv.push(g);for(const x of [].concat(c)){x.g=g.i;C.push(x)}};
 /* يطبّق نمطاً ويستهلك ما قرأه. fn يعيد false إن لم يصلح */
 let AT=0;const eat=(re,fn,z)=>{re=new RegExp(re,'g');let m;while(m=re.exec(s)){if(z&&zone(m.index)!==z)continue;const q0=req.length;AT=m.index;if(fn(m)===false)continue;for(let i=q0;i<req.length;i++)req[i].at=m.index;s=s.slice(0,m.index)+m[0].replace(/[^\n،؛]/g,'\u0001')+s.slice(m.index+m[0].length)}},
  gv=(re,fn)=>eat(re,fn,'given');
 const poly=(q,kind)=>{q.forEach(P);q.forEach((p,j)=>seg(p,q[(j+1)%q.length]));if(!faces.some(f=>f.length===q.length&&q.every(x=>f.includes(x))))faces.push(q);lastPoly=q;return q},
  plg=q=>({t:'pgm',q}),N=(m,g)=>m[g]==null?null:{t:m[g],k:ord(m,g)},nm=q=>'$'+q.map(L).join('')+'$',pn=o=>o.n?'$('+o.n+')$':o.p?'$('+o.p.map(L).join('')+')$':'مستوي الدائرة';

 /* 0) شكل موصوف ثم «في (X)»: تُستهلك عبارة المستوي وحدها */
 {const r=new RegExp(`(?<![A-Z'{])((?:${p1}){3,4})(?![A-Z'])((?:\\s+(?:هو|مثلث|مربع|مستطيل|معين|متوازي|متساوي|قائم|الاضلاع|الساقين|الزاويه|في\\s+[A-Z]))+)\\s*(?:⊂|في|∈)\\s*${PL}`,'g');let m;while(m=r.exec(s)){if(zone(m.index)!=='given')continue;const o=plane(m[3]),q=spl(m[1]);if(!o)continue;q.forEach(P);G('$'+q.map(L).join('')+' ⊂$ '+pn(o),q.map(p=>({t:'in',p,o})));const k=m.index+m[0].search(/(?:⊂|في|∈)\s*\{[^}]+\}$/);s=s.slice(0,k)+'\u0001'.repeat(m.index+m[0].length-k)+s.slice(m.index+m[0].length)}}
 /* 1) المجسمات */
 gv(`(?:ال)?مكعب\\s+([A-Z][A-Z' ]+?)?\\s*(?:طول\\s+)?(?:حرفه|ضلعه)\\s*=?\\s*(${NUM})`,m=>box(m[1],[N(m,2)],'مكعب'));
 gv(`(?:ال)?متوازي\\s+(?:ال)?مستطيلات\\s+([A-Z][A-Z' ]+?)?\\s*ابعاده\\s*=?\\s*(${NUM})\\s*[،,و×xX*]*\\s*(${NUM})\\s*[،,و×xX*]*\\s*(${NUM})`,m=>box(m[1],[N(m,2),N(m,3),N(m,4)],'متوازي مستطيلات'));
 function box(nmz,ns,kd){let q=nmz?spl(nmz):[];if(q.length!==8)q=['A','B','C','D',"A'","B'","C'","D'"];const [a,b,c,d,e,f,g,h]=q;poly([a,b,c,d]);faces.push([e,f,g,h]);[[e,f],[f,g],[g,h],[h,e],[a,e],[b,f],[c,g],[d,h]].forEach(x=>seg(...x));q.forEach(P);
  const n1=ns[0],n2=ns[1]||n1,n3=ns[2]||n1;C.push(plg([a,b,c,d]),{t:'perp',a:[a,b],b:[a,d]},{t:'perp',a:[a,e],b:[a,b]},{t:'perp',a:[a,e],b:[a,d]},plg([a,b,f,e]),plg([b,c,g,f]),plg([a,d,h,e]));
  if(ns.length===1)G(kd+' طول حرفه',[{t:'len',a:[a,b],v:0},{t:'len',a:[a,d],v:0},{t:'len',a:[a,e],v:0}],n1);else{G('الطول $'+L(a+b)+'$',{t:'len',a:[a,b],v:0},n1);G('العرض $'+L(b+c)+'$',{t:'len',a:[b,c],v:0},n2);G('الارتفاع $'+L(a+e)+'$',{t:'len',a:[a,e],v:0},n3)}lastPoly=[a,b,c,d]}
 gv(`(?:ال)?هرم\\s+(?:رباعي\\s+)?منتظم\\s+([A-Z][A-Z' ]*?)\\s*(?=[^A-Z'\\s])`,m=>{const q=spl(m[1]);if(q.length!==5)return false;const [v,a,b,c,d]=q;poly([a,b,c,d]);for(const x of [a,b,c,d]){seg(v,x)}faces.push([v,a,b],[v,b,c],[v,c,d],[v,d,a]);lastPoly=[a,b,c,d];G('هرم رباعي منتظم '+nm(q),[plg([a,b,c,d]),{t:'perp',a:[a,b],b:[a,d]},{t:'eq',a:[a,b],b:[a,d],r:1},{t:'eq',a:[v,a],b:[v,b],r:1},{t:'eq',a:[v,a],b:[v,c],r:1},{t:'eq',a:[v,a],b:[v,d],r:1}])});

 gv(`(?:ذو\\s+(?:اربعه\\s+وجوه|وجوه\\s+اربعه|الوجوه\\s+الاربعه)|رباعي\\s+(?:ال)?وجوه)\\s+(?:ال)?منتظم\\s*([A-Z])\\s*-?\\s*([A-Z]{3})(?:\\s*(?:و)?طول\\s+حرفه\\s*=?\\s*(${NUM}))?`,m=>{const v=m[1],[a,b,c]=spl(m[2]);poly([a,b,c]);faces.push([v,a,b],[v,b,c],[v,c,a]);for(const x of [a,b,c])seg(v,x);lastPoly=[a,b,c];G('رباعي وجوه منتظم $'+v+a+b+c+'$',[[b,c],[c,a],[v,a],[v,b],[v,c]].map(e=>({t:'eq',a:[a,b],b:e,r:1})));if(m[3])G('طول الحرف',{t:'len',a:[a,b],v:0},N(m,3))});
 /* 2) أشكال مستوية. الوصف قد يسبق الاسم أو يلحقه */
 const quad=(q,k)=>{const [a,b,c,d]=q;poly(q);const cs=[plg(q)];if(k==='مربع'||k==='مستطيل')cs.push({t:'perp',a:[a,b],b:[a,d]});if(k==='مربع'||k==='معين')cs.push({t:'eq',a:[a,b],b:[a,d],r:1});G(k+' '+nm(q),cs);return q};
 const QK='مربع|مستطيل|معين|متوازي\\s+(?:ال)?اضلاع',side=(q,n)=>G('طول ضلع '+nm(q),{t:'len',a:[q[0],q[1]],v:0},n);
 gv(`(?:ال)?(${QK})\\s*${QD}(?:\\s*(?:و)?طول\\s+(?:ضلعه|ضلع\\s+\\S+)\\s*=?\\s*(${NUM}))?`,m=>{const q=quad(m.slice(2,6),m[1].replace(/\s+(?:ال)?/,' '));if(m[6])side(q,N(m,6))});
 gv(`${QD}\\s*(?:هو\\s+)?(${QK})(?:\\s*(?:و)?طول\\s+ضلعه\\s*=?\\s*(${NUM}))?`,m=>{const q=quad(m.slice(1,5),m[5].replace(/\s+(?:ال)?/,' '));if(m[6])side(q,N(m,6))});
 const tri=(q,tail,m,off)=>{poly(q);let any=false;const t=tail||'';let r;
  if(/متساوي\s+الاضلاع/.test(t)){G('مثلث '+nm(q)+' متساوي الأضلاع',[{t:'eq',a:[q[0],q[1]],b:[q[1],q[2]],r:1},{t:'eq',a:[q[1],q[2]],b:[q[2],q[0]],r:1}]);any=true}
  if(r=/قائم\s+(?:ال)?∠?\s*(?:الزاويه\s*)?(?:في|عند)?\s*([A-Z]'*)/.exec(t)){const v=r[1],o=q.filter(x=>x!==v);if(o.length===2){G('مثلث '+nm(q)+' قائم الزاوية في $'+L(v)+'$',{t:'perp',a:[v,o[0]],b:[v,o[1]]});any=true}}
  if(/متساوي\s+الساقين/.test(t)){r=/(?:راسه|في|عند)\s*([A-Z]'*)/.exec(t.replace(/قائم[^،]*?[A-Z]'*/,''));const v=r&&q.includes(r[1])?r[1]:(/قائم[^A-Z]*([A-Z]'*)/.exec(t)||[])[1];if(v&&q.includes(v)){const o=q.filter(x=>x!==v);G('$'+L(v+o[0])+' = '+L(v+o[1])+'$ (متساوي الساقين)',{t:'eq',a:[v,o[0]],b:[v,o[1]],r:1})}else notes.push('مثلث '+nm(q)+' متساوي الساقين: اكتب أي ضلعين متساويان، مثل $AB = AC$.')}
  if(!any&&!/متساوي/.test(t))giv.push({lab:'مثلث '+nm(q),i:giv.length})};
 const TD='(?:متساوي\\s+الاضلاع|متساوي\\s+الساقين(?:\\s+راسه\\s+[A-Z]\'*)?|قائم\\s+الزاويه(?:\\s+(?:في|عند)\\s+[A-Z]\'*)?|قائم\\s+(?:في|عند)\\s+[A-Z]\'*)',TT=`((?:\\s*(?:و)?${TD})*)(?:\\s*[،,]?\\s*(?:و)?طول\\s+(?:ضلعه|كل\\s+ضلع(?:\\s+فيه)?)\\s*=?\\s*(${NUM}))?`;
 gv(`(?:ال)?مثلث\\s*${TR}(?:\\s*(?:مثلث|هو))?${TT}`,m=>{const q=m.slice(1,4);tri(q,m[4]);if(m[5])side(q,N(m,5))});
 gv(`${TR}\\s*(?:هو\\s+)?(?:مثلث\\s*)(?=.)${TT}`,m=>{const q=m.slice(1,4);tri(q,m[4]);if(m[5])side(q,N(m,5))});
 gv(`${TR}\\s*(${TD}(?:\\s*(?:و)?${TD})*)(?:\\s*[،,]?\\s*(?:و)?طول\\s+(?:ضلعه|كل\\s+ضلع(?:\\s+فيه)?)\\s*=?\\s*(${NUM}))?`,m=>{const q=m.slice(1,4);tri(q,m[4]);if(m[5])side(q,N(m,5))});

 /* 3) الدائرة */
 gv(`(?:ال)?دائره(?:\\s+(?:التي\\s+)?مركزها)?\\s*${PT}(?:\\s*[،,]?\\s*(?:و)?(?:طول\\s+)?نصف\\s+قطرها\\s*=?\\s*(${NUM}))?`,m=>{if(circ.length)return false;circ.push({o:P(m[1])});giv.push({lab:'دائرة مركزها $'+L(m[1])+'$',i:giv.length});if(m[2])G('نصف قطر الدائرة',{t:'rad',v:0},N(m,2))});
 gv(`(?:(?:ل)?دائره|(?:طول\\s+)?)\\s*نصف\\s+قطر(?:ها)?(?:\\s+(?:ال)?دائره)?\\s*=?\\s*(${NUM})`,m=>{if(!circ.length)circ.push({o:null});G('نصف قطر الدائرة',{t:'rad',v:0},N(m,1))});
 gv(`${SG}\\s*قطر(?:ا)?\\s*(?:في|ل)?\\s*(?:ال|ل)?دائره|(?:قطر\\s+(?:ال)?دائره|(?:ال)?دائره\\s+قطرها)\\s*(?:هو\\s+)?${SG}`,m=>{const a=m[1]||m[3],b=m[2]||m[4];if(!circ.length)circ.push({o:null});const c=circ[0];seg(a,b);if(!c.o){c.o='O';while(new RegExp('(?<![A-Z])'+c.o+'(?![A-Z])').test(base)&&c.o!=='M')c.o='M';c.auto=1;P(c.o)}G('$'+L(a+b)+'$ قطر الدائرة',[{t:'mid',p:c.o,a,b},{t:'onc',p:a},{t:'onc',p:b}])});
 gv(`${PT}\\s*(?:∈|⊂|نقطه\\s+(?:علي|من))\\s*(?:محيط\\s+)?(?:ال)?دائره`,m=>{if(!circ.length)return false;P(m[1]);G('$'+L(m[1])+'$ على الدائرة',{t:'onc',p:m[1]})});

 /* 4) علاقات فيها مستويات */
 gv(`(?:مسقط|مسقطه|مسقطا)\\s*${SG}\\s*علي\\s*${PL}\\s*(?:هو|=)\\s*${SG}`,m=>prj(m[1],m[2],m[4],m[5],m[3]));gv(`${SG}\\s*(?:هو\\s+)?مسقط\\s*${SG}\\s*(?:علي\\s*)${PL}`,m=>prj(m[3],m[4],m[1],m[2],m[5]));
 function prj(a,b,a2,b2,k){const o=plane(k);if(!o)return false;seg(a,b);seg(a2,b2);const c=[];for(const [x,y] of [[a,a2],[b,b2]]){if(x===y)c.push({t:'in',p:x,o});else{seg(x,y);c.push({t:'ftP',p:x,q:y,o})}}G('$'+L(a2+b2)+'$ مسقط $'+L(a+b)+'$ على '+pn(o),c)}
 gv(`${TR}\\s*(?:هو\\s+)?مسقط\\s*(?:ال)?(?:مثلث\\s*)?${TR}\\s*(?:علي\\s*)${PL}`,m=>{const o=plane(m[7]);if(!o)return false;const c=[];poly(m.slice(4,7));poly(m.slice(1,4));for(let i=0;i<3;i++){const x=m[4+i],y=m[1+i];if(x===y)c.push({t:'in',p:x,o});else{seg(x,y);c.push({t:'ftP',p:x,q:y,o})}}lastPoly=m.slice(4,7);G(nm(m.slice(1,4))+' مسقط '+nm(m.slice(4,7))+' على '+pn(o),c)});
 gv(`${PT}\\s*(?:هو\\s+|هي\\s+)?(?:مسقط|موقع\\s+العمود\\s+(?:النازل\\s+)?من)\\s*${PT}\\s*علي\\s*${PL}`,m=>{const o=plane(m[3]);if(!o)return false;seg(m[1],m[2]);G('$'+L(m[1])+'$ مسقط $'+L(m[2])+'$ على '+pn(o),{t:'ftP',p:m[2],q:m[1],o})});
 gv(`${PT}\\s*(?:هو\\s+|هي\\s+)?(?:مسقط|موقع\\s+العمود\\s+(?:النازل\\s+)?من)\\s*${PT}\\s*علي\\s*${SG}`,m=>{seg(m[1],m[2]);seg(m[3],m[4]);G('$'+L(m[1])+'$ موقع العمود من $'+L(m[2])+'$ على $'+L(m[3]+m[4])+'$',{t:'ftL',p:m[2],q:m[1],a:m[3],b:m[4]})});
 gv(`${PL}\\s*∩\\s*${PL}\\s*=\\s*${SG}|${SG}\\s*(?:هو\\s+)?(?:خط\\s+)?تقاطع\\s*${PL}\\s*و\\s*${PL}|${PL}\\s*و\\s*${PL}\\s*(?:يتقاطعان|متقاطعان)\\s*(?:في|ب)?\\s*${SG}`,m=>{const q=m.slice(1);const [k1,k2,a,b]=q[0]?q:q[4]?[q[6],q[7],q[4],q[5]]:[q[8],q[9],q[10],q[11]];const o1=plane(k1),o2=plane(k2);if(!o1||!o2)return false;seg(a,b);G(pn(o1)+' $∩$ '+pn(o2)+' $= '+L(a+b)+'$',[a,b].flatMap(p=>[{t:'in',p,o:o1},{t:'in',p,o:o2}]).filter(c=>!(c.o.p&&c.o.p.includes(c.p))))});
 /* الزاوية الزوجية */
 const DH=`(?:§\\s*(?:هي\\s+)?)?${PT}\\s*-\\s*${SG}\\s*-\\s*${PT}(?:\\s*§)?`,DP=`§\\s*(?:ال)?(?:بين|التي\\s+(?:ضلعاها|وجهاها))\\s*${PL}\\s*و\\s*${PL}`,EQ='\\s*(?:هو|هي)?\\s*(?:مقدارها|قياسها)?\\s*=?\\s*';
 const dl=m=>`$${L(m[1])}–${L(m[2]+m[3])}–${L(m[4])}$`;
 gv(`(?:قياس\\s+)?${DH}${EQ}(${NUM})`,m=>{seg(m[2],m[3]);P(m[1]);P(m[4]);G('الزاوية الزوجية '+dl(m),{t:'dih',d:m[1],a:m[2],c:m[3],b:m[4],v:0},N(m,5),'°')});
 gv(`(?:قياس\\s+)?§\\s*${PL}\\s*-\\s*${SG}\\s*-\\s*${PL}${EQ}(${NUM})`,m=>{const o=plane(m[1]),w=plane(m[4]);if(!o||!w)return false;seg(m[2],m[3]);G('الزاوية الزوجية بين '+pn(o)+' و '+pn(w),{t:'dhP',o,w,v:0},N(m,5),'°')});
 gv(`(?:قياس\\s+)?${DP}${EQ}(${NUM})`,m=>{const o=plane(m[1]),w=plane(m[2]);if(!o||!w)return false;G('الزاوية الزوجية بين '+pn(o)+' و '+pn(w),{t:'dhP',o,w,v:0},N(m,3),'°')});
 gv(`(?:و)?يميل\\s*${PL}\\s*(?:علي)\\s*${PL}\\s*بزاويه(?:\\s*(?:قياسها|مقدارها))?\\s*=?\\s*(${NUM})`,m=>{const o=plane(m[1]),w=plane(m[2]);if(!o||!w)return false;G('الزاوية الزوجية بين '+pn(o)+' و '+pn(w),{t:'dhP',o,w,v:0},N(m,3),'°')});
 gv(`(?:و)?يميل\\s*${SG}\\s*(?:علي|عن)\\s*${PL}\\s*بزاويه(?:\\s*(?:قياسها|مقدارها))?\\s*=?\\s*(${NUM})`,m=>incG(m[1],m[2],m[3],N(m,4)));
 gv(`${PL}\\s*(?:يميل|مائل)\\s*(?:علي)\\s*${PL}\\s*بزاويه(?:\\s*(?:قياسها|مقدارها))?\\s*=?\\s*(${NUM})`,m=>{const o=plane(m[1]),w=plane(m[2]);if(!o||!w)return false;G('الزاوية الزوجية بين '+pn(o)+' و '+pn(w),{t:'dhP',o,w,v:0},N(m,3),'°')});
 gv(`∠(${p1})(${p1})(${p1})\\s*(?:هي\\s+)?(?:∠|زاويه\\s+|الزاويه\\s+)?(?:ال)?عائده\\s*(?:ل)?§\\s*(?:${PL}|${PT})\\s*-\\s*${SG}\\s*-\\s*(?:${PL}|${PT})`,m=>{const [,a,v,b,k1,q1,e,f,k2,q2]=m;seg(v,a);seg(v,b);seg(e,f);const c=[{t:'onl',p:v,a:e,b:f},{t:'perp',a:[v,a],b:[e,f]},{t:'perp',a:[v,b],b:[e,f]}];for(const [k,x] of [[k1,a],[k2,b]])if(k){const o=plane(k);if(!o)return false;c.push(...[x,e,f].map(p=>({t:'in',p,o})))}G('$∠'+L(a+v+b)+'$ عائدة للزوجية التي حرفها $'+L(e+f)+'$',c)});
 gv(`${SG}\\s*غير\\s*⊥\\s*${PL}`,m=>{if(!plane(m[3]))return false;seg(m[1],m[2]);giv.push({lab:'$'+L(m[1]+m[2])+'$ غير عمودي على '+pn(plane(m[3])),i:giv.length})});
 gv(`${SG}\\s*و\\s*${SG}\\s*(?:هما\\s+)?مسقطا\\s*${SG}\\s*و\\s*${SG}\\s*علي\\s*${PL}`,m=>{prj(m[5],m[6],m[1],m[2],m[9]);prj(m[7],m[8],m[3],m[4],m[9])});
 gv(`${SG}\\s*(?:يميل|مائل)\\s*(?:علي|عن)\\s*${PL}\\s*(?:و)?اثره\\s*(?:النقطه\\s*)?${PT}`,m=>{const o=plane(m[3]);if(!o)return false;seg(m[1],m[2]);G('$'+L(m[4])+' ∈ $ '+pn(o),{t:'in',p:P(m[4]),o})});
 /* زاوية الميل */
 function incG(a,b,k,n){const o=plane(k);if(!o)return false;seg(a,b);G('زاوية ميل $'+L(a+b)+'$ على '+pn(o),{t:'inc',a:[a,b],o,v:0},n,'°')}
 gv(`(?:قياس\\s+)?(?:زاويه\\s+)?ميل\\s*${SG}\\s*(?:علي|عن)\\s*${PL}${EQ}(${NUM})`,m=>incG(m[1],m[2],m[3],N(m,4)));
 gv(`(?:قياس\\s+)?(?:زاويه\\s+)?ميل\\s*${SG}\\s*(?!علي|عن)${EQ}(${NUM})`,m=>{const c=C.find(c=>c.o&&(c.t==='pP'||c.t==='in'))||(/\{([^}]+)\}/.exec(base)?{o:plane(/\{([^}]+)\}/.exec(base)[1])}:null);if(!c||!c.o)return false;seg(m[1],m[2]);G('زاوية ميل $'+L(m[1]+m[2])+'$ على '+pn(c.o),{t:'inc',a:[m[1],m[2]],o:c.o,v:0},N(m,3),'°')});
 gv(`${SG}\\s*(?:يميل|مائل)\\s*(?:علي|عن)\\s*${PL}\\s*(?:بزاويه)?(?:\\s*(?:قياسها|مقدارها))?\\s*=?\\s*(${NUM})`,m=>incG(m[1],m[2],m[3],N(m,4)));
 gv(`يصنع\\s*${SG}\\s*(?:زاويه\\s*(?:قياسها|مقدارها)?\\s*(${NUM})\\s*مع\\s*${PL}|مع\\s*${PL}\\s*زاويه\\s*(?:قياسها|مقدارها)?\\s*(${NUM}))`,m=>m[3]?incG(m[1],m[2],m[4],N(m,3)):incG(m[1],m[2],m[5],N(m,6)));
 gv(`${SG}\\s*يصنع\\s*(?:زاويه\\s*(?:قياسها|مقدارها)?\\s*(${NUM})\\s*مع\\s*${PL}|مع\\s*${PL}\\s*زاويه\\s*(?:قياسها|مقدارها)?\\s*(${NUM}))`,m=>m[3]?incG(m[1],m[2],m[4],N(m,3)):incG(m[1],m[2],m[5],N(m,6)));
 /* ضمائر: «ويصنع مع المستوي زاوية…» و«وطوله…» و«وزاوية ميله…» تعود على آخر قطعة ذُكرت قبلها */
 const lastSeg=i=>{let r=null,m;const q=new RegExp(SG,'g'),t=base.slice(0,i);while(m=q.exec(t))r=[m[1],m[2]];return r},lastPl=i=>{let r=null,m;const q=new RegExp(PL,'g'),t=base.slice(0,i);while(m=q.exec(t))r=m[1];return r};
 gv(`(?:و\\s*)?يصنع\\s*(?:زاويه\\s*(?:قياسها|مقدارها)?\\s*=?\\s*(${NUM})\\s*مع\\s*${PL}|مع\\s*${PL}\\s*زاويه\\s*(?:قياسها|مقدارها)?\\s*=?\\s*(${NUM}))`,m=>{const g=lastSeg(m.index);return g?incG(g[0],g[1],m[2]||m[3],N(m,m[1]?1:4)):false});
 gv(`${SG}\\s*(?:و\\s*)?(?:يميل|مائل)\\s*(?:علي|عن)\\s*${PL}\\s*(?:(?:في|عند)\\s*(?:النقطه\\s*)?${PT})?`,m=>{const o=plane(m[3]);if(!o)return false;seg(m[1],m[2]);const c=[];if(m[4]){P(m[4]);c.push({t:'in',p:m[4],o})}G('$'+L(m[1]+m[2])+'$ مائل على '+pn(o)+(m[4]?' وأثره $'+L(m[4])+'$':''),c)});
 gv(`(?:و\\s*)?(?:قياس\\s+)?(?:زاويه\\s+)?ميله(?:ا)?\\s*(?:(?:علي|عن)\\s*${PL})?\\s*(?:=|هي|قياسها|مقدارها)?\\s*(${NUM})`,m=>{const g=lastSeg(m.index),k=m[1]||lastPl(m.index);return g&&k?incG(g[0],g[1],k,N(m,2)):false});
 /* البعد */
 gv(`(?:بعد\\s*(?:ال)?(?:نقطه\\s*)?${PT}\\s*عن\\s*${PL}|${PT}\\s*تبعد\\s*عن\\s*${PL}(?:\\s*(?:بمقدار|مسافه))?)${EQ}(${NUM})`,m=>{const p=m[1]||m[3],o=plane(m[2]||m[4]);if(!o)return false;P(p);G('بُعد $'+L(p)+'$ عن '+pn(o),{t:'dpl',p,o,v:0},N(m,5))});
 /* تعامد وتوازٍ واحتواء مع مستوٍ */
 const perpP=(a,b,o,at)=>{seg(a,b);const c=[{t:'pP',a:[a,b],o}];const f=at||(o.p&&(o.p.includes(a)?a:o.p.includes(b)?b:null));if(at)c.push({t:'in',p:P(at),o});if(at&&at!==a&&at!==b)c.push({t:'onl',p:at,a,b});if(!f&&!at){/* عمود بلا أثر مذكور: يُفترض أن أحد طرفيه في المستوي إن لم يُذكر غير ذلك */c.push({t:'touch',a:[a,b],o})}return c};
 gv(`${SG}\\s*(?:و\\s*|[،,]\\s*)${SG}\\s*⊥\\s*${PL}`,m=>{/* «O منتصف AC ، VO ⊥ (X)»: القطعة الأولى من عبارة سابقة، فليست معطوفة على الثانية */if(!/(?:^|[،,؛;.:\u0001]|كل\s+من|المستقيمان|المستقيمين|القطعتان|العمودان|كان|كانا|كانت|اذا|حيث|ليكن|ان)\s*$/.test(s.slice(0,m.index)))return false;const o=plane(m[5]);if(!o)return false;G('$'+L(m[1]+m[2])+'$ و $'+L(m[3]+m[4])+'$ $⊥$ '+pn(o),[...perpP(m[1],m[2],o),...perpP(m[3],m[4],o)])});
 gv(`(?:(?:من\\s+${PT}\\s*)?(?:العمود|عمودا?)\\s*)${SG}\\s*(?:⊥|علي)\\s*${PL}(?:\\s*[،,]?\\s*(?:و)?(?:طوله|بطول|طول\\s+العمود|ارتفاعه)\\s*=?\\s*(${NUM}))?`,m=>{const o=plane(m[4]);if(!o)return false;G('$'+L(m[2]+m[3])+' ⊥$ '+pn(o),perpP(m[2],m[3],o));if(m[5])G('$'+L(m[2]+m[3])+'$',{t:'len',a:[m[2],m[3]],v:0},N(m,5))});
 gv(`${SG}\\s*⊥\\s*${PL}(?:\\s*(?:في|عند)\\s*(?:نقطه\\s*)?${PT})?(?:\\s*[،,]?\\s*(?:و)?(?:طوله|بطول|طول\\s+العمود|ارتفاعه)\\s*=?\\s*(${NUM}))?`,m=>{const o=plane(m[3]);if(!o)return false;G('$'+L(m[1]+m[2])+' ⊥$ '+pn(o)+(m[4]?' في $'+L(m[4])+'$':''),perpP(m[1],m[2],o,m[4]));if(m[5])G('$'+L(m[1]+m[2])+'$',{t:'len',a:[m[1],m[2]],v:0},N(m,5))});
 gv(`${SG}\\s*∥\\s*${PL}`,m=>{const o=plane(m[3]);if(!o)return false;seg(m[1],m[2]);G('$'+L(m[1]+m[2])+' ∥$ '+pn(o),[{t:'lP',a:[m[1],m[2]],o},{t:'off',p:m[1],o}])});
 gv(`${PT}\\s*(?:نقطه\\s+)?(?:خارج|لا\\s+(?:∈|⊂))\\s*${PL}`,m=>{const o=plane(m[2]);if(!o)return false;P(m[1]);G('$'+L(m[1])+'$ خارج '+pn(o),{t:'off',p:m[1],o})});
 gv(`${PL}\\s*(⊥|∥)\\s*${PL}`,m=>{const o=plane(m[1]),w=plane(m[3]);if(!o||!w)return false;G(pn(o)+' $'+m[2]+'$ '+pn(w),{t:m[2]==='⊥'?'PpP':'PlP',o,w})});
 const many=(list,k)=>{const o=plane(k);if(!o)return false;const q=[...new Set(list)];q.forEach(P);G('$'+q.map(L).join(' ، ')+' ∈$ '+pn(o),q.map(p=>({t:'in',p,o})))};
 gv(`(?:ال)?(?:مثلث\\s*|مربع\\s*|مستطيل\\s*)?(?<![A-Z'{])((?:${p1}){2,5})(?![A-Z'])\\s*(?:⊂|∈|في)\\s*${PL}`,m=>{const q=spl(m[1]);if(q.length===2)seg(...q);else if(q.length>=3)poly(q);return many(q,m[2])});
 gv(`${PT}(?:\\s*[،,و]\\s*${PT})?(?:\\s*[،,و]\\s*${PT})?\\s*(?:∈|⊂|في)\\s*${PL}`,m=>many([m[1],m[2],m[3]].filter(Boolean),m[4]));

 /* 5) زوايا */
 gv(`∠(${p1})(${p1})(${p1})\\s*(?:=|قياسها|مقدارها)?\\s*(${NUM})`,m=>{seg(m[1],m[2]);seg(m[2],m[3]);G('$∠'+L(m[1]+m[2]+m[3])+'$',{t:'ang',a:m[1],b:m[2],c:m[3],v:0},N(m,4),'°')});
 gv(`∠(${p1})(${p1})(${p1})\\s*(?:=\\s*)?قائمه`,m=>{seg(m[1],m[2]);seg(m[2],m[3]);G('$∠'+L(m[1]+m[2]+m[3])+'$ قائمة',{t:'perp',a:[m[2],m[1]],b:[m[2],m[3]]})});
 gv(`∠(${p1})(?![A-Z'])\\s*(?:=|قياسها|مقدارها)?\\s*(${NUM}|قائمه)`,m=>{const f=faces.find(q=>q.length===3&&q.includes(m[1]))||faces.find(q=>q.includes(m[1]));if(!f){notes.push('الزاوية $∠'+m[1]+'$: اكتبها بثلاثة أحرف مثل $∠BAC$ لأن المثلث غير معروف.');return}const j=f.indexOf(m[1]),a=f[(j+f.length-1)%f.length],c=f[(j+1)%f.length];if(m[2]==='قائمه')G('$∠'+L(m[1])+'$ قائمة',{t:'perp',a:[m[1],a],b:[m[1],c]});else G('$∠'+L(a+m[1]+c)+'$',{t:'ang',a,b:m[1],c,v:0},N(m,2),'°')});

 /* 6) خطوط */
 gv(`${PT}\\s*(?:هي\\s+|هو\\s+)?(?:نقطه\\s+)?منتصف\\s*${SG}|منتصف\\s*${SG}\\s*(?:هو|هي|=)?\\s*${PT}`,m=>{const [p,a,b]=m[1]?[m[1],m[2],m[3]]:[m[6],m[4],m[5]];seg(a,b);P(p);G('$'+L(p)+'$ منتصف $'+L(a+b)+'$',{t:'mid',p,a,b})});
 gv(`${SG}\\s*⊥\\s*${SG}(?:\\s*(?:في|عند)\\s*(?:نقطه\\s*)?${PT})?`,m=>{const [,a,b,c,d,at]=m;seg(a,b);seg(c,d);const cs=[{t:'perp',a:[a,b],b:[c,d]}];let e=at;if(!e&&![a,b].some(x=>x===c||x===d)){/* BE ⊥ AC وE ∈ AC مذكورة في مكان آخر */const r=new RegExp(`(?<![A-Z'])([${a[0]}${b[0]}]'*)\\s*∈\\s*(?:${c}${d}|${d}${c})`).exec(base);if(r)e=r[1]}if(e){P(e);if(e!==a&&e!==b)cs.push({t:'onl',p:e,a,b});if(e!==c&&e!==d)cs.push({t:'onl',p:e,a:c,b:d})}G('$'+L(a+b)+' ⊥ '+L(c+d)+'$'+(at?' في $'+L(at)+'$':''),cs)});
 gv(`${SG}\\s*∥\\s*${SG}`,m=>{const [,a,b,c,d]=m;seg(a,b);seg(c,d);G('$'+L(a+b)+' ∥ '+L(c+d)+'$',{t:'par',a:[a,b],b:[c,d]})});
 gv(`${PT}\\s*(?:∈|⊂|علي)\\s*${SG}`,m=>{P(m[1]);seg(m[2],m[3]);G('$'+L(m[1])+' ∈ '+L(m[2]+m[3])+'$',{t:'onl',p:m[1],a:m[2],b:m[3],seg:1})});
 gv(`(?<!ميل\\s*)((?:طول\\s+)?${SG}(?:\\s*=\\s*(?:طول\\s+)?${SG.replace(/\(\?<!\[A-Z'\{\]\)/,'')})*)\\s*(?:=|طوله|طولها)?\\s*(${NUM})(?!\\s*[A-Z√])`,m=>{const q=m[1].match(/[A-Z]'*[A-Z]'*/g).map(spl),n=N(m,m.length-1);q.forEach(x=>seg(...x));G('$'+q.map(x=>L(x.join(''))).join(' = ')+'$',q.map(a=>({t:'len',a,v:0})),n)});
 gv(`${SG}\\s*=\\s*(${NUM})?\\s*(?:\\*|×)?\\s*${SG}`,m=>{const [,a,b,k,c,d]=m;seg(a,b);seg(c,d);const r=k?numVal(k):1;G('$'+L(a+b)+' = '+(k?k.trim()+' ':'')+L(c+d)+'$',{t:'eq',a:[a,b],b:[c,d],r})});
 gv(`(?:و\\s*)?(?:طوله|طولها|بطول)\\s*(?:=|هو)?\\s*(${NUM})`,m=>{const g=lastSeg(m.index);if(!g)return false;seg(g[0],g[1]);G('$'+L(g[0]+g[1])+'$',{t:'len',a:g,v:0},N(m,1))});

 /* 7) المطلوب */
 const F=(re,fn)=>eat(re,fn,'find');
 F(`(?:و\\s*)?(?:طول\\s+)?مسقطه(?:ا)?\\s*علي\\s*${PL}`,m=>{const g=lastSeg(m.index),o=plane(m[1]);if(!g||!o)return false;seg(g[0],g[1]);req.push({t:'pLn',a:g,o,lab:'طول مسقط $'+L(g[0]+g[1])+'$ على '+pn(o),u:''})});F(`(?:و\\s*)?(?:قياس\\s+)?(?:زاويه\\s+)?ميله(?:ا)?(?:\\s*(?:علي|عن)\\s*${PL})?`,m=>{const g=lastSeg(m.index),k=m[1]||lastPl(m.index),o=k&&plane(k);if(!g||!o)return false;req.push({t:'inc',a:g,o,lab:'زاوية ميل $'+L(g[0]+g[1])+'$ على '+pn(o),u:'°'})});
 F(`(?:قياس\\s+)?${DH}`,m=>{seg(m[2],m[3]);seg(m[1],m[2]);seg(m[1],m[3]);seg(m[4],m[2]);seg(m[4],m[3]);req.push({t:'dih',d:m[1],a:m[2],c:m[3],b:m[4],lab:'قياس الزاوية الزوجية '+dl(m),u:'°'})});
 F(`(?:قياس\\s+)?${DP}`,m=>{const o=plane(m[1]),w=plane(m[2]);if(!o||!w)return false;req.push({t:'dhP',o,w,lab:'قياس الزاوية الزوجية بين '+pn(o)+' و '+pn(w),u:'°'})});
 F(`(?:قياس\\s+)?(?:زاويه\\s+)?ميل\\s*${SG}\\s*(?:علي|عن)\\s*${PL}`,m=>{const o=plane(m[3]);if(!o)return false;seg(m[1],m[2]);req.push({t:'inc',a:[m[1],m[2]],o,lab:'زاوية ميل $'+L(m[1]+m[2])+'$ على '+pn(o),u:'°'})});
 F(`(?:∠|(?:ال)?زاويه\\s+)(?:بين\\s*)?${SG}\\s*و\\s*${PL}`,m=>{const o=plane(m[3]);if(!o)return false;seg(m[1],m[2]);req.push({t:'inc',a:[m[1],m[2]],o,lab:'زاوية ميل $'+L(m[1]+m[2])+'$ على '+pn(o),u:'°'})});
 F(`(?:بعد|المسافه\\s+(?:بين|من))\\s*(?:ال)?(?:نقطه\\s*)?${PT}\\s*(?:عن|و|الي)\\s*${PL}`,m=>{const o=plane(m[2]);if(!o)return false;P(m[1]);req.push({t:'dpl',p:m[1],o,lab:'بُعد $'+L(m[1])+'$ عن '+pn(o),u:''})});
 F(`(?:بعد|المسافه\\s+(?:بين|من))\\s*(?:ال)?(?:نقطه\\s*)?${PT}\\s*(?:عن|و|الي)\\s*${SG}`,m=>{P(m[1]);seg(m[2],m[3]);req.push({t:'dln',p:m[1],a:m[2],b:m[3],lab:'بُعد $'+L(m[1])+'$ عن $'+L(m[2]+m[3])+'$',u:''})});
 F(`مساحه\\s+(?:مسقط|المسقط)\\s*(?:ال)?(?:مثلث|مربع|مستطيل|معين|شكل)?\\s*(?<![A-Z'{])((?:${p1}){3,6})(?![A-Z'])\\s*علي\\s*${PL}`,m=>{const o=plane(m[2]),q=spl(m[1]);if(!o)return false;q.forEach(P);req.push({t:'pAr',q,o,lab:'مساحة مسقط '+nm(q)+' على '+pn(o),u:'²'})});
 F(`(?:مساحه\\s+)?(?:ال)?مسقط\\s*(?:ال)?(?:مثلث|مربع|مستطيل|معين|شكل)?\\s*(?<![A-Z'{])((?:${p1}){3,6})(?![A-Z'])(?:\\s*علي\\s*${PL})?(?:\\s*و\\s*مساحته)?`,m=>{const raw=spl(m[1]);let o=m[2]?plane(m[2]):null;if(!o){const c=C.find(c=>c.o&&(c.t==='in'||c.t==='dhP'||c.t==='pP'));o=c&&(c.t==='dhP'?c.w:c.o)}
  let q=raw;if(raw.some(x=>x.includes("'"))){q=raw.map(x=>x.replace("'",''))}if(!o||!q.every(x=>pts.has(x)))return false;req.push({t:'pAr',q,o,lab:'مساحة مسقط '+nm(q)+' على '+pn(o),u:'²'})});
 F(`طول\\s+(?:مسقط)\\s*${SG}\\s*علي\\s*${PL}|مسقط\\s*${SG}\\s*علي\\s*${PL}`,m=>{const a=m[1]||m[4],b=m[2]||m[5],o=plane(m[3]||m[6]);if(!o)return false;seg(a,b);req.push({t:'pLn',a:[a,b],o,lab:'طول مسقط $'+L(a+b)+'$ على '+pn(o),u:''})});
 F(`مساحه\\s*(?:ال)?(?:مثلث|مربع|مستطيل|معين|شكل|سطح)?\\s*(?<![A-Z'{])((?:${p1}){3,6})(?![A-Z'])`,m=>{const q=spl(m[1]);q.forEach((p,j)=>seg(p,q[(j+1)%q.length]));req.push({t:'ar',q,lab:'مساحة '+nm(q),u:'²'})});
 F(`محيط\\s*(?:ال)?(?:مثلث|مربع|مستطيل|معين|شكل)?\\s*(?<![A-Z'{])((?:${p1}){3,6})(?![A-Z'])`,m=>{const q=spl(m[1]);q.forEach((p,j)=>seg(p,q[(j+1)%q.length]));req.push({t:'pr',q,lab:'محيط '+nm(q),u:''})});
 F(`∠(${p1})(${p1})(${p1})(?![A-Z'])`,m=>{seg(m[1],m[2]);seg(m[2],m[3]);req.push({t:'ang',a:m[1],b:m[2],c:m[3],lab:'$m∠'+L(m[1]+m[2]+m[3])+'$',u:'°'})});
 F(`(?:طول\\s+|طولي\\s+|اطوال\\s+)?${SG}`,m=>{seg(m[1],m[2]);req.push({t:'len',a:[m[1],m[2]],lab:'طول $'+L(m[1]+m[2])+'$',u:''})});
 const V=(re,fn)=>eat(re,fn,'prove');
 V(`${SG}\\s*(⊥|∥|⊂)\\s*${PL}`,m=>{const o=plane(m[4]);if(!o)return false;seg(m[1],m[2]);const a=[m[1],m[2]];req.push({v:1,lab:'$'+L(m[1]+m[2])+' '+m[3]+'$ '+pn(o),cs:m[3]==='⊥'?[{t:'pP',a,o}]:m[3]==='∥'?[{t:'lP',a,o}]:a.map(p=>({t:'in',p,o}))})});
 V(`${PL}\\s*(⊥|∥)\\s*${PL}`,m=>{const o=plane(m[1]),w=plane(m[3]);if(!o||!w)return false;req.push({v:1,lab:pn(o)+' $'+m[2]+'$ '+pn(w),cs:[{t:m[2]==='⊥'?'PpP':'PlP',o,w}]})});
 V(`${SG}\\s*(⊥|∥)\\s*${SG}`,m=>{seg(m[1],m[2]);seg(m[4],m[5]);req.push({v:1,lab:'$'+L(m[1]+m[2])+' '+m[3]+' '+L(m[4]+m[5])+'$',cs:[{t:m[3]==='⊥'?'perp':'par',a:[m[1],m[2]],b:[m[4],m[5]]}]})});
 V(`${SG}\\s*=\\s*${SG}(?!\\s*[·*×/<>⟺+A-Z\\d-])`,m=>{seg(m[1],m[2]);seg(m[3],m[4]);req.push({v:1,lab:'$'+L(m[1]+m[2])+' = '+L(m[3]+m[4])+'$',cs:[{t:'eq',a:[m[1],m[2]],b:[m[3],m[4]],r:1}]})});
 V(`(?:ال)?مثلث\\s*${TR}\\s*قائم\\s*(?:الزاويه)?\\s*(?:في|عند)\\s*${PT}`,m=>{const q=m.slice(1,4),o=q.filter(x=>x!==m[4]);if(o.length!==2)return false;q.forEach((p,j)=>seg(p,q[(j+1)%3]));req.push({v:1,lab:'مثلث '+nm(q)+' قائم الزاوية في $'+L(m[4])+'$',cs:[{t:'perp',a:[m[4],o[0]],b:[m[4],o[1]]}]})});

 const J=t=>t.replace(/\$ \$/g,' ').replace(/\$ ([⊥∥∩]) \$/g,' $1 ').replace(/ ، (?=[A-Z][^$]*[∈⊂])/g,', ');for(const g of giv)g.lab=J(g.lab);for(const q of req)q.lab=J(q.lab);
 req.sort((a,b)=>a.at-b.at);
 /* المعطيات بترتيب ورودها في السؤال */{const o=giv.map((g,i)=>({g,i})).sort((a,b)=>(a.g.at||0)-(b.g.at||0)||a.i-b.i),mp=[];o.forEach((x,j)=>{mp[x.i]=j;x.g.i=j});for(const c of C)if(c.g!=null)c.g=mp[c.g];giv.splice(0,giv.length,...o.map(x=>x.g))}
 /* هرم: رأس موصول بمركز القاعدة أو برأسين منها فأكثر، تُرسم أحرفه كلها */
 for(const f of faces)if(f.length===4||f.length===3){const hub=C.filter(c=>c.t==='mid'&&f.includes(c.a)&&f.includes(c.b)).map(c=>c.p);for(const v of pts){if(f.includes(v)||hub.includes(v))continue;const on=q=>segs.some(z=>(z[0]===v&&z[1]===q)||(z[1]===v&&z[0]===q)),up=C.some(c=>c.t==='pP'&&c.a.includes(v)&&c.a.some(q=>hub.includes(q)||f.includes(q)));if(up&&(hub.some(on)||f.filter(on).length>1))for(const q of f)seg(v,q)}}
 for(const c of C)if('v' in c)c.v=giv[c.g].v;
 if(C.some(c=>JSON.stringify(c).includes('"c":0'))&&!circ.length)notes.push('ذُكر مستوي الدائرة ولم تُعرَّف الدائرة: أضف مثلاً «دائرة مركزها O».');
 /* ما بقي غير مقروء، بكلمات المدرّس الأصلية */
 const orig=raw.split(/[\s،,؛;.:()$]+/).filter(Boolean),un=[];for(const w of s.split(/[\s\u0001،,؛;.:(){}]+/)){const f=w.replace(/^و(?=.{3,})/,'');if(!w||STOP.has(w)||STOP.has(f)||pts.has(w)||named.includes(w)||/^[-=+*×"'؟?!،]+$/.test(w)||w==='و')continue;const x=orig.find(q=>fold(DIG(q))===w)||w;un.push(x.replace(/§/g,'الزوجية'))}
 return {pts:[...pts],C,segs,faces:faces.filter(f=>f.length>=3),req,named,circ,giv,unread:[...new Set(un)],notes,text:raw}}

/* استبدال العدد رقم k في النص الأصلي بقيمة جديدة */
export function setNum(raw,k,v){const d=DIG(raw),r=new RegExp(NUM,'g');let m,i=0;while(m=r.exec(d)){if(i++===k)return raw.slice(0,m.index)+(/^\s/.test(m[0])?' ':'')+v+raw.slice(m.index+m[0].length)}return raw}

/* ---------- الحلّ العددي ---------- */
const rng=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
function system(p,skip){
 const C=p.C.filter(c=>(skip==null||c.g!==skip)&&!c.drop),ix={},n=p.pts.length;p.pts.forEach((q,i)=>ix[q]=i*3);
 const lens=C.filter(c=>(c.t==='len'||c.t==='rad'||c.t==='dpl')&&c.v>0).map(c=>c.v),S=lens.length?lens.reduce((a,b)=>a+b,0)/lens.length:5;
 /* المستوي الأول المسمّى ثابت y=0؛ وبقية المستويات المسمّاة ومستوي الدائرة مجاهيل (ناظم وإزاحة) */
 const pls={};let nv=n*3;p.named.forEach((k,i)=>{pls[k]=i?nv:-1;if(i)nv+=4});const cp=p.circ[0];if(cp){pls['@c']=nv;nv+=3;if(!cp.o){cp.o='O';}pls.r=nv++}
 const G=(x,q)=>{const i=ix[q];return [x[i],x[i+1],x[i+2]]};
 const pln=(x,o)=>{if(o.n){const i=pls[o.n];if(i<0)return {n:[0,1,0],o:[0,0,0]};const v=[x[i],x[i+1],x[i+2]],l=len(v)||1,u=mul(v,1/l);return {n:u,o:mul(u,x[i+3])}}
  if('c' in o){const i=pls['@c'];if(i==null)return {n:[0,1,0],o:[0,0,0]};return {n:norm([x[i],x[i+1],x[i+2]]),o:G(x,cp.o)}}
  const a=G(x,o.p[0]);let m=cross(sub(G(x,o.p[1]),a),sub(G(x,o.p[2]),a));return {n:norm(m),o:a}};
 const D=(x,s)=>norm(sub(G(x,s[1]),G(x,s[0]))),dl=(x,a,b)=>dist(G(x,a),G(x,b));
 const at=(u,w)=>Math.atan2(len(cross(u,w)),dot(u,w));
 const dihV=(x,c)=>{const a=G(x,c.a),e=norm(sub(G(x,c.c),a)),pr=q=>{const v=sub(G(x,q),a);return sub(v,mul(e,dot(v,e)))};return at(pr(c.d),pr(c.b))};
 const ev=(x,c,r)=>{let u,w,q;switch(c.t){
  case 'len':r.push((dl(x,...c.a)-c.v)/S);break;
  case 'eq':r.push((dl(x,...c.a)-c.r*dl(x,...c.b))/S);break;
  case 'perp':r.push(dot(D(x,c.a),D(x,c.b)));break;
  case 'par':r.push(...cross(D(x,c.a),D(x,c.b)));break;
  case 'pgm':q=c.q.map(k=>G(x,k));u=sub(add(q[0],q[2]),add(q[1],q[3]));r.push(u[0]/S,u[1]/S,u[2]/S);break;
  case 'mid':u=sub(G(x,c.p),mid(G(x,c.a),G(x,c.b)));r.push(u[0]/S,u[1]/S,u[2]/S);break;
  case 'ang':u=G(x,c.b);r.push(at(sub(G(x,c.a),u),sub(G(x,c.c),u))-c.v*D2R);break;
  case 'pP':r.push(...cross(D(x,c.a),pln(x,c.o).n));break;
  case 'lP':r.push(dot(D(x,c.a),pln(x,c.o).n));break;
  case 'in':q=pln(x,c.o);r.push(dot(sub(G(x,c.p),q.o),q.n)/S);break;
  case 'ftP':q=pln(x,c.o);r.push(dot(sub(G(x,c.q),q.o),q.n)/S,...cross(D(x,[c.p,c.q]),q.n));break;
  case 'ftL':u=D(x,[c.a,c.b]);w=sub(G(x,c.q),G(x,c.a));q=cross(w,u);r.push(q[0]/S,q[1]/S,q[2]/S,dot(D(x,[c.p,c.q]),u));break;
  case 'onl':u=sub(G(x,c.b),G(x,c.a));w=sub(G(x,c.p),G(x,c.a));q=cross(w,norm(u));r.push(q[0]/S,q[1]/S,q[2]/S);if(c.seg){const t=dot(w,u)/(dot(u,u)||1);r.push(Math.max(0,-t),Math.max(0,t-1))}break;
  case 'PpP':r.push(dot(pln(x,c.o).n,pln(x,c.w).n));break;
  case 'PlP':r.push(...cross(pln(x,c.o).n,pln(x,c.w).n));break;
  case 'dih':r.push(dihV(x,c)-c.v*D2R);break;
  case 'dhP':r.push(Math.abs(dot(pln(x,c.o).n,pln(x,c.w).n))-Math.abs(Math.cos(c.v*D2R)));break;
  case 'inc':r.push(Math.asin(Math.min(1,Math.abs(dot(D(x,c.a),pln(x,c.o).n))))-c.v*D2R);break;
  case 'dpl':q=pln(x,c.o);r.push((Math.abs(dot(sub(G(x,c.p),q.o),q.n))-c.v)/S);break;
  case 'rad':r.push((x[pls.r]-c.v)/S);break;
  case 'onc':q=pln(x,{c:0});r.push(dot(sub(G(x,c.p),q.o),q.n)/S,(dl(x,c.p,cp.o)-x[pls.r])/S);break}};
 const hard=x=>{const r=[];for(const c of C)ev(x,c,r);for(const k in pls)if(k!=='r'&&pls[k]>=0){const i=pls[k];r.push(x[i]**2+x[i+1]**2+x[i+2]**2-1)}return r};
 /* شروط لينة تعطي شكلاً مقروءاً: لا نقاط متلاصقة، لا مضلعات مسطّحة، أطوال متقاربة، والقمم فوق القاعدة */
 const ends=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)ends.push([p.pts[i],p.pts[j]]);
 const lifts=C.filter(c=>c.t==='off').map(c=>[c.p,c.o]),feet=[...p.req,...C].filter(q=>q.t==='dih').flatMap(q=>[[q.d,q.a,q.c],[q.b,q.a,q.c]]);
 const soft=x=>{const r=[];for(const [a,b] of ends)r.push(Math.max(0,.34-dl(x,a,b)/S));for(const [a,b] of p.segs)r.push(.05*(dl(x,a,b)/S-1));
  for(const f of p.faces){const a=G(x,f[0]),u=norm(sub(G(x,f[1]),a)),w=norm(sub(G(x,f[2]),a));r.push(Math.max(0,.45-len(cross(u,w))))}
  for(const [q,o] of lifts){const k=pln(x,o);r.push(Math.max(0,.5-Math.abs(dot(sub(G(x,q),k.o),k.n))/S))}
  if(p.named.length)for(const q of p.pts)r.push(.3*Math.max(0,-x[ix[q]+1]/S));
  /* أثر العمود على حرف الزاوية الزوجية يقع بين طرفي الحرف ما لم تمنعه المعطيات */
  for(const [u,a,b] of feet){const A=G(x,a),e=sub(G(x,b),A),t=dot(sub(G(x,u),A),e)/(dot(e,e)||1);r.push(1.4*Math.max(0,.16-t),1.4*Math.max(0,t-.84))}return r};
 return {C,ix,nv,S,pls,G,pln,hard,soft,dihV,gauge:p.named.length?3:6,cp}}

/* ليفنبرغ–ماركوارت بمشتقات عددية */
function lm(f,x,it,tol){let r=f(x),c=r.reduce((a,b)=>a+b*b,0),lam=1e-2;const n=x.length;
 for(let k=0;k<it&&c>tol;k++){const m=r.length,J=new Float64Array(m*n),y=x.slice();for(let j=0;j<n;j++){const h=1e-6*Math.max(1,Math.abs(x[j]));y[j]=x[j]+h;const a=f(y);y[j]=x[j]-h;const b=f(y);y[j]=x[j];for(let i=0;i<m;i++)J[i*n+j]=(a[i]-b[i])/(2*h)}
  const A=new Float64Array(n*n),g=new Float64Array(n);for(let i=0;i<m;i++)for(let a=0;a<n;a++){const v=J[i*n+a];if(!v)continue;g[a]+=v*r[i];for(let b=a;b<n;b++)A[a*n+b]+=v*J[i*n+b]}
  let ok=false;for(let q=0;q<9;q++){const d=chol(A,g,n,lam);if(d){const z=x.map((v,i)=>v-d[i]),r2=f(z),c2=r2.reduce((a,b)=>a+b*b,0);if(c2<c){const gain=(c-c2)/c;x=z;r=r2;c=c2;lam=Math.max(lam/6,1e-12);ok=true;if(gain<1e-9)k=it;break}}lam*=5}
  if(!ok)break}
 return {x,c}}
function chol(A,g,n,lam){const Lw=new Float64Array(n*n);for(let i=0;i<n;i++)for(let j=0;j<=i;j++){let s=A[j*n+i];if(i===j)s+=lam*(A[i*n+i]+1e-6)+1e-13;for(let k=0;k<j;k++)s-=Lw[i*n+k]*Lw[j*n+k];if(i===j){if(!(s>0))return null;Lw[i*n+i]=Math.sqrt(s)}else Lw[i*n+j]=s/Lw[j*n+j]}
 const y=new Float64Array(n);for(let i=0;i<n;i++){let s=g[i];for(let k=0;k<i;k++)s-=Lw[i*n+k]*y[k];y[i]=s/Lw[i*n+i]}for(let i=n-1;i>=0;i--){let s=y[i];for(let k=i+1;k<n;k++)s-=Lw[k*n+i]*y[k];y[i]=s/Lw[i*n+i]}return y}

function starts(p,sys,N,seed0=1){const out=[];for(let s=0;s<N;s++){const R=rng(seed0*977+s*7919+13),x=new Array(sys.nv).fill(0),S=sys.S;p.pts.forEach((q,i)=>{const a=2*Math.PI*(i/p.pts.length+R()*.12)+s*.7,h=S*(.75+.5*R());x[i*3]=h*Math.cos(a);x[i*3+1]=S*(R()*1.1);x[i*3+2]=h*Math.sin(a)});
  for(const k in sys.pls){const i=sys.pls[k];if(i<0)continue;if(k==='r'){x[i]=S;continue}const u=norm([R()-.5,R()-.3,R()-.5]);x[i]=u[0];x[i+1]=u[1];x[i+2]=u[2];if(k!=='@c')x[i+3]=S*R()*.8}
  out.push(x)}return out}
function attempt(p,sys,x0){const both=x=>sys.hard(x).map(v=>v*3).concat(sys.soft(x));let a=lm(both,x0,40,1e-20);const b=lm(sys.hard,a.x,60,1e-24);if(p.named.length&&p.pts.reduce((t,q)=>t+b.x[sys.ix[q]+1],0)<0){for(const q of p.pts)b.x[sys.ix[q]+1]*=-1;for(const k in sys.pls)if(k!=='r'&&sys.pls[k]>=0)b.x[sys.pls[k]+1]*=-1}return {x:b.x,c:b.c}}
const OK=1e-12;
/* جودة الشكل: أصغر بُعد بين نقطتين نسبةً إلى الحجم، وأصغر زاوية في الأوجه */
function quality(p,sys,x){let mn=1e9,mx=0;const P=p.pts.map(q=>sys.G(x,q));for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const d=dist(P[i],P[j]);mn=Math.min(mn,d);mx=Math.max(mx,d)}let q=P.length>1?mn/(mx||1):1;for(const f of p.faces){const a=sys.G(x,f[0]);q=Math.min(q,len(cross(norm(sub(sys.G(x,f[1]),a)),norm(sub(sys.G(x,f[2]),a))))*.7)}if(p.named.length){const y=p.pts.map(k=>x[sys.ix[k]+1]);if(Math.min(...y)<-1e-6)q*=.1}return q}

/* قيمة المطلوب في وضعية */
export function value(q,P,pl){const at=(u,w)=>Math.atan2(len(cross(u,w)),dot(u,w))/D2R;switch(q.t){
  case 'len':return dist(P[q.a[0]],P[q.a[1]]);case 'ang':return at(sub(P[q.a],P[q.b]),sub(P[q.c],P[q.b]));
  case 'dih':{const e=norm(sub(P[q.c],P[q.a])),pr=k=>{const v=sub(P[k],P[q.a]);return sub(v,mul(e,dot(v,e)))};return at(pr(q.d),pr(q.b))}
  case 'dhP':return Math.acos(Math.min(1,Math.abs(dot(pl(q.o).n,pl(q.w).n))))/D2R;
  case 'inc':return Math.asin(Math.min(1,Math.abs(dot(norm(sub(P[q.a[1]],P[q.a[0]])),pl(q.o).n))))/D2R;
  case 'dpl':{const k=pl(q.o);return Math.abs(dot(sub(P[q.p],k.o),k.n))}case 'dln':return dist(P[q.p],foot(P[q.p],P[q.a],P[q.b]));
  case 'ar':return area(q.q.map(k=>P[k]));case 'pr':return q.q.reduce((s,k,i)=>s+dist(P[k],P[q.q[(i+1)%q.q.length]]),0);
  case 'pAr':{const k=pl(q.o);return area(q.q.map(z=>footP(P[z],k.o,k.n)))}case 'pLn':{const k=pl(q.o);return dist(footP(P[q.a[0]],k.o,k.n),footP(P[q.a[1]],k.o,k.n))}}}
const area=ps=>{let s=[0,0,0];for(let i=1;i<ps.length-1;i++)s=add(s,cross(sub(ps[i],ps[0]),sub(ps[i+1],ps[0])));return len(s)/2};

export function solve(p){
 /* أثر العمود غير المذكور: المنقوط (A′) أولاً، ثم ما ذُكر أنه في المستوي، ثم الحرف الثاني، ويُصرَّح بالفرض */
 const assume=[];for(const c of p.C)if(c.t==='touch'&&!c.done){c.done=1;const same=o=>JSON.stringify(o)===JSON.stringify(c.o),inn=q=>p.C.some(k=>(k.t==='in'&&k.p===q&&same(k.o))||(k.t==='ftP'&&k.q===q&&same(k.o)));const [a,b]=c.a;let f=inn(a)?a:inn(b)?b:null;if(!f&&!p.C.some(k=>(k.t==='dpl'||k.t==='off')&&(k.p===a||k.p===b)&&same(k.o))){f=/'/.test(a)?a:b;assume.push({p:f,o:c.o,g:c.g});p.C.push({t:'in',p:f,o:c.o,g:c.g,as:1})}}
 const sys=system(p),run=(sy,N,seed)=>{const out=[];for(const x of starts(p,sy,N,seed)){const r=attempt(p,sy,x);if(r.c<OK)out.push({...r,q:quality(p,sy,r.x)});if(out.length>=Math.ceil(N*.6))break}return out.sort((a,b)=>b.q-a.q)};
 if(!p.pts.length)return {st:'empty',assume};
 let S=run(sys,10,1),sysU=sys;if(!S.length)S=run(sys,24,5);
 if(!S.length&&assume.length){p.C.forEach(c=>{if(c.as)c.drop=1});sysU=system(p);S=run(sysU,14,3);if(S.length)assume.length=0;else p.C.forEach(c=>{if(c.as)c.drop=0})}
 if(!S.length){/* متناقضة: أي معطى إذا رُفع صار الشكل ممكناً؟ */const bad=[];for(const g of p.giv){if(!p.C.some(c=>c.g===g.i))continue;const sy=system(p,g.i);if(run(sy,8,2).length)bad.push(g.i)}return {st:'bad',bad,assume}}
 S=S.filter(s=>s.q>Math.min(.02,S[0].q*.5));
 const view=s=>{const P={};for(const q of p.pts)P[q]=sysU.G(s.x,q);return {P,pl:o=>sysU.pln(s.x,o)}},V=S.map(view);
 /* وضعيات إضافية بالتحريك العشوائي: تكشف المطلوب غير المحدد */
 const R=rng(99);for(let k=0;k<5;k++){const x=S[0].x.map(v=>v+(R()-.5)*sysU.S*.7),r=lm(sysU.hard,x,70,1e-24);if(r.c<OK&&quality(p,sysU,r.x)>.01)V.push(view(r))}
 const res=p.req.map(q=>{if(q.v){const f=V.map(v=>{const sy=sysU,r=[];const x=pack(sy,p,v);for(const c of q.cs)evOne(sy,x,c,r);return r.every(z=>Math.abs(z)<1e-5)});return {ok:f.every(Boolean),n:f.length,some:f.some(Boolean)}}
  const vs=V.map(v=>value(q,v.P,v.pl)).filter(isFinite),u=[];for(const z of vs)if(!u.some(w=>Math.abs(w-z)<1e-4*Math.max(1,Math.abs(z))))u.push(z);return {v:vs[0],det:u.length===1,all:u.sort((a,b)=>a-b),two:u.length===2&&vs.length>=6}});
 const rank=rk(sysU,S[0].x),dof=Math.max(0,sysU.nv-rank-sysU.gauge-(p.circ.length&&!0?0:0));
 return {st:'ok',sys:sysU,x:S[0].x,...view(S[0]),res,dof,assume,n:V.length}}
function pack(sys,p,v){const x=new Array(sys.nv).fill(0);for(const q of p.pts){const i=sys.ix[q],c=v.P[q];x[i]=c[0];x[i+1]=c[1];x[i+2]=c[2]}for(const k in sys.pls){const i=sys.pls[k];if(i<0||k==='r')continue;const o=k==='@c'?v.pl({c:0}):v.pl({n:k});x[i]=o.n[0];x[i+1]=o.n[1];x[i+2]=o.n[2];if(k!=='@c')x[i+3]=dot(o.o,o.n)}return x}
function evOne(sys,x,c,r){const t=sys.C.splice(0,sys.C.length,c);try{const h=sys.hard(x);const extra=Object.keys(sys.pls).filter(k=>k!=='r'&&sys.pls[k]>=0).length;r.push(...h.slice(0,h.length-extra))}finally{sys.C.splice(0,sys.C.length,...t)}}
function rk(sys,x){const n=x.length,rows=[];for(let j=0;j<n;j++){const y=x.slice(),h=1e-6;y[j]+=h;const a=sys.hard(y);y[j]-=2*h;const b=sys.hard(y);rows.push(a.map((v,i)=>(v-b[i])/(2*h)))}
 /* رتبة اليعقوبي بحذف غاوس مع تمحور كامل على الأعمدة */const M=rows,m=(M[0]||[]).length;let r=0;const used=new Set();for(let k=0;k<Math.min(n,m);k++){let b=1e-5,bi=-1,bj=-1;for(let i=r;i<n;i++)for(let j=0;j<m;j++)if(Math.abs(M[i][j])>b){b=Math.abs(M[i][j]);bi=i;bj=j}if(bi<0)break;[M[r],M[bi]]=[M[bi],M[r]];for(let i=r+1;i<n;i++){const f=M[i][bj]/M[r][bj];if(f)for(let j=0;j<m;j++)M[i][j]-=f*M[r][j]}r++}return r}

/* أي طول لو أُضيف صار للمطلوب جواب واحد؟ من رتبة اليعقوبي: تغيّر المطلوب يجب أن يقع في فضاء تغيّرات القيود مع ذلك الطول */
function missing(p,s){const sy=s.sys,x0=s.x,n=x0.length,row=f=>{const r=[];for(let j=0;j<n;j++){const y=x0.slice();y[j]+=1e-5;const a=f(y);y[j]-=2e-5;const b=f(y);r.push((a-b)/2e-5)}return r},m=sy.hard(x0).length,J=[];for(let i=0;i<m;i++)J.push(row(y=>sy.hard(y)[i]));
 const rank=M=>{M=M.map(r=>r.slice());let r=0;for(let c=0;c<n&&r<M.length;c++){let b=-1,v=1e-5;for(let i=r;i<M.length;i++)if(Math.abs(M[i][c])>v){v=Math.abs(M[i][c]);b=i}if(b<0)continue;[M[r],M[b]]=[M[b],M[r]];for(let i=r+1;i<M.length;i++){const f=M[i][c]/M[r][c];if(f)for(let j=c;j<n;j++)M[i][j]-=f*M[r][j]}r++}return r};
 const vw=y=>{const P={};for(const q of p.pts)P[q]=sy.G(y,q);return [P,o=>sy.pln(y,o)]},qs=p.req.filter((q,i)=>!q.v&&!s.res[i].det&&!s.res[i].two).map(q=>row(y=>value(q,...vw(y))/(q.u==='°'?57:1)));
 const has=(a,b)=>p.C.some(c=>c.t==='len'&&c.a.includes(a)&&c.a.includes(b)),want=(a,b)=>p.req.some(q=>q.t==='len'&&q.a.includes(a)&&q.a.includes(b)),cand=[];for(const [a,b] of [...p.segs,...p.pts.flatMap((a,i)=>p.pts.slice(i+1).map(b=>[a,b]))])if(!has(a,b)&&!want(a,b)&&!cand.some(c=>c.includes(a)&&c.includes(b)))cand.push([a,b]);
 const out=[],r0=rank(J);for(const [a,b] of cand.slice(0,14)){const g=row(y=>dist(sy.G(y,a),sy.G(y,b))/sy.S),K=[...J,g],r=rank(K);if(r===r0)continue;if(rank([...K,...qs])===r)out.push('طول $'+L(a)+L(b)+'$');if(out.length>=3)break}
 if(!out.length){const G=cand.slice(0,8).map(([a,b])=>row(y=>dist(sy.G(y,a),sy.G(y,b))/sy.S));for(let i=0;i<G.length&&!out.length;i++)for(let j=i+1;j<G.length;j++){const K=[...J,G[i],G[j]],r=rank(K);if(r===r0+2&&rank([...K,...qs])===r){out.push('طول $'+cand[i].map(L).join('')+'$ مع طول $'+cand[j].map(L).join('')+'$');break}}}return out}

/* ---------- توجيه الشكل وعرضه ---------- */
const nm2=L;
function orient(p,sol){const P={...sol.P},pl0=sol.pl;let R=v=>v,T=[0,0,0];const pl=o=>{const k=pl0(o);return k};
 const pick=()=>{if(p.named.length)return {n:[0,1,0],o:[0,0,0]};const c=p.C.find(c=>c.o&&['pP','ftP','in','dpl'].includes(c.t))||p.C.find(c=>c.o);if(c)return pl(c.t==='dhP'?c.w:c.o);if(p.circ[0])return pl({c:0});const q=p.req.find(q=>q.o&&q.t!=='dhP')||p.req.find(q=>q.w);if(q)return pl(q.w||q.o);const f=p.faces[0];return f?pl({p:f}):{n:[0,1,0],o:P[p.pts[0]]}};
 const b=pick();let n=b.n;const h=p.pts.reduce((t,q)=>t+dot(sub(P[q],b.o),n),0);if(h<-1e-9)n=mul(n,-1);
 /* محاور القاعدة: أول ضلع فيها كما ورد في السؤال (AB غالباً) موازٍ للمحور الأفقي وأقرب إلى الناظر، وأول طرفيه يساراً.
    الترتيب ثابت مهما تغيّرت الأعداد، فلا تتبدّل أماكن الحروف بين بناء وآخر */
 const inb=q=>Math.abs(dot(sub(P[q],b.o),n))<1e-6;let u=null,best=0,se=null;const bs=p.segs.filter(([x,y])=>inb(x)&&inb(y)&&dist(P[x],P[y])>1e-6);for(const [x,y] of bs)best=Math.max(best,dist(P[x],P[y]));
 const ord=q=>p.pts.indexOf(q);bs.sort((x,y)=>Math.min(...x.map(ord))-Math.min(...y.map(ord))||Math.max(...x.map(ord))-Math.max(...y.map(ord)));const hd=p.req.find(q=>q.t==='dih'&&inb(q.a)&&inb(q.c));se=hd?[hd.a,hd.c]:bs.find(([x,y])=>dist(P[x],P[y])>best*.42)||null;if(se){se=[...se].sort((x,y)=>ord(x)-ord(y));u=norm(sub(P[se[1]],P[se[0]]))}
 if(!u){u=sub([1,0,0],mul(n,n[0]));if(len(u)<.1)u=sub([0,0,1],mul(n,n[2]));u=norm(u)}let w=cross(u,n);
 const B=p.pts.filter(inb),cen=mul((B.length?B:p.pts).map(q=>P[q]).reduce(add,[0,0,0]),1/(B.length||p.pts.length)),o=sub(cen,mul(n,dot(sub(cen,b.o),n)));
 /* الحرف المطلوب للزاوية الزوجية يُرسم في الخلف ليظهر الوجهان، وغيره في الأمام. الانعكاس لا يغيّر أي قياس */
 if(se){const k=dot(sub(P[se[0]],cen),w)*(hd?-1:1);if(k<-1e-6)w=mul(w,-1)}
 const M=v=>[dot(v,u),dot(v,n),dot(v,w)],Q={};for(const q of p.pts){const c=M(sub(P[q],o));Q[q]=c.map(t=>Math.abs(t)<1e-9?0:t)}
 return {P:Q,pl:k=>{const z=pl0(k);return {n:M(z.n),o:M(sub(z.o,o))}}}}

/* طريقة حساب المطلوب من الشكل نفسه: خطوات بأعدادها، ونقاط مساعدة تُرسم معها */
function explain(q,P,pl,p,add2){/* الأعداد في الخطوات مضبوطة (2√34 لا 11.662)، والتقريب بعدها بعلامة ≈ */
 const N=x=>exn(x,3),NP=x=>exp(x,3),EQ=x=>eqx(x,3),NA=t=>nf(t,2),A=t=>(Math.abs(t-Math.round(t*100)/100)<1e-6?'= ':'≈ ')+nf(t,2)+'°',d=(a,b)=>dist(P[a],P[b]),st=[],pn=o=>o.n?'$('+o.n+')$':o.p?'$('+o.p.map(L).join('')+')$':'مستوي الدائرة',
  RT=(a,b)=>{const t=ex(a/b),u=N(a)+'/'+N(b);return `${NP(a)} / ${NP(b)}`+(t&&t!==u?' = '+t:'')};
 const has=c=>Object.keys(P).find(k=>dist(P[k],c)<1e-6),pt=(c,pool='HKMNFGE')=>{const e=has(c);if(e)return e;const k=[...pool].find(x=>!P[x]&&!p.named.includes(x))||'H'+Object.keys(P).length;P[k]=c;add2.pts.push(k);return k},sg=(a,b,c='aux')=>{if(a!==b)add2.segs.push([a,b,c])},l=(...x)=>x.map(L).join(''),right=(a,b,c)=>Math.abs(dot(norm(sub(P[a],P[b])),norm(sub(P[c],P[b]))))<1e-6;
 const given=(x,y)=>p.C.some(c=>c.t==='len'&&((c.a[0]===x&&c.a[1]===y)||(c.a[0]===y&&c.a[1]===x)))?2:0,told=new Set(),busy=new Set(),K2=(x,y)=>[x,y].sort().join();
 /* من أين جاء هذا الطول؟ يُكتب مرة واحدة، ولا يُكتب للمعطى */
 const incD=(x,y)=>{for(const c of p.C){if(c.t!=='inc'||!given(...c.a))continue;const k=pl(c.o),z=u=>Math.abs(dot(sub(P[u],k.o),k.n)),[a0,b0]=c.a,F=z(a0)<z(b0)?a0:b0,T=F===a0?b0:a0;if(z(F)>1e-6)continue;const h=Object.keys(P).find(u=>dist(P[u],footP(P[T],k.o,k.n))<1e-6);if(!h)continue;const s1=(x===T&&y===h)||(y===T&&x===h),s2=(x===F&&y===h)||(y===F&&x===h);if(s1||s2){st.push(`$${l(x,y)} = ${l(F,T)} ${s1?'sin':'cos'} ${NA(c.v)}° = ${NP(d(F,T))} × ${NP(s1?Math.sin(c.v*D2R):Math.cos(c.v*D2R))} ${EQ(d(x,y))}$.`);return true}}return false};
 const der=(x,y,lv=0)=>{const id=K2(x,y);if(given(x,y)||told.has(id)||d(x,y)<1e-9)return;told.add(id);busy.add(id);try{return der2(x,y,lv)}finally{busy.delete(id)}},der2=(x,y,lv)=>{if(incD(x,y))return;const v=d(x,y),same=(u,w)=>dist(u,w)<1e-6;
  for(const c of p.C)if(c.t==='mid'&&(c.p===x||c.p===y)){const o=c.p===x?y:x;if((o===c.a||o===c.b)&&given(c.a,c.b)){st.push(`$${l(x,y)} = ½ ${l(c.a,c.b)} ${EQ(v)}$ لأن $${L(c.p)}$ منتصف $${l(c.a,c.b)}$.`);return}}
  for(const f of p.faces)if(f.length===4&&right(f[1],f[0],f[3])){const c=mid(P[f[0]],P[f[2]]),o=same(P[x],c)?y:same(P[y],c)?x:null;if(!o)continue;const O2=o===x?y:x,sq=Math.abs(d(f[0],f[1])-d(f[0],f[3]))<1e-6;
    if(f.includes(o)){st.push(`$${L(O2)}$ مركز ${sq?'المربع':'المستطيل'}: $${l(O2,o)} = ½ × $ القطر $= ½ × ${NP(d(f[0],f[2]))} ${EQ(v)}$.`);return}
    for(let i=0;i<4;i++){const a=f[i],b=f[(i+1)%4];if(same(P[o],mid(P[a],P[b]))){st.push(`$${L(O2)}$ مركز ${sq?'المربع':'المستطيل'} و $${L(o)}$ منتصف $${l(a,b)}$: $${l(O2,o)} = ½ ${l(b,f[(i+2)%4])} ${EQ(v)}$.`);return}}}
  for(const f of p.faces)if(f.length===3&&(f.includes(x)!==f.includes(y))){/* ارتفاع مثلث متساوي الساقين أو الأضلاع */const V=f.includes(x)?x:y,h=V===x?y:x,[a,b]=f.filter(z=>z!==V);if(!same(P[h],foot(P[V],P[a],P[b])))continue;
    if(same(P[h],mid(P[a],P[b]))){st.push(`$${l(V,h)}$ عمود من رأس المثلث المتساوي الساقين فينصّف القاعدة: $${l(V,h)} = √(${l(V,a)}² − (½${l(a,b)})²) = √(${N(d(V,a)**2)} − ${N((d(a,b)/2)**2)}) ${EQ(v)}$.`);return}
    const ag=p.C.find(c=>c.t==='ang'&&c.b!==V&&f.includes(c.b)&&f.includes(c.a)&&f.includes(c.c)&&given(V,c.b));if(ag){st.push(`$${l(V,h)} = ${l(V,ag.b)} sin ${NA(ag.v)}° ${EQ(v)}$.`);return}}
  let b2=null;for(const k of p.pts){if(k===x||k===y||d(k,x)<1e-6||d(k,y)<1e-6)continue;const t=right(x,k,y)?0:right(k,x,y)?1:right(k,y,x)?2:-1;if(t<0||busy.has(K2(x,k))||busy.has(K2(k,y)))continue;const w=given(x,k)+given(k,y);if(w>=4||(w>=2&&!lv&&!b2))b2={k,t,w}}
  if(b2&&b2.w>=2){const {k,t}=b2;if(b2.w<4){der(x,k,1);der(k,y,1)}if(t===0)st.push(`$${l(x,y)} = √(${l(x,k)}² + ${l(k,y)}²) = √(${N(d(x,k)**2)} + ${N(d(k,y)**2)}) ${EQ(v)}$.`);else{const r=t===1?x:y,o=t===1?y:x;st.push(`$${l(x,y)} = √(${l(k,o)}² − ${l(k,r)}²) = √(${N(d(k,o)**2)} − ${N(d(k,r)**2)}) ${EQ(v)}$.`)}}};
 /* أثر العمود خارج الحرف: يُرسم امتداد الحرف إليه ويُذكر */
 const ext=(e,a,c)=>{if(e===a||e===c)return;const u=sub(P[c],P[a]),t=dot(sub(P[e],P[a]),u)/dot(u,u);if(t<-1e-9||t>1+1e-9){sg(t<0?a:c,e);st.push(`$${L(e)}$ على امتداد $${l(a,c)}$.`)}};
 /* اسم المستوي كما كُتب في السؤال: (ABC) لا (BAC) ، و(ABCD) لا (AOB) */
 const nmP=(a,b,c)=>{const n=cross(sub(P[b],P[a]),sub(P[c],P[a])),ok=z=>z.every(q=>P[q]&&Math.abs(dot(sub(P[q],P[a]),norm(n)))<1e-6);for(const m of String(p.text||'').toUpperCase().matchAll(/([A-Z]'?(?:[A-Z]'?){2,})/g)){const z=m[1].match(/[A-Z]'?/g);if(z.length>=3&&z.length<=4&&ok(z)&&(z.length===4||[a,b,c].every(q=>z.includes(q))||/\(/.test(p.text[m.index-1]||'')))return l(...z)}return l(...[a,b,c].sort())};
 const viaEdge=(T,A0,C,k,B)=>{/* ميل وجه يحوي T على المستوي k حول المستقيم AC */const h=pt(footP(P[T],k.o,k.n)),e=pt(foot(P[T],P[A0],P[C]),'EFGKMN');sg(T,h);sg(T,e,'hi');ext(e,A0,C);if(dist(P[h],P[e])>1e-6)sg(h,e,'hi');
  st.push(`نُنزل $${l(T,h)}$ عموداً على المستوي، و $${l(T,e)}$ عموداً على الحرف $${l(A0,C)}$.`);if(dist(P[h],P[e])<1e-6){st.push('أثر العمود يقع على الحرف نفسه، فالزاوية قائمة: $θ = 90°$.');return}
  st.push(`بمبرهنة الأعمدة الثلاثة $${l(h,e)} ⊥ ${l(A0,C)}$، فالزاوية $∠${l(T,e,h)}$ بين الضلعين العموديين على الحرف.`);const t=Math.atan2(d(T,h),d(h,e))/D2R;add2.angs.push([T,e,h]);der(T,h);der(h,e);
  const opp=B&&dot(sub(P[h],P[e]),sub(P[B],P[e]))<-1e-9;st.push(`$tan ∠${l(T,e,h)} = ${l(T,h)} / ${l(h,e)} = ${RT(d(T,h),d(h,e))}$ ⇒ $∠${l(T,e,h)} ${A(t)}$.`);if(opp)st.push(`الأثر $${L(h)}$ في الجهة المقابلة لـ $${L(B)}$، فقياس الزاوية الزوجية المطلوبة هو المكمّلة: $180° − ${NA(t)}° ${A(180-t)}$.`)};
 switch(q.t){
  case 'dih':{const f=foot(P[q.b],P[q.a],P[q.c]),e0=foot(P[q.d],P[q.a],P[q.c]);const nn=norm(cross(sub(P[q.c],P[q.a]),sub(P[q.b],P[q.a])));
   if(dist(f,e0)<1e-6){const e=pt(e0,'EFGKMN');sg(q.d,e,'hi');sg(q.b,e,'hi');ext(e,q.a,q.c);add2.angs.push([q.d,e,q.b]);const up=len(cross(norm(sub(P[q.d],P[q.b])),nn))<1e-6,v=value(q,P,pl);
    if(up){st.push(`نرسم $${l(q.b,e)} ⊥ ${l(q.a,q.c)}$ في المستوي $(${nmP(q.a,q.b,q.c)})$.`,`$${l(q.d,q.b)} ⊥ (${nmP(q.a,q.b,q.c)})$ ⇒ $${l(q.d,e)} ⊥ ${l(q.a,q.c)}$ (مبرهنة الأعمدة الثلاثة).`,`إذن $∠${l(q.d,e,q.b)}$ هي الزاوية العائدة للزاوية الزوجية.`);der(q.d,q.b);der(q.b,e);st.push(`$tan ∠${l(q.d,e,q.b)} = ${l(q.d,q.b)} / ${l(q.b,e)} = ${RT(d(q.d,q.b),d(q.b,e))}$ ⇒ $θ ${A(v)}$.`)}
    else{st.push(`نرسم $${l(q.d,e)} ⊥ ${l(q.a,q.c)}$ و $${l(q.b,e)} ⊥ ${l(q.a,q.c)}$ من النقطة $${L(e)}$ نفسها.`,`إذن $∠${l(q.d,e,q.b)}$ هي الزاوية العائدة للزاوية الزوجية.`);der(q.d,e);der(q.b,e);der(q.d,q.b);st.push(`في المثلث $${l(q.d,e,q.b)}$: $${l(q.d,e)} ${EQ(d(q.d,e))}$ ، $${l(q.b,e)} ${EQ(d(q.b,e))}$ ، $${l(q.d,q.b)} ${EQ(d(q.d,q.b))}$.`,`$cos θ = ( ${l(q.d,e)}² + ${l(q.b,e)}² − ${l(q.d,q.b)}² ) / ( 2 · ${l(q.d,e)} · ${l(q.b,e)} ) ${EQ(Math.cos(v*D2R))}$ ⇒ $θ ${A(v)}$.`)}}
   else viaEdge(q.d,q.a,q.c,{n:nn,o:P[q.a]},q.b);break}
  case 'dhP':{for(const [o,w] of [[q.o,q.w],[q.w,q.o]]){if(!o.p)continue;const k=pl(w),off=o.p.filter(x=>Math.abs(dot(sub(P[x],k.o),k.n))>1e-6),on=o.p.filter(x=>!off.includes(x));if(off.length&&on.length>=2){off.sort((a,b)=>Math.abs(dot(sub(P[b],k.o),k.n))-Math.abs(dot(sub(P[a],k.o),k.n)));viaEdge(off[0],on[0],on[1],k,null);return st}}
   st.push('قيست الزاوية بين المستويين مباشرة من الشكل.');break}
  case 'inc':{const k=pl(q.o),hh=x=>Math.abs(dot(sub(P[x],k.o),k.n)),[A1,B]=q.a,F=hh(A1)<=hh(B)?A1:B,T=F===A1?B:A1,v=value(q,P,pl);if(hh(T)<1e-6){st.push('القطعة واقعة في المستوي، فزاوية ميلها صفر.');break}
   if(hh(F)<1e-6){const h=pt(footP(P[T],k.o,k.n));sg(T,h);if(dist(P[h],P[F])<1e-6){st.push(`$${l(A1,B)} ⊥$ ${pn(q.o)} فزاوية ميله $90°$.`);break}sg(F,h,'hi');add2.angs.push([T,F,h]);st.push(`نُنزل $${l(T,h)} ⊥$ ${pn(q.o)}، فيكون $${l(F,h)}$ مسقط $${l(F,T)}$ عليه.`,`زاوية الميل هي $∠${l(T,F,h)}$ بين المستقيم ومسقطه.`);
    if(given(F,T)&&!given(F,h)){der(T,h);st.push(`$sin θ = ${l(T,h)} / ${l(F,T)} = ${RT(d(T,h),d(F,T))}$ ⇒ $θ ${A(v)}$.`)}else{der(T,h);der(F,h);st.push(`$tan θ = ${l(T,h)} / ${l(F,h)} = ${RT(d(T,h),d(F,h))}$ ⇒ $θ ${A(v)}$.`)}}
   else st.push(`بُعد $${L(T)}$ عن المستوي $${N(hh(T))}$ وبُعد $${L(F)}$ عنه $${N(hh(F))}$.`,`$sin θ = ( ${N(hh(T))} − ${N(hh(F))} ) / ${l(A1,B)} = ${RT(Math.abs(hh(T)-hh(F)),d(A1,B))}$ ⇒ $θ ${A(v)}$.`);break}
  case 'dpl':{const k=pl(q.o),h=pt(footP(P[q.p],k.o,k.n));if(h===q.p){st.push('النقطة في المستوي نفسه.');break}sg(q.p,h,'hi');st.push(`البُعد هو طول العمود $${l(q.p,h)}$ النازل من $${L(q.p)}$ على ${pn(q.o)}.`);pyth(q.p,h);break}
  case 'dln':{const h=pt(foot(P[q.p],P[q.a],P[q.b]));sg(q.p,h,'hi');st.push(`البُعد هو طول العمود $${l(q.p,h)}$ النازل من $${L(q.p)}$ على $${l(q.a,q.b)}$.`);pyth(q.p,h);break}
  case 'len':pyth(...q.a);break;
  case 'pLn':{const k=pl(q.o),[A1,B]=q.a,a=pt(footP(P[A1],k.o,k.n)),b=pt(footP(P[B],k.o,k.n));sg(A1,a);sg(B,b);sg(a,b,'hi');const t=Math.asin(Math.min(1,Math.abs(dot(norm(sub(P[B],P[A1])),k.n))))/D2R;st.push(`طول المسقط = طول القطعة × جيب تمام زاوية الميل.`,`زاوية ميل $${l(A1,B)}$ على المستوي $${NA(t)}°$ ، و $${l(A1,B)} ${EQ(d(A1,B))}$.`,`$${l(a,b)} = ${NP(d(A1,B))} × cos ${NA(t)}° ${EQ(d(a,b))}$.`);break}
  case 'pAr':{const k=pl(q.o),c=q.q.map(x=>P[x]);const nn=norm(cross(sub(c[1],c[0]),sub(c[2],c[0]))),t=Math.acos(Math.min(1,Math.abs(dot(nn,k.n))))/D2R,im=q.q.map(x=>pt(footP(P[x],k.o,k.n),'HKMNFG'));im.forEach((x,i)=>{sg(q.q[i],x);sg(x,im[(i+1)%im.length],'hi')});add2.faces.push(im);st.push(`مساحة المسقط = مساحة الشكل × جيب تمام الزاوية بين المستويين.`);areaS(q.q);st.push(`الزاوية بين المستويين $${NA(t)}°$.`,`$${NP(area(c))} × cos ${NA(t)}° ${EQ(area(c)*Math.cos(t*D2R))}$.`);break}
  case 'ar':areaS(q.q);break;
  case 'pr':st.push('$'+q.q.map((x,i)=>N(d(x,q.q[(i+1)%q.q.length]))).join(' + ')+' '+EQ(value(q,P,pl))+'$.');break;
  case 'ang':{const {a,b,c}=q,x=d(a,b),y=d(b,c),z=d(a,c),v=value(q,P,pl);if(right(a,b,c))st.push(`$${l(a,b)} ⊥ ${l(b,c)}$ فالزاوية قائمة.`);else if(right(b,a,c))st.push(`المثلث $${l(a,b,c)}$ قائم في $${L(a)}$: $cos θ = ${l(a,b)} / ${l(b,c)} = ${RT(x,y)}$ ⇒ $θ ${A(v)}$.`);else if(right(b,c,a))st.push(`المثلث $${l(a,b,c)}$ قائم في $${L(c)}$: $cos θ = ${l(b,c)} / ${l(a,b)} = ${RT(y,x)}$ ⇒ $θ ${A(v)}$.`);else st.push(`من قانون جيوب التمام في المثلث $${l(a,b,c)}$: $cos θ = ( ${N(x*x)} + ${N(y*y)} − ${N(z*z)} ) / ( 2 × ${NP(x)} × ${NP(y)} ) ${EQ(Math.cos(v*D2R))}$ ⇒ $θ ${A(v)}$.`)}}
 return st;
 /* مساحة مثلث أو رباعي بخطواتها */
 function areaS(Z){const S=area(Z.map(x=>P[x])),nm='$'+l(...Z)+'$';if(Z.length===3){for(let i=0;i<3;i++){const [a,b,c]=[Z[i],Z[(i+1)%3],Z[(i+2)%3]];if(right(b,a,c)){st.push(`مساحة ${nm} القائم في $${L(a)}$: $½ × ${NP(d(a,b))} × ${NP(d(a,c))} ${EQ(S)}$.`);return}}
   if(Math.abs(d(Z[0],Z[1])-d(Z[1],Z[2]))<1e-6&&Math.abs(d(Z[0],Z[1])-d(Z[0],Z[2]))<1e-6){st.push(`مساحة ${nm} المتساوي الأضلاع $= (√3 / 4) × ${N(d(Z[0],Z[1])**2)} ${EQ(S)}$.`);return}
   for(let i=0;i<3;i++){const [a,b,c]=[Z[i],Z[(i+1)%3],Z[(i+2)%3]];if(Math.abs(d(a,b)-d(a,c))<1e-6){const h=2*S/d(b,c);st.push(`ارتفاع ${nm} المتساوي الساقين $= √(${N(d(a,b)**2)} − ${N((d(b,c)/2)**2)}) ${EQ(h)}$، ومساحته $= ½ × ${NP(d(b,c))} × ${NP(h)} ${EQ(S)}$.`);return}}
   const [a,b,c]=Z,h=pt(foot(P[a],P[b],P[c]));if(h!==b&&h!==c)sg(a,h);st.push(`مساحة ${nm} = نصف القاعدة × الارتفاع، والارتفاع $${l(a,h)} ⊥ ${l(b,c)}$: $½ × ${NP(d(b,c))} × ${NP(d(a,h))} ${EQ(S)}$.`);return}
  if(Z.length===4&&right(Z[1],Z[0],Z[3])&&right(Z[0],Z[1],Z[2])&&right(Z[1],Z[2],Z[3])){st.push(`مساحة ${nm} $= ${NP(d(Z[0],Z[1]))} × ${NP(d(Z[1],Z[2]))} ${EQ(S)}$.`);return}st.push(`مساحة ${nm} $${EQ(S)}$ من رؤوس الشكل.`)}
 /* طول من مثلث قائم موجود في الشكل: تُفضَّل المثلثات المرسومة أضلاعها */
 function pyth(a,b){const dr=(x,y)=>p.segs.some(s=>(s[0]===x&&s[1]===y)||(s[0]===y&&s[1]===x))?1:0;let bst=null;
  if(given(a,b)){st.push('الطول معطى في السؤال.');return}if(incD(a,b))return;told.add(K2(a,b));busy.add(K2(a,b));
  const ig=p.C.find(c=>c.t==='inc'&&((c.a[0]===a&&c.a[1]===b)||(c.a[0]===b&&c.a[1]===a)));if(ig){const k=pl(ig.o),z=x=>Math.abs(dot(sub(P[x],k.o),k.n)),F=z(a)<z(b)?a:b,T2=F===a?b:a;if(z(F)<1e-6){const h=pt(footP(P[T2],k.o,k.n));sg(T2,h);sg(F,h,'hi');add2.angs.push([T2,F,h]);st.push(`المثلث $${l(T2,h,F)}$ قائم الزاوية في $${L(h)}$، و $∠${l(T2,F,h)} = ${NA(ig.v)}°$ زاوية الميل.`);der(T2,h);st.push(`$sin ${NA(ig.v)}° = ${l(T2,h)} / ${l(a,b)}$ ⇒ $${l(a,b)} = ${NP(d(T2,h))} / ${NP(Math.sin(ig.v*D2R))} ${EQ(d(a,b))}$.`);return}}
  for(const k of p.pts){if(k===a||k===b||dist(P[k],P[a])<1e-6||dist(P[k],P[b])<1e-6)continue;const w=dr(a,k)+dr(b,k)+given(a,k)+given(b,k),t=right(a,k,b)?0:right(k,a,b)?1:right(k,b,a)?2:-1;if(t<0)continue;if(!bst||w>bst.w)bst={k,t,w}}
  if(!bst){st.push('حُسب من إحداثيات الشكل بعد تحقيق كل المعطيات.');return}
  const {k,t}=bst;if(t===0){der(a,k);der(k,b);st.push(`المثلث $${l(a,k,b)}$ قائم الزاوية في $${L(k)}$.`,`$${l(a,b)}² = ${l(a,k)}² + ${l(k,b)}² = ${N(d(a,k)**2)} + ${N(d(k,b)**2)} = ${N(d(a,b)**2)}$ ⇒ $${l(a,b)} ${EQ(d(a,b))}$.`)}
  else{const v=t===1?a:b,o=t===1?b:a;der(k,o);der(k,v);st.push(`المثلث $${l(k,v,o)}$ قائم الزاوية في $${L(v)}$، ووتره $${l(k,o)}$.`,`$${l(a,b)}² = ${l(k,o)}² − ${l(k,v)}² = ${N(d(k,o)**2)} − ${N(d(k,v)**2)} = ${N(d(a,b)**2)}$ ⇒ $${l(a,b)} ${EQ(d(a,b))}$.`)}}}

const cache=new Map();
/* النتيجة الكاملة لنص مسألة. تُحفظ في ذاكرة مؤقتة لأن المُنشئ يعيد حساب الشكل مع كل رسم */
/* علامات الاتجاه الخفية التي تضعها خانة الكتابة حول الجذر لا تدخل في القراءة */
export const bare=t=>String(t||'').replace(/[\u200e\u200f\u2066-\u2069]/g,'');
export function ask(text){text=bare(text);if(cache.has(text))return cache.get(text);if(cache.size>60)cache.clear();let r=null;
 /* مجسم موصوف بالكلام: تُجرَّب قوانينه أولاً. وإن بقيت في السؤال علاقات أخرى يُكتب بالرموز ويُحلّ حلاً عاماً */
 try{const R=solid(text);if(R){if(!R.unread.length&&!R.geo)r=solidResult(R,text);
   if(!r&&!R.bad){const t=rewrite(R);if(t){const g=ask0(t.text);if(g.st==='ok'&&(!g.p.unread.length||g.p.unread.length<R.unread.length))r=mergeSolid(R,g,text,new Set(parse(t.base).giv.map(x=>x.lab)))}}
   if(!r&&R.giv.length){const g=ask0(text);r=g.st==='ok'&&g.p.unread.length<R.unread.length&&g.p.req.length?g:solidResult(R,text)}}}catch(e){r=null}
 if(!r)r=ask0(text);cache.set(text,r);return r}
function ask0(text){let r;
 try{const p=parse(text),s=solve(p);r={p,st:s.st,bad:s.bad||[],assume:s.assume||[]};if(s.st==='ok'){for(const f of p.faces)if(f.length===4)for(const T of p.pts){if(f.includes(T))continue;const on=f.filter(v=>p.segs.some(e=>e.includes(T)&&e.includes(v)));if(on.length>=2&&on.length<4&&Math.abs(dot(sub(s.P[T],s.P[f[0]]),norm(cross(sub(s.P[f[1]],s.P[f[0]]),sub(s.P[f[2]],s.P[f[0]])))))>1e-6)for(const v of f)if(!on.includes(v))p.segs.push([T,v])}
   if(s.res.some((x,i)=>!p.req[i].v&&!x.det&&!x.two))r.need=missing(p,s);const o=orient(p,s);Object.assign(r,{P:o.P,pl:o.pl,res:s.res,dof:s.dof,rad:p.circ.length?s.x[s.sys.pls.r]:0});
   r.sol=p.req.map((q,i)=>{if(q.v||!s.res[i].det&&!s.res[i].two)return null;const add2={pts:[],segs:[],angs:[],faces:[]},Q={...o.P};s.res[i].v=value(q,o.P,o.pl);const steps=explain(q,Q,o.pl,p,add2).map(t=>t.replace(/\$ \$/g,' '));return {...add2,P:Q,steps}})}}
 catch(e){r={p:{giv:[],req:[],unread:[],notes:[],pts:[]},st:'err',bad:[],assume:[],e:String(e)}}
 return r}

/* مسائل جاهزة للتجربة، بصياغتنا */
export const SOLIDS=[
 {n:'هرم رباعي',t:'هرم رباعي منتظم طول ضلع قاعدته 6 cm وارتفاعه 4 cm . جد ارتفاعه الجانبي ومساحته الجانبية والكلية وحجمه'},
 {n:'هرم ثلاثي',t:'هرم ثلاثي منتظم طول ضلع قاعدته 6 cm وارتفاعه 3 cm . جد ارتفاعه الجانبي ومساحته الجانبية والكلية وحجمه'},
 {n:'موشور',t:'موشور ثلاثي قائم قاعدته مثلث متساوي الأضلاع طول ضلعه 4 cm وارتفاعه 6 cm . جد مساحته الجانبية والكلية وحجمه'},
 {n:'مكعب',t:'مكعب طول حرفه 6 cm . جد طول قطره ومساحته الكلية وحجمه'},
 {n:'متوازي مستطيلات',t:'متوازي مستطيلات أبعاده 5 cm و 3 cm و 4 cm . جد طول قطره ومساحته الكلية وحجمه'},
 {n:'أسطوانة',t:'أسطوانة دائرية قائمة نصف قطر قاعدتها 3 cm وارتفاعها 5 cm . جد مساحتها الجانبية والكلية وحجمها'},
 {n:'مخروط',t:'مخروط دائري قائم نصف قطر قاعدته 3 cm وارتفاعه 4 cm . جد طول مولده ومساحته الجانبية والكلية وحجمه'},
 {n:'كرة',t:'كرة نصف قطرها 6 cm . جد مساحتها السطحية وحجمها'}];
export const SAMPLES=[
 {n:'زاوية زوجية',t:'في المثلث ABC ، m∠A = 30° ، AB = 10 cm ، والعمود BD على مستوي المثلث ABC طوله 5 cm . جد قياس الزاوية الزوجية D-AC-B'},
 {n:'مائل ومسقطه',t:'AD ⊥ (X) ، AD = 8 cm ، B ∈ (X) ، C ∈ (X) ، AB = 10 cm ، زاوية ميل AC على (X) تساوي 30° . جد طول DB وطول AC'},
 {n:'مساحة مسقط',t:'ABC مثلث ، AB = AC = 13 cm ، BC = 10 cm ، BC ⊂ (X) ، قياس الزاوية الزوجية بين (ABC) و (X) يساوي 60° . جد مساحة مسقط المثلث ABC على (X)'},
 {n:'برهان',t:'AF ⊥ (ABC) ، BE ⊥ AC ، E ∈ AC ، BD ⊥ CF ، D ∈ CF . برهن أن BE ⊥ (CAF) و ED ⊥ CF'},
 {n:'مكعب',t:"مكعب طول حرفه 6 cm . جد طول AC' وقياس زاوية ميل AC' على (ABCD)"},
 {n:'معطيات ناقصة',t:'ABC مثلث قائم الزاوية في B ، AB = 6 cm ، DA ⊥ (ABC) ، DA = 8 cm . جد طول DC'}];
