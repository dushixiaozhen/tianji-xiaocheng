import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);er=[]
    for k,(w,h) in enumerate([(844,390),(390,844)]):
      c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,service_workers='block',device_scale_factor=1.5);await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
      async def slow(r):
        await asyncio.sleep(1.5);await r.continue_()
      await c.route('**/track.js*',slow)
      pg=await c.new_page();pg.on('pageerror',lambda e:er.append(str(e)[:300]));pg.set_default_timeout(90000)
      await pg.goto('http://localhost:8791/new.html?app=1',wait_until='commit');await pg.wait_for_timeout(900);await pg.screenshot(path=f'/tmp/b{k}0.png')
      await pg.wait_for_function('!!(window.__nc&&window.__T1)&&!document.querySelector("#load")');await pg.wait_for_timeout(1500);await pg.screenshot(path=f'/tmp/b{k}1.png')
      await pg.evaluate("__T1('canyon2');__nc.fin();window.save&&save()");await pg.evaluate("__nc.open('save')");await pg.wait_for_timeout(300);await pg.evaluate("document.querySelector('#modal').style.display='none';__nc.open('home')");await pg.wait_for_timeout(4000);await pg.screenshot(path=f'/tmp/b{k}2.png');await c.close()
    print(er);await b.close()
asyncio.run(main())
