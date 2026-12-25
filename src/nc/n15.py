# 第一次打开 → 选地图 → 用手指修路 → 分区 → 存档再打开
import asyncio,sys
from playwright.async_api import async_playwright
M=sys.argv[1] if len(sys.argv)>1 else 'snow'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,device_scale_factor=1);pg=await c.new_page();er=[];pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:600]));pg.on('console',lambda m:m.type=='error' and '404' not in m.text and er.append(m.text[:500]))
    pg.set_default_timeout(60000);await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__T1)');await pg.wait_for_timeout(2500)
    async def tap(s,w=500):
      await pg.locator(s).first.tap(timeout=45000);await pg.wait_for_timeout(w)
    await tap('#nt_new',1200);await pg.screenshot(path='/tmp/f0.png');await tap(f'.mc[data-m={M}]',900);await pg.screenshot(path='/tmp/f1.png');await pg.fill('#pk_n','雪谷');await tap('#pk_go',5000);await pg.screenshot(path='/tmp/f2.png')
    await tap('#nc_go');await tap('#nc_l [data-t=road]',900)
    e=await pg.evaluate("()=>{const X=net_.X;return 0}") if 0 else None
    R=await pg.evaluate("()=>{const n=[...__nr.net.J.values()].filter(j=>[...__nr.net.R.values()].filter(r=>r.a===j.id||r.b===j.id).length===1).sort((a,b)=>Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z))[0];return[n.x,n.z,n.h]}");print('路头',R)
    async def pt(x,z):
      return await pg.evaluate("([x,z])=>__nr.scr({x,z,h:SIM.height(x,z)})",[x,z])
    async def road(a,b2):
      await pg.evaluate("([a,b])=>{const c=__cam;c.tx=(a[0]+b[0])/2;c.tz=(a[1]+b[1])/2;c.dist=Math.max(200,Math.hypot(a[0]-b[0],a[1]-b[1])*1.25);c.yaw=0;c.tilt=.3;__T1u()}",[a,b2]);await pg.wait_for_timeout(500)
      q=await pt(*a);await pg.touchscreen.tap(*q);await pg.wait_for_timeout(500);q=await pt(*b2);await pg.touchscreen.tap(*q);await pg.wait_for_timeout(900);t=await pg.evaluate("document.querySelector('#nr_tip').textContent");ok=await pg.evaluate("()=>{const p=__nr.st.plan;return p&&p.ok}");print(a,b2,ok,t);return ok
    x,z=R[0],R[1]
    if M=='snow':L=[[(x,z),(x,z-420)],[(x,z-200),(x-320,z-200)],[(x-320,z-200),(x-700,z-60)],[(x,z-300),(x+560,z-300)]]
    else:L=[[(x,z),(x+420,z)],[(x+200,z),(x+200,z-260)],[(x+420,z),(x+900,z)]]
    for i,(a,d) in enumerate(L):
      ok=await road(a,d);await pg.screenshot(path=f'/tmp/f{3+i}.png')
      if ok:await tap('#nr_ok',700)
      else:await tap('#nc_rx #rb_u',300)
    await tap('#rb_x',800);await pg.evaluate("()=>{const c=__cam;c.dist=700;c.yaw=.7;c.tilt=0;__T1u()}");await pg.wait_for_timeout(2500);await pg.screenshot(path='/tmp/f7.png')
    n0=await pg.evaluate("()=>[__nr.net.R.size,SIM.WAT.L.length]");await pg.wait_for_timeout(1500);await pg.reload();await pg.wait_for_function('!!(window.__nc&&window.__T1)');await pg.wait_for_timeout(2500);await pg.screenshot(path='/tmp/f8.png');await tap('#nt_go',3500);await pg.screenshot(path='/tmp/f9.png');print('重开前后',n0,await pg.evaluate("()=>[__nr.net.R.size,SIM.WAT.L&&SIM.WAT.L.length,SIM.MAPC.id]"));print(er[:6]);await b.close()
asyncio.run(main())
