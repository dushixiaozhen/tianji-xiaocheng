# 画质对比照 q.py 前缀 [画质档]
import asyncio,sys
from playwright.async_api import async_playwright
async def main(o,lv):
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':844,'height':390},service_workers='block',device_scale_factor=2,has_touch=True,is_mobile=True);await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    pg=await c.new_page();pg.set_default_timeout(120000);er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]));pg.on('console',lambda m:m.type in('error','warning') and er.append(m.text[:400]));await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__cam)');await pg.wait_for_timeout(4000)
    # 示范城当真城用，白天
    s=await pg.evaluate("fetch('nc/demo.json').then(r=>r.json()).then(o=>{o.ts=Date.now();return JSON.stringify(o)})")
    await pg.evaluate("s=>{window.save=()=>{};localStorage.setItem('tianji-nc1',s);localStorage.setItem('tianji-nc-qm','hi')}",s);await pg.reload();await pg.wait_for_function('!!(window.__nc&&window.__cam)');await pg.wait_for_timeout(3000);await pg.evaluate("document.querySelector('#nt_go').click()");await pg.wait_for_timeout(2500)
    await pg.evaluate("l=>{window.__ph=.42;__nc.setL(l);const m=document.querySelector('#modal');if(m)m.style.display='none'}",lv)
    for i,v in enumerate([[-70,10,300,2.2,-.3],[-100,20,110,.9,-.5],[-70,10,900,.6,-.3]]):
      await pg.evaluate("v=>{const c=__cam;c.tx=v[0];c.tz=v[1];c.dist=v[2];c.yaw=v[3];c.tilt=v[4];__T1u()}",v);await pg.wait_for_timeout(5000);await pg.evaluate("()=>{const m=document.querySelector('#modal');if(m)m.style.display='none'}");await pg.wait_for_timeout(300);await pg.screenshot(path=f'{o}{i}.png')
    await pg.evaluate("__T1('canyon2')");await pg.evaluate("l=>{window.__ph=.42;__nc.setL(l);const c=__cam;c.tx=200;c.tz=-40;c.dist=420;c.yaw=-1.2;c.tilt=-.2;__T1u()}",lv);await pg.wait_for_timeout(5000);await pg.screenshot(path=f'{o}3.png')
    print(er[:6],await pg.evaluate("JSON.stringify([__nc.perf(),devicePixelRatio])"));await b.close()
asyncio.run(main(sys.argv[1],int(sys.argv[2])))
