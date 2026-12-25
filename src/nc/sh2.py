import asyncio,json,sys
from playwright.async_api import async_playwright
SAVE=len(sys.argv)>1
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    c=await b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,device_scale_factor=1);pg=await c.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]));pg.on('console',lambda m:m.type=='error' and '404' not in m.text and er.append(m.text[:200]));pg.set_default_timeout(60000)
    await pg.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    if SAVE:await pg.add_init_script("if(!localStorage.getItem('tianji-nc1'))localStorage.setItem('tianji-nc1',"+json.dumps(json.dumps({**json.load(open('/tmp/city5.json')),'ts':4e12}))+")")
    await pg.goto('http://localhost:8791/new.html',wait_until='commit');await pg.wait_for_timeout(700)
    k=0
    async def s(w=900):
      nonlocal k;await pg.wait_for_timeout(w);await pg.screenshot(path=f'/tmp/u{k}.png');k+=1
    await s(0);await s(9000)
    await pg.tap('#nt_go' if SAVE else '#nt_new');await s(2500)
    async def x():await pg.evaluate("document.querySelector('#modal').style.display='none'")
    for t in('road','zone','svc','pt','bull'):
      await pg.tap(f'#nc_l [data-t={t}]');await pg.wait_for_timeout(300);await x();await s()
    await pg.tap('#nc_tx') if await pg.is_visible('#nc_tx') else await pg.evaluate("__t.setTool('view')")
    await pg.tap('#nc_layer');await s()
    await pg.tap('#nc_layer');await pg.tap('#nc_view');q="[__cam.yaw,__cam.tilt,__cam.dist,__cam.tx].map(v=>+v.toFixed(2))";print(await pg.evaluate(q))
    await pg.mouse.move(600,200);await pg.mouse.down();await pg.mouse.move(400,130,steps=6);await pg.mouse.up();print(await pg.evaluate(q));await s()
    await pg.tap('#nc_ox');await pg.tap('#nc_menu');await s()
    for kk in ('budget','stat','goal','set','save'):
      await pg.tap(f'#nc_hub [data-k={kk}]');await s(600);await pg.tap('.ncb')
    print(k,er[:6],await pg.evaluate("[__city.st.pop,__city.net.X.R.size,Math.round(__city.money)]"))
asyncio.run(main())
