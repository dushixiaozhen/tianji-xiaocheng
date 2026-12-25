import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for port in(8791,):
      c=await b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,device_scale_factor=1);pg=await c.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]))
      pg.set_default_timeout(90000);await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
      demo=open('/home/claude/nc/demo.json').read();await pg.add_init_script("localStorage.setItem('tianji-nc-qm','hi');localStorage.setItem('tianji-offline','0');if(!localStorage.getItem('tianji-nc1'))localStorage.setItem('tianji-nc1',"+__import__('json').dumps(demo)+")")
      await pg.goto(f'http://localhost:{port}/new.html?app=1');await pg.wait_for_function('!!window.__nc');await pg.wait_for_timeout(6000);await pg.evaluate("document.querySelector('#nt_go').click()");await pg.wait_for_timeout(5000);await pg.evaluate("document.querySelector('#modal').style.display='none'")
      for i,v in enumerate([[0,0,260,.7,0],[0,0,900,.7,0],[0,0,2200,.7,0]]):
        await pg.evaluate("v=>{const c=__cam;c.tx=v[0];c.tz=v[1];c.dist=v[2];c.yaw=v[3];c.tilt=v[4];__nr.setCam()}",v);await pg.wait_for_timeout(6000);print(port,v[2],await pg.evaluate("JSON.stringify(__rinfo())"));await pg.screenshot(path=f'/tmp/q{port}{i}.png')
      print(er[:3]);await c.close()
    await b.close()
asyncio.run(main())
