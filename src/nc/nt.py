import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':844,'height':390},device_scale_factor=2,service_workers='block',has_touch=True,is_mobile=True);await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    pg=await c.new_page();pg.set_default_timeout(120000);er=[];pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:400]));await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__cam)');await pg.wait_for_timeout(3000)
    s=await pg.evaluate("fetch('nc/demo.json').then(r=>r.json()).then(o=>{o.ts=Date.now();return JSON.stringify(o)})")
    await pg.evaluate("s=>{window.save=()=>{};localStorage.setItem('tianji-nc1',s)}",s);await pg.reload();await pg.wait_for_function('!!(window.__nc&&window.__cam)');await pg.wait_for_timeout(5000);await pg.screenshot(path='/tmp/s0.png');await pg.evaluate("document.querySelector('#nt_go').click()");await pg.wait_for_timeout(2500)
    for i,(ph,w,l) in enumerate([(.22,'sun',1),(.22,'sun',1),(.99,'sun',1)]):
      await pg.evaluate("([p,w,l])=>{__setWx(w,p);__nc.setL(l);document.querySelector('#nc_sp button[data-s=\"1\"]').click();const c=__cam;c.tx=-70;c.tz=10;c.dist=300;c.yaw=2.2;c.tilt=-.45;__T1u();const m=document.querySelector('#modal');if(m)m.style.display='none'}",[ph,w,l]);await pg.wait_for_timeout(3000);await pg.evaluate("()=>{const m=document.querySelector('#modal');if(m)m.style.display='none'}");await pg.screenshot(path=f'/tmp/s{i+1}.png')
    print(er[:3]);await b.close()
asyncio.run(main())
