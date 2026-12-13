/* محرّك الرسم ثلاثي الأبعاد: يحوّل شكلاً {P,pt,els} إلى قضبان ونقاط وألواح زجاجية مضاءة مع ظلال وتسميات.
   الشكل يُطبَّع إلى نصف قطر ثابت فتبقى سماكة الخطوط والتسميات واحدة مهما كانت وحدات المسألة. */
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {CSS2DRenderer,CSS2DObject} from 'three/addons/renderers/CSS2DRenderer.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {nf} from './m.js';

const V=(x,y,z)=>new THREE.Vector3(x,y,z),UP=V(0,1,0),R=5;
const rodG=new THREE.CylinderGeometry(1,1,1,16,1);rodG.translate(0,.5,0);
const sphG=new THREE.SphereGeometry(1,28,20),coneG=new THREE.ConeGeometry(1,1,20);
const ease=k=>1-Math.pow(1-k,3);

export function makeKit(host){
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 const lab=new CSS2DRenderer();lab.domElement.className='gl-labels';
 host.append(renderer.domElement,lab.domElement);
 const scene=new THREE.Scene(),camP=new THREE.PerspectiveCamera(30,1,.5,900),camO=new THREE.OrthographicCamera(-1,1,1,-1,.1,400);let cam=camP;const ctl=new OrbitControls(camP,renderer.domElement);
 ctl.enableDamping=true;ctl.dampingFactor=.09;ctl.enablePan=false;ctl.minDistance=7;ctl.maxDistance=60;ctl.rotateSpeed=.75;ctl.zoomSpeed=.8;
 const pm=new THREE.PMREMGenerator(renderer),env=pm.fromScene(new RoomEnvironment(),.04).texture;
 const hemi=new THREE.HemisphereLight(0xffffff,0x334455,.9),key=new THREE.DirectionalLight(0xffffff,2.2),rim=new THREE.DirectionalLight(0xffffff,.7);
 key.position.set(6,13,8);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.radius=7;key.shadow.bias=-.0004;
 Object.assign(key.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:40});rim.position.set(-8,5,-9);
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.ShadowMaterial({opacity:.28}));ground.rotation.x=-Math.PI/2;ground.position.y=-.04;ground.receiveShadow=true;
 let grid=null;const root=new THREE.Group();scene.add(hemi,key,rim,ground,root);
 let T=null,M={},S=1,room=false,dirty=true,anims=[],hits=[],labels=[],cur=null,fitR=R,tH=2,tween=null,showLab=true;
 const kit={onPick:null,onView:null};

 /* ── مواد المظهر ── */
 function setTheme(t){T=t;for(const m of Object.values(M))if(m.dispose)m.dispose();
  const mk=(c,o={})=>t.flat?new THREE.MeshBasicMaterial({color:c,...(o.transparent?{transparent:true,opacity:o.opacity}:{})}):new THREE.MeshStandardMaterial({color:c,roughness:.32,metalness:.15,...o});
  M={ink:mk(t.ink),aux:mk(t.aux),hi:mk(t.hi,t.glow?{emissive:t.hi,emissiveIntensity:.9}:{}),thin:mk(t.ink,{transparent:true,opacity:.55}),
   pt:mk(t.pt,{roughness:.18,metalness:.25}),ptHi:mk(t.hi,{roughness:.18,emissive:t.hi,emissiveIntensity:t.glow?1:.25})};
  scene.environment=t.flat?null:env;renderer.toneMapping=t.flat?THREE.NoToneMapping:THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=t.expo||1.05;
  hemi.intensity=t.flat?0:(t.hemi??.9);key.intensity=t.flat?.001:(t.key??2.2);rim.intensity=t.flat?0:.7;ground.material.opacity=t.shadow??.28;ground.visible=cam===camP&&(!t.flat||t.shadow>0);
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
 const mathName=n=>'<i>'+String(n).replace(/′/g,'</i>′<i>').replace(/<i><\/i>/g,'')+'</i>';
 function disc(pts,mat){const g=new THREE.BufferGeometry(),v=[];for(let i=1;i<pts.length-1;i++)v.push(...pts[0].toArray(),...pts[i].toArray(),...pts[i+1].toArray());g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();const m=new THREE.Mesh(g,mat);m.renderOrder=2;return m}
 function ring(c,n,r,tube,mat){const m=new THREE.Mesh(new THREE.TorusGeometry(r,tube,8,96),mat);m.position.copy(c);m.quaternion.setFromUnitVectors(V(0,0,1),n.clone().normalize());return m}
 const pop=(o,dur=420)=>{const s0=o.scale.clone();o.scale.multiplyScalar(.001);anims.push({o,t0:performance.now(),dur,f:k=>o.scale.copy(s0).multiplyScalar(Math.max(.001,k))})};
 const fade=(mat,dur=520)=>{const to=mat.opacity;mat.opacity=0;anims.push({t0:performance.now(),dur,f:k=>mat.opacity=to*k})};
 const grow=(m,dur=520)=>{const L=m.userData.L;m.scale.y=.001;anims.push({t0:performance.now(),dur,f:k=>m.scale.y=Math.max(.001,L*k)})};

 function clear(){for(const o of labels){o.element.remove();o.parent&&o.parent.remove(o)}labels=[];
  root.traverse(o=>{if(o.isMesh){if(o.geometry!==rodG&&o.geometry!==sphG&&o.geometry!==coneG)o.geometry.dispose();if(o.userData.own)o.material.dispose()}});root.clear();hits=[];anims=[]}

 /* ── بناء الشكل ── */
 function show(fig,o={}){cur={fig,o};clear();const {P,pt={},els}=fig,step=o.step??99,hi=new Set(o.hi||[]),an=o.anim?step:-1,sel=new Set(o.sel||[]);
  const all=[];for(const k in P)all.push(P[k]);for(const e of els){if(e.q)all.push(...e.q);if(e.k==='circ'||e.k==='sph'){const r=e.r;all.push([e.o[0]-r,e.o[1]-(e.k==='sph'?r:0),e.o[2]-r],[e.o[0]+r,e.o[1]+(e.k==='sph'?r:0),e.o[2]+r])}
   if(e.k==='cyl'||e.k==='cone'){const r=e.r;all.push([e.a[0]-r,e.a[1],e.a[2]-r],[e.a[0]+r,e.a[1],e.a[2]+r],e.b)}}
  if(!all.length)all.push([-3,0,-3],[3,0,3]);
  const mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(const p of all)for(let i=0;i<3;i++){mn[i]=Math.min(mn[i],p[i]);mx[i]=Math.max(mx[i],p[i])}
  const c=[(mn[0]+mx[0])/2,(mn[1]+mx[1])/2,(mn[2]+mx[2])/2];let rad=0;for(const p of all)rad=Math.max(rad,Math.hypot(p[0]-c[0],p[1]-c[1],p[2]-c[2]));
  const fz=o.freeze&&kit._N;if(fz){c[0]=kit._N.c[0];c[2]=kit._N.c[2];mn[1]=kit._N.y0;S=kit._N.S}else S=R/Math.max(rad,1e-6);kit._N={c:[c[0],0,c[2]],y0:mn[1],S};
  const X=p=>V((p[0]-c[0])*S,(p[1]-mn[1])*S,(p[2]-c[2])*S),Q=n=>X(P[n]);if(!fz)tH=(mx[1]-mn[1])*S;
  const cen=V(0,tH/2,0),w=rw(),vis=e=>(e.at||0)<=step,isNew=e=>(e.at||0)===an&&an>0;
  for(const e of els){if(!vis(e))continue;const h=hi.has(e.id),nw=isNew(e);
   if(e.k==='quad'||e.k==='face'){const ps=e.k==='quad'?e.q.map(X):e.pts.map(Q),m=plMat(e.c,h,e.k==='face'?T.planeOp*1.25:undefined),d=disc(ps,m);d.userData.own=true;d.material=m;root.add(d);if(nw)fade(m);
    if(e.k==='quad'){const em=edgeMat(e.c);ps.forEach((p,i)=>{const r=rod(p,ps[(i+1)%4],.017*w,em,false);r.userData.own=i===0;root.add(r)});
     if(e.lab&&showLab){const cc=ps[0].clone().add(ps[1]).add(ps[2]).add(ps[3]).multiplyScalar(.25),l=label(e.lab.replace(/[A-Z]/g,x=>'<i>'+x+'</i>'),ps[2].clone().lerp(cc,.13),'gl-pl pc'+(e.c%4)+(h?' hi':''));root.add(l)}}}
   else if(e.k==='seg'){const a=Q(e.a),b=Q(e.b);let A=a,B=b;if(e.ext){const d=b.clone().sub(a).normalize();A=a.clone().addScaledVector(d,-e.ext*S);B=b.clone().addScaledVector(d,e.ext*S)}
    const st=h?'hi':e.c==='aux'||e.c==='hi'||e.c==='thin'?e.c:'ink',r=(e.c==='thin'?.02:.034)*(e.w||1)*w*(h?1.5:1);
    if(e.c==='aux'&&!h){const g=dashed(A,B,r*.85,M.aux);root.add(g);if(nw){g.children.forEach((m,i)=>{const s0=m.scale.clone();m.scale.setScalar(.001);anims.push({t0:performance.now()+i*18,dur:200,f:k=>m.scale.copy(s0).multiplyScalar(Math.max(.001,k))})})}}
    else{const m=rod(A,B,r,M[st]);root.add(m);if(nw)grow(m)}}
   else if(e.k==='ra'){const p=Q(e.p),u=Q(e.a).sub(p).normalize();let v=e.b?Q(e.b).sub(p):V(...(e.dir||[1,0,0]));v.addScaledVector(u,-v.dot(u));if(v.lengthSq()<1e-9)continue;v.normalize();
    const s=.34*(room?1.2:1),g=new THREE.Group(),a=u.clone().multiplyScalar(s),b=v.clone().multiplyScalar(s),ab=a.clone().add(b),m=h?M.hi:M.ink;g.position.copy(p);
    g.add(rod(a,ab,.014*w,m,false),rod(b,ab,.014*w,m,false));const f=disc([V(0,0,0),a,ab,b],new THREE.MeshBasicMaterial({color:T.hi,transparent:true,opacity:h?.5:.22,side:THREE.DoubleSide,depthWrite:false}));f.userData.own=true;g.add(f);root.add(g);if(nw)pop(g)}
   else if(e.k==='ang'){const p=Q(e.p),u=Q(e.a).sub(p).normalize(),v=Q(e.b).sub(p).normalize(),th=u.angleTo(v);if(th<1e-4)continue;let n=u.clone().cross(v);if(n.lengthSq()<1e-9)n=Math.abs(u.y)<.9?UP.clone().cross(u):V(1,0,0).cross(u);n.normalize();
    const wv=n.clone().cross(u),r=Math.min(e.r?e.r*S:.9,Q(e.a).distanceTo(p)*.8,Q(e.b).distanceTo(p)*.8)*(room?1.1:1),N=Math.max(8,Math.round(th*14)),pts=[];for(let i=0;i<=N;i++){const t=th*i/N;pts.push(u.clone().multiplyScalar(r*Math.cos(t)).addScaledVector(wv,r*Math.sin(t)))}
    const g=new THREE.Group(),col=e.c==='aux'?T.aux:T.hi,mat=e.c==='aux'?M.aux:M.hi;g.position.copy(p);g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),N*2,.022*w*(h?1.5:1),8),mat));
    const f=disc([V(0,0,0),...pts],new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:h?.5:.26,side:THREE.DoubleSide,depthWrite:false}));f.userData.own=true;g.add(f);root.add(g);if(nw)pop(g);
    const txt=e.lab==='#'?nf(th*180/Math.PI,1)+'°':e.lab;if(txt&&showLab){const mdir=pts[N>>1].clone().normalize();root.add(label(txt.replace(/[θαβφ]/g,x=>'<i>'+x+'</i>'),p.clone().addScaledVector(mdir,r+.42),'gl-ang'+(e.c==='aux'?' aux':'')+(h?' hi':'')))}}
   else if(e.k==='tick'){const a=Q(e.a),b=Q(e.b),d=b.clone().sub(a).normalize(),m=a.clone().lerp(b,.5),n=e.n||1;for(let i=0;i<n;i++){const t=ring(m.clone().addScaledVector(d,(i-(n-1)/2)*.15),d,.085*w,.016*w,h?M.hi:M.ink);root.add(t);if(nw)pop(t)}}
   else if(e.k==='par'){const a=Q(e.a),b=Q(e.b),d=b.clone().sub(a).normalize(),m=a.clone().lerp(b,.5),n=e.n||1;for(let i=0;i<n;i++){const k=new THREE.Mesh(coneG,M.hi);k.scale.set(.085*w,.24,.085*w);k.position.copy(m).addScaledVector(d,(i-(n-1)/2)*.2);k.quaternion.setFromUnitVectors(UP,d);root.add(k);if(nw)pop(k)}}
   else if(e.k==='dim'){if(!showLab)continue;const a=Q(e.a),b=Q(e.b),m=a.clone().lerp(b,.5),off=m.clone().sub(cen);off.addScaledVector(b.clone().sub(a).normalize(),-off.dot(b.clone().sub(a).normalize()));if(off.lengthSq()<1e-6)off.set(0,1,0);root.add(label(e.lab.replace(/[a-zA-Z]+/g,x=>x==='cm'?x:'<i>'+x+'</i>'),m.addScaledVector(off.normalize(),.42),'gl-dim'+(h?' hi':'')))}
   else if(e.k==='circ'){const o=X(e.o),n=V(...e.n),r=e.r*S,t=ring(o,n,r,.02*w,edgeMat(e.c));t.userData.own=true;root.add(t);if(e.fill){const m=new THREE.Mesh(new THREE.CircleGeometry(r,72),plMat(e.c,h));m.userData.own=true;m.position.copy(o);m.quaternion.setFromUnitVectors(V(0,0,1),n.clone().normalize());m.renderOrder=2;root.add(m);if(nw)fade(m.material)}}
   else if(e.k==='cyl'||e.k==='cone'){const a=X(e.a),b=X(e.b),ax=b.clone().sub(a),L=ax.length(),r=e.r*S,g=e.k==='cyl'?new THREE.CylinderGeometry(r,r,L,64,1,true):new THREE.ConeGeometry(r,L,64,1,true),m=new THREE.Mesh(g,plMat(e.c,h,T.planeOp*.9));
    m.userData.own=true;m.position.copy(a).addScaledVector(ax,.5);m.quaternion.setFromUnitVectors(UP,ax.clone().normalize());m.renderOrder=2;root.add(m);const em=edgeMat(e.c),ra=ring(a,ax,r,.02*w,em);ra.userData.own=true;root.add(ra);
    const d=new THREE.Mesh(new THREE.CircleGeometry(r,64),plMat(e.c,h,T.planeOp*.7));d.userData.own=true;d.position.copy(a);d.quaternion.setFromUnitVectors(V(0,0,1),ax.clone().normalize());root.add(d);
    if(e.k==='cyl'){root.add(ring(b,ax,r,.02*w,em));const d2=d.clone();d2.material=d.material;d2.position.copy(b);root.add(d2)}}
   else if(e.k==='sph'){const o=X(e.o),r=e.r*S,m=new THREE.Mesh(new THREE.SphereGeometry(r,56,40),plMat(e.c,h,T.planeOp*.75));m.userData.own=true;m.position.copy(o);m.renderOrder=2;root.add(m);const em=edgeMat(e.c),q=ring(o,UP,r,.018*w,em);q.userData.own=true;root.add(q,ring(o,V(0,0,1),r,.012*w,em));if(nw)fade(m.material)}}
  /* النقاط وتسمياتها */
  for(const n in P){const m=pt[n]||{};if(m.hide||(m.at||0)>step)continue;const p=Q(n),h=hi.has(n)||sel.has(n),s=new THREE.Mesh(sphG,h?M.ptHi:m.proj||m.handle?M.hi:M.pt);s.position.copy(p);s.scale.setScalar((m.handle?.16:h?.125:.09)*w);s.castShadow=true;root.add(s);if((m.at||0)===an&&an>0)pop(s);
   const hm=new THREE.Mesh(sphG);hm.position.copy(p);hm.scale.setScalar(.42);hm.updateMatrixWorld(true);hm.userData.name=n;hits.push(hm);
   if(showLab){const d=p.clone().sub(cen);d.y*=1.25;if(d.lengthSq()<1e-4)d.set(0,1,0);d.normalize();root.add(label(m.handle?m.lab:mathName(m.lab||n),p.clone().addScaledVector(d,.36*(room?1.25:1)),'gl-pt'+(h?' hi':'')+(m.proj?' pr':'')+(m.handle?' hd':'')))}}
  fitR=R*1.1;if(!kit._viewSet){view(o.cam?o.cam[0]:-34,o.cam?o.cam[1]:20,false);kit._viewSet=true}ctl.target.set(0,tH*.42,0);dirty=true}

 /* ── الكاميرا ── */
 function dist(){const vf=camP.fov*Math.PI/360,hf=Math.atan(Math.tan(vf)*camP.aspect);return fitR/Math.sin(Math.min(vf,hf))*1.02}
 /* المساقط العمودية بكاميرا متعامدة حقيقية؛ الانتقال إليها يمرّ بتضييق المنظور ثم التبديل */
 function fitO(){const a=camP.aspect||1,h=fitR*1.02*Math.max(1,1/a);camO.left=-h*a;camO.right=h*a;camO.top=h;camO.bottom=-h;camO.updateProjectionMatrix()}
 function useCam(c,t,dir){if(cam!==c){cam=c;ctl.object=c}if(c===camO){camO.zoom=1;fitO();camO.position.copy(t).addScaledVector(dir,60);ctl.minZoom=.5;ctl.maxZoom=4;ctl.minDistance=0;ctl.maxDistance=Infinity}else{const d=dist();camP.position.copy(t).addScaledVector(dir,d);ctl.minDistance=d*.45;ctl.maxDistance=d*2.2}
  ground.visible=c===camP&&!!T&&(!T.flat||T.shadow>0);c.up.set(0,1,0);c.lookAt(t);ctl.target.copy(t);ctl.update();dirty=true}
 function view(az,el,tw=true,ortho=false){const a=az*Math.PI/180,e=Math.min(el,89.999)*Math.PI/180,t=V(0,tH*.42,0),dir=V(Math.cos(e)*Math.sin(a),Math.sin(e),Math.cos(e)*Math.cos(a));kit._userZoom=false;
  if(!tw){camP.fov=30;camP.updateProjectionMatrix();useCam(ortho?camO:camP,t,dir);return}
  if(cam===camO){const d0=camO.position.clone().sub(ctl.target).normalize();camP.fov=4;camP.updateProjectionMatrix();useCam(camP,t,d0)}
  const f0=camP.fov,f1=ortho?4:30,sf=new THREE.Spherical().setFromVector3(camP.position.clone().sub(t)),st=new THREE.Spherical().setFromVector3(dir);let dth=st.theta-sf.theta;while(dth>Math.PI)dth-=2*Math.PI;while(dth<-Math.PI)dth+=2*Math.PI;
  tween={t0:performance.now(),dur:700,f:k=>{camP.fov=f0+(f1-f0)*k;camP.updateProjectionMatrix();camP.position.setFromSpherical(new THREE.Spherical(dist(),sf.phi+(st.phi-sf.phi)*k,sf.theta+dth*k)).add(t);camP.lookAt(t);if(k>=1)useCam(ortho?camO:camP,t,dir)}}}
 function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);lab.setSize(w,h);camP.aspect=w/h;camP.updateProjectionMatrix();fitO();
  if(cam===camP){const d=dist(),t=ctl.target,v=camP.position.clone().sub(t);if(v.lengthSq()>0&&!kit._userZoom)camP.position.copy(t).addScaledVector(v.normalize(),d);ctl.minDistance=d*.45;ctl.maxDistance=d*2.2}dirty=true}
 new ResizeObserver(resize).observe(host);
 ctl.addEventListener('change',()=>{dirty=true});ctl.addEventListener('start',()=>{tween=null});
 renderer.domElement.addEventListener('wheel',()=>{kit._userZoom=true},{passive:true});

 /* نافذة المسقط: المشهد نفسه من الأعلى بإسقاط عمودي، مرسوماً في ركن من اللوحة */
 const camI=new THREE.OrthographicCamera(-1,1,1,-1,.1,400);let inset=null;
 function drawInset(){const {x,y,w,h}=inset,a=w/h,hh=fitR*.9*Math.max(1,1/a);camI.left=-hh*a;camI.right=hh*a;camI.top=hh;camI.bottom=-hh;camI.updateProjectionMatrix();camI.position.set(0,90,0);camI.up.set(0,0,-1);camI.lookAt(0,0,0);
  const gv=ground.visible,gr=grid&&grid.visible;ground.visible=false;if(grid)grid.visible=false;renderer.autoClear=false;renderer.setScissorTest(true);renderer.setViewport(x,y,w,h);renderer.setScissor(x,y,w,h);renderer.clear(true,true,true);renderer.render(scene,camI);
  renderer.setScissorTest(false);renderer.setViewport(0,0,host.clientWidth,host.clientHeight);renderer.autoClear=true;ground.visible=gv;if(grid)grid.visible=gr}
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
  if(!tween&&ctl.update())run=true;if(run||dirty){dirty=false;renderer.render(scene,cam);if(inset)drawInset();lab.render(scene,cam)}}
 requestAnimationFrame(loop);

 Object.assign(kit,{show,setTheme,view,resize,setRoom(v){room=v;if(cur)show(cur.fig,{...cur.o,anim:false,keepView:true})},setLabels(v){showLab=v;if(cur)show(cur.fig,{...cur.o,anim:false,keepView:true})},
  resetView(){kit._viewSet=false;kit._userZoom=false},lock(v){locked=!!v;ctl.enabled=!locked},getView(){const v=cam.position.clone().sub(ctl.target);return [Math.atan2(v.x,v.z)*180/Math.PI,Math.asin(Math.max(-1,Math.min(1,v.y/v.length())))*180/Math.PI,cam===camO?1:0].map(x=>+x.toFixed(1))},setInset(r){inset=r;dirty=true},spin(v){ctl.autoRotate=!!v;ctl.autoRotateSpeed=1.1;dirty=true},shot(){renderer.render(scene,cam);return renderer.domElement.toDataURL('image/png')},canvas:renderer.domElement});Object.defineProperty(kit,'cam',{get:()=>cam});return kit}
