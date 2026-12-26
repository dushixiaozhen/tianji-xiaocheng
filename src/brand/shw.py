import asyncio,json,sys
from playwright.async_api import async_playwright
# 参数: 输出前缀 宽 高 [[x,z,dist,yaw,tilt,ph],...]
import os
V=json.loads(sys.argv[4]);W,H=int(sys.argv[2]),int(sys.argv[3]);F=sys.argv[5] if len(sys.argv)>5 else '/tmp/show.json'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);er=[]
    c=await b.new_context(viewport={'width':W,'height':H},service_workers='block');await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    pg=await c.new_page();pg.on('pageerror',lambda e:er.append(str(e)[:300]));pg.set_default_timeout(280000)
    ev=lambda s:pg.evaluate("s=>__ev(s)",s)
    await pg.goto('http://localhost:8791/tp.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__T1)');await pg.evaluate("__T1(\"delta2\")")
    await pg.evaluate("o=>{window.__o=o;return __ev('city=City.load(__o);net=city.net;city.unlockAll=1;spd=0;dayOn=true;city.day=1080+95;{const al=city.alloc.bind(city);city.alloc=function(){al();for(const b of city.bld.values()){b.conn=1;b.pw=b.wt=b.sw=b.gb=1;b.trash=b.mail=0;b.goods=200;b.dead=b.sick=b.fire=b.crime=0;b.bad=0;b.short=0;b.cons=0;b.ab=0;b.bk=0;b.why=0}};city.alloc();for(const v of city.svc.values()){v.short=0}}applyMapVisual();afterChange(true);__nc.setL(0);0')}",json.load(open(F)))
    await pg.add_style_tag(content='body>*:not(canvas):not(script){visibility:hidden!important}canvas{visibility:visible!important}#c,#gl,canvas{visibility:visible!important}')
    await ev("if(/ic/.test('%s')){city.st.pop=30000;const os=city.stats.bind(city);city.stats=()=>{os();city.st.pop=30000}}city.traffic.vmul=2.4;Object.defineProperty(city.traffic,'vmul',{get:()=>2.4,set(){}});if(/ic_/.test('%s')){city.traffic.eng&&city.traffic.eng();const h=city.traffic.hw,c=city.traffic.ct;h.max=230;c.max=160;h.auto=c.auto=true}for(let i=0;i<1100;i++)city.traffic.update(.05);0"%(F,F)+"");await pg.wait_for_timeout(9000)
    await ev('scene.traverse(o=>{if(o.isLine||o.isLineSegments||o.isLineLoop)o.visible=false});try{drawMarks=()=>{};for(const k in pools)if(/mark|ico|bub/i.test(k))pools[k].m.visible=false}catch(e){}0')
    print(await ev('Object.keys(pools).filter(k=>!/^k|^t_/.test(k)).join()'))
    for i,(x,z,d,y,t,ph) in enumerate(V):
      await ev("['pointerdown','touchstart','keydown','mousemove','pointermove'].forEach(k=>dispatchEvent(new Event(k)));0");print(await ev("document.body.classList.contains('nc-idle')"))
      await ev(f"window.__ph={ph};cam.tx={x};cam.tz={z};cam.dist={d};cam.yaw={y};cam.tilt={t};updCam();__nc.setL(0);city.alloc();dayNight();drawBuildings();dayNight();for(let i=0;i<20;i++)city.traffic.update(.05);0");await pg.wait_for_timeout(6000);await ev("""if(!window.__pp){window.__pp=1;const T=city.traffic,o=T.pos.bind(T);T.pos=v=>v._c?{...T.xPos(v._c),seg:0,u:0,s:0}:o(v)}city.traffic.veh=city.traffic.veh.filter(v=>!v._c).concat([...city.traffic.hw.cars,...city.traffic.ct.cars].filter(c=>!c.trip).map(c=>({type:c.big?'truck':'car',col:Math.floor((c.id*7919)%97),_c:c,id:'z'+c.id})));__nc.setL(0);0""");await pg.wait_for_timeout(2500);await pg.screenshot(path=f'{sys.argv[1]}{i}.png')
    print('车',await ev('[city.traffic.veh.length,city.traffic.hw.cars.length,city.traffic.ct.cars.length].join()'));print(er);await b.close()
asyncio.run(main())
