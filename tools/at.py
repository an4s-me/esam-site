# at.py out.png "selector" size[,size…] [--name x] [--page stars/] [--dy -80] [--cols n] [--w 480] : the real screen with one part scrolled into view
import argparse,math
from playwright.sync_api import sync_playwright
from PIL import Image
a=argparse.ArgumentParser(); a.add_argument('out'); a.add_argument('sel'); a.add_argument('sizes'); a.add_argument('--name',default=''); a.add_argument('--page',default=''); a.add_argument('--dy',type=int,default=-70); a.add_argument('--cols',type=int,default=2); a.add_argument('--w',type=int,default=700); a.add_argument('--wait',type=int,default=2600); a.add_argument('--js'); o=a.parse_args(); F=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader'])
    for s in o.sizes.split(','):
        t=s.endswith('t'); w,h=map(int,s.rstrip('t').split('x')); c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=2 if w<1000 else 1,has_touch=t,is_mobile=t)
        if o.name: c.add_init_script("try{localStorage.setItem('esam-site-name-v1',JSON.stringify('%s'))}catch(e){}"%o.name)
        g=c.new_page(); g.on('pageerror',lambda e:print('ERR',e)); g.goto('http://127.0.0.1:4200/'+o.page); g.wait_for_timeout(1200)
        g.evaluate("([s,d])=>{const e=document.querySelector(s);const y=e.getBoundingClientRect().top+scrollY;const f=scrollY;return new Promise(r=>{let i=0;const k=()=>{i++;scrollTo(0,f+(y+d-f)*i/12);i<12?setTimeout(k,50):r()};k()})}",[o.sel,o.dy]); 
        if o.js: print('JS',g.evaluate(o.js))
        g.wait_for_timeout(o.wait); g.screenshot(path='/tmp/at.png'); f=Image.open('/tmp/at.png').convert('RGB'); F.append(f.resize((o.w,round(f.height*o.w/f.width)),Image.LANCZOS)); c.close()
    b.close()
rows=[F[i:i+o.cols] for i in range(0,len(F),o.cols)]; H=sum(max(f.height for f in r)+6 for r in rows); im=Image.new('RGB',(o.cols*(o.w+6),H),'#f07'); y=0
for r in rows:
    for i,f in enumerate(r): im.paste(f,(i*(o.w+6),y))
    y+=max(f.height for f in r)+6
im.save(o.out); print(im.size)
