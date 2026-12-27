# Every word on every page, compared with what is really behind it.
# Two pictures of the still page: as it is, and with all text see-through. A word that does not change is covered;
# a word whose colour is close to the pixels behind it is hard to read (WCAG contrast against the real background).
# readable.py URL --sizes 390x844t,740x360t,1440x900 [--name اسم] [--pages a,b] [--open]
import argparse,sys,io,time,json
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
Image.MAX_IMAGE_PIXELS=None
a=argparse.ArgumentParser(); a.add_argument('base'); a.add_argument('--sizes',default='390x844t'); a.add_argument('--pages',default='/,stars/,results/,honor/,lessons/,booklets/,about/,contact/,privacy/,nothing-here/'); a.add_argument('--name',default=''); a.add_argument('--open',action='store_true'); o=a.parse_args()
WORDS="""()=>{const out=[],w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
 const vis=e=>{for(let x=e;x&&x!==document.body;x=x.parentElement){const c=getComputedStyle(x);if(c.display==='none'||c.visibility==='hidden'||+c.opacity<.05)return 0;if(x.tagName==='DETAILS'&&!x.open&&!e.closest('summary'))return 0;const r=x.getBoundingClientRect();if((c.overflow==='hidden'||c.overflowX==='hidden')&&(r.width<2||r.height<2))return 0;if(c.clip&&c.clip!=='auto'&&c.position==='absolute')return 0}return 1};
 while(n=w.nextNode()){const p=n.parentElement;if(!p||!n.data.trim()||/SCRIPT|STYLE|NOSCRIPT|TEMPLATE|OPTION/.test(p.tagName)||p.closest('svg,.tabs,.nav,[hidden],.nm-rows,.sr'))continue;if(!vis(p))continue;
  const cs=getComputedStyle(p),m=n.data.matchAll(/\\S+/g);let L=-1e9,T0=-1e9,R=1e9,B0=1e9,faded=0;for(let x=p;x&&x!==document.body;x=x.parentElement){const c=getComputedStyle(x);if(/hidden|clip|auto|scroll/.test(c.overflowX+c.overflowY)){const q=x.getBoundingClientRect();if(c.overflowX!=='visible'){L=Math.max(L,q.left);R=Math.min(R,q.right)}if(c.overflowY!=='visible'){T0=Math.max(T0,q.top);B0=Math.min(B0,q.bottom)}}if(x.matches('.gb-box:not(.all),#gb-box'))faded=1}for(const t of m){const r=document.createRange();r.setStart(n,t.index);r.setEnd(n,t.index+t[0].length);
   for(const b of r.getClientRects()){if(b.width<3||b.height<6||b.left<L-1||b.right>R+1||b.top<T0-1||b.bottom>B0-(faded?160:-1))continue;out.push([Math.round(b.left+scrollX),Math.round(b.top+scrollY),Math.round(b.width),Math.round(b.height),t[0],cs.color,parseFloat(cs.fontSize),+cs.fontWeight,(p.closest('section,header,footer,main>div')||{}).className||'',p.tagName.toLowerCase()+(p.className&&typeof p.className==='string'?'.'+p.className.split(' ')[0]:'')])}}}
 return out}"""
OVER="""()=>{const out=[],B=[...document.querySelectorAll('a[href],button,select,input,textarea,.bead,.av')].filter(e=>{const c=getComputedStyle(e);return e.offsetWidth>4&&c.visibility!=='hidden'&&+c.opacity>.3&&!e.closest('[aria-hidden=true],.tabs,.nav,[hidden],.nm-rows,.shelf-row,.orr,.dots,.sheets')}).map(e=>[e,e.getBoundingClientRect()]);
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const p=n.parentElement;if(!p||!n.data.trim()||/SCRIPT|STYLE|NOSCRIPT|OPTION/.test(p.tagName)||p.closest('svg,.tabs,.nav,[hidden],.nm-rows,.sr,.orr,.dots,.shelf-row,.sheets,.gb-box'))continue;const c=getComputedStyle(p);if(c.visibility==='hidden'||!p.offsetWidth)continue;const r=document.createRange();r.selectNodeContents(n);
  for(const t of r.getClientRects()){if(t.width<3)continue;for(const [e,b] of B){if(e.contains(p)||p.contains(e))continue;const ix=Math.min(t.right,b.right)-Math.max(t.left,b.left),iy=Math.min(t.bottom,b.bottom)-Math.max(t.top,b.top);if(ix>5&&iy>Math.max(4,t.height*.2)){const lab=e.closest('label');if(lab&&lab.contains(p))continue;out.push([n.data.trim().slice(0,30),(e.textContent||e.id||e.className).toString().trim().slice(0,30),Math.round(ix),Math.round(iy),Math.round(t.left),Math.round(t.top+scrollY)])}}}}return out}"""
def lum(c):
    c=c/255.; c=np.where(c<=.03928,c/12.92,((c+.055)/1.055)**2.4); return c@np.array([.2126,.7152,.0722])
import re
found={}; T=time.time()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader'])
    for s in o.sizes.split(','):
        t=s.endswith('t'); w,h=map(int,s.rstrip('t').split('x'))
        c=b.new_context(viewport={'width':w,'height':h},has_touch=t,is_mobile=t,reduced_motion='reduce')
        if o.name: c.add_init_script("try{localStorage.setItem('esam-site-name-v1',JSON.stringify('%s'))}catch(e){}"%o.name)
        for r in o.pages.split(','):
            g=c.new_page(); g.goto(o.base.rstrip('/')+'/'+r.lstrip('/')); g.wait_for_timeout(1500)
            g.evaluate("async()=>{for(let y=0;y<document.documentElement.scrollHeight;y+=innerHeight*.8){scrollTo(0,y);await new Promise(r=>setTimeout(r,60))}scrollTo(0,0);await new Promise(r=>setTimeout(r,300))}")
            if o.open: g.evaluate("()=>document.querySelectorAll('details').forEach(d=>d.open=true)"); g.wait_for_timeout(200)
            g.add_style_tag(content='.tabs,.nav,.toast,.skip{visibility:hidden!important}*,*::before,*::after{animation-play-state:paused!important;transition:none!important}')
            g.wait_for_timeout(250); W=g.evaluate(WORDS)
            for z in g.evaluate(OVER): found.setdefault((r,'CONTROL OVER TEXT',z[0],z[1]),[]).append((s,f'{z[2]}x{z[3]}',z[4],z[5],'CONTROL OVER TEXT'))
            A=np.asarray(Image.open(io.BytesIO(g.screenshot(full_page=True))).convert('RGB')).astype(np.int16)
            g.add_style_tag(content='*{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important}::placeholder{color:transparent!important}'); g.wait_for_timeout(200)
            B=np.asarray(Image.open(io.BytesIO(g.screenshot(full_page=True))).convert('RGB')).astype(np.int16); g.close()
            H=min(len(A),len(B))
            for x,y,ww,hh,word,col,fs,fw,sec,el in W:
                x0,y0,x1,y1=(int(k) for k in (max(0,x),max(0,y),min(w,x+ww),min(H,y+hh)))
                if x1-x0<3 or y1-y0<4: continue
                a1=A[y0:y1,x0:x1]; b1=B[y0:y1,x0:x1]; d=np.abs(a1-b1).max(2)
                key=None; seen=(d>28).mean()
                if len(re.sub(r'[^\w]','',word))==0: continue
                if seen<.012: key='COVERED'
                else:
                    # half of the word hidden: compare the ink in four slices
                    n=4 if ww>44 else 0
                    if n:
                        q=[(d[:,i*(x1-x0)//n:(i+1)*(x1-x0)//n]>28).mean() for i in range(n)]
                        if min(q)<.004 and max(q)>.08: key='PARTLY COVERED'
                    if not key:
                        m=[float(v) for v in re.findall(r'[\d.]+',col)][:4]; al=m[3] if len(m)>3 else 1
                        ys,xs=np.nonzero(d>28); bg=b1[ys,xs].astype(float); fg=np.array(m[:3])*al+bg*(1-al)
                        l1,l2=lum(fg),lum(bg); cr=(np.maximum(l1,l2)+.05)/(np.minimum(l1,l2)+.05); v=float(np.percentile(cr,12)); need=3 if fs>=24 or (fs>=18.6 and fw>=700) else 4.5
                        if v<need: key='LOW CONTRAST %.1f<%s'%(v,need)
                if key: found.setdefault((r,key.split(' ')[0]+' '+key.split(' ')[1] if ' ' in key else key,el,sec.split(' ')[0] if sec else ''),[]).append((s,word,x,y,key))
        c.close()
    b.close()
for k,v in sorted(found.items()): print(k[0],'|',k[1],'|',k[2],'|',k[3],'|',len(v),'x',sorted({i[0] for i in v})[:6],'|',' '.join(i[1] for i in v[:5]),v[0][2:4],v[0][4])
print('%.0f s, %d kinds'%(time.time()-T,len(found)))
