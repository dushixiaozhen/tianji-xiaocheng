import asyncio
from playwright.async_api import async_playwright
JS="""const X=net.X,F=(x,z)=>({kind:'free',x,z,h:X.gnd({x,z}),up:0});for(const z of[-120,40]){const p=X.planCity({A:F(-420,z),B:F(60,z),k:1,mode:'line'});if(p.ok)X.commitCity(p);after()}
SIM.City.prototype.unlockOK=()=>null;const o=[];let x=-400,k=0;for(const t of['fire','police','clinic','school','high','wtower','hosp','coal','oil','nuclear']){let ok=false;for(let q=0;q<60&&!ok;q++){const zz=k%2?40:-120,r=city.planSvc(t,{x,z:zz+(q%2?30:-30)});if(r.ok){window.__add(r);ok=true;o.push(t)}else{if(q%2)x+=9;if(x>50){x=-400;k++}}}if(!ok)o.push('没地方:'+t)}return o.join()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);er=[]
    c=await b.new_context(viewport={'width':1000,'height':462},has_touch=True,is_mobile=True,service_workers='block');await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    pg=await c.new_page();pg.on('pageerror',lambda e:er.append(str(e)[:300]));pg.on('console',lambda m:m.type=='error' and er.append(m.text[:300]));pg.set_default_timeout(90000)
    await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__T1)')
    print(await pg.evaluate("js=>__T1('island',`window.__add=r=>{const v=city.applySvc(r);if(v&&v.id)v.y=v.y}\\n`+js)",JS))
    await pg.evaluate("__nc.fin()")
    L=await pg.evaluate("[...__city.svc.values()].map(s=>[s.id,s.type,s.x,s.z,s.ang])");print(L)
    async def look(n):
      for i,(xx,d) in enumerate([(-300,230),(-100,230)]):
        await pg.evaluate("v=>{const c=__cam;c.tx=v[0];c.tz=-60;c.dist=v[1];c.yaw=.4;c.tilt=-.2;__T1u()}",[xx,d]);await pg.wait_for_timeout(2500);await pg.screenshot(path=f'/tmp/g{n}{i}.png')
    await look(0);print(await pg.evaluate("JSON.stringify([__rinfo(),__nc.perf()])"))
    await pg.evaluate("()=>{for(const s of __city.svc.values()){__city.money=9e7;__city.upgradeSvc(s.id);__city.upgradeSvc(s.id)};const o=JSON.stringify(__city.serialize());__nc.push()}")
    await pg.evaluate("()=>{const s=JSON.stringify(__city.serialize());window.save=()=>{};localStorage.setItem('tianji-nc1',s)}");await pg.reload();await pg.wait_for_function('!!(window.__nc&&window.__T1)');await pg.wait_for_timeout(1500);await pg.evaluate("document.querySelector('#nt_go').click()");await pg.wait_for_timeout(3500)
    await pg.evaluate("window.__ph=.9");await look(1);print(er[:5]);await b.close()
asyncio.run(main())
