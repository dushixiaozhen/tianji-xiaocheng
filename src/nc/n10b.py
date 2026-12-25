import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    c=await b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True);pg=await c.new_page();pg.set_default_timeout(40000);er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]))
    await pg.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    await pg.goto('http://localhost:8791/new.html');await pg.wait_for_timeout(4000);await pg.evaluate("__T1('island')");await pg.wait_for_timeout(2500)
    cam=lambda x,z,d,y=0,t=0:pg.evaluate(f"Object.assign(__nr.cm,{{x:{x},z:{z},d:{d},yaw:{y}}});__cam.tilt={t};__nr.setCam()")
    async def tp(x,z,h=0):
      q=await pg.evaluate(f"__nr.scr({{x:{x},z:{z},h:{h}}})");await pg.touchscreen.tap(*q);await pg.wait_for_timeout(500)
    st=lambda:pg.evaluate("[!!__nr.st.S,!!__nr.st.E,Math.round(__cam.tx),Math.round(__cam.tz),__city.net.X.R.size,Math.round(__city.money)]")
    async def drag(a,b):
      await pg.mouse.move(*a);await pg.mouse.down();await pg.mouse.move(*b,steps=8);await pg.mouse.up();await pg.wait_for_timeout(200)
    await pg.tap('#nc_go');await pg.wait_for_timeout(150);await pg.tap('#nc_l [data-t=road]');await pg.wait_for_timeout(50);await pg.tap('#nc_rb [data-o="1"]');await pg.wait_for_timeout(300);await pg.screenshot(path='/tmp/o0.png');await pg.tap('#nc_rb [data-n="2"]');await pg.wait_for_timeout(300)
    await cam(-230,-40,420);await tp(-380,-40);await tp(-120,-40);await pg.wait_for_timeout(300);await pg.screenshot(path='/tmp/o1.png');await pg.tap('#nr_ok');await pg.wait_for_timeout(300);await pg.tap('#rb_u')
    await pg.wait_for_timeout(200);await cam(-240,-40,420);await tp(-240,-140);await tp(-240,60);await pg.tap('#nr_ok');await pg.wait_for_timeout(300);await pg.tap('#rb_u');await cam(-240,-40,150);await pg.wait_for_timeout(1200);await pg.screenshot(path='/tmp/o2.png')
    await pg.tap('#nc_rb [data-e="2"]');await pg.tap('#nc_rm [data-m=up]');await pg.wait_for_timeout(300);D="[...__city.net.X.R.values()].filter(r=>r.ow).map(r=>[r.a,r.b]).join()";print(await pg.evaluate(D));await tp(-240,10);print(await pg.inner_text('#nr_tip'),await pg.evaluate(D));await pg.tap('#rb_u');await pg.wait_for_timeout(300);print(await pg.evaluate(D),er);await pg.screenshot(path='/tmp/o3.png')
asyncio.run(main())
