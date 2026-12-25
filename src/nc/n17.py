# 高速对接、普通路改高速、升级：真的点
import asyncio,sys
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,device_scale_factor=1);pg=await c.new_page();er=[];pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:600]))
    pg.set_default_timeout(60000);await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__T1)')
    print(await pg.evaluate("js=>__T1('canyon2',js)","""const X=net.X,F=(x,z)=>({kind:'free',x,z,h:X.gnd({x,z}),up:0}),sn=q=>X.snapCity(()=>({x:q[0],z:q[1]}),12)||F(...q);const ci=(a,b,k)=>{const p=X.planCity({A:sn(a),B:sn(b),k,mode:'line'});if(p.ok)X.commitCity(p)};ci([-380,-40],[120,-40],2);ci([-300,-300],[-300,180],1);ci([-20,-300],[-20,180],1);const pr=(a,b)=>{const p=X.planAuto({A:F(...a),B:F(...b),n:2,mode:'line',pair:true});if(p.ok)X.commit(p);return p.reason||'ok'};const o=[pr([-450,-380],[-250,-380]),pr([0,-400],[180,-400])];after();return o"""))
    async def tap(s,w=500):
      await pg.locator(s).first.tap(timeout=45000);await pg.wait_for_timeout(w)
    async def look(x,z,d,yaw=0,t=.2):
      await pg.evaluate("v=>{const c=__cam;c.tx=v[0];c.tz=v[1];c.dist=v[2];c.yaw=v[3];c.tilt=v[4];__T1u()}",[x,z,d,yaw,t]);await pg.wait_for_timeout(700)
    async def pt(x,z):
      q=await pg.evaluate("([x,z])=>__nr.scr({x,z,h:SIM.height(x,z)})",[x,z]);await pg.touchscreen.tap(*q);await pg.wait_for_timeout(800)
    T=lambda:pg.evaluate("document.querySelector('#nr_tip').textContent+' | '+!!(__nr.st.plan&&__nr.st.plan.ok)+' 城'+__nr.net.R.size+' 高'+__nr.net.segs.size")
    await tap('#nc_go');await tap('#nc_l [data-t=road]',900);await tap('#nc_rb [data-c=hw]',600)
    await look(-130,-390,300);await pt(-250,-380);print(await T());await pt(0,-400);print('对接',await T());await pg.screenshot(path='/tmp/u0.png');await tap('#nr_ok',900);print(await T())
    await tap('#nc_rb [data-e="2"]',300);await tap('#nc_rm [data-m=up]',500);await look(-160,-40,330);await pt(-160,-40);print('改高速',await T());await pg.wait_for_timeout(1200);await pg.screenshot(path='/tmp/u1.png')
    await tap('#rb_u',1200);print('撤销',await T());await pg.screenshot(path='/tmp/u2.png')
    print(er[:4]);await b.close()
asyncio.run(main())
