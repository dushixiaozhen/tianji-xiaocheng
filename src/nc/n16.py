import asyncio,sys
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,device_scale_factor=1);pg=await c.new_page();er=[];pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:600]));pg.on('console',lambda m:m.type in('error','warning') and '404' not in m.text and 'GL' not in m.text and er.append(m.text[:400]))
    pg.set_default_timeout(60000);await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__T1)')
    print(await pg.evaluate("js=>__T1('delta2',js)",open('c3.jsx').read().replace('360*20','200*20')));await pg.evaluate("document.querySelector('#modal').style.display='none'")
    async def tap(s,w=500):
      await pg.locator(s).first.tap(timeout=45000);await pg.wait_for_timeout(w)
    async def look(x,z,d,yaw=0,t=.2):
      await pg.evaluate("v=>{const c=__cam;c.tx=v[0];c.tz=v[1];c.dist=v[2];c.yaw=v[3];c.tilt=v[4];__T1u()}",[x,z,d,yaw,t]);await pg.wait_for_timeout(700)
    async def pt(x,z):
      q=await pg.evaluate("([x,z])=>__nr.scr({x,z,h:SIM.height(x,z)})",[x,z]);await pg.touchscreen.tap(*q);await pg.wait_for_timeout(700)
    async def ok():
      if await pg.evaluate('!!(__nr.st.plan&&__nr.st.plan.ok)'):await tap('#nr_ok',700)
      else:print('  修不了');
    async def tipx(n):
      print(n,await pg.evaluate("[document.querySelector('#nr_tip').textContent,!!(__nr.st.plan&&__nr.st.plan.ok),NTK.get(SIM_net()).T.size].join(' | ')".replace('SIM_net()','__city.net')))
    await tap('#nc_go');await tap('#nc_l [data-t=road]',900);await tap('#nc_rb [data-c=tk]',600);await tipx('选轨道');await pg.screenshot(path='/tmp/r0.png')
    await look(-330,-190,420);await pt(-440,-74);await pt(-400,-340);await tipx('火车');await pg.screenshot(path='/tmp/r1.png');await ok();await tipx('修')
    await look(-150,-300,560);await pt(100,-400);await tipx('接着');await ok();await pg.evaluate("document.querySelector('#nr_no').click()")
    await tap('#nc_rb [data-k=path]',400);await look(30,60,300);await pt(30,-130);await pt(30,130);await tipx('步行道');await pg.screenshot(path='/tmp/r2.png');await ok();await pg.evaluate("document.querySelector('#nr_no').click()")
    await tap('#nc_rb [data-k=mrail]',400);await pt(-100,-100);await pt(160,100);await tipx('地铁');await ok();await pg.evaluate("document.querySelector('#nr_no').click()")
    await tap('#nc_rb [data-k=rail]',300);await look(60,-60,420);await pt(200,-300);await pt(200,260);await tipx('火车跨路');await ok();await pg.evaluate("document.querySelector('#nr_no').click()")
    await tap('#rb_x',500);await look(120,-40,240,.9,-.25);await pg.wait_for_timeout(1500);await pg.screenshot(path='/tmp/r3.png');await look(30,0,110,.6,-.35);await pg.wait_for_timeout(1500);await pg.screenshot(path='/tmp/r4.png');await look(-330,-300,260,.4,-.2);await pg.wait_for_timeout(1200);await pg.screenshot(path='/tmp/r5.png')
    await tap('#nc_undo',900);print('撤销后',await pg.evaluate("NTK.get(__city.net).T.size"));print(er[:6]);await b.close()
asyncio.run(main())
