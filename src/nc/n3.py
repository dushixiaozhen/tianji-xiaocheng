import asyncio,sys,json
from playwright.async_api import async_playwright
# 直接读一份存档来拍照
async def main(save,views,out):
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    c=await b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,device_scale_factor=1);pg=await c.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)[:400]))
    pg.set_default_timeout(60000)
    await pg.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    await pg.add_init_script("if(!localStorage.getItem('tianji-nc1'))localStorage.setItem('tianji-nc1',"+json.dumps(open(save).read())+")")
    await pg.goto('http://localhost:8791/new.html');await pg.wait_for_timeout(5000);await pg.evaluate("(document.querySelector('#nt_go').style.display==='none'?document.querySelector('#nt_new'):document.querySelector('#nt_go')).click()")
    for i,a in enumerate(views):
      await pg.evaluate(f"()=>{{document.querySelector('#modal').style.display='none';Object.assign(__nr.cm,{{x:{a[0]},z:{a[1]},d:{a[2]},yaw:{a[3]}}});__cam.tilt={a[4]};__nr.setCam()}}");await pg.wait_for_timeout(5000);await pg.screenshot(path=f'{out}{i}.png',timeout=90000)
    print(er[:5],await pg.evaluate("[__city.st.pop,__city.traffic.veh.length]"))
asyncio.run(main(sys.argv[1],json.loads(sys.argv[2]),sys.argv[3]))
