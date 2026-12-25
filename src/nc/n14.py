# 真的点按钮：放水源、点大坝、买卖电
import asyncio,sys
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,device_scale_factor=1);pg=await c.new_page();er=[];pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:600]));pg.on('console',lambda m:m.type=='error' and '404' not in m.text and er.append(m.text[:500]))
    pg.set_default_timeout(60000);await pg.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__T1)')
    await pg.evaluate("js=>__T1('canyon2',js)",open('c2.jsx').read());await pg.wait_for_timeout(2500)
    await pg.evaluate("()=>{const c=__cam;c.tx=-150;c.tz=60;c.dist=260;c.yaw=.6;c.tilt=0;__T1u()}")
    async def tap(s):
      e=pg.locator(s).first;await e.tap(timeout=45000);await pg.wait_for_timeout(500)
    await tap('#nc_go');await tap('#nc_l [data-t=svc]');await tap('#umodes [data-k=terr]');await pg.screenshot(path='/tmp/e0.png');await tap('#terr [data-k=spring]');await pg.wait_for_timeout(500)
    await pg.touchscreen.tap(420,230);await pg.wait_for_timeout(1500);await pg.screenshot(path='/tmp/e1.png')
    print('水源',await pg.evaluate("JSON.stringify(SIM.WAT.USER)"))
    await tap('#info [data-q="0.5"]');await tap('#info [data-l="1"]');await pg.evaluate("()=>{for(let i=0;i<1500;i++)SIM.WAT.step(1)}");await pg.wait_for_timeout(1500);await tap('#info [data-x="0"]');await pg.screenshot(path='/tmp/e2.png')
    print(await pg.evaluate("JSON.stringify(SIM.WAT.USER)"));await tap('#nc_tx')
    await pg.evaluate("()=>{const c=__cam;c.tx=260;c.tz=404;c.dist=200;c.yaw=.2;c.tilt=0;__T1u()}");await pg.wait_for_timeout(800)
    q=await pg.evaluate("()=>__nr.scr({x:260,z:404,h:30})");await pg.touchscreen.tap(q[0],q[1]);await pg.wait_for_timeout(1200);await pg.screenshot(path='/tmp/e3.png')
    if await pg.locator('#ncDam').count():
      await tap('[data-dm="2"]');await tap('[data-gt="1"]');print(await pg.evaluate("()=>document.querySelector('#ncDam').innerText.replace(/\\n+/g,' | ')"))
    await pg.evaluate("__nc.open('budget')");await pg.wait_for_timeout(800);await tap('[data-epw=buy]');await pg.locator('[data-epw=buy]').scroll_into_view_if_needed();await pg.screenshot(path='/tmp/e4.png')
    print(er[:6]);await b.close()
asyncio.run(main())
