import asyncio,json,subprocess,os,re,sys
from playwright.async_api import async_playwright
AP=re.search(r'密码： (\S+)',open('/tmp/ad').read()).group(1)
S='http://127.0.0.1:8099'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    async def ctx():
      c=await b.new_context(viewport={'width':844,'height':390},service_workers='block',has_touch=True,is_mobile=True,device_scale_factor=1.5);await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'));await c.route('**/conf.js*',lambda r:r.fulfill(body="window.ZZC={srv:'%s',gate:1};"%S,content_type='application/javascript'));return c
    er=[]
    async def pg0(c):
      g=await c.new_page();g.set_default_timeout(40000);g.on('pageerror',lambda e:er.append((e.stack or str(e))[:400]));await g.goto('http://localhost:8791/new.html?app=1');await g.wait_for_function("!!window.__zz&&!document.querySelector('#load')");await g.wait_for_timeout(1500);return g
    async def shot(g,n):await g.wait_for_timeout(500);await g.screenshot(path=f'/tmp/n{n}.png')
    tap=lambda g,s:g.locator(s).first.tap()
    c=await ctx();g=await pg0(c);await shot(g,0)
    await tap(g,'#nt_new');await shot(g,1);print('要登录',await g.locator('#zz h2').text_content())
    if '注册' not in await g.locator('#zz h2').text_content():await tap(g,'#zz [data-a=reg]')
    N='城长'+os.urandom(3).hex();await g.fill('#zu',N);await g.fill('#zp','abc123xyz');await g.fill('#zp2','abc123xyz');await g.fill('#za','东门');await shot(g,1);await tap(g,'#zok');await tap(g,'#zz [data-a=go]');await g.wait_for_timeout(2500);print('登录名',await g.locator('#zz_c button').first.text_content());await shot(g,2)
    print('选地图开着',await g.evaluate("document.querySelector('#nc_pk').classList.contains('on')"));await tap(g,'#pk_go');await g.wait_for_timeout(6000);await shot(g,3)
    # 用样板城当存档
    J=open('/home/claude/nc/demo.json').read();await g.evaluate("j=>{const s=JSON.parse(j);s.ts=Date.now();s.nm='大城';localStorage.setItem('tianji-nc1',JSON.stringify(s));__nc.swap()}",J);await g.wait_for_timeout(2500);print('存',await g.evaluate("async()=>{await __zz.push(1);return JSON.stringify(__zz.test.meta())}"))
    # 图纸
    o=await g.evaluate("()=>{const L=[...__city.net.X.city().values()].filter(o=>o.m===4&&Math.abs(o.n.x+190)<3&&Math.abs(o.n.z-130)<3)[0];const c=__cam;c.tx=L.n.x;c.tz=L.n.z;c.dist=240;c.yaw=.4;c.tilt=.1;__T1u();return [L.n.x,L.n.z]}");await g.wait_for_timeout(1500);q=await g.evaluate("([x,z])=>__scr(x,z)",o);await g.touchscreen.tap(*q);await g.wait_for_timeout(900);B=g.locator('#info button',has_text='存成图纸');await B.scroll_into_view_if_needed();await B.tap();await g.wait_for_timeout(1500);print('剪',await g.locator('#zz_b span').text_content());await shot(g,4);await tap(g,'#zz_b [data-b=ok]');await g.wait_for_timeout(900)
    await g.evaluate("__nc.open('ws')");await g.wait_for_timeout(1200);await shot(g,5);await tap(g,'#zz [data-a=put]');await shot(g,6);await tap(g,'#zz [data-k=junc]');await g.wait_for_timeout(500);await g.fill('#zn','大路口');await g.fill('#zd','四车道十字路口');await tap(g,'#zw');await shot(g,7);await tap(g,'#zz [data-a=ok]');await g.wait_for_timeout(1500);print('我的作品',(await g.locator('#zz .zr').inner_text()).replace('\n',' '))
    await tap(g,'#zz [data-a=put]');await tap(g,'#zz [data-k=city]');await g.wait_for_timeout(1200);await tap(g,'#zw');await tap(g,'#zz [data-a=ok]');await g.wait_for_timeout(2500);await shot(g,8)
    r=subprocess.run(['node','-e',f"globalThis.localStorage={{getItem(){{}},setItem(){{}},removeItem(){{}}}};require('/home/claude/srv/web/zz.js');(async()=>{{const M=new ZZ('{S}');await M.auth('login',{{u:'guanli',p:'{AP}'}});for(const w of(await M.call('ad/ws',{{tab:'wait'}})).items)await M.call('ad/judge',{{id:w.id,st:1}});console.log('审核好了')}})()"],capture_output=True,text=True);print(r.stdout.strip(),r.stderr[:200])
    # 第二台手机、第二个人
    c2=await ctx();h=await pg0(c2);await tap(h,'#nt_new');
    if '注册' not in await h.locator('#zz h2').text_content():await tap(h,'#zz [data-a=reg]')
    await h.fill('#zu','访客'+os.urandom(3).hex());await h.fill('#zp','abc123xyz');await h.fill('#zp2','abc123xyz');await h.fill('#za','x');await tap(h,'#zok');await tap(h,'#zz [data-a=go]');await h.wait_for_timeout(2500);await tap(h,'#pk_go');await h.wait_for_timeout(5000);await h.evaluate("__nc.open('ws')");await h.wait_for_timeout(1500);await shot(h,9)
    await h.locator('#zz .cd',has_text='大路口').first.tap();await shot(h,10);await tap(h,'#zz [data-a=like]');await h.wait_for_timeout(500);await tap(h,'#zz [data-a=use]');await h.wait_for_timeout(2500);print('摆',await h.locator('#zz_b span').text_content());await tap(h,'#zz_b [data-b=r]');await h.wait_for_timeout(1200);await shot(h,11)
    for dx in range(0,900,60):
      if await h.locator('#zz_b [data-b=ok]').is_enabled():break
      await h.evaluate("d=>{__cam.tx+=60;__cam.tz-=40;__T1u()}",dx);await h.wait_for_timeout(900)
    n0=await h.evaluate("__city.net.X.R.size");print('摆',await h.locator('#zz_b span').text_content());await tap(h,'#zz_b [data-b=ok]');await h.wait_for_timeout(2500);print('路',n0,'→',await h.evaluate("__city.net.X.R.size"));await shot(h,12)
    await h.evaluate("__nc.open('ws')");await h.wait_for_timeout(1200);await h.locator('#zz .cd').filter(has_text='城市').first.tap();await tap(h,'#zz [data-a=use]');await h.wait_for_timeout(4500);await shot(h,13);print('参观',await h.locator('#visit').inner_text(),await h.evaluate("__city.bld.size"));await tap(h,'#visit button');await h.wait_for_timeout(3000);print('回来',await h.evaluate("[__city.bld.size,__city.net.X.R.size]"))
    # 同一个账号换手机
    c3=await ctx();k=await pg0(c3);await tap(k,'#zz_c button');await k.fill('#zu',N);await k.fill('#zp','abc123xyz');await tap(k,'#zz [data-a=go]');await k.wait_for_timeout(5000);print('换手机后有城',await k.evaluate("[__nc.hasCity(),(JSON.parse(localStorage.getItem('tianji-nc1')||'{}').b||[]).length]"));await shot(k,14);await tap(k,'#zz_c button');await shot(k,15);print(er);await b.close()
asyncio.run(main())
