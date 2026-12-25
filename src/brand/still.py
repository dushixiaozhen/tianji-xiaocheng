import asyncio
from playwright.async_api import async_playwright
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch();g=await b.new_page(viewport={'width':1024,'height':1024});er=[];g.on('pageerror',lambda e:er.append(str(e)))
        await g.set_content('<body style="margin:0"><div id=a style="width:100vw;height:100vh"></div><script>'+open('logo.js').read()+open('art.js').read()+'</script>');await g.evaluate("a.innerHTML=ART.icon()");await g.screenshot(path='icon.png')
        await g.set_viewport_size({'width':1688,'height':780})
        for n,q in(('o1',"'open',1688,780,1.45"),('o2',"'open',1688,780,5"),('l1',"'load',1688,780,4,.55")):await g.evaluate(f"a.innerHTML=ART.scene({q})");await g.screenshot(path=n+'.png')
        print(er);await b.close()
asyncio.run(m())
from PIL import Image
W=Image.new('RGB',(1500,1500),'#eef1f5');i=Image.open('icon.png').convert('RGB');W.paste(i.resize((720,720)),(0,0));W.paste(i.resize((120,120),1),(760,40))
for n,x,y in(('o1',750,380),('o2',0,740),('l1',0,1120)):W.paste(Image.open(n+'.png').convert('RGB').resize((750,347) if n!='o2' else (800,370)),(x,y))
W.save('sh.png')
