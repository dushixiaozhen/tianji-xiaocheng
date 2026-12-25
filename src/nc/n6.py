import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    c=await b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True);pg=await c.new_page();pg.set_default_timeout(60000);er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]))
    await pg.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    q="[__city.bld.size,__city.net.X.R.size,Math.round(__city.money)]"
    S="JSON.parse(localStorage.getItem('tianji-nc1')||'{}').money"
    await pg.goto('http://localhost:8791/new.html');await pg.wait_for_timeout(7000);print('开机',await pg.evaluate(q))
    await pg.evaluate("__T1('island')");await pg.wait_for_timeout(1500);print('新城',await pg.evaluate(q))
    await pg.evaluate("__city.money=77777");await pg.wait_for_timeout(300);await pg.evaluate("dispatchEvent(new Event('pagehide'));document.dispatchEvent(new Event('visibilitychange'))")
    print('存',await pg.evaluate(S))
    await pg.reload();await pg.wait_for_timeout(8000);print('再开机(背景)',await pg.evaluate(q),'存档里',await pg.evaluate(S))
    await pg.evaluate("dispatchEvent(new Event('pagehide'))");print('存档里',await pg.evaluate(S))
    await pg.tap('#nt_go');await pg.wait_for_timeout(1500);print('继续',await pg.evaluate(q),er)
asyncio.run(main())
