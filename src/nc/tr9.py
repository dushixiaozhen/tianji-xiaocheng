import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':844,'height':390},service_workers='block',has_touch=True,is_mobile=True,device_scale_factor=1.5);await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    pg=await c.new_page();pg.set_default_timeout(120000);er=[];pg.on('console',lambda m:m.type=='error' and '404' not in m.text and print('C',m.text[:1500]));pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:300]));await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__cam)');await pg.wait_for_timeout(3000)
    s=await pg.evaluate("fetch('nc/demo.json').then(r=>r.json()).then(o=>{o.ts=Date.now();return JSON.stringify(o)})")
    await pg.evaluate("s=>{window.save=()=>{};localStorage.setItem('tianji-nc1',s);localStorage.setItem('tianji-nc-qm','hi')}",s);await pg.reload();await pg.wait_for_function('!!(window.__nc&&window.__cam)');await pg.wait_for_timeout(2500);await pg.evaluate("document.querySelector('#nt_go').click()");await pg.wait_for_timeout(3000)
    await pg.evaluate("window.__ph=.42");h="()=>{const m=document.querySelector('#modal');if(m)m.style.display='none'}"
    print(await pg.evaluate("__nc.dbgT()"))
    V=[60,150,200,1.2,-.1]
    MV="v=>{const c=__cam;c.tx=v[0];c.tz=v[1];c.dist=v[2];c.yaw=v[3];c.tilt=v[4];__T1u()}"
    for i,(q,v) in enumerate([(0,[75,160,70,1.2,-.25]),(2,[60,150,200,1.2,-.25]),(0,[-900,-900,420,.8,-.45]),(3,[-900,-900,600,.8,-.3])]):
      await pg.evaluate("q=>{window.__ph=.42;__nc.sea(q)}",q);await pg.evaluate(MV,v);await pg.wait_for_timeout(5500);await pg.evaluate(h);await pg.screenshot(path=f'/tmp/tr{i}.png')
    print(await pg.evaluate("js=>__T1('isles',js)",open('c9.jsx').read()));await pg.evaluate(MV,[0,0,160,1.2,-.1]);await pg.wait_for_timeout(5000);await pg.evaluate(h);await pg.screenshot(path='/tmp/tr4.png')
    await pg.evaluate("()=>{SIM.MAPC.theme='winter';__theme('winter')}");await pg.wait_for_timeout(6000);await pg.screenshot(path='/tmp/tr5.png')
    print(await pg.evaluate("__nc.perf()"))
    print(await pg.evaluate("performance.getEntriesByType('resource').map(r=>r.name).filter(n=>/nat2?\\//.test(n)).map(n=>n.split('/models/')[1].split('?')[0])"),er);await b.close()
asyncio.run(main())
