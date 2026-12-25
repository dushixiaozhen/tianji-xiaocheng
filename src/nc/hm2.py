import asyncio,sys,json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':844,'height':390},service_workers='block',has_touch=True,is_mobile=True,device_scale_factor=1.5);await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    pg=await c.new_page();pg.set_default_timeout(30000);er=[];pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:400]));await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__cam)',timeout=60000);await pg.wait_for_timeout(2500)
    await pg.evaluate("__T1('canyon2')");await pg.evaluate("()=>{window.__ph=.42;const c=__cam;c.tx=190;c.tz=40;c.dist=420;c.yaw=.5;c.tilt=.05;__T1u()}")
    tip=lambda:pg.evaluate("document.querySelector('#nr_tip').textContent+' ['+document.querySelector('#nr_ok').disabled+']'")
    async def tx(t):
      await pg.get_by_text(t,exact=True).locator('visible=true').first.tap();await pg.wait_for_timeout(500)
    await pg.locator('#nc_go').tap();await pg.wait_for_timeout(400);await pg.locator('#nc_l button[data-t=road]').tap();await pg.wait_for_timeout(1500);await pg.screenshot(path='/tmp/n0.png')
    n=1
    for (A,B) in json.loads(sys.argv[1]):
      await pg.evaluate("([a,b])=>{const c=__cam;c.tx=(a[0]+b[0])/2;c.tz=(a[1]+b[1])/2;c.dist=420;__T1u()}",[A,B]);await pg.wait_for_timeout(700)
      for q in (A,B):
        await pg.touchscreen.tap(*await pg.evaluate("([x,z])=>__scr(x,z)",q));await pg.wait_for_timeout(900)
      print(A,B,await tip());await pg.screenshot(path=f'/tmp/n{n}.png');n+=1
      if await pg.locator('#nr_wd').is_visible():
        await pg.locator('#nr_wd').tap();await pg.wait_for_timeout(900);print('  绕',await tip(),await pg.evaluate("document.querySelector('#nc_pf span').textContent"));await pg.screenshot(path=f'/tmp/nw{n}.png')
      if await pg.locator('#nr_ok').is_enabled():await pg.locator('#nr_ok').tap();await pg.wait_for_timeout(1500);print('  修',await tip())
      if await pg.locator('#rb_s').is_visible():print('  换起点');await pg.locator('#rb_s').tap()
      else:
       try:await pg.locator('#nr_no').tap(timeout=1500)
       except Exception:pass
      await pg.wait_for_timeout(500)
    await pg.screenshot(path=f'/tmp/n{n}.png');print(er[:3]);await b.close()
asyncio.run(main())
