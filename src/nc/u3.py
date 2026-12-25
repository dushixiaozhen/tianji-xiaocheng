import asyncio,sys
from playwright.async_api import async_playwright
JS=r"""
const slp=t=>new Promise(r=>setTimeout(r,t));let s=SEED;const rnd=()=>(s=(s*16807)%2147483647)/2147483647,R=(a,b)=>a+rnd()*(b-a);const X=()=>net.X;const out=[],log=[];
const F=(x,z)=>{const w=X().wsf({x,z});return{kind:'free',x,z,h:w!=null?w+1.6:X().gnd({x,z}),up:0}},sn=q=>X().snapCity(()=>({x:q[0],z:q[1]}),12)||F(...q);
const fin=()=>{NRL.level(net,city);NRL.sync(net);NR.bind();NC.fin()};
const mine=()=>[...X().R.values()].filter(r=>!X().lk.has(r.id));
const tot=()=>[...X().R.values()].reduce((a,r)=>a+r.L,0);
const near=(p,h)=>{let b=1e9;for(const r of X().R.values()){const y=XR.proj(r,p);if(y)b=Math.min(b,y.d)}return b};
const seen=l=>{let n=0,mx=0,w='';for(const r of X().R.values()){if(r.T.some(q=>Math.max(Math.abs(q.p.x),Math.abs(q.p.z))>900))continue;for(let d=2;d<r.L-2;d+=5){const q=XR.at(r,d);for(const o of[0,r.k*3,-r.k*3]){const g=window.__hTri(q.p.x-q.d.z*o,q.p.z+q.d.x*o)-q.h;if(g>.1){n++;if(g>mx){mx=g;w=r.id+'@'+(q.p.x|0)+','+(q.p.z|0)}}}}}if(n)out.push(l+' 盖住'+n+'处 最高'+mx.toFixed(1)+' '+w);
 /* net 和 X 对得上吗 */const k=new Set([...net.segs.values()].filter(g=>g.nr&&g.nr[0]==='R').map(g=>+g.nr.slice(1)));for(const i of k)if(!X().R.has(i))out.push(l+' 幽灵路 '+i);for(const i of X().R.keys())if(!k.has(i))out.push(l+' 没翻译 '+i)};
const shape=()=>[...X().R.values()].map(r=>[r.id,r.k,Math.round(r.L)].join(':')).sort().join(' ');const st=[];
const e=SIM.GEN?SIM.GEN.roads[0].slice(-1)[0]:[-380,-40];let last=e;
for(let i=0;i<40;i++){const a=rnd();let l='';if(a<.45||i<4){const L=mine(),r=L[Math.floor(rnd()*L.length)],q=i<3||!r?last:(p=>[p.x,p.z])(r.T[Math.floor(rnd()*r.T.length)].p),an=R(0,6.28),d=R(80,420),b=[Math.max(-470,Math.min(470,q[0]+Math.cos(an)*d)),Math.max(-470,Math.min(470,q[1]+Math.sin(an)*d))];const p=X().planCity({A:sn(q),B:sn(b),k:1+Math.floor(rnd()*3),mode:'line'});if(!p.ok)continue;st.push(shape());NC.push();X().commitCity(p);fin();last=b;l='建'}
 else if(a<.6){const L=mine();if(L.length<2)continue;const r=L[Math.floor(rnd()*L.length)];st.push(shape());NC.push();X().delR(r.id);fin();l='拆'+r.id}
 else if(a<.8){const G=[...net.segs.values()].filter(g=>g.nr&&g.nr[0]==='R'&&!g.lkd&&g.len>40&&!X().lk.has(+g.nr.slice(1)));if(!G.length)continue;const g=G[Math.floor(rnd()*G.length)],t0=R(0,.5),t1=t0+R(.2,.5),c=net.curveOf(g),pm=SIM.Bz.pt(c,(t0+Math.min(1,t1))/2),want=g.len*(Math.min(1,t1)-t0),T=tot(),before=shape();st.push(before);NC.push();const ok=net.cutPart(g.id,t0,Math.min(1,t1));afterChange(false,true);const gone=T-tot();l='截'+g.nr+(ok?'':'(没成)');if(Math.abs(gone-want)>26)out.push(i+l+' 说拆'+(want|0)+' 实拆'+(gone|0)+' '+before+' => '+shape());else if(ok&&near(pm)<2)out.push(i+l+' 拆错地方')}
 else if(a<.9){if(!st.length)continue;const w=st.pop();NC.undo();const g=shape();l='撤';if(g!==w)out.push(i+'撤销后变了')}
 else{const j=JSON.stringify(city.serialize());city=SIM.City.load(JSON.parse(j));net=city.net;SIM.WAT.on=false;afterChange(true);l='重开'}
 log.push(l);await slp(200);seen(i+l)}
return[log.join(' '),out]"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':400,'height':200});pg=await c.new_page();er=[];pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:400]))
    pg.set_default_timeout(200000);await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    async def patch(r):
      s=open('new.html').read();a='window.__T1=(m,js)=>{';assert a in s
      await r.fulfill(body=s.replace(a,"window.__U3=async SEED=>{"+JS+"};"+a),content_type='text/html')
    await c.route('**/new.html*',patch)
    await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__T1)')
    for m in sys.argv[1].split(','):
      for s in map(int,sys.argv[2].split(',')):
        r=await pg.evaluate("async([m,s])=>{__T1(m);return await __U3(s)}",[m,s]);print('==',m,s,len(r[1]),r[0]);print('  '+'\n  '.join(x[:420] for x in r[1][:9]))
    print(er[:3]);await b.close()
asyncio.run(main())
