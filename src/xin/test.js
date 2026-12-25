const R=require('./road.js');let bad=0;const T=(n,c,x='')=>{if(!c)bad++;console.log(c?'过 ':'不过',n,x)};
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function sim(net,name,secs=240){const t=new R.Traffic(net);t.rnd=rnd;let jump=0,turn=0,off=0,hit=0,vs=0,vn=0;const last=new Map();
 for(let i=0;i<secs*30;i++){t.step(1/30);const P=t.cars.map(c=>({c,p:t.pos(c)}));for(const{c,p}of P){const l=last.get(c.id);if(l){const d=Math.hypot(p.x-l.x,p.z-l.z);jump=Math.max(jump,Math.abs(d-c.v/30));turn=Math.max(turn,Math.abs(Math.asin(R.clamp(R.crs(l.d,p.d),-1,1))))}last.set(c.id,p);vs+=c.v;vn++;
   let on=false;for(const s of net.segs.values()){const r=R.proj(s,p);if(r&&r.d<s.n*R.LW/2)on=true}if(!on)off++}
  if(i%10===0)for(let a=0;a<P.length;a++)for(let b=a+1;b<P.length;b++){const v=R.sub(P[b].p,P[a].p);if(Math.abs(R.dot(v,P[a].p.d))<3.5&&Math.abs(R.dot(v,R.rt(P[a].p.d)))<1.3)hit++}}
 T(name+' 车不跳',jump<0.25,jump.toFixed(3)+'米');T(name+' 车头不突然转',turn<0.08,turn.toFixed(3));T(name+' 不开出路面',off===0,off);T(name+' 不撞车',hit===0,hit);T(name+' 不堵',vs/vn>9,'平均'+(vs/vn).toFixed(1)+' 到达'+t.done+' 错过'+t.miss);return t}
const F=(x,z)=>({kind:'free',x,z});
function four(){const n=new R.Net();n.commit(n.plan({A:F(-200,0),B:F(0,0),n:4,mode:'line'}));const e=[...n.segs.values()][0].b;return[n,e]}
{const[n,e]=four();const a=n.plan({A:{kind:'node',id:e},B:F(200,0),n:2,mode:'line'});T('直行两车道',a.ok&&a.sa===0,a.reason||'');n.commit(a);const before=JSON.stringify([...n.segs.values()].map(s=>s.c));
 const b=n.plan({A:{kind:'node',id:e},B:F(180,70),n:2,mode:'free'});T('右边两车道',b.ok&&b.sa===2,b.reason||'');n.commit(b);const S=[...n.segs.values()];T('没碰的路不变',JSON.stringify(S.slice(0,2).map(s=>s.c))===before);
 const p=S[0],w=R.LW*2;const le=R.add(S[1].c[0],{x:0,z:-1},R.LW),re=R.add(S[2].c[0],{x:0,z:1},R.LW),pl=R.add(p.c[3],{x:0,z:-1},w),pr=R.add(p.c[3],{x:0,z:1},w);T('左右边线对齐',R.len(R.sub(le,pl))<1e-6&&R.len(R.sub(re,pr))<1e-6);
 T('箭头',true,n.arrows().map(a=>a.k).join(','));sim(n,'4分2+2')}
{const[n]=four();const s=[...n.segs.values()][0];const p=n.plan({A:{kind:'seg',id:s.id,s:100},B:F(60,80),n:2,mode:'free'});T('路中间拉出两车道',p.ok&&p.sa===2,p.reason||'');n.commit(p);sim(n,'路中间拉出');const d=[...n.segs.values()].find(x=>x.n===4&&!n.outs(x.b).length);n.upgrade(d.id,2);T('前面改成两车道后占左边',d.sa===0&&n.exits([...n.segs.values()].find(x=>x.b===d.a),1).length===1,'sa'+d.sa+' sb'+d.sb);sim(n,'改成2+2')}
{const n=new R.Net();n.commit(n.plan({A:F(-200,0),B:F(0,0),n:3,mode:'line'}));const e=[...n.segs.values()][0].b;n.commit(n.plan({A:F(0,0),A:{kind:'node',id:e},B:F(200,0),n:3,mode:'line'}));const p=n.plan({A:{kind:'node',id:e},B:F(150,60),n:1,mode:'free'});T('三车道分一条匝道',p.ok&&p.sa===2,p.reason||'');n.commit(p);sim(n,'3分3+1');
 const m=n.plan({A:F(20,-90),B:{kind:'seg',id:[...n.segs.values()].find(s=>s.n===3&&s.a===e).id,s:150},n:1,mode:'free'});T('匝道并进来',m.ok,(m.reason||'')+' sb'+m.sb);if(m.ok){n.commit(m);sim(n,'并线')}}
{const[n]=four();const p=n.plan({A:F(-100,-60),B:F(-100,60),n:2,mode:'line'});T('横穿要拦住',!p.ok,p.reason);const j=n.save(),m=new R.Net();m.load(j);T('存取一致',m.save()===j)}
console.log(bad?'有 '+bad+' 项不过':'全部通过');
