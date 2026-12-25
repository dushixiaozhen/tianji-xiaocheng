import asyncio
from playwright.async_api import async_playwright
JS="""const X=net.X,F=(x,z)=>({kind:'free',x,z,h:X.gnd({x,z}),up:0}),S=(x,z)=>X.snapCity(()=>({x,z}),10)||F(x,z);for(const[a,b]of[[[-240,-40],[60,-40]],[[-90,-190],[-90,110]]]){const p=X.planCity({A:S(...a),B:S(...b),k:2,mode:'line'});if(!p.ok)return p.reason;X.commitCity(p)}after();return 1"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':844,'height':390},service_workers='block',has_touch=True,is_mobile=True);await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    pg=await c.new_page();pg.set_default_timeout(30000);er=[];pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:400]));await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__cam)',timeout=60000);await pg.wait_for_timeout(2500)
    print(await pg.evaluate("js=>__T1('oasis',js)",JS));await pg.evaluate("()=>{const m=document.querySelector('#modal');if(m)m.style.display='none';window.__ph=.42;const c=__cam;c.tx=-90;c.tz=-40;c.dist=150;c.yaw=0;c.tilt=.1;__T1u()}");await pg.wait_for_timeout(1500)
    L="()=>{const M=__city.net.X.city();return [...M.values()].filter(o=>o.m===4).map(o=>o.A.map(a=>a.lane.join('/')+(a.own?'*':'')).join('  '))[0]}"
    print(await pg.evaluate(L))
    await pg.touchscreen.tap(*await pg.evaluate("__scr(-130,-40)"));await pg.wait_for_timeout(1000);await pg.screenshot(path='/tmp/w0.png')
    await pg.locator('.ncR button',has_text='路口车道').tap();await pg.wait_for_timeout(1500);await pg.screenshot(path='/tmp/w1.png')
    for i,k in((0,'s'),(1,'s'),(0,'l')):
      await pg.locator(f'#nc_lane button[data-i="{i}"][data-k="{k}"]').tap();await pg.wait_for_timeout(1100);print(i,k,await pg.evaluate(L),await pg.locator('#nr_tip').text_content())
    await pg.screenshot(path='/tmp/w2.png');await pg.locator('#nc_lane [data-x=n]').tap();await pg.wait_for_timeout(700)
    await pg.locator('#nc_lane button[data-i="1"][data-k="s"]').tap();await pg.wait_for_timeout(900);print(await pg.evaluate(L));await pg.screenshot(path='/tmp/w3.png')
    await pg.evaluate("()=>{const c=__cam;c.tx=-90;c.tz=-20;c.dist=105;c.yaw=0;c.tilt=.2;__T1u()}");await pg.wait_for_timeout(900);q=await pg.evaluate("__scr(-110,-38.2)")
    for _ in range(2):
      await pg.touchscreen.tap(*q);await pg.wait_for_timeout(1100);print('点箭头',await pg.evaluate(L),await pg.locator('#nr_tip').text_content())
    await pg.screenshot(path='/tmp/w3.png')
    await pg.locator('#rb_u').tap();await pg.wait_for_timeout(1000);print('撤销',await pg.evaluate(L));await pg.locator('#nc_lane [data-x=c]').tap(timeout=3000) if await pg.locator('#nc_lane [data-x=c]').is_visible() else print('面板已关');await pg.locator('#rb_x').tap();await pg.wait_for_timeout(500);print(er);await b.close()
asyncio.run(main())
