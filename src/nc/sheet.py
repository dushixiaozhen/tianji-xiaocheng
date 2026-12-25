import sys
from PIL import Image
F=sys.argv[2:];c=2;r=(len(F)+1)//2;o=Image.new('RGB',(1688,390*r))
for k,f in enumerate(F):o.paste(Image.open(f).convert('RGB'),((k%2)*844,(k//2)*390))
o.save(sys.argv[1])
