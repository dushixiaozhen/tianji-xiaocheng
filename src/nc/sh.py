import asyncio,json,sys
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    c=await b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,device_scale_factor=1);pg=await c.new_page();pg.set_default_timeout(60000)
    await pg.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    await pg.add_init_script("if(!localStorage.getItem('tianji-nc1'))localStorage.setItem('tianji-nc1',"+json.dumps(open('/tmp/city5.json').read())+")")
    await pg.goto('http://localhost:8791/new.html');await pg.wait_for_timeout(4000);await pg.evaluate("document.querySelector('#go').click()");await pg.wait_for_timeout(800)
    k=0
    async def s():
      nonlocal k;await pg.wait_for_timeout(700);await pg.screenshot(path=f'/tmp/u{k}.png');k+=1
    for t in('zone','svc','pt','bull'):
      await pg.evaluate("document.getElementById('u2build').click()");await pg.evaluate(f"document.querySelector('.tool[data-t={t}]').click()");await s()
    await pg.evaluate("document.querySelector('.tool[data-t=view]').click()");await pg.evaluate("document.getElementById('u2layer').click()");await s()
    await pg.evaluate("document.getElementById('u2menu').click()");await s()
asyncio.run(main())
