import sys
from playwright.sync_api import sync_playwright
from PIL import Image
names=sys.argv[2].split(','); out=sys.argv[1]; F=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader'])
    for n in names:
        c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,device_scale_factor=2); c.add_init_script("localStorage.setItem('esam-site-name-v1',JSON.stringify('%s'));sessionStorage.setItem('esam-intro','1')"%n)
        g=c.new_page(); g.on('pageerror',lambda e:print('ERR',e)); g.goto('http://127.0.0.1:4200/'); g.wait_for_timeout(1500)
        g.click('[data-act=card]'); g.wait_for_function("document.querySelector('.card-d .note')&&!document.querySelector('.card-d canvas').matches('.x')&&document.querySelector('.card-d canvas').getContext('2d').getImageData(540,1880,1,1).data[0]>200",timeout=20000); g.wait_for_timeout(500)
        if n==names[0]: g.screenshot(path='/tmp/card_ui.png')
        import base64; u=g.evaluate("document.querySelector('.card-d canvas').toDataURL('image/jpeg',.9)"); open('/tmp/card.jpg','wb').write(base64.b64decode(u.split(',')[1])); F.append(Image.open('/tmp/card.jpg').convert('RGB').resize((432,768),Image.LANCZOS)); c.close()
    b.close()
u=Image.open('/tmp/card_ui.png').convert('RGB'); u=u.resize((355,768),Image.LANCZOS); W=Image.new('RGB',(sum(f.width+6 for f in F)+355,768),'#f07'); x=0
for f in F+[u]: W.paste(f,(x,0)); x+=f.width+6
W.save(out); print(W.size)
