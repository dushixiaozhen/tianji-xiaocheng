import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);er=[];c=await b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,service_workers='block');await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    async def new():
      pg=await c.new_page();pg.on('pageerror',lambda e:er.append(str(e)[:300]));pg.set_default_timeout(90000);await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__T1)');return pg
    pg=await new();s=await pg.evaluate("js=>__T1('canyon2',js)",open('c9.jsx').read().rsplit('return o',1)[0]+"return JSON.stringify(city.serialize())")
    await pg.evaluate("s=>{window.save=()=>{};localStorage.setItem('tianji-nc1',s)}",s);await pg.close()
    pg=await new();await pg.wait_for_function('!document.querySelector("#load")');await pg.wait_for_timeout(1500);await pg.screenshot(path='/tmp/c0.png')
    await pg.locator('#nt_go').tap();await pg.wait_for_timeout(3500);await pg.evaluate("()=>{const c=__cam;c.tx=200;c.tz=-40;c.dist=420;c.yaw=-1.2;c.tilt=.1;__T1u()}");await pg.wait_for_timeout(2500);await pg.screenshot(path='/tmp/c1.png')
    await pg.evaluate("__nc.open('home')");await pg.wait_for_timeout(4000);await pg.locator('#nt_new').tap();await pg.wait_for_timeout(1500);await pg.screenshot(path='/tmp/c2.png');await pg.locator('#pk_b').tap();await pg.wait_for_timeout(4000);await pg.locator('#nt_load').tap();await pg.wait_for_timeout(2500);await pg.screenshot(path='/tmp/c3.png')
    print(er);await b.close()
asyncio.run(main())
