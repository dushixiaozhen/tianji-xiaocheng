import asyncio,os,re,subprocess
from playwright.async_api import async_playwright
AP=re.search(r'密码： (\S+)',open('/tmp/ad').read()).group(1);S='http://127.0.0.1:8099';N='换机'+os.urandom(3).hex()
print(subprocess.run(['node','-e',"globalThis.localStorage={getItem(){},setItem(){},removeItem(){}};require('/home/claude/srv/web/zz.js');(async()=>{const M=new ZZ('%s');await M.auth('reg',{u:'%s',p:'abc123xyz',qs:'我的小学叫什么',an:'东门'});await M.call('save',{rev:0,label:'大城 · 第 3 年',pop:5069,data:require('fs').readFileSync('demo.json','utf8')});await M.call('msg',{txt:'高架能不能再宽一点'})})()"%(S,N)],capture_output=True,text=True))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);er=[]
    a=await b.new_page(viewport={'width':412,'height':860},device_scale_factor=2);a.on('pageerror',lambda e:er.append(str(e)));await a.goto(S+'/admin');await a.fill('#u','guanli');await a.fill('#p',AP);await a.screenshot(path='/tmp/a0.png');await a.click('#lg button');await a.wait_for_selector('.nums');await a.screenshot(path='/tmp/a1.png')
    for i,t in enumerate(['ws','users','msgs','up','set']):await a.click(f'nav [data-t={t}]');await a.wait_for_timeout(900);(t=='ws') and await a.click('[data-w=ok]');await a.wait_for_timeout(700);await a.screenshot(path=f'/tmp/a{i+2}.png')
    await a.close()
    c=await b.new_context(viewport={'width':844,'height':390},service_workers='block',has_touch=True,is_mobile=True);await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'));await c.route('**/conf.js*',lambda r:r.fulfill(body="window.ZZC={srv:'%s',gate:1};"%S,content_type='application/javascript'))
    k=await c.new_page();k.set_default_timeout(90000);k.on('pageerror',lambda e:er.append((e.stack or str(e))[:300]));await k.goto('http://localhost:8791/new.html?app=1');await k.wait_for_function("!!window.__zz&&!document.querySelector('#load')");await k.wait_for_timeout(1500)
    await k.locator('#zz_c button').first.tap();
    if await k.locator('#zz [data-a=log]').count():await k.locator('#zz [data-a=log]').tap()
    await k.fill('#zu',N);await k.fill('#zp','abc123xyz');await k.locator('#zz [data-a=go]').tap();await k.wait_for_timeout(6000);print('换手机',await k.evaluate("[__nc.hasCity(),__city.bld.size,JSON.stringify(__zz.test.meta())]"));await k.screenshot(path='/tmp/n14.png')
    await k.locator('#zz_c button').first.tap();await k.wait_for_timeout(800);await k.screenshot(path='/tmp/n15.png');await k.locator('#zz [data-a=x]').tap()
    # 两台手机都改了
    subprocess.run(['node','-e',"globalThis.localStorage={getItem(){},setItem(){},removeItem(){}};require('/home/claude/srv/web/zz.js');(async()=>{const M=new ZZ('%s');await M.auth('login',{u:'%s',p:'abc123xyz'});const l=await M.call('load');const o=JSON.parse(l.data);o.money=123;await M.call('save',{rev:l.rev,label:'第 4 年',pop:6000,data:JSON.stringify(o)})})()"%(S,N)])
    await k.locator('#nt_go').tap();await k.wait_for_timeout(3000);await k.evaluate("()=>{__city.money=777;__nc.open('home')}");await k.wait_for_timeout(1000);await k.evaluate("()=>{__zz.push(1).catch(()=>{})}");await k.wait_for_timeout(2500);print('冲突',await k.locator('#zz h2').text_content());await k.screenshot(path='/tmp/n13.png');await k.locator('#zz [data-a=cl]').tap();await k.wait_for_timeout(4000);print('选服务器的',await k.evaluate("JSON.parse(localStorage.getItem('tianji-nc1')).money"),await k.evaluate("JSON.stringify(__zz.test.meta())"));print(er);await b.close()
asyncio.run(main())
