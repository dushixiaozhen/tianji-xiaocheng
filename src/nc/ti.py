# 拍标题背景（没有字） ti.py 输出 宽 高
import asyncio,sys
from playwright.async_api import async_playwright
async def main(o,w,h,cam):
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':w,'height':h},service_workers='block');await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    pg=await c.new_page();pg.set_default_timeout(120000);er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]));await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__cam)');await pg.wait_for_timeout(6000)
    await pg.add_style_tag(content='#nc_title,#nc_ver,#nc_new,#toast,.ncr,#nc_top,#hud,#guide,#nc_fps{display:none!important}')
    for i,v in enumerate(cam):
      await pg.evaluate("v=>{__nc.setL(0);const c=__cam;if(v){c.dist=v[0];c.yaw=v[1];c.tilt=v[2];if(v.length>3){c.tx+=v[3];c.tz+=v[4]}__T1u()}}",v);await pg.wait_for_timeout(2500);await pg.screenshot(path=o+f'{i}.png')
    print(er[:3],await pg.evaluate("[__cam.tx,__cam.tz,__city.bld.size,__city.svc.size].join()"));await b.close()
import json
asyncio.run(main(sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),json.loads(sys.argv[4])))
