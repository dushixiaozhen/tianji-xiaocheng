import asyncio,sys
from playwright.async_api import async_playwright
JS="""async([map,seed])=>{__T1(map);const slp=t=>new Promise(r=>setTimeout(r,t));let s=seed;const rnd=()=>(s=(s*16807)%2147483647)/2147483647,R=(a,b)=>a+rnd()*(b-a);const N=()=>__city.net,X=()=>N().X;const out=[],log=[];
const F=(x,z)=>{const w=X().wsf({x,z});return{kind:'free',x,z,h:w!=null?w+1.6:X().gnd({x,z}),up:0}},sn=q=>X().snapCity(()=>({x:q[0],z:q[1]}),12)||F(...q);
const fin=()=>{NRL.level(N(),__city);NRL.sync(N());__nr.bind&&__nr.bind();__nc.fin()};
const chk=l=>{let bad={},n=0;for(const r of X().R.values()){if(r.T.some(q=>Math.max(Math.abs(q.p.x),Math.abs(q.p.z))>900))continue;for(let d=2;d<r.L-2;d+=5){const q=XR.at(r,d);for(const o of[0,r.k*3,-r.k*3]){const g=__hTri(q.p.x-q.d.z*o,q.p.z+q.d.x*o);if(g>q.h+.06){(bad[r.id]=bad[r.id]||[0,0,0]);bad[r.id][0]++;bad[r.id][1]=Math.max(bad[r.id][1],+(g-q.h).toFixed(2))}}}if(bad[r.id])bad[r.id][2]=Math.round(r.L)}if(Object.keys(bad).length)out.push(l+' '+JSON.stringify(bad))};
const shape=()=>[...X().R.values()].map(r=>[r.id,r.k,Math.round(r.L)].join(':')).sort().join(' ');const st=[];
const e=SIM.GEN?SIM.GEN.roads[0].slice(-1)[0]:[-380,-40];let last=e;
for(let i=0;i<34;i++){const a=rnd();let l='';if(a<.55||i<3){const L=[...X().R.values()].filter(r=>!X().lk.has(r.id)),r=L[Math.floor(rnd()*L.length)],q=i<2||!r?last:[r.T[Math.floor(rnd()*r.T.length)].p].map(p=>[p.x,p.z])[0],an=Math.round(R(0,4))*Math.PI/2,d=R(80,270),b=[Math.max(-470,Math.min(470,q[0]+Math.cos(an)*d)),Math.max(-470,Math.min(470,q[1]+Math.sin(an)*d))];const p=X().planCity({A:sn(q),B:sn(b),k:2,mode:'line'});if(!p.ok)continue;st.push(shape());__nc.push();X().commitCity(p);fin();last=b;l='建'}
 else if(a<.75){const L=[...X().R.values()].filter(r=>!X().lk.has(r.id));if(L.length<2)continue;const r=L[Math.floor(rnd()*L.length)];st.push(shape());__nc.push();X().delR(r.id);fin();l='拆'+r.id}
 else{if(!st.length)continue;const w=st.pop();__nc.undo();const g=shape();l='撤';if(g!==w)out.push(i+'撤销后路变了：'+w.split(' ').filter(v=>!g.includes(v))+' → '+g.split(' ').filter(v=>!w.includes(v)))}
 log.push(l);await slp(260);chk(i+l)}
return[log.join(' '),out]}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':400,'height':200});pg=await c.new_page();er=[];pg.on('pageerror',lambda e:er.append((e.stack or str(e))[:400]))
    pg.set_default_timeout(120000);await c.route('**/three.min.js',lambda r:r.fulfill(body=open('/home/claude/mrdoob/three.js/build/three.min.js').read(),content_type='application/javascript'))
    await pg.goto('http://localhost:8791/new.html?app=1');await pg.wait_for_function('!!(window.__nc&&window.__T1)')
    for m in(sys.argv[1] if len(sys.argv)>1 else 'canyon2,snow,island').split(','):
      for s in(7,99,1234):
        r=await pg.evaluate(JS,[m,s]);print('==',m,s,len(r[1]),r[0]);print('  '+'\n  '.join(r[1][:8]))
    print(er[:3]);await b.close()
asyncio.run(main())
