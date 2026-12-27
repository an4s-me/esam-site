import sys,math
from playwright.sync_api import sync_playwright
from PIL import Image
w,h=map(int,sys.argv[1].split('x')); out=sys.argv[2]; cols=int(sys.argv[3]); tw=int(sys.argv[4]); touch=len(sys.argv)>5 and sys.argv[5]=='touch'; name=sys.argv[6] if len(sys.argv)>6 else ''
R=['stars/','results/','honor/','lessons/','booklets/','about/','contact/','privacy/','nothing/']
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']); c=b.new_context(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch,device_scale_factor=2 if touch else 1)
    if name: c.add_init_script("try{localStorage.setItem('esam-site-name-v1',JSON.stringify('%s'))}catch(e){}"%name)
    F=[]
    for r in R:
        g=c.new_page(); g.on('pageerror',lambda e:print(r,'ERR',e)); g.goto('http://127.0.0.1:4200/'+r); g.wait_for_timeout(4300); g.screenshot(path='/tmp/h.png'); g.close(); f=Image.open('/tmp/h.png').convert('RGB'); F.append(f.resize((tw,round(f.height*tw/f.width)),Image.LANCZOS))
    b.close()
n=len(F); H=F[0].height; o=Image.new('RGB',(cols*(tw+6),math.ceil(n/cols)*(H+6)),(255,0,120))
for i,f in enumerate(F): o.paste(f,((i%cols)*(tw+6),(i//cols)*(H+6)))
o.save(out); print(o.size)
