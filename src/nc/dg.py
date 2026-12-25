import asyncio
from playwright.async_api import async_playwright
JS="""const X=net.X,F=(x,z)=>({kind:'free',x,z,h:X.gnd({x,z}),up:0}),S=(x,z)=>X.snapCity(()=>({x,z}),10)||F(x,z);for(const[a,b,k,ow]of[[[-90,-240],[-90,240],3],[[60,240],[60,-240],2,1]]){const p=X.planCity({A:S(...a),B:S(...b),k,ow,mode:'line'});if(!p.ok)return p.reason;X.commitCity(p)}after();return 1"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':844,'height':390},service_workers='block',has_touch=True,is_mobile=True,device_scale_factor=1.5);await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    pg=await c.new_page();pg.set_default_timeout(30000);er=[];pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:500]));await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__cam)',timeout=60000);await pg.wait_for_timeout(2500)
    print(await pg.evaluate("js=>__T1('oasis',js)",JS));
    async def cam(x,z,d,yaw=0,t=.2):await pg.evaluate("([x,z,d,y,t])=>{const m=document.querySelector('#modal');if(m)m.style.display='none';window.__ph=.42;const c=__cam;c.tx=x;c.tz=z;c.dist=d;c.yaw=y;c.tilt=t;__T1u()}",[x,z,d,yaw,t]);await pg.wait_for_timeout(900)
    async def tap(x,z):q=await pg.evaluate("([x,z])=>__scr(x,z)",[x,z]);await pg.touchscreen.tap(*q);await pg.wait_for_timeout(700)
    tip=lambda:pg.locator('#nr_tip').text_content()
    await cam(-15,0,330);await pg.evaluate("__nc.tool('road')");await pg.wait_for_timeout(600)
    await tap(-215,-80);await tap(185,-80);print('横穿',await tip());await pg.locator('#nr_dg').tap();await pg.wait_for_timeout(800);print('地下',await tip());await pg.screenshot(path='/tmp/w0.png')
    await pg.locator('#nr_ok').tap();await pg.wait_for_timeout(1500);print(await tip());await pg.screenshot(path='/tmp/w1.png')
    await pg.evaluate("document.querySelector('#rb_x').click()");await cam(-150,-80,110,.9,-.25);await pg.wait_for_timeout(2500);await pg.screenshot(path='/tmp/w2.png')
    # 左侧汇入
    await cam(-15,60,240);await pg.evaluate("__nc.tool('road')");await pg.wait_for_timeout(500);await pg.locator('#nc_rb [data-c="ic"]').tap();await pg.wait_for_timeout(500)
    await tap(-90,110);await tap(60,20);print('匝道',await tip())
    if await pg.locator('#nr_ok').is_enabled():await pg.locator('#nr_ok').tap();await pg.wait_for_timeout(1500)
    print(await pg.evaluate("()=>{const X=__city.net.X;return [X.linkList().map(k=>k.io+(k.sd<0?'左':'右')).join(),[...X.city().values()].filter(o=>o.m>2).length,[...__city.net.segs.values()].map(g=>g.lv).join('')]}"));await pg.screenshot(path='/tmp/w3.png');print(er);await b.close()
asyncio.run(main())
