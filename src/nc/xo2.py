import asyncio
from playwright.async_api import async_playwright
JS="""const X=net.X,F=(x,z)=>({kind:'free',x,z,h:X.gnd({x,z}),up:0}),S=(x,z)=>X.snapCity(()=>({x,z}),10)||F(x,z);for(const[a,b,k,ow]of[[[-90,-240],[-90,240],3],[[-240,0],[150,0],2]]){const p=X.planCity({A:S(...a),B:S(...b),k,ow,mode:'line'});if(!p.ok)return p.reason;X.commitCity(p)}after();return 1"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':844,'height':390},service_workers='block',has_touch=True,is_mobile=True,device_scale_factor=1.5);await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    pg=await c.new_page();pg.set_default_timeout(30000);er=[];pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:500]));await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__cam)',timeout=60000);await pg.wait_for_timeout(2500)
    print(await pg.evaluate("js=>__T1('oasis',js)",JS));
    async def cam(x,z,d,yaw=0,t=.2):await pg.evaluate("([x,z,d,y,t])=>{const m=document.querySelector('#modal');if(m)m.style.display='none';window.__ph=.42;const c=__cam;c.tx=x;c.tz=z;c.dist=d;c.yaw=y;c.tilt=t;__T1u()}",[x,z,d,yaw,t]);await pg.wait_for_timeout(900)
    async def tap(x,z):q=await pg.evaluate("([x,z])=>__scr(x,z)",[x,z]);await pg.touchscreen.tap(*q);await pg.wait_for_timeout(700)
    tip=lambda:pg.locator('#nr_tip').text_content()
    J=open('demo.json').read()
    await pg.evaluate("()=>{const m=document.querySelector('#modal');if(m)m.style.display='none'}")
    print(await pg.evaluate("()=>[typeof loadCity,typeof applyCity,typeof startCity,Object.keys(__nc).join()].join(' ')"))
    await pg.evaluate("j=>{const s=JSON.parse(j);s.ts=Date.now();localStorage.setItem('tianji-nc1',JSON.stringify(s))}",J);await pg.close();pg=await c.new_page();await pg.goto('http://localhost:8791/new.html?app=1');pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:500]));await pg.wait_for_function('!!(window.__nc&&window.__cam&&window.__city)',timeout=60000);await pg.wait_for_timeout(2500)
    await pg.screenshot(path='/tmp/y.png');g=pg.locator('#nt_go');
    if await g.count() and await g.is_visible():await g.tap();await pg.wait_for_timeout(3500)
    J4=await pg.evaluate("()=>[...__city.net.X.city().values()].filter(o=>o.m===4).map(o=>[o.n.x,o.n.z])");print(await pg.evaluate("()=>[__city.bld.size,__city.svc.size]"),J4)
    for x,z in J4[4:8]:
      await cam(x,z,230,.6,.1);await tap(x,z)
      B=pg.locator('#ncX [data-o="via"]')
      if not await B.count():print('没面板');continue
      await B.scroll_into_view_if_needed();await B.tap();await pg.wait_for_timeout(900);t=await pg.locator('#ncX .xt').last.inner_text();n0=await pg.evaluate("()=>__city.bld.size+__city.svc.size");G=pg.locator('#ncX [data-go]')
      if await G.count():
        await G.scroll_into_view_if_needed();await pg.screenshot(path='/tmp/y0.png');await G.tap();await pg.wait_for_timeout(1500);print(t.replace(chr(10),' '),n0,'→',await pg.evaluate("()=>__city.bld.size+__city.svc.size"));await cam(x,z,190,.9,-.15);await pg.wait_for_timeout(3000);await pg.screenshot(path='/tmp/y1.png')
        await pg.evaluate("document.querySelector('#undo').click()");await pg.wait_for_timeout(1200);print('撤销后',await pg.evaluate("()=>[__city.bld.size+__city.svc.size,__city.net.X.vias.size]"))
      else:print(t)
    print(er);await b.close()
asyncio.run(main())
