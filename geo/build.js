/* المُنشئ الحر: قائمة عمليات إنشاء (ops) تُحسب بالترتيب فتعطي شكلاً {P,pt,els} وقياسات دقيقة.
   كل عملية تعتمد على أسماء ما قبلها، فتغيير رقم واحد يعيد حساب الشكل كله. رياضيات صِرفة بلا three.js. */
import {ask} from './ask.js';
import {D2R,add,sub,mul,dot,cross,len,norm,dist,mid,ang,foot,footP,rot,angLP,angPP,near,nf} from './m.js';

const UP=[0,1,0],E=1e-6;
export const surd=x=>{ // صيغة جذرية إن وُجدت: 10.392 → 6√3
 if(!(x>0)||near(x,Math.round(x),1e-6))return '';
 for(const d of [1,2,3]){const q=x*x*d*d,n=Math.round(q);if(Math.abs(q-n)>1e-5||n>20000||n<2)continue;
  let k=1,m=n;for(let i=Math.floor(Math.sqrt(n));i>1;i--)if(n%(i*i)===0){k=i;m=n/(i*i);break}
  if(m===1)continue;return (k>1?k:'')+'√'+m+(d>1?' / '+d:'')}
 return ''};
const basis=(n,pref)=>{let u=pref&&len(sub(pref,mul(n,dot(pref,n))))>1e-6?sub(pref,mul(n,dot(pref,n))):null;
 if(!u){u=sub([1,0,0],mul(n,n[0]));if(len(u)<1e-3)u=sub([0,0,1],mul(n,n[2]))}u=norm(u);return {u,w:norm(cross(n,u))}};
const mkPlane=(name,o,n,pref,c)=>{n=norm(n);if(n[1]<-E||(Math.abs(n[1])<E&&(n[2]<-E||(Math.abs(n[2])<E&&n[0]<0))))n=mul(n,-1);return {name,o,n,c,...basis(n,pref)}};
const dP=(p,pl)=>dot(sub(p,pl.o),pl.n);
const coplanar=ps=>{let n=null;for(let i=1;i<ps.length-1&&!n;i++){const c=cross(sub(ps[i],ps[0]),sub(ps[i+1],ps[0]));if(len(c)>1e-9)n=norm(c)}return !n||ps.every(p=>Math.abs(dot(sub(p,ps[0]),n))<1e-6)};
export const polyArea=ps=>{let s=[0,0,0];for(let i=1;i<ps.length-1;i++)s=add(s,cross(sub(ps[i],ps[0]),sub(ps[i+1],ps[0])));return len(s)/2};

export const TOOLS=[
 {g:'نقاط',t:'pt',n:'نقطة بالإحداثيات',f:[['name','new'],['x','num',0,'يمين/يسار'],['z','num',0,'أمام/خلف'],['y','num',0,'الارتفاع']]},
 {g:'نقاط',t:'ptuv',n:'نقطة على مستوٍ (تُسحب باليد)',f:[['name','new'],['plane','pl','على المستوي'],['u','num',0,'يمين/يسار'],['v','num',0,'أمام/خلف']]},
 {g:'نقاط',t:'mid',n:'منتصف قطعة',f:[['name','new'],['a','pt','الطرف الأول'],['b','pt','الطرف الثاني']]},
 {g:'نقاط',t:'ons',n:'نقطة على مستقيم',f:[['name','new'],['a','pt','من'],['b','pt','باتجاه'],['d','num',2,'البعد عن الأولى']]},
 {g:'نقاط',t:'ptpl',n:'نقطة في مستوٍ ببُعد واتجاه',f:[['name','new'],['a','pt','من النقطة'],['plane','pl','في المستوي'],['d','num',4,'البعد'],['ang','num',90,'الاتجاه °']]},
 {g:'نقاط',t:'perp',n:'أقم عموداً على مستوٍ',f:[['name','new'],['a','pt','من النقطة'],['plane','pl','على المستوي'],['h','num',3,'طول العمود']]},
 {g:'نقاط',t:'footP',n:'أنزل عموداً على مستوٍ',f:[['name','new'],['a','pt','من النقطة'],['plane','pl','على المستوي']]},
 {g:'نقاط',t:'footL',n:'أنزل عموداً على مستقيم',f:[['name','new'],['a','pt','من النقطة'],['b','pt','المستقيم: نقطة'],['c','pt','المستقيم: نقطة']]},
 {g:'أشكال',t:'seg',n:'قطعة مستقيم',f:[['a','pt','من'],['b','pt','إلى']]},
 {g:'أشكال',t:'poly',n:'مضلّع (وجه)',f:[['pts','pts','الرؤوس بالترتيب']]},
 {g:'أشكال',t:'tri',n:'مثلث بضلعين وزاوية',f:[['a','new'],['b','new'],['c','new'],['ab','num',6,'الضلع الأول'],['ac','num',6,'الضلع الثاني'],['ang','num',60,'الزاوية بينهما °'],['plane','pl','في المستوي']]},
 {g:'أشكال',t:'rect',n:'مستطيل',f:[['a','new'],['b','new'],['c','new'],['d','new'],['w','num',6,'الطول'],['h','num',4,'العرض'],['plane','pl','في المستوي']]},
 {g:'أشكال',t:'circ',n:'دائرة',f:[['o','pt','المركز'],['r','num',3,'نصف القطر'],['plane','pl','في المستوي']]},
 {g:'أشكال',t:'ptc',n:'نقطة على الدائرة',f:[['name','new'],['o','pt','مركز الدائرة'],['ang','num',60,'موضعها بالدرجات']]},
 {g:'مستويات',t:'plane3',n:'مستوٍ بثلاث نقاط',f:[['name','newpl'],['a','pt'],['b','pt'],['c','pt']]},
 {g:'مستويات',t:'planeLP',n:'مستوٍ يمر بمستقيم ويعامد مستوياً',f:[['name','newpl'],['a','pt','المستقيم: نقطة'],['b','pt','المستقيم: نقطة'],['plane','pl','يعامد']]},
 {g:'مستويات',t:'planeAng',n:'مستوٍ يميل بزاوية حول حرف',f:[['name','newpl'],['a','pt','الحرف: نقطة'],['b','pt','الحرف: نقطة'],['plane','pl','عن المستوي'],['ang','num',60,'قياس الزوجية °']]},
 {g:'مستويات',t:'planePar',n:'مستوٍ يوازي مستوياً',f:[['name','newpl'],['plane','pl','يوازي'],['a','pt','ويمر بالنقطة']]},
 {g:'مستويات',t:'planePerpL',n:'مستوٍ يعامد مستقيماً',f:[['name','newpl'],['a','pt','المستقيم: نقطة'],['b','pt','المستقيم: نقطة'],['p','pt','ويمر بالنقطة']]},
 {g:'إسقاط',t:'proj',n:'أسقِط على مستوٍ',f:[['pts','pts','ما يُسقَط: نقطة أو قطعة أو مضلّع'],['plane','pl','على المستوي']]},
 {g:'قياس',t:'mD',n:'طول / مسافة',f:[['a','pt'],['b','pt']]},
 {g:'قياس',t:'mA',n:'زاوية',f:[['a','pt','ضلع'],['b','pt','الرأس'],['c','pt','ضلع']]},
 {g:'قياس',t:'mLP',n:'ميل مستقيم على مستوٍ',f:[['a','pt'],['b','pt'],['plane','pl']]},
 {g:'قياس',t:'mPP',n:'زاوية زوجية بين مستويين',f:[['plane','pl'],['plane2','pl']]},
 {g:'قياس',t:'mDP',n:'بُعد نقطة عن مستوٍ',f:[['a','pt'],['plane','pl']]},
 {g:'قياس',t:'mAr',n:'مساحة مضلّع',f:[['pts','pts','الرؤوس بالترتيب']]}];

/* حرف تقاطع مستويين، وهل نصف مستوٍ مائل «مربوط» بهذا الحرف (حرف إنشائه هو نفسه حرف التقاطع) */
const lineOf=(A,B)=>{const d=cross(A.n,B.n);if(len(d)<1e-6)return null;const dn=norm(d),h1=dot(A.n,A.o),h2=dot(B.n,B.o),c=dot(A.n,B.n),den=1-c*c;return {dn,M:add(mul(A.n,(h1-h2*c)/den),mul(B.n,(h2-h1*c)/den))}},
 bound=(pl,L)=>!!pl.half&&Math.abs(Math.abs(dot(pl.half.d,L.dn))-1)<1e-6&&len(cross(sub(pl.half.p,L.M),L.dn))<1e-5;
/* قياس الزوجية بين مستويين، مصدر واحد لأداة القياس وللتعرّف التلقائي:
   نصفا مستويين على الحرف نفسه ← الزاوية بين وجهيهما؛ نصف مستوٍ مع قاعدته ← زاوية إنشائه (قد تكون منفرجة)؛ غير ذلك ← الحادّة بين المستويين. */
export const dihVal=(A,B)=>{const L=lineOf(A,B);if(!L)return null;const bA=bound(A,L),bB=bound(B,L);
 if(bA&&bB)return ang(A.half.side,[0,0,0],B.half.side);if(bA&&A.half.base===B.name)return A.half.ang;if(bB&&B.half.base===A.name)return B.half.ang;return angPP(A.n,B.n)};

export function evalOps(ops){
 const P={},pt={},els=[],PL={},meas=[],err=[],circ={},ids=new Set();let ci=0,curI=0;
 const push=e=>{let id=e.id,i=2;while(ids.has(id))id=e.id+'_'+i++;ids.add(id);e.id=id;e.oi=curI;els.push(e);return e};
 /* oi: رقم العملية المنشئة، لعرض الإنشاء خطوة خطوة */
 const tag=k=>{for(const n in P){const m=pt[n]||(pt[n]={});if(m.oi==null)m.oi=Math.max(0,k)}for(const n in PL)if(PL[n].oi==null)PL[n].oi=Math.max(0,k)};
 const seg=(a,b,o={})=>{if(a===b||!P[a]||!P[b]||dist(P[a],P[b])<E)return;const id=a+b;if(ids.has(id)||ids.has(b+a)){const x=els.find(e=>e.id===id||e.id===b+a);if(o.c==='hi'||(!o.c&&x.c==='aux'))Object.assign(x,o,{c:o.c||undefined});return x}return push({k:'seg',id,a,b,...o})};
 const ra=(p,a,b,o={})=>push({k:'ra',id:'r'+p+a+(b||''),p,a,b,...o});
 const need=(i,...ns)=>{for(const n of ns)if(!P[n]){err[i]='النقطة '+n+' غير موجودة';return false}return true};
 const needPl=(i,n)=>{if(!PL[n]){err[i]='المستوي ('+n+') غير موجود';return false}return true};
 const setP=(i,name,c)=>{if(!name){err[i]='اكتب اسماً للنقطة';return false}if(P[name]){err[i]='الاسم '+name+' مستعمل';return false}if(c.some(x=>!isFinite(x))){err[i]='قيمة غير صالحة';return false}P[name]=c;return true};
 const setPl=(i,name,o,n,pref)=>{if(!name){err[i]='اكتب اسماً للمستوي';return false}if(PL[name]){err[i]='الاسم ('+name+') مستعمل';return false}if(len(n)<E){err[i]='النقاط لا تعيّن مستوياً';return false}PL[name]=mkPlane(name,o,n,pref,ci++%4);return true};
 ops.forEach((o,i)=>{const t=o.t;tag(i-1);curI=i;
  if(t==='plane0')setPl(i,o.name||'X',[0,0,0],UP,[1,0,0]);
  else if(t==='pt')setP(i,o.name,[+o.x||0,+o.y||0,+o.z||0]);
  else if(t==='ptuv'){if(needPl(i,o.plane||'X')){const pl=PL[o.plane||'X'];setP(i,o.name,add(pl.o,add(mul(pl.u,+o.u||0),mul(pl.w,+o.v||0))))}}
  else if(t==='mid'){if(need(i,o.a,o.b))setP(i,o.name,mid(P[o.a],P[o.b]))}
  else if(t==='ons'){if(need(i,o.a,o.b)){if(dist(P[o.a],P[o.b])<E){err[i]='النقطتان منطبقتان';return}setP(i,o.name,add(P[o.a],mul(norm(sub(P[o.b],P[o.a])),+o.d||0)))}}
  else if(t==='ptpl'){if(need(i,o.a)&&needPl(i,o.plane)){const pl=PL[o.plane];if(Math.abs(dP(P[o.a],pl))>1e-5){err[i]='النقطة '+o.a+' ليست في المستوي ('+o.plane+')';return}let s=pl.half?pl.half.side:pl.w;if(!pl.half&&(s[1]<-E||(Math.abs(s[1])<E&&s[2]>0)))s=mul(s,-1);const g=+o.ang*D2R;
    if(setP(i,o.name,add(P[o.a],mul(add(mul(pl.u,Math.cos(g)),mul(s,Math.sin(g))),+o.d||0))))seg(o.a,o.name)}}
  else if(t==='perp'){if(need(i,o.a)&&needPl(i,o.plane)&&setP(i,o.name,add(P[o.a],mul(PL[o.plane].n,+o.h||0)))){seg(o.a,o.name);if(Math.abs(dP(P[o.a],PL[o.plane]))<1e-5)ra(o.a,o.name,null,{dir:PL[o.plane].u})}}
  else if(t==='footP'){if(need(i,o.a)&&needPl(i,o.plane)){const pl=PL[o.plane],f=footP(P[o.a],pl.o,pl.n);if(dist(f,P[o.a])<E){err[i]='النقطة '+o.a+' واقعة في المستوي';return}if(setP(i,o.name,f)){seg(o.a,o.name,{c:'aux'});ra(o.name,o.a,null,{dir:pl.u})}}}
  else if(t==='footL'){if(need(i,o.a,o.b,o.c)){if(dist(P[o.b],P[o.c])<E){err[i]='النقطتان منطبقتان';return}const f=foot(P[o.a],P[o.b],P[o.c]),ex=Object.keys(P).find(k=>dist(P[k],f)<1e-6);
    if(dist(f,P[o.a])<E){err[i]='النقطة على المستقيم';return}if(ex){err[i]='أثر العمود هو النقطة '+ex+' نفسها';seg(o.a,ex,{c:'aux'});return}
    if(setP(i,o.name,f)){seg(o.a,o.name,{c:'aux'});ra(o.name,o.a,dist(f,P[o.c])>1e-6?o.c:o.b);seg(o.b,o.c)}}}
  else if(t==='seg'){if(need(i,o.a,o.b)){if(o.a===o.b||dist(P[o.a],P[o.b])<E){err[i]='طرفا القطعة منطبقان فلا تتكوّن قطعة';return}seg(o.a,o.b,o.st?{c:o.st}:{})}}
  else if(t==='poly'){const ps=o.pts||[];if(ps.length<3){err[i]='اختر ثلاث نقاط على الأقل';return}if(need(i,...ps)){if(!coplanar(ps.map(p=>P[p]))){err[i]='الرؤوس ليست في مستوٍ واحد، فلا تكوّن وجهاً مستوياً';return}if(polyArea(ps.map(p=>P[p]))<1e-9){err[i]='الرؤوس على استقامة واحدة أو منطبقة، فلا تكوّن مضلّعاً';return}push({k:'face',id:'f'+ps.join(''),pts:ps,c:(ci++)%4});ps.forEach((p,j)=>seg(p,ps[(j+1)%ps.length]))}}
  else if(t==='tri'){if(needPl(i,o.plane||'X')){const pl=PL[o.plane||'X'],a=+o.ang*D2R,A=add(pl.o,add(mul(pl.u,-(+o.ab)/2),mul(pl.w,1))),B=add(A,mul(pl.u,+o.ab)),C=add(A,add(mul(pl.u,o.ac*Math.cos(a)),mul(pl.w,-o.ac*Math.sin(a))));
    if(!(o.ab>0&&o.ac>0&&o.ang>0&&o.ang<180)){err[i]='قيم المثلث غير صالحة';return}
    if(setP(i,o.a,A)&&setP(i,o.b,B)&&setP(i,o.c,C)){seg(o.a,o.b);seg(o.a,o.c);seg(o.b,o.c)}}}
  else if(t==='rect'){if(needPl(i,o.plane||'X')){const pl=PL[o.plane||'X'],w=+o.w,h=+o.h,A=add(pl.o,add(mul(pl.u,-w/2),mul(pl.w,h/2)));if(!(w>0&&h>0)){err[i]='أبعاد غير صالحة';return}
    if(setP(i,o.a,A)&&setP(i,o.b,add(A,mul(pl.u,w)))&&setP(i,o.c,add(add(A,mul(pl.u,w)),mul(pl.w,-h)))&&setP(i,o.d,add(A,mul(pl.w,-h)))){[[o.a,o.b],[o.b,o.c],[o.c,o.d],[o.d,o.a]].forEach(([x,y])=>seg(x,y));ra(o.a,o.b,o.d)}}}
  else if(t==='circ'){if(need(i,o.o)&&needPl(i,o.plane||'X')){if(!(o.r>0)){err[i]='نصف القطر غير صالح';return}const pl=PL[o.plane||'X'];if(Math.abs(dP(P[o.o],pl))>1e-5){err[i]='المركز '+o.o+' ليس في المستوي ('+(o.plane||'X')+')';return}circ[o.o]={o:P[o.o],r:+o.r,pl};push({k:'circ',id:'ci'+o.o,o:P[o.o],n:pl.n,r:+o.r,c:1,fill:1})}}
  else if(t==='ptc'){const c=circ[o.o];if(!c){err[i]='لا توجد دائرة مركزها '+o.o;return}const a=+o.ang*D2R;setP(i,o.name,add(c.o,add(mul(c.pl.u,c.r*Math.cos(a)),mul(c.pl.w,-c.r*Math.sin(a)))))}
  else if(t==='plane3'){if(need(i,o.a,o.b,o.c))setPl(i,o.name,P[o.a],cross(sub(P[o.b],P[o.a]),sub(P[o.c],P[o.a])),sub(P[o.b],P[o.a]))}
  else if(t==='planeLP'){if(need(i,o.a,o.b)&&needPl(i,o.plane)){const d=sub(P[o.b],P[o.a]),n=cross(d,PL[o.plane].n);if(len(d)<E){err[i]='النقطتان منطبقتان فلا تعيّنان مستقيماً';return}if(len(n)<E){err[i]='المستقيم عمودي على المستوي: المستويات المارة به كلها عمودية';return}setPl(i,o.name,P[o.a],n,d)}}
  else if(t==='planeAng'){if(need(i,o.a,o.b)&&needPl(i,o.plane)){if(dist(P[o.a],P[o.b])<E){err[i]='طرفا الحرف منطبقان فلا يعيّنان محوراً';return}const d=norm(sub(P[o.b],P[o.a]));if(Math.abs(dot(d,PL[o.plane].n))>1e-5||Math.abs(dP(P[o.a],PL[o.plane]))>1e-5||Math.abs(dP(P[o.b],PL[o.plane]))>1e-5){err[i]='الحرف يجب أن يقع في المستوي ('+o.plane+')';return}setPl(i,o.name,P[o.a],rot(PL[o.plane].n,d,-(+o.ang)),d);PL[o.name].half={d,p:P[o.a],side:norm(cross(PL[o.name].n,d)),base:o.plane,ang:+o.ang,a:o.a,b:o.b};if(PL[o.name].half.side[1]<0)PL[o.name].half.side=mul(PL[o.name].half.side,-1)}}
  else if(t==='planePar'){if(need(i,o.a)&&needPl(i,o.plane)){if(Math.abs(dP(P[o.a],PL[o.plane]))<1e-6){err[i]='النقطة '+o.a+' في المستوي ('+o.plane+') نفسه: الموازي المار بها ينطبق عليه';return}setPl(i,o.name,P[o.a],PL[o.plane].n,PL[o.plane].u)}}
  else if(t==='planePerpL'){if(need(i,o.a,o.b,o.p))setPl(i,o.name,P[o.p],sub(P[o.b],P[o.a]))}
  else if(t==='proj'){const ps=o.pts||[];if(!ps.length){err[i]='اختر ما تريد إسقاطه';return}if(need(i,...ps)&&needPl(i,o.plane)){const pl=PL[o.plane],im=ps.map(p=>{if(Math.abs(dP(P[p],pl))<1e-6)return p;const f=footP(P[p],pl.o,pl.n),ex=Object.keys(P).find(k=>dist(P[k],f)<1e-6);if(ex){seg(p,ex,{c:'aux'});return ex}
      let nm=p+'′';while(P[nm])nm+='′';P[nm]=f;pt[nm]={proj:1};seg(p,nm,{c:'aux'});ra(nm,p,null,{dir:pl.u});return nm});
    const u=[...new Set(im)];if(u.length>=3)push({k:'face',id:'f'+u.join(''),pts:u,c:2});
    if(u.length>=2)u.forEach((p,j)=>{if(u.length===2&&j===1)return;seg(p,u[(j+1)%u.length],{c:'hi'})});
    const L=ps.length>=3?(coplanar(ps.map(p=>P[p]))?polyArea(ps.map(p=>P[p])):null):ps.length===2?dist(P[ps[0]],P[ps[1]]):null,flat=ps.length>=3&&polyArea(im.map(p=>P[p]))<1e-9,M=ps.length>=3?polyArea(im.map(p=>P[p])):u.length===2?dist(P[u[0]],P[u[1]]):u.length===1&&ps.length===2?0:null;
    o._img=u;if(L!=null&&M!=null)meas.push({i,lab:(ps.length>=3?'مساحة مسقط ':'طول مسقط ')+'$'+ps.join('')+'$ على $('+o.plane+')$',val:M,u:ps.length>=3?'²':'',note:flat?'المسقط ينهار إلى قطعة: مستوي الشكل عمودي على $('+o.plane+')$ ، $θ = 90°$':L>E?'الأصل '+nf(L)+' ، النسبة $cos θ = '+nf(M/L,4)+'$ ⇒ $θ = '+nf(Math.acos(Math.min(1,M/L))/D2R,2)+'°$':''})}}
  else if(t==='mD'){if(need(i,o.a,o.b)){const d=dist(P[o.a],P[o.b]);seg(o.a,o.b,{c:'thin'});push({k:'dim',id:'d'+o.a+o.b,a:o.a,b:o.b,lab:nf(d)});meas.push({i,lab:'$'+o.a+o.b+'$',val:d,u:''})}}
  else if(t==='mA'){if(need(i,o.a,o.b,o.c)){if(dist(P[o.a],P[o.b])<E||dist(P[o.c],P[o.b])<E){err[i]='رأس الزاوية منطبق على أحد الطرفين';return}push({k:'ang',id:'a'+o.a+o.b+o.c,p:o.b,a:o.a,b:o.c,lab:'#',c:'hi'});meas.push({i,lab:'$m∠'+o.a+o.b+o.c+'$',val:ang(P[o.a],P[o.b],P[o.c]),u:'°'})}}
  else if(t==='mLP'){if(need(i,o.a,o.b)&&needPl(i,o.plane)){if(dist(P[o.a],P[o.b])<E){err[i]='النقطتان منطبقتان فلا تعيّنان مستقيماً';return}const v=angLP(sub(P[o.b],P[o.a]),PL[o.plane].n);meas.push({i,lab:'ميل $'+o.a+o.b+'$ على $('+o.plane+')$',val:v,u:'°',note:near(v,90,1e-4)?'$'+o.a+o.b+' ⊥ ('+o.plane+')$':near(v,0,1e-4)?'يوازي المستوي أو يقع فيه':''})}}
  else if(t==='mPP'){if(needPl(i,o.plane)&&needPl(i,o.plane2)){const v0=dihVal(PL[o.plane],PL[o.plane2]),v=v0==null?0:v0;meas.push({i,lab:'الزاوية بين $('+o.plane+')$ و $('+o.plane2+')$',val:v,u:'°',note:near(v,90,1e-4)?'متعامدان':v0==null?(Math.abs(dP(PL[o.plane2].o,PL[o.plane]))<1e-6?'منطبقان':'متوازيان'):'والمكمّلة '+nf(180-v)+'°'})}}
  else if(t==='mDP'){if(need(i,o.a)&&needPl(i,o.plane))meas.push({i,lab:'بُعد $'+o.a+'$ عن $('+o.plane+')$',val:Math.abs(dP(P[o.a],PL[o.plane])),u:''})}
  else if(t==='mAr'){const ps=o.pts||[];if(ps.length<3){err[i]='اختر ثلاث نقاط على الأقل';return}if(need(i,...ps)){if(!coplanar(ps.map(p=>P[p]))){err[i]='الرؤوس ليست في مستوٍ واحد، فلا مساحة مستوية لها';return}meas.push({i,lab:'مساحة $'+ps.join('')+'$',val:polyArea(ps.map(p=>P[p])),u:'²'})}}
  else if(t==='ask'){const A=ask(o.text||'');if(A.st!=='ok'){err[i]=A.st==='bad'?'المعطيات متناقضة: لا يوجد شكل يحققها كلها':A.st==='empty'?'اكتب السؤال أولاً':'تعذّر بناء الشكل من هذا النص';return}
   const X=n=>n.replace(/'/g,'′'),p=A.p,S=o.sol!=null&&A.sol?A.sol[o.sol]:null,Q=S?S.P:A.P;for(const n in A.P)if(!setP(i,X(n),A.P[n]))return;if(S)for(const n of S.pts)setP(i,X(n),Q[n]);
   const refs=new Map(),rf=k=>{if(!k)return;if('c' in k)return;const id=k.n||k.p.map(X).join('');if(!refs.has(id))refs.set(id,k)};for(const c of p.C){rf(c.o);rf(c.w)}for(const q of p.req){rf(q.o);rf(q.w);for(const c of q.cs||[]){rf(c.o);rf(c.w)}}for(const k of p.named)rf({n:k});
   const cen=mul(Object.values(A.P).reduce(add,[0,0,0]),1/Object.keys(A.P).length);for(const [id,k] of refs){const z=A.pl(k);if(PL[id])continue;PL[id]=mkPlane(id,k.n?footP(cen,z.o,z.n):z.o,z.n,k.p?sub(A.P[k.p[1]],A.P[k.p[0]]):[1,0,0],ci++%4);if(!k.n)PL[id].noq=1}
   const fs=new Set();for(const f of p.faces){const id='f'+f.map(X).join('');if(fs.has(id))continue;fs.add(id);push({k:'face',id,pts:f.map(X),c:(ci++)%4})}
   for(const [a,b] of p.segs)seg(X(a),X(b));
   if(p.circ[0]){const z=A.pl({c:0}),oo=X(p.circ[0].o),pl=mkPlane('',z.o,z.n,[1,0,0],1);circ[oo]={o:P[oo],r:A.rad,pl};push({k:'circ',id:'ci'+oo,o:P[oo],n:pl.n,r:A.rad,c:1,fill:1})}
   for(const c of p.C){if(c.t==='len'){push({k:'dim',id:'d'+c.a.map(X).join(''),a:X(c.a[0]),b:X(c.a[1]),lab:nf(c.v)})}else if(c.t==='ang')push({k:'ang',id:'a'+X(c.a)+X(c.b)+X(c.c),p:X(c.b),a:X(c.a),b:X(c.c),lab:'#'})}
   if(S){for(const f of S.faces)push({k:'face',id:'s'+f.map(X).join(''),pts:f.map(X),c:2});for(const [a,b,c] of S.segs)seg(X(a),X(b),{c});for(const [a,b,c] of S.angs)push({k:'ang',id:'s'+X(a)+X(b)+X(c),p:X(b),a:X(a),b:X(c),lab:'#',c:'hi'})}}
  else err[i]='عملية غير معروفة'});
 tag(ops.length-1);
 /* رسم المستويات: مستطيل يحيط بنقاطها */
 const names=Object.keys(P);
 for(const pl of Object.values(PL)){if(pl.noq)continue;const on=names.filter(k=>Math.abs(dP(P[k],pl))<1e-5).map(k=>[dot(sub(P[k],pl.o),pl.u),dot(sub(P[k],pl.o),pl.w)]);
  for(const c of Object.values(circ))if(c.pl===pl||Math.abs(Math.abs(dot(c.pl.n,pl.n))-1)<1e-6&&Math.abs(dP(c.o,pl))<1e-5){const cu=dot(sub(c.o,pl.o),pl.u),cw=dot(sub(c.o,pl.o),pl.w);on.push([cu-c.r,cw-c.r],[cu+c.r,cw+c.r])}
  let u0=-3,u1=3,w0=-2.2,w1=2.2;if(on.length){u0=Math.min(...on.map(q=>q[0]));u1=Math.max(...on.map(q=>q[0]));w0=Math.min(...on.map(q=>q[1]));w1=Math.max(...on.map(q=>q[1]));
   const m=Math.max(1,(u1-u0+w1-w0)*.09);u0-=m;u1+=m;w0-=m;w1+=m;if(u1-u0<4){const c=(u0+u1)/2;u0=c-2;u1=c+2}if(w1-w0<3){const c=(w0+w1)/2;w0=c-1.5;w1=c+1.5}}
  if(pl.half){const s=dot(pl.half.side,pl.w)>0?1:-1;if(s>0)w0=Math.max(w0,0);else w1=Math.min(w1,0);if(w1-w0<3){if(s>0)w1=w0+3.6;else w0=w1-3.6}}
  const at=(a,b)=>add(pl.o,add(mul(pl.u,a),mul(pl.w,b)));pl.q=[at(u0,w0),at(u1,w0),at(u1,w1),at(u0,w1)];
  els.unshift({k:'quad',id:pl.name,q:pl.q,c:pl.c,lab:'('+pl.name+')',oi:pl.oi})}
 return {P,pt,els,PL,meas,err,facts:facts(P,els,PL)}}

/* علاقات يكتشفها البرنامج من الإحداثيات: تعامد وتوازٍ ووقوع */
function facts(P,els,PL){const out=[],sg=els.filter(e=>e.k==='seg').map(e=>({n:e.a+e.b,a:P[e.a],d:norm(sub(P[e.b],P[e.a]))})),pls=Object.values(PL);
 for(const s of sg)for(const pl of pls){const c=Math.abs(dot(s.d,pl.n));if(Math.abs(c-1)<1e-6)out.push({k:'perp',s:'$'+s.n+' ⊥ ('+pl.name+')$'});else if(c<1e-6){if(Math.abs(dP(s.a,pl))<1e-5)out.push({k:'in',s:'$'+s.n+' ⊂ ('+pl.name+')$'});else out.push({k:'par',s:'$'+s.n+' ∥ ('+pl.name+')$'})}}
 for(let i=0;i<pls.length;i++)for(let j=i+1;j<pls.length;j++){const c=Math.abs(dot(pls[i].n,pls[j].n));if(c<1e-6)out.push({k:'perp',s:'$('+pls[i].name+') ⊥ ('+pls[j].name+')$'});else if(Math.abs(c-1)<1e-6)out.push(Math.abs(dP(pls[j].o,pls[i]))<1e-6?{k:'in',s:'$('+pls[i].name+')$ و $('+pls[j].name+')$ منطبقان'}:{k:'par',s:'$('+pls[i].name+') ∥ ('+pls[j].name+')$'})}
 for(let i=0;i<sg.length;i++)for(let j=i+1;j<sg.length;j++){const c=Math.abs(dot(sg[i].d,sg[j].d));if(c<1e-6)out.push({k:'perp',s:'$'+sg[i].n+' ⊥ '+sg[j].n+'$'});else if(Math.abs(c-1)<1e-6&&len(cross(sub(sg[j].a,sg[i].a),sg[i].d))>1e-5)out.push({k:'par',s:'$'+sg[i].n+' ∥ '+sg[j].n+'$'})}
 return out}

export const nextName=(used,pool='ABCDEFGHKLMNOPQRST')=>[...pool].find(c=>!used.includes(c))||'P'+used.length;

/* نماذج جاهزة يبدأ منها المدرّس */
export const TEMPLATES=[
 {id:'empty',n:'لوحة فارغة',s:'مستوٍ أفقي واحد وابدأ من الصفر',ops:[{t:'plane0',name:'X'}]},
 {id:'ex1',n:'مثال 1 من الكتاب',s:'عمود على مستوي مثلث ثم قياس الزوجية',ops:[{t:'plane0',name:'X'},{t:'tri',a:'A',b:'B',c:'C',ab:10,ac:12,ang:30,plane:'X'},{t:'perp',name:'D',a:'B',plane:'X',h:5},
   {t:'footL',name:'E',a:'B',b:'A',c:'C'},{t:'seg',a:'D',b:'E',st:'hi'},{t:'seg',a:'D',b:'A'},{t:'seg',a:'D',b:'C'},{t:'mA',a:'D',b:'E',c:'B'},{t:'mD',a:'B',b:'E'}]},
 {id:'proj',n:'إسقاط مثلث مائل',s:'مثلث في مستوٍ يميل 60° ومسقطه ومساحتاه',ops:[{t:'plane0',name:'X'},{t:'pt',name:'B',x:-5,y:0,z:2},{t:'pt',name:'C',x:5,y:0,z:2},{t:'planeAng',name:'Y',a:'B',b:'C',plane:'X',ang:60},
   {t:'mid',name:'E',a:'B',b:'C'},{t:'ptpl',name:'A',a:'E',plane:'Y',d:12,ang:90},{t:'poly',pts:['A','B','C']},{t:'proj',pts:['A','B','C'],plane:'X'},{t:'mAr',pts:['A','B','C']},{t:'mD',a:'A',b:'B'}]},
 {id:'dih',n:'زاوية زوجية',s:'مستويان بينهما زاوية تتحكم بقياسها',ops:[{t:'plane0',name:'X'},{t:'pt',name:'A',x:-4,y:0,z:0},{t:'pt',name:'B',x:4,y:0,z:0},{t:'seg',a:'A',b:'B'},{t:'planeAng',name:'Y',a:'A',b:'B',plane:'X',ang:60},{t:'mPP',plane:'X',plane2:'Y'}]},
 {id:'three',n:'الأعمدة الثلاثة',s:'عمود على مستوٍ ومستقيم فيه وعمود من الأثر',ops:[{t:'plane0',name:'X'},{t:'pt',name:'B',x:-1,y:0,z:-1.5},{t:'perp',name:'A',a:'B',plane:'X',h:4},{t:'pt',name:'C',x:-4,y:0,z:2.5},{t:'pt',name:'D',x:4,y:0,z:1.5},{t:'seg',a:'C',b:'D'},
   {t:'footL',name:'E',a:'B',b:'C',c:'D'},{t:'seg',a:'A',b:'E',st:'hi'},{t:'mA',a:'A',b:'E',c:'D'}]}];

/* التعرّف التلقائي: يقرأ الشكل ويضيف علامات القوائم، والزاوية العائدة لكل زوجية، وزوايا ميل المائلات،
   ويذكر المبرهنات المتحققة. يعيد عناصر عرض إضافية (بنقاط خفية) وملاحظات نصية، ولا يغيّر عمليات الإنشاء.
   الملاحظات تُذكر كلها؛ الحدود العددية تخص العلامات المرسومة فقط حتى لا يزدحم الشكل. */
export function recognize(r){const {P,els,PL}=r,X={P:{},pt:{},els:[],notes:[]},pls=Object.values(PL),names=Object.keys(P),segs=els.filter(e=>e.k==='seg'&&dist(P[e.a],P[e.b])>1e-6),on=(p,pl)=>Math.abs(dP(p,pl))<1e-5;
 if(!names.length&&pls.length<2)return X;let all=names.map(n=>P[n]);for(const pl of pls)if(pl.q)all=all.concat(pl.q);const cen=mul(all.reduce(add,[0,0,0]),1/all.length),sz=Math.max(2,2*Math.max(...all.map(p=>dist(p,cen))));
 let g=0;const ghost=p=>{const ex=names.find(k=>dist(P[k],p)<1e-6)||Object.keys(X.P).find(k=>dist(X.P[k],p)<1e-6);if(ex)return ex;const n='·'+(++g);X.P[n]=p;X.pt[n]={hide:1};return n},
  hasSeg=(a,b)=>segs.some(e=>(e.a===a&&e.b===b)||(e.a===b&&e.b===a))||X.els.some(e=>e.k==='seg'&&((e.a===a&&e.b===b)||(e.a===b&&e.b===a))),
  hasRa=(p,a)=>els.concat(X.els).some(e=>e.k==='ra'&&e.p===p&&(e.a===a||e.b===a)),G=n=>P[n]||X.P[n],N=n=>n.replace(/^·\d+$/,''),aux=(a,b,id)=>{if(a!==b&&dist(G(a),G(b))>1e-6&&!hasSeg(a,b))X.els.push({k:'seg',id,a,b,c:'aux'})},
  sid=(a,b)=>{const f=e=>e.k==='seg'&&((e.a===a&&e.b===b)||(e.a===b&&e.b===a)),e=segs.find(f)||X.els.find(f);return e?e.id:null},H=(...xs)=>[...new Set(xs.flat().filter(Boolean))];
 /* 1) قوائم بين قطع مرسومة تلتقي في نقطة */
 const inc={};for(const s of segs){(inc[s.a]=inc[s.a]||[]).push(s.b);(inc[s.b]=inc[s.b]||[]).push(s.a)}let nra=0;
 for(const p in inc){const L=inc[p];for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length&&nra<60;j++)if(Math.abs(dot(norm(sub(P[L[i]],P[p])),norm(sub(P[L[j]],P[p]))))<1e-6&&!els.some(e=>e.k==='ra'&&e.p===p&&((e.a===L[i]&&e.b===L[j])||(e.a===L[j]&&e.b===L[i])))){X.els.push({k:'ra',id:'R'+p+L[i]+L[j],p,a:L[i],b:L[j]});nra++}}
 /* 2) الزاوية العائدة لكل مستويين متقاطعين: ضلعاها عموديان على حرف التقاطع الحالي، وقياسها هو dihVal نفسه */
 const edges=[];for(let i=0;i<pls.length;i++)for(let j=i+1;j<pls.length;j++){const A=pls[i],B=pls[j],L=lineOf(A,B);if(!L)continue;const dn=L.dn,com=names.filter(k=>on(P[k],A)&&on(P[k],B));let M=L.M;
  if(com.length>=2){const ts=com.map(k=>dot(P[k],dn));M=mid(P[com[ts.indexOf(Math.min(...ts))]],P[com[ts.indexOf(Math.max(...ts))]])}else if(com.length===1)M=P[com[0]];
  const bA=bound(A,L),bB=bound(B,L),free=pl=>{let e=norm(cross(pl.n,dn));const cq=pl.q?mul(pl.q.reduce(add,[0,0,0]),.25):pl.o;if(dot(sub(cq,M),e)<-1e-3)e=mul(e,-1);return e};
  let e1=bA?A.half.side:free(A),e2=bB?B.half.side:free(B);const want=dihVal(A,B),at=()=>ang(add(M,e1),M,add(M,e2));
  if(Math.abs(at()-want)>1e-6){if(!bB)e2=mul(e2,-1);else if(!bA)e1=mul(e1,-1)}
  const a=at(),rr=sz*.17,m=ghost(M),p1=ghost(add(M,mul(e1,rr))),p2=ghost(add(M,mul(e2,rr)));edges.push({A,B,dn,M});
  aux(m,p1,'G'+A.name+B.name+1);aux(m,p2,'G'+A.name+B.name+2);X.els.push({k:'ang',id:'D'+A.name+B.name,p:m,a:p1,b:p2,lab:'#',c:'hi',r:rr*.6});
  const dh=H(A.name,B.name,'D'+A.name+B.name,sid(m,p1),sid(m,p2));X.notes.push(near(a,90,1e-4)?{k:'perp',s:`$(${A.name}) ⊥ (${B.name})$: قياس الزاوية الزوجية بينهما $90°$`,hi:dh}:{k:'dih',s:`الزاوية الزوجية بين $(${A.name})$ و $(${B.name})$: $${nf(a,2)}°$`,hi:dh})}
 /* 3) كل قطعة مع كل مستوٍ لا يحويها: عمودية عليه أو مائلة بزاوية ميل. القطع التي لها طرف في المستوي أولاً */
 const perps=[],cand=[];let ninc=0,nnote=0;for(const s of segs)for(const pl of pls){const fa=on(P[s.a],pl),fb=on(P[s.b],pl);if(fa&&fb)continue;cand.push({s,pl,fa,one:fa!==fb,c:Math.abs(dot(norm(sub(P[s.b],P[s.a])),pl.n))})}
 cand.sort((x,y)=>(y.one-x.one));
 for(const {s,pl,fa,one,c} of cand){
  if(one){const F=fa?s.a:s.b,T=fa?s.b:s.a;
   if(c>1-1e-9){perps.push({F,T,pl});if(!hasRa(F,T))X.els.push({k:'ra',id:'R'+F+T+pl.name,p:F,a:T,b:null,dir:pl.u});X.notes.push({k:'perp',s:`$${T+F} ⊥ (${pl.name})$`,hi:H(sid(T,F),pl.name,T,F)})}
   else if(c>1e-6){const fp=footP(P[T],pl.o,pl.n),th=angLP(sub(P[T],P[F]),pl.n);let hN='';
    if(ninc<6){ninc++;hN=ghost(fp);aux(T,hN,'I'+T+hN);aux(F,hN,'I'+F+hN);if(!hasRa(hN,T))X.els.push({k:'ra',id:'R'+hN+T+F,p:hN,a:T,b:F});
     if(!els.some(e=>e.k==='ang'&&e.p===F&&((e.a===T&&e.b===hN)||(e.a===hN&&e.b===T))))X.els.push({k:'ang',id:'I'+T+F+pl.name,p:F,a:T,b:hN,lab:'#',r:Math.min(sz*.13,dist(P[T],P[F])*.4)})}
    else hN=names.find(k=>dist(P[k],fp)<1e-6)||'';
    if(nnote++<14)X.notes.push({k:'inc',s:`ميل $${F+T}$ على $(${pl.name})$: $${nf(th,2)}°$`+(N(hN)?` ، ومسقطه $${F+hN}$`:''),hi:H(sid(F,T),pl.name,hN&&sid(F,hN),hN&&sid(T,hN),'I'+T+F+pl.name,F,T)})}}
  else if(s.c!=='aux'&&c>1e-6&&c<1-1e-9){ /* لا طرف لها في المستوي: مسقطها بين أثري طرفيها، والميل يُرسم عند الطرف الأقرب بموازٍ للمسقط */
   const da=Math.abs(dP(P[s.a],pl)),db=Math.abs(dP(P[s.b],pl)),F=da<=db?s.a:s.b,T=F===s.a?s.b:s.a,th=angLP(sub(P[T],P[F]),pl.n),fF=footP(P[F],pl.o,pl.n),fT=footP(P[T],pl.o,pl.n);
   if(ninc<2){ninc++;const hF=ghost(fF),hT=ghost(fT),K=ghost(add(P[F],sub(fT,fF))); /* تُرسم فقط في شكل غير مزدحم؛ الملاحظة تُذكر دائماً */aux(F,hF,'J'+F+hF);aux(T,hT,'J'+T+hT);aux(hF,hT,'J'+hF+hT+pl.name);aux(F,K,'J'+F+K+pl.name);
    if(!hasRa(hT,T))X.els.push({k:'ra',id:'R'+hT+T+hF,p:hT,a:T,b:hF});X.els.push({k:'ang',id:'J'+T+F+pl.name,p:F,a:T,b:K,lab:'#',r:Math.min(sz*.13,dist(P[T],P[F])*.4)})}
   if(nnote++<14)X.notes.push({k:'inc',s:`ميل $${F+T}$ على $(${pl.name})$: $${nf(th,2)}°$ ، بين القطعة ومسقطها`,hi:H(sid(F,T),pl.name,'J'+T+F+pl.name,F,T)})}}
 /* 4) مبرهنات متحققة في الشكل. لا تُعلن مبرهنة على قطعة طولها صفر أو أثر منطبق على الموقع */
 for(const q of perps){for(const sg of pls)if(sg!==q.pl&&on(P[q.F],sg)&&on(P[q.T],sg)){const tf=sid(q.T,q.F);X.notes.push({k:'thm',s:`مبرهنة (8): $(${sg.name})$ يحوي $${q.T+q.F}$ العمودي على $(${q.pl.name})$ ⇒ $(${sg.name}) ⊥ (${q.pl.name})$`,hi:H(sg.name,q.pl.name,tf),
    parts:[{s:`$${q.T+q.F} ⊥ (${q.pl.name})$`,hi:H(tf,q.pl.name)},{s:`$${q.T+q.F} ⊂ (${sg.name})$`,hi:H(tf,sg.name)},{s:`$(${sg.name}) ⊥ (${q.pl.name})$`,hi:H(sg.name,q.pl.name),c:1}]})}
  for(const s of segs){if(!on(P[s.a],q.pl)||!on(P[s.b],q.pl))continue;const ft=foot(P[q.F],P[s.a],P[s.b]);if(dist(ft,P[q.F])<1e-6)continue;
   /* تُعلن حين يكتمل رسمها: الأثر FE والمائل TE معاً، فلا تسبق النتيجةُ رسمَها في عرض الخطوات */
   const E=names.find(k=>dist(P[k],ft)<1e-6&&hasSeg(q.F,k)&&hasSeg(q.T,k));if(E){const tf=sid(q.T,q.F),fe=sid(q.F,E),te=sid(q.T,E),ab=sid(s.a,s.b);X.notes.push({k:'thm',s:`مبرهنة الأعمدة الثلاثة: $${q.T+q.F} ⊥ (${q.pl.name})$ و $${q.F+E} ⊥ ${s.a+s.b}$ ⇒ $${q.T+E} ⊥ ${s.a+s.b}$`,hi:H(tf,fe,te,ab,q.pl.name),
    parts:[{s:`$${q.T+q.F} ⊥ (${q.pl.name})$`,hi:H(tf,q.pl.name)},{s:`$${q.F+E} ⊥ ${s.a+s.b}$ ، و $${s.a+s.b} ⊂ (${q.pl.name})$`,hi:H(fe,ab,E)},{s:`$${q.T+E} ⊥ ${s.a+s.b}$`,hi:H(te,ab,E),c:1}]})}}}
 for(const ed of edges)for(const E of names){if(!on(P[E],ed.A)||!on(P[E],ed.B))continue;const arm=(pl,oth)=>(inc[E]||[]).find(x=>on(P[x],pl)&&!on(P[x],oth)&&Math.abs(dot(norm(sub(P[x],P[E])),ed.dn))<1e-6),a=arm(ed.A,ed.B),b=arm(ed.B,ed.A);
  if(a&&b)X.notes.push({k:'thm',s:`$∠${a+E+b}$ زاوية عائدة للزوجية بين $(${ed.A.name})$ و $(${ed.B.name})$ لأن ضلعيها عموديان على الحرف: $${nf(ang(P[a],P[E],P[b]),2)}°$`,hi:H(sid(E,a),sid(E,b),ed.A.name,ed.B.name,E),
   parts:[{s:`$${E+a} ⊂ (${ed.A.name})$ وعمودي على الحرف`,hi:H(sid(E,a),ed.A.name)},{s:`$${E+b} ⊂ (${ed.B.name})$ وعمودي على الحرف`,hi:H(sid(E,b),ed.B.name)},{s:`$∠${a+E+b}$ عائدة للزوجية`,hi:H(sid(E,a),sid(E,b),E),c:1}]})}
 /* 5) أنواع المثلثات: كل ثلاث نقاط موصولة مثنى مثنى (وجه مضلّع، أداة المثلث، أو وصل يدوي) */
 const adj={},lk=(a,b)=>adj[a]&&adj[a].has(b);for(const s of segs){(adj[s.a]=adj[s.a]||new Set()).add(s.b);(adj[s.b]=adj[s.b]||new Set()).add(s.a)}
 const tris=[],seen=new Set(),addT=t=>{const k=[...t].sort().join('|');if(seen.has(k)||polyArea(t.map(n=>P[n]))<1e-9)return;seen.add(k);tris.push(t)};
 for(const f of els)if(f.k==='face'&&f.pts.length===3&&f.pts.every(n=>P[n]))addT(f.pts);
 for(let i=0;i<names.length;i++)for(let j=i+1;j<names.length;j++){if(!lk(names[i],names[j]))continue;for(let k=j+1;k<names.length;k++)if(lk(names[i],names[k])&&lk(names[j],names[k]))addT([names[i],names[j],names[k]])}
 let nt=0;for(const [a,b,c] of tris){if(nt>=8)break;const T=[a,b,c],L=[dist(P[b],P[c]),dist(P[a],P[c]),dist(P[a],P[b])],rt=T.find((v,i)=>near(ang(P[T[(i+1)%3]],P[v],P[T[(i+2)%3]]),90,1e-4)),eq=near(L[0],L[1],1e-6)&&near(L[1],L[2],1e-6),iso=near(L[0],L[1],1e-6)||near(L[1],L[2],1e-6)||near(L[0],L[2],1e-6);
  if(eq||iso||rt){nt++;X.notes.push({k:'tri',s:`المثلث $${a+b+c}$ `+(eq?'متساوي الأضلاع':[iso?'متساوي الساقين':'',rt?'قائم الزاوية في $'+rt+'$':''].filter(Boolean).join(' و')),hi:H(sid(a,b),sid(b,c),sid(a,c),a,b,c)})}}
 return X}
