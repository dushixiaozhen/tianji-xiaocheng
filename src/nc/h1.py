import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);er=[];n=0
    for vp in({'width':844,'height':390},{'width':390,'height':844}):
      c=await b.new_context(viewport=vp,has_touch=True,is_mobile=True,service_workers='block');await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
      pg=await c.new_page();pg.on('pageerror',lambda e:er.append(str(e)[:300]));pg.set_default_timeout(90000);await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__T1)');await pg.evaluate("__T1('canyon2')");await pg.wait_for_timeout(2500)
      await pg.evaluate("__nc.hub(true)");await pg.wait_for_timeout(600);await pg.screenshot(path=f'/tmp/h{vp["width"]}.png')
      if vp['width']>500:
        for k in('budget','stat','goal','pol','land','dist','chirp','save','set','ws','help'):
          await pg.evaluate("__nc.hub(true)");await pg.locator(f'#nc_hub [data-k={k}]').tap();await pg.wait_for_timeout(700);await pg.screenshot(path=f'/tmp/h_{k}.png');print(k,await pg.evaluate("(()=>{const r=document.querySelector('#mbox').getBoundingClientRect();return [r.width|0,r.height|0,document.querySelector('#mbox').scrollWidth-document.querySelector('#mbox').clientWidth].join()})()"));await pg.evaluate("closeM&&0").__class__ if 0 else None
          await pg.evaluate("()=>{const m=document.querySelector('#modal');m.style.display='none'}")
    print(er);await b.close()
asyncio.run(main())
