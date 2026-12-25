import asyncio,json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    c=await b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,device_scale_factor=1);pg=await c.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)[:400]));pg.on('console',lambda m:m.type=='error' and '404' not in m.text and er.append(m.text[:300]));pg.set_default_timeout(60000)
    await pg.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_timeout(4000);await pg.evaluate("(document.querySelector('#nt_go').style.display==='none'?document.querySelector('#nt_new'):document.querySelector('#nt_go')).click()");await pg.wait_for_timeout(500)
    cam=lambda x,z,d,y=0:pg.evaluate(f"()=>{{Object.assign(__nr.cm,{{x:{x},z:{z},d:{d},yaw:{y}}});__cam.tilt=.4;__nr.setCam()}}")
    async def tp(x,z,h=0):
      await cam(x,z,280);q=await pg.evaluate(f"__nr.scr({{x:{x},z:{z},h:{h}}})");await pg.touchscreen.tap(*q);await pg.wait_for_timeout(100)
    T=lambda:pg.inner_text('#nr_tip');B=lambda s:pg.tap('#nr_bot '+s);n=lambda:pg.evaluate("[__city.net.X.R.size,__city.net.X.segs.size,__city.net.segs.size,Math.round(__city.money)]")
    await pg.evaluate("document.querySelector('.tool[data-t=road]').click()")
    async def road(a,z,k,hop=0):
      await B('[data-c=city]');await B(f'[data-n="{k}"]');await B('[data-m=line]');await tp(*a);await tp(*z)
      if hop:await pg.tap('#nr_hop')
      print(await T(),await pg.is_enabled('#nr_ok'));await pg.tap('#nr_ok');await pg.wait_for_timeout(200)
      if await pg.is_visible('#nr_no'):await pg.tap('#nr_no')
    print(await n());await road((-380,-40),(100,-40),2);print(await n());await road((-100,-300),(-100,200),2);print(await n())
    await pg.tap('#nr_undo');await pg.wait_for_timeout(300);print('撤销后',await n());await road((-100,-300),(-100,200),2,1);print(await n())
    await pg.evaluate("__city.money=500000");await B('[data-c=ic]');await tp(-200,-36.4);await tp(-103.6,60);print('匝道',await T(),await pg.is_enabled('#nr_ok'))
    if await pg.is_enabled('#nr_ok'):await pg.tap('#nr_ok');await pg.wait_for_timeout(200)
    print(await n());await road((-370,-150),(-370,-420),1)
    await B('[data-m=del]');await tp(-370,-300);print('拆',await T(),await n())
    await road((100,220),(480,220),2);await cam(-50,-20,420,.4);await pg.wait_for_timeout(3000);await pg.screenshot(path='/tmp/e0.png')
    # 老的分区、拆除工具
    await pg.tap('#nr_bye');await pg.evaluate("document.querySelector('.tool[data-t=zone]').click()");await pg.wait_for_timeout(1500);await cam(-250,-40,260,.3);await pg.wait_for_timeout(1500);await pg.screenshot(path='/tmp/e1.png')
    await pg.evaluate("document.querySelector('.tool[data-t=bull]').click()");await cam(0,-40,200,0);q=await pg.evaluate("__nr.scr({x:20,z:-44,h:0})");await pg.mouse.move(*q);await pg.touchscreen.tap(*q);await pg.wait_for_timeout(1200);print('老拆除',await n());await pg.screenshot(path='/tmp/e2.png')
    await pg.reload();await pg.wait_for_timeout(4000);print('重开',await n());print(er[:6])
asyncio.run(main())
