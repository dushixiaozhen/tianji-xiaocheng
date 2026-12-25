import asyncio
from playwright.async_api import async_playwright
JS="""const X=net.X,F=(x,z)=>({kind:'free',x,z,h:X.gnd({x,z}),up:0}),S=(x,z)=>X.snapCity(()=>({x,z}),12)||F(x,z);for(const[a,b,k]of[[[-240,-60],[0,-60],3],[[0,-60],[240,-60],2],[[0,-60],[0,240],3],[[0,20],[240,20],2]]){const p=X.planCity({A:S(...a),B:S(...b),k,mode:'line'});if(!p.ok)return p.reason;X.commitCity(p)}after();return 1"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':844,'height':390},service_workers='block',has_touch=True,is_mobile=True,device_scale_factor=1.5);await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    pg=await c.new_page();pg.set_default_timeout(30000);er=[];pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:500]));await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__cam)',timeout=60000);await pg.wait_for_timeout(2500)
    print(await pg.evaluate("js=>__T1('oasis',js)",JS));
    async def cam(x,z,d,yaw=0,t=.2):await pg.evaluate("([x,z,d,y,t])=>{const m=document.querySelector('#modal');if(m)m.style.display='none';window.__ph=.42;const c=__cam;c.tx=x;c.tz=z;c.dist=d;c.yaw=y;c.tilt=t;__T1u()}",[x,z,d,yaw,t]);await pg.wait_for_timeout(900)
    async def tap(x,z):q=await pg.evaluate("([x,z])=>__scr(x,z)",[x,z]);await pg.touchscreen.tap(*q);await pg.wait_for_timeout(700)
    tip=lambda:pg.locator('#nr_tip').text_content()
    M=int(__import__('sys').argv[1]) if len(__import__('sys').argv)>1 else 0
    st=lambda:pg.evaluate("()=>{const X=__city.net.X;return [[...X.city().values()].map(o=>o.m).filter(m=>m>2).join(),X.R.size,X.vias.size,Math.round(__city.money)]}")
    print(await pg.evaluate("js=>__T1('oasis',js)",JS));await cam(0,-20,270,.3,.1);await pg.evaluate("__nc.tool('view')")
    await tap(0,-60);B=pg.locator('#ncX [data-o="left"]');await B.scroll_into_view_if_needed();await B.tap();await pg.wait_for_timeout(700)
    L=pg.locator('#ncX [data-l]');n=await L.count()
    for i in range(n):
      b=L.nth(i);t=await b.text_content();await b.scroll_into_view_if_needed();await b.tap();await pg.wait_for_timeout(1000);print(t,await pg.locator('#ncX .xt').last.inner_text());await pg.screenshot(path=f'/tmp/z{i}.png')
    b=pg.locator('#ncX [data-l]',has_text='东');await b.scroll_into_view_if_needed();await b.tap();await pg.wait_for_timeout(700)
    G=pg.locator('#ncX [data-go]');await G.scroll_into_view_if_needed();await G.tap();await pg.wait_for_timeout(1800);print(await pg.locator('#toast').text_content() if await pg.locator('#toast').count() else '')
    await cam(-20,-40,300,.3,.05);await pg.wait_for_timeout(2500);await pg.screenshot(path='/tmp/z9.png')
    await tap(0,-60);print(await pg.locator('#ncX [data-l]').count(),await pg.locator('#ncX').inner_text())
    print(er);await b.close()
asyncio.run(main())
