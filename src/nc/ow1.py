import asyncio
from playwright.async_api import async_playwright
JS="""const X=net.X,F=(x,z)=>({kind:'free',x,z,h:X.gnd({x,z}),up:0});const p=X.planCity({A:F(-220,-40),B:F(40,-40),k:1,ow:1,mode:'line'});X.commitCity(p);after();return p.ok"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':844,'height':390},service_workers='block',has_touch=True,is_mobile=True);await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    pg=await c.new_page();pg.set_default_timeout(20000);er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]));await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__cam)',timeout=60000);await pg.wait_for_timeout(2500)
    print(await pg.evaluate("js=>__T1('canyon2',js)",JS));await pg.evaluate("()=>{const c=__cam;c.tx=-90;c.tz=-40;c.dist=230;c.yaw=0;c.tilt=.1;__T1u()}")
    st="()=>[...__city.net.X.R.values()].filter(r=>r.ow).map(r=>{const q=XR.at(r,r.L/2);return '单行'+r.k+' 朝'+(q.d.x>0?'右':'左')}).join()+' | '+document.querySelector('#nr_tip').textContent"
    async def tx(t):
      await pg.get_by_text(t,exact=True).locator('visible=true').first.tap();await pg.wait_for_timeout(600)
    await pg.locator('#nc_go').tap();await pg.wait_for_timeout(500);await pg.locator('#nc_l button[data-t=road]').tap();await pg.wait_for_timeout(900);print(await pg.evaluate(st))
    await tx('更多');await pg.screenshot(path='/tmp/ow0.png');await tx('升级');await pg.screenshot(path='/tmp/ow1.png')
    await tx('2车道');await tx('单行');print(await pg.evaluate(st))
    s=await pg.evaluate("__scr(-90,-40)")
    for i in range(3):
      await pg.touchscreen.tap(*s);await pg.wait_for_timeout(1500);print('点',i+1,await pg.evaluate(st))
    await pg.screenshot(path='/tmp/ow2.png');print(er);await b.close()
asyncio.run(main())
