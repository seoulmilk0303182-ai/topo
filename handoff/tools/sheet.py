import sys,glob,os
from PIL import Image,ImageDraw
d,out=sys.argv[1],sys.argv[2]; lim=int(sys.argv[3]) if len(sys.argv)>3 else 40
fs=sorted(glob.glob(d+'/img*'),key=lambda f:int(''.join(c for c in os.path.basename(f) if c.isdigit())))[:lim]
W=220;cols=6;rows=(len(fs)+cols-1)//cols
S=Image.new('RGB',(W*cols,W*rows),'white');dr=ImageDraw.Draw(S)
for i,f in enumerate(fs):
    try: im=Image.open(f).convert('RGB')
    except Exception: continue
    im.thumbnail((W-6,W-20)); x,y=(i%cols)*W,(i//cols)*W
    S.paste(im,(x+3,y+16)); dr.text((x+4,y+2),f"{os.path.basename(f)} {Image.open(f).size}",fill='red')
S.save(out)
