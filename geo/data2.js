/* تكملة المحتوى على ترتيب الكتاب: مثال 3، تمارين (6-1) و(6-2) و(6-3)، ومثال الإسقاط. */
import {D2R,add,sub,mul,dot,cross,len,norm,dist,mid,lerp,ang,angLP,angPP,normal,isPerp,isPar,near,nf,ex,eqx,exs,eqs,exp,eqd,trg} from './m.js';
import {ITEMS,SECS,REASON,QUIZ,COND,H} from './data.js';
const {qd,pl,sg,ra,an,fc,tk,pa,dm}=H,Y=[0,1,0],PI=Math.PI;

Object.assign(REASON,{int:'المستويان المتقاطعان يشتركان بمستقيم واحد',
 par3:'إذا وازى مستقيمان متقاطعان مستوياً فمستويهما يوازيه',
 cutpar:'إذا قطع مستوٍ مستويين متوازيين فمستقيما التقاطع متوازيان',
 corr:'الزاويتان المتناظرتان بين متوازيين وقاطع متساويتان',
 isoh:'العمود من رأس المثلث المتساوي الساقين على قاعدته ينصّفها',
 sas:'تطابق مثلثين بضلعين وزاوية محصورة',alg:'حل جبري',
 cen:'مركز المثلث المتساوي الأضلاع يقسم المتوسط بنسبة 2 : 1 من جهة الرأس',
 axis:'النقاط المتساوية البعد عن رؤوس مثلث تقع على العمود المقام على مستويه من مركز دائرته المحيطة'});
QUIZ.push('cutpar','isoh','int');Object.assign(COND,{cutpar:'مستويان متوازيان يقطعهما مستوٍ ثالث',isoh:'مثلث متساوي الساقين، وعمود نازل من رأسه على القاعدة',int:'مستويان مختلفان بينهما نقطة مشتركة'});
SECS.find(s=>s.id==='xp').t='تمارين (6-1)';SECS.find(s=>s.id==='pr').t='تمارين (6-2)';
SECS.push({id:'sx',t:'تمارين (6-3)',s:'مسائل المساحات والحجوم'});

const MORE=[
{id:'e3',sec:'ex',n:'مثال 3',t:'مستقيم تقاطع يعامد أحد مستويين متعامدين',
 say:'$(X)$ و $(Y)$ مستويان متعامدان، و $AB ⊂ (X)$. المستقيمان $BC$ و $BD$ عموديان على $AB$ ويقطعان $(Y)$ في $C$ و $D$. برهن أن $CD ⊥ (X)$.',
 given:['$(X) ⊥ (Y)$','$AB ⊂ (X)$','$BC ⊥ AB$ و $BD ⊥ AB$','$C , D ∈ (Y)$'],want:'$CD ⊥ (X)$',
 par:{a:{v:58,min:35,max:80,step:1,u:'°',lab:'ميل $AB$ في $(X)$'}},cam:[-38,20],
 fig(v){const t=v.a*D2R,u=[Math.cos(t),Math.sin(t),0],w=[-Math.sin(t),Math.cos(t),0],B=[-.6,2.3,0],A=add(B,mul(u,2.3)),l=B[1]/Math.cos(t),
   C=add(B,mul(add(mul(w,-1),[0,0,.95]),l)),D=add(B,mul(add(mul(w,-1),[0,0,-.8]),l)),L=[-4.6,0,0],R=[5.2,0,0],F=[C[0],0,0]; /* F أثر CD في (X)، على حرف التقاطع */
  return {P:{A,B,C,D,L,R,F},pt:{L:{hide:1},R:{hide:1},F:{hide:1}},
   els:[pl('Y',[.3,0,0],[4.9,0,0],[0,0,3.3],0),qd('X',[[-4.6,-.5,0],[5.2,-.5,0],[5.2,4.7,0],[-4.6,4.7,0]],1),sg('L','R',{c:'thin'}),sg('A','B',{w:1.3}),sg('B','C'),sg('B','D'),ra('B','A','C'),ra('B','A','D'),
    fc(['B','C','D'],2,{at:1}),sg('C','D',{at:3,c:'hi',w:1.3}),ra('F','C','R',{at:4}),ra('F','C',null,{at:4,dir:[0,1,0]})]}},
 steps:[{s:'$AB$ عمودي على المتقاطعين $BC$ و $BD$ ⇒ $AB ⊥ (BCD)$.',why:'perp2',hi:['AB','fBCD']},
  {s:'$AB ⊂ (X)$ و $AB ⊥ (BCD)$ ⇒ $(X) ⊥ (BCD)$.',why:'t8',hi:['X','fBCD']},
  {s:'$C$ و $D$ نقطتان مشتركتان بين $(BCD)$ و $(Y)$ ⇒ $CD$ مستقيم تقاطعهما.',why:'int',hi:['CD']},
  {s:'$(Y) ⊥ (X)$ و $(BCD) ⊥ (X)$، وهما متقاطعان في $CD$ ⇒ $CD ⊥ (X)$.',why:'c9',hi:['CD','X']}],
 meas:P=>[['الزاوية بين $CD$ و $(X)$',angLP(sub(P.D,P.C),[0,0,1]),'°',4],['الزاوية بين $(BCD)$ و $(X)$',angPP(normal(P.B,P.C,P.D),[0,0,1]),'°',2]],
 chk:P=>({'AB⊥BC':isPerp(P.A,P.B,P.B,P.C),'AB⊥BD':isPerp(P.A,P.B,P.B,P.D),'C∈Y':near(P.C[1],0),'D∈Y':near(P.D[1],0),'CD⊥X':near(angLP(sub(P.D,P.C),[0,0,1]),90,1e-4),'F∈CD∩X':near(P.F[2],0)&&near(P.F[1],0)&&near(dist(P.C,P.F)+dist(P.F,P.D),dist(P.C,P.D))})},

{id:'e6',sec:'ex',n:'مثال',t:'مسقط مثلث مائل ومساحة المسقط',
 say:v=>`مثلث $ABC$ فيه $AB = AC = 13$ cm و $BC = 10$ cm، والضلع $BC$ محتوى في $(X)$، وقياس الزاوية الزوجية بين مستوي المثلث و $(X)$ يساوي $${v.th}°$. جد مسقط المثلث على $(X)$ ومساحة المسقط.`,
 given:v=>['$AB = AC = 13$ cm','$BC = 10$ cm و $BC ⊂ (X)$',`قياس الزاوية الزوجية $(ABC)–BC–(X) = ${v.th}°$`],want:'مسقط $△ABC$ على $(X)$ ومساحته',
 par:{th:{v:60,min:15,max:85,step:1,u:'°',lab:'قياس الزاوية الزوجية'}},cam:[-34,20],
 fig(v){const t=v.th*D2R,B=[-5,0,0],C=[5,0,0],E=[0,0,0],A=[0,12*Math.sin(t),-12*Math.cos(t)],D=[0,0,-12*Math.cos(t)];
  return {P:{A,B,C,D,E},pt:{E:{at:1},D:{at:2}},
   els:[pl('X',[0,0,-4.5],[8,0,0],[0,0,8.5],0),fc(['A','B','C'],1),sg('B','C',{w:1.3}),sg('A','B'),sg('A','C'),tk('A','B',1),tk('A','C',1),
    sg('A','E',{at:1,c:'hi'}),ra('E','A','C',{at:1}),sg('A','D',{at:2,c:'aux'}),ra('D','A','E',{at:2}),sg('D','E',{at:3,c:'hi'}),ra('E','D','C',{at:3}),an('E','A','D','#',{at:3,c:'hi',r:2.4}),
    fc(['B','C','D'],2,{at:4}),sg('D','B',{at:4,c:'aux'}),sg('D','C',{at:4,c:'aux'})]}},
 steps:[{s:'$E$ منتصف $BC$. المثلث متساوي الساقين ⇒ $AE ⊥ BC$ و $AE = √(13² − 5²) = 12$ cm.',why:'iso',hi:['AE','BC']},
  {s:'نرسم $AD ⊥ (X)$ في $D$. مسقط $A$ هو $D$، و $B$ و $C$ في $(X)$ فمسقط كل منهما هو نفسه.',why:'prj',hi:['AD']},
  {s:(v)=>`$AD ⊥ (X)$ و $AE ⊥ BC$ ⇒ $DE ⊥ BC$، فتكون $∠AED$ عائدة للزاوية الزوجية وقياسها $${v.th}°$.`,why:'tp',hi:['DE','aAED']},
  {s:(v,P,h)=>`مسقط $△ABC$ هو $△DBC$. في $△ADE$ القائم في $D$: $DE = AE · cos ${v.th}° = 12 × ${trg('cos',v.th)} ${eqx(dist(P.D,P.E))}$ cm.`,why:'trig',hi:['fBCD','DE']},
  {s:(v,P,h)=>`مساحة المسقط $= ½ · BC · DE = ½ · 10 · ${exp(dist(P.D,P.E),2)} ${eqx(5*dist(P.D,P.E))}$ cm². وبالقانون: مساحة $△ABC$ تساوي $60$ cm²، فمساحة المسقط $= 60 · cos ${v.th}° = 60 × ${trg('cos',v.th)} ${eqx(60*Math.cos(v.th*D2R))}$ cm².`,why:'form',hi:['fBCD']}],
 meas:(P,v)=>[['$AE$',dist(P.A,P.E),'cm',1],['$DE$',dist(P.D,P.E),'cm',4],['مساحة $△ABC$',60,'cm²',5],['مساحة المسقط $△DBC$',5*dist(P.D,P.E),'cm²',5]],
 ans:{lab:'مساحة المسقط (cm²)',val:(P,v)=>5*dist(P.D,P.E),u:'cm²',tol:.05},
 chk:(P,v)=>({'AB=13':near(dist(P.A,P.B),13),'AE=12':near(dist(P.A,P.E),12),'DE⊥BC':isPerp(P.D,P.E,P.B,P.C),'∠AED':near(ang(P.A,P.E,P.D),v.th,1e-6),'area':near(5*dist(P.D,P.E),60*Math.cos(v.th*D2R))})},

{id:'x4',sec:'xp',n:'تمرين 4',t:'زاوية عائدة رأسها على قاعدة مثلث متساوي الساقين',
 say:'$A$ ، $B$ ، $C$ ، $D$ أربع نقاط ليست في مستوٍ واحد، و $E ∈ BC$ و $AB = AC$. إذا كانت $∠AED$ عائدة للزاوية الزوجية $A–BC–D$ فبرهن أن $CD = BD$.',
 given:['$AB = AC$','$E ∈ BC$','$∠AED$ عائدة للزاوية الزوجية $A–BC–D$'],want:'$CD = BD$',
 par:{ph:{v:62,min:25,max:150,step:1,u:'°',lab:'قياس الزاوية الزوجية $A–BC–D$'}},cam:[-52,22],
 fig(v){const p=v.ph*D2R,B=[-3,0,0],C=[3,0,0],E=[0,0,0],D=[0,0,-4.2],A=[0,4*Math.sin(p),-4*Math.cos(p)];
  return {P:{A,B,C,D,E},els:[fc(['B','C','D'],0),fc(['A','B','C'],1),sg('B','C',{w:1.3}),sg('A','B'),sg('A','C'),sg('D','B'),sg('D','C'),tk('A','B',1),tk('A','C',1),
    sg('A','E',{c:'hi'}),sg('D','E',{c:'hi'}),an('E','A','D','#',{r:1.1}),ra('E','A','C',{at:1}),ra('E','D','B',{at:1}),tk('B','E',2,{at:2}),tk('E','C',2,{at:2}),tk('D','B',3,{at:3}),tk('D','C',3,{at:3})]}},
 steps:[{s:'$∠AED$ عائدة للزاوية الزوجية التي حرفها $BC$ ⇒ $AE ⊥ BC$ و $DE ⊥ BC$.',why:'def',hi:['AE','DE','BC']},
  {s:'$AB = AC$ و $AE ⊥ BC$ ⇒ $E$ منتصف $BC$، أي $BE = EC$.',why:'isoh',hi:['tBE','tEC']},
  {s:'في المثلثين $DEB$ و $DEC$: $BE = EC$ و $DE$ مشترك و $m∠DEB = m∠DEC = 90°$ ⇒ المثلثان متطابقان ⇒ $BD = CD$.',why:'sas',hi:['DB','DC']}],
 meas:P=>[['$BD$',dist(P.B,P.D),'',3],['$CD$',dist(P.C,P.D),'',3],['$BE$',dist(P.B,P.E),'',2],['$EC$',dist(P.E,P.C),'',2]],
 chk:P=>({'AB=AC':near(dist(P.A,P.B),dist(P.A,P.C)),'AE⊥BC':isPerp(P.A,P.E,P.B,P.C),'DE⊥BC':isPerp(P.D,P.E,P.B,P.C),'BD=CD':near(dist(P.D,P.B),dist(P.D,P.C))})},

{id:'x5n',sec:'xp',n:'تمرين 5',t:'عمودان على مستويين متقاطعين يوازيان مستوياً ثالثاً',
 say:'$AB$ و $AC$ مستقيمان متقاطعان، كل منهما يوازي المستوي $(Z)$. و $AB ⊥ (X)$ و $AC ⊥ (Y)$، و $(X) ∩ (Y) = EF$. برهن أن $EF ⊥ (Z)$.',
 given:['$AB ∥ (Z)$ و $AC ∥ (Z)$','$AB ⊥ (X)$ و $AC ⊥ (Y)$','$(X) ∩ (Y) = EF$'],want:'$EF ⊥ (Z)$',
 par:{ph:{v:76,min:40,max:120,step:1,u:'°',lab:'$m∠BAC$'}},cam:[-24,24],
 fig(v){const f=v.ph*D2R/2,c=Math.cos(f),s=Math.sin(f),t=Math.tan(f),h=2.5,r=2.1,A=[-1.6,h,0],u1=[c,0,s],u2=[c,0,-s],t1=[-s,0,c],t2=[s,0,c],
   B=add(A,mul(u1,r)),C=add(A,mul(u2,r)),q=add(A,[r/c,0,0]),E=[q[0],4.3,0],F=[q[0],0,0],G=[q[0],h,0],k=r*t+.8,
   wall=(o,tt,lo,hi)=>[add(add(o,mul(tt,lo)),[0,-h-.35,0]),add(add(o,mul(tt,hi)),[0,-h-.35,0]),add(add(o,mul(tt,hi)),[0,4.5-h,0]),add(add(o,mul(tt,lo)),[0,4.5-h,0])];
  return {P:{A,B,C,E,F,G},pt:{G:{hide:1}},
   els:[pl('Z',[.2,0,0],[4.6,0,0],[0,0,3.6],0),qd('X',wall(B,t1,-k,1.5),1),qd('Y',wall(C,t2,-1.5,k),2),sg('A','B',{w:1.2}),sg('A','C',{w:1.2}),sg('E','F',{w:1.4}),
    ra('B','A','G'),ra('C','A','G'),qd('W',[add(A,[-1,0,-2.6]),add(A,[r/c+1.1,0,-2.6]),add(A,[r/c+1.1,0,2.6]),add(A,[-1,0,2.6])],3,{at:1,lab:'(ABC)'}),ra('F','E',null,{at:4,dir:[1,0,0]})]}},
 steps:[{s:'$AB$ و $AC$ متقاطعان فيعيّنان المستوي $(ABC)$. وكل منهما يوازي $(Z)$ ⇒ $(ABC) ∥ (Z)$.',why:'par3',hi:['W','Z']},
  {s:'$AB ⊥ (X)$ و $AB ⊂ (ABC)$ ⇒ $(ABC) ⊥ (X)$. وبالمثل $AC ⊥ (Y)$ ⇒ $(ABC) ⊥ (Y)$.',why:'t8',hi:['W','X','Y']},
  {s:'$(X)$ و $(Y)$ متقاطعان في $EF$ وكل منهما عمودي على $(ABC)$ ⇒ $EF ⊥ (ABC)$.',why:'c9',hi:['EF','W']},
  {s:'$EF ⊥ (ABC)$ و $(ABC) ∥ (Z)$ ⇒ $EF ⊥ (Z)$.',why:'par2',hi:['EF','Z']}],
 meas:P=>[['الزاوية بين $EF$ و $(Z)$',angLP(sub(P.E,P.F),Y),'°',4]],
 chk:(P,v)=>({'AB∥Z':near(P.A[1],P.B[1]),'AC∥Z':near(P.A[1],P.C[1]),'EF⊥Z':near(angLP(sub(P.E,P.F),Y),90,1e-4),'G∈X':near(dot(sub(P.G,P.B),sub(P.B,P.A)),0,1e-6),'G∈Y':near(dot(sub(P.G,P.C),sub(P.C,P.A)),0,1e-6),'∠BAC':near(ang(P.B,P.A,P.C),v.ph,1e-6)})},

{id:'p2n',sec:'pr',n:'تمرين 2',t:'قاطع مستويين متوازيين يميل عليهما بالزاوية نفسها',
 say:'برهن أنه إذا قطع مستقيمٌ مستويين متوازيين فإن ميله على أحدهما يساوي ميله على الآخر. (إذا كان عمودياً على أحدهما فهو عمودي على الآخر والميلان $90°$. البرهان هنا للقاطع المائل.)',
 given:['$(X) ∥ (Y)$','$AB$ يقطع $(X)$ في $B$ و $(Y)$ في $C$','$AB$ غير عمودي على $(X)$'],want:'ميل $AB$ على $(X)$ = ميله على $(Y)$',
 par:{th:{v:48,min:25,max:75,step:1,u:'°',lab:'ميل المستقيم'},g:{v:2,min:1,max:2.8,step:.1,lab:'البعد بين المستويين'}},cam:[-26,16],
 fig(v){const t=v.th*D2R,hd=norm([1,0,-.2]),B=[-3,0,.5],d=add(mul(hd,Math.cos(t)),mul(Y,Math.sin(t))),A=add(B,mul(d,4.6/Math.sin(t))),C=add(B,mul(d,v.g/Math.sin(t))),D=[A[0],0,A[2]],E=[A[0],v.g,A[2]],cx=(B[0]+D[0])/2;
  return {P:{A,B,C,D,E},pt:{D:{at:1},E:{at:1}},
   els:[pl('X',[cx,0,0],[len(sub(D,B))/2+1.4,0,0],[0,0,2.6],0),pl('Y',[cx,v.g,0],[len(sub(D,B))/2+1.4,0,0],[0,0,2.6],1),sg('A','B',{w:1.3}),
    sg('A','D',{at:1,c:'aux'}),ra('D','A','B',{at:1}),ra('E','A','C',{at:1}),sg('B','D',{at:2,c:'hi'}),sg('C','E',{at:2,c:'hi'}),pa('B','D',1,{at:3}),pa('C','E',1,{at:3}),
    an('B','A','D','#',{at:4,r:1}),an('C','A','E','#',{at:4,r:1})]}},
 steps:[{s:'نرسم $AD ⊥ (X)$ في $D$. ولأن $(X) ∥ (Y)$ فإن $AD ⊥ (Y)$ أيضاً، ويقطعه في $E$.',why:'par2',hi:['AD']},
  {s:'$BD$ مسقط $AB$ على $(X)$ و $CE$ مسقطه على $(Y)$، فزاويتا الميل هما $∠ABD$ و $∠ACE$.',why:'prj',hi:['BD','CE']},
  {s:'المستوي $(ABD)$ يقطع المتوازيين $(X)$ و $(Y)$ في $BD$ و $CE$ ⇒ $BD ∥ CE$.',why:'cutpar',hi:['BD','CE']},
  {s:'$BD ∥ CE$ والقاطع $AB$ ⇒ $m∠ABD = m∠ACE$.',why:'corr',hi:['aABD','aACE']}],
 meas:P=>[['ميل $AB$ على $(X)$',ang(P.A,P.B,P.D),'°',4],['ميل $AB$ على $(Y)$',ang(P.A,P.C,P.E),'°',4]],
 chk:(P,v)=>({'C∈Y':near(P.C[1],v.g),'BD∥CE':isPar(P.B,P.D,P.C,P.E),'equal':near(ang(P.A,P.B,P.D),ang(P.A,P.C,P.E),1e-6),'θ':near(ang(P.A,P.B,P.D),v.th,1e-6)})},

{id:'q1',sec:'sx',n:'تمرين 1',t:'أبعاد متوازي مستطيلات من مساحاته',
 say:'متوازي مستطيلات مساحته الكلية $724$ cm² ومساحة قاعدته $132$ cm² ومساحة أحد أوجهه الجانبية $110$ cm². جد أبعاده وحجمه.',
 given:['المساحة الكلية $= 724$ cm²','مساحة القاعدة $= 132$ cm²','مساحة وجه جانبي $= 110$ cm²'],want:'الأبعاد والحجم',cam:[-34,20],
 fig(){const l=12,w=11,h=10,A=[-l/2,0,w/2],B=[l/2,0,w/2],C=[l/2,0,-w/2],D=[-l/2,0,-w/2],E=[-l/2,h,w/2],F=[l/2,h,w/2],G=[l/2,h,-w/2],K=[-l/2,h,-w/2];
  return {P:{A,B,C,D,E,F,G,K},els:[fc(['A','B','C','D'],0),fc(['B','C','G','F'],1,{at:1}),fc(['A','B','F','E'],2,{at:2}),
    ...[['A','B'],['B','C'],['C','D'],['D','A'],['E','F'],['F','G'],['G','K'],['K','E'],['A','E'],['B','F'],['C','G'],['D','K']].map(([x,y])=>sg(x,y)),
    dm('A','B','x',{at:1,to:2,id:'dx'}),dm('B','C','y',{at:1,to:3,id:'dy'}),dm('B','F','z',{at:1,to:3,id:'dz'}),dm('A','B','x = 12',{at:3,id:'dx2'}),dm('B','C','y = 11',{at:4,id:'dy2'}),dm('B','F','z = 10',{at:4,id:'dz2'})]}},
 steps:[{s:'نفرض الأبعاد $x$ ، $y$ ، $z$. مساحة القاعدة $xy = 132$، ومساحة وجه جانبي $yz = 110$.',why:'giv',hi:['fABCD','fBCGF']},
  {s:'المساحة الكلية $2(xy + yz + xz) = 724$ ⇒ $xy + yz + xz = 362$ ⇒ $xz = 362 − 132 − 110 = 120$.',why:'form',hi:['fABFE']},
  {s:'$(xy)(xz) / (yz) = x² = 132 · 120 / 110 = 144$ ⇒ $x = 12$ cm.',why:'alg',hi:['dx2']},
  {s:'$y = 132 / 12 = 11$ cm و $z = 120 / 12 = 10$ cm.',why:'alg',hi:['dy2','dz2']},
  {s:'الحجم $= xyz = 12 · 11 · 10 = 1320$ cm³.',why:'form'}],
 meas:P=>[['$x$',dist(P.A,P.B),'cm',3],['$y$',dist(P.B,P.C),'cm',4],['$z$',dist(P.B,P.F),'cm',4],['الحجم',1320,'cm³',5]],
 ans:{parts:[{lab:'البعد الأكبر للقاعدة',val:()=>12,u:'cm',tol:.05},{lab:'البعد الأصغر للقاعدة',val:()=>11,u:'cm',tol:.05},{lab:'الارتفاع',val:()=>10,u:'cm',tol:.05},{lab:'الحجم',val:()=>1320,u:'cm³',tol:.5}]},
 chk:P=>{const x=dist(P.A,P.B),y=dist(P.B,P.C),z=dist(P.B,P.F);return {'total':near(2*(x*y+y*z+x*z),724),'base':near(x*y,132),'side':near(y*z,110),'V':near(x*y*z,1320)}}},

{id:'q2',sec:'sx',n:'تمرين 2',t:'أسطوانة من مساحتها الجانبية وحجمها',
 say:'أسطوانة دائرية قائمة مساحتها الجانبية $400π$ cm² وحجمها $2000π$ cm³. جد نصف قطر قاعدتها وارتفاعها.',
 given:['المساحة الجانبية $= 400π$ cm²','الحجم $= 2000π$ cm³'],want:'$r$ و $h$',cam:[-30,16],
 fig(){const r=10,h=20,O=[0,0,0],T=[0,h,0],M=[r,0,0],N=[r,h,0];
  return {P:{O,T,M,N},els:[{k:'cyl',id:'cy',a:O,b:T,r,c:0},sg('O','T',{c:'aux'}),sg('O','M',{c:'hi'}),sg('M','N',{c:'thin'}),dm('O','M','r',{id:'dr',to:2}),dm('M','N','h',{id:'dh',to:3}),dm('O','M','r = 10',{at:3,id:'dr2'}),dm('M','N','h = 20',{at:4,id:'dh2'})]}},
 steps:[{s:'المساحة الجانبية $2πrh = 400π$ ⇒ $rh = 200$.',why:'form',hi:['dh','dr']},
  {s:'الحجم $πr²h = 2000π$ ⇒ $r²h = 2000$.',why:'form'},
  {s:'بالقسمة: $r²h / rh = r = 2000 / 200 = 10$ cm.',why:'alg',hi:['dr2','OM']},
  {s:'$h = 200 / r = 20$ cm.',why:'alg',hi:['dh2','MN']}],
 meas:()=>[['$r$',10,'cm',3],['$h$',20,'cm',4]],ans:{parts:[{lab:'نصف القطر $r$',val:()=>10,u:'cm',tol:.05},{lab:'الارتفاع $h$',val:()=>20,u:'cm',tol:.05}]},
 chk:P=>{const r=dist(P.O,P.M),h=dist(P.O,P.T);return {'lateral':near(2*r*h,400),'V':near(r*r*h,2000)}}},

{id:'q3',sec:'sx',n:'تمرين 3',t:'حجم ذي الوجوه الأربعة المنتظم',
 say:'برهن أن حجم ذي الوجوه الأربعة المنتظم الذي طول حرفه $l$ يساوي $√2 · l³ / 12$ وحدة مكعبة.',
 given:['هرم ثلاثي كل أحرفه متساوية وطول الحرف $l$'],want:'الحجم $= √2 · l³ / 12$',
 par:{l:{v:6,min:3,max:9,step:.5,u:'cm',lab:'طول الحرف $l$'}},cam:[-24,18],
 fig(v){const l=v.l,R=l/Math.sqrt(3),B=[-l/2,0,R/2],C=[l/2,0,R/2],D=[0,0,-R],F=[0,0,0],A=[0,l*Math.sqrt(2/3),0],M=mid(B,C);
  return {P:{A,B,C,D,F,M},pt:{F:{at:1},M:{at:2}},els:[fc(['B','C','D'],0),...[['B','C'],['C','D'],['D','B'],['A','B'],['A','C'],['A','D']].map(([x,y])=>sg(x,y)),dm('B','C','l = '+l),
    sg('A','F',{at:1,c:'hi'}),ra('F','A','D',{at:1}),sg('D','M',{at:2,c:'aux'}),ra('M','D','C',{at:2}),sg('F','B',{at:2,c:'aux'})]}},
 steps:[{s:'نرسم الارتفاع $AF ⊥ (BCD)$. الأحرف $AB = AC = AD$ ⇒ $FB = FC = FD$، فتكون $F$ مركز المثلث المتساوي الأضلاع $BCD$.',why:'pyth',hi:['AF']},
  {s:(v,P,h)=>`المتوسط $DM = (√3 / 2) l$ و $DF = ⅔ DM = l / √3 ${eqx(dist(P.D,P.F))}$ cm.`,why:'cen',hi:['DM']},
  {s:(v,P,h)=>`في $△AFD$ القائم في $F$: $AF = √(l² − l²/3) = l √(2/3) ${eqx(dist(P.A,P.F))}$ cm.`,why:'pyth',hi:['AF','AD']},
  {s:(v,P,h)=>`مساحة القاعدة $= (√3 / 4) l² ${eqx(Math.sqrt(3)/4*v.l*v.l)}$ cm².`,why:'form',hi:['fBCD']},
  {s:(v,P,h)=>`الحجم $= ⅓ · (√3 / 4) l² · l √(2/3) = √2 · l³ / 12 ${eqx(Math.SQRT2*v.l**3/12)}$ cm³.`,why:'form'}],
 meas:(P,v)=>[['الارتفاع $AF$',dist(P.A,P.F),'cm',3],['مساحة القاعدة',Math.sqrt(3)/4*v.l*v.l,'cm²',4],['الحجم',Math.SQRT2*v.l**3/12,'cm³',5]],
 chk:(P,v)=>({'edges':['B','C','D'].every(k=>near(dist(P.A,P[k]),v.l,1e-6))&&near(dist(P.B,P.C),v.l)&&near(dist(P.C,P.D),v.l,1e-6)&&near(dist(P.D,P.B),v.l,1e-6),'AF⊥base':near(P.A[0],0)&&near(P.A[2],0),'V':near(dist(P.A,P.F)*Math.sqrt(3)/4*v.l*v.l/3,Math.SQRT2*v.l**3/12,1e-6)})},

{id:'q4',sec:'sx',n:'تمرين 4',t:'مخروط قُطع بمستوٍ يمر برأسه',
 say:'مخروط دائري قائم ارتفاعه $15$ cm، قُطع بمستوٍ يمر برأسه ويقطع قاعدته بوتر يبعد $8$ cm عن مركزها، ومساحة المقطع $102$ cm². جد حجمه ومساحته الجانبية والكلية.',
 given:['الارتفاع $VO = 15$ cm','بعد الوتر عن المركز $OM = 8$ cm','مساحة المقطع $△VAB = 102$ cm²'],want:'الحجم والمساحة الجانبية والكلية',cam:[-36,18],
 fig(){const O=[0,0,0],V=[0,15,0],M=[0,0,8],A=[-6,0,8],B=[6,0,8];
  return {P:{O,V,M,A,B},pt:{M:{at:1}},els:[{k:'cone',id:'co',a:O,b:V,r:10,c:0},sg('V','O',{c:'aux'}),fc(['V','A','B'],1),sg('A','B',{w:1.2}),sg('V','A'),sg('V','B'),
    sg('O','M',{at:1,c:'hi'}),ra('M','O','B',{at:1}),sg('V','M',{at:1,c:'hi'}),ra('O','V','M',{at:1}),ra('M','V','B',{at:2}),sg('O','B',{at:4,c:'hi'})]}},
 steps:[{s:'$M$ منتصف الوتر $AB$ ⇒ $OM ⊥ AB$ و $OM = 8$ cm. في $△VOM$ القائم في $O$: $VM = √(15² + 8²) = 17$ cm.',why:'pyth',hi:['VM','OM']},
  {s:'$VO$ عمودي على القاعدة و $OM ⊥ AB$ ⇒ $VM ⊥ AB$، فيكون $VM$ ارتفاع المقطع $△VAB$.',why:'tp',hi:['VM','AB']},
  {s:'مساحة المقطع $½ · AB · 17 = 102$ ⇒ $AB = 12$ cm ⇒ $MB = 6$ cm.',why:'alg',hi:['AB']},
  {s:'في $△OMB$ القائم في $M$: $r = OB = √(8² + 6²) = 10$ cm. والمولّد $L = √(15² + 10²) = 5√13 ≈ 18.03$ cm.',why:'pyth',hi:['OB','VB']},
  {s:'الحجم $= ⅓ π r² h = ⅓ π · 100 · 15 = 500π$ cm³. المساحة الجانبية $= π r L = 50√13 π$ cm². المساحة الكلية $= π r L + π r² = 50√13 π + 100π = 50π(√13 + 2)$ cm².',why:'form'}],
 meas:P=>[['$VM$',dist(P.V,P.M),'cm',1],['$AB$',dist(P.A,P.B),'cm',3],['$r$',dist(P.O,P.B),'cm',4],['المولّد $L$',dist(P.V,P.B),'cm',4],['الحجم',500*Math.PI,'cm³',5]],
 ans:{parts:[{lab:'الحجم',val:()=>500*Math.PI,u:'cm³',tol:.6,show:'500π'},{lab:'المساحة الجانبية',val:()=>50*Math.sqrt(13)*Math.PI,u:'cm²',tol:.6,show:'50√13 π'},{lab:'المساحة الكلية',val:()=>50*Math.PI*(Math.sqrt(13)+2),u:'cm²',tol:.6,show:'50π(√13 + 2)'}]},
 chk:P=>({'area':near(.5*dist(P.A,P.B)*dist(P.V,P.M),102),'r':near(dist(P.O,P.B),10)&&near(dist(P.O,P.A),10),'VM⊥AB':isPerp(P.V,P.M,P.A,P.B),'L':near(dist(P.V,P.B),5*Math.sqrt(13))})},

{id:'q5',sec:'sx',n:'تمرين 5',t:'كرة تمر برؤوس ذي الوجوه الأربعة المنتظم',
 say:'$A–BCD$ ذو وجوه أربعة منتظم ارتفاعه $AF$، رُسمت كرة مركزها $E$ تمر برؤوسه الأربعة. برهن أن نصف قطرها $AE = ¾ AF$.',
 given:['ذو وجوه أربعة منتظم $A–BCD$','$AF ⊥ (BCD)$','$EA = EB = EC = ED$'],want:'$AE = ¾ AF$',
 par:{l:{v:6,min:4,max:8,step:.5,u:'cm',lab:'طول الحرف $l$'}},cam:[-24,14],
 fig(v){const l=v.l,R=l/Math.sqrt(3),h=l*Math.sqrt(2/3),B=[-l/2,0,R/2],C=[l/2,0,R/2],D=[0,0,-R],F=[0,0,0],A=[0,h,0],E=[0,h/4,0];
  return {P:{A,B,C,D,E,F},pt:{E:{at:1}},els:[fc(['B','C','D'],0),...[['B','C'],['C','D'],['D','B'],['A','B'],['A','C'],['A','D']].map(([x,y])=>sg(x,y)),sg('A','F',{c:'aux'}),ra('F','A','D'),sg('F','D',{c:'aux'}),
    {k:'sph',id:'sp',o:E,r:.75*h,c:1,at:1},sg('E','D',{at:1,c:'hi'}),sg('E','A',{at:1,c:'hi'}),tk('E','A',1,{at:1}),tk('E','D',1,{at:1})]}},
 steps:[{s:'مركز الكرة $E$ يبعد عن $B$ ، $C$ ، $D$ بالمقدار نفسه فهو على العمود $AF$ المار بمركز القاعدة. ليكن $AF = h$ و $EA = ED = R$.',why:'axis',hi:['EA','ED']},
  {s:'من التمرين 3: $FD = l / √3$ و $h = l √(2/3)$ ⇒ $FD² = l² / 3 = h² / 2$.',why:'pyth',hi:['FD','AF']},
  {s:'في $△EFD$ القائم في $F$: $R² = (h − R)² + h² / 2$ ⇒ $0 = h² − 2hR + h² / 2$ ⇒ $2hR = (3/2) h²$.',why:'pyth',hi:['ED','FD']},
  {s:(v,P,h)=>`$R = ¾ h$، أي $AE = ¾ AF$. هنا $AF ${eqx(dist(P.A,P.F))}$ و $AE ${eqx(dist(P.A,P.E))}$ cm.`,why:'alg',hi:['EA']}],
 meas:P=>[['$AF$',dist(P.A,P.F),'cm',2],['$AE$',dist(P.A,P.E),'cm',4],['$ED$',dist(P.E,P.D),'cm',4],['$AE / AF$',dist(P.A,P.E)/dist(P.A,P.F),'',4]],
 chk:P=>({'EA=EB=EC=ED':['B','C','D'].every(k=>near(dist(P.E,P[k]),dist(P.E,P.A),1e-6)),'3/4':near(dist(P.A,P.E)/dist(P.A,P.F),.75,1e-6)})},

{id:'s1c',sec:'sol',n:'مجسّم',t:'المكعب وأقطاره',
 say:v=>`المكعب متوازي مستطيلات أبعاده الثلاثة متساوية. طول حرفه $a = ${nf(v.a)}$ cm.`,want:'قطر الوجه وقطر المكعب والمساحة الكلية والحجم',
 par:{a:{v:6,min:3,max:9,step:.5,u:'cm',lab:'طول الحرف $a$'}},cam:[-32,20],
 fig(v){const k=v.a/2,a=v.a,A=[-k,0,k],B=[k,0,k],C=[k,0,-k],D=[-k,0,-k],E=[-k,a,k],F=[k,a,k],G=[k,a,-k],K=[-k,a,-k];
  return {P:{A,B,C,D,E,F,G,K},els:[fc(['A','B','C','D'],0),...[['A','B'],['B','C'],['C','D'],['D','A'],['E','F'],['F','G'],['G','K'],['K','E'],['A','E'],['B','F'],['C','G'],['D','K']].map(([x,y])=>sg(x,y)),dm('A','B','a = '+a),
    sg('A','C',{at:1,c:'aux'}),ra('B','A','C',{at:1}),sg('A','G',{at:2,c:'hi'}),ra('C','A','G',{at:2}),an('A','C','G','#',{at:3,r:1.5})]}},
 steps:[{s:(v,P,h)=>`قطر الوجه: في $△ABC$ القائم في $B$: $AC = a√2 ${eqx(dist(P.A,P.C))}$ cm.`,why:'pyth',hi:['AC']},
  {s:(v,P,h)=>`$CG ⊥ (ABCD)$ ⇒ $△ACG$ قائم في $C$: قطر المكعب $AG = √(2a² + a²) = a√3 ${eqx(dist(P.A,P.G))}$ cm.`,why:'pyth',hi:['AG','CG']},
  {s:(v,P,h)=>`$AC$ مسقط القطر $AG$ على القاعدة، فزاوية ميله $∠GAC$ فيها $tan ∠GAC = a / a√2 = 1/√2$ ⇒ $∠GAC ≈ 35.26°$ ولا تتغير بتغيّر $a$.`,why:'prj',hi:['aCAG']},
  {s:(v,P,h)=>`المساحة الجانبية $= 4a² = ${h.n(4*v.a*v.a)}$ cm²، والكلية $= 6a² = ${h.n(6*v.a*v.a)}$ cm²، والحجم $= a³ = ${h.n(v.a**3,3)}$ cm³.`,why:'form'}],
 meas:(P,v)=>[['قطر الوجه $AC$',dist(P.A,P.C),'cm',1],['قطر المكعب $AG$',dist(P.A,P.G),'cm',2],['ميل القطر على القاعدة',ang(P.G,P.A,P.C),'°',3],['المساحة الكلية',6*v.a*v.a,'cm²',4],['الحجم',v.a**3,'cm³',4]],
 chk:(P,v)=>({'AG':near(dist(P.A,P.G),v.a*Math.sqrt(3),1e-6),'CG⊥AC':isPerp(P.C,P.G,P.A,P.C)})}
];

/* تعديلات على بنود سابقة لتطابق ترقيم الكتاب */
const by=id=>ITEMS.find(x=>x.id===id),set=(id,o)=>Object.assign(by(id),o);
set('e3',{id:'tq',sec:'thm',n:'مبرهنة الإسقاط'});
set('e4',{n:'مثال'});set('e5',{n:'مثال'});
set('x5',{n:'تمرين 6'});set('x6',{n:'تمرين إضافي'});set('x7',{n:'تمرين إضافي'});
set('p2',{n:'تمرين 3'});set('p3',{n:'تمرين 4'});set('p5',{n:'تمرين 6'});set('p6',{n:'تمرين إضافي'});set('pl',{n:'قانون'});
set('e4',{ans:{parts:[by('e4').ans,{lab:'قياس زاوية الميل $θ$',val:(P,v)=>Math.asin((v.q-v.p)/v.L)/D2R,u:'°',tol:.6}]}});
set('s6',{say:v=>`سطح الكرة مجموعة نقاط الفضاء التي تبعد عن المركز $O$ بُعداً ثابتاً هو نصف القطر $r = ${nf(v.r)}$ cm. المساحة تُنسب إلى السطح والحجم إلى الجسم المصمت.`,want:'المساحة السطحية والحجم'});
/* مراجع الكتاب المدرسي: أرقام الصفحات من الحقيبة التعليمية للفصل (جامعة ديالى) وتحتاج مطابقة مع الطبعة التي بيد المدرّس */
for(const [id,pg] of Object.entries({t7:239,c7:240,t8:241,c8:241,t9:242,e1:243,e2:244}))by(id).ref='الكتاب ص '+pg;
for(const [ids,r] of [[['x1','x2','x3','x5'],'تمارين (6-1) ص 246'],[['p1','p2','p3','p5'],'تمارين (6-2) ص 252']])for(const id of ids)by(id).ref=r;
set('e4',{ref:'مثال إضافي من المختبر'});set('e5',{ref:'مثال إضافي من المختبر'});for(const id of ['x6','x7','p6'])by(id).ref='تمرين إضافي من المختبر';
const p3=by('p3');
MORE.push({...p3,par:{b:{...p3.par.b,min:3.2},c:{...p3.par.c,max:3},h:p3.par.h},id:'p4',n:'تمرين 5',t:'المائلان من نقطة: صاحب الميل الأصغر هو الأطول',
 say:'رُسم من نقطة $A$ لا تنتمي إلى $(X)$ مائلان $AB$ و $AC$ عليه. برهن أنه إذا كان $m∠ABD < m∠ACD$ فإن $AB > AC$، حيث $D$ أثر العمود من $A$.',
 given:['$AD ⊥ (X)$','$m∠ABD < m∠ACD$'],want:'$AB > AC$',
 steps:[{s:'$AD ⊥ (X)$ ⇒ المثلثان $ADB$ و $ADC$ قائمان في $D$، و $∠ABD$ و $∠ACD$ زاويتا الميل.',why:'prj',hi:['DB','DC']},
  {s:'$sin(∠ABD) = AD / AB$ و $sin(∠ACD) = AD / AC$.',why:'trig',hi:['aABD','aACD']},
  {s:(v,P,h)=>`الزاويتان حادّتان، والأصغر جيبها أصغر: $AD / AB < AD / AC$ ⇒ $AB > AC$. هنا الميلان $${h.n(ang(P.A,P.B,P.D),1)}°$ و $${h.n(ang(P.A,P.C,P.D),1)}°$ والطولان $${h.n(dist(P.A,P.B))}$ و $${h.n(dist(P.A,P.C))}$.`,why:'trig',hi:['AB','AC']}]});

for(const it of MORE){if(it.sec==='sx')it.ref='تمارين (6-3) ص 258';if(['x4','x5n'].includes(it.id))it.ref='تمارين (6-1) ص 246';if(['p2n','p4'].includes(it.id))it.ref='تمارين (6-2) ص 252';if(it.id==='e3')it.ref='الكتاب ص 245'}
const ORDER=['d1','d2','d3','r1','r2','t7','c7','t8','c8','t9','pl','tq','e1','e2','e3','e6','e4','e5','x1','x2','x3','x4','x5n','x5','x6','x7','p1','p2n','p2','p3','p4','p5','p6','s1','s1c','s2','s3','s4','s5','s6','q1','q2','q3','q4','q5'];
export function defaults(it){const v={};for(const k in it.par||{})v[k]=it.par[k].v;return v}
const map=new Map();for(const it of ITEMS)map.set(it.id,it);for(const it of MORE)map.set(it.id,it);
/* المجسّمات: خانات «احسب بنفسك» من القياسات نفسها، والأعداد تُكتب باليد خارج مدى المنزلق أيضاً (مسائل الملازم فيها 12 و15 و20) */
for(const it of map.values())if(it.sec==='sol'){const n=it.meas(it.fig(defaults(it)).P,defaults(it)).filter(r=>/^cm/.test(r[2]));it.ans={parts:n.map(r=>({lab:r[0],u:r[2],tol:a=>Math.max(.06,a*.004),val:(P,v)=>it.meas(P,v).find(x=>x[0]===r[0])[1]}))};for(const k in it.par)Object.assign(it.par[k],{lo:.5,hi:200})}
export const ALL=ORDER.map(id=>map.get(id)).filter(Boolean);
/* أوجه المجسّمات ذات الأوجه المستوية: ما يقع خلفها يُرسم متقطعاً كما في الكتاب، ويتبدّل وحده حين يدور الشكل */
const OCC={s1:'ABCD EFGH ABFE BCGF CDHG DAEH',s1c:'ABCD EFGK ABFE BCGF CDKG DAEK',s2:'ABC DEF ACFD ABED BCFE',s4:'ABCD VAB VBC VCD VDA',q1:'ABCD EFGK ABFE BCGF CDKG DAEK',q3:'BCD ABC ACD ADB',q5:'BCD ABC ACD ADB'};
for(const id in OCC){const it=map.get(id);if(!it)continue;const f0=it.fig,q=OCC[id].split(' ').map(x=>x.split(''));it.fig=v=>({...f0(v),occ:q})}
for(const it of map.values())if(!ORDER.includes(it.id))ALL.push(it);
export {SECS,REASON,QUIZ,COND};
export const byId=id=>ALL.find(x=>x.id===id);
