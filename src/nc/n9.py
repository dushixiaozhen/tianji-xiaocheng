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
    await pg.tap('#nc_go');await pg.wait_for_timeout(150);await pg.tap('#nc_l [data-t=road]');await cam(-250,-40,260)
    await drag((500,150),(350,150));print('没起点时拖=挪地图',await st())
    await cam(-250,-40,260);await tp(-380,-40);print('放起点',await st())
    await drag((500,250),(380,180));print('有起点时拖=挪地图，不放终点',await st())
    await cam(-250,-40,260);await tp(-200,-40);print('放终点',await st(),await pg.inner_text('#nc_lb'))
    q=await pg.evaluate("__nr.scr({x:-200,z:-40,h:0})");await drag(q,(q[0]+60,q[1]));print('拖圆圈=调终点',await st(),await pg.inner_text('#nc_lb'))
    await pg.tap('#nr_ok');await pg.wait_for_timeout(400);print('修',await st());await pg.tap('#rb_u');await pg.wait_for_timeout(400);print('放弃接着修',await st())
    await cam(-280,-40,420);await tp(-280,-140);await tp(-280,60);await pg.tap('#nr_ok');await pg.wait_for_timeout(600);print('十字',await st())
    await pg.tap('#rb_u');await pg.wait_for_timeout(200);await pg.tap('#rb_x');await pg.wait_for_timeout(400);await cam(-280,-40,200);await tp(-280,-40);await pg.wait_for_timeout(500);await pg.screenshot(path='/tmp/s0.png');print(await pg.inner_text('#info'));await pg.tap('#ncLt');await pg.wait_for_timeout(400);print(await pg.inner_text('#info'))
    await pg.tap('#nc_undo');await pg.wait_for_timeout(300);await pg.tap('#nc_undo');await pg.wait_for_timeout(400);print('撤销两次',await st());
    await pg.tap('#nc_menu');await pg.tap('[data-k=help]');await pg.wait_for_timeout(500);await pg.screenshot(path='/tmp/s1.png');await pg.tap('.ncb');await pg.tap('[data-k=cash]');await pg.wait_for_timeout(300);print('加钱',await st(),er)
    await pg.evaluate("document.dispatchEvent(new Event('visibilitychange'))");await pg.reload();await pg.wait_for_timeout(5000);await pg.tap('#nt_go');await pg.wait_for_timeout(1500);print('重开',await st(),er)
asyncio.run(main())
