# quick pictures: shot.py out.png url WxH [--dpr n] [--full] [--wait ms] [--js code] [--touch] [--reduce]
import sys,argparse
from playwright.sync_api import sync_playwright
a=argparse.ArgumentParser(); a.add_argument('out'); a.add_argument('url'); a.add_argument('size'); a.add_argument('--dpr',type=float,default=1); a.add_argument('--full',action='store_true'); a.add_argument('--wait',type=int,default=2500); a.add_argument('--js'); a.add_argument('--touch',action='store_true'); a.add_argument('--reduce',action='store_true'); a.add_argument('--after',type=int,default=800); a.add_argument('--nojs',action='store_true'); a.add_argument('--store'); o=a.parse_args()
w,h=map(int,o.size.split('x'))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']); c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=o.dpr,has_touch=o.touch,is_mobile=o.touch,reduced_motion='reduce' if o.reduce else 'no-preference',java_script_enabled=not o.nojs)
    if o.store: c.add_init_script(o.store)
    g=c.new_page(); g.on('pageerror',lambda e:print('PAGE ERROR',e)); g.on('console',lambda m:print('CONSOLE',m.type,m.text) if m.type in('error','warning') else None)
    g.on('requestfailed',lambda r:print('FAILED',r.url)); g.on('response',lambda r:print('HTTP',r.status,r.url) if r.status>=400 else None)
    g.goto(o.url); g.wait_for_timeout(o.wait)
    if o.js: print('JS',g.evaluate(o.js)); g.wait_for_timeout(o.after)
    g.screenshot(path=o.out,full_page=o.full); b.close()
