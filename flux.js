/* خطوط الفيض: خطوط مجال الساق المغناطيسية، وقطبا الملف اللذان يصنعهما تياره.
   الاصطلاح نفسه الذي يحسب به محلّل الدائرة: التيار الموجب في الملف يولّد فيضاً نحو محوره الموجب، فالوجه الموجب قطب شمالي. */
const FLX=(()=>{if(typeof B3==='undefined'||!B3.api)return null;const A=B3.api,T=window.THREE;let on=false,lite=null;const PI=Math.PI,Z=-.16;
 const light=()=>typeof SKN!=='undefined'&&SKN.light?SKN.light():true;
 const lineM=()=>new T.MeshBasicMaterial({color:new T.Color(light()?0x1c5fae:0x8fd0ff).convertSRGBToLinear(),transparent:true,opacity:light()?.62:.75,depthWrite:false});
 /* مجال قطبين ±q عند ±a على المحور: يكفي لإظهار شكل الخطوط من الشمالي إلى الجنوبي */
 const a=.74,F=(x,y)=>{const d1=Math.pow((x-a)**2+y*y,1.5)+1e-6,d2=Math.pow((x+a)**2+y*y,1.5)+1e-6,fx=(x-a)/d1-(x+a)/d2,fy=y/d1-y/d2,m=Math.hypot(fx,fy)||1;return [fx/m,fy/m]};
 function path(th){const P=[],r=.16;let x=a+r*Math.cos(th),y=r*Math.sin(th);for(let i=0;i<420;i++){P.push([x,y]);const f=F(x,y),h=.045,g=F(x+f[0]*h/2,y+f[1]*h/2);x+=g[0]*h;y+=g[1]*h;if(Math.hypot(x+a,y)<.16)break;if(Math.hypot(x,y)>3.4)break}return P}
 function tube(P,pl,m,g){const v=P.filter((_,i)=>i%6===0||i===P.length-1).map(([x,y])=>pl==='h'?new T.Vector3(x,0,y):new T.Vector3(x,y,0));if(v.length<3)return;const c=new T.CatmullRomCurve3(v),t=new T.Mesh(new T.TubeGeometry(c,Math.min(70,v.length*2),.013,5),m);t.raycast=()=>{};t.renderOrder=2;g.add(t);
  const k=new T.Mesh(cone,m),u=.5,q=c.getPoint(u),d=c.getTangent(u);k.position.copy(q);k.quaternion.setFromUnitVectors(UP,d.normalize());k.raycast=()=>{};k.renderOrder=2;g.add(k)}
 let cone,UP,mat;
 function magLines(p){const g=new T.Group();g.position.y=.2;const n=Math.round(3+1.5*p.B);for(let i=0;i<n;i++){const th=.3+(PI-.75)*i/(n-1||1);for(const s of[1,-1]){const P=path(s*th);tube(P,'h',mat,g);if(s>0&&i%2===0)tube(P,'v',mat,g)}}g.userData.flx=1;p.g.add(g);p.fxG=g;p.fxB=p.B}
 function letter(l){const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');x.beginPath();x.arc(48,48,44,0,7);x.fillStyle=l==='N'?'#c81e2b':'#1746a2';x.fill();x.lineWidth=5;x.strokeStyle='#fff';x.stroke();x.fillStyle='#fff';x.font='700 58px "Space Grotesk",Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(l,48,52);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t}
 const TX={};
 function coil(p){const g=new T.Group(),mk=s=>{const q=new T.Sprite(new T.SpriteMaterial({map:TX.N,transparent:true,depthTest:false}));q.scale.set(.42,.42,1);q.position.set(s*.98,1.22,Z);q.renderOrder=7;g.add(q);return q};p.fxP=[mk(1),mk(-1)];
  const m=new T.MeshBasicMaterial({color:new T.Color(light()?0x1c5fae:0x8fd0ff).convertSRGBToLinear(),transparent:true,opacity:.9,depthTest:false}),r=new T.Group(),b=new T.Mesh(new T.CylinderGeometry(.03,.03,1.1,8),m),h=new T.Mesh(new T.ConeGeometry(.1,.26,14),m);b.rotation.z=-PI/2;h.rotation.z=-PI/2;h.position.x=.66;r.add(b,h);r.position.set(0,1.28,Z);r.children.forEach(o=>{o.raycast=()=>{};o.renderOrder=6});p.fxA=r;g.add(r);g.visible=false;p.g.add(g);p.fxC=g;p.fxI=0;p.fxS=0}
 const kill=(p,k)=>{const g=p[k];if(!g)return;g.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry!==cone)o.geometry.dispose();if(o.isSprite)o.material.dispose()});p.g.remove(g);p[k]=null};
 const wipe=()=>A.parts.forEach(p=>{kill(p,'fxG');kill(p,'fxC')});
 let tU=0;function tick(t,dt){if(t-tU>600){tU=t;ui()}if(!on||!A.scene)return;if(lite!==light()){lite=light();wipe();if(mat)mat.dispose();mat=lineM()}
  for(const p of A.parts){if(p.t==='mag'){if(!p.fxG||p.fxG.parent!==p.g||p.fxB!==p.B){kill(p,'fxG');magLines(p)}}
   else if(p.t==='ind'){if(!p.fxC||p.fxC.parent!==p.g)coil(p);const i=p.i||0,big=Math.abs(i)>2e-5;if(big){p.fxS=Math.sign(i);p.fxI=1}else p.fxI=Math.max(0,p.fxI-dt*1.6);const v=p.fxI>.02;p.fxC.visible=v&&!A.guess;if(v){const N=p.fxS>0;p.fxP[0].material.map=N?TX.N:TX.S;p.fxP[1].material.map=N?TX.S:TX.N;p.fxP.forEach(q=>q.material.opacity=Math.min(1,p.fxI*1.6));p.fxA.rotation.y=N?0:PI;p.fxA.children[0].material.opacity=Math.min(.9,p.fxI*1.4)}}}}
 function set(v){on=!!v;if(on&&!cone){cone=new T.ConeGeometry(.055,.17,10);UP=new T.Vector3(0,1,0);TX.N=letter('N');TX.S=letter('S')}if(!on)wipe();try{sessionStorage.setItem('lab:flux',on?1:0)}catch(_){}ui()}
 function ui(){const b=document.querySelector('#b3tools [data-s=flux]');const has=A.parts.some(p=>p.t==='mag'||p.t==='ind');if(b){b.hidden=!has;b.setAttribute('aria-pressed',on)}document.querySelectorAll('[data-t=flux]').forEach(e=>{e.textContent=on?'أخفِ خطوط الفيض':'أظهر خطوط الفيض';e.setAttribute('aria-pressed',on)})}
 try{if(sessionStorage.getItem('lab:flux')==='1')set(1)}catch(_){}
 return {set,ui,tick,get on(){return on}}})();
