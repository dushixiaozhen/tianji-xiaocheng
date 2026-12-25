from fontTools.ttLib import TTCollection
from fontTools.pens.svgPathPen import SVGPathPen
import subprocess,json
p=subprocess.run("fc-list | grep -i 'SansCJK-Black' | head -1 | cut -d: -f1",shell=True,capture_output=True,text=True).stdout.strip()
c=TTCollection(p);f=[x for x in c.fonts if 'SC' in x['name'].getDebugName(1)][0];g=f.getGlyphSet();m=f.getBestCmap();o=[]
for ch in '掌中之城':
    q=SVGPathPen(g,lambda v:str(round(v)));g[m[ord(ch)]].draw(q);o.append(q.getCommands())
open('logo.js','w').write('const LOGO='+json.dumps(o)+';\n');print([len(x) for x in o],f['head'].unitsPerEm)
