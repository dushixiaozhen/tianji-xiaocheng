import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,device_scale_factor=1);pg=await c.new_page();er=[];pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:600]))
    pg.set_default_timeout(60000);await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__T1)');await pg.evaluate("__T1('canyon2')");await pg.wait_for_timeout(1500)
    async def tap(s,w=500):
      await pg.locator(s).first.tap(timeout=45000);await pg.wait_for_timeout(w)
    async def look(x,z,d):
      await pg.evaluate("v=>{const c=__cam;c.tx=v[0];c.tz=v[1];c.dist=v[2];c.yaw=0;c.tilt=.2;__T1u()}",[x,z,d]);await pg.wait_for_timeout(500)
    async def pt(x,z):
      q=await pg.evaluate("([x,z])=>__nr.scr({x,z,h:SIM.height(x,z)})",[x,z]);await pg.touchscreen.tap(*q);await pg.wait_for_timeout(800)
    async def st(n):
      print(n,await pg.evaluate("()=>{const X=__nr.net;return document.querySelector('#nr_tip').textContent+' | 路'+[...X.R.values()].map(r=>{const a=X.J.get(r.a),b=X.J.get(r.b);return r.id+(X.lk.has(r.id)?'锁':'')+':'+[a.x|0,a.z|0,b.x|0,b.z|0].join()}).slice(-9).join(' ; ')+' gen'+X.gen}"));await pg.screenshot(path=f'/tmp/u_{n}.png')
    await tap('#nc_go');await tap('#nc_l [data-t=road]',900);await look(-200,-40,420);await st('0')
    e=await pg.evaluate("SIM.GEN.roads[0].slice(-1)[0]");print(e)
    async def road(a,d):
      await pt(*a);await pt(*d)
      if await pg.evaluate('!!(__nr.st.plan&&__nr.st.plan.ok)'):await tap('#nr_ok',900)
      else:print('修不了',await pg.evaluate("document.querySelector('#nr_tip').textContent"))
      await pg.evaluate("document.querySelector('#nr_no').click()")
    await road(e,(-120,-40));await st('1');await road((-120,-40),(100,-40));await st('2')
    await tap('#rb_u',900);await st('3undo');await road((-120,-40),(100,-40));await st('4')
    await tap('#nc_rb [data-e="2"]',300);await tap('#nc_rm [data-m=del]',500);await pt(-250,-40);await st('5del');await tap('#rb_u',900);await st('6undo');await pt(-250,-40);await st('7del')
    await pg.evaluate("__nr.open()");await pg.wait_for_timeout(400);await road(e,(-120,-40));await st('8')
    print(er);await b.close()
asyncio.run(main())
