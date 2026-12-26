/* 加高架 */
const R=require('./city.js'),{F,sim,nbad}=require('./test9.js');let bad=0;const V=process.env.V;
const ok=(n,c,x='')=>{if(!c)bad++;if(!c||V)console.log(c?'过   ':'不过 ',n,x)};
const mk=(roads)=>{const N=new R.Net();for(const[a,b,k,C]of roads){const sn=(q)=>N.snapCity(()=>({x:q[0],z:q[1]}),6)||F(...q);const p=N.planCity({A:sn(a),B:sn(b),k,mode:C?'curve':'line',C:C&&{x:C[0],z:C[1]}});if(!p.ok)console.log('路没修成',a,b,p.reason);else N.commitCity(p)}return N};
const rd=(N,x,z)=>{let b=null;for(const g of N.R.values()){const q=R.proj(g,{x,z});if(q&&!q.end&&q.d<12&&R.at(g,q.s).h<1&&(!b||q.d<b.d))b={d:q.d,kind:'rd',id:g.id,s:q.s}}return b};
const through=(N,seeds,T=240)=>{const o=[];for(let seed of seeds){const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,h=new R.Traffic(N),t=new R.CityTraffic(N,h);h.rnd=t.rnd=rnd;h.max=200;const v=[...N.vias.values()][0],on=new Set(),rp=new Map();for(let i=0;i<T*30;i++){h.step(1/30);t.step(1/30);for(const c of h.cars){const s=N.segs.get(c.seg);if(s.gp===v.id)on.add(c.id);else{const q=v.rp.find(q=>q.gp===s.gp);if(q){const k=q.io+q.f+'@'+Math.round(q.x);(rp.get(k)||rp.set(k,new Set()).get(k)).add(c.id)}}}}o.push(on.size+' '+[...rp].map(([k,s])=>k+':'+s.size).join(' '))}return o.join(' | ')};
module.exports={mk,rd,through};
if(require.main===module){
 const run=(nm,roads,a,b,n,set,seeds=[7,29])=>{const N=mk(roads),t0=Date.now(),A=rd(N,...a),B=rd(N,...b),before=JSON.stringify([...N.R.values()].map(r=>[r.id,r.a,r.b,r.k,r.c])),p=N.planVia({side:1,A,B,n}),t1=Date.now()-t0;ok(nm+' 架桥',p.ok,(p.reason||'')+' '+t1+'毫秒 挪'+(p.moved||'')+' '+Math.round(p.L||0)+'米');if(!p.ok)return null;const c=N.commitVia(p);ok(nm+' 照做',c&&c.ok,c&&c.reason);ok(nm+' 下面的路没动',before===JSON.stringify([...N.R.values()].map(r=>[r.id,r.a,r.b,r.k,r.c])));const id=c.v.id,G=N.viaGaps(id),t2=Date.now(),O=G.map(g=>N.viaOpts(id,g.i));if(V)console.log('   间隔',G.map((g,i)=>g.L.toFixed(0)+'米:'+(O[i].o.join('')||O[i].why)).join(' '),Date.now()-t2+'毫秒');set(G,O).forEach((st,i)=>{if(!st)return;const q=N.viaSet(id,i,st);ok(nm+` 第${i+1}段开${'×下上全'[st]}`,q.ok,q.reason)});const j=N.save(),M=new R.Net();M.load(j);ok(nm+' 存取一样',M.save()===j);for(const s of seeds)sim(N,nm,240,s);if(V)console.log('   车',through(N,seeds));return N};
 const cross=(xs,k=2,w=160)=>xs.map(x=>[[x,-w],[x,w],k]),best=(G,O)=>O.map(o=>o.o[o.o.length-1]||0),alt=(G,O)=>O.map((o,i)=>o.o.includes(i%2?2:1)?(i%2?2:1):0);
 const main=(L,k=3)=>[[-L,0],[L,0],k];
 run('直路 无路口',[main(400)],[-300,0],[300,0],2,()=>[]);
 run('直路 一个路口',[main(400),...cross([0])],[-250,0],[250,0],2,best);
 run('直路 隔400',[main(700),...cross([-400,0,400])],[-600,0],[600,0],2,best);
 run('直路 隔350',[main(700),...cross([-350,0,350])],[-600,0],[600,0],2,best);
 run('直路 隔180',[main(500),...cross([-90,90])],[-400,0],[400,0],2,best);
 run('直路 隔300',[main(700),...cross([-300,0,300])],[-600,0],[600,0],2,best);
 run('直路 隔200 轮着开',[main(700),...cross([-300,-100,100,300])],[-600,0],[600,0],2,alt);
 run('单车道桥 隔300',[main(700,2),...cross([-300,0,300])],[-600,0],[600,0],1,best);
 run('弯路',[[[-500,0],[500,0],3,[0,-260]],[[-120,-260],[-120,60],2],[[160,-260],[160,60],2]],[-400,-50],[400,-50],2,best);
 run('斜着交叉 弯路口',[[[-600,0],[0,0],3],[[0,0],[600,90],3],...cross([-330,-150]),[[0,-160],[0,160],2],[[260,-120],[200,200],2]],[-520,0],[520,78],2,best);
 run('窄路上架 四车道下 双向四车道桥',[main(600,2),...cross([-200,0,200],1)],[-480,0],[480,0],2,best);
 console.log(bad+nbad()?'有'+(bad+nbad())+'项不过':'全部通过')}
