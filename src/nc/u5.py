import asyncio
from playwright.async_api import async_playwright
J=open('c9.jsx').read().rsplit('return o',1)[0]
CHK="""()=>{const X=__city.net.X,o=[];const T=new THREE.Raycaster(),G=[];__nc.scene;let s=null;for(const r of X.R.values())if(!X.lk.has(r.id)){let m=-9;for(let d=1;d<r.L;d+=5){const q=XR.at(r,d);m=Math.max(m,__hTri(q.p.x,q.p.z)-q.h)}o.push(r.id+(r.gr?'g':'')+':'+m.toFixed(1))}return o.join(' ')+' 地'+SIM.TERR.size+' '+SIM.MAPC.id+' '+(document.querySelector('#nc_ver')||{}).textContent}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,service_workers='block');er=[]
    await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    async def new():
      pg=await c.new_page();pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:400]));pg.set_default_timeout(90000);await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__T1)');return pg
    pg=await new();s=await pg.evaluate("js=>__T1('canyon2',js)",J+"SIM.TERR.clear();SIM.FLAT.clear();return JSON.stringify(city.serialize())")
    await pg.evaluate("s=>{window.save=()=>{};localStorage.setItem('tianji-nc1',s)}",s);await pg.close()
    for i in range(4):
      pg=await new();await pg.wait_for_timeout(1500);await pg.evaluate("document.querySelector('#nt_go').click()");await pg.wait_for_timeout(4000);print(i,await pg.evaluate(CHK))
      await pg.evaluate("()=>{const c=__cam;c.tx=200;c.tz=-40;c.dist=420;c.yaw=-1.2;c.tilt=.3;__T1u()}");await pg.wait_for_timeout(2000);await pg.screenshot(path=f'/tmp/x{i}.png')
      if i<3:
        await pg.evaluate("()=>{__nc.fin&&__nc.fin();document.querySelector('#nc_new').style.display='';window.dispatchEvent(new Event('pagehide'))}");k=await pg.evaluate("()=>{const s=JSON.stringify(__city.serialize());return [localStorage['tianji-nc1'].length,s.length].join()}");print('  存档/现在',k)
      await pg.close()
    print(er[:4]);await b.close()
asyncio.run(main())
