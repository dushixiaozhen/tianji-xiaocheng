# 新地图拍照： s1.py 地图 '[[x,z,dist,yaw,tilt]]' 前缀 [额外js]
import asyncio,sys,json
from playwright.async_api import async_playwright
async def main(mid,views,out,js=''):
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    c=await b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,device_scale_factor=1);pg=await c.new_page();er=[];pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:600]));pg.on('console',lambda m:m.type=='error' and er.append(m.text[:500]))
    pg.set_default_timeout(60000);await pg.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    await pg.goto('http://localhost:8791/new.html?app=1');
    try:await pg.wait_for_function('!!(window.__nc&&window.__T1)',timeout=40000)
    except Exception:print(er[:6]);return
    print(await pg.evaluate("""([m,js])=>{const t=performance.now();const r=__T1(m,js);return [r,Math.round(performance.now()-t)+'毫秒']}""",[mid,js]))
    await pg.wait_for_timeout(2500)
    for i,v in enumerate(json.loads(views)):
      await pg.evaluate("v=>{const c=__cam;c.tx=v[0];c.tz=v[1];c.dist=v[2];c.yaw=v[3];c.tilt=v[4]||0;__T1u()}",v);await pg.wait_for_timeout(2500);await pg.screenshot(path=f'{out}{i}.png')
    print(await pg.evaluate("JSON.stringify(__rinfo())"),er[:6]);await b.close()
a=sys.argv[1:]
if len(a)>3 and a[3].endswith('.jsx'):a[3]=open(a[3]).read()
asyncio.run(main(*a))
