# Centre-lines of the handwriting font (Playpen Sans Arabic, OFL) -> one continuous pen stroke per connected piece.
import json, math, sys, itertools
import numpy as np, networkx as nx, uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
from skimage.morphology import skeletonize
from skimage.measure import label
import cairocffi as cairo
P='pen/pp-thin.ttf'; S=.5; PAD=140; TOP=1250; BOT=-650
tt=TTFont(P); gs=tt.getGlyphSet(); order=tt.getGlyphOrder()
font=hb.Font(hb.Face(hb.Blob.from_file_path(P)))
ZWJ='\u200d'
CM=tt.getBestCmap(); JOIN=''.join(c for c in 'بتثجحخسشصضطظعغفقكلمنهيئپچڤگکیێڵھ' if ord(c) in CM)         # joins both sides
RIGHT=''.join(c for c in 'اأإآٱدذرزژوؤةىۆەڕ' if ord(c) in CM)                          # joins only to the letter before it
def shape(s):
    b=hb.Buffer(); b.add_str(s); b.guess_segment_properties(); hb.shape(font,b,{'liga':True}); return [(order[i.codepoint],p.x_offset,p.y_offset,p.x_advance) for i,p in zip(b.glyph_infos,b.glyph_positions)]
class CP(BasePen):
    def __init__(s,g,c,ox,oy): super().__init__(g); s.c=c; s.ox=ox; s.oy=oy
    def _moveTo(s,p): s.c.move_to(p[0]+s.ox,p[1]+s.oy)
    def _lineTo(s,p): s.c.line_to(p[0]+s.ox,p[1]+s.oy)
    def _curveToOne(s,a,b,d): s.c.curve_to(a[0]+s.ox,a[1]+s.oy,b[0]+s.ox,b[1]+s.oy,d[0]+s.ox,d[1]+s.oy)
    def _closePath(s): s.c.close_path()
def raster(glyphs):
    adv=sum(g[3] for g in glyphs); W=int((adv+2*PAD)*S)+2; H=int((TOP-BOT)*S)
    sf=cairo.ImageSurface(cairo.FORMAT_A8,W,H); c=cairo.Context(sf); c.scale(S,-S); c.translate(PAD,-TOP); c.set_fill_rule(cairo.FILL_RULE_WINDING); x=0
    for n,ox,oy,ad in glyphs: gs[n].draw(CP(gs,c,x+ox,oy)); x+=ad
    c.fill(); a=np.frombuffer(sf.get_data(),np.uint8).reshape(H,sf.get_stride())[:,:W]
    return (a>110),adv
N8=[(-1,-1),(-1,0),(-1,1),(0,-1),(0,1),(1,-1),(1,0),(1,1)]
def U(p): return (p[1]/S-PAD, TOP-p[0]/S)              # pixel (row,col) -> font units
def graph(sk):
    pts=set(map(tuple,np.argwhere(sk)))
    def nb(p): 
        o=[(p[0]+a,p[1]+b) for a,b in N8 if (p[0]+a,p[1]+b) in pts]
        # a diagonal neighbour that is also reachable through a straight one is not a separate branch
        st=[q for q in o if q[0]==p[0] or q[1]==p[1]]; return st+[q for q in o if q not in st and not any(abs(q[0]-r[0])+abs(q[1]-r[1])==1 for r in st)]
    deg={p:len(nb(p)) for p in pts}
    nodes=[p for p in pts if deg[p]!=2]; cl={}; k=0; js=set(p for p in nodes if deg[p]>2); seen=set()
    for p in js:
        if p in seen: continue
        st=[p]; seen.add(p); comp=[]
        while st:
            q=st.pop(); comp.append(q)
            for r in ((q[0]+a,q[1]+b) for a,b in N8):
                if r in js and r not in seen: seen.add(r); st.append(r)
        for q in comp: cl[q]=k
        k+=1
    ends=[p for p in nodes if deg[p]<=1]
    for p in ends: cl[p]=k; k+=1
    cen={}
    for i in range(k): m=[q for q in cl if cl[q]==i]; cen[i]=tuple(np.mean(m,axis=0))
    G=nx.MultiGraph(); 
    for i in range(k): G.add_node(i,p=cen[i])
    used=set()
    for p in list(cl):
        for q in nb(p):
            if q in cl:
                if cl[q]!=cl[p] and (min(cl[p],cl[q]),max(cl[p],cl[q]),'d') not in used: used.add((min(cl[p],cl[q]),max(cl[p],cl[q]),'d')); G.add_edge(cl[p],cl[q],path=[cen[cl[p]],cen[cl[q]]])
                continue
            if (p,q) in used: continue
            path=[p,q]; prev,cur=p,q
            while cur not in cl:
                nx_=[r for r in nb(cur) if r!=prev and r not in path[-3:]]
                hit=[r for r in nx_ if r in cl]
                nxt=hit[0] if hit and len(path)>2 else (nx_[0] if nx_ else None)
                if nxt is None: break
                prev,cur=cur,nxt; path.append(cur)
            if cur not in cl: continue
            used.add((p,q)); used.add((cur,path[-2]))
            G.add_edge(cl[p],cl[cur],path=[cen[cl[p]]]+path[1:-1]+[cen[cl[cur]]])
    if k==0 and pts:      # a closed ring with no node
        s=max(pts,key=lambda p:(-p[0],p[1])); path=[s]; prev=None; cur=s
        while True:
            c=[r for r in nb(cur) if r!=prev and (r not in path or (r==s and len(path)>4))]
            if not c: break
            n=c[0]; prev,cur=cur,n
            if n==s: break
            path.append(n)
        G.add_node(0,p=s); G.add_edge(0,0,path=path+[s])
    return G
plen=lambda P:sum(math.dist(a,b) for a,b in zip(P,P[1:]))
def prune(G,mn):
    ch=True
    while ch:
        ch=False
        for n in list(G):
            if G.degree(n)==1:
                (a,b,ky,d),=list(G.edges(n,keys=True,data=True))
                o=b if a==n else a
                if plen(d['path'])<mn and G.degree(o)>2: G.remove_node(n); ch=True; break
        for n in list(G):       # merge through nodes of degree 2
            if G.degree(n)==2 and not G.has_edge(n,n):
                es=list(G.edges(n,keys=True,data=True))
                if len(es)==2:
                    def ori(e):
                        p=e[3]['path']; q=G.nodes[n]['p']; return p if math.dist(p[-1],q)<math.dist(p[0],q) else p[::-1]
                    A=ori(es[0]); B=ori(es[1])[::-1]; u=es[0][1] if es[0][0]==n else es[0][0]; v=es[1][1] if es[1][0]==n else es[1][0]
                    G.remove_node(n); G.add_edge(u,v,path=A+B[1:]); ch=True; break
    return G
def ang(a,b):
    d=abs(math.atan2(a[1],a[0])-math.atan2(b[1],b[0])); return min(d,2*math.pi-d)
def tan(path,at,k=9):
    p=path if at==0 else path[::-1]; q=p[min(k,len(p)-1)]; return (q[0]-p[0][0],q[1]-p[0][1])
def trails(G,s,t):
    # duplicate the cheapest edges so that a single trail s->t covers everything, then take the smoothest order
    odd=[n for n in G if (G.degree(n)+(n==s)+(n==t))%2]
    SG=nx.Graph()
    for a,b,k,d in G.edges(keys=True,data=True):
        L=plen(d['path'])
        if a!=b and (not SG.has_edge(a,b) or SG[a][b]['w']>L): SG.add_edge(a,b,w=L,k=k)
    best=None
    def pairs(l):
        if not l: yield []; return
        a=l[0]
        for i in range(1,len(l)):
            for r in pairs(l[1:i]+l[i+1:]): yield [(a,l[i])]+r
    for pr in pairs(odd):
        try: c=sum(nx.shortest_path_length(SG,a,b,'w') for a,b in pr)
        except Exception: continue
        if best is None or c<best[0]: best=(c,pr)
    H=[(a,b,d['path']) for a,b,k,d in G.edges(keys=True,data=True)]
    for a,b in (best[1] if best else []):
        sp=nx.shortest_path(SG,a,b,'w')
        for u,v in zip(sp,sp[1:]): H.append((u,v,G[u][v][SG[u][v]['k']]['path']))
    out=[]; n=len(H); cnt=[0]
    def rec(at,usedm,seq,cost,last):
        if out and cost>=out[0][0]: return
        cnt[0]+=1
        if cnt[0]>200000: return
        if len(seq)==n:
            if at==t or t is None: out[:]=[(cost,list(seq))]
            return
        for i,(a,b,p) in enumerate(H):
            if usedm>>i&1: continue
            for u,v,q in ((a,b,p),(b,a,p[::-1])):
                if u!=at or (a==b and False): continue
                q0=q
                if math.dist(q0[0],G.nodes[u]['p'])>math.dist(q0[-1],G.nodes[u]['p']) and a!=b: q0=q0[::-1]
                c=0
                if last is not None:
                    d=ang((-last[0],-last[1]),tan(q0,0)); c=0 if G.degree(u)==1 else d*d
                rec(v,usedm|1<<i,seq+[q0],cost+c,tan(q0,1))
    rec(s,0,[],0,None)
    if not out: return None
    r=[]
    for q in out[0][1]: r+=q if not r else q[1:]
    return r
# ---- Schneider curve fitting ----
def fit(pts,err):
    P=np.array(pts,float)
    def cuts(P):
        idx=[0]; n=len(P); s=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]
        def at(l): return np.array([np.interp(l,s,P[:,0]),np.interp(l,s,P[:,1])])
        cand=[]
        for i in range(1,n-1):
            if s[i]<14 or s[-1]-s[i]<14: continue
            a=P[i]-at(s[i]-18); b=at(s[i]+18)-P[i]
            if np.hypot(*a)<1 or np.hypot(*b)<1: cand.append((math.pi,i)); continue
            d=ang(tuple(a),tuple(b))
            if d>1.05: cand.append((d,i))
        cand.sort(reverse=True); ch=[]
        for d,i in cand:
            if all(abs(s[i]-s[j])>30 for j in ch): ch.append(i)
        return [0]+sorted(ch)+[n-1]
    c=cuts(P); out=[]
    for a,b in zip(c,c[1:]):
        Q=P[a:b+1]
        if len(Q)>6:                # light smoothing, ends stay
            for _ in range(6): Q=np.vstack([Q[:1],(Q[:-2]+2*Q[1:-1]+Q[2:])/4,Q[-1:]])
        out+=fitc(Q,None,None,err)
    return out
def nrm(v): l=np.hypot(*v); return v/l if l else v
def fitc(Q,t1,t2,err):
    k=min(6,len(Q)-1)
    if t1 is None: t1=nrm(Q[k]-Q[0])
    if t2 is None: t2=nrm(Q[-1-k]-Q[-1])
    if len(Q)<=3: d=np.hypot(*(Q[-1]-Q[0]))/3; return [[Q[0],Q[0]+t1*d,Q[-1]+t2*d,Q[-1]]]
    u=np.r_[0,np.cumsum(np.hypot(*np.diff(Q,axis=0).T))]; u=u/(u[-1] or 1)
    for it in range(5):
        B=np.array([(1-u)**3,3*u*(1-u)**2,3*u*u*(1-u),u**3]); A1=B[1][:,None]*t1; A2=B[2][:,None]*t2
        C=np.array([[np.sum(A1*A1),np.sum(A1*A2)],[np.sum(A1*A2),np.sum(A2*A2)]]); T=Q-((B[0]+B[1])[:,None]*Q[0]+(B[2]+B[3])[:,None]*Q[-1]); X=np.array([np.sum(A1*T),np.sum(A2*T)])
        det=C[0,0]*C[1,1]-C[0,1]**2; seg=np.hypot(*(Q[-1]-Q[0]))
        if abs(det)>1e-9: al=(X[0]*C[1,1]-X[1]*C[0,1])/det; ar=(C[0,0]*X[1]-C[0,1]*X[0])/det
        else: al=ar=0
        if al<seg*1e-3 or ar<seg*1e-3 or al>seg*4+200 or ar>seg*4+200: al=ar=seg/3
        b=[Q[0],Q[0]+t1*al,Q[-1]+t2*ar,Q[-1]]
        ev=lambda w:((1-w)**3)[:,None]*b[0]+(3*w*(1-w)**2)[:,None]*b[1]+(3*w*w*(1-w))[:,None]*b[2]+(w**3)[:,None]*b[3]
        D=np.hypot(*(ev(u)-Q).T); m=int(np.argmax(D))
        if D[m]<err: return [b]
        if D[m]>err*12: break
        d1=lambda w:(3*(1-w)**2)[:,None]*(b[1]-b[0])+(6*w*(1-w))[:,None]*(b[2]-b[1])+(3*w*w)[:,None]*(b[3]-b[2]); d2=lambda w:(6*(1-w))[:,None]*(b[2]-2*b[1]+b[0])+(6*w)[:,None]*(b[3]-2*b[2]+b[1])
        f=ev(u)-Q; a=d1(u); h=np.sum(a*a,1)+np.sum(f*d2(u),1); h[np.abs(h)<1e-9]=1; u=np.clip(u-np.sum(f*a,1)/h,0,1); u=np.maximum.accumulate(u)
    m=min(max(m,2),len(Q)-3) if len(Q)>5 else len(Q)//2
    tc=nrm(Q[max(0,m-4)]-Q[min(len(Q)-1,m+4)])
    return fitc(Q[:m+1],t1,tc,err)+fitc(Q[m:],-tc,t2,err)
# ---- one letter form ----
def form(s,inn,out,dbg=None):
    gl=shape(s); im,adv=raster(gl); lab=label(im,connectivity=2); res=[]; w=[]
    for i in range(1,lab.max()+1):
        m=lab==i; ar=m.sum()
        if ar<20: continue
        sk=skeletonize(m); ys,xs=np.nonzero(m); w.append((i,m,sk,ar,(xs.min()/S-PAD,xs.max()/S-PAD),(TOP-ys.max()/S,TOP-ys.min()/S)))
    # the body is the longest piece; the rest are its marks
    w.sort(key=lambda z:-z[2].sum()); body=w[0]; marks=w[1:]; strokes=[]
    for z in w:
        G=prune(graph(z[2]),46*S)
        main=z is body; ends=[n for n in G if G.degree(n)==1]; pos={n:U(G.nodes[n]['p']) for n in G}
        s0=t0=None
        if main and inn: s0=min(ends or list(G),key=lambda n:math.dist(pos[n],(adv+10,16)))
        if main and out: t0=min([n for n in (ends or list(G)) if n!=s0],key=lambda n:math.dist(pos[n],(-10,16)))
        rest=[n for n in ends if n not in (s0,t0)]
        hub=[n for n in G if G.degree(n)>2]
        if s0 is None and t0 is None and main and len(rest)==1 and hub: t0=rest[0]; s0=max(hub,key=lambda n:pos[n][0]); rest=[]
        if s0 is None and main and s.strip(ZWJ) in 'حجخچ' and rest: s0=min([n for n in rest if pos[n][1]>120] or rest,key=lambda n:pos[n][0])
        if s0 is None:
            if rest: s0=max(rest,key=lambda n:pos[n][1]*1.0+pos[n][0]*(.9 if main else .6))
            else: s0=max([n for n in G if n!=t0] or list(G),key=lambda n:pos[n][0]+pos[n][1]*.2)
        rest=[n for n in ends if n not in (s0,t0)]
        if t0 is None:
            if rest: t0=min(rest,key=lambda n:pos[n][1]*1.0+pos[n][0]*.4)
            else: t0=s0
        tr=trails(G,s0,t0)
        if tr is None: print('NO TRAIL',repr(s),len(G),G.number_of_edges()); continue
        q=[U(p) for p in tr]
        if main and inn:
            while len(q)>4 and q[0][0]>adv: q.pop(0)
        if main and out:
            while len(q)>4 and q[-1][0]<0: q.pop()
        if plen(q)<6: c=np.mean(q,axis=0); q=[(c[0]+3,c[1]),(c[0]-3,c[1])]
        bz=fit(q,2.2) if len(q)>3 else [[np.array(q[0]),np.array(q[0]),np.array(q[-1]),np.array(q[-1])]]
        strokes.append((main,bz))
    body=[b for m,b in strokes if m]; mk=[b for m,b in strokes if not m]
    mk.sort(key=lambda b:(-b[0][0][0]))
    return dict(a=round(adv),b=body[0],m=mk,w=[(z[4],z[5]) for z in w])
def enc(bz):
    f=lambda v:int(round(float(v))); o=[f(bz[0][0][0]),f(bz[0][0][1])]
    x,y=o
    for b in bz:
        for p in b[1:]: nx_,ny=f(p[0]),f(p[1]); o+=[nx_-x,ny-y]
        x,y=f(b[3][0]),f(b[3][1])
    return o
if __name__=='__main__':
    out={}; 
    def put(k,s,i,o): 
        r=form(s,i,o); out[k]=[r['a'],enc(r['b'])]+[enc(m) for m in r['m']]
    for ch in JOIN:
        put(ch+'0',ch,0,0); put(ch+'1',ch+ZWJ,0,1); put(ch+'2',ZWJ+ch+ZWJ,1,1); put(ch+'3',ZWJ+ch,1,0)
    for ch in RIGHT: put(ch+'0',ch,0,0); put(ch+'3',ZWJ+ch,1,0)
    put('ء0','ء',0,0)
    for al in 'اأإآ': put('ل'+al+'0','ل'+al,0,0); put('ل'+al+'3',ZWJ+'ل'+al,1,0)
    json.dump(out,open('pen/strokes.json','w'),ensure_ascii=False,separators=(',',':')); print(JOIN,RIGHT); print(len(out),len(json.dumps(out,ensure_ascii=False,separators=(',',':'))))
