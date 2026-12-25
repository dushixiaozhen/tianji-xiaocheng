import asyncio,os,shutil,time
from playwright.async_api import async_playwright
N=int(__import__('sys').argv[1])
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':1280,'height':592},service_workers='block');await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    H=open('/home/claude/nc/site/new.html').read();assert '(now|0)%250<20' in H and 'scene.add(sp);icoPool.push(sp)' in H;H=H.replace('(now|0)%250<20','true').replace('scene.add(sp);icoPool.push(sp)','icoPool.push(sp)');await c.route('**/new.html*',lambda r:r.fulfill(body=H,content_type='text/html; charset=utf-8'))
    pg=await c.new_page();pg.set_default_timeout(90000);await pg.goto('http://localhost:8791/new.html?app=1');J=open('/home/claude/nc/demo.json').read()
    await pg.evaluate("j=>{const s=JSON.parse(j);s.ts=Date.now();localStorage.setItem('tianji-nc1',JSON.stringify(s))}",J);await pg.close();pg=await c.new_page();pg.set_default_timeout(90000);await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__cam&&window.__city)');await pg.wait_for_timeout(3000)
    g=pg.locator('#nt_go')
    if await g.count() and await g.is_visible():await g.click();await pg.wait_for_timeout(3000)
    await pg.evaluate("()=>{for(const e of document.body.children)if(e.tagName!=='CANVAS'&&e.tagName!=='SCRIPT')e.style.visibility='hidden'}")
    shutil.rmtree('/tmp/i',1);os.makedirs('/tmp/i');t0=time.time()
    for k in range(N):
      u=k/max(1,N-1);await pg.evaluate("u=>{window.__ph=.6+u*.26;const c=__cam;c.tx=-100+u*70;c.tz=-20;c.dist=300-u*60;c.yaw=.5+u*.55;window.__or=1;c.tilt=-.68;__T1u()}",u);await pg.wait_for_timeout(500 if N>9 else 4000);await pg.screenshot(path=f'/tmp/i/{k:04}.jpg',type='jpeg',quality=93)
    print('每帧',(time.time()-t0)/N);await b.close()
asyncio.run(m())
