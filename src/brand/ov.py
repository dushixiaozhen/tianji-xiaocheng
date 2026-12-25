import asyncio
from playwright.async_api import async_playwright
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch();g=await b.new_page(viewport={'width':1280,'height':592})
        await g.set_content('<body style="margin:0;background:transparent"><div id=a></div><script>'+open('logo.js').read()+open('art.js').read()+'</script>')
        await g.evaluate("""a.innerHTML=`<svg width="1280" height="592" font-family="Noto Sans CJK SC"><defs><linearGradient id="go" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="850"><stop offset="0" stop-color="#ffab1f"/><stop offset="1" stop-color="#ffe24d"/></linearGradient></defs>${ART.word(40,92,64,9)}<text x="640" y="560" text-anchor="middle" font-size="22" font-weight="500" fill="#fff" style="paint-order:stroke" stroke="#123" stroke-opacity=".45" stroke-width="5">碰一下屏幕，继续玩</text></svg>`""")
        await g.screenshot(path='ov.png',omit_background=True)
        # 三张合一
        await b.close()
asyncio.run(m())
