import asyncio
from playwright.async_api import async_playwright
JS="""const X=net.X,F=(x,z)=>({kind:'free',x,z,h:X.gnd({x,z}),up:0});const p=X.planCity({A:F(-220,-40),B:F(-60,-40),k:2,ow:1,mode:'line'});const q=X.commitCity(p);const p2=X.planCity({A:{kind:'jn',id:q.b},B:F(100,-40),k:2,ow:1,mode:'line'});X.commitCity(p2);after();return p.ok+' '+p2.ok+p2.reason"""
D="()=>[...__city.net.X.R.values()].map(r=>r.id+(r.ow?(__city.net.X.J.get(r.a).x<__city.net.X.J.get(r.b).x?'右':'左'):'双')).join(' ')"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':844,'height':390},service_workers='block',has_touch=True,is_mobile=True);await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    pg=await c.new_page();pg.set_default_timeout(30000);er=[];pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:400]));await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__cam)',timeout=60000);await pg.wait_for_timeout(2500)
    print(await pg.evaluate("js=>__T1('canyon2',js)",JS));await pg.wait_for_timeout(1500)
    await pg.evaluate("()=>{const m=document.querySelector('#modal');if(m)m.style.display='none';window.__ph=.42;const c=__cam;c.tx=-60;c.tz=-40;c.dist=330;c.yaw=0;c.tilt=0;__T1u()}");await pg.wait_for_timeout(1500)
    print(await pg.evaluate(D))
    await pg.touchscreen.tap(*await pg.evaluate("__scr(-150,-40)"));await pg.wait_for_timeout(1200);await pg.screenshot(path='/tmp/w0.png')
    print(await pg.locator('#info').inner_text())
    for i,w in enumerate(['a','f','a','2','1']):
      k=pg.locator(f'.ncR button[data-w="{w}"]')
      if not await k.count():print(w,'没有');continue
      await k.tap();await pg.wait_for_timeout(1300);print(w,await pg.evaluate(D),'|',await pg.evaluate("(document.querySelector('#toast')||{}).textContent"));await pg.screenshot(path=f'/tmp/w{i+1}.png')
    await pg.evaluate("__nc.undo()");await pg.wait_for_timeout(1000);print('撤销',await pg.evaluate(D));print(er);await b.close()
asyncio.run(main())
