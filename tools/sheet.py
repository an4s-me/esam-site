# contact sheet: python3 sheet.py out.jpg H "file:y0:w" ...   (each column: file cropped from y0, scaled to width w)
import sys
from PIL import Image
out,H=sys.argv[1],int(sys.argv[2]); cols=[]
for a in sys.argv[3:]:
    f,y,w=a.rsplit(':',2); im=Image.open(f).convert('RGB'); s=int(w)/im.width; h=int(H/s); im=im.crop((0,int(y),im.width,min(im.height,int(y)+h))); cols.append(im.resize((int(w),max(1,round(im.height*s))),Image.LANCZOS))
o=Image.new('RGB',(sum(c.width+8 for c in cols)-8,H),(255,0,120)); x=0
for c in cols: o.paste(c,(x,0)); x+=c.width+8
o.save(out,quality=84); print(o.size)
