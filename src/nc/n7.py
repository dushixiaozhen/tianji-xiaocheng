import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    c=await b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True);pg=await c.new_page();pg.set_default_timeout(60000);er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]));pg.on('console',lambda m:m.type=='error' and '404' not in m.text and er.append(m.text[:300]))
    await pg.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    await pg.goto('http://localhost:8791/new.html');await pg.wait_for_timeout(4000);await pg.evaluate("document.querySelector('#nt_new').click()");await pg.wait_for_timeout(800)
    await pg.tap('#nc_l [data-t=road]');await pg.evaluate("Object.assign(__nr.cm,{x:-330,z:-40,d:260,yaw:.5});__nr.setCam()");await pg.wait_for_timeout(1500);await pg.screenshot(path='/tmp/g0.png')
    async def tp(x,z):
      q=await pg.evaluate(f"__nr.scr({{x:{x},z:{z},h:0}})");await pg.touchscreen.tap(*q);await pg.wait_for_timeout(600)
    await tp(-400,-40);await tp(-330,30);await pg.wait_for_timeout(900);await pg.screenshot(path='/tmp/g1.png');print(await pg.inner_text('#nr_tip'),await pg.inner_text('#nc_lb'),await pg.evaluate("__gA"),er)
asyncio.run(main())
