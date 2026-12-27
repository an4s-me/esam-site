# which functions cost time while a page opens (CPU slowed 4x): prof.py base path [WxH]
import sys,collections
from playwright.sync_api import sync_playwright
base,path=sys.argv[1].rstrip('/'),sys.argv[2]; w,h=map(int,(sys.argv[3] if len(sys.argv)>3 else '412x823').split('x'))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']); c=b.new_context(viewport={'width':w,'height':h},has_touch=w<1000,is_mobile=w<1000,device_scale_factor=1.75 if w<1000 else 1); g=c.new_page(); s=c.new_cdp_session(g)
    s.send('Profiler.enable'); s.send('Profiler.setSamplingInterval',{'interval':500}); s.send('Emulation.setCPUThrottlingRate',{'rate':4}); s.send('Profiler.start'); g.goto(base+path); g.wait_for_timeout(6000); pr=s.send('Profiler.stop')['profile']; b.close()
N={n['id']:n for n in pr['nodes']}; par={}
for n in pr['nodes']:
    for k in n.get('children',[]): par[k]=n['id']
self_=collections.Counter(); tot=collections.Counter(); dt=pr['timeDeltas']
nm=lambda n:f"{n['callFrame']['functionName'] or '(anon)'} {n['callFrame']['url'].split('/')[-1][:12]}:{n['callFrame']['lineNumber']}:{n['callFrame']['columnNumber']}"
for i,sid in enumerate(pr['samples']):
    d=dt[i]/1000; n=N[sid]; self_[nm(n)]+=d; seen=set(); k=sid
    while k in N:
        x=nm(N[k]); 
        if x not in seen: tot[x]+=d; seen.add(x)
        k=par.get(k)
print(path,'SELF'); [print('  %7.0f ms  %s'%(v,k)) for k,v in self_.most_common(14) if 'idle' not in k and 'program' not in k]
print('TOTAL'); [print('  %7.0f ms  %s'%(v,k)) for k,v in tot.most_common(26) if 'idle' not in k and 'program' not in k and 'root' not in k]
