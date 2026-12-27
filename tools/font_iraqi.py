# Readex Pro has no پ چ گ ک ی. They are built here from its own letters and dots, so Iraqi words and names keep one font.
import copy,sys
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import Glyph, GlyphComponent
from fontTools.ttLib.tables.TupleVariation import TupleVariation
SRC='font/x_fontsource-variable-readex-pro-6.0.0.tgz/package/files/readex-pro-arabic-wght-normal.woff2'
t=TTFont(SRC); glyf=t['glyf']; gv=t['gvar']; hm=t['hmtx']; cm=t.getBestCmap(); gs=t['GSUB'].table
L={}
for f in gs.FeatureList.FeatureRecord:
    if f.FeatureTag in('init','medi','fina'):
        L[f.FeatureTag]=[ (st.ExtSubTable if hasattr(st,'ExtSubTable') else st) for li in f.Feature.LookupListIndex for st in gs.LookupList.Lookup[li].SubTable]
def forms(ch):
    n=cm[ord(ch)] if isinstance(ch,str) and len(ch)==1 else ch; o={'isol':n}
    for k in L: 
        for st in L[k]:
            if n in getattr(st,'mapping',{}): o[k]=st.mapping[n]
    return o
def bbox(n):
    g=glyf[n]; g.recalcBounds(glyf); return g.xMin,g.yMin,g.xMax,g.yMax
beh,jeem,kaf,theh=forms('ب'),forms('ج'),forms('ك'),forms('ث'); print(beh,jeem,kaf)
three=[c.glyphName for c in glyf[theh['isol']].components][1]; print('three dots',three,bbox(three),'195',bbox('glyph00195'))
order=t.getGlyphOrder()
def comp(name,x,y,sy=None):
    c=GlyphComponent(); c.glyphName=name; c.x,c.y=int(x),int(y); c.flags=0x1000 if False else 0x4
    if sy: c.transform=[[1,0],[0,sy]]
    return c
def add(name,base_glyph,comps,vars_):
    g=Glyph(); g.numberOfContours=-1; g.components=comps; comps[0].flags|=0x200    # keeps the metrics of the letter it is made from
    glyf.glyphs[name]=g; order.append(name); g.recalcBounds(glyf); hm.metrics[name]=(hm.metrics[base_glyph][0],g.xMin); gv.variations[name]=vars_
new={}
def dotted(base,newname,uni):
    f={}
    for k,n in base.items():
        g=glyf[n]; assert g.isComposite() and len(g.components)==2,n
        b,d=g.components; dx0,dy0,dx1,dy1=bbox(d.glyphName); cx=d.x+(dx0+dx1)/2; top=d.y+dy1
        # one dot becomes three below: the upside-down triangle, its top edge where the single dot started
        x0,y0,x1,y1=bbox(three); c=comp(three,cx-(x0+x1)/2,top+y0,-1)
        nm=newname if k=='isol' else f'{newname}.{k}'; add(nm,n,[comp(b.glyphName,b.x,b.y),c],copy.deepcopy(gv.variations.get(n,[]))); f[k]=nm
    new[uni]=f
order=t.getGlyphOrder()[:]; 
dotted(beh,'uni067E',0x67E); dotted(jeem,'uni0686',0x686)
# gaf: kaf with a second stroke, parallel to its arm and as heavy as its stem at every weight
from fontTools.varLib import instancer
def stem(w):
    q=instancer.instantiateVariableFont(TTFont(SRC),{'wght':w}); g=q['glyf'][q.getBestCmap()[0x627]]; g.recalcBounds(q['glyf']); return g.xMax-g.xMin
T={w:stem(w) for w in (160,400,700)}; print('stem',T)
import math
def bar(x0,y0,x1,y1,w):       # a flat-ended stroke round its middle line
    a=math.atan2(y1-y0,x1-x0); nx,ny=-math.sin(a)*w/2,math.cos(a)*w/2
    return [(x0-nx,y0-ny),(x0+nx,y0+ny),(x1+nx,y1+ny),(x1-nx,y1-ny)]
from fontTools.ttLib.tables._g_l_y_f import GlyphCoordinates
from fontTools.ttLib.tables import ttProgram
def bar_glyph(name,L,H):
    P={w:[(round(x),round(y)) for x,y in bar(0,0,L,H,T[w]*.86)] for w in T}
    g=Glyph(); g.numberOfContours=1; g.endPtsOfContours=[3]; g.coordinates=GlyphCoordinates(P[400]); g.flags=bytearray([1]*4); g.program=ttProgram.Program(); g.program.fromBytecode(b'')
    glyf.glyphs[name]=g; order.append(name); g.recalcBounds(glyf); hm.metrics[name]=(0,g.xMin)
    d=lambda w:[(a[0]-b[0],a[1]-b[1]) for a,b in zip(P[w],P[400])]+[(0,0)]*4
    gv.variations[name]=[TupleVariation({'wght':(-1.0,-1.0,0.0)},d(160)),TupleVariation({'wght':(0.0,1.0,1.0)},d(700))]
bar_glyph('gafbar',285,150); bar_glyph('gafbar.top',215,84)
f={}
for k,n in kaf.items():
    bx0,by0,bx1,by1=bbox(n); arm=k in('init','medi'); b='gafbar' if arm else 'gafbar.top'; X0,Y0,X1,Y1=bbox(b)
    c=GlyphComponent(); c.glyphName=b; c.flags=4; c.x=int(bx1-X1+(-14 if arm else 46)); c.y=int(by1-Y1+(196 if arm else 214))
    vs=[]
    for v in gv.variations.get(n,[]):
        ph=v.coordinates[-4:]; vs.append(TupleVariation(dict(v.axes),[(0,0),(0,0)]+[p if p is not None else (0,0) for p in ph]))
    nm='uni06AF' if k=='isol' else f'uni06AF.{k}'; add(nm,n,[comp(n,0,0),c],vs); f[k]=nm
new[0x6AF]=f
t.setGlyphOrder(order); glyf.glyphOrder=order
if hasattr(glyf,'_reverseGlyphOrder'): del glyf._reverseGlyphOrder
for u,f in new.items():
    for st in t['cmap'].tables:
        if st.isUnicode(): st.cmap[u]=f['isol']
    for k in ('init','medi','fina'):
        if k in f: L[k][0].mapping[f['isol']]=f[k]
yeh,alm=forms('ي'),forms('ى')
for st in t['cmap'].tables:
    if st.isUnicode(): st.cmap[0x6A9]=cm[0x643]; st.cmap[0x6CC]=cm[0x649]
# Persian yeh takes its dots back when it joins forward
for k in ('init','medi'):
    if cm[0x649] not in L[k][0].mapping and k in yeh: L[k][0].mapping[cm[0x649]]=yeh[k]
h=t['HVAR'].table; vm=getattr(h,'AdvWidthMap',None)
src={ 'uni067E':beh,'uni0686':jeem,'uni06AF':kaf }
if vm is None: print('direct HVAR map'); 
else:
    for nm,b in src.items():
        for k,n in b.items(): vm.mapping[nm if k=='isol' else f'{nm}.{k}']=vm.mapping[n]
t['maxp'].numGlyphs=len(order); 
if 'GDEF' in t and t['GDEF'].table.GlyphClassDef:
    for n in order[-12:]: t['GDEF'].table.GlyphClassDef.classDefs[n]=1
t.flavor='woff2'; t.save('site/src/readex-ar.woff2'); print('saved',len(order))
