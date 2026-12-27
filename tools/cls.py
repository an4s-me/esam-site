# what moves while a page loads (layout shifts), with the fonts and scripts arriving late like on a phone: cls.py base path WxH
import sys
from playwright.sync_api import sync_playwright
base=sys.argv[1].rstrip('/')
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader'])
    for path in sys.argv[2].split(','):
        for sz in sys.argv[3].split(','):
            w,h=map(int,sz.split('x')); c=b.new_context(viewport={'width':w,'height':h},has_touch=w<1000,is_mobile=w<1000,device_scale_factor=1.75 if w<1000 else 1); g=c.new_page(); s=c.new_cdp_session(g); s.send('Network.enable'); s.send('Network.emulateNetworkConditions',{'offline':False,'latency':150,'downloadThroughput':200000,'uploadThroughput':90000}); s.send('Emulation.setCPUThrottlingRate',{'rate':4})
            g.add_init_script("""window.__s=[];new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)__s.push([+e.value.toFixed(4),Math.round(e.startTime),e.sources.slice(0,4).map(x=>{const n=x.node&&(x.node.nodeType===1?x.node:x.node.parentElement);return (n?n.tagName.toLowerCase()+(n.id?'#'+n.id:'')+(typeof n.className==='string'&&n.className?'.'+n.className.split(' ')[0]:''):'?')+' '+Math.round(x.previousRect.y)+'/'+Math.round(x.previousRect.height)+'→'+Math.round(x.currentRect.y)+'/'+Math.round(x.currentRect.height)}).join(' ; ')])}).observe({type:'layout-shift',buffered:true})""")
            g.goto(base+path); g.wait_for_timeout(6500); r=g.evaluate('__s'); print(path,sz,'CLS',round(sum(x[0] for x in r),4)); [print('    ',x) for x in sorted(r,reverse=True)[:5]]; c.close()
    b.close()
