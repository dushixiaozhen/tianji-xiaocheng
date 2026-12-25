import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':844,'height':390},has_touch=True,service_workers='block',is_mobile=True);er=[];ver=[open('ver.txt').read()];nav=[]
    await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    await c.route('**/ver.txt*',lambda r:r.fulfill(body=ver[0]))
    pg=await c.new_page();pg.on('pageerror',lambda e:er.append(str(e)[:300]));pg.on('framenavigated',lambda f:nav.append(f.url[-40:]));pg.set_default_timeout(90000)
    ok='!!(window.__nc&&window.__T1&&window.__ck)'
    await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function(ok);await pg.wait_for_timeout(3000);await pg.screenshot(path='/tmp/v0.png');print('一样时',nav)
    ver[0]='12312359';await pg.evaluate("()=>{__ck()}");await pg.wait_for_timeout(4000);await pg.wait_for_function(ok);await pg.wait_for_timeout(4000);print('标题上有新版',nav,'（不能反复刷）')
    ver[0]=open('ver.txt').read()
    print(await pg.evaluate("""()=>__T1('canyon2',`const X=net.X,F=(x,z)=>({kind:'free',x,z,h:X.gnd({x,z}),up:0});const p=X.planCity({A:F(-380,-40),B:F(-100,-40),k:3,mode:'line'});X.commitCity(p);after();return [X.R.size,net.X.R.size].join()`)"""))
    ver[0]='12312358';await pg.evaluate("()=>{__ck()}");await pg.wait_for_timeout(1500)
    await pg.evaluate("()=>{const c=__cam;c.tx=-220;c.tz=20;c.dist=360;c.yaw=0;c.tilt=.2;__T1u()}");await pg.wait_for_timeout(2000);await pg.screenshot(path='/tmp/v1.png');n0=len(nav)
    ver[0]=open('ver.txt').read();print('提示条',await pg.evaluate("document.querySelector('#nc_new').offsetHeight"));await pg.evaluate("document.querySelector('#nc_new').click()");await pg.wait_for_timeout(4000);await pg.wait_for_function(ok);await pg.wait_for_timeout(1500);await pg.evaluate("document.querySelector('#nt_go').click()");await pg.wait_for_timeout(3500)
    print('点更新后',nav[n0:],await pg.evaluate("[__city.net.X.R.size,__city.net.X.segs.size,SIM.MAPC.id].join()"));print(er);await b.close()
asyncio.run(main())
