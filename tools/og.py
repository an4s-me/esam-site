# share pictures (1200x630), taken from the site itself: og.py base outdir
import sys,os
from playwright.sync_api import sync_playwright
from PIL import Image
base,out=sys.argv[1].rstrip('/')+'/',sys.argv[2]; os.makedirs(out,exist_ok=True)
CSS={'home':"""
 .nav>*:not(.brand),.nav::before,.nav::after,.ctas,.namer,.pen-btn,.tabs,.sub,.pl,.nm-space,.toast,.skip{display:none!important}
 .nav{display:none!important}
 .hero{min-height:630px!important;height:630px!important;padding-top:0!important;grid-template-columns:560px minmax(0,1fr)!important;column-gap:10px!important}
 .copy{align-self:center!important;padding:0!important}.copy h1 svg{width:430px!important}.hero .copy .nick{font-size:24px!important;padding:9px 24px 9px 18px!important;margin-top:22px!important}.hero .slogan{font-size:58px!important;line-height:1.3!important;margin-top:30px!important}
 .orr.has-fig{height:612px!important;min-height:0!important;align-self:end!important}
""",'page':"""
 .nav>*:not(.brand),.tabs,.phero .ctas,.toast,.skip{display:none!important}
 .nav{background:none!important;border:0!important;backdrop-filter:none!important;box-shadow:none!important}.nav::before,.nav::after{display:none!important}
 .phero,.phero.has-pop{min-height:630px!important;height:630px!important;padding-top:150px!important;padding-bottom:88px!important;box-sizing:border-box}.phero::after{display:none!important}
 .phero h1{font-size:118px!important}.phero .lede{margin-top:34px!important;font-size:31px!important;max-width:22em!important;line-height:1.6!important}
"""}
R=['home','stars','results','honor','lessons','booklets','about','contact','privacy']
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader'])
    for r in R:
        c=b.new_context(viewport={'width':1200,'height':630},reduced_motion='reduce'); g=c.new_page(); g.on('pageerror',lambda e:print(r,'ERR',e))
        g.goto(base+('' if r=='home' else r+'/')); g.add_style_tag(content=CSS['home' if r=='home' else 'page']); g.wait_for_timeout(500); g.set_viewport_size({'width':1180,'height':630}); g.wait_for_timeout(500); g.set_viewport_size({'width':1200,'height':630}); g.wait_for_timeout(2200)
        g.screenshot(path='/tmp/og.png'); c.close(); im=Image.open('/tmp/og.png').convert('RGB'); im.save(f'{out}/{r}.jpg',quality=86,optimize=True,progressive=True); print(r,im.size,os.path.getsize(f'{out}/{r}.jpg')//1024,'KB')
    b.close()
