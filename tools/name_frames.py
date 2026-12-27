import sys
from playwright.sync_api import sync_playwright
name=sys.argv[1]; w,h=map(int,sys.argv[2].split('x')); out=sys.argv[3]; times=[int(x) for x in sys.argv[4].split(',')]; touch=len(sys.argv)>5
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']); c=b.new_context(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch,device_scale_factor=2 if touch else 1)
    g=c.new_page(); g.on('pageerror',lambda e:print('PAGE ERROR',e)); g.goto('http://127.0.0.1:4200/'); g.wait_for_timeout(5000)
    g.fill('#nm-in',name); g.click('#namer button'); t=0; F=[]
    for i,x in enumerate(times): g.wait_for_timeout(max(0,x-t)); t=x; g.screenshot(path=f'/tmp/nf{i}.png'); F.append(Image.open(f'/tmp/nf{i}.png').convert('RGB'))
    k=.62 if not touch else .5; F=[f.resize((int(f.width*k),int(f.height*k)),Image.LANCZOS) for f in F]
    n=min(3,len(F)) if not touch else len(F); R=(len(F)+n-1)//n; o=Image.new('RGB',(n*(F[0].width+6),R*(F[0].height+6)),(255,0,120))
    for i,f in enumerate(F): o.paste(f,((i%n)*(f.width+6),(i//n)*(f.height+6)))
    o.save(out); print(o.size, g.evaluate("localStorage.getItem('esam-site-name-v1')")); b.close()
