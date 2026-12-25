import asyncio,sys
from playwright.async_api import async_playwright
H=open('/home/claude/nc/site/new.html').read().replace('(now|0)%250<20','true').replace('scene.add(sp);icoPool.push(sp)','icoPool.push(sp)')
V=[('road',[-70,-40,150,.95,-.22,.36]),('via',[-120,-30,105,2.5,-.5,.42]),('night',[-90,0,260,.75,-.62,.80]),('river',[10,60,330,-.6,-.6,.40])]
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':1280,'height':720},service_workers='block');await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'));await c.route('**/new.html*',lambda r:r.fulfill(body=H,content_type='text/html; charset=utf-8'))
    pg=await c.new_page();pg.set_default_timeout(120000);await pg.goto('http://localhost:8791/new.html?app=1');await pg.evaluate("j=>{const s=JSON.parse(j);s.ts=Date.now();localStorage.setItem('tianji-nc1',JSON.stringify(s))}",open('/home/claude/nc/demo.json').read());await pg.close();pg=await c.new_page();pg.set_default_timeout(120000);await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function("!!window.__zz&&!document.querySelector('#load')");await pg.locator('#nt_go').click();await pg.wait_for_timeout(5000)
    await pg.evaluate("()=>{const s=document.createElement('style');s.textContent='body>*:not(canvas){visibility:hidden!important}';document.head.append(s);window.__or=1;__nc.perf&&__nc.setL&&__nc.setL(0)}")
    for n,v in V:await pg.evaluate("v=>{const c=__cam;[c.tx,c.tz,c.dist,c.yaw,c.tilt]=v;window.__ph=v[5];__T1u()}",v);await pg.wait_for_timeout(9000);await pg.screenshot(path=f'/tmp/h_{n}.png')
    for m_,v in (('snow',[-150,300,700,1.05,-.72]),('canyon2',[330,120,520,2.5,-.6]),('isles',[150,-300,1100,2.55,-.62])):await pg.evaluate("([m,v])=>{__T1(m);window.__or=1;window.__ph=.38;const c=__cam;[c.tx,c.tz,c.dist,c.yaw,c.tilt]=v;__T1u()}",[m_,v]);await pg.wait_for_timeout(9000);await pg.screenshot(path=f'/tmp/h_{m_}.png')
    await b.close()
asyncio.run(m())
