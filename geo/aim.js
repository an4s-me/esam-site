/* زاوية النظر الأولى: تُحسب من الشكل نفسه. نبحث قرب الزاوية المقترحة عن منظر لا يقع فيه رأس على حرف ليس منه،
   ولا ينطبق فيه ضلعان، ولا يُرى مستوٍ من حافته، وتظهر فيه الزاوية المطلوبة مفتوحة. بلا مكتبات فتُفحص خارج المتصفح أيضاً. */
import {D2R,sub,dot,cross,norm,len} from './m.js';
export function aim(fig,cam=[-34,20],full=false){const pt=fig.pt||{},N=Object.keys(fig.P).filter(n=>!(pt[n]||{}).hide&&!(pt[n]||{}).handle),raw=N.map(n=>fig.P[n]);if(N.length<2)return cam;
 const mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(const p of raw)for(let i=0;i<3;i++){mn[i]=Math.min(mn[i],p[i]);mx[i]=Math.max(mx[i],p[i])}
 const c=[0,1,2].map(i=>(mn[i]+mx[i])/2),R=Math.max(...raw.map(p=>len(sub(p,c))))||1,X=p=>[(p[0]-c[0])*5/R,(p[1]-c[1])*5/R,(p[2]-c[2])*5/R],P={};N.forEach((n,i)=>{P[n]=X(raw[i])});
 const S=fig.els.filter(e=>e.k==='seg'&&P[e.a]&&P[e.b]&&len(sub(P[e.a],P[e.b]))>.2).slice(0,40),
  d3=(p,a,b)=>{const u=sub(b,a),t=Math.max(0,Math.min(1,dot(sub(p,a),u)/dot(u,u)));return len([p[0]-a[0]-u[0]*t,p[1]-a[1]-u[1]*t,p[2]-a[2]-u[2]*t])},
  pp=[],ps=[],ss=[];
 for(let i=0;i<N.length;i++){for(let j=i+1;j<N.length;j++)if(len(sub(P[N[i]],P[N[j]]))>.35)pp.push([N[i],N[j]]);for(const s of S)if(s.a!==N[i]&&s.b!==N[i]&&d3(P[N[i]],P[s.a],P[s.b])>.3)ps.push([N[i],s])}
 for(let i=0;i<S.length;i++)for(let j=i+1;j<S.length;j++){const a=S[i],b=S[j],k=a.a===b.a?[a.a,a.b,b.b]:a.a===b.b?[a.a,a.b,b.a]:a.b===b.a?[a.b,a.a,b.b]:a.b===b.b?[a.b,a.a,b.a]:null;if(k&&len(cross(norm(sub(P[k[1]],P[k[0]])),norm(sub(P[k[2]],P[k[0]]))))>.08)ss.push(k)}
 const pl=[],an=[];for(const e of fig.els){if(e.k==='quad'){const n=cross(sub(e.q[1],e.q[0]),sub(e.q[2],e.q[0]));if(len(n)>1e-9)pl.push(norm(n))}else if(e.k==='face'&&e.pts.length>2){const n=cross(sub(fig.P[e.pts[1]],fig.P[e.pts[0]]),sub(fig.P[e.pts[2]],fig.P[e.pts[0]]));if(len(n)>1e-9)pl.push(norm(n))}
  else if(e.k==='ang'){const n=cross(sub(fig.P[e.a],fig.P[e.p]),sub(fig.P[e.b],fig.P[e.p]));if(len(n)>1e-9)an.push(norm(n))}}
 const cost=(az,el)=>{const a=az*D2R,e=el*D2R,r=[Math.cos(a),0,-Math.sin(a)],d=[Math.cos(e)*Math.sin(a),Math.sin(e),Math.cos(e)*Math.cos(a)],u=cross(d,r),Q={};for(const n of N)Q[n]=[dot(P[n],r),dot(P[n],u)];let k=0;
  for(const [i,j] of pp){const x=.85-Math.hypot(Q[i][0]-Q[j][0],Q[i][1]-Q[j][1]);if(x>0)k+=x*x*2.4}
  for(const [i,s] of ps){const p=Q[i],q=Q[s.a],w=[Q[s.b][0]-q[0],Q[s.b][1]-q[1]],l=w[0]*w[0]+w[1]*w[1]||1e-9,t=Math.max(0,Math.min(1,((p[0]-q[0])*w[0]+(p[1]-q[1])*w[1])/l)),x=.42-Math.hypot(p[0]-q[0]-w[0]*t,p[1]-q[1]-w[1]*t);if(x>0)k+=x*x*7}
  for(const [o,i,j] of ss){const v=[Q[i][0]-Q[o][0],Q[i][1]-Q[o][1]],w=[Q[j][0]-Q[o][0],Q[j][1]-Q[o][1]],g=Math.atan2(Math.abs(v[0]*w[1]-v[1]*w[0]),v[0]*w[0]+v[1]*w[1])/D2R;if(g<13)k+=(13-g)*(13-g)*.006;const h=Math.min(Math.hypot(...v),Math.hypot(...w));if(h<.5)k+=(.5-h)*(.5-h)*2}
  for(const n of pl){const x=.24-Math.abs(dot(n,d));if(x>0)k+=x*x*26}
  for(const n of an){const x=.4-Math.abs(dot(n,d));if(x>0)k+=x*x*3}
  return k+((az-cam[0])/60)**2*.3+((el-cam[1])/14)**2*.16};
 let best=cam,bc=cost(cam[0],cam[1]);const c0=bc;for(let i=-10;i<=10;i++)for(const e of [cam[1],12,16,20,24,28,32]){const a=cam[0]+i*5,k=cost(a,e);if(k<bc-1e-9){bc=k;best=[a,e]}}
 return full?{cam:best,c0,c1:bc}:best}
