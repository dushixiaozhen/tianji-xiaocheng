import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    c=await b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True);pg=await c.new_page();pg.set_default_timeout(40000);er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]))
    await pg.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    await pg.goto('http://localhost:8791/new.html');await pg.wait_for_timeout(4000);await pg.evaluate("__T1('island')");await pg.wait_for_timeout(2500)
    cam=lambda x,z,d,y=0,t=0:pg.evaluate(f"Object.assign(__nr.cm,{{x:{x},z:{z},d:{d},yaw:{y}}});__cam.tilt={t};__nr.setCam()")
    async def tp(x,z,h=0):
      q=await pg.evaluate(f"__nr.scr({{x:{x},z:{z},h:{h}}})");await pg.touchscreen.tap(*q);await pg.wait_for_timeout(500)
    st=lambda:pg.evaluate("[!!__nr.st.S,!!__nr.st.E,Math.round(__cam.tx),Math.round(__cam.tz),__city.net.X.R.size,Math.round(__city.money)]")
    async def drag(a,b):
      await pg.mouse.move(*a);await pg.mouse.down();await pg.mouse.move(*b,steps=8);await pg.mouse.up();await pg.wait_for_timeout(200)
    B=lambda a:pg.tap('#nc_rb '+a)
    k=0
    async def shot(w=500):
      nonlocal k;await pg.wait_for_timeout(w);await pg.screenshot(path=f'/tmp/y{k}.png');k+=1
    H="[__city.net.X.segs.size,[...__city.net.X.city().values()].filter(c=>c.A.some(a=>a.one)).map(c=>'m'+c.m+(c.fork?'叉':'')).join()]"
    await pg.tap('#nc_go');await pg.tap('#nc_l [data-t=road]');await pg.wait_for_timeout(300)
    # 1 双向高速：从路头拉出去
    await B('[data-c=hw]');await cam(-280,-40,420);await tp(-380,-40);await shot(100);await tp(-120,-60);await shot();print(await pg.inner_text('#nr_tip'));await pg.tap('#nr_ok');await pg.wait_for_timeout(500);print('双向接路头',await pg.evaluate(H),await pg.inner_text('#nr_tip'));await cam(-330,-45,130,.4);await shot(1200)
    await pg.tap('#rb_u');await pg.tap('#rb_u');await pg.wait_for_timeout(400);print('撤销',await pg.evaluate(H))
    # 2 照片：先修了单行高速，差一截
    await B('[data-o="1"]');await cam(-280,-40,420);await tp(-345,-30);await tp(-120,-90);await pg.tap('#nr_ok');await pg.wait_for_timeout(300);await pg.tap('#rb_u');await cam(-360,-40,120);await shot(800);print('断头',await pg.evaluate(H));await tp(-380,-40);await tp(-345,-30);print(await pg.inner_text('#nr_tip'));await shot();await pg.tap('#nr_ok');await pg.wait_for_timeout(500);print('接上',await pg.evaluate(H),await pg.inner_text('#nr_tip'),er);await shot(900)
    # 3 从高速断头接着修城市路
    await cam(-280,-40,420);await B('[data-c=city]');q=await pg.evaluate("(()=>{const X=__city.net.X;for(const n of X.nodes.values())if(X.hwFree(n.id))return[n.x,n.z]})()");print(q);await cam(q[0],q[1],300);await tp(*q);await tp(q[0]+90,q[1]-60);print(await pg.inner_text('#nr_tip'));await pg.tap('#nr_ok');await pg.wait_for_timeout(500);print('高速接城市路',await pg.evaluate(H),await pg.inner_text('#nr_tip'),er);await cam(q[0]+10,q[1],130);await shot(900)
asyncio.run(main())
