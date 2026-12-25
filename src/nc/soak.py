import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,device_scale_factor=1);pg=await c.new_page();er=[];pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:400]));pg.on('console',lambda m:m.type=='error' and '404' not in m.text and er.append(m.text[:300]))
    pg.set_default_timeout(90000);await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__T1)')
    for m in['volcano','isles','snow']:
      await pg.evaluate("([m,js])=>__T1(m,js)",[m,open('c3.jsx').read().replace('360*20','120*20')]);await pg.evaluate("document.querySelector('#u2speed [data-s=\"3\"]').click()");await pg.wait_for_timeout(35000)
      for k in['budget','stat','pol','land','goal','dist']:
        await pg.evaluate(f"__nc.open('{k}')");await pg.wait_for_timeout(300)
      await pg.evaluate("document.querySelector('#modal').style.display='none'");print(m,await pg.evaluate("[__city.st.pop,Math.round(__city.day),__city.traffic.veh.length,__city.traffic.__trErr||'',SIM.WAT.L.length,JSON.stringify(__nc.perf())]"),len(er))
    print(er[:5]);await b.close()
asyncio.run(main())
