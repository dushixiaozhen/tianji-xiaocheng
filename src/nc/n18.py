import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,device_scale_factor=2);pg=await c.new_page();er=[];pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:500]))
    pg.set_default_timeout(60000);await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__T1)');await pg.evaluate("__T1('oasis')");await pg.wait_for_timeout(15000);print('卡的时候自己降',await pg.evaluate("JSON.stringify(__nc.perf())"))
    await pg.evaluate("__nc.open('set')");await pg.wait_for_timeout(1000);await pg.evaluate("document.querySelector('[data-gf]').scrollIntoView({block:'center'})");await pg.wait_for_timeout(300);await pg.locator('[data-gf]').tap();await pg.wait_for_timeout(1500);await pg.screenshot(path='/tmp/s0.png');await pg.locator('[data-gq=hi]').tap();await pg.wait_for_timeout(2500);print(await pg.evaluate("JSON.stringify(__nc.perf())"));await pg.evaluate("document.querySelector('#mbox .u2head button:not(.ncb)').click()");await pg.wait_for_timeout(2500);await pg.screenshot(path='/tmp/s1.png');print(er);await b.close()
asyncio.run(main())
