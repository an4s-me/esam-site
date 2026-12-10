# فحص مسار التنزيل الحقيقي في Electron (بلا Playwright حتى لا يعترض التنزيلات) + التأكد أن لا اتصال يخرج
import subprocess,time,os,shutil,json,urllib.request,sys,re
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
import websocket
EXE=sys.argv[1] if len(sys.argv)>1 else ROOT+'/node_modules/electron/dist/electron'
APP=sys.argv[2] if len(sys.argv)>2 else ROOT
UD='/tmp/geolab-ud3';OUT='/tmp/geolab-out3';NL='/tmp/geolab-netlog3.json'
for d in (UD,OUT):shutil.rmtree(d,ignore_errors=True);os.makedirs(d)
if os.path.exists(NL):os.remove(NL)
env=dict(os.environ,GEOLAB_TEST_DIR=OUT,ELECTRON_DISABLE_SECURITY_WARNINGS='1')
pr=subprocess.Popen(start_new_session=True,args=['xvfb-run','-a','-s','-screen 0 1400x900x24',EXE]+([APP] if APP!='-' else [])+['--remote-debugging-port=9334','--remote-allow-origins=*','--no-sandbox','--user-data-dir='+UD,'--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--log-net-log='+NL],env=env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
ok=True
try:
    for i in range(60):
        try:tabs=json.load(urllib.request.urlopen('http://127.0.0.1:9334/json',timeout=1));break
        except Exception:time.sleep(.5)
    t=[x for x in tabs if x['type']=='page'][0];ws=websocket.create_connection(t['webSocketDebuggerUrl'],timeout=30);n=[0]
    def ev(js):
        n[0]+=1;ws.send(json.dumps({'id':n[0],'method':'Runtime.evaluate','params':{'expression':js,'awaitPromise':True,'returnByValue':True}}))
        while True:
            m=json.loads(ws.recv())
            if m.get('id')==n[0]:return m['result'].get('result',{}).get('value')
    for i in range(40):
        if ev("!!window.GEO"):break
        time.sleep(.5)
    time.sleep(1.5);print('url',ev("location.href"),'| webgl',ev("!!GEO.kit"),'| app',ev("!!window.labApp"))
    ev("GEO.openItem('e1');GEO.setStep(3,false);document.querySelector('#shotGo').click()");time.sleep(.8);ev("document.querySelector('#shPng').click()");time.sleep(3);ev("document.querySelector('#shSvg').click()");time.sleep(2)
    files=sorted(os.listdir(OUT));print('saved:',files,[os.path.getsize(os.path.join(OUT,f)) for f in files])
    ok=ok and files==['shakl-e1-s3.png','shakl-e1-s3.svg'] and os.path.getsize(os.path.join(OUT,files[0]))>20000
    print('png header ok:',open(os.path.join(OUT,files[0]),'rb').read(8)==b'\x89PNG\r\n\x1a\n' if files else None)
    ev("fetch('https://example.com/').then(()=>'reached',()=>'blocked')");r=ev("fetch('https://example.com/').then(()=>'reached',()=>'blocked')");print('page fetch to the internet:',r);ok=ok and r=='blocked'
    ws.close()
finally:
    os.killpg(pr.pid,15);time.sleep(2.5);subprocess.run(['pkill','-f','remote-debugging-port=9334'],capture_output=True);time.sleep(1)
s=open(NL,encoding='utf-8',errors='replace').read() if os.path.exists(NL) else ''
urls=sorted(set(re.findall(r'"url":"(https?://[^"]+)"',s)));conn=sorted(set(re.findall(r'"(?:host|group_id)":"([^"]*\.[a-z]{2,}[^"]*)"',s)))
print('netlog http(s) urls requested by the browser itself:',urls);socks=len(re.findall(r'"type":\d+,"phase":1[^}]*TCP_CONNECT_ATTEMPT',s));print('hosts seen:',conn[:8])
print('ALL OK' if ok else 'FAILED')
