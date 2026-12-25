import asyncio,sys
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    c=await b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,device_scale_factor=1.5);pg=await c.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)[:400]));pg.on('console',lambda m:m.type in('error',) and 'GL' not in m.text and '404' not in m.text and er.append(m.text[:300]))
    pg.set_default_timeout(20000)
    await pg.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    await pg.goto('http://localhost:8791/new.html');await pg.wait_for_timeout(5000);await pg.tap('#go');await pg.wait_for_timeout(500)
    cam=lambda x,z,d,y=0,t=0:pg.evaluate(f"()=>{{Object.assign(__nr.cm,{{x:{x},z:{z},d:{d},yaw:{y}}});__cam.tilt={t};__nr.setCam()}}")
    T=lambda:pg.inner_text('#nr_tip')
    async def tp(x,z,h=0):
      await cam(x,z,300,0,.4);q=await pg.evaluate(f"__nr.scr({{x:{x},z:{z},h:{h}}})");await pg.touchscreen.tap(*q);await pg.wait_for_timeout(120)
    shot=lambda n:pg.screenshot(path=n)
    B=lambda s:pg.tap('#nr_bot '+s)
    async def road(a,z,k):
      await B('[data-c=city]');await B(f'[data-n="{k}"]');await B('[data-m=line]');await tp(*a);await tp(*z);t=await T();ok=await pg.is_enabled('#nr_ok');print(t,ok)
      if ok:await pg.tap('#nr_ok');await pg.wait_for_timeout(200)
      if await pg.is_visible('#nr_no'):await pg.tap('#nr_no')
    await pg.evaluate("setTimeout(()=>0)");await pg.evaluate("document.querySelector('.tool[data-t=road]').click()")
    await road((-380,-40),(130,-40),3);m0=await pg.inner_text('#money');print('钱',m0)
    await road((-200,-200),(-200,160),2);await road((60,-200),(60,160),2);await road((-200,-150),(60,-150),1);await road((-200,100),(60,100),1);await road((-70,-150),(-70,-40),1)
    await cam(-60,-20,480,.5);await pg.wait_for_timeout(600);await shot('/tmp/c0.png')
    # 划区、水电：直接写数据，画面和生长走真的
    await pg.evaluate("""()=>{const C=__city;C.money=5e6;C.st.x=0;for(const c of C.cells)c.zone=c.z<-60?'rl':c.z>10?(c.x<-120?'i':'rh'):'c';const al=C.alloc.bind(C);C.alloc=function(){al();for(const b of C.bld.values()){b.pw=1;b.wt=1;b.sw=1}C.st.pwS=1e5;C.st.pwU=1;C.st.wtS=1e5;C.st.wtU=1};for(let i=0;i<300;i++){C.tick();C.traffic.update(.4)}}""")
    await pg.tap('#nr_bye');await pg.wait_for_timeout(300)
    await pg.wait_for_timeout(3000)
    print(await pg.evaluate("[__city.st.pop,__city.bld.size,__city.traffic.veh.length,__city.traffic.st.done,__city.traffic.st.gaveUp,__city.traffic.st.noRoute]"))
    for i,a in enumerate(((-60,-20,480,.5),(-70,-60,190,.6,-.1),(-200,-40,130,.4,-.15),(60,-40,170,2.4,-.1))):
      await cam(*a);await pg.wait_for_timeout(2500);await shot(f'/tmp/c{i+1}.png')
    print('帧',await pg.evaluate("()=>new Promise(r=>{let n=0,t=performance.now();(function f(){n++;performance.now()-t>3000?r(n/3):requestAnimationFrame(f)})()})"))
    await pg.reload();await pg.wait_for_timeout(6000);await pg.screenshot(path='/tmp/c5.png');print('重开',await pg.evaluate("[__city.st.pop,__city.net.X&&__city.net.X.R.size,__city.bld.size]"));print(er[:6])
asyncio.run(main())
