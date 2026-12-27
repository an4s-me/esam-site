# accessibility rules (axe-core) on every page, phone and desktop, with the overlays open too
import sys,json
from playwright.sync_api import sync_playwright
BASE=sys.argv[1].rstrip('/')+'/'; AX=open('/home/claude/work/lh/node_modules/axe-core/axe.min.js').read(); tot={}
def run(g,tag):
    g.evaluate(AX); r=g.evaluate("axe.run(document,{resultTypes:['violations','incomplete'],runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}})")
    for v in r['violations']:
        for n in v['nodes']: tot.setdefault((v['impact'],v['id'],v['help']),[]).append((tag,n['target'][0] if n['target'] else '',(n.get('failureSummary') or '').split('\n')[1:2]))
    return len(r['violations']),len(r['incomplete'])
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader'])
    for w,h,t in [(390,844,True),(1440,900,False)]:
        c=b.new_context(viewport={'width':w,'height':h},has_touch=t,is_mobile=t,reduced_motion='reduce',locale='ar'); c.add_init_script("sessionStorage.setItem('esam-intro','1')")
        for r in ['','stars/','results/','honor/','lessons/','booklets/','about/','contact/','privacy/','nope/']:
            g=c.new_page(); g.goto(BASE+r); g.wait_for_timeout(700); g.evaluate("(async()=>{for(let y=0;y<document.body.scrollHeight;y+=700){scrollTo(0,y);await new Promise(r=>setTimeout(r,25))}scrollTo(0,0)})()"); g.wait_for_timeout(1500)
            print(w,r or 'home',run(g,f'{w} {r or "home"}'),flush=True)
            if r=='' and t:
                g.click('#tabs [data-act=menu]'); g.wait_for_timeout(500); print('   menu',run(g,'menu')); g.keyboard.press('Escape'); g.wait_for_timeout(500)
                g.fill('#nm-in','زينب'); g.click('#namer button'); g.wait_for_timeout(1200); print('   named',run(g,'named')); g.click('[data-act=card]'); g.wait_for_selector('[data-c=save]:enabled'); print('   card',run(g,'card')); g.keyboard.press('Escape')
            if r=='results/': g.locator('[data-act=view][data-col=results]').first.click(); g.wait_for_timeout(800); print('   viewer',run(g,'viewer'))
            if r=='contact/': g.fill('#rg-name',''); g.click('#rg-send'); g.wait_for_timeout(200); print('   form errors',run(g,'form errors'))
            g.close()
        c.close()
    b.close()
print('---- violations:',len(tot))
for k,v in sorted(tot.items(),key=lambda x:str(x[0])): print(k,len(v),v[:4])
