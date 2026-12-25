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
    M=int(__import__('sys').argv[1]) if len(__import__('sys').argv)>1 else 0
    st=lambda:pg.evaluate("()=>{const X=__city.net.X;return [[...X.city().values()].map(o=>o.m).filter(m=>m>2).join(),X.R.size,X.vias.size,Math.round(__city.money)]}")
    for k,K in enumerate(['via','hop','dig']):
      print(await pg.evaluate("js=>__T1('oasis',js)",JS));await cam(-15,0,240,.5,.1);await pg.wait_for_timeout(500);print(await st());await pg.evaluate("__nc.tool('view')")
      await tap(-90,0);await pg.screenshot(path=f'/tmp/x{K}0.png')
      B=pg.locator('#ncX [data-o="%s"]'%K);await B.scroll_into_view_if_needed();await B.tap();await pg.wait_for_timeout(900);print(K,await pg.locator('#ncX .xt').last.text_content());await pg.screenshot(path=f'/tmp/x{K}1.png')
      G=pg.locator('#ncX [data-go]')
      if await G.count():await G.scroll_into_view_if_needed();await G.tap();await pg.wait_for_timeout(1800);print(await st())
      await cam(-90,0,170,.75,-.1);await pg.wait_for_timeout(2200);await pg.screenshot(path=f'/tmp/x{K}2.png')
      await pg.evaluate("document.querySelector('#undo')&&document.querySelector('#undo').click()");await pg.wait_for_timeout(900);print('撤销',await st())
    print(er);await b.close()
asyncio.run(main())
