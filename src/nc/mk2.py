import asyncio,random,sys
from playwright.async_api import async_playwright
random.seed(int(sys.argv[1]));N=int(sys.argv[2])
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':844,'height':390},service_workers='block',has_touch=True,is_mobile=True);await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    pg=await c.new_page();pg.set_default_timeout(20000);er=[];log=[]
    pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:350]+' <<'+' > '.join(log[-4:])));pg.on('dialog',lambda d:asyncio.ensure_future(d.accept()))
    await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__cam)',timeout=60000);await pg.wait_for_timeout(3000)
    s=await pg.evaluate("fetch('nc/demo.json').then(r=>r.json()).then(o=>{o.ts=Date.now();return JSON.stringify(o)})")
    await pg.evaluate("s=>localStorage.setItem('tianji-nc1',s)",s);await pg.reload();await pg.wait_for_function('!!(window.__nc&&window.__cam)');await pg.wait_for_timeout(2500);await pg.evaluate("document.querySelector('#nt_go').click()");await pg.wait_for_timeout(2500)
    await pg.evaluate("window.__noReload=1")
    Q="""()=>{const O=[];for(const e of document.querySelectorAll('button,[data-t],[data-k],input[type=range],.zb')){const r=e.getBoundingClientRect();if(r.width<8||r.height<8||r.right<2||r.bottom<2||r.left>842||r.top>388||e.disabled)continue;const x=Math.min(840,Math.max(3,r.left+r.width/2)),y=Math.min(387,Math.max(3,r.top+r.height/2)),h=document.elementFromPoint(x,y);if(!h||!(e.contains(h)||h.contains(e)))continue;const t=(e.textContent||e.getAttribute('aria-label')||e.id).trim().slice(0,14);if(/登录|注册|回标题|主菜单|清空|重新开始|新城市|分享|导出|导入|下载|App/.test(t))continue;O.push([x,y,t])}return O}"""
    for i in range(N):
      try:
        L=await pg.evaluate(Q)
        if L and random.random()<.62:
          x,y,t=random.choice(L);log.append(t or '?')
        else:x,y,t=random.uniform(90,740),random.uniform(70,320),'地图';log.append(f'图{int(x)},{int(y)}')
        await pg.touchscreen.tap(x,y);await pg.wait_for_timeout(random.choice([60,150,400]))
      except Exception as e:er.append('操作失败 '+str(e)[:120]+' '+' > '.join(log[-3:]));break
      if i>100 and i<190:
        z=await pg.evaluate('__city.st.pop')
        if z==0:print('归零',i,log[-14:]);print(await pg.evaluate("()=>{const K={};for(const b of __city.bld.values()){const k=(b.ab?'废':'')+(b.why||'')+(b.cons>0?'建':'');K[k]=(K[k]||0)+1}return JSON.stringify([K,__city.bud,__city.pol,__city.st.pwS,__city.st.pwU,__city.svc.size,__city.bld.size])}"));break
      if i%60==59:
        st=await pg.evaluate("()=>{const c=__city;const s=JSON.stringify(c.serialize());return [Math.round(c.day),c.st.pop,c.money,c.net.segs.size,s.includes('null,null,null')?1:0,Number.isFinite(c.money)]}");print(i+1,st,len(er),flush=True)
        await pg.screenshot(path=f'/tmp/mk{sys.argv[1]}_{i//60}.png')
    S=set();
    for e in er:
      k=e[:160]
      if k not in S:S.add(k);print('ERR',e)
    await b.close()
asyncio.run(main())
