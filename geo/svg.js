/* رسم الشكل بالخطوط فقط (SVG): للورقة المطبوعة وصورة الشكل والأجهزة التي لا تشغّل العرض ثلاثي الأبعاد.
   قواعد الرسم نفسها كما في الكتاب: المخفي خلف وجه أو مجسّم متقطع، والأسطوانة والمخروط بخطين مماسين، والأرقام بجوار الخطوط لا فوقها. */
import {D2R,add,sub,mul,dot,cross,norm,ang,nf} from './m.js';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* f الشكل، step الخطوة، hi العناصر المضيئة، c زاوية النظر، T ألوان المظهر.
   O: labels، sel، tc لون الكتابة، halo هالتها، box أبعاد مكان الرسم، tx حجم الخط بوحدة box نفسها، vis الحدود من الظاهر فقط */
export function svgFig(f,step,hi,c,T,O={}){
 const sel=O.sel||new Set(),LB=O.labels!==false,X=f.P,a=c[0]*D2R,e=Math.max(-89.9,Math.min(c[1],89.9))*D2R,
  R=[Math.cos(a),0,-Math.sin(a)],D=[Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)],U=cross(D,R),pr=p=>[dot(p,R),-dot(p,U)],
  els=f.els.filter(x=>(x.at||0)<=step&&!(x.to<step)),pt=f.pt||{},pv=n=>{const m=pt[n]||{};return !m.hide&&(m.at||0)<=step};
 const all=[],see=p=>{const q=pr(p);all.push(q);return q},xy=q=>q[0].toFixed(3)+','+q[1].toFixed(3);
 const basis=n=>{n=norm(n);let u=cross(n,[1,0,0]);if(dot(u,u)<1e-6)u=cross(n,[0,0,1]);u=norm(u);return [u,cross(n,u)]},K=72,
  circ=(o,n,r)=>{const [u,w]=basis(n);return [...Array(K)].map((_,i)=>add(mul(u,r*Math.cos(i*2*Math.PI/K)),mul(w,r*Math.sin(i*2*Math.PI/K)))).map(v=>({v,p:add(o,v)}))};
 for(const n in X)if(O.vis?pv(n):!(pt[n]||{}).handle)see(X[n]);
 for(const x of els){if(x.q)x.q.forEach(see);if(x.k==='circ')circ(x.o,x.n,x.r).forEach(z=>see(z.p));if(x.k==='cyl'||x.k==='cone')circ(x.a,sub(x.b,x.a),x.r).forEach(z=>{see(z.p);if(x.k==='cyl')see(add(z.p,sub(x.b,x.a)))});if(x.k==='cone')see(x.b);if(x.k==='sph')circ(x.o,D,x.r).forEach(z=>see(z.p))}
 const bb=l=>{const xs=l.map(q=>q[0]),ys=l.map(q=>q[1]);return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]},b0=bb(all.length?all:[[-1,-1],[1,1]]),sz=Math.max(b0[2]-b0[0],b0[3]-b0[1],1e-6),BX=O.box||[100,78],tx=O.tx||4.4;
 /* حجم الخط ثابت على الورق مهما كبر الشكل أو صغر */
 let fs=sz*.05;for(let i=0;i<3;i++){const w=b0[2]-b0[0]+4.4*fs,h=b0[3]-b0[1]+3.2*fs;fs=tx/Math.min(BX[0]/w,BX[1]/h)}fs=Math.min(fs,sz*.13);
 const fill=[],hid=[],ln=[],mk=[],lines=[],arcs=[],E=sz*.004;
 /* ── المستتر ── */
 const polys=[],poly=(ps,id)=>{const c0=mul(ps.reduce(add,[0,0,0]),1/ps.length);let n=[0,0,0];ps.forEach((p,i)=>{n=add(n,cross(sub(p,c0),sub(ps[(i+1)%ps.length],c0)))});if(dot(n,n)<1e-12)return;polys.push({ps,c:c0,n:norm(n),id})};
 for(const x of els)if(x.k==='quad')poly(x.q,x.id);else if(x.k==='face'&&x.pts.every(n=>X[n]))poly(x.pts.map(n=>X[n]),x.id);for(const q of f.occ||[])if(q.every(n=>X[n]))poly(q.map(n=>X[n]),'o'+q.join(''));
 const behind=(p,q,P)=>{let lo=0,h=1;const cut=(f0,f1)=>{if(f0<=0&&f1<=0)return false;if(f0>0&&f1>0)return true;const t=f0/(f0-f1);if(f0>0)h=Math.min(h,t);else lo=Math.max(lo,t);return h-lo>1e-3};
  const cs=dot(P.n,D);if(Math.abs(cs)<.03)return null;const s=cs>0?-1:1;if(!cut(s*dot(sub(p,P.c),P.n)-E,s*dot(sub(q,P.c),P.n)-E))return null;
  for(let i=0;i<P.ps.length;i++){const A=P.ps[i],t=norm(cross(sub(P.ps[(i+1)%P.ps.length],A),D)),z=dot(sub(P.c,A),t)>0?1:-1;if(!cut(z*dot(sub(p,A),t)-E*.05,z*dot(sub(q,A),t)-E*.05))return null}return [lo,h]};
 const seg=(p,q,col,w,o={})=>{const at=t=>pr(add(p,mul(sub(q,p),t))),put=(l,h,ds)=>{const A=at(l),B=at(h);(ds?hid:ln).push(`<line x1="${A[0].toFixed(3)}" y1="${A[1].toFixed(3)}" x2="${B[0].toFixed(3)}" y2="${B[1].toFixed(3)}" stroke="${col}" stroke-width="${ds&&!o.aux?Math.max(1,w*.66).toFixed(2):w}" stroke-linecap="${ds?'butt':'round'}"${ds?' stroke-dasharray="6 4.5"':''}/>`)};
  if(!o.mute)lines.push({a:at(0),b:at(1),id:o.id});if(o.aux)return put(0,1,1);const I=[];for(const P of polys)if(P.id!==o.own){const r=behind(p,q,P);r&&I.push(r)}I.sort((x,y)=>x[0]-y[0]);const H=[];for(const r of I){const l=H[H.length-1];l&&r[0]<=l[1]+.02?l[1]=Math.max(l[1],r[1]):H.push([...r])}let t=0;for(const r of H){if(r[0]-t>.012)put(t,r[0],0);put(r[0],r[1],1);t=r[1]}if(1-t>.012)put(t,1,0)};
 const run=(ps,back,col,w)=>{const n=ps.length;let i0=0;for(let i=0;i<n;i++)if(back(ps[i])!==back(ps[(i+n-1)%n])){i0=i;break}let cur=null,k=null;const out=()=>{if(cur&&cur.length>1)(k?hid:ln).push(`<polyline points="${cur.map(xy).join(' ')}" fill="none" stroke="${col}" stroke-width="${k?Math.max(1,w*.66).toFixed(2):w}"${k?' stroke-dasharray="6 4.5"':' stroke-linecap="round"'} stroke-linejoin="round"/>`)};
  for(let i=0;i<=n;i++){const z=ps[(i0+i)%n],b=back(z),q=pr(z.p);if(b!==k){if(cur)cur.push(q);out();cur=[];k=b}cur.push(q)}out()};
 const area=(ps,col,op)=>fill.push(`<polygon points="${ps.map(p=>xy(pr(p))).join(' ')}" fill="${col}" fill-opacity="${op}" stroke="none"/>`),EC=x=>T.edge||T.planes[(x.c||0)%T.planes.length],no=()=>false,LP=[];
 const lab=(p,t,k,o={})=>LP.push({q:pr(p),t:String(t),k,...o});
 for(const x of els){const h=hi.has(x.id),pc=T.planes[(x.c||0)%T.planes.length],ec=h?T.hi:EC(x);
  if(x.k==='quad'){area(x.q,pc,h?.34:O.flat??.16);x.q.forEach((p,i)=>seg(p,x.q[(i+1)%4],ec,1.4,{own:x.id,mute:1}));if(x.lab)lab(add(mul(x.q[2],.87),mul(mul(x.q.reduce(add,[0,0,0]),.25),.13)),x.lab,3,{col:O.tc||ec})}
  else if(x.k==='face')area(x.pts.map(n=>X[n]),pc,h?.42:(O.flat??.2)*1.25);
  else if(x.k==='seg'){const p=X[x.a],q=X[x.b],E1=x.ext||0;let A=p,B=q;if(E1){const d=norm(sub(q,p));A=sub(p,mul(d,E1));B=add(q,mul(d,E1))}seg(A,B,h||x.c==='hi'?T.hi:x.c==='aux'?T.aux:T.ink,h?4:x.c==='thin'?1.4:x.c==='aux'?1.5:2.4,{aux:x.c==='aux'&&!h,id:x.a+'|'+x.b})}
  else if(x.k==='ra'){const p=X[x.p],u=norm(sub(X[x.a],p));let v=x.b?sub(X[x.b],p):x.dir||[1,0,0];v=sub(v,mul(u,dot(v,u)));if(dot(v,v)<1e-9)continue;v=norm(v);const s=Math.min(sz*.034,fs*.8);mk.push(`<polyline points="${[add(p,mul(u,s)),add(p,mul(add(u,v),s)),add(p,mul(v,s))].map(z=>xy(pr(z))).join(' ')}" fill="none" stroke="${h?T.hi:T.ink}" stroke-width="1.4"/>`);arcs.push(pr(add(p,mul(add(u,v),s*.7))))}
  else if(x.k==='ang'){const p=X[x.p],A=X[x.a],B=X[x.b],u=norm(sub(A,p)),v=norm(sub(B,p)),th=ang(A,p,B)*D2R;if(th<1e-3)continue;let w=sub(v,mul(u,dot(u,v)));w=dot(w,w)<1e-9?norm(cross(cross(u,D),u)):norm(w);const la=Math.hypot(...sub(A,p)),lb=Math.hypot(...sub(B,p)),r=Math.min(x.r||sz*.11,la*.75,lb*.75,sz*.13),n=Math.max(6,Math.round(th*12)),ps=[...Array(n+1)].map((_,i)=>pr(add(p,add(mul(u,r*Math.cos(th*i/n)),mul(w,r*Math.sin(th*i/n))))));
   mk.push(`<polyline points="${ps.map(xy).join(' ')}" fill="none" stroke="${x.c==='aux'?T.aux:T.hi}" stroke-width="${h?3:1.8}" stroke-linecap="round"/>`);const t=x.lab==='#'?nf(th/D2R,1)+'°':x.lab;if(t&&(x.lat||0)<=step)lab(add(p,mul(add(mul(u,Math.cos(th/2)),mul(w,Math.sin(th/2))),r)),t,1,{v:pr(p),col:O.tc||T.hi})}
  else if(x.k==='dim')lab(mul(add(X[x.a],X[x.b]),.5),x.lab,2,{s:[pr(X[x.a]),pr(X[x.b])],id:x.a+'|'+x.b,col:O.tc||T.ink});
  else if(x.k==='par'||x.k==='tick'){const qa=pr(X[x.a]),qb=pr(X[x.b]),L=Math.hypot(qb[0]-qa[0],qb[1]-qa[1]);if(L<1e-6)continue;const d=[(qb[0]-qa[0])/L,(qb[1]-qa[1])/L],s=Math.min(sz*.018,fs*.42),n=x.n||1;for(let i=0;i<n;i++){const k=(i-(n-1)/2)*s*1.7,m=[(qa[0]+qb[0])/2+d[0]*k,(qa[1]+qb[1])/2+d[1]*k],g=(p,q)=>(m[0]+d[0]*p-d[1]*q).toFixed(3)+','+(m[1]+d[1]*p+d[0]*q).toFixed(3);mk.push(`<polyline points="${x.k==='par'?`${g(-s,s*.75)} ${g(s,0)} ${g(-s,-s*.75)}`:`${g(0,s)} ${g(0,-s)}`}" fill="none" stroke="${T.hi}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`)}arcs.push([(qa[0]+qb[0])/2,(qa[1]+qb[1])/2])}
  else if(x.k==='circ'){const ps=circ(x.o,x.n,x.r);if(x.fill)area(ps.map(z=>z.p),pc,O.flat??.14);const cu=(z,i)=>polys.some(P=>{const r=behind(z.p,add(z.p,mul(R,sz*1e-4)),P);return !!r});run(ps,cu,ec,1.8)}
  else if(x.k==='cyl'||x.k==='cone'){const ax0=sub(x.b,x.a),H=Math.hypot(...ax0),ax=mul(ax0,1/H),up=dot(ax,D),ps=circ(x.a,ax,x.r),cone=x.k==='cone',N=v=>cone?add(mul(v,H/x.r),mul(ax,x.r)):v;area(ps.map(z=>z.p),pc,(O.flat??.16));run(ps,z=>up>1e-3&&dot(N(z.v),D)<-1e-6,ec,2);
   if(!cone){const top=ps.map(z=>({v:z.v,p:add(z.p,ax0)}));area(top.map(z=>z.p),pc,(O.flat??.16)*.7);run(top,z=>up<-1e-3&&dot(z.v,D)<-1e-6,ec,2)}
   let g=sub(D,mul(ax,up));const rho=Math.hypot(...g);if(rho>1e-3){g=mul(g,1/rho);const hh=cross(ax,g),cp=cone?-x.r*up/(H*rho):0;if(Math.abs(cp)<1){const sp=Math.sqrt(1-cp*cp),T1=[1,-1].map(s=>add(x.a,mul(add(mul(g,cp),mul(hh,s*sp)),x.r)));if(cone)area([T1[0],x.b,T1[1]],pc,(O.flat??.16)*.6);else area([T1[0],add(T1[0],ax0),add(T1[1],ax0),T1[1]],pc,(O.flat??.16)*.6);for(const q of T1)seg(q,cone?x.b:add(q,ax0),ec,2,{mute:0})}}}
  else if(x.k==='sph'){const o=circ(x.o,D,x.r);area(o.map(z=>z.p),pc,O.flat??.14);run(o,no,ec,2);run(circ(x.o,[0,1,0],x.r),z=>dot(z.v,D)<0,ec,1.4)}}
 /* ── النقاط والأسماء ── المنطبقة تُكتب معاً «B = C» */
 const dots=[],same={};for(const n in X){const m=pt[n]||{};if(!pv(n))continue;const k=X[n].map(v=>Math.round(v*1e4)).join();(same[k]=same[k]||[]).push(n)}
 const cx=[0,0];{const l=Object.values(same).map(g=>pr(X[g[0]]));for(const q of l){cx[0]+=q[0]/l.length;cx[1]+=q[1]/l.length}}
 for(const g of Object.values(same)){const n=g[0],q=pr(X[n]),h=g.some(k=>hi.has(k)||sel.has(k)||(pt[k]||{}).proj),r=Math.max(fs*.13,sz*.006)*(g.some(k=>sel.has(k))?1.7:1);dots.push(`<circle cx="${q[0].toFixed(3)}" cy="${q[1].toFixed(3)}" r="${r.toFixed(3)}" fill="${h?T.hi:T.pt}"/>${O.tap?`<circle data-n="${esc(n)}" cx="${q[0].toFixed(3)}" cy="${q[1].toFixed(3)}" r="${(sz*.045).toFixed(3)}" fill="transparent" style="cursor:pointer"/>`:''}`);lab(X[n],g.map(k=>(pt[k]||{}).lab||k).join(' = '),0,{col:O.tc||(h?T.hi:O.lc||'var(--lab)')})}
 /* ── وضع الكتابة ── */
 const put=[],ds=Object.values(same).map(g=>pr(X[g[0]])),hitL=(x,y,hw,hh,l)=>{let lo=0,h=1;const dx=l.b[0]-l.a[0],dy=l.b[1]-l.a[1];for(const [p,q] of [[-dx,l.a[0]-(x-hw)],[dx,x+hw-l.a[0]],[-dy,l.a[1]-(y-hh)],[dy,y+hh-l.a[1]]]){if(Math.abs(p)<1e-12){if(q<0)return false}else{const t=q/p;if(p<0)lo=Math.max(lo,t);else h=Math.min(h,t);if(lo>h)return false}}return true},DR=[[0,-1],[0,1],[1,0],[-1,0],[.75,-.75],[-.75,-.75],[.75,.75],[-.75,.75]];
 if(LB)for(const l of LP.sort((p,q)=>p.k-q.k)){const F=l.k===0?fs*1.14:l.k===3?fs*.95:fs,hw=l.t.length*F*.27+F*.1,hh=F*.46,cost=(x,y)=>{let c=0;for(const b of put){const ox=hw+b.hw+fs*.12-Math.abs(x-b.x),oy=hh+b.hh+fs*.08-Math.abs(y-b.y);if(ox>0&&oy>0)c+=4+Math.min(ox,oy)/fs*2}
   for(const d of ds)if(Math.abs(d[0]-x)<hw+fs*.12&&Math.abs(d[1]-y)<hh+fs*.12)c+=2;for(const d of arcs)if(Math.abs(d[0]-x)<hw+fs*.2&&Math.abs(d[1]-y)<hh+fs*.2)c+=.8;
   for(const g of lines)if(!(l.k===2&&(g.id===l.id||g.id===l.id.split('|').reverse().join('|')))&&hitL(x,y,hw*.92,hh*.92,g))c+=l.k===3?.5:l.k===2?1.7:1.2;return c};
  let best=null,bc=1e9;const tr=(x,y,e)=>{const c=cost(x,y)+e;if(c<bc-.01){bc=c;best=[x,y]}};
  if(l.k===2){const [A,B]=l.s,ux=B[0]-A[0],uy=B[1]-A[1],L=Math.hypot(ux,uy)||1,nx=-uy/L,ny=ux/L,of=Math.abs(nx)*hw+Math.abs(ny)*hh+fs*.22,sd=((A[0]+B[0])/2-cx[0])*nx+((A[1]+B[1])/2-cx[1])*ny>=0?1:-1;for(const t of [.5,.4,.6,.3,.7,.22,.78])for(const s of [sd,-sd])tr(A[0]+ux*t+nx*of*s,A[1]+uy*t+ny*of*s,Math.abs(t-.5)*1.4+(s===sd?0:.1))}
  else{let dx=l.k===1?l.q[0]-l.v[0]:l.q[0]-cx[0],dy=l.k===1?l.q[1]-l.v[1]:l.q[1]-cx[1];const L=Math.hypot(dx,dy);if(L<1e-9){dx=0;dy=-1}else{dx/=L;dy/=L}if(l.k===3){dx=dy=0}const of=l.k===3?0:Math.abs(dx)*hw+Math.abs(dy)*hh+fs*.3,bx=l.q[0]+dx*of,by=l.q[1]+dy*of;tr(bx,by,0);
   if(bc>.05)for(const r of l.k===1?[.4,.8,1.2]:[0,.5,1])for(const [ex,ey] of DR){const o2=Math.abs(ex)*hw+Math.abs(ey)*hh+fs*.3;l.k===1||l.k===3?tr(bx+ex*r*(hw+fs*.3),by+ey*r*(hh+fs*.3),r*.7):tr(l.q[0]+ex*(o2+r*fs*.6),l.q[1]+ey*(o2+r*fs*.6),.12+r*.35)}}
  put.push({x:best[0],y:best[1],hw,hh,F,l})}
 const txt=put.map(b=>`<text x="${b.x.toFixed(3)}" y="${b.y.toFixed(3)}" dy=".34em" font-size="${b.F.toFixed(3)}" fill="${b.l.col}" text-anchor="middle" paint-order="stroke" stroke="${O.halo||'var(--bg)'}" stroke-width="${(fs*.24).toFixed(3)}" stroke-linejoin="round">${esc(b.l.t).replace(/[°\d.,()+\-−=√π ]+|cm[²³]?/g,m=>`<tspan font-style="normal">${m}</tspan>`)}</text>`);
 const B=bb([...all,...put.flatMap(b=>[[b.x-b.hw,b.y-b.hh],[b.x+b.hw,b.y+b.hh]])]),m=fs*.5;
 return {vb:[B[0]-m,B[1]-m,B[2]-B[0]+2*m,B[3]-B[1]+2*m].map(v=>+v.toFixed(3)).join(' '),html:[...fill,...hid,...ln,...mk,...dots,...txt].join('')}}
