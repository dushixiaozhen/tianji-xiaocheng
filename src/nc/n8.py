import asyncio,sys
from playwright.async_api import async_playwright
VW,VH=(390,844) if len(sys.argv)>1 else (844,390)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    c=await b.new_context(viewport={'width':VW,'height':VH},has_touch=True,is_mobile=True);pg=await c.new_page();pg.set_default_timeout(40000);er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]));pg.on('console',lambda m:m.type=='error' and '404' not in m.text and er.append(m.text[:300]))
    await pg.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    k=0
    async def s(w=700):
      nonlocal k;await pg.wait_for_timeout(w);await pg.screenshot(path=f'/tmp/r{k}.png');k+=1
    await pg.goto('http://localhost:8791/new.html');await pg.wait_for_timeout(4000);await pg.evaluate("__T1('island')");await pg.wait_for_timeout(2500);await s()
    cam=lambda x,z,d,y=.5,t=0:pg.evaluate(f"Object.assign(__nr.cm,{{x:{x},z:{z},d:{d},yaw:{y}}});__cam.tilt={t};__nr.setCam()")
    async def tp(x,z,h=0):
      q=await pg.evaluate(f"__nr.scr({{x:{x},z:{z},h:{h}}})");await pg.touchscreen.tap(*q);await pg.wait_for_timeout(500)
    T=lambda:pg.inner_text('#nr_tip')
    await pg.tap('#nc_go');await pg.wait_for_timeout(150);await pg.tap('#nc_l [data-t=road]');await s()
    await pg.wait_for_timeout(50);await s(300)
    await pg.tap('#nc_rb [data-n="2"]');await pg.wait_for_timeout(200)
    w=await pg.evaluate("(()=>{const o=[];for(let x=-400;x<500;x+=10)if(NRL.wet({x,z:120}))o.push(x);return[o[0],o[o.length-1]]})()");print('水',w)
    a,z=w;await cam((a+z)/2,120,420);await tp(a-70,120);await tp(z+60,120);await s();print(await T())
    if await pg.is_enabled('#nr_ok'):await pg.tap('#nr_ok')
    await pg.wait_for_timeout(500);await cam((a+z)/2,120,300,.9,-.3);await s(1500)
    # 匝道：从桥边上接出去，落在水上
    await pg.evaluate("document.querySelector('#nr_no').click()");await pg.wait_for_timeout(200)
    await pg.wait_for_timeout(50);await pg.tap('#nc_rb [data-c=ic]');await pg.wait_for_timeout(200);await pg.tap('#nr_pad',position={'x':VW-20,'y':VH//2}) if False else None
    await pg.evaluate("document.querySelector('.rp.on')&&document.querySelector('.rp.on').classList.remove('on')")
    await cam((a+z)/2,60,420);await tp(a-40,126);await tp((a+z)/2+30,20);await s();print('匝道',await T(),await pg.is_enabled('#nr_ok'))
    if await pg.is_enabled('#nr_ok'):await pg.tap('#nr_ok');await pg.wait_for_timeout(1200)
    await cam((a+z)/2,80,260,.9,-.3);await s(1200)
    await pg.evaluate("document.querySelector('#nr_no').click()");await pg.wait_for_timeout(300)
    await pg.tap('#nc_rb [data-e="2"]');await s(300);await pg.tap('#nc_rm [data-m=del]');await s(300)
    await pg.tap('#rb_x');await pg.wait_for_timeout(300);await pg.tap('#nc_go');await pg.wait_for_timeout(150);await pg.tap('#nc_l [data-t=zone]');await s();await pg.tap('#zones button');await s()
    await pg.tap('#nc_go');await pg.wait_for_timeout(150);await pg.tap('#nc_l [data-t=svc]');await s()
    print(k,er[:5],await pg.evaluate("[__city.net.X.R.size,__city.net.X.segs.size,Math.round(__city.money)]"))
asyncio.run(main())
