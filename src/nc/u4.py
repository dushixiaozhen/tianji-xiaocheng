import asyncio,sys
from playwright.async_api import async_playwright
J=open('c9.jsx').read().rsplit('return o',1)[0]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True);er=[]
    await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    async def new():
      pg=await c.new_page();pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:400]));pg.set_default_timeout(90000);await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__T1)');return pg
    async def shot(pg,n,l=None):
      if l is not None:await pg.evaluate("l=>__nc.setL&&__nc.setL(l)",l)
      await pg.evaluate("()=>{const c=__cam;c.tx=200;c.tz=-40;c.dist=520;c.yaw=-1.2;c.tilt=.3;__T1u()}");await pg.wait_for_timeout(2500);await pg.screenshot(path=f'/tmp/w{n}.png')
    chk="""()=>{const X=__city.net.X,o=[];for(const r of X.R.values())if(!X.lk.has(r.id)){let m=-9;for(let d=1;d<r.L;d+=5){const q=XR.at(r,d);m=Math.max(m,__hTri(q.p.x,q.p.z)-q.h)}o.push(r.id+':'+m.toFixed(1))}return o.join(' ')+' 地改了'+SIM.TERR.size}"""
    pg=await new();print(await pg.evaluate("js=>__T1('canyon2',js)",J+"SIM.TERR.clear();SIM.FLAT.clear();const j=JSON.stringify(city.serialize());return j.length"))
    print('坏',await pg.evaluate(chk));print(await pg.evaluate("()=>{const k=Object.keys(localStorage);__nc.push;window.__save&&__save();return k.join()}"));
    s=await pg.evaluate("()=>JSON.stringify(__city.serialize())")
    await pg.evaluate("s=>{for(const k of Object.keys(localStorage))if(/^tianji-nc1/.test(k))console.log(k,localStorage[k].length);window.save=()=>{};localStorage.setItem('tianji-nc1',s)}",s)
    await pg.close();pg=await new();await pg.wait_for_timeout(1500)
    print(await pg.evaluate("[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>b.id+'='+b.textContent.trim().slice(0,12)).slice(0,12)"));await pg.screenshot(path='/tmp/w9.png')
    try:await pg.evaluate("document.querySelector('#nt_go').click()");await pg.wait_for_timeout(5000)
    except Exception as e:print('没有继续',str(e)[:100])
    print('重开',await pg.evaluate(chk));await shot(pg,0);await shot(pg,1,5)
    print(er[:4]);await b.close()
asyncio.run(main())
