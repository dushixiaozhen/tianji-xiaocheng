import asyncio,sys,json
from playwright.async_api import async_playwright
V={'canyon2':[330,120,620,2.5,-.62],'isles':[150,-300,1500,2.55,-.62],'snow':[-150,300,900,1.05,-.8],'delta2':[500,300,1500,-.9,-.55],'volcano':[400,-520,860,.12,-.8],'oasis':[200,120,640,.75,-.6]}
if len(sys.argv)>1:V={k:v for k,v in V.items() if k in sys.argv[1:]}
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':760,'height':440},device_scale_factor=1);pg=await c.new_page()
    pg.set_default_timeout(90000);await pg.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__T1)')
    for m,v in V.items():
      await pg.evaluate("([m,v])=>{__T1(m);window.__or=1;const c=__cam;c.tx=v[0];c.tz=v[1];c.dist=v[2];c.yaw=v[3];c.tilt=v[4];__T1u();for(const e of document.body.children)if(e.tagName!=='CANVAS'&&e.tagName!=='SCRIPT')e.style.visibility='hidden'}",[m,v]);await pg.wait_for_timeout(5000);await pg.screenshot(path=f'/tmp/m_{m}.png')
    await b.close()
asyncio.run(main())
from PIL import Image
import os
for m in V:
  i=Image.open(f'/tmp/m_{m}.png').convert('RGB').resize((640,370),Image.LANCZOS);i.save(f'/home/claude/nc/m_{m}.jpg',quality=80);print(m,os.path.getsize(f'/home/claude/nc/m_{m}.jpg'))
