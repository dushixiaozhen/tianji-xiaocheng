import random,asyncio,math
from playwright.async_api import async_playwright
def bld(x,y,w,h,front,side,lit,dark,seed,sd=None,roof=None,cols=3,p=.62,top='flat'):
    r=random.Random(seed);sd=sd or w*.34;s=''
    if top=='spire':s+=f'<rect x="{x+w/2-5}" y="{y-h-78}" width="10" height="80" rx="5" fill="{side}"/>'
    s+=f'<path d="M{x+w} {y}V{y-h}l{sd} {-sd*.42}V{y-sd*.42}z" fill="{side}"/><path d="M{x} {y-h}l{sd} {-sd*.42}h{w}l{-sd} {sd*.42}z" fill="{roof or front}"/><rect x="{x}" y="{y-h}" width="{w}" height="{h}" fill="{front}"/>'
    g=w/(cols*1.5+.5);ww=g;hh=g*1.15;yy=y-h+g*.7
    while yy+hh<y-g*.4:
        for i in range(cols):s+=f'<rect x="{x+g*.5+i*g*1.5:.1f}" y="{yy:.1f}" width="{ww:.1f}" height="{hh:.1f}" rx="3" fill="{lit if r.random()<p else dark}"/>'
        yy+=hh*1.5
    return s
def ring(cx,cy,rx,ry,back,w,road,edge,dash):
    a=f'M{cx-rx} {cy}A{rx} {ry} 0 0 {1 if back else 0} {cx+rx} {cy}'
    return ''.join(f'<path d="{a}" fill="none" stroke="{c}" stroke-width="{ww}" {e}/>' for c,ww,e in((edge,w+14,'stroke-linecap="butt"'),(road,w,''),(dash,w*.1,f'stroke-dasharray="{w*.5} {w*.42}"')))
def hand(c,sh,ln):
    return f'''<path d="M128 640C112 592 164 566 204 604C262 660 340 700 446 712C560 724 652 712 716 676C704 640 712 590 742 548C772 506 834 530 822 584C812 630 826 668 868 704C916 744 970 764 1040 776V1040H900C856 984 770 956 640 946C500 934 392 900 300 832C214 770 150 710 128 640Z" fill="{c}"/>
<path d="M300 832C392 900 500 934 640 946C770 956 856 984 900 1040H1040V930C940 930 850 890 740 876C560 856 380 820 236 706C200 678 160 640 128 640C150 710 214 770 300 832Z" fill="{sh}"/>
<path d="M176 640C250 726 360 782 486 798M716 676C738 714 770 742 812 758" fill="none" stroke="{ln}" stroke-width="11" stroke-linecap="round"/>'''
def night():
    L,D='#ffd36b','#26406f'
    b=ring(480,628,300,84,1,46,'#46587c','#8fa3c8','#ffd36b')
    b+=bld(250,650,96,210,'#3a5a96','#24406f',L,D,3)+bld(590,650,104,250,'#3f63a3','#284677',L,D,5)+bld(440,640,120,400,'#5179bd','#2f5188',L,D,8,top='spire')+bld(345,672,100,290,'#4a70b2','#2c4c82',L,D,4)+bld(545,680,92,170,'#5b84c8','#355a94',L,D,11)
    return '<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#101c4a"/><stop offset=".62" stop-color="#2b4a9b"/><stop offset="1" stop-color="#4d77c9"/></linearGradient><radialGradient id="b"><stop offset="0" stop-color="#ffcf6e" stop-opacity=".75"/><stop offset="1" stop-color="#ffcf6e" stop-opacity="0"/></radialGradient></defs><rect width="1024" height="1024" fill="url(#a)"/><ellipse cx="490" cy="560" rx="470" ry="380" fill="url(#b)"/>'+''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" opacity=".8"/>' for x,y,r in((130,150,6),(250,250,4),(820,130,6),(900,300,4),(690,90,4),(110,400,4)))+'<ellipse cx="480" cy="690" rx="290" ry="66" fill="#234a55"/>'+b+ring(480,628,300,84,0,46,'#46587c','#a9bbdc','#ffd36b')+hand('#ffd9b3','#f0b184','#d98f62')
def day():
    s='<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1fa2ee"/><stop offset="1" stop-color="#bdeafd"/></linearGradient></defs><rect width="1024" height="1024" fill="url(#a)"/><circle cx="800" cy="215" r="92" fill="#ffd84d"/><g fill="#fff" opacity=".95"><path d="M96 330a56 56 0 0 1 70-66a78 78 0 0 1 146 10a50 50 0 0 1 14 98H130a44 44 0 0 1-34-42z"/></g>'
    s+='<path d="M212 676Q512 560 812 676Q760 850 512 850Q264 850 212 676Z" fill="#8a5a3a"/><ellipse cx="512" cy="676" rx="300" ry="86" fill="#5fbf4b"/>'
    s+=ring(512,664,226,56,1,38,'#4d5663','#fff','#fff')
    s+=bld(330,672,90,190,'#ff8a5c','#d9623a','#fff4d6','#ffc9a8',3,p=.8)+bld(620,672,96,240,'#4fc3c9','#2f979e','#fff','#bfeef0',5,p=.7)+bld(455,664,116,420,'#ffffff','#c9d6e4','#4aa3e0','#9fcdf0',8,p=.6,top='spire')+bld(395,700,88,250,'#ffc845','#e09d1f','#fff','#fff0bd',4,p=.8)+bld(566,704,84,160,'#f0647b','#c7405a','#fff','#ffc7d0',6,p=.8)
    s+=ring(512,664,226,56,0,38,'#4d5663','#fff','#fff')
    H='M92 560C128 540 168 560 184 606C206 668 262 712 338 738C420 766 486 800 500 880L506 1040H250C236 960 170 900 120 820C70 740 56 620 92 560Z'
    f='<path d="M178 640C176 700 214 764 280 800M140 590C120 660 160 770 232 836" fill="none" stroke="#d98f62" stroke-width="11" stroke-linecap="round"/>'
    g=f'<path d="{H}" fill="#ffd9b3"/>{f}'
    return s+g+f'<g transform="translate(1024 0) scale(-1 1)">{g}</g>'
def dusk():
    W='#fffaf0';S='#ffd9b8';D='#e8573d'
    s='<defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9a3c"/><stop offset="1" stop-color="#e5353f"/></linearGradient></defs><rect width="1024" height="1024" fill="url(#a)"/><circle cx="480" cy="430" r="330" fill="#ffc25a" opacity=".55"/>'
    s+=ring(480,628,300,84,1,40,S,W,D)+bld(300,660,110,250,W,S,D,D,3,cols=2)+bld(585,660,110,310,W,S,D,D,5,cols=2)+bld(430,672,128,450,W,S,D,D,8,cols=2,top='spire')+ring(480,628,300,84,0,40,W,'#ef5a3e',D)
    return s+hand(W,S,'#ef8a5a')
def road():
    L,D='#ffe08a','#cfe6e2'
    p='M120 470C130 700 300 850 512 850C724 850 894 700 904 470'
    s='<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f8f86"/><stop offset="1" stop-color="#0a5f66"/></linearGradient></defs><rect width="1024" height="1024" fill="url(#a)"/>'
    q='M200 380C196 610 330 720 512 720C694 720 828 610 824 380'
    s+=bld(300,650,110,250,'#fff','#b9d8d4','#0f8f86','#8cc7c1',3,p=.6)+bld(612,650,104,320,'#fff','#b9d8d4','#0f8f86','#8cc7c1',5,p=.6)+bld(440,680,140,500,'#ffd257','#dba62a','#fff','#fff2c4',8,p=.75,top='spire')
    for d in(q,p):s+=f'<path d="{d}" fill="none" stroke="#fff" stroke-width="118" stroke-linecap="round"/><path d="{d}" fill="none" stroke="#2f3b46" stroke-width="96" stroke-linecap="round"/><path d="{d}" fill="none" stroke="#ffd257" stroke-width="10" stroke-dasharray="46 34"/>'
    return s
A=[('1','夜色',night()),('2','白天',day()),('3','黄昏',dusk()),('4','路当手',road())]
svg=lambda b,k:f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">'+b.replace('id="a"',f'id="a{k}"').replace('#a)',f'#a{k})').replace('id="b"',f'id="b{k}"').replace('#b)',f'#b{k})')+'</svg>'
for k,n,b in A:open(f'icon{k}.svg','w').write(svg(b,k))
H='<style>*{margin:0;box-sizing:border-box}body{width:1000px;background:#eef1f5;font-family:"Noto Sans CJK SC","Noto Sans CJK JP";color:#1b2430;padding:44px 40px}.g{display:grid;grid-template-columns:1fr 1fr;gap:36px 40px}.i svg{display:block;width:100%;border-radius:23%}.i p{font-size:34px;font-weight:700;text-align:center;margin-top:16px}.p{margin-top:44px;border-radius:36px;padding:34px 30px;background:linear-gradient(120deg,#5b7fa8,#8a9fbe);display:grid;grid-template-columns:repeat(4,1fr);text-align:center;color:#fff;font-size:25px}.p svg{width:128px;border-radius:23%;display:block;margin:0 auto 10px}h3{font-size:28px;margin-top:40px;font-weight:500}</style><div class="g">'+''.join(f'<div class="i">{svg(b,k)}<p>{k} 号 {n}</p></div>' for k,n,b in A)+'</div><h3>在手机桌面上看起来是这样：</h3><div class="p" style="margin-top:14px">'+''.join(f'<div>{svg(b,k)}掌中之城</div>' for k,n,b in A)+'</div>'
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch();g=await b.new_page(viewport={'width':1000,'height':800});await g.set_content(H);await g.screenshot(path='图标四选一.png',full_page=True);await b.close()
asyncio.run(m())
