import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':844,'height':390},service_workers='block',has_touch=True,is_mobile=True,device_scale_factor=1.5);await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    er=[];pg=await c.new_page();pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:400]));pg.set_default_timeout(60000)
    await pg.goto('http://localhost:8791/new.html?app=1&op=1',wait_until='commit')
    await pg.wait_for_function("!!document.querySelector('#load svg')");await pg.screenshot(path='/tmp/r0.png')
    await pg.wait_for_function("!!window.__nc&&!document.querySelector('#load')");await pg.wait_for_timeout(2500);await pg.screenshot(path='/tmp/r1.png')
    J=open('demo.json').read();await pg.evaluate("j=>{const s=JSON.parse(j);s.ts=Date.now();localStorage.setItem('tianji-nc1',JSON.stringify(s))}",J);await pg.close();pg=await c.new_page();pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:400]));pg.set_default_timeout(60000);await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function("!!window.__nc&&!document.querySelector('#load')");await pg.locator('#nt_go').tap();await pg.wait_for_timeout(4000)
    C="()=>{const c=__cam;return [c.tx,c.tz,c.dist,c.yaw,c.tilt].map(v=>+v.toFixed(2)).join()+' '+document.body.className+' 弹窗'+getComputedStyle(document.querySelector('#info')).display}"
    print(await pg.evaluate(C));await pg.evaluate("__nc.idle()");await pg.wait_for_timeout(25000);print(await pg.evaluate(C));await pg.screenshot(path='/tmp/r2.png');await pg.touchscreen.tap(420,200);await pg.wait_for_timeout(1800);print(await pg.evaluate(C));await pg.screenshot(path='/tmp/r3.png');print(await pg.evaluate("[document.title,document.body.innerHTML.includes('天际小'+'城')]"));print(er);await b.close()
asyncio.run(main())
