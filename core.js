/* دفتر المختبر — الإطار المشترك: أدوات الرسم، تسجيل التجارب، الواجهة */
const $=s=>document.querySelector(s),stage=$('#stage');
const fx=(x,d=2)=>Number(x).toFixed(d),clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const N=(type,text)=>({type,text});
let cur,flash=null,chap='c1';
const say=(type,text)=>{flash=N(type,text)};
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
const fit0=p=>p.reduce((a,q)=>a+q.x*q.y,0)/p.reduce((a,q)=>a+q.x*q.x,0);
const eng=(v,u,d=2)=>{const a=Math.abs(v);if(!isFinite(v))return '∞';if(a<1e-13)return '0 '+u;
 const P=[[1e9,'G'],[1e6,'M'],[1e3,'k'],[1,''],[1e-3,'m'],[1e-6,'µ'],[1e-9,'n'],[1e-12,'p']];
 for(const [m,s] of P)if(a>=m*.9995)return fx(v/m,d)+' '+s+u;return v.toExponential(1)+' '+u};
const EX={},ORDER=[];
const CH=[['c1','1 المتسعات'],['c2','2 الحث الكهرومغناطيسي'],['c3','3 التيار المتناوب'],['c4','4 الموجات الكهرومغناطيسية'],['c5','5 البصريات الفيزيائية'],['c6','6 الفيزياء الحديثة'],['c7','7 إلكترونيات الحالة الصلبة'],['c8','8 الأطياف الذرية والليزر'],['c9','9 الفيزياء النووية'],['c0','تمهيد']];
function reg(e){EX[e.id]=e;ORDER.push(e);return e}
/* التفكيك يرفع القطع ويُبقي قيم المتغيرات كما ضبطها المستعمل */
function strip(e){const k={};for(const v of e.vars||[])k[v.k]=e.s[v.k];e.init(false);Object.assign(e.s,k);if(e.reset)e.reset(false)}
/* صانع التجارب: parts = [id, الاسم, مركّبة عند البدء (1/0), ضرورية (1/0)] ، vars فيها v = القيمة الابتدائية */
function mk(d){return reg(Object.assign({touch:'manipulation',hint:'انقر القطعة لإضافتها إلى المنضدة أو رفعها عنها.',parts:[],vars:[],
 init(full){this.s={has:{},rec:[],drag:null,t:0};for(const p of this.parts)this.s.has[p[0]]=full?p[2]!==0:false;for(const v of this.vars)this.s[v.k]=v.v;if(this.setup)this.setup(full)},
 placed(id){return this.s.has[id]},
 part(id){const h=this.s.has;h[id]=!h[id];if(this.onPart)this.onPart(id,h[id])},
 set(k,v){this.s[k]=v;if(this.onSet)this.onSet(k,v)},
 need(){return this.parts.filter(p=>p[3]&&!this.s.has[p[0]]).map(p=>p[1])},
 actions(){const a=this.acts?this.acts():[];
  if(this.record)a.push({t:'سجّل القراءة',pri:!a.length,fn:()=>{const r=this.record();if(typeof r==='string')return say('err',r);this.s.rec.push(r);say('ok','سُجّلت القراءة. غيّر المتغيّر وسجّل من جديد.')}});
  a.push({t:'فكّك التجربة',fn:()=>strip(this)});return a},
 reads(){return []},diag(){return []}},d))}
/* ── أدوات الرسم على المنضدة ── */
/* نص عربي فيه رقم ووحدة: يُرسم من اليمين، والرقم مع وحدته كتلة واحدة، فلا تنقلب ° و cm والأقواس */
const RUN=/[−+-]?[A-Za-z0-9Α-ωϕµΩ](?:[^\u0600-\u06FF<>()،:؛—\u2066\u2069]*[A-Za-z0-9Α-ωϕµΩ°%²³₁₂₃′″])?[°%′]?/g;
const rtlS=h=>h.replace(/<text([^>]*)>([^<]*[\u0600-\u06FF][^<]*)<\/text>/g,(m,a,t)=>/direction=/.test(a)?m:`<text direction="rtl"${a.replace(/text-anchor="(start|end)"/,(_,s)=>`text-anchor="${s==='start'?'end':'start'}"`).replace(/^(?!.*text-anchor)/,' text-anchor="end"')}>${t.replace(RUN,q=>'\u2066'+q+'\u2069')}</text>`);
/* V_R في النص تُرسم R دليلاً سفلياً */
const subS=t=>String(t).replace(/([A-Za-zΑ-ω])_([A-Za-z0-9]+)/g,'$1<tspan dy="3.5" font-size="78%">$2</tspan><tspan dy="-3.5">\u200b</tspan>'),subH=t=>String(t).replace(/([A-Za-zΑ-ω])_([A-Za-z0-9]+)/g,'$1<sub>$2</sub>');
/* الشيء نفسه لنص HTML: كل مقطع لاتيني أو رياضي كتلة واحدة، مع أقواسه إن كانت متوازنة، والدليل السفلي <sub> */
const niceH=h=>String(h).split(/(<[^>]*>)/).map(t=>t[0]==='<'||!/[\u0600-\u06FF]/.test(t)&&!/_/.test(t)?t:subH(t.replace(/[^\u0600-\u06FF<>،؛:—\u2066\u2069]+/g,q=>{let a=0,b=q.length;const bad=()=>{let d=0;for(let i=a;i<b;i++){if(q[i]==='(')d++;else if(q[i]===')'&&--d<0)return 1}return d?2:0};
 while(a<b&&/[\s.,!?؟»«]/.test(q[a]))a++;while(b>a&&/[\s.,!?؟»«=+−×·]/.test(q[b-1]))b--;for(let k=bad();k&&a<b;k=bad()){if(k===1&&q[b-1]===')')b--;else if(k===2&&q[a]==='(')a++;else return q;while(a<b&&/\s/.test(q[a]))a++;while(b>a&&/[\s.]/.test(q[b-1]))b--}
 return /[A-Za-z0-9Α-ω]/.test(q.slice(a,b))?q.slice(0,a)+'\u2066'+q.slice(a,b)+'\u2069'+q.slice(b):q}))).join('');
const Tx=(x,y,t,c='lbl sm',a='middle')=>`<text class="${c}" x="${x}" y="${y}" text-anchor="${a}">${subS(t)}</text>`;
const Ph=(d,c='ink')=>`<path class="${c}" d="${d}"/>`;
const rot=(x,y,a,h)=>`<g transform="rotate(${a} ${x} ${y})">${h}</g>`;
const dotS=(x,y,r=4)=>`<circle class="dot" cx="${x}" cy="${y}" r="${r}"/>`;
const resS=(x,y)=>Ph(`M${x-30} ${y}h10l4 -9 8 18 8 -18 8 18 8 -18 4 9h10`);
const coilS=(x,y,n=5)=>{let d=`M${x-30} ${y}h${30-n*6}`;for(let i=0;i<n;i++)d+='a6 9 0 0 1 12 0';return Ph(d+`h${30-n*6}`)};
const capS=(x,y)=>Ph(`M${x-30} ${y}h25M${x+5} ${y}h25M${x-5} ${y-16}v32M${x+5} ${y-16}v32`);
const batS=(x,y)=>Ph(`M${x-30} ${y}h24M${x+6} ${y}h24M${x+6} ${y-18}v36`)+Ph(`M${x-6} ${y-9}v18`,'ink thick');
const acS=(x,y)=>Ph(`M${x-30} ${y}h12M${x+18} ${y}h12`)+`<circle class="ink fillc" cx="${x}" cy="${y}" r="18"/>`+Ph(`M${x-10} ${y}q5 -12 10 0t10 0`,'ink thin');
const swS=(x,y,on)=>Ph(`M${x-30} ${y}h14M${x+16} ${y}h14M${x-16} ${y}L${on?x+16:x+12} ${on?y:y-18}`)+dotS(x-16,y,3.5)+dotS(x+16,y,3.5);
const circS=(x,y,ch)=>Ph(`M${x-30} ${y}h12M${x+18} ${y}h12`)+`<circle class="ink fillc" cx="${x}" cy="${y}" r="18"/>`+`<text class="sym" x="${x}" y="${y+6}" text-anchor="middle">${ch}</text>`;
const gauge=(x,y,name,val,max,txt)=>{const a=clamp(val/max,-1.08,1.08)*55*Math.PI/180;
 return `<rect class="ink fillc" x="${x-50}" y="${y-44}" width="100" height="80" rx="4"/>`+Ph(`M${x-34} ${y-14}A42 42 0 0 1 ${x+34} ${y-14}`,'ink thin')+Ph(`M${x} ${y-38}v6`,'ink thin')
  +Ph(`M${x} ${y+4}L${fx(x+40*Math.sin(a),1)} ${fx(y+4-40*Math.cos(a),1)}`,'needle')+dotS(x,y+4,3)+Tx(x,y+28,txt,'mono')+Tx(x,y-51,name)};
const lampS=(x,y,b,name)=>`<circle cx="${x}" cy="${y}" r="27" fill="var(--hi)" opacity="${fx(clamp(b,0,1),2)}"/><circle class="ink fillc" cx="${x}" cy="${y}" r="13"/>`+Ph(`M${x-9} ${y-9}l18 18M${x+9} ${y-9}l-18 18`,'ink thin')+(name?Tx(x,y-33,name):'');
const wave=(f,x,y,w,h,c='ink thin',n=200)=>{let p='';for(let i=0;i<=n;i++)p+=fx(x+w*i/n,1)+','+fx(y-h*clamp(f(i/n),-1.15,1.15),1)+' ';return `<polyline class="${c}" fill="none" points="${p}"/>`};
const scope=(x,y,w,h,title)=>`<rect class="ink thin fillc" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>`+Ph(`M${x} ${y+h/2}h${w}`,'ghost')+Tx(x+w/2,y-6,title);
const arrowS=(x1,y1,x2,y2,c='ink')=>{const a=Math.atan2(y2-y1,x2-x1),h=9;return Ph(`M${fx(x1,1)} ${fx(y1,1)}L${fx(x2,1)} ${fx(y2,1)}M${fx(x2-h*Math.cos(a-.45),1)} ${fx(y2-h*Math.sin(a-.45),1)}L${fx(x2,1)} ${fx(y2,1)}L${fx(x2-h*Math.cos(a+.45),1)} ${fx(y2-h*Math.sin(a+.45),1)}`,c)};
function nmRGB(l){let r=0,g=0,b=0;if(l<380||l>780)return [0,0,0];
 if(l<440){r=(440-l)/60;b=1}else if(l<490){g=(l-440)/50;b=1}else if(l<510){g=1;b=(510-l)/20}else if(l<580){r=(l-510)/70;g=1}else if(l<645){r=1;g=(645-l)/65}else r=1;
 const k=l<420?.3+.7*(l-380)/40:l>700?.3+.7*(780-l)/80:1;return [r*k,g*k,b*k]}
const rgb=(c,i=1)=>`rgb(${c.map(v=>Math.round(255*clamp(v*i,0,1))).join(',')})`;
const pushH=(H,t,v,T)=>{H.push([t,v]);while(H.length&&H[0][0]<t-T)H.shift()};
/* ── الرسم البياني ── */
function plotSVG(p){const W=360,H=230,l=50,r=12,t=12,b=42,pts=p.pts||[];
 let x0,x1;if(p.xr)[x0,x1]=p.xr;else{x0=0;x1=Math.max(p.x0||1,...pts.map(q=>q.x))*1.15}
 const cs=(p.curves||(p.line?[x=>p.line.k*x+p.line.b]:[])).map(c=>Array.isArray(c)?c:[c,'pl']);
 const S=cs.map(([f,c])=>({c,d:Array.from({length:201},(_,i)=>{const x=x0+(x1-x0)*i/200;return [x,f(x)]})})).concat(p.series||[]);
 let y0,y1;if(p.yr)[y0,y1]=p.yr;else{const ys=[p.y0||0,...pts.map(q=>q.y)];for(const s of S)for(const q of s.d)if(isFinite(q[1]))ys.push(q[1]);y1=Math.max(...ys,1e-12)*1.12;y0=Math.min(0,...ys)*1.12}
 if(!(y1>y0))y1=y0+1;
 const X=x=>l+(x-x0)/(x1-x0)*(W-l-r),Y=y=>H-b-(y-y0)/(y1-y0)*(H-t-b);
 const nf=v=>{const a=+v.toPrecision(2);return a&&(Math.abs(a)>=1e4||Math.abs(a)<1e-2)?a.toExponential(0).replace('e+','e'):a};
 let o=`<defs><clipPath id="pc"><rect x="${l}" y="${t}" width="${W-l-r}" height="${H-t-b}"/></clipPath></defs>`;
 for(let i=0;i<=4;i++){const gx=x0+(x1-x0)*i/4,gy=y0+(y1-y0)*i/4;
  o+=`<line class="pg" x1="${X(gx)}" y1="${t}" x2="${X(gx)}" y2="${H-b}"/><line class="pg" x1="${l}" y1="${Y(gy)}" x2="${W-r}" y2="${Y(gy)}"/><text class="pn" x="${X(gx)}" y="${H-b+14}" text-anchor="middle">${nf(gx)}</text><text class="pn" x="${l-6}" y="${Y(gy)+4}" text-anchor="end">${nf(gy)}</text>`}
 o+=`<path class="pa" d="M${l} ${t}V${H-b}H${W-r}"/>`;
 if(y0<0)o+=`<line class="pa" style="stroke-width:1" x1="${l}" y1="${Y(0)}" x2="${W-r}" y2="${Y(0)}"/>`;
 if(x0<0)o+=`<line class="pa" style="stroke-width:1" x1="${X(0)}" y1="${t}" x2="${X(0)}" y2="${H-b}"/>`;
 const yc=y=>clamp(y,y0-(y1-y0),y1+(y1-y0));
 for(const s of S){let d='',pen=0;for(const q of s.d){if(!isFinite(q[1])){pen=0;continue}d+=(pen?'L':'M')+fx(X(q[0]),1)+' '+fx(Y(yc(q[1])),1);pen=1}if(d)o+=`<path class="${s.c||'ps'}" fill="none" d="${d}" clip-path="url(#pc)"/>`}
 for(const q of pts){const x=X(q.x),y=Y(q.y);o+=`<path class="pp" d="M${x-4} ${y-4}l8 8M${x+4} ${y-4}l-8 8"/>`}
 if(p.mark&&isFinite(p.mark[1]))o+=`<circle class="pm" cx="${fx(X(clamp(p.mark[0],x0,x1)),1)}" cy="${fx(Y(clamp(p.mark[1],y0,y1)),1)}" r="4.5"/>`;
 const my=(t+H-b)/2;
 return o+`<text class="ptx" x="${(l+W-r)/2}" y="${H-8}" text-anchor="middle">${p.xl}</text><text class="ptx" x="11" y="${my}" text-anchor="middle" transform="rotate(-90 11 ${my})">${p.yl}</text>`}
/* ── الواجهة ── */
const MARK={err:'✗',warn:'!',ok:'✓',info:'·'};
const missing=()=>cur.need?cur.need():[];
function drawStage(){const m=missing();
 if(!m.length)return cur.draw();
 let o=Ph('M120 400H680','ink')+Tx(400,150,'المنضدة فارغة أو ناقصة','lbl')+Tx(400,180,'أضف من صندوق القطع:','lbl sm pencil');
 cur.parts.forEach((p,i)=>{const x=400+(i-(cur.parts.length-1)/2)*118,ok=cur.s.has[p[0]];o+=`<rect class="${ok?'ink fillc':'ghost'}" x="${x-54}" y="230" width="108" height="46" rx="6"/>`+Tx(x,258,p[1],ok?'lbl sm':'lbl sm pencil')});
 return o}
function reads(){const m=missing(),R=m.length?[]:cur.reads();$('#reads').innerHTML=R.map(([l,v])=>`<div><dt>${subH(l)}</dt><dd>${v}</dd></div>`).join('')||'<div><dt>لا قراءات قبل اكتمال التركيب</dt><dd>—</dd></div>';
 const p=$('#rpin');if(p){const k=cur.pin||[];p.innerHTML=k.map(i=>R[i]).concat(R.filter((_,i)=>!k.includes(i))).filter(Boolean).map(([l,v])=>`<span><i>${subH(l)}</i><b>${v}</b></span>`).join('')}}
function notes(){const m=missing(),L=[...(flash?[{...flash,fl:1}]:[]),...(m.length?[N('info','ينقص التركيب: '+m.join('، ')+'.')]:cur.diag())];
 $('#notes').innerHTML=L.map(n=>`<li class="${n.type}${n.fl?' fl':''}"><b>${MARK[n.type]}</b><span>${niceH(n.text)}</span></li>`).join('')}
function plot(){const p=cur.plot();$('#plot').innerHTML=rtlS(plotSVG(p));$('#cap').innerHTML=niceH((p.line?'الخط المتقطع: القانون. العلامات الصفراء: قراءاتك. ':'')+p.cap);$('#ptitle').textContent=p.title}
function syncVars(){for(const v of cur.vars){const el=$('#v-'+v.k);if(!el)continue;
 if(v.type==='check')el.checked=!!cur.s[v.k];else el.value=cur.s[v.k];
 const out=$('#o-'+v.k);if(out)out.textContent=(d=>{const x=+cur.s[v.k];return Math.abs(x-+x.toFixed(d))>1e-9?String(+x.toFixed(v.unit==='°'?2:4)):fx(x,d)})(v.d==null?1:v.d)+' '+v.unit}}
function acts(){$('#acts').innerHTML=cur.actions().map((a,i)=>`<button class="btn${a.pri?' pri':''}" data-a="${i}">${a.t}</button>`).join('')}
function refresh(){stage.innerHTML=rtlS(drawStage());syncVars();reads();notes();plot()}
/* قانونان في سطرين: خلط العربي بين معادلتين في سطر واحد يقلب الأقواس */
const lawH=t=>t.split('،').map(p=>`<span class="ll" dir="auto">${window.FX?FX(p.trim()):p.trim()}</span>`).join('');
function ui(){
 $('#chaps').innerHTML=CH.map(c=>`<button class="tab" data-c="${c[0]}" aria-pressed="${c[0]===chap}">${c[1]}</button>`).join('');
 $('#exps').innerHTML=ORDER.filter(e=>e.ch===chap).map(e=>`<button class="chip" data-e="${e.id}" aria-pressed="${e===cur}">${e.name}</button>`).join('');
 $('#ename').textContent=cur.name;$('#goal').textContent=cur.goal;$('#law').innerHTML=lawH(cur.law);$('#trayhint').textContent=cur.hint;
 stage.style.touchAction=cur.touch;
 $('#tray').innerHTML=cur.parts.map(([id,n])=>`<button class="part${cur.placed(id)?' placed':''}${cur.s.sel===id?' sel':''}" data-p="${id}">${n}</button>`).join('');
 $('#vars').innerHTML=cur.vars.map(v=>v.type==='check'?`<label class="var chk" for="v-${v.k}"><input type="checkbox" id="v-${v.k}" data-k="${v.k}"><span>${v.label}</span></label>`
  :v.type==='select'?`<label class="var" for="v-${v.k}"><span>${v.label}</span><select id="v-${v.k}" data-k="${v.k}">${v.opts.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')}</select></label>`
  :`<label class="var" for="v-${v.k}"><span>${v.label}</span><output id="o-${v.k}"></output><input type="range" id="v-${v.k}" data-k="${v.k}" min="${v.min}" max="${v.max}" step="${v.step}"></label>`).join('')||'<p class="hint">لا متغيرات في هذه التجربة.</p>';
 acts();refresh()}
function go(id){const e=EX[id];if(!e)return;cur=e;chap=e.ch;flash=null;try{if(location.hash!=='#'+id)history.replaceState(history.state,'','#'+id)}catch(_){}ui()
 /* بعد اختيار تجربة: ننزل إليها حتى يظهر اسمها وجهازها وأزرارها في شاشة واحدة */
 if(go.k){const b=document.querySelector('#nb .bhead'),n=document.getElementById('nb');if(b&&n&&!n.hidden)requestAnimationFrame(()=>b.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'}))}go.k=1}
const svgPt=e=>{const p=stage.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(stage.getScreenCTM().inverse())};
/* كتابة القيمة بالأرقام: نقرة على الرقم نفسه تفتح خانة، والأرقام العربية مقبولة */
function numEdit(out,val,min,max,cb){if(!out||out.querySelector('input'))return;const old=out.innerHTML,i=document.createElement('input');i.className='numin';i.inputMode='decimal';i.value=val;i.title='من '+min+' إلى '+max;i.setAttribute('aria-label','اكتب القيمة، من '+min+' إلى '+max);out.textContent='';out.appendChild(i);i.focus();i.select();let done=false;
 const end=ok=>{if(done)return;done=true;const v=parseFloat(i.value.replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[٫،,]/g,'.').replace('−','-'));out.innerHTML=old;if(ok&&isFinite(v))cb(clamp(v,min,max),v<min||v>max)};
 i.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')end(true);else if(e.key==='Escape')end(false)});i.addEventListener('input',e=>e.stopPropagation());i.addEventListener('change',e=>e.stopPropagation());i.addEventListener('blur',()=>end(true))}
/* قيم كل محاكاة تبقى مع التبويب: التحديث لا يصفّر ما ضبطه الطالب */
const NK='lab:nb:',plain=s=>{const o={};for(const k in s){const v=s[k];if(k==='drag'||typeof v==='function'||v&&typeof v==='object'&&!Array.isArray(v)&&Object.getPrototypeOf(v)!==Object.prototype)continue;o[k]=v}return o};let nbJ='';
function saveNb(){if(!cur||document.getElementById('nb').hidden)return;try{const j=JSON.stringify(plain(cur.s));if(j!==nbJ){nbJ=j;sessionStorage.setItem(NK+cur.id,j)}}catch(_){}}
function bringNb(){for(const x of ORDER){let o=null;try{o=JSON.parse(sessionStorage.getItem(NK+x.id)||'null')}catch(_){}if(!o)continue;for(const k in o){const a=x.s[k],b=o[k];if(a===undefined||b===null&&a!==null||typeof a!==typeof b||Array.isArray(a)!==Array.isArray(b)||typeof b==='number'&&!isFinite(b))continue;x.s[k]=a&&typeof a==='object'&&!Array.isArray(a)?Object.assign(a,b):b}
 try{if(!(x.need&&x.need().length)){x.draw();x.reads();x.diag();x.plot()}}catch(_){x.init(true)}}}
function boot(){
 $('#vars').addEventListener('click',e=>{const o=e.target.closest('output');if(!o)return;e.preventDefault();const k=o.id.slice(2),v=cur.vars.find(q=>q.k===k);if(!v||v.type)return;numEdit(o,+(+cur.s[k]).toFixed(4),v.min,v.max,(x,cut)=>{flash=null;cur.set(k,x);if(cut)say('info','القيمة خارج مدى هذه التجربة ('+v.min+' إلى '+v.max+' '+v.unit+')، فأُخذت أقرب قيمة ممكنة.');acts();refresh()})});
 $('#chaps').addEventListener('click',e=>{const b=e.target.closest('.tab');if(!b)return;const f=ORDER.find(x=>x.ch===b.dataset.c);if(f)go(f.id)});
 $('#exps').addEventListener('click',e=>{const b=e.target.closest('.chip');if(b)go(b.dataset.e)});
 $('#tray').addEventListener('click',e=>{const b=e.target.closest('.part');if(!b)return;flash=null;cur.part(b.dataset.p);ui()});
 $('#acts').addEventListener('click',e=>{const b=e.target.closest('.btn');if(!b)return;flash=null;cur.actions()[+b.dataset.a].fn();ui()});
 $('#vars').addEventListener('input',e=>{const k=e.target.dataset.k;if(!k)return;flash=null;const el=e.target;
  cur.set(k,el.type==='checkbox'?el.checked:el.tagName==='SELECT'&&isNaN(+el.value)?el.value:+el.value);acts();refresh()});
 stage.addEventListener('click',e=>{if(!cur.click||missing().length)return;flash=null;cur.click(e);ui()});
 stage.addEventListener('pointerdown',e=>{if(!cur.pointer||missing().length)return;cur.pointer('down',svgPt(e));if(cur.s.drag){try{stage.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()}});
 stage.addEventListener('pointermove',e=>{if(cur.pointer&&cur.s.drag&&cur.pointer('move',svgPt(e)))refresh()});
 const up=e=>{if(cur.pointer&&cur.s.drag){cur.pointer('up',svgPt(e));ui()}};
 stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
 window.addEventListener('hashchange',()=>{const id=location.hash.slice(1);if(EX[id]&&EX[id]!==cur)go(id)});
 let lt=0,fc=0;
 const loop=t=>{const dt=lt?Math.min((t-lt)/1000,.05):0;lt=t;
  if(cur.tick&&!missing().length){cur.tick(dt);stage.innerHTML=rtlS(cur.draw());if(++fc%12===0){reads();notes();if(cur.live)plot()}}
  requestAnimationFrame(loop)};
 ORDER.forEach(x=>x.init(true));bringNb();setInterval(saveNb,900);
 const hot=window.claude&&window.claude.hot,start=d=>{go(EX[location.hash.slice(1)]?location.hash.slice(1):(d&&EX[d.exp]?d.exp:ORDER.find(x=>x.ch==='c1').id));requestAnimationFrame(loop)};
 if(hot&&hot.snapshot)hot.snapshot(()=>({exp:cur.id}));
 if(hot&&hot.ready)hot.ready(start);else start((hot&&hot.data)||{})}
