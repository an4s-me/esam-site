# smaller copies of the site's pictures (written once, named by width) + list for srcset
import os,json,sys
from PIL import Image
SRC='/home/claude/esam-site'; OUT='/home/claude/work/site/public'; os.makedirs(OUT+'/img/v',exist_ok=True)
D=json.load(open('/home/claude/work/site/src/data.json')); M={}; tot0=tot1=0
def make(src,widths,q,mode='RGB'):
    global tot1
    im=Image.open(f'{SRC}/{src}'); v=[]
    for w in widths:
        if w>=im.width*.92: continue
        n=f"img/v/{os.path.splitext(src)[0].replace('img/','').replace('/','-')}-{w}.webp"; p=f'{OUT}/{n}'
        if not os.path.exists(p):
            a=im.convert('RGBA') if im.mode in('RGBA','P','LA') else im.convert('RGB')
            if a.mode=='RGBA':        # resize with premultiplied colour, no light rim
                a=a.convert('RGBa').resize((w,round(im.height*w/im.width)),Image.LANCZOS).convert('RGBA')
            else: a=a.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
            a.save(p,'WEBP',quality=q,method=6,alpha_quality=92)
        tot1+=os.path.getsize(p); v.append([w,n])
    if v: M[src]=v
s=D['site']
make(s['hero']['src'],[560,760,1000],82); make(s['hero']['lay']['src'],[760,1000],82)
for k in ('pill1','pill2','pill3','pill4','lean'): make(s[k]['src'],[420,640,860],82)
make(s['avatar']['src'],[192],84)
for it in D['stars']:
    if it.get('img') and it['img'].get('src'): make(it['img']['src'],[96,160,240],80)
for r in D['results']:
    for x in r.get('pages') or [r['img']]: make(x['src'],[420,760],74)
for h in D['honor']:
    for x in h.get('pages',[]): make(x['src'],[420,760],76)
for b in D['booklets']:
    if b.get('cover') and b['cover'].get('src'): make(b['cover']['src'],[320,480],78)
json.dump(M,open('/home/claude/work/site/src/imgv.json','w'),separators=(',',':')); print(len(M),'pictures',sum(len(v) for v in M.values()),'copies',tot1//1024,'KB')
for k in ('img/hero.webp','img/hero-lay.webp','img/p2.webp','img/lean.webp','img/s25/01.webp','img/r26/01.webp','img/bk/b1-cover.webp'):
    print(k,os.path.getsize(f'{SRC}/{k}')//1024,[(w,os.path.getsize(f'{OUT}/{n}')//1024) for w,n in M.get(k,[])])
