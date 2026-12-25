import asyncio
from playwright.async_api import async_playwright
exec(open('u5.py').read().split('async def main')[0])
CHK=CHK.replace("+' 地'+","+' 路面网格'+(()=>{let n=0;__nc.scene().traverse(o=>{if(o.isMesh&&o.frustumCulled===false&&o.geometry.attributes.position&&o.visible)n++});return n})()+' 地'+")
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);er=[]
    for name,delay,wait in(('不等示范城',None,300),('示范城晚到',4000,300),('慢慢点',0,3000)):
     for L in(0,5):
      c=await b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,service_workers='block')
      await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
      async def demo(r):
        if delay is None:return await r.abort()
        await asyncio.sleep(delay/1000);await r.continue_()
      await c.route('**/demo.json*',demo)
      async def new():
        pg=await c.new_page();pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:400]));pg.set_default_timeout(90000);await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__T1)');return pg
      pg=await new();s=await pg.evaluate("js=>__T1('canyon2',js)",J+"SIM.TERR.clear();SIM.FLAT.clear();return JSON.stringify(city.serialize())")
      await pg.evaluate("([s,L])=>{window.save=()=>{};localStorage.setItem('tianji-nc1',s);localStorage.setItem('tianji-nc-ql',L)}",[s,L]);await pg.close()
      for i in range(2):
        pg=await new();await pg.wait_for_timeout(wait);await pg.evaluate("document.querySelector('#nt_go').click()");await pg.wait_for_timeout(7000);print(name,L,i,await pg.evaluate(CHK))
        await pg.evaluate("()=>{const c=__cam;c.tx=200;c.tz=-40;c.dist=300;c.yaw=-1.2;c.tilt=.3;__T1u()}");await pg.wait_for_timeout(1500);await pg.screenshot(path=f'/tmp/y_{delay}_{L}_{i}.png');await pg.close()
      await c.close()
    print(er[:4]);await b.close()
asyncio.run(main())
