import asyncio,os,shutil
from playwright.async_api import async_playwright
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch();g=await b.new_page(viewport={'width':1280,'height':592});shutil.rmtree('/tmp/f',1);os.makedirs('/tmp/f')
        await g.set_content('<body style="margin:0"><div id=a style="width:100vw;height:100vh"></div><script>'+open('logo.js').read()+open('art.js').read()+'</script>');n=0
        for k in range(150):await g.evaluate(f"a.innerHTML=ART.scene('open',1280,592,{k/30})");await g.screenshot(path=f'/tmp/f/{n:04}.jpg',type='jpeg',quality=93);n+=1
        for k in range(150):
            t=k/30;await g.evaluate(f"a.innerHTML=ART.scene('load',1280,592,{t},{min(1,t/4.5)})");await g.screenshot(path=f'/tmp/f/{n:04}.jpg',type='jpeg',quality=93);n+=1
        await b.close()
asyncio.run(m())
