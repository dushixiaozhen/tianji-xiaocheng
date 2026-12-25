import asyncio,sys
from playwright.async_api import async_playwright
LEN=int(sys.argv[1]) if len(sys.argv)>1 else 260
JS="""const X=net.X,F=(x,z)=>({kind:'free',x,z,h:X.gnd({x,z}),up:0});const o=[];const L=%d;const cx=-100,cz=-40;for(const[a,b]of[[[cx-L,cz],[cx+L,cz]],[[cx,cz-L],[cx,cz+L]]]){const p=X.planCity({A:X.snapCity(()=>({x:a[0],z:a[1]}),12)||F(...a),B:F(...b),k:2,mode:'line'});o.push(p.ok||p.reason);if(p.ok)X.commitCity(p);after()}return o.join()+' '+[...X.city().values()].filter(o=>o.m>2).map(o=>o.n.x+','+o.n.z+','+o.m)"""%LEN
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':844,'height':390},service_workers='block',has_touch=True,is_mobile=True,device_scale_factor=1.5);await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    pg=await c.new_page();pg.set_default_timeout(60000);er=[];pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:500]));pg.on('console',lambda m:m.type=='error' and er.append(m.text[:300]));await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__cam)');await pg.wait_for_timeout(2500)
    print(await pg.evaluate("js=>__T1('canyon2',js)",JS))
    await pg.evaluate("()=>{const c=__cam;c.tx=-100;c.tz=-40;c.dist=330;c.yaw=.5;c.tilt=.1;__T1u()}")
    await pg.locator('#nc_go').tap();await pg.wait_for_timeout(500);await pg.locator('#nc_l button[data-t=road]').tap();await pg.wait_for_timeout(1000)
    async def tx(t):
      e=pg.get_by_text(t,exact=True).locator('visible=true').first;await e.tap();await pg.wait_for_timeout(600)
    await tx('立交');await tx('左转桥');await pg.screenshot(path='/tmp/j0.png')
    tip=lambda:pg.evaluate("[document.querySelector('#nr_tip').textContent,getComputedStyle(document.querySelector('#nr_tip')).opacity,document.querySelector('#nr_tip').className].join('|')")
    print('选好',await tip())
    pt=await pg.evaluate("()=>{const v=new THREE.Vector3(-100,SIM.height(-100,20)+.3,20);const cam=__ncCam?__ncCam():null;return null}") if False else None
    for k,(x,z) in enumerate([(-100,40)]):
      s=await pg.evaluate("([x,z])=>__scr(x,z)",[x,z]);print('点',s);await pg.touchscreen.tap(*s);await pg.wait_for_timeout(1200);print('  ',await tip());await pg.screenshot(path=f'/tmp/j1_{LEN}.png')
    ok=pg.locator('#nr_ok');print('修按钮',await ok.is_visible(),await ok.is_disabled());await ok.tap();await pg.wait_for_timeout(2500);print('  ',await tip(),await pg.evaluate("__city.net.X.segs.size"));await pg.evaluate("()=>{const c=__cam;c.dist=260;c.tilt=-.15;__T1u()}");await pg.wait_for_timeout(2000);await pg.screenshot(path=f'/tmp/j3_{LEN}.png')
    print(er[:4]);await b.close()
asyncio.run(main())
