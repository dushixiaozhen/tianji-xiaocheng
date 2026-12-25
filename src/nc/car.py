import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':844,'height':390},service_workers='block',has_touch=True,is_mobile=True,device_scale_factor=2);await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    pg=await c.new_page();pg.set_default_timeout(120000);er=[];req=[];pg.on('response',lambda r:'/models/' in r.url and req.append((r.status,r.url.split('/models/')[1])));pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:400]));await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__cam)');await pg.wait_for_timeout(3000)
    s=await pg.evaluate("fetch('nc/demo.json').then(r=>r.json()).then(o=>{o.ts=Date.now();return JSON.stringify(o)})")
    await pg.evaluate("s=>{window.save=()=>{};localStorage.setItem('tianji-nc1',s)}",s);await pg.reload();await pg.wait_for_function('!!(window.__nc&&window.__cam)');await pg.wait_for_timeout(2500);await pg.evaluate("document.querySelector('#nt_go').click()");await pg.wait_for_timeout(2000)
    await pg.locator('#nc_sp button[data-s="1"]').evaluate("e=>e.click()");await pg.evaluate("()=>{window.__ph=.42;const T=__city.traffic;for(let i=0;i<600;i++)T.update(.1)}")
    for i,(d,l) in enumerate([(60,0),(150,0),(150,4),(330,0)]):
      await pg.evaluate("([d,l])=>{__nc.setL(l);const T=__city.traffic,V=T.veh.map(v=>T.pos(v)).filter(Boolean);let bq=V[0],bn=0;for(const q of V){const n=V.filter(o=>Math.hypot(o.x-q.x,o.z-q.z)<50).length;if(n>bn){bn=n;bq=q}}const c=__cam;c.tx=bq.x;c.tz=bq.z;c.dist=d;c.yaw=2.2;c.tilt=.2;__T1u();const m=document.querySelector('#modal');if(m)m.style.display='none'}",[d,l]);await pg.wait_for_timeout(3500);await pg.screenshot(path=f'/tmp/k{i}.png')
    print([r for r in req if r[1].startswith('car')][:40],len(req),[r for r in req if r[0]!=200][:5],er[:3]);await b.close()
asyncio.run(main())
