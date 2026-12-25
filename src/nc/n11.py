import re
s=open('n9.py').read()
i=s.index("    await pg.tap('#nc_go')");j=s.index("asyncio.run")
s=s[:i]+"""    B=lambda a:pg.tap('#nc_rb '+a)
    k=0
    async def shot(w=500):
      nonlocal k;await pg.wait_for_timeout(w);await pg.screenshot(path=f'/tmp/w{k}.png');k+=1
    await pg.tap('#nc_go');await shot();await pg.tap('#nc_l [data-t=road]');await pg.wait_for_timeout(300)
    await B('[data-o="1"]');await cam(-240,-40,420);await tp(-240,-140);await tp(-240,60);await pg.tap('#nr_ok');await pg.wait_for_timeout(400);await pg.tap('#rb_u');await pg.wait_for_timeout(200)
    await pg.tap('#nc_rb [data-e="2"]');await pg.tap('#nc_rm [data-m=up]');D="[...__city.net.X.R.values()].filter(r=>r.ow).map(r=>[r.a,r.b]).join()";a=await pg.evaluate(D);await tp(-240,20);print('换向',a,'→',await pg.evaluate(D),await pg.inner_text('#nr_tip'))
    await B('[data-o="0"]');await tp(-240,20);print('改双向',await pg.evaluate(D),await pg.inner_text('#nr_tip'))
    await B('[data-c=hw]');await shot();print('高速按钮',await pg.inner_text('#nc_rb'));await tp(-100,-140);await tp(130,-140);print(await pg.inner_text('#nr_tip'));await pg.tap('#nr_ok');await pg.wait_for_timeout(500);print('双向高速 段数',await pg.evaluate("[...__city.net.X.segs.values()].map(s=>[s.n,s.tw])"));await pg.tap('#rb_u');await B('[data-o="1"]');await tp(-100,60);await tp(130,60);print(await pg.inner_text('#nr_tip'));await pg.tap('#nr_ok');await pg.wait_for_timeout(400);print('加单行后',await pg.evaluate("__city.net.X.segs.size"));await pg.tap('#rb_u');await cam(0,-40,330);await shot()
    await cam(-120,-40,110);await shot(900)
    await pg.tap('#rb_x');await pg.tap('#nc_layer');await shot();await pg.tap('#nc_layer')
    for t in('svc','pt','bull','zone'):
      await pg.evaluate("document.body.classList.contains('lb')||document.querySelector('#nc_go').click()");await pg.wait_for_timeout(200)
      if not await pg.is_visible('#nc_l'):await pg.tap('#nc_go')
      await pg.tap(f'#nc_l [data-t={t}]');await shot(700)
    await pg.evaluate("__nc.tool('view');document.body.classList.remove('u2open')");await pg.wait_for_timeout(300);await pg.tap('#nc_view');Q="[__cam.tx,__cam.tz,__cam.yaw,__cam.tilt,__cam.dist].map(v=>+v.toFixed(2))"
    print(await pg.evaluate(Q));await drag((200,200),(300,260));print('左手走',await pg.evaluate(Q));await drag((600,200),(500,200));print('右手转',await pg.evaluate(Q));await shot(300)
    for _ in range(3):await drag((600,300),(600,60))
    await shot(600)
    for _ in range(5):await drag((600,60),(600,330))
    await shot(600);print(await pg.evaluate(Q),er);await pg.tap('#nc_ox');await pg.wait_for_timeout(300);print(await pg.evaluate(Q))
"""+s[j:]
open('n11b.py','w').write(s)
