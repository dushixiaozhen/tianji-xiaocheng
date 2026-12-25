import asyncio,sys
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':844,'height':390},device_scale_factor=1);pg=await c.new_page()
    pg.set_default_timeout(60000);await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__T1)')
    f="()=>JSON.stringify(__nc.dbgT())"
    for m in['canyon2','oasis','delta2','canyon2']:
      await pg.evaluate(f"__T1('{m}')");print(m,await pg.evaluate(f));await pg.wait_for_timeout(2500);print('  2.5秒后',await pg.evaluate(f))
    await b.close()
asyncio.run(main())
