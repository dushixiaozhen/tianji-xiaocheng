/* 单行道 */
const R=require('./city.js'),{F}=require('./test9.js');let bad=0;const T=(n,c,x='')=>{if(!c)bad++;console.log(c?'过  ':'不过',n,x)};
const mk=L=>{const N=new R.Net();for(const[a,b,k,ow]of L){const sn=q=>N.snapCity(()=>({x:q[0],z:q[1]}),6)||F(...q);const p=N.planCity({A:sn(a),B:sn(b),k,ow,mode:'line'});T('修 '+a+'→'+b+(ow?' 单行':''),p.ok,p.reason||'');if(p.ok)N.commitCity(p)}return N};
const sim=(N,name,secs=260,seed=7)=>{const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;const t=new R.CityTraffic(N,null);t.rnd=rnd;t.max=110;let wrong=0,jump=0,hit=0,mw=0,wh='',ow=0;const last=new Map(),st=new Map(),used=new Map();
 for(let i=0;i<secs*30;i++){t.step(1/30);const Q=t.cars.map(c=>({c,p:t.pos(c)}));for(const{c,p}of Q){const r=!c.p&&N.R.get(c.r);if(r&&r.ow){ow++;if(c.f<0)wrong++;used.set(r.id+':'+c.lane,1)}const l=last.get(c.id);if(l)jump=Math.max(jump,Math.abs(Math.hypot(p.x-l.x,p.z-l.z)-c.v/30));last.set(c.id,p);if(c.v<.3){st.set(c.id,(st.get(c.id)||0)+1/30);if(st.get(c.id)>mw){mw=st.get(c.id);wh=(c.p?'口内':'路'+c.r)+' s'+(c.s|0)}}else st.set(c.id,0)}
  if(i%5===0)for(let a=0;a<Q.length;a++)for(let b=a+1;b<Q.length;b++){const v=R.sub(Q[b].p,Q[a].p);if(Math.abs(R.dot(v,Q[a].p.d))<3.2&&Math.abs(R.dot(v,R.rt(Q[a].p.d)))<1.4){hit++;if(hit<4)console.log('  撞',Q[a].c.p?'口内'+Q[a].c.p.k:Q[a].c.r+'道'+Q[a].c.lane,Q[b].c.p?'口内'+Q[b].c.p.k:Q[b].c.r+'道'+Q[b].c.lane,Q[a].p.x|0,Q[a].p.z|0)}}}
 T(name+' 没有逆行',!wrong&&ow>0,ow);T(name+' 不跳',jump<.4,jump.toFixed(2));T(name+' 不撞',!hit,hit);T(name+' 不卡死',mw<75,mw.toFixed(0)+'秒 '+wh+' 走完'+t.done);return used};
const grid=(k,kk)=>mk([[[-250,-80],[250,-80],k,1],[[250,80],[-250,80],k,1],[[-120,200],[-120,-200],kk,0],[[120,200],[120,-200],kk,0]]);
for(const[k,kk]of[[1,1],[2,1],[1,2],[2,2],[3,2]]){const N=grid(k,kk);for(const s of[7,31])sim(N,`${k*2}道单行×${kk*2}道双向`,260,s);const M=new R.Net();M.load(N.save());T('存取',M.save()===N.save())}
{const N=mk([[[-200,0],[200,0],1,1],[[0,-200],[0,200],1,1]]);const u=sim(N,'两条单行交叉');T('两条车道都有车',u.size>=6,u.size)}
{const N=mk([[[-250,0],[0,0],2,0],[[0,0],[250,0],2,1]]);sim(N,'双向接单行')}
{const N=mk([[[-250,0],[0,0],2,1],[[0,0],[250,0],2,0]]);sim(N,'单行接双向')}
{const N=mk([[[-250,0],[250,0],2,0],[[0,0],[0,200],2,0]]);const r=[...N.R.values()].find(r=>Math.abs(r.T[0].p.z-r.T[r.T.length-1].p.z)>50);T('改成单行',!N.upR(r.id,2,1));sim(N,'改单行');T('掉头',!N.flipR(r.id));sim(N,'掉头后');T('改回双向',!N.upR(r.id,2,0)&&!N.R.get(r.id).ow)}
console.log(bad?'有'+bad+'项不过':'全部通过');
