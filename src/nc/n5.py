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
    await B('[data-n="2"]');await tp(-380,-40);await tp(0,-40);await pg.tap('#nr_ok');await pg.wait_for_timeout(200);await pg.tap('#nr_no');await tp(-200,-250);await tp(-200,200);await pg.tap('#nr_ok');await pg.wait_for_timeout(200);print(await n());await pg.tap('#nr_bye')
    await pg.evaluate("document.querySelector('.tool[data-t=bull]').click()");await pg.wait_for_timeout(600)
    print(await pg.evaluate("()=>{const L=[...document.querySelectorAll('#bmode .zb')];const o=L.map(b=>b.dataset.k+b.innerText);L[0]&&L[0].click();return o}"));await pg.wait_for_timeout(400)
    await cam(-200,120,220,0);q=await pg.evaluate("__nr.scr({x:-200,z:120,h:0})");await pg.touchscreen.tap(*q);await pg.wait_for_timeout(1500);await pg.screenshot(path='/tmp/e3.png');print('老拆除后',await n());print(er[:5])
asyncio.run(main())
