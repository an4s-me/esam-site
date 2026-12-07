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
