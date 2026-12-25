# 用手指修大坝
import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,device_scale_factor=1);pg=await c.new_page();er=[];pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:600]))
    pg.set_default_timeout(60000);await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__T1)');await pg.evaluate("js=>__T1('canyon2',js)","const X=net.X,F=(x,z)=>({kind:'free',x,z,h:X.gnd({x,z}),up:0}),p=X.planCity({A:X.snapCity(()=>({x:-380,z:-40}),12),B:F(130,-40),k:2,mode:'line'});X.commitCity(p);after()");await pg.wait_for_timeout(3000)
    async def tap(s,w=500):
      await pg.locator(s).first.tap(timeout=45000);await pg.wait_for_timeout(w)
    async def pt(x,z):
      q=await pg.evaluate("([x,z])=>__nr.scr({x,z,h:SIM.height(x,z)})",[x,z]);await pg.touchscreen.tap(*q);await pg.wait_for_timeout(1200)
    await pg.evaluate("()=>{const c=__cam;c.tx=290;c.tz=60;c.dist=420;c.yaw=.1;c.tilt=.25;__T1u()}");await tap('#nc_go');await tap('#nc_l [data-t=svc]',800);await tap("#svcs [data-sc='0']",600);await pg.screenshot(path='/tmp/v0.png');await pg.evaluate("document.querySelector('#svcs .rt[data-k=dam]').scrollIntoView()");await tap("#svcs .rt[data-k=dam]",900)
    await pg.evaluate("()=>{const c=__cam;c.tx=290;c.tz=60;c.dist=420;c.yaw=.1;c.tilt=.25;__T1u()}");await pg.wait_for_timeout(400);await pt(180,60);await pg.screenshot(path='/tmp/v1.png');await pt(420,40);await pg.screenshot(path='/tmp/v2.png');print(await pg.evaluate("JSON.stringify([...__city.svc.values()].map(v=>[v.type,v.conn,v.crest,v.bed,v.W]))"),await pg.evaluate("document.querySelector('#toast').textContent+' / '+document.querySelector('#ctext').textContent"))
    for i in range(3):
      await pg.evaluate("()=>{for(let i=0;i<9000;i++)SIM.WAT.step(1);__city.connect&&__city.connect();__city.alloc()}");await pg.wait_for_timeout(700)
    print(await pg.evaluate("JSON.stringify([[...__city.svc.values()].map(v=>[v.conn,v.head,v.flow,SIM.svv(v,'power')]),__city.st.pwS,__city.st.pwOwn,__city.st.pwSell])"));await pg.screenshot(path='/tmp/v3.png');print(er);await b.close()
asyncio.run(main())
