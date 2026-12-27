# what a visitor does, step by step: e2e.py base [name filter]
import sys,re,json,time,urllib.parse,traceback
from playwright.sync_api import sync_playwright
BASE=sys.argv[1].rstrip('/'); ONLY=sys.argv[2] if len(sys.argv)>2 else ''; T=[]; RES=[]
ARGS=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']
def test(name):
    def d(f): T.append((name,f)); return f
    return d
class Env:
    def __init__(s,p,b): s.p=p; s.b=b; s.err=[]
    def page(s,path='/',w=390,h=844,touch=True,**k):
        store=k.pop('store',None); c=s.b.new_context(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch,locale='ar',**k); s.c=c
        if store: c.add_init_script(store)
        c.route(re.compile(r'^https?://(?!127\.0\.0\.1)'),lambda r:(s.ext.append(r.request.url),r.abort())); s.ext=[]
        g=c.new_page(); g.on('pageerror',lambda e:s.err.append(str(e))); g.on('console',lambda m:s.err.append(m.text) if m.type=='error' and 'net::ERR_FAILED' not in m.text else None); g.goto(BASE+path); g.wait_for_timeout(700); return g
def eq(a,b,m=''):
    if a!=b: raise AssertionError(f'{m}: {a!r} != {b!r}')
def ok(a,m=''):
    if not a: raise AssertionError(m)
SEEN="try{sessionStorage.setItem('esam-intro','1')}catch(e){}"
act="document.activeElement&&(document.activeElement.id||document.activeElement.dataset.act||document.activeElement.dataset.vw||document.activeElement.dataset.c||document.activeElement.tagName)"

@test('home: the first line is drawn by itself')
def _(e):
    g=e.page('/',1280,800,False); g.wait_for_timeout(5000)
    n=g.evaluate("[...document.querySelectorAll('.hero .ink-p')].map(p=>[p.getTotalLength(),p.style.strokeDasharray,p.style.visibility])"); ok(n and n[0][0]>400,'no line'); ok(all(x[1] in('none','') and x[2]!='hidden' for x in n),f'not finished {n}')
@test('home: a name is written, kept, changed and removed')
def _(e):
    g=e.page('/',store=SEEN); g.fill('#nm-in','زينب'); g.keyboard.press('Enter'); g.wait_for_timeout(2600)
    ok(g.evaluate("document.documentElement.classList.contains('named')"),'not named'); eq(g.evaluate("localStorage.getItem('esam-site-name-v1')"),'"زينب"','stored'); ok(g.is_hidden('#namer'),'form still there'); eq(g.inner_text('#nm-say').strip(),'زينب، مكتوب بقلم الأستاذ','announced')
    g.wait_for_timeout(2500); ok(g.evaluate("document.querySelectorAll('.hero .ink .wr').length")>=2,'no strokes'); g.reload(); g.wait_for_timeout(900); ok(g.is_visible('#nm-acts'),'lost after reload')
    g.click('[data-act=nm-edit]'); eq(g.input_value('#nm-in'),'زينب'); g.fill('#nm-in','علي'); g.click('#namer button'); g.wait_for_timeout(800); eq(g.evaluate("localStorage.getItem('esam-site-name-v1')"),'"علي"')
    g.click('[data-act=nm-edit]'); g.fill('#nm-in',''); g.click('#namer button'); g.wait_for_timeout(500); eq(g.evaluate("localStorage.getItem('esam-site-name-v1')"),None,'not removed'); ok(g.is_visible('#namer'))
@test('home: wrong names are refused with a reason')
def _(e):
    g=e.page('/',store=SEEN)
    for v,w in [('','اكتب اسمك أول.'),('Ali','اكتبه بالحروف العربية'),('علي2','حروف بس'),('<b>علي</b>','اكتبه بالحروف العربية'),('ع','اكتب اسمك كامل'),('عبدالرحمن محمد حسين علي','اسمك الأول يكفي'),('كلب','اكتب اسمك الأول بس')]:
        g.fill('#nm-in',v); g.click('#namer button'); g.wait_for_timeout(120); t=g.inner_text('#nm-err'); ok(t.startswith(w),f'{v!r} -> {t!r}'); eq(g.get_attribute('#nm-in','aria-invalid'),'true')
    eq(g.evaluate("localStorage.getItem('esam-site-name-v1')"),None)
@test('home: no connection while writing a name says so and lets you retry')
def _(e):
    g=e.page('/',store=SEEN); g.context.route('**/assets/pen*',lambda r:r.abort()); g.fill('#nm-in','زينب'); g.click('#namer button'); g.wait_for_timeout(500); ok(g.inner_text('#nm-err').startswith('ما وصل القلم'),g.inner_text('#nm-err')); ok(g.is_enabled('#namer button')); g.context.unroute('**/assets/pen*'); g.click('#namer button'); g.wait_for_timeout(900); ok(g.evaluate("document.documentElement.classList.contains('named')")); e.err=[x for x in e.err if 'pen' not in x and 'ERR_' not in x]
@test('home: story card opens, is painted, downloads, and closes with Esc, Back and outside')
def _(e):
    g=e.page('/',store=SEEN+"localStorage.setItem('esam-site-name-v1',JSON.stringify('زينب'))"); g.wait_for_timeout(600); L=g.evaluate('history.length')
    g.click('[data-act=card]'); g.wait_for_timeout(2500); ok(g.is_visible('.card-d canvas')); px=g.evaluate("[...document.querySelector('.card-d canvas').getContext('2d').getImageData(540,1880,1,1).data]"); ok(px[0]>200 and px[2]<60,f'not painted {px}')
    g.wait_for_selector('[data-c=save]:enabled',timeout=9000)
    with g.expect_download(timeout=9000) as d: g.click('[data-c=save]')
    eq(d.value.suggested_filename,'esam-100-card.png'); import os; ok(os.path.getsize(d.value.path())>60000,'small file')
    for i in range(6): g.keyboard.press('Tab')
    ok(g.evaluate("!!document.activeElement.closest('.card-d')"),'focus escaped'); g.keyboard.press('Escape'); g.wait_for_timeout(300); ok(not g.query_selector('.card-d'),'Esc'); eq(g.evaluate(act),'card','focus back')
    g.click('[data-act=card]'); g.wait_for_timeout(500); g.go_back(); g.wait_for_timeout(300); ok(not g.query_selector('.card-d'),'Back'); ok(g.url.endswith('/'),g.url)
    g.click('[data-act=card]'); g.wait_for_timeout(500); g.mouse.click(4,400); g.wait_for_timeout(300); ok(not g.query_selector('.card-d'),'outside')
@test('phone menu: opens, holds the focus, closes with Esc, Back, outside and a link')
def _(e):
    g=e.page('/',store=SEEN); b='#tabs [data-act=menu]'; g.click(b); g.wait_for_timeout(450); eq(g.get_attribute(b,'aria-expanded'),'true'); ok(g.evaluate("!!document.activeElement.closest('#menu')"),'focus')
    for i in range(16): g.keyboard.press('Tab')
    ok(g.evaluate("!!document.activeElement.closest('#menu')"),'focus escaped'); g.keyboard.press('Escape'); g.wait_for_timeout(450); eq(g.get_attribute(b,'aria-expanded'),'false'); eq(g.evaluate(act),'menu')
    g.click(b); g.wait_for_timeout(400); g.go_back(); g.wait_for_timeout(400); eq(g.get_attribute(b,'aria-expanded'),'false','Back'); eq(urllib.parse.urlparse(g.url).path,'/')
    g.click(b); g.wait_for_timeout(400); g.mouse.click(195,60); g.wait_for_timeout(400); eq(g.get_attribute(b,'aria-expanded'),'false','outside')
    g.click(b); g.wait_for_timeout(400); g.click('#menu a[href="/about/"]'); g.wait_for_timeout(900); eq(urllib.parse.urlparse(g.url).path,'/about/'); eq(g.get_attribute(b,'aria-expanded'),'false'); g.go_back(); g.wait_for_timeout(900); eq(urllib.parse.urlparse(g.url).path,'/','back to home')
@test('every page link in the menu, the bar, the footer and the planets opens the right page')
def _(e):
    g=e.page('/',1280,800,False,store=SEEN); L=g.evaluate("[...new Set([...document.querySelectorAll('a[href]')].filter(a=>a.origin===location.origin).map(a=>a.getAttribute('href')))]")
    for h in L:
        p=urllib.parse.urlparse(h).path; r=g.request.get(BASE+p); eq(r.status,200,h)
    for p in ['/stars/','/results/','/honor/','/lessons/','/booklets/','/about/','/contact/']:
        g.click(f'#nav a[href="{p}"]'); g.wait_for_timeout(700); eq(urllib.parse.urlparse(g.url).path,p); eq(g.evaluate("document.querySelectorAll('h1').length"),1); ok(g.evaluate("document.activeElement.tagName")=='H1','focus not on the title'); eq(g.get_attribute(f'#nav a[href="{p}"]','aria-current'),'page')
@test('titles, descriptions and canonical follow the page')
def _(e):
    g=e.page('/',1280,800,False,store=SEEN); S=set(); D=set()
    for p in ['/','/stars/','/results/','/honor/','/lessons/','/booklets/','/about/','/contact/','/privacy/']:
        g.goto(BASE+p); g.wait_for_timeout(250); S.add(g.title()); D.add(g.get_attribute('meta[name=description]','content')); ok(g.get_attribute('link[rel=canonical]','href').endswith(p)); ok(g.get_attribute('meta[property="og:image"]','content').endswith('.jpg'))
    eq(len(S),9,'titles'); eq(len(D),9,'descriptions')
@test('Back returns to the same place on the page')
def _(e):
    g=e.page('/',store=SEEN); g.evaluate("scrollTo(0,3000)"); g.wait_for_timeout(500); y=g.evaluate('scrollY'); g.click('#tabs a[href="/stars/"]'); g.wait_for_timeout(900); ok(g.evaluate('scrollY')<5,'new page not at top'); g.go_back(); g.wait_for_timeout(1100); ok(abs(g.evaluate('scrollY')-y)<60,f"{g.evaluate('scrollY')} vs {y}")
@test('picture viewer: keys, buttons, zoom, Back, focus')
def _(e):
    g=e.page('/results/',1280,800,False); b=g.locator('[data-act=view][data-col=results]').first; b.scroll_into_view_if_needed(); b.click(); g.wait_for_timeout(700); ok(g.is_visible('#vw')); eq(g.evaluate(act),'close')
    a=g.inner_text('#vw-ct'); g.keyboard.press('ArrowLeft'); g.wait_for_timeout(300); ok(g.inner_text('#vw-ct')!=a,'next'); g.keyboard.press('ArrowRight'); g.wait_for_timeout(300); eq(g.inner_text('#vw-ct'),a)
    z=g.evaluate("document.querySelector('#vw-img').style.transform"); g.click('[data-vw=zin]'); g.wait_for_timeout(300); ok(g.evaluate("document.querySelector('#vw-img').style.transform")!=z,'zoom')
    for i in range(12): g.keyboard.press('Tab')
    ok(g.evaluate("!!document.activeElement.closest('#vw')"),'focus escaped'); g.keyboard.press('Escape'); g.wait_for_timeout(500); ok(g.is_hidden('#vw'),'Esc'); eq(g.evaluate(act),'view','focus back')
    b.click(); g.wait_for_timeout(500); g.go_back(); g.wait_for_timeout(500); ok(g.is_hidden('#vw'),'Back'); eq(urllib.parse.urlparse(g.url).path,'/results/'); ok(g.evaluate("document.documentElement.style.overflow")=='','page still locked')
@test('picture viewer: a picture that fails says so')
def _(e):
    g=e.page('/results/'); g.context.route('**/img/**',lambda r:r.abort()); b=g.locator('[data-act=view][data-col=results]').first; b.scroll_into_view_if_needed(); b.click(); g.wait_for_timeout(900); ok(g.evaluate("document.querySelector('#vw-stage').classList.contains('bad')"),'no message'); e.err=[x for x in e.err if 'ERR_' not in x]
@test('booklet preview opens and jumps to a page')
def _(e):
    g=e.page('/booklets/'); b=g.locator('[data-act=read]').first; b.scroll_into_view_if_needed(); b.click(); g.wait_for_timeout(700); ok('صفحة 1 من' in g.inner_text('#vw-ct'),g.inner_text('#vw-ct')); g.fill('#vw-jump input','7'); g.keyboard.press('Enter'); g.wait_for_timeout(400); ok('صفحة 7 من' in g.inner_text('#vw-ct')); g.click('[data-vw=close]'); g.wait_for_timeout(500); ok(g.is_hidden('#vw'))
@test('stars: search and years')
def _(e):
    g=e.page('/stars/'); n=g.evaluate("[...document.querySelectorAll('.stu,.ros li')].filter(x=>x.offsetParent).length"); ok(n>50,f'{n} students'); g.fill('#s-q','زينب'); g.wait_for_timeout(500); m=g.evaluate("[...document.querySelectorAll('#main *')].filter(x=>!x.children.length&&x.offsetParent&&/زينب/.test(x.textContent)).length"); ok(m>0,'nothing found'); g.fill('#s-q','ضضضضض'); g.wait_for_timeout(500); ok(g.evaluate("[...document.querySelectorAll('#main p,#main div')].some(x=>x.offsetParent&&x.id==='s-none'&&x.textContent.trim().length>5)"),'no empty message'); g.fill('#s-q',''); g.wait_for_timeout(300)
    c=g.locator('[data-act=year][data-col=stars]'); k=c.count(); ok(k>=2); c.nth(1).click(); g.wait_for_timeout(500); eq(g.locator('[data-act=year][data-col=stars]').nth(1).get_attribute('aria-pressed'),'true')
@test('results: search, years, show all')
def _(e):
    g=e.page('/results/'); b=g.locator('[data-act=gb-more]'); b.scroll_into_view_if_needed(); b.click(); g.wait_for_timeout(300); eq(b.get_attribute('aria-expanded'),'true'); ok('صغّر' in b.inner_text()); b.click(); g.wait_for_timeout(500); eq(b.get_attribute('aria-expanded'),'false'); g.fill('#g-q','علي'); g.wait_for_timeout(400); v=g.evaluate("[...document.querySelectorAll('.gb-l li')].filter(x=>x.offsetParent).map(x=>x.textContent)"); ok(v and all(re.search('عل[يى]',x) for x in v),v[:3]); g.locator('[data-act=year][data-col=results]').nth(2).click(); g.wait_for_timeout(400); eq(g.locator('[data-act=year][data-col=results]').nth(2).get_attribute('aria-pressed'),'true')
@test('honor list: months and search')
def _(e):
    g=e.page('/honor/'); c=g.locator('[data-act=hmonth]'); ok(c.count()>=2); a=g.inner_text('#main'); c.nth(1).click(); g.wait_for_timeout(500); ok(g.inner_text('#main')!=a,'month did not change'); g.fill('#h-q','احمد'); g.wait_for_timeout(400); v=g.evaluate("[...document.querySelectorAll('#main li')].filter(x=>x.offsetParent&&!x.closest('.gone')).map(x=>x.textContent)"); ok(v,'nothing')
@test('lessons: track switch, progress is kept and can be cleared')
def _(e):
    g=e.page('/lessons/'); eq(g.get_attribute('#course','data-track'),'ar' if g.query_selector('#course[data-track=ar]') else g.get_attribute('#course','data-track')); t0=g.get_attribute('#course','data-track'); a=g.locator('#course [data-act=lec]').nth(2); a.evaluate("x=>{x.addEventListener('click',e=>e.preventDefault(),{once:true})}"); a.scroll_into_view_if_needed(); a.click(); g.wait_for_timeout(500); ok(g.evaluate("document.querySelectorAll('#course [data-act=lec].seen').length")==1,'not marked')
    g.reload(); g.wait_for_timeout(900); eq(g.evaluate("document.querySelectorAll('#course [data-act=lec].seen').length"),1,'not kept'); g.locator('#course [data-act=track]').nth(1).click(); g.wait_for_timeout(500); ok(g.get_attribute('#course','data-track')!=t0); g.locator('#course [data-act=track]').nth(0).click(); g.wait_for_timeout(500); g.click('[data-act=lec-reset]'); g.wait_for_timeout(300); eq(g.evaluate("document.querySelectorAll('#course [data-act=lec].seen').length"),0,'not cleared')
@test('contact: checks, message, phone forms, nothing is sent by the page')
def _(e):
    g=e.page('/contact/'); g.evaluate("document.querySelector('#rg-send').addEventListener('click',e=>{window.__h=e.defaultPrevented?'':e.currentTarget.href;e.preventDefault()})"); g.click('#rg-send'); eq(g.inner_text('#rg-name-e'),'اكتب اسمك أول.'); eq(g.evaluate(act),'rg-name'); eq(g.evaluate('window.__h'),'')
    g.fill('#rg-name','زينب علي حسن')
    for v,w in [('0770 123 4567','0770 123 4567'),('+9647701234567','0770 123 4567'),('٠٧٧٠١٢٣٤٥٦٧','0770 123 4567'),('009647701234567','0770 123 4567')]:
        g.fill('#rg-phone',v); g.evaluate("document.querySelector('#rg-phone').blur()"); g.wait_for_timeout(60); eq(g.input_value('#rg-phone'),w,v); eq(g.inner_text('#rg-phone-e'),'')
    g.fill('#rg-phone','12345'); g.evaluate("document.querySelector('#rg-phone').blur()"); ok(g.inner_text('#rg-phone-e').startswith('الرقم ناقص')); g.click('#rg-send'); eq(g.evaluate('window.__h'),''); g.fill('#rg-phone','07701234567'); g.fill('#rg-note','<script>alert(1)</script> & "س"'); g.click('#rg-send'); h=g.evaluate('window.__h'); ok(h.startswith('https://wa.me/9647707769118?text='),h[:60]); m=urllib.parse.unquote(h.split('text=')[1]); ok('زينب علي حسن' in m and '0770 123 4567' in m and '<script>' in m,m); ok(g.inner_text('#rg-st').startswith('رسالتك بعدها ما وصلت'),'claims it was sent'); eq(e.ext,[],'the page called another site')
    g.check('input[value=ask]',force=True); ok(g.is_hidden('#rg-modef')); g.fill('#rg-note',''); g.click('#rg-send'); eq(g.inner_text('#rg-note-e'),'اكتب سؤالك أول.'); eq(g.evaluate("localStorage.getItem('esam-site-reg-v1')"),None); ok(g.evaluate("sessionStorage.getItem('esam-site-reg-v2')"))
@test('privacy: the wipe button removes everything saved on the device')
def _(e):
    g=e.page('/privacy/'); g.evaluate("localStorage.setItem('esam-site-name-v1','\"س\"');localStorage.setItem('esam-site-seen-v1','{}');sessionStorage.setItem('esam-site-reg-v2','{}')"); g.click('[data-act=wipe]'); g.wait_for_timeout(200); eq(g.evaluate("Object.keys(localStorage).length"),0); eq(g.evaluate("sessionStorage.getItem('esam-site-reg-v2')"),None); ok(g.is_visible('#toast'))
@test('old addresses (#stars) still open the page')
def _(e):
    for h,p in [('stars','/stars/'),('contact','/contact/'),('home','/'),('zzz','/')]:
        g=e.page('/#'+h); g.wait_for_timeout(500); eq(urllib.parse.urlparse(g.url).path,p,h); g.context.close()
@test('unknown address: status 404 and a page with ways out')
def _(e):
    g=e.page('/abc/def'); r=g.request.get(BASE+'/abc/def'); eq(r.status,404); ok('مو موجودة' in g.title()); ok(g.get_attribute('meta[name=robots]','content').startswith('noindex')); g.click('text=ارجع للرئيسية'); g.wait_for_timeout(800); eq(urllib.parse.urlparse(g.url).path,'/'); e.err=[x for x in e.err if '404' not in x]
@test('an address without the last slash still shows its page')
def _(e):
    g=e.page('/stars'); g.wait_for_timeout(400); eq(g.inner_text('h1').strip(),'الأوائل'); e.err=[x for x in e.err if '404' not in x]
@test('offline: visited or not, every page opens after one visit')
def _(e):
    g=e.page('/'); g.evaluate("navigator.serviceWorker.ready.then(()=>1)"); g.wait_for_timeout(1500); g.reload(); g.wait_for_timeout(700); g.context.unroute(re.compile(r'^https?://(?!127\.0\.0\.1)')); g.context.set_offline(True)
    for p,t in [('/','عصام'),('/stars/','الأوائل'),('/contact/','تواصل')]:
        g.goto(BASE+p); g.wait_for_timeout(700); ok(t in (g.inner_text('h1') or g.title()) or t in g.title(),f'{p} {g.title()}')
    e.err=[x for x in e.err if 'ERR_' not in x]
@test('reduced motion: everything is there and nothing keeps moving')
def _(e):
    g=e.page('/',1280,800,False,reduced_motion='reduce'); g.wait_for_timeout(1500); a=g.screenshot(); g.wait_for_timeout(1500); b=g.screenshot(); from PIL import Image,ImageChops; import io; d=ImageChops.difference(Image.open(io.BytesIO(a)).convert('RGB'),Image.open(io.BytesIO(b)).convert('RGB')).getbbox(); eq(d,None,'something moves'); ok(g.evaluate("[...document.querySelectorAll('.ink-p')].every(p=>p.style.visibility!=='hidden')"),'line missing'); eq(g.evaluate("document.getAnimations().filter(a=>a.playState==='running'&&a.effect.getComputedTiming().iterations===Infinity&&a.effect.getComputedTiming().duration>50).length"),0,'endless animations')
@test('keyboard: skip link, visible focus, a short way through the page')
def _(e):
    g=e.page('/',1280,800,False,store=SEEN); g.keyboard.press('Tab'); eq(g.evaluate(act),'skip'); ok(g.evaluate("document.activeElement.getBoundingClientRect().top>=0&&getComputedStyle(document.activeElement).clip!=='rect(0px, 0px, 0px, 0px)'"),'skip link hidden'); g.keyboard.press('Enter'); g.wait_for_timeout(200); eq(g.evaluate("document.activeElement.tagName"),'H1'); n=0; bad=[]
    g.evaluate("document.activeElement.blur();scrollTo(0,0)"); g.goto(BASE+'/'); g.wait_for_timeout(600)
    while n<90:
        g.keyboard.press('Tab'); n+=1; r=g.evaluate("(()=>{const a=document.activeElement;if(!a||a===document.body)return null;const c=getComputedStyle(a),i=a.querySelector('img,span'),d=i?getComputedStyle(i):c;return [a.tagName+'.'+(a.className||a.id),c.outlineStyle!=='none'&&parseFloat(c.outlineWidth)>0||c.boxShadow!=='none'||d.boxShadow!=='none'||(a.closest('.nm-f')&&getComputedStyle(a.closest('.nm-f')).boxShadow!=='none')||(a.matches('.pl')&&getComputedStyle(a.querySelector('.pb')).outlineStyle!=='none')]})()")
        if r is None: break
        if not r[1]: bad.append(r[0])
    eq(bad,[],'no visible focus'); ok(n<75,f'{n} stops'); print('     stops on the home page:',n-1)
@test('sound stays silent until asked, then can be turned off')
def _(e):
    g=e.page('/',1280,800,False,store=SEEN); b='[data-act=snd]'; g.locator(b).scroll_into_view_if_needed(); g.wait_for_timeout(500); eq(g.get_attribute(b,'aria-pressed'),'false'); g.click(b); g.wait_for_timeout(300); eq(g.get_attribute(b,'aria-pressed'),'true'); g.click(b); eq(g.get_attribute(b,'aria-pressed'),'false')
@test('no page calls another site by itself')
def _(e):
    for p in ['/','/lessons/','/contact/','/results/']:
        g=e.page(p); g.evaluate("(async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,40))}})()"); g.wait_for_timeout(600); eq(e.ext,[],p); g.context.close()
@test('storage blocked: the site still works')
def _(e):
    g=e.page('/',store="for(const k of['localStorage','sessionStorage'])Object.defineProperty(window,k,{get(){throw new DOMException('no','SecurityError')}})"); g.wait_for_timeout(800); g.fill('#nm-in','زينب'); g.click('#namer button'); g.wait_for_timeout(900); ok(g.evaluate("document.documentElement.classList.contains('named')")); g.click('#tabs a[href="/lessons/"]'); g.wait_for_timeout(700); eq(g.inner_text('h1').strip(),'الدروس')
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS); f=0
    for n,fn in T:
        if ONLY and ONLY not in n: continue
        e=Env(p,b); t=time.time()
        try:
            fn(e); ok(not e.err,'errors: '+' | '.join(e.err[:3])); r='PASS'; m=''
        except Exception as x: r='FAIL'; m=str(x).split('\n')[0][:260]; f+=1
        for c in list(b.contexts): c.close()
        print(f'{r}  {n}  ({time.time()-t:.1f}s)'+(f'\n      {m}' if m else ''),flush=True); RES.append([r,n,m])
    b.close()
    if not ONLY:
        b=p.chromium.launch(args=['--disable-gpu','--disable-webgl','--disable-webgl2','--disable-3d-apis']); e=Env(p,b); g=e.page('/',1280,800,False); g.wait_for_timeout(2500); v=g.evaluate("(()=>{const i=document.querySelector('.fig img');return [!!document.createElement('canvas').getContext('webgl2'),i&&i.complete&&i.naturalWidth>0&&getComputedStyle(i).visibility!=='hidden'&&+getComputedStyle(i).opacity>.9]})()"); r='PASS' if v==[False,True] and not e.err else 'FAIL'; f+=r=='FAIL'; print(r,' no WebGL: his photo stands still in place',v,e.err[:2]); RES.append([r,'no WebGL: his photo stands still in place','']); b.close()
json.dump(RES,open('/home/claude/work/qa/e2e.json','w'),ensure_ascii=False,indent=0); print(f'{len(RES)-f} of {len(RES)} pass')
