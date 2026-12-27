/* محرّك الرسم ثلاثي الأبعاد: يحوّل شكلاً {P,pt,els} إلى قضبان ونقاط وألواح زجاجية مضاءة مع ظلال وتسميات.
   الشكل يُطبَّع إلى نصف قطر ثابت فتبقى سماكة الخطوط والتسميات واحدة مهما كانت وحدات المسألة. */
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {CSS2DRenderer,CSS2DObject} from 'three/addons/renderers/CSS2DRenderer.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {nf} from './m.js';
import {aim} from './aim.js';

const V=(x,y,z)=>new THREE.Vector3(x,y,z),UP=V(0,1,0),R=5;
const rodG=new THREE.CylinderGeometry(1,1,1,16,1);rodG.translate(0,.5,0);
const sphG=new THREE.SphereGeometry(1,28,20),coneG=new THREE.ConeGeometry(1,1,20);
const ease=k=>1-Math.pow(1-k,3);

export function makeKit(host){
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.shadowMap.enabled=false;/* الظلال كانت تُقرأ مستقيمات زائدة على الشكل */
 const lab=new CSS2DRenderer();lab.domElement.className='gl-labels';
 host.append(renderer.domElement,lab.domElement);
 const scene=new THREE.Scene(),camP=new THREE.PerspectiveCamera(30,1,.5,900),camO=new THREE.OrthographicCamera(-1,1,1,-1,.1,400);let cam=camP;const ctl=new OrbitControls(camP,renderer.domElement);
 ctl.enableDamping=true;ctl.dampingFactor=.09;ctl.enablePan=false;ctl.minDistance=7;ctl.maxDistance=60;ctl.rotateSpeed=.75;ctl.zoomSpeed=.8;
 const pm=new THREE.PMREMGenerator(renderer),env=pm.fromScene(new RoomEnvironment(),.04).texture;
 const hemi=new THREE.HemisphereLight(0xffffff,0x334455,.9),key=new THREE.DirectionalLight(0xffffff,2.2),rim=new THREE.DirectionalLight(0xffffff,.7);
 key.position.set(6,13,8);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.radius=7;key.shadow.bias=-.0004;
 Object.assign(key.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:40});rim.position.set(-8,5,-9);
 let grid=null;const root=new THREE.Group();scene.add(hemi,key,rim,root);
 let T=null,M={},S=1,room=false,dirty=true,anims=[],hits=[],labels=[],cur=null,tween=null,showLab=true,SG=[],PG=[],RAS=[],pts3=[],pad={t:0,b:0},zf=1;
 const kit={onPick:null,onView:null};

 /* ── مواد المظهر ── */
 function setTheme(t){T=t;for(const m of Object.values(M))if(m.dispose)m.dispose();
  const mk=(c,o={})=>t.flat?new THREE.MeshBasicMaterial({color:c,...(o.transparent?{transparent:true,opacity:o.opacity}:{})}):new THREE.MeshStandardMaterial({color:c,roughness:.32,metalness:.15,...o});
  M={ink:mk(t.ink),aux:mk(t.aux),hi:mk(t.hi,t.glow?{emissive:t.hi,emissiveIntensity:.9}:{}),thin:mk(t.ink,{transparent:true,opacity:.55}),hidI:new THREE.MeshBasicMaterial({color:t.ink,transparent:true,opacity:.5}),hidH:new THREE.MeshBasicMaterial({color:t.hi,transparent:true,opacity:.62}),hidA:new THREE.MeshBasicMaterial({color:t.aux,transparent:true,opacity:.5}),
   pt:mk(t.pt,{roughness:.18,metalness:.25}),ptHi:mk(t.hi,{roughness:.18,emissive:t.hi,emissiveIntensity:t.glow?1:.25})};
  scene.environment=t.flat?null:env;renderer.toneMapping=t.flat?THREE.NoToneMapping:THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=t.expo||1.05;
  hemi.intensity=t.flat?0:(t.hemi??.9);key.intensity=t.flat?.001:(t.key??2.2);rim.intensity=t.flat?0:.7;
  if(grid){scene.remove(grid);grid.geometry.dispose();grid=null}
  if(t.grid){grid=new THREE.GridHelper(26,26,t.grid,t.grid);grid.material.transparent=true;grid.material.opacity=t.gridOp??.35;grid.position.y=-.05;scene.add(grid)}
  if(cur)show(cur.fig,cur.o)}
 const plMat=(ci,hi,op)=>{const c=T.planes[ci%T.planes.length];return T.flat?new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:(op??T.planeOp)*(hi?1.7:1),side:THREE.DoubleSide,depthWrite:false})
  :new THREE.MeshPhysicalMaterial({color:c,transparent:true,opacity:Math.min(.8,(op??T.planeOp)*(hi?1.7:1)),roughness:.08,metalness:0,clearcoat:1,clearcoatRoughness:.08,side:THREE.DoubleSide,depthWrite:false,envMapIntensity:1.3,emissive:c,emissiveIntensity:hi?.35:(T.glow?.25:.04)})};
 const edgeMat=ci=>{const c=T.planes[ci%T.planes.length];return T.flat?new THREE.MeshBasicMaterial({color:c}):new THREE.MeshStandardMaterial({color:c,roughness:.25,metalness:.2,emissive:c,emissiveIntensity:T.glow?.8:.15})};

 /* ── لبنات ── */
 const rw=()=>(room?1.45:1)*(T.thick||1);
 function rod(a,b,r,mat,shadow=true){const m=new THREE.Mesh(rodG,mat),d=b.clone().sub(a),L=d.length();m.position.copy(a);if(L>1e-9)m.quaternion.setFromUnitVectors(UP,d.normalize());m.scale.set(r,L,r);m.castShadow=shadow;m.userData.L=L;return m}
 function dashed(a,b,r,mat){const g=new THREE.Group(),d=b.clone().sub(a),L=d.length(),n=Math.max(2,Math.round(L/.36)),st=L/n;d.normalize();for(let i=0;i<n;i++){const p=a.clone().addScaledVector(d,i*st+st*.2);g.add(rod(p,p.clone().addScaledVector(d,st*.6),r,mat))}return g}
 function label(html,pos,cls){const el=document.createElement('div');el.className='gl '+cls;el.innerHTML='<span>'+html+'</span>';const o=new CSS2DObject(el);o.position.copy(pos);labels.push(o);return o}
 /* ── المستتر ──
    الجزء الواقع خلف مستوٍ أو وجه (كما تراه العين الآن) يُرسم متقطعاً، والظاهر متصلاً، كقاعدة الرسم في الكتاب.
    يُحسب بقصّ القطعة على الهرم الذي رأسه العين وقاعدته الوجه، فيبقى صحيحاً مع التدوير. */
 const hidM=m=>m===M.hi?M.hidH:m===M.aux?M.hidA:M.hidI,t1=V(),t2=V(),t3=V(),mt4=new THREE.Matrix4(),qt=new THREE.Quaternion(),sc3=V(),ND=30;
 function seg3(a,b,r,mat,own,hm){const g={a,b,r,k:1,own,v:[0,1,2].map(()=>rod(a,b,r,mat,false)),h:new THREE.InstancedMesh(rodG,hm||hidM(mat),ND)};g.h.frustumCulled=false;g.h.count=0;g.d=b.clone().sub(a);g.L=g.d.length();g.q=new THREE.Quaternion();if(g.L>1e-9)g.q.setFromUnitVectors(UP,g.d.clone().normalize());root.add(...g.v,g.h);SG.push(g);return g}
 function poly3(ps,id){const c=ps.reduce((x,p)=>x.add(p),V(0,0,0)).multiplyScalar(1/ps.length),n=V(0,0,0);for(let i=0;i<ps.length;i++)n.add(t1.copy(ps[i]).sub(c).cross(t2.copy(ps[(i+1)%ps.length]).sub(c)));if(n.lengthSq()<1e-9)return;PG.push({ps,c,n:n.normalize(),id})}
 function hidden(g,P,C,dir){let lo=0,hi=1;const cut=(f0,f1)=>{if(f0<=0&&f1<=0)return false;if(f0>0&&f1>0)return true;const t=f0/(f0-f1);if(f0>0)hi=Math.min(hi,t);else lo=Math.max(lo,t);return hi-lo>1e-3};
  const cs=dir?P.n.dot(dir):t1.copy(C).sub(P.c).dot(P.n);if(Math.abs(cs)<(dir?.03:.06))return null;const s=cs>0?-1:1,e=.012;if(!cut(s*t1.copy(g.a).sub(P.c).dot(P.n)-e,s*t1.copy(g.b).sub(P.c).dot(P.n)-e))return null;
  for(let i=0;i<P.ps.length;i++){const p=P.ps[i],q=P.ps[(i+1)%P.ps.length];if(dir)t3.copy(q).sub(p).cross(dir);else t3.copy(p).sub(C).cross(t2.copy(q).sub(C));const o=dir?p:C,z=t2.copy(P.c).sub(o).dot(t3)>0?1:-1,l=t3.length()||1;if(!cut(z*t2.copy(g.a).sub(o).dot(t3)/l-1e-4,z*t2.copy(g.b).sub(o).dot(t3)/l-1e-4))return null}
  return [lo,hi]}
 function occlude(){const C=cam.position,dir=cam===camO?t3.copy(C).sub(ctl.target).normalize().clone():null;for(const g of SG){if(g.L<1e-6)continue;let I=[];for(const P of PG){if(g.own&&g.own===P.id)continue;const r=hidden(g,P,C,dir);if(r)I.push(r)}I.sort((x,y)=>x[0]-y[0]);const H=[];for(const r of I){const l=H[H.length-1];if(l&&r[0]<=l[1]+.02)l[1]=Math.max(l[1],r[1]);else H.push(r.slice())}
   const Vv=[];let t=0;for(const r of H){if(r[0]-t>.012)Vv.push([t,r[0]]);t=r[1]}if(1-t>.012)Vv.push([t,1]);const K=g.k;g.v.forEach((m,i)=>{const r=Vv[i];m.visible=!!r&&K>.001;if(r){m.position.copy(g.a).addScaledVector(g.d,r[0]*K);m.scale.y=Math.max(.001,(r[1]-r[0])*g.L*K)}});
   let n=0;for(const r of H){const L=(r[1]-r[0])*g.L*K,k=Math.min(ND-n,Math.max(1,Math.round(L/.34)));for(let i=0;i<k;i++){const u=r[0]*K+(r[1]-r[0])*K*(i+.2)/k;mt4.compose(t1.copy(g.a).addScaledVector(g.d,u),g.q,sc3.set(g.r*.72,L/k*.58,g.r*.72));g.h.setMatrixAt(n++,mt4)}}g.h.count=K>.001?n:0;g.h.instanceMatrix.needsUpdate=true}}
 /* ── وضع التسميات ── اسم النقطة أولاً، ثم الزاوية، ثم الطول، ثم اسم المستوي. ما يتراكب ينزاح إلى أقرب فراغ.
    الطول يبقى ملاصقاً لقطعته (على أحد جانبيها) فلا يُقرأ طولاً لغيرها، وقياس الزاوية يخرج عن القوس وعلامة القائمة.
    وفي المسقط العمودي لا يُكتب إلا ما يظهر بقياسه الحقيقي. */
 const PR=o=>{const c=o.element.className;return c.includes('gl-pt')?0:c.includes('gl-ang')?1:c.includes('gl-dim')?2:3};
 const scr=(p,w,h)=>{t1.copy(p).project(cam);return [(t1.x+1)/2*w,(1-t1.y)/2*h]};
 const DIRS=[[0,-1],[0,1],[1,0],[-1,0],[.75,-.75],[-.75,-.75],[.75,.75],[-.75,.75]];
 const hitL=(x,y,hw,hh,l)=>{let lo=0,hi=1;const dx=l.b[0]-l.a[0],dy=l.b[1]-l.a[1];for(const [p,q] of [[-dx,l.a[0]-(x-hw)],[dx,(x+hw)-l.a[0]],[-dy,l.a[1]-(y-hh)],[dy,(y+hh)-l.a[1]]]){if(Math.abs(p)<1e-9){if(q<0)return false}else{const t=q/p;if(p<0)lo=Math.max(lo,t);else hi=Math.min(hi,t);if(lo>hi)return false}}return true};
 const dL=(x,y,l)=>{const dx=l.b[0]-l.a[0],dy=l.b[1]-l.a[1],n=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((x-l.a[0])*dx+(y-l.a[1])*dy)/n));return Math.hypot(x-l.a[0]-dx*t,y-l.a[1]-dy*t)};
 function tidy(){const w=host.clientWidth,h=host.clientHeight;if(!w||!labels.length)return;const vd=cam===camO?t2.copy(cam.position).sub(ctl.target).normalize().clone():null,L=[];
  for(const o of labels){const sp=o.element.firstChild;if(vd&&(o.sd||o.nd)){const ok=o.sd?Math.abs(o.sd.dot(vd))<.03:Math.abs(o.nd.dot(vd))>.9993;sp.style.visibility=ok?'':'hidden';if(!ok)continue}else sp.style.visibility='';if(!o.w){o.w=sp.offsetWidth||20;o.h=sp.offsetHeight||16}const c=scr(o.position,w,h);L.push({o,sp,x:c[0],y:c[1],w:o.w,h:o.h,p:PR(o)})}
  const dots=hits.filter(m=>!m.userData.quiet).map(m=>scr(m.position,w,h)),lines=SG.filter(g=>!g.own&&g.k>.5).map(g=>({g,a:scr(g.a,w,h),b:scr(g.b,w,h)})),mk=RAS.map(p=>scr(p,w,h));
  L.sort((a,b)=>a.p-b.p);const D=[];
  for(const a of L){const hw=a.w/2,hh=a.h/2,own=a.o.sg?lines.find(l=>l.g===a.o.sg):null,cost=(x,y)=>{let c=0;for(const b of D){const ox=hw+b.w/2+2-Math.abs(x-b.X),oy=hh+b.h/2+1-Math.abs(y-b.Y);if(ox>0&&oy>0)c+=4+Math.min(ox,oy)*.25}
     for(const d of dots)if(Math.abs(d[0]-x)<hw+5&&Math.abs(d[1]-y)<hh+5)c+=a.p?2.5:.9;for(const d of mk)if(Math.abs(d[0]-x)<hw+7&&Math.abs(d[1]-y)<hh+7)c+=a.p?1.1:.7;
     if(a.p===1||a.p===2){const me=own?dL(x,y,own):0;for(const l of lines)if(l!==own){if(hitL(x,y,hw-2,hh-2,l))c+=a.p===2?1.7:.55;else if(own&&dL(x,y,l)<me)c+=.9}}
     if(x-hw<2||x+hw>w-2)c+=7;if(y-hh<pad.t+1||y+hh>h-pad.b-1)c+=3;return c};
   const old=a.o.at;let best=null,bc=1e9;const tr=(x,y,e)=>{const c=cost(x,y)+e-(old&&Math.hypot(x-a.x-old[0],y-a.y-old[1])<6?.34:0);if(c<bc-.02){bc=c;best=[x,y]}};
   if(own){const ux=own.b[0]-own.a[0],uy=own.b[1]-own.a[1],l=Math.hypot(ux,uy)||1,nx=-uy/l,ny=ux/l,of=Math.abs(nx)*hw+Math.abs(ny)*hh+5,sd=(a.x-(own.a[0]+own.b[0])/2)*nx+(a.y-(own.a[1]+own.b[1])/2)*ny>=0?1:-1;
     for(const t of [.5,.4,.6,.3,.7,.2,.8])for(const s of [sd,-sd])tr(own.a[0]+ux*t+nx*of*s,own.a[1]+uy*t+ny*of*s,Math.abs(t-.5)*1.5+(s===sd?0:.12))}
   else{let bx=a.x,by=a.y;if(a.o.av){const v=scr(a.o.av,w,h),m=scr(a.o.am,w,h),dx=m[0]-v[0],dy=m[1]-v[1],l=Math.hypot(dx,dy);if(l>5){const of=Math.abs(dx/l)*hw+Math.abs(dy/l)*hh+5;bx=m[0]+dx/l*of;by=m[1]+dy/l*of}}tr(bx,by,0);const far=a.p===1?1.5:.32;
     if(bc>.3)for(const r of a.p===1?[.45,.8,1.15]:[.7,1.15,1.7,2.4]){for(const [dx,dy] of DIRS)tr(bx+dx*r*(hw*.55+12),by+dy*r*(hh+9),r*far);if(bc<.5)break}}
   const X=best[0]-a.x,Y=best[1]-a.y;a.o.at=[X,Y];a.X=best[0];a.Y=best[1];const tf=Math.abs(X)+Math.abs(Y)>.4?`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`:'';if(a.sp.style.transform!==tf)a.sp.style.transform=tf;D.push(a)}}
 const mathName=n=>'<i>'+String(n).replace(/′/g,'</i>′<i>').replace(/<i><\/i>/g,'')+'</i>';
 function disc(pts,mat){const g=new THREE.BufferGeometry(),v=[];for(let i=1;i<pts.length-1;i++)v.push(...pts[0].toArray(),...pts[i].toArray(),...pts[i+1].toArray());g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();const m=new THREE.Mesh(g,mat);m.renderOrder=2;return m}
 function ring(c,n,r,tube,mat){const m=new THREE.Mesh(new THREE.TorusGeometry(r,tube,8,96),mat);m.position.copy(c);m.quaternion.setFromUnitVectors(V(0,0,1),n.clone().normalize());return m}
 /* حافة دائرية لمجسّم: نصفها الواقع خلفه متقطع. يُحسب في التظليل من موضع العين، فيتبدّل مع التدوير.
    ax المحور نحو الرأس، s=[r,H] ميل المولّد (الأسطوانة H=1 و r=0)، cap ناظم القاعدة إلى الخارج، sph دائرة على كرة */
 function backDash(m,c,ax,s,cap,sph){const mt=m.material,u={uC:{value:c.clone()},uA:{value:ax.clone().normalize()},uS:{value:new THREE.Vector2(...s)},uP:{value:cap.clone().normalize()},uB:{value:sph?1:0},uD:{value:DIR}};
  mt.onBeforeCompile=sh=>{Object.assign(sh.uniforms,u);sh.vertexShader='varying vec3 vWp;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;');
   sh.fragmentShader='varying vec3 vWp;uniform vec3 uC,uA,uP;uniform vec4 uD;uniform vec2 uS;uniform float uB;\n'+sh.fragmentShader.replace('void main() {','void main() {\nvec3 rd=vWp-uC;rd-=uA*dot(rd,uA);rd=normalize(rd);vec3 e=uD.w>.5?uD.xyz:normalize(cameraPosition-vWp);bool bk=uB>.5?dot(rd,e)<0.:dot(rd*uS.y+uA*uS.x,e)<0.&&dot(uP,e)<0.;if(bk){vec3 q=abs(uA.y)<.9?normalize(cross(uA,vec3(0.,1.,0.))):normalize(cross(uA,vec3(1.,0.,0.)));float t=atan(dot(cross(uA,q),rd),dot(q,rd))*7.;if(fract(t)>.58)discard;}')};mt.customProgramCacheKey=()=>'bd'}
 const DIR=new THREE.Vector4(0,0,1,0);
 /* الخطان المماسان لجانبي الأسطوانة والمخروط كما تراهما العين الآن، ودائرة حدود الكرة */
 let SIL=[];function silh(o){o.m=o.k==='sph'?[ring(o.c,V(0,0,1),o.r,o.t,o.mat)]:[0,1].map(()=>rod(o.a,o.b,o.t,o.mat,false));o.m[0].userData.own=true;root.add(...o.m);SIL.push(o)}
 function silSync(){const E=cam.position,or=cam===camO,dr=or?dirOf():null;DIR.set(...(or?dr.toArray():[0,0,1]),or?1:0);for(const o of SIL){if(o.k==='sph'){const d=or?dr:E.clone().sub(o.c),L=or?1e9:d.length(),n=d.clone().normalize(),q=Math.min(.999,o.r/L),r=o.r*Math.sqrt(1-q*q);o.m[0].position.copy(o.c).addScaledVector(n,o.r*q);o.m[0].quaternion.setFromUnitVectors(V(0,0,1),n);o.m[0].scale.setScalar(r/o.r);continue}
   const ax=o.b.clone().sub(o.a),H=ax.length();ax.divideScalar(H);const cone=o.k==='cone',from=cone?o.b:o.a,w=or?dr.clone():E.clone().sub(from),al=w.dot(ax),g=w.clone().addScaledVector(ax,-al),rho=g.length();let cp=2;if(rho>1e-4)cp=cone?-o.r*al/(H*rho):or?0:o.r/rho;const on=Math.abs(cp)<1;o.m.forEach((m,i)=>{m.visible=on;if(!on)return;const gu=g.clone().divideScalar(rho),h=ax.clone().cross(gu),sp=Math.sqrt(1-cp*cp)*(i?-1:1),p=o.a.clone().addScaledVector(gu,o.r*cp).addScaledVector(h,o.r*sp),q=cone?o.b:p.clone().addScaledVector(ax,H),d=q.clone().sub(p),L=d.length();m.position.copy(p);m.quaternion.setFromUnitVectors(UP,d.normalize());m.scale.set(o.t,L,o.t)})}}
 const pop=(o,dur=420)=>{const s0=o.scale.clone();o.scale.multiplyScalar(.001);anims.push({o,t0:performance.now(),dur,f:k=>o.scale.copy(s0).multiplyScalar(Math.max(.001,k))})};
 const fade=(mat,dur=520)=>{const to=mat.opacity;mat.opacity=0;anims.push({t0:performance.now(),dur,f:k=>mat.opacity=to*k})};
 const grow=(m,dur=520)=>{const L=m.userData.L;m.scale.y=.001;anims.push({t0:performance.now(),dur,f:k=>m.scale.y=Math.max(.001,L*k)})};

 function clear(){for(const o of labels){o.element.remove();o.parent&&o.parent.remove(o)}labels=[];
  root.traverse(o=>{if(o.isInstancedMesh){o.dispose();return}if(o.isMesh){if(o.geometry!==rodG&&o.geometry!==sphG&&o.geometry!==coneG)o.geometry.dispose();if(o.userData.own)o.material.dispose()}});root.clear();hits=[];anims=[];SG=[];PG=[];RAS=[];SIL=[];pts3=[]}

 /* ── بناء الشكل ── */
 function show(fig,o={}){cur={fig,o};clear();const {P,pt={},els}=fig,step=o.step??99,hi=new Set(o.hi||[]),an=o.anim?step:-1,sel=new Set(o.sel||[]);
  const all=[];for(const k in P)all.push(P[k]);for(const e of els){if(e.q)all.push(...e.q);const rim=(o,r)=>{for(let i=0;i<12;i++)all.push([o[0]+r*Math.cos(i*Math.PI/6),o[1],o[2]+r*Math.sin(i*Math.PI/6)])};if(e.k==='circ')rim(e.o,e.r);if(e.k==='sph'){const r=e.r,q=r*.7071;rim(e.o,r);all.push([e.o[0],e.o[1]+r,e.o[2]],[e.o[0],e.o[1]-r,e.o[2]]);for(const y of [q,-q])rim([e.o[0],e.o[1]+y,e.o[2]],q)}
   if(e.k==='cyl'||e.k==='cone'){rim(e.a,e.r);e.k==='cyl'?rim(e.b,e.r):all.push(e.b)}}
  if(!all.length)all.push([-3,0,-3],[3,0,3]);
  const mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(const p of all)for(let i=0;i<3;i++){mn[i]=Math.min(mn[i],p[i]);mx[i]=Math.max(mx[i],p[i])}
  const c=[(mn[0]+mx[0])/2,(mn[1]+mx[1])/2,(mn[2]+mx[2])/2];let rad=0;for(const p of all)rad=Math.max(rad,Math.hypot(p[0]-c[0],p[1]-c[1],p[2]-c[2]));
  /* داخل المسألة الواحدة يبقى مقياس الشكل ومكانه ثابتين ما دام ضمن حدود معقولة، فلا يقفز مع كل منزلق أو نقطة جديدة */
  const N0=kit._viewSet?kit._N:null;let fz=!!N0;if(fz&&o.freeze!==true){let m=0;for(const p of all)m=Math.max(m,Math.hypot((p[0]-N0.c[0])*N0.S-tg.x,(p[1]-N0.y0)*N0.S-tg.y,(p[2]-N0.c[2])*N0.S-tg.z));fz=m<R*1.4&&m>R*.6}
  if(fz){c[0]=N0.c[0];c[2]=N0.c[2];mn[1]=N0.y0;S=N0.S}else S=R/Math.max(rad,1e-6);kit._N={c:[c[0],0,c[2]],y0:mn[1],S};
  const X=p=>V((p[0]-c[0])*S,(p[1]-mn[1])*S,(p[2]-c[2])*S),Q=n=>X(P[n]);pts3=all.map(X);const cen=center(),w=rw(),vis=e=>(e.at||0)<=step&&!(e.to<step),isNew=e=>(e.at||0)===an&&an>0;
  for(const e of els){if(!vis(e))continue;const h=hi.has(e.id),nw=isNew(e);
   if(e.k==='quad'||e.k==='face'){const ps=e.k==='quad'?e.q.map(X):e.pts.map(Q),m=plMat(e.c,h,e.k==='face'?T.planeOp*1.25:undefined),d=disc(ps,m);d.userData.own=true;d.material=m;root.add(d);if(nw)fade(m);if(e.k==='face')poly3(ps,e.id);
    if(e.k==='quad'){const em=edgeMat(e.c);poly3(ps,e.id);const hm=new THREE.MeshBasicMaterial({color:em.color,transparent:true,opacity:.55});ps.forEach((p,i)=>{const g=seg3(p,ps[(i+1)%4],.017*w,em,e.id,hm);g.v[0].userData.own=i===0});
     if(e.lab&&showLab){const cc=ps[0].clone().add(ps[1]).add(ps[2]).add(ps[3]).multiplyScalar(.25),l=label(e.lab.replace(/[A-Z]/g,x=>'<i>'+x+'</i>'),ps[2].clone().lerp(cc,.13),'gl-pl pc'+(e.c%4)+(h?' hi':''));root.add(l)}}}
   else if(e.k==='seg'){const a=Q(e.a),b=Q(e.b);let A=a,B=b;if(e.ext){const d=b.clone().sub(a).normalize();A=a.clone().addScaledVector(d,-e.ext*S);B=b.clone().addScaledVector(d,e.ext*S)}
    const st=h?'hi':e.c==='aux'||e.c==='hi'||e.c==='thin'?e.c:'ink',r=(e.c==='thin'?.02:.034)*(e.w||1)*w*(h?1.5:1);
    const g=seg3(A,B,e.c==='aux'&&!h?r*.72:r,M[st]);g.id=e.id;if(nw){g.k=.001;anims.push({t0:performance.now(),dur:520,f:k=>{g.k=Math.max(.001,k)}})}}
   else if(e.k==='ra'){const p=Q(e.p),u=Q(e.a).sub(p).normalize();let v=e.b?Q(e.b).sub(p):V(...(e.dir||[1,0,0]));v.addScaledVector(u,-v.dot(u));if(v.lengthSq()<1e-9)continue;v.normalize();
    const s=.34*(room?1.2:1),g=new THREE.Group(),a=u.clone().multiplyScalar(s),b=v.clone().multiplyScalar(s),ab=a.clone().add(b),m=h?M.hi:M.ink;g.position.copy(p);
    g.add(rod(a,ab,.014*w,m,false),rod(b,ab,.014*w,m,false));const f=disc([V(0,0,0),a,ab,b],new THREE.MeshBasicMaterial({color:T.hi,transparent:true,opacity:h?.5:.22,side:THREE.DoubleSide,depthWrite:false}));f.userData.own=true;g.add(f);root.add(g);RAS.push(p.clone().addScaledVector(ab,.6));if(nw)pop(g)}
   else if(e.k==='ang'){const p=Q(e.p),u=Q(e.a).sub(p).normalize(),v=Q(e.b).sub(p).normalize(),th=u.angleTo(v);if(th<1e-4)continue;let n=u.clone().cross(v);if(n.lengthSq()<1e-9)n=Math.abs(u.y)<.9?UP.clone().cross(u):V(1,0,0).cross(u);n.normalize();
    const wv=n.clone().cross(u),r=Math.min(e.r?e.r*S:.9,Q(e.a).distanceTo(p)*.8,Q(e.b).distanceTo(p)*.8)*(room?1.1:1),N=Math.max(8,Math.round(th*14)),pts=[];for(let i=0;i<=N;i++){const t=th*i/N;pts.push(u.clone().multiplyScalar(r*Math.cos(t)).addScaledVector(wv,r*Math.sin(t)))}
    const g=new THREE.Group(),col=e.c==='aux'?T.aux:T.hi,mat=e.c==='aux'?M.aux:M.hi;g.position.copy(p);g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),N*2,.022*w*(h?1.5:1),8),mat));
    const f=disc([V(0,0,0),...pts],new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:h?.5:.26,side:THREE.DoubleSide,depthWrite:false}));f.userData.own=true;g.add(f);root.add(g);if(nw)pop(g);
    const txt=e.lab==='#'?nf(th*180/Math.PI,1)+'°':e.lab;if(txt&&showLab&&(e.lat||0)<=step){const mdir=pts[N>>1].clone().normalize();const lb=label(txt.replace(/[θαβφ]/g,x=>'<i>'+x+'</i>'),p.clone().addScaledVector(mdir,r+.42),'gl-ang'+(e.c==='aux'?' aux':'')+(h?' hi':''));lb.nd=n.clone();lb.av=p.clone();lb.am=p.clone().addScaledVector(mdir,r);root.add(lb)}}
   else if(e.k==='tick'){const a=Q(e.a),b=Q(e.b),d=b.clone().sub(a).normalize(),m=a.clone().lerp(b,.5),n=e.n||1;for(let i=0;i<n;i++){const t=ring(m.clone().addScaledVector(d,(i-(n-1)/2)*.15),d,.085*w,.016*w,h?M.hi:M.ink);root.add(t);if(nw)pop(t)}}
   else if(e.k==='par'){const a=Q(e.a),b=Q(e.b),d=b.clone().sub(a).normalize(),m=a.clone().lerp(b,.5),n=e.n||1;for(let i=0;i<n;i++){const k=new THREE.Mesh(coneG,M.hi);k.scale.set(.085*w,.24,.085*w);k.position.copy(m).addScaledVector(d,(i-(n-1)/2)*.2);k.quaternion.setFromUnitVectors(UP,d);root.add(k);if(nw)pop(k)}}
   else if(e.k==='dim'){if(!showLab)continue;const a=Q(e.a),b=Q(e.b),m=a.clone().lerp(b,.5),off=m.clone().sub(cen);off.addScaledVector(b.clone().sub(a).normalize(),-off.dot(b.clone().sub(a).normalize()));if(off.lengthSq()<1e-6)off.set(0,1,0);const lb=label(e.lab.replace(/[a-zA-Z]+/g,x=>x==='cm'?x:'<i>'+x+'</i>'),m.addScaledVector(off.normalize(),.42),'gl-dim'+(h?' hi':''));lb.sd=b.clone().sub(a).normalize();lb.sg=SG.find(g=>!g.own&&(g.id===e.a+e.b||g.id===e.b+e.a));root.add(lb)}
   else if(e.k==='circ'){const o=X(e.o),n=V(...e.n),r=e.r*S,t=ring(o,n,r,.02*w,edgeMat(e.c));t.userData.own=true;root.add(t);if(e.fill){const m=new THREE.Mesh(new THREE.CircleGeometry(r,72),plMat(e.c,h));m.userData.own=true;m.position.copy(o);m.quaternion.setFromUnitVectors(V(0,0,1),n.clone().normalize());m.renderOrder=2;root.add(m);if(nw)fade(m.material)}}
   else if(e.k==='cyl'||e.k==='cone'){const a=X(e.a),b=X(e.b),ax=b.clone().sub(a),L=ax.length(),r=e.r*S,g=e.k==='cyl'?new THREE.CylinderGeometry(r,r,L,64,1,true):new THREE.ConeGeometry(r,L,64,1,true),m=new THREE.Mesh(g,plMat(e.c,h,T.planeOp*.9));
    m.userData.own=true;m.position.copy(a).addScaledVector(ax,.5);m.quaternion.setFromUnitVectors(UP,ax.clone().normalize());m.renderOrder=2;root.add(m);const em=edgeMat(e.c),axn=ax.clone().normalize(),ra=ring(a,ax,r,.02*w,edgeMat(e.c));backDash(ra,a,axn,e.k==='cone'?[r,L]:[0,1],axn.clone().negate());ra.userData.own=true;root.add(ra);silh({k:e.k,a,b,r,t:.018*w,mat:em});
    const d=new THREE.Mesh(new THREE.CircleGeometry(r,64),plMat(e.c,h,T.planeOp*.7));d.userData.own=true;d.position.copy(a);d.quaternion.setFromUnitVectors(V(0,0,1),ax.clone().normalize());root.add(d);
    if(e.k==='cyl'){const rb=ring(b,ax,r,.02*w,edgeMat(e.c));backDash(rb,b,axn,[0,1],axn);rb.userData.own=true;root.add(rb);const d2=d.clone();d2.material=d.material;d2.position.copy(b);root.add(d2)}}
   else if(e.k==='sph'){const o=X(e.o),r=e.r*S,m=new THREE.Mesh(new THREE.SphereGeometry(r,56,40),plMat(e.c,h,T.planeOp*.75));m.userData.own=true;m.position.copy(o);m.renderOrder=2;root.add(m);const q=ring(o,UP,r,.018*w,edgeMat(e.c));backDash(q,o,UP,[0,1],UP,1);q.userData.own=true;root.add(q);silh({k:'sph',c:o,r,t:.02*w,mat:edgeMat(e.c)});if(nw)fade(m.material)}}
  for(const q of fig.occ||[])if(q.every(n=>P[n]))poly3(q.map(Q),'o'+q.join(''));
  /* النقاط وتسمياتها */
  const same={},first={};for(const n in P){const m=pt[n]||{};if(m.hide||m.handle||(m.at||0)>step)continue;const k=Q(n).toArray().map(x=>Math.round(x*200)).join();(same[k]=same[k]||[]).push(n);first[n]=same[k]}
  for(const n in P){const m=pt[n]||{};if(m.hide||(m.at||0)>step)continue;const p=Q(n),tw=first[n]||[n],h=hi.has(n)||sel.has(n),s=new THREE.Mesh(sphG,h?M.ptHi:m.proj||m.handle?M.hi:M.pt);s.position.copy(p);s.scale.setScalar((m.handle?.13:h?.125:.09)*w);s.castShadow=true;root.add(s);if((m.at||0)===an&&an>0)pop(s);
   const hm=new THREE.Mesh(sphG);hm.position.copy(p);hm.scale.setScalar(.42);hm.updateMatrixWorld(true);hm.userData.name=n;hits.push(hm);
   if(showLab&&tw[0]===n){const d=p.clone().sub(cen);d.y*=1.25;if(d.lengthSq()<1e-4)d.set(0,1,0);d.normalize();root.add(label(m.handle?m.lab:tw.map(q=>mathName((pt[q]||{}).lab||q)).join(' = '),p.clone().addScaledVector(d,.36*(room?1.25:1)),'gl-pt'+(h?' hi':'')+(m.proj?' pr':'')+(m.handle?' hd':'')))}}
  if(!kit._viewSet){fpts=pts3;tg=center();zf=1;kit.home=aim(fig,o.cam||[-34,20]);view(kit.home[0],kit.home[1],false);kit._viewSet=true}
  else if(!fz){const q=S/N0.S,t0=V((ctl.target.x/N0.S+N0.c[0]-c[0])*S,(ctl.target.y/N0.S+N0.y0-mn[1])*S,(ctl.target.z/N0.S+N0.c[2]-c[2])*S),d0=(tween&&!tween.soft?0:camP.position.distanceTo(ctl.target))*q,dr=dirOf();fpts=pts3;tg=center();if(cam===camP&&d0&&!o.still){camP.position.copy(ctl.target).addScaledVector(dr,d0);glide(t0,d0)}else{ctl.target.copy(tg);if(cam===camO){camO.position.copy(tg).addScaledVector(dr,60);fitO()}else refit()}}
  else if(o.freeze!==true){const dr=dirOf();if(cam===camP&&tween&&tween.soft){/* رقم ثانٍ كُتب والانزلاقة الأولى لم تنتهِ: نكمل من مكاننا إلى الإطار الجديد */const t0=ctl.target.clone(),d0=camP.position.distanceTo(t0);fpts=pts3;tg=center();glide(t0,d0)}else if(cam===camP&&!tween){const c1=center(),nd=fitD(dr,30,pts3);
   /* كبر الشكل من جهة واحدة (مستوٍ جديد مثلاً): نتوسّطه من جديد بانزلاقة واحدة بدل أن يصغر كله */
   if(nd>fitD(dr,30,pts3,c1)*1.16){const t0=ctl.target.clone(),d0=camP.position.distanceTo(t0);fpts=pts3;tg=c1;glide(t0,d0)}else{if(nd>fitD(dr)*1.015)fpts=pts3;refit()}}else if(cam===camO){fpts=pts3;fitO()}}
  dirty=true}

 /* ── الكاميرا ──
    المسافة تُحسب من أبعاد الشكل نفسه، فيملأ المساحة الفارغة بين الأزرار ويبقى كله ظاهراً مهما دار.
    zf تقريب المدرّس: يبقى كما اختاره بين الخطوات وعند تغيير القياسات أو حجم الشاشة. */
 let lastD=0,fpts=[],tg=V(0,0,0);const dirOf=()=>cam.position.clone().sub(ctl.target).normalize();
 const center=()=>{const a=V(1e9,1e9,1e9),b=V(-1e9,-1e9,-1e9);for(const p of pts3){a.min(p);b.max(p)}return pts3.length?a.add(b).multiplyScalar(.5):V(0,0,0)};
 const free=()=>{const w=host.clientWidth||1,h=host.clientHeight||1,m=Math.min(room?58:36,w*.09,h*.11);return {w,h,x:Math.max(.3,1-2*m/w),y:Math.max(.3,1-(pad.t+pad.b+2*m)/h)}};
 /* أصغر مسافة تُظهر كل النقاط من الاتجاه dir، ولا تقلّ كثيراً عمّا يلزم لدورة كاملة حول المحور الرأسي حتى لا «ينبض» الشكل وهو يدور */
 function fitD(dir,fov=30,ps=fpts,t=tg){const f=free(),vf=Math.tan(fov*Math.PI/360),Tx=vf*(f.w/f.h)*f.x,Ty=vf*f.y,se=Math.max(-1,Math.min(1,dir.y)),ce=Math.sqrt(1-se*se),r=ce>1e-6?V(dir.z/ce,0,-dir.x/ce):V(1,0,0),u=dir.clone().cross(r).normalize();let A=0,C=0;
  for(const p of ps){const x=p.x-t.x,y=p.y-t.y,z=p.z-t.z,dz=x*dir.x+y*dir.y+z*dir.z,rho=Math.hypot(x,z);A=Math.max(A,dz+Math.abs(x*r.x+z*r.z)/Tx,dz+Math.abs(x*u.x+y*u.y+z*u.z)/Ty);
   C=Math.max(C,y*se+rho*Math.sqrt(ce*ce+1/Tx/Tx),y*(se+ce/Ty)+rho*Math.abs(ce-se/Ty),y*(se-ce/Ty)+rho*Math.abs(ce+se/Ty))}
  return Math.max(A,C*.74,R*.9/Math.max(vf*2.4,.1))}
 function fitH(dir){const f=free();let H=R*.25;const se=Math.max(-1,Math.min(1,dir.y)),ce=Math.sqrt(1-se*se),r=ce>1e-6?V(dir.z/ce,0,-dir.x/ce):V(1,0,0),u=dir.clone().cross(r).normalize();for(const p of fpts){const x=p.x-tg.x,y=p.y-tg.y,z=p.z-tg.z;H=Math.max(H,Math.abs(x*r.x+z*r.z)/(f.w/f.h*f.x),Math.abs(x*u.x+y*u.y+z*u.z)/f.y)}return H}
 const shift=c=>{const w=host.clientWidth||1,h=host.clientHeight||1,o=(pad.b-pad.t)/2;Math.abs(o)<1?c.clearViewOffset():c.setViewOffset(w,h,0,Math.round(o),w,h);c.updateProjectionMatrix()};
 function fitO(dir){const a=camP.aspect||1,h=fitH(dir||(cam===camO?dirOf():V(0,0,1)));camO.left=-h*a;camO.right=h*a;camO.top=h;camO.bottom=-h;shift(camO)}
 /* يعيد الكاميرا إلى مسافتها الصحيحة على الاتجاه نفسه */
 function refit(){if(tween)return;if(cam===camO){fitO();dirty=true;return}const d=dirOf();if(!(d.lengthSq()>.5))return;lastD=fitD(d)*zf;camP.position.copy(ctl.target).addScaledVector(d,lastD);camP.lookAt(ctl.target);dirty=true}
 /* المساقط العمودية بكاميرا متعامدة حقيقية؛ الانتقال إليها يمرّ بتضييق المنظور ثم التبديل */
 function useCam(c,t,dir){if(cam!==c){cam=c;ctl.object=c}ctl.minDistance=0;ctl.maxDistance=Infinity;if(c===camO){camO.zoom=1/zf;fitO(dir);camO.position.copy(t).addScaledVector(dir,60);ctl.minZoom=.4;ctl.maxZoom=6;pre=dir.clone()}else{lastD=fitD(dir)*zf;camP.position.copy(t).addScaledVector(dir,lastD)}
  c.up.set(0,1,0);c.lookAt(t);ctl.target.copy(t);ctl.update();dirty=true}
 /* يوقف بقية اندفاع السحب حتى لا تكمل الكاميرا دورانها بعد أن وصلت */
 const calm=()=>{const d=ctl.enableDamping;ctl.enableDamping=false;ctl.update();ctl.enableDamping=d};
 function view(az,el,tw=true,ortho=false){calm();const a=az*Math.PI/180,e=Math.min(el,89.999)*Math.PI/180,t=tg.clone(),dir=V(Math.cos(e)*Math.sin(a),Math.sin(e),Math.cos(e)*Math.cos(a)),z0=zf;zf=1;
  if(!tw){tween=null;camP.fov=30;shift(camP);useCam(ortho?camO:camP,t,dir);return}
  if(cam===camO){const d0=dirOf();camP.fov=4;shift(camP);cam=camP;ctl.object=camP;lastD=fitD(d0,4)*z0;camP.position.copy(t).addScaledVector(d0,lastD);camP.lookAt(t)}
  const f0=camP.fov,f1=ortho?4:30,sf=new THREE.Spherical().setFromVector3(camP.position.clone().sub(t)),se=new THREE.Spherical().setFromVector3(dir);let dth=se.theta-sf.theta;while(dth>Math.PI)dth-=2*Math.PI;while(dth<-Math.PI)dth+=2*Math.PI;
  tween={t0:performance.now(),dur:700,f:k=>{camP.fov=f0+(f1-f0)*k;shift(camP);const q=V(0,0,0).setFromSpherical(new THREE.Spherical(1,sf.phi+(se.phi-sf.phi)*k,sf.theta+dth*k));lastD=fitD(q,camP.fov)*(z0+(1-z0)*k);camP.position.copy(t).addScaledVector(q,lastD);camP.lookAt(t);if(k>=1)useCam(ortho?camO:camP,t,dir)}}}
 /* تغيّرت حدود الشكل: ننزلق من الوضع الحالي إلى الجديد بلا قفزة */
 function glide(t0,d0){const t1=tg.clone(),dir=dirOf(),z=lastD?d0/lastD:1,D0=d0;ctl.target.copy(t0);camP.position.copy(t0).addScaledVector(dir,D0);tween={soft:true,t0:performance.now(),dur:420,f:k=>{const t=t0.clone().lerp(t1,k);ctl.target.copy(t);lastD=D0+(fitD(dir)*zf-D0)*k;camP.position.copy(t).addScaledVector(dir,lastD);camP.lookAt(t)}}}
 function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);lab.setSize(w,h);camP.aspect=w/h;shift(camP);for(const o of labels)o.w=0;if(cam===camO)fitO();else refit();dirty=true}
 function setPads(t,b){t=Math.round(t);b=Math.round(b);if(Math.abs(t-pad.t)<3&&Math.abs(b-pad.b)<3)return;pad={t,b};shift(camP);if(cam===camO)fitO();else refit();dirty=true}
 new ResizeObserver(resize).observe(host);
 /* تدوير بخطوة من زرّي السهمين */
 function toP(d){camP.fov=30;shift(camP);cam=camP;ctl.object=camP;lastD=fitD(d)*zf;camP.position.copy(ctl.target).addScaledVector(d,lastD);camP.up.set(0,1,0);camP.lookAt(ctl.target);pre=null;dirty=true}
 function turn(deg){if(tween&&!tween.soft)return;tween=null;calm();const v=dirOf();if(cam===camO)toP(v);const s0=new THREE.Spherical().setFromVector3(v),b=turn.b&&performance.now()-turn.t<450?turn.b:s0.theta,th=b+deg*Math.PI/180;turn.b=th;turn.t=performance.now();const a0=s0.theta;let dd=th-a0;while(dd>Math.PI)dd-=2*Math.PI;while(dd<-Math.PI)dd+=2*Math.PI;s0.phi=Math.max(.06,s0.phi);tween={soft:true,t0:performance.now(),dur:380,f:k=>{const q=V(0,0,0).setFromSpherical(new THREE.Spherical(1,s0.phi,a0+dd*k));lastD=fitD(q)*zf;camP.position.copy(ctl.target).addScaledVector(q,lastD);camP.lookAt(ctl.target)}};kit.onView&&kit.onView()}
 const zoomBy=f=>{zf=Math.max(.28,Math.min(2.6,zf/f));if(cam===camO){camO.zoom=1/zf;camO.updateProjectionMatrix()}refit();dirty=true};
 /* نقطة على المستوي المواجه للعين عند مركز الشكل، بإحداثيات المسألة: يُعلَّق بها خط القلم فيتحرك مع الشكل */
 const toFig=(x,y)=>{const w=host.clientWidth,h=host.clientHeight,r=new THREE.Raycaster();r.setFromCamera(new THREE.Vector2(x/w*2-1,1-y/h*2),cam);const pl=new THREE.Plane().setFromNormalAndCoplanarPoint(dirOf(),ctl.target),p=r.ray.intersectPlane(pl,V(0,0,0)),N=kit._N;return p&&N?[p.x/N.S+N.c[0],p.y/N.S+N.y0,p.z/N.S+N.c[2]]:null},
  toScr=q=>{const N=kit._N;return scr(V((q[0]-N.c[0])*N.S,(q[1]-N.y0)*N.S,(q[2]-N.c[2])*N.S),host.clientWidth,host.clientHeight)};
 let d0=null,pre=null;ctl.addEventListener('end',()=>{if(d0&&dirOf().angleTo(d0)>.03&&kit.onView)kit.onView();d0=null});
 ctl.addEventListener('change',()=>{dirty=true});ctl.addEventListener('start',()=>{d0=dirOf();if(tween&&!tween.soft&&cam===camP&&camP.fov!==30){camP.fov=30;shift(camP)}tween=null});

 /* نافذة المسقط: المشهد نفسه من الأعلى بإسقاط عمودي، مرسوماً في ركن من اللوحة */
 const camI=new THREE.OrthographicCamera(-1,1,1,-1,.1,400);let inset=null;
 function drawInset(){const {x,y,w,h}=inset,a=w/h,m=center();let hh=R*.3;for(const p of pts3)hh=Math.max(hh,Math.abs(p.z-m.z)*1.16,Math.abs(p.x-m.x)*1.16/a);camI.left=-hh*a;camI.right=hh*a;camI.top=hh;camI.bottom=-hh;camI.updateProjectionMatrix();camI.position.set(m.x,90,m.z);camI.up.set(0,0,-1);camI.lookAt(m.x,0,m.z);
  const gr=grid&&grid.visible;if(grid)grid.visible=false;renderer.autoClear=false;renderer.setScissorTest(true);renderer.setViewport(x,y,w,h);renderer.setScissor(x,y,w,h);renderer.clear(true,true,true);renderer.render(scene,camI);
  renderer.setScissorTest(false);renderer.setViewport(0,0,host.clientWidth,host.clientHeight);renderer.autoClear=true;if(grid)grid.visible=gr}
 /* ── اللمس: نقرة قصيرة = اختيار نقطة ── */
 let dn=null,drag=null,locked=false;const ray=new THREE.Raycaster(),el=renderer.domElement,ids=new Set(); /* إصبع ثانٍ يلغي النقرة */
 const cast=e=>{const r=el.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1),cam);return ray.ray},
  nearPt=e=>{if(e&&(e.pointerType==='touch'||e.pointerType==='pen')){const r=el.getBoundingClientRect(),R=room?32:24;let hit=null,mn=R*R;for(const h of hits){const p=h.position.clone().project(cam);if(p.z<-1||p.z>1)continue;const x=r.left+(1+p.x)*r.width/2,y=r.top+(1-p.y)*r.height/2,d=(x-e.clientX)**2+(y-e.clientY)**2;if(d<=mn){mn=d;hit=h.userData.name}}if(hit)return hit}
   let best=null,bd=1e9;for(const h of hits){const d=ray.ray.distanceToPoint(h.position);if(d<.42*(room?1.3:1)&&d<bd){bd=d;best=h.userData.name}}return best},
  dray=()=>{const N=kit._N,o=ray.ray.origin,d=ray.ray.direction;return {o:[o.x/N.S+N.c[0],o.y/N.S+N.y0,o.z/N.S+N.c[2]],d:[d.x,d.y,d.z]}};
 /* السحب اليدوي: إذا بدأ اللمس على نقطة قابلة للسحب تتوقف الكاميرا ويُرسل شعاع الإصبع إلى التطبيق بإحداثيات المسألة */
 el.addEventListener('pointerdown',e=>{if(e.isPrimary)ids.clear();ids.add(e.pointerId);dn=ids.size===1?{x:e.clientX,y:e.clientY,t:performance.now(),id:e.pointerId}:null;
  if(dn&&kit.drag&&!tween){cast(e);const n=nearPt(e);if(n&&kit.drag.can(n)){drag={n,id:e.pointerId,moved:false};ctl.enabled=false;e.stopImmediatePropagation();try{el.setPointerCapture(e.pointerId)}catch{}}}},true);
 el.addEventListener('pointermove',e=>{if(!drag||!dn||e.pointerId!==drag.id)return;if(!drag.moved&&Math.hypot(e.clientX-dn.x,e.clientY-dn.y)<6)return;drag.moved=true;cast(e);kit.drag.move(drag.n,dray())});
 el.addEventListener('pointercancel',e=>{ids.delete(e.pointerId);dn=null;if(drag){const d=drag;drag=null;ctl.enabled=!locked;d.moved&&kit.drag.end(d.n)}});
 el.addEventListener('pointerup',e=>{ids.delete(e.pointerId);if(drag&&e.pointerId===drag.id){const d=drag;drag=null;ctl.enabled=!locked;if(d.moved){dn=null;kit.drag.end(d.n);return}}
  if(!dn||e.pointerId!==dn.id||ids.size||Math.hypot(e.clientX-dn.x,e.clientY-dn.y)>8||performance.now()-dn.t>600){if(!ids.size)dn=null;return}dn=null;cast(e);const best=nearPt(e);if(best)kit.onPick&&kit.onPick(best);else kit.onTap&&kit.onTap(dray())});

 function loop(now){requestAnimationFrame(loop);let run=false;
  if(tween){const k=Math.min(1,(now-tween.t0)/tween.dur);tween.f(ease(k));if(k>=1)tween=null;run=true}
  if(anims.length){anims=anims.filter(a=>{const k=(now-a.t0)/a.dur;if(k<0)return true;a.f(ease(Math.min(1,k)));return k<1});run=true}
  if(!tween&&ctl.update())run=true;if(run||dirty){dirty=false;if(!tween&&cam===camP&&lastD){const d=camP.position.distanceTo(ctl.target);if(Math.abs(d/lastD-1)>1e-5)zf=Math.max(.28,Math.min(2.6,zf*d/lastD));refit();dirty=false}else if(cam===camO){zf=1/camO.zoom;/* تدوير المسقط يحوّله إلى منظور: المائل ليس مسقطاً أمامياً ولا جانبياً */const d=dirOf();if(pre&&d.angleTo(pre)>.07){toP(d);dirty=false;kit.onView&&kit.onView()}}occlude();silSync();renderer.render(scene,cam);if(inset)drawInset();lab.render(scene,cam);tidy();kit.onFrame&&kit.onFrame()}}
 requestAnimationFrame(loop);

 Object.assign(kit,{show,setTheme,view,resize,setRoom(v){room=v;if(cur)show(cur.fig,{...cur.o,anim:false,keepView:true})},setLabels(v){showLab=v;if(cur)show(cur.fig,{...cur.o,anim:false,keepView:true})},
  resetView(){kit._viewSet=false},setPads,turn,zoomBy,toFig,toScr,zoom:()=>zf,lock(v){locked=!!v;ctl.enabled=!locked},getView(){const v=cam.position.clone().sub(ctl.target);return [Math.atan2(v.x,v.z)*180/Math.PI,Math.asin(Math.max(-1,Math.min(1,v.y/v.length())))*180/Math.PI,cam===camO?1:0].map(x=>+x.toFixed(1))},setInset(r){inset=r;dirty=true},spin(v){ctl.autoRotate=!!v;ctl.autoRotateSpeed=1.1;dirty=true},shot(){occlude();silSync();renderer.render(scene,cam);return renderer.domElement.toDataURL('image/png')},canvas:renderer.domElement});Object.defineProperty(kit,'cam',{get:()=>cam});return kit}
