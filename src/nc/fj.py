import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':844,'height':390},service_workers='block',has_touch=True,is_mobile=True);await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    pg=await c.new_page();pg.set_default_timeout(120000);er=[];pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:400]));pg.on('console',lambda m:m.type=='error' and er.append(m.text[:300]));await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__cam)');await pg.wait_for_timeout(3000)
    s=await pg.evaluate("fetch('nc/demo.json').then(r=>r.json()).then(o=>{o.ts=Date.now();return JSON.stringify(o)})")
    await pg.evaluate("s=>{window.save=()=>{};localStorage.setItem('tianji-nc1',s)}",s);await pg.reload();await pg.wait_for_function('!!(window.__nc&&window.__cam)');await pg.wait_for_timeout(2500);await pg.evaluate("document.querySelector('#nt_go').click()");await pg.wait_for_timeout(2500)
    hide="()=>{const m=document.querySelector('#modal');if(m)m.style.display='none'}"
    await pg.evaluate(hide);await pg.evaluate("window.__ph=.42");
    await pg.locator('#nc_flow').tap();await pg.locator('#nc_sp button[data-s=\"1\"]').evaluate("e=>e.click()")
    await pg.evaluate("()=>{const T=__city.traffic;for(let i=0;i<900;i++)T.update(.1)}")
    J="""()=>{const T=__city.traffic,N=__city.net;let old=0;const m=new Map();for(const v of T.veh){const p=v.path[v.i];if(!p||v.bay)continue;const g=N.segs.get(p.seg);if(!g)continue;const k=p.seg+'|'+p.dir+'|'+Math.floor(v.s/14);let o=m.get(k);if(!o)m.set(k,o={n:0,r:0});o.n++;o.r+=Math.min(1,(v.v||0)/Math.max(.1,T.spd(g)))-(v.wait>3?.4:0)}for(const o of m.values())if(Math.min(1,Math.max(0,(.72-o.r/o.n)/.6))*Math.min(1,Math.max(.25,o.n/2.2))>.5)old++;return{cars:T.veh.length,oldRed:old,nodes:[...(T.jamN||[])],jams:T.st.jams,wj:T.worstJam&&[T.worstJam.n,T.worstJam.q],w45:T.veh.filter(v=>v.wait>45).length,w20:T.veh.filter(v=>v.wait>20).length,em:window.__EM?[...__EM.values()].map(e=>+e.b.toFixed(2)).filter(b=>b>.15).length:null}}"""
    for k in range(5):
      await pg.evaluate("()=>{const T=__city.traffic;for(let i=0;i<200;i++)T.update(.1)}");await pg.wait_for_timeout(1500);print(await pg.evaluate(J))
    # 真堵：一条路口前全部卡住
    print(await pg.evaluate('''()=>{const T=__city.traffic,N=__city.net;const m=new Map();for(const v of T.veh){const p=v.path[v.i];if(p){m.set(p.seg,(m.get(p.seg)||0)+1)}}const top=[...m].sort((a,b)=>b[1]-a[1])[0][0];window.__hold=top;let k=0;const u=T.update.bind(T);window.__oldU=T.update;T.update=d=>{u(d);let i=0;const g=N.segs.get(top);for(const v of T.veh){const p=v.path[v.i];if(p&&p.seg===top&&!v.bay){v.v=0;v.wait=60}}};return [top,m.get(top)]}'''));
    await pg.wait_for_timeout(5000);print(await pg.evaluate(J));await pg.evaluate("()=>{const g=__city.net.segs.get(__hold),p=g.poly[g.poly.length>>1],c=__cam;c.tx=p.x;c.tz=p.z;c.dist=300;__T1u()}");await pg.wait_for_timeout(3000);await pg.evaluate(hide);await pg.screenshot(path='/tmp/r1.png')
    await pg.evaluate("v=>{const c=__cam;c.tx=v[0];c.tz=v[1];c.dist=v[2];c.yaw=v[3];c.tilt=v[4];__T1u()}",[-70,10,420,2.2,-.1]);await pg.wait_for_timeout(2500);await pg.evaluate(hide);await pg.screenshot(path='/tmp/r0.png')
    print(await pg.evaluate("__nc.flow()"),er[:3]);await b.close()
asyncio.run(main())
