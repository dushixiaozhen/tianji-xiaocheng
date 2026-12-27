import json,os
from PIL import Image
L=[k for k,*_ in json.load(open('/tmp/sv.json')) if os.path.exists(f'/tmp/th/{k}.png')]
W=Image.new('RGB',(12*192,((len(L)+11)//12)*132),'#8fae72')
for i,k in enumerate(L):
    im=Image.open(f'/tmp/th/{k}.png').convert('RGB');w,h=im.size;t=192/132;cw=min(w,int(h*t));im=im.crop(((w-cw)//2,0,(w+cw)//2,h)).resize((192,132),Image.LANCZOS);W.paste(im,((i%12)*192,(i//12)*132))
W.save('/home/claude/nc/svpic.jpg',quality=76);json.dump(L,open('/home/claude/nc/svpic.json','w'));print(len(L),W.size,os.path.getsize('/home/claude/nc/svpic.jpg'))
