# the editable single-file copy: pages by #address, the editing panel with a stand-in for Claude's runtime, saving
import json,re,sys
from playwright.sync_api import sync_playwright
ROOT='/home/claude/work/site/'; IDS={v:k for k,v in json.load(open(ROOT+'src/artifact-ids.json')).items()}; html=open(ROOT+'dist/artifact/index.html',encoding='utf8').read()
STUB="""window.__saved=[];window.claude={use:async n=>n==='user'?{canEdit:async()=>true,isOwner:async()=>true}:n==='artifact'?{publish:async(h,o)=>{__saved.push(h);return{ok:true,version:'t'}},save:async(h,o)=>{__saved.push(h);return{ok:true}},update:async(h,o)=>{__saved.push(h);return{ok:true}}}:n==='assets'?{list:async()=>[],upload:async()=>({id:'x',url:'/_blob/x'}),delete:async()=>1}:null}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader'])
    for ed in (False,True):
        c=b.new_context(viewport={'width':1280,'height':800}); err=[]
        if ed: c.add_init_script(STUB)
        def h(r):
            u=r.request.url
            if '/_blob/' in u:
                f=IDS.get(u.split('/_blob/')[1]); return r.fulfill(path='/home/claude/esam-site/'+f) if f else r.fulfill(status=404)
            if u.split('#')[0]=='http://copy.test/': return r.fulfill(body=html,content_type='text/html; charset=utf-8')
            err.append('REQUEST '+u); return r.abort()
        c.route('**/*',h); g=c.new_page(); g.on('pageerror',lambda e:err.append(str(e))); g.on('console',lambda m:err.append(m.text) if m.type=='error' else None); g.goto('http://copy.test/'); g.wait_for_timeout(2500)
        for r in ['stars','results','honor','lessons','booklets','about','contact','privacy','home']:
            g.evaluate(f"location.hash='{r}'"); g.wait_for_timeout(700); t=g.inner_text('#main h1') if r!='home' else 'home'; bad=g.evaluate("[...document.images].filter(i=>i.complete&&!i.naturalWidth&&i.getAttribute('src')).length"); print(('edit ' if ed else 'view '),r,'|',t.strip(),'| broken pictures',bad)
        print('panel:',g.evaluate("document.documentElement.classList.contains('is-ed')"),'| errors:',err[:4])
        if ed:
            print(g.evaluate("[...document.querySelectorAll('[data-act^=ed]')].filter(e=>e.offsetParent).map(e=>e.dataset.act+':'+e.textContent.trim()).slice(0,12)")); g.screenshot(path='/home/claude/work/qa/ed1.png'); g.evaluate("(document.querySelector('[data-act=ed-toggle]')||document.querySelector('.fab')).click()"); g.wait_for_timeout(700); g.screenshot(path='/home/claude/work/qa/ed2.png'); print('tabs',g.evaluate("[...document.querySelectorAll('.dr-tabs button')].map(x=>x.textContent.trim())"), err[:3])
            for i in range(g.evaluate("document.querySelectorAll('.dr-tabs button').length")): g.evaluate(f"document.querySelectorAll('.dr-tabs button')[{i}].click()"); g.wait_for_timeout(200)
            print('after every tab, errors:',err[:3])
        c.close()
    b.close()
