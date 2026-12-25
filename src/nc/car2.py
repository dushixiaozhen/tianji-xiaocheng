import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':844,'height':390},service_workers='block',has_touch=True,is_mobile=True,device_scale_factor=2);await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    st={'fail':True,'n':0}
    async def car(r):
      if st['fail']:st['n']+=1;await r.abort()
      else:await r.continue_()
    await c.route('**/models/car/*.glb',car)
    pg=await c.new_page();pg.set_default_timeout(120000);er=[];pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:400]));await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__cam)');await pg.wait_for_timeout(2000)
    s=await pg.evaluate("fetch('nc/demo.json').then(r=>r.json()).then(o=>{o.ts=Date.now();return JSON.stringify(o)})")
    await pg.evaluate("s=>{window.save=()=>{};localStorage.setItem('tianji-lowq','1');localStorage.setItem('tianji-nc1',s)}",s);await pg.reload();await pg.wait_for_function('!!(window.__nc&&window.__cam)');await pg.wait_for_timeout(2500);await pg.evaluate("document.querySelector('#nt_go').click()");await pg.wait_for_timeout(2000)
    await pg.locator('#nc_sp button[data-s="1"]').evaluate("e=>e.click()");await pg.evaluate("()=>{window.__ph=.42;const T=__city.traffic;for(let i=0;i<600;i++)T.update(.1)}")
    J="()=>{const T=__city.traffic,V=T.veh.map(v=>T.pos(v)).filter(Boolean);let bq=V[0],bn=0;for(const q of V){const n=V.filter(o=>Math.hypot(o.x-q.x,o.z-q.z)<30).length;if(n>bn){bn=n;bq=q}}const c=__cam;c.tx=bq.x;c.tz=bq.z;c.dist=48;c.yaw=bq.ang+1.2;c.tilt=0;__T1u();const m=document.querySelector('#modal');if(m)m.style.display='none'}"
    await pg.evaluate(J);await pg.wait_for_timeout(3000);await pg.evaluate("document.querySelector('#nc_sp button[data-s=\"0\"]').click()");await pg.screenshot(path='/tmp/m0.png');st['fail']=False;await pg.wait_for_timeout(16000);await pg.screenshot(path='/tmp/m1.png')
    await pg.evaluate("()=>{const s=__nc.scene(),{car,truck,bus,M}=__carT;const g=SIM.height(-250,-900);let x=-262;for(const[q,c]of[[car,'#d8402f'],[car,'#f4f4f4'],[truck,'#2f7de1'],[bus,'#2f9e5a'],[bus,'#e0832a']]){const m=new THREE.Mesh(q,new THREE.MeshLambertMaterial({vertexColors:true,color:c}));m.position.set(x,g+.1,-900);m.castShadow=true;s.add(m);x+=5.5}const c=__cam;c.tx=-251;c.tz=-900;c.dist=30;c.yaw=.5;c.tilt=-.2;__T1u()}");await pg.wait_for_timeout(2500);await pg.screenshot(path='/tmp/m2.png')
    print('失败过',st['n'],er[:3]);await b.close()
asyncio.run(main())
