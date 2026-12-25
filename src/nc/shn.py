from PIL import Image
import os
for k,r in((1,range(0,8)),(2,range(8,16))):
  W=Image.new('RGB',(1690,1568))
  for j,i in enumerate(r):
    f=f'/tmp/n{i}.png'
    if os.path.exists(f):W.paste(Image.open(f).convert('RGB').resize((844,390)),((j%2)*846,(j//2)*392))
  W.save(f'/tmp/sh{k}.png')
