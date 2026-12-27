/* رياضيات المتجهات للمشاهد الهندسية: بلا مكتبات، تُستعمل في المتصفح وفي فحص المحتوى */
export const D2R=Math.PI/180,R2D=180/Math.PI;
export const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
export const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
export const mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const len=a=>Math.hypot(a[0],a[1],a[2]);
export const norm=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l]};
export const dist=(a,b)=>len(sub(a,b));
export const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];
export const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
/* قياس الزاوية ABC بالدرجات (الرأس b) */
export const ang=(a,b,c)=>{const u=norm(sub(a,b)),w=norm(sub(c,b));return Math.acos(Math.max(-1,Math.min(1,dot(u,w))))*R2D};
/* أثر العمود من p على المستقيم ab */
export const foot=(p,a,b)=>{const d=sub(b,a);return add(a,mul(d,dot(sub(p,a),d)/dot(d,d)))};
/* أثر العمود من p على المستوي المار بـo وناظمه n */
export const footP=(p,o,n)=>{const u=norm(n);return sub(p,mul(u,dot(sub(p,o),u)))};
/* تدوير متجه حول محور بزاوية بالدرجات (رودريغز) */
export const rot=(v,ax,deg)=>{const k=norm(ax),t=deg*D2R,c=Math.cos(t),s=Math.sin(t);return add(add(mul(v,c),mul(cross(k,v),s)),mul(k,dot(k,v)*(1-c)))};
/* الزاوية بين مستقيم (اتجاهه d) ومستوٍ ناظمه n */
export const angLP=(d,n)=>Math.asin(Math.min(1,Math.abs(dot(norm(d),norm(n)))))*R2D;
/* الزاوية بين مستويين ناظماهما n1 و n2 (بين 0 و 90) */
export const angPP=(n1,n2)=>Math.acos(Math.min(1,Math.abs(dot(norm(n1),norm(n2)))))*R2D;
export const normal=(a,b,c)=>norm(cross(sub(b,a),sub(c,a)));
/* فحوص */
export const isPerp=(a,b,c,d,e=1e-6)=>Math.abs(dot(norm(sub(b,a)),norm(sub(d,c))))<e;
export const isPar=(a,b,c,d,e=1e-6)=>len(cross(norm(sub(b,a)),norm(sub(d,c))))<e;
export const inPlane=(p,a,b,c,e=1e-6)=>Math.abs(dot(sub(p,a),normal(a,b,c)))<e;
export const near=(x,y,e=1e-6)=>Math.abs(x-y)<e;
/* تنسيق الأعداد: منزلتان على الأكثر بلا أصفار زائدة */
export const nf=(x,d=2)=>{if(!isFinite(x))return '—';const r=Math.round(x*10**d)/10**d;return (Object.is(r,-0)?0:r).toString()};

/* الشكل المضبوط للعدد: 7.0710678 → 5√2 ، 47.1238898 → 15π ، 1.3333333 → 4/3. يعيد '' إن لم يوجد شكل قصير */
const rat=(x,Q=12)=>{for(let d=1;d<=Q;d++){const n=Math.round(x*d);if(n&&Math.abs(x*d-n)<1e-7*Math.max(1,Math.abs(x*d)))return [n,d]}return null};
const srd=x=>{for(let d=1;d<=12;d++){const q=x*x*d*d,n=Math.round(q);if(n<2||n>2e6||Math.abs(q-n)>2e-7*Math.max(1,q))continue;let k=1,m=n;for(let i=Math.floor(Math.sqrt(n));i>1;i--)if(n%(i*i)===0){k=i;m=n/(i*i);break}if(m===1||m>1500)continue;return [k,m,d]}return null};
export const ex=x=>{if(!isFinite(x)||x===0)return x===0?'0':'';if(x<0){const t=ex(-x);return t&&'−'+t}
 const dec=v=>Math.abs(v-Math.round(v*1e3)/1e3)<1e-9*Math.max(1,v),f=(v,s)=>{if(dec(v)&&(s?Math.abs(v-Math.round(v))<1e-9||v>=1:1)){const t=nf(v,3);return s?(t==='1'?s:t+s):t}const r=rat(v);if(r&&r[1]>1)return s?(r[0]===1?s:r[0]+s)+'/'+r[1]:r[0]+'/'+r[1];const q=srd(v);return q?(q[0]>1?q[0]:'')+'√'+q[1]+s+(q[2]>1?'/'+q[2]:''):''};
 return f(x,'')||f(x/Math.PI,'π')};
const isDec=x=>Math.abs(x-Math.round(x*1e3)/1e3)<1e-9*Math.max(1,Math.abs(x));
/* تتمة سطر الحساب: «= 5√2 ≈ 7.07» أو «= 10» أو «≈ 13.04» */
export const eqx=(x,d=2)=>{const t=ex(x);return !t?'≈ '+nf(x,d):isDec(x)?'= '+t:'= '+t+' ≈ '+nf(x,d)};
/* العدد داخل كسر أو ضرب: بين قوسين إذا كان جذراً أو كسراً */
export const exn=(x,d=3)=>ex(x)||nf(x,d),exp=(x,d=3)=>{const t=exn(x,d);return /[√\/π]/.test(t)&&!/^√\d+$/.test(t)?'('+t+')':t};
/* مجموع حدود مضبوطة: 24π ، أو 9π + 3√34π */
export const exs=(...v)=>{const e=ex(v.reduce((a,b)=>a+b,0));if(e)return e;const p=v.map(ex);return p.every(Boolean)?p.join(' + '):''};
export const eqs=(d,...v)=>{const x=v.reduce((a,b)=>a+b,0),t=exs(...v);return !t?'≈ '+nf(x,d):/[√π\/]/.test(t)?'= '+t+' ≈ '+nf(x,d):'= '+t};
/* الزاوية: «= 45°» إذا كانت صحيحة وإلا «≈ 35.3°» */
export const eqd=(x,d=1)=>Math.abs(x-Math.round(x*10)/10)<1e-7?'= '+nf(x,1)+'°':'≈ '+nf(x,d)+'°';
/* النسبة المثلثية بشكلها المضبوط للزوايا الخاصة: √3/2 ، وإلا تقريب بثلاث مراتب. br: بين قوسين داخل كسر */
export const trg=(f,deg,br=0)=>{const x=Math[f](deg*D2R),t=ex(x);return !t||/\./.test(t)&&t!=='0.5'?nf(x,3):t==='0.5'?(br?'(1/2)':'(1/2)'):/[√\/]/.test(t)?'('+t+')':t};

