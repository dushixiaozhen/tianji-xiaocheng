import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':844,'height':390},service_workers='block',has_touch=True,is_mobile=True);await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    pg=await c.new_page();pg.set_default_timeout(120000);er=[];pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:400]));pg.on('console',lambda m:m.type=='error' and er.append(m.text[:300]));await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__cam)');await pg.wait_for_timeout(3000)
    s=await pg.evaluate("fetch('nc/demo.json').then(r=>r.json()).then(o=>{o.ts=Date.now();return JSON.stringify(o)})")
    await pg.evaluate("s=>{window.save=()=>{};localStorage.setItem('tianji-nc1',s)}",s);await pg.reload();await pg.wait_for_function('!!(window.__nc&&window.__cam)');await pg.wait_for_timeout(2500);await pg.evaluate("document.querySelector('#nt_go').click()");await pg.wait_for_timeout(2500)
    hide="()=>{const m=document.querySelector('#modal');if(m)m.style.display='none'}"
    await pg.evaluate(hide);await pg.evaluate("window.__ph=.42");
    await pg.locator('#nc_flow').tap();await pg.locator('#nc_sp button[data-s=\"1\"]').evaluate("e=>e.click()")
    await pg.evaluate("()=>{const T=__city.traffic;for(let i=0;i<900;i++)T.update(.1)}")
    for i,v in enumerate([[-70,10,420,2.2,-.1],[-70,10,1100,.6,-.1]]):
      await pg.evaluate("v=>{const c=__cam;c.tx=v[0];c.tz=v[1];c.dist=v[2];c.yaw=v[3];c.tilt=v[4];__T1u()}",v);await pg.wait_for_timeout(4000);await pg.evaluate(hide);await pg.screenshot(path=f'/tmp/r{i}.png')
    print(await pg.evaluate("__city.traffic.veh.length"))
    await pg.evaluate("js=>__T1('canyon2',js)",open('c9.jsx').read())
    await pg.evaluate("window.__ph=.42")
    for i,v in enumerate([[150,-40,520,-1.2,0],[0,0,2600,.4,.1]]):
      await pg.evaluate("v=>{const c=__cam;c.tx=v[0];c.tz=v[1];c.dist=v[2];c.yaw=v[3];c.tilt=v[4];__T1u()}",v);await pg.wait_for_timeout(4000);await pg.evaluate(hide);await pg.screenshot(path=f'/tmp/r{i+2}.png')
    print(await pg.evaluate("[__nc.flow(),SIM.MAPC.id].join()"),er[:4]);await b.close()
asyncio.run(main())
