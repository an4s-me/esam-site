import asyncio,sys,json,time,re
from playwright.async_api import async_playwright
SIZES={ # name:(w,h,touch)
 'fold280':(280,653,1),'p320':(320,568,1),'p344':(344,882,1),'p360':(360,640,1),'p375':(375,667,1),'p390':(390,844,1),'p412':(412,915,1),'p430':(430,932,1),
 'l667':(667,375,1),'l740':(740,360,1),'l844':(844,390,1),'l932':(932,430,1),'t540':(540,720,1),'t600':(600,960,1),'t768':(768,1024,1),'t820':(820,1180,1),'t912':(912,1368,1),
 't1024':(1024,768,1),'t1180':(1180,820,1),'d1280':(1280,720,0),'d1366':(1366,768,0),'d1440':(1440,900,0),'d1536':(1536,730,0),'d1728':(1728,1117,0),'d1920':(1920,1080,0),'d2560':(2560,1440,0),'d3840':(3840,2160,0)}
ROUTES=['home','stars','results','honor','lessons','booklets','about','contact','privacy','nothing-here']
CSS=open('/home/claude/work/font/x_fontsource-variable-readex-pro-6.0.0.tgz/package/index.css').read().replace('./files/','http://127.0.0.1:4100/_f/').replace("'Readex Pro Variable'","'Readex Pro'")
JS=r'''(()=>{const O=[],vw=innerWidth,sy=scrollY;const add=(k,m)=>O.push(k+' | '+m);
const nm=e=>{const f=n=>n.tagName.toLowerCase()+(n.id?'#'+n.id:'')+((n.getAttribute&&n.getAttribute('class'))?'.'+n.getAttribute('class').trim().split(/\s+/).slice(0,2).join('.'):'');let s=f(e),p=e.parentElement;if(p)s=f(p)+'>'+s;return s};
const vis=e=>{for(let n=e;n&&n.nodeType===1;n=n.parentElement){const c=getComputedStyle(n);if(c.display==='none'||c.visibility==='hidden'||+c.opacity<.06)return false;if(n.matches('.sr,[hidden],.vw,.sheet-menu,.toast,noscript'))return false}return true};
if(document.documentElement.scrollWidth>vw+1)add('OVERFLOW-X','page is '+(document.documentElement.scrollWidth-vw)+'px too wide');
const T=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.textContent.trim()?1:2});
const fixed=e=>!!e.closest('.nav,.tabs,.drawer,.fab');
while(w.nextNode()){const n=w.currentNode,e=n.parentElement;if(!e||/^(SCRIPT|STYLE|NOSCRIPT|OPTION|TITLE)$/.test(e.tagName)||!vis(e))continue;const r=document.createRange();r.selectNodeContents(n);const cs=getComputedStyle(e);if(e.closest('details:not([open])')&&!e.closest('summary'))continue;let cl=null;for(let c=e;c&&c!==document.body;c=c.parentElement){const o=getComputedStyle(c);if(o.overflowY!=='visible'||o.overflowX!=='visible'){if(c.matches('#main'))continue;const b=c.getBoundingClientRect();cl=cl?{l:Math.max(cl.l,b.left),r:Math.min(cl.r,b.right),t:Math.max(cl.t,b.top),b:Math.min(cl.b,b.bottom)}:{l:b.left,r:b.right,t:b.top,b:b.bottom}}}const rs=[...r.getClientRects()].filter(b=>b.width>1&&b.height>1&&(!cl||(b.bottom>cl.t+2&&b.top<cl.b-2&&b.right>cl.l+2&&b.left<cl.r-2)));if(!rs.length)continue;T.push({e,t:n.textContent.trim().slice(0,28),rs,cs,fx:fixed(e)})}
const scr=e=>{for(let n=e.parentElement;n&&n!==document.body;n=n.parentElement){const o=getComputedStyle(n).overflowX;if((o==='auto'||o==='scroll')&&n.scrollWidth>n.clientWidth+1)return true;if(n.matches('.nm-row,.strip'))return true}return false};
for(const x of T){const fs=parseFloat(x.cs.fontSize);if(fs<12)add('SMALL-TEXT',fs+'px '+nm(x.e)+' «'+x.t+'»');
 if(!scr(x.e))for(const b of x.rs)if(b.left<-1||b.right>vw+1){add('TEXT-OFF-SCREEN',nm(x.e)+' «'+x.t+'» '+Math.round(b.left)+'..'+Math.round(b.right));break}
 let c=x.e;for(let i=0;i<3&&c;i++,c=c.parentElement){const s=getComputedStyle(c);if((s.overflowX==='hidden'||s.overflowX==='clip')&&c.scrollWidth>c.clientWidth+3&&c.clientWidth>0&&!c.matches('#main,body,html,.nm-row,section,.hero,.phero')){add('TEXT-CLIPPED',nm(c)+' «'+x.t+'» '+(c.scrollWidth-c.clientWidth)+'px');break}}}
// text over text
const R=[];T.forEach((x,i)=>{if(!x.fx&&!scr(x.e))x.rs.forEach(b=>R.push({i,l:b.left,r:b.right,t:b.top,b:b.bottom}))});R.sort((a,b)=>a.t-b.t);
for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length&&R[j].t<R[i].b;j++){if(R[i].i===R[j].i)continue;const A=T[R[i].i],B=T[R[j].i];if(A.e.contains(B.e)&&A.e.tagName!=='P'||B.e.contains(A.e)&&B.e.tagName!=='P'){}const ox=Math.min(R[i].r,R[j].r)-Math.max(R[i].l,R[j].l),oy=Math.min(R[i].b,R[j].b)-Math.max(R[i].t,R[j].t);if(ox>3&&oy>0){const hm=Math.min(R[i].b-R[i].t,R[j].b-R[j].t);if(oy>hm*.3)add('TEXT-OVER-TEXT',Math.round(oy)+'px of '+Math.round(hm)+' '+nm(A.e)+' «'+A.t+'» × '+nm(B.e)+' «'+B.t+'»')}}
// ink over text
document.querySelectorAll('.ink-p').forEach(p=>{const d=p.getAttribute('d');if(!d)return;const L=p.getTotalLength(),m=p.getScreenCTM();if(!m)return;const hit={};const sec=p.closest('section');const loc=T.filter(x=>sec.contains(x.e)&&!x.e.closest('.pll,.sy,.c100,.pen-btn,.nm-rows'));for(let s=0;s<=L;s+=5){const q=p.getPointAtLength(s),x=q.x*m.a+m.e,y=q.y*m.d+m.f;for(const k of loc)for(const b of k.rs){const py=(b.bottom-b.top)*.2;if(x>b.left+1&&x<b.right-1&&y>b.top+py&&y<b.bottom-py)hit[k.t]=(hit[k.t]||0)+5}}for(const k in hit)if(hit[k]>9)add('INK-OVER-TEXT',(sec.dataset.ink||sec.className)+' «'+k+'» '+hit[k]+'px')});
// contrast
const P=s=>{const m=s.match(/rgba?\(([^)]+)\)/);if(!m)return null;const v=m[1].split(/[ ,\/]+/).map(Number);return[v[0],v[1],v[2],v.length>3?v[3]:1]};const lum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
const over=(a,b)=>[0,1,2].map(i=>a[i]*a[3]+b[i]*(1-a[3])).concat(1);
const seen={};for(const x of T){let bg=null,st=[],skip=false;for(let n=x.e;n&&n.nodeType===1;n=n.parentElement){const s=getComputedStyle(n);if(s.backgroundImage!=='none'&&!/sky|radial-gradient\(1/.test(s.backgroundImage)){skip=true;break}const c=P(s.backgroundColor);if(c&&c[3]>0){st.push(c);if(c[3]>=1)break}}if(skip||x.cs.webkitTextStrokeWidth!=='0px')continue;let c=[5,32,70,1];for(const l of st.reverse())c=over(l,c);const f=P(x.cs.color);if(!f)continue;let op=1;for(let n=x.e;n&&n.nodeType===1;n=n.parentElement)op*=+getComputedStyle(n).opacity;const fc=over([f[0],f[1],f[2],f[3]*op],c),a=lum(fc),b=lum(c),k=(Math.max(a,b)+.05)/(Math.min(a,b)+.05),fs=parseFloat(x.cs.fontSize),big=fs>=24||(fs>=18.6&&+x.cs.fontWeight>=700);if(k<(big?3:4.5)){const key=nm(x.e);if(!seen[key]){seen[key]=1;add('CONTRAST',k.toFixed(2)+' '+key+' «'+x.t+'» '+fs+'px')}}}
// touch targets
if(TOUCH)document.querySelectorAll('a[href],button,input,select,textarea,summary,label.find').forEach(e=>{if(!vis(e))return;const b=e.getBoundingClientRect();if(!b.width)return;const cs=getComputedStyle(e);if(cs.display==='inline')return;if(e.closest('.dots'))return;if(b.height<40&&b.width<400||b.width<40)add('TAP<40',Math.round(b.width)+'x'+Math.round(b.height)+' '+nm(e)+' «'+(e.textContent||e.getAttribute('aria-label')||'').trim().slice(0,18)+'»')});
document.querySelectorAll('img').forEach(i=>{if(i.getAttribute('src')&&i.complete&&!i.naturalWidth&&vis(i))add('IMG-BROKEN',i.getAttribute('src'));if(i.naturalWidth&&i.clientWidth&&vis(i)){const cs=getComputedStyle(i);if(cs.objectFit==='fill'){const a=i.naturalWidth/i.naturalHeight,b=i.clientWidth/i.clientHeight;if(Math.abs(a/b-1)>.03)add('IMG-STRETCHED',nm(i)+' '+a.toFixed(2)+' vs '+b.toFixed(2))}if(i.clientWidth*devicePixelRatio>i.naturalWidth*1.35&&i.clientWidth>120)add('IMG-SOFT',nm(i)+' '+i.naturalWidth+' shown at '+Math.round(i.clientWidth*devicePixelRatio))}if(!i.hasAttribute('alt'))add('IMG-NO-ALT',i.getAttribute('src')||'')});
document.querySelectorAll('a,button,input,select,textarea').forEach(e=>{if(!vis(e))return;const n=(e.getAttribute('aria-label')||e.textContent||e.getAttribute('title')||(e.id&&document.querySelector('label[for="'+e.id+'"]')||e.closest('label')||{textContent:''}).textContent||'').trim();if(!n)add('NO-NAME',nm(e))});
const ids={};document.querySelectorAll('[id]').forEach(e=>{if(e.closest('defs'))return;ids[e.id]=(ids[e.id]||0)+1});for(const k in ids)if(ids[k]>1)add('DUP-ID',k);
let lv=0;document.querySelectorAll('#main h1,#main h2,#main h3,#main h4').forEach(h=>{const n=+h.tagName[1];if(lv&&n>lv+1)add('HEADING-SKIP',h.tagName+' «'+h.textContent.trim().slice(0,24)+'» after H'+lv);lv=n});
const h1=document.querySelectorAll('#main h1').length;if(h1!==1)add('H1','count '+h1);
return {h:document.documentElement.scrollHeight,o:[...new Set(O)]}})()'''
async def one(b,base,k,routes,shots,url):
    w,h,t=SIZES[k]; c=await b.new_context(viewport={'width':w,'height':h},locale='ar',has_touch=bool(t),is_mobile=bool(t),device_scale_factor=1)
    await c.add_init_script("try{sessionStorage.setItem('esam-intro','1')}catch(e){};Object.defineProperty(navigator,'deviceMemory',{get:()=>2})")
    await c.route('**/fonts.googleapis.com/**',lambda r: r.fulfill(status=200,content_type='text/css',headers={'access-control-allow-origin':'*'},body=CSS))
    await c.route('**/i.ytimg.com/**',lambda r: r.abort())
    out={}
    pg=await c.new_page(); er=[]
    pg.on('pageerror',lambda e: er.append('JS-ERROR | '+str(e)[:160])); pg.on('console',lambda m: er.append('CONSOLE | '+m.text[:160]) if m.type=='error' and 'ytimg' not in m.text and 'ERR_FAILED' not in m.text else None); pg.on('response',lambda r: er.append(f'HTTP {r.status} | '+r.url[:120]) if r.status>=400 else None)
    for r in routes:
        er.clear(); await pg.goto('about:blank'); await pg.goto(base+url(r),wait_until='load'); await pg.evaluate("document.fonts.ready"); await pg.wait_for_timeout(350)
        H=await pg.evaluate("document.documentElement.scrollHeight"); y=0
        while y<H: await pg.evaluate(f"scrollTo({{top:{y},behavior:'instant'}})"); await pg.wait_for_timeout(45); y+=max(300,int(h*.8))
        await pg.wait_for_timeout(500)
        res=await pg.evaluate(JS.replace('TOUCH',str(t)))
        out[r]={'h':res['h'],'o':er[:6]+res['o']}
        if shots: 
            await pg.evaluate("scrollTo({top:0,behavior:'instant'})"); await pg.wait_for_timeout(250); await pg.screenshot(path=f'{shots}/{k}_{r}.jpg',type='jpeg',quality=72,full_page=True)
    await c.close(); return k,out
async def main(base,sizes,routes,shots,jf,style):
    url=(lambda r:'' if r=='home' else '#'+r) if style=='hash' else (lambda r:'' if r=='home' else r+'/')
    t0=time.time(); res={}
    async with async_playwright() as p:
        b=await p.chromium.launch(); sem=asyncio.Semaphore(3)
        async def go(k):
            async with sem:
                try: kk,o=await one(b,base,k,routes,shots,url); res[kk]=o
                except Exception as e: res[k]={'x':{'h':0,'o':['HARNESS '+str(e)[:200]]}}
        await asyncio.gather(*[go(k) for k in sizes]); await b.close()
    json.dump(res,open(jf,'w'),ensure_ascii=False,indent=0)
    agg={}
    for k in sizes:
        for r,o in res[k].items():
            for x in o['o']: agg.setdefault((r,re.sub(r'\d+(\.\d+)?','#',x)),[]).append((k,x))
    print('time',round(time.time()-t0),'s; distinct findings',len(agg))
    for (r,_),v in sorted(agg.items(),key=lambda z:(z[0][1].split(' |')[0],z[0][0])): print(f"{r:9}{len(v):3}x [{','.join(a for a,_ in v[:7])}{'…' if len(v)>7 else ''}] {v[0][1]}")
if __name__=='__main__':
    import argparse; a=argparse.ArgumentParser(); a.add_argument('base'); a.add_argument('--sizes',default='all'); a.add_argument('--routes',default='all'); a.add_argument('--shots',default=''); a.add_argument('--json',default='/tmp/audit.json'); a.add_argument('--style',default='hash'); z=a.parse_args()
    asyncio.run(main(z.base,list(SIZES) if z.sizes=='all' else z.sizes.split(','),ROUTES if z.routes=='all' else z.routes.split(','),z.shots,z.json,z.style))
