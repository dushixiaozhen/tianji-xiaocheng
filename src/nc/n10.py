import re
s=open('n9.py').read()
i=s.index("    await pg.tap('#nc_l [data-t=road]')");j=s.index("asyncio.run")
s=s[:i]+"""    await pg.tap('#nc_l [data-t=road]');await pg.tap('#nc_rb [data-g=kind]');await pg.tap('#nr_pr');await pg.wait_for_timeout(300);await pg.screenshot(path='/tmp/o0.png');await pg.tap('#nr_bot [data-n="2"]');await pg.wait_for_timeout(300)
    await cam(-280,-40,330);await tp(-380,-40);await tp(-150,-40);await pg.wait_for_timeout(300);await pg.screenshot(path='/tmp/o1.png');await pg.tap('#nr_ok');await pg.wait_for_timeout(300);await pg.tap('#rb_u')
    await pg.wait_for_timeout(200);await tp(-240,-130);await tp(-240,60);await pg.tap('#nr_ok');await pg.wait_for_timeout(300);await pg.tap('#rb_u');await cam(-240,-40,150);await pg.wait_for_timeout(1200);await pg.screenshot(path='/tmp/o2.png')
    await pg.tap('#nc_rb [data-g=more]');await pg.tap('#nr_bot [data-m=up]');await pg.wait_for_timeout(300);D="[...__city.net.X.R.values()].filter(r=>r.ow).map(r=>[r.a,r.b]).join()";print(await pg.evaluate(D));await tp(-240,10);print(await pg.inner_text('#nr_tip'),await pg.evaluate(D));await pg.tap('#rb_u');await pg.wait_for_timeout(300);print(await pg.evaluate(D),er);await pg.screenshot(path='/tmp/o3.png')
"""+s[j:]
open('n10b.py','w').write(s)
