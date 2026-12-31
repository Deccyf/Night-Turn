import sys
from PIL import Image
names=sys.argv[2:]; ims=[Image.open(n) for n in names]; w,h=ims[0].size; c=min(6,len(ims)); S=Image.new('RGB',(w*c,h*((len(ims)+c-1)//c)),(70,66,78))
for i,m in enumerate(ims): S.paste(m,((i%c)*w,(i//c)*h),m if m.mode=='RGBA' else None)
S.save(sys.argv[1])
