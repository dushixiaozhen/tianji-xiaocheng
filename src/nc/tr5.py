import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':844,'height':390},service_workers='block',has_touch=True,is_mobile=True,device_scale_factor=1.5);await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    pg=await c.new_page();pg.set_default_timeout(120000);er=[];pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:300]));await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__cam)');await pg.wait_for_timeout(3000)
    s=await pg.evaluate("fetch('nc/demo.json').then(r=>r.json()).then(o=>{o.ts=Date.now();return JSON.stringify(o)})")
    await pg.evaluate("s=>{window.save=()=>{};localStorage.setItem('tianji-nc1',s)}",s);await pg.reload();await pg.wait_for_function('!!(window.__nc&&window.__cam)');await pg.wait_for_timeout(2500);await pg.evaluate("document.querySelector('#nt_go').click()");await pg.wait_for_timeout(3000)
    await pg.evaluate("window.__ph=.42");h="()=>{const m=document.querySelector('#modal');if(m)m.style.display='none'}"
    print(await pg.evaluate("__nc.dbgT()"))
    await pg.evaluate("v=>{const c=__cam;c.tx=v[0];c.tz=v[1];c.dist=v[2];c.yaw=v[3];c.tilt=v[4];__T1u()}",[-10,170,110,1.2,.1]);await pg.evaluate("__nc.setL(1)");await pg.wait_for_timeout(4000);await pg.evaluate(h)
    print(await pg.evaluate("()=>{const o=[];let s;__nc.scene().traverse(x=>{if(x.isDirectionalLight&&x.castShadow)s=x;if(x.isInstancedMesh&&x.customDepthMaterial&&x.visible)o.push([x.count,x.castShadow])});const c=s.shadow.camera;return JSON.stringify([o,s.position,s.target.position,s.intensity,c.left,c.right,c.near,c.far,s.shadow.mapSize])}"))
    J="k=>__nc.scene().traverse(x=>{const d=x.customDepthMaterial;if(!d)return;if(k==1){d.alphaTest=0;d.map=null;d.needsUpdate=true}if(k==2)x.customDepthMaterial=undefined})"
    for i in (0,1,2):
      await pg.evaluate(J,i);await pg.wait_for_timeout(3000);await pg.screenshot(path=f'/tmp/tr{i}.png')
    print(await pg.evaluate("__nc.perf()"))
    print(await pg.evaluate("performance.getEntriesByType('resource').map(r=>r.name).filter(n=>/nat2?\\//.test(n)).map(n=>n.split('/models/')[1].split('?')[0])"),er);await b.close()
asyncio.run(main())
