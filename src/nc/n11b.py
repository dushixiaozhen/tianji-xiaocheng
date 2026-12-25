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
    B=lambda a:pg.tap('#nc_rb '+a)
    k=0
    async def shot(w=500):
      nonlocal k;await pg.wait_for_timeout(w);await pg.screenshot(path=f'/tmp/w{k}.png');k+=1
    await pg.tap('#nc_go');await shot();await pg.tap('#nc_l [data-t=road]');await pg.wait_for_timeout(300)
    await B('[data-o="1"]');await cam(-240,-40,420);await tp(-240,-140);await tp(-240,60);await pg.tap('#nr_ok');await pg.wait_for_timeout(400);await pg.tap('#rb_u');await pg.wait_for_timeout(200)
    await pg.tap('#nc_rb [data-e="2"]');await pg.tap('#nc_rm [data-m=up]');D="[...__city.net.X.R.values()].filter(r=>r.ow).map(r=>[r.a,r.b]).join()";a=await pg.evaluate(D);await tp(-240,20);print('换向',a,'→',await pg.evaluate(D),await pg.inner_text('#nr_tip'))
    await B('[data-o="0"]');await tp(-240,20);print('改双向',await pg.evaluate(D),await pg.inner_text('#nr_tip'))
    await B('[data-c=hw]');await shot();print('高速按钮',await pg.inner_text('#nc_rb'));await tp(-100,-140);await tp(130,-140);print(await pg.inner_text('#nr_tip'));await pg.tap('#nr_ok');await pg.wait_for_timeout(500);print('双向高速 段数',await pg.evaluate("[...__city.net.X.segs.values()].map(s=>[s.n,s.tw])"));await pg.tap('#rb_u');await B('[data-o="1"]');await cam(0,-40,420);await tp(-100,60);await tp(130,60);print(await pg.inner_text('#nr_tip'));await pg.tap('#nr_ok');await pg.wait_for_timeout(400);print('加单行后',await pg.evaluate("__city.net.X.segs.size"));await pg.tap('#rb_u');await cam(0,-40,330);await shot()
    await cam(-120,-40,110);await shot(900)
    await pg.tap('#rb_x');await pg.tap('#nc_layer');await shot();await pg.tap('#nc_layer')
    for t in('svc','pt','bull','zone'):
      await pg.evaluate("document.body.classList.contains('lb')||document.querySelector('#nc_go').click()");await pg.wait_for_timeout(200)
      if not await pg.is_visible('#nc_l'):await pg.tap('#nc_go')
      await pg.tap(f'#nc_l [data-t={t}]');await pg.wait_for_timeout(400);await pg.evaluate("document.querySelector('#modal').style.display='none'");await shot(500)
    await pg.evaluate("__nc.tool('view');document.body.classList.remove('u2open')");await pg.wait_for_timeout(300);await pg.tap('#nc_view');Q="[__cam.tx,__cam.tz,__cam.yaw,__cam.tilt,__cam.dist].map(v=>+v.toFixed(2))"
    print(await pg.evaluate(Q));await drag((200,200),(300,260));print('左手走',await pg.evaluate(Q));await drag((600,200),(500,200));print('右手转',await pg.evaluate(Q));await shot(300)
    for _ in range(3):await drag((600,300),(600,60))
    await shot(600)
    for _ in range(5):await drag((600,60),(600,330))
    await shot(600);print(await pg.evaluate(Q),er);await pg.tap('#nc_ox');await pg.wait_for_timeout(300);print(await pg.evaluate(Q))
asyncio.run(main())
