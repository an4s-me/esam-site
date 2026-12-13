import subprocess,time,os,shutil,json,sys,urllib.request,glob
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
APPDIR=sys.argv[1] if len(sys.argv)>1 else ROOT
EXE=sys.argv[2] if len(sys.argv)>2 else ROOT+'/node_modules/electron/dist/electron'
UD='/tmp/geolab-ud';OUT='/tmp/geolab-out'
for d in (UD,OUT):shutil.rmtree(d,ignore_errors=True);os.makedirs(d)
F=[]
def ck(c,m):
    print(('ok   ' if c else 'FAIL ')+m)
    if not c:F.append(m)
def start():
    env=dict(os.environ,GEOLAB_TEST_DIR=OUT,ELECTRON_DISABLE_SECURITY_WARNINGS='1')
    args=['xvfb-run','-a','-s','-screen 0 1400x900x24',EXE]+([APPDIR] if APPDIR!='-' else [])+['--remote-debugging-port=9333','--no-sandbox','--user-data-dir='+UD,'--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']
    pr=subprocess.Popen(start_new_session=True,args=args,env=env,stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
    for i in range(60):
        try:urllib.request.urlopen('http://127.0.0.1:9333/json/version',timeout=1);break
        except Exception:time.sleep(.5)
    return pr
def stop(pr):
    os.killpg(pr.pid,15)
    try:pr.wait(8)
    except Exception:pr.kill()
    subprocess.run(['pkill','-f','remote-debugging-port=9333'],capture_output=True);subprocess.run(['pkill','-f','https://example.com/$'],capture_output=True);time.sleep(1)
with sync_playwright() as p:
    pr=start()
    try:
        b=p.chromium.connect_over_cdp('http://127.0.0.1:9333');ctx=b.contexts[0];pg=ctx.pages[0];reqs=[];errs=[]
        pg.on('request',lambda r:reqs.append(r.url));pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.wait_for_function('window.GEO',timeout=30000);pg.wait_for_timeout(1500);pg.reload();pg.wait_for_function('window.GEO',timeout=30000);pg.wait_for_timeout(2500)
        ck(pg.url.startswith('app://lab/geo/index.html'),'loads from the app files: '+pg.url)
        info=pg.evaluate("window.labApp&&window.labApp.info");ck(bool(info) and len(str(info['version']).split('.'))==3,'bridge present: '+json.dumps(info))
        ext=[u for u in reqs if not u.startswith('app://') and not u.startswith('data:') and not u.startswith('blob:')];ck(len(reqs)>10 and not ext,'all %d requests are local, none to the network: %s'%(len(reqs),ext[:3]))
        ck(pg.evaluate("GEO.ALL.length")==44,'44 items');webgl=pg.evaluate("!!GEO.kit");print('     WebGL in this test machine:',webgl)
        ck(pg.evaluate("document.fonts.check('16px \"IBM Plex Sans Arabic\"')||document.fonts.size>0"),'fonts load locally (%d faces)'%pg.evaluate("document.fonts.size"))
        # روابط المشاركة تشير إلى الموقع العام
        pg.evaluate("GEO.openItem('e4')");pg.wait_for_timeout(600);pg.click('#qrPos');pg.wait_for_selector('#qrBig svg path',timeout=8000);u=pg.evaluate("GEO.st.qrUrl");ck(u.startswith('https://esam-lab.onrender.com/geo/?i=e4'),'QR works offline and points to the public site: '+u[:60]);pg.click('[data-close]')
        # حفظ PNG
        pg.click('#shotGo');pg.wait_for_selector('.shot svg');ck(pg.is_visible('#shPng'),'figure export sheet opens (saving is checked in gt16)');pg.click('[data-close]')
        # ورقة امتحان → PDF
        pg.click('#bCat');pg.wait_for_timeout(300);pg.click('[data-ws-open]');pg.wait_for_timeout(300)
        for i in ['e4','p6']:
            if not pg.is_checked(f'[data-ws="{i}"]'):pg.check(f'[data-ws="{i}"]')
        pg.fill('#wsT','امتحان يومي');pg.fill('#wsM','20');pg.check('#wsAB');pg.click('[data-wsgo="q"]');pg.wait_for_timeout(500)
        ck(pg.is_visible('#print [data-pdf]'),'print bar offers direct PDF saving');pg.click('#print [data-pdf]');pg.wait_for_timeout(4000)
        pdfs=glob.glob(OUT+'/*.pdf');data=open(pdfs[0],'rb').read() if pdfs else b'';npages=data.count(b'/Type /Page')-data.count(b'/Type /Pages')
        ck(len(pdfs)==1 and data[:5]==b'%PDF-' and npages>=2,'exam saved as PDF: %s, %d bytes, %d pages'%([os.path.basename(x) for x in pdfs],len(data),npages));pg.click('#print [data-pc]')
        if pdfs:shutil.copy(pdfs[0],'/tmp/geolab-exam.pdf')
        # اسم المدرّس + حفظ محلي يبقى بعد إعادة التشغيل
        pg.click('#bLsn');pg.wait_for_timeout(300);pg.fill('#lName','حصة الاختبار');pg.click('#lSave');pg.wait_for_timeout(300);pg.click('[data-close]')
        pg.click('#bMore');pg.click('#bSkin');pg.wait_for_timeout(300);ck(pg.is_visible('#tSave') and 'برنامج ويندوز' in pg.inner_text('#sheetIn'),'skins sheet shows the app section');pg.click('[data-skin="waraq"]');pg.wait_for_timeout(300)
        if not pg.is_visible('#tName'):pg.click('#bMore');pg.click('#bSkin');pg.wait_for_timeout(300)
        pg.fill('#tName','أحمد الجبوري');pg.click('#tSave');pg.wait_for_timeout(2500);pg.wait_for_function('window.GEO',timeout=20000)
        ck('n=' in pg.url and 'أحمد الجبوري' in pg.inner_text('header'),'teacher name applied: '+pg.inner_text('header').replace('\n',' ')[:70])
        pg.evaluate("GEO.openBuild()");pg.wait_for_timeout(500);pg.click('[data-tpl="ex1"]');pg.wait_for_timeout(800);pg.evaluate("GEO.present(4)");pg.wait_for_timeout(900);pg.screenshot(path='/tmp/geolab-app.png')
        nw=len(ctx.pages);pg.evaluate("window.open('https://example.com/')");pg.wait_for_timeout(800);ck(len(ctx.pages)==nw and pg.url.startswith('app://lab/'),'external links never open inside the app')
        ck(not errs,'no page errors '+str(errs[:3]));b.close()
    finally:stop(pr)
    # إعادة تشغيل: الاسم والمظهر والحصص باقية
    pr=start()
    try:
        b=p.chromium.connect_over_cdp('http://127.0.0.1:9333');pg=b.contexts[0].pages[0];pg.wait_for_function('window.GEO',timeout=30000);pg.wait_for_timeout(1500)
        ck('أحمد الجبوري' in pg.inner_text('header') and pg.evaluate("GEO.st.skin")=='waraq' and pg.evaluate("GEO.LSN.length")==1,'after restart: name, skin and lessons kept (skin=%s lessons=%s)'%(pg.evaluate("GEO.st.skin"),pg.evaluate("GEO.LSN.length")));b.close()
    finally:stop(pr)
print('FAILED: '+str(F) if F else 'ALL OK')
