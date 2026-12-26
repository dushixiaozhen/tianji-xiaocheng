// 带隔离带的城市路：路口、变宽、匝道、掉头、升级、存取、跨线、高架、左转桥、右转道
const{sim,F,T,R,nbad}=require('./test9.js');const rd=(N,x,z)=>N.snapCity(()=>({x,z}),12)||F(x,z);
const road=(N,a,b,k,o={})=>{const p=N.planCity({A:rd(N,...a),B:rd(N,...b),k,mode:'line',...o});if(!p.ok){T('修路 '+a+'→'+b+' '+p.reason,false);return}return N.commitCity(p)};
const seg=(N,x,z)=>{for(const g of N.segs.values()){const q=R.proj(g,{x,z});if(q&&!q.end&&q.d<4)return{kind:'seg',id:g.id,s:q.s}}};
for(const[a,b]of[[2.5,2.5],[2.5,2],[1.5,2.5],[3.5,2.5],[1.5,1],[3.5,3.5],[1.5,1.5]]){const N=new R.Net();road(N,[-260,0],[260,0],a);road(N,[0,-260],[0,260],b);road(N,[130,0],[130,200],1);const o=[...N.city().values()].find(o=>o.m===4);T(a+'×'+b+' 灯',true,o.light?'有灯':'没灯');const S=N.save(),M=new R.Net();M.load(S);T('存取',M.save()===S);
 let w=0;for(const r of N.R.values())if(r.kw>r.k)for(const f of[1,-1]){const p=N.lanePos(r,f,R.offR(r,0),r.L/2),c=N.lanePos(r,f,0,r.L/2);w=Math.max(w,Math.abs(Math.hypot(p.p.x-c.p.x,p.p.z-c.p.z)-3.6))}T('里边的车道让开隔离带',w<.01,w.toFixed(2));
 // 转弯的车不压隔离带
 let bad=0;for(const o of N.city().values())for(const p of o.paths)for(const q of p.T)for(const e of o.A){if(e.r.kw===e.r.k||e.one)continue;const y=R.proj(e.r,q.p);if(!y||y.end)continue;const s=e.f>0?y.s:e.r.L-y.s;if(s>e.st+1.2&&y.d<1.4+.9)bad++}T('转弯不压隔离带',bad===0,bad);
 sim(N,a+'×'+b,240,7)}
{const N=new R.Net();road(N,[-300,0],[0,0],2.5);road(N,[0,0],[300,0],2);sim(N,'带的接不带的',200,7)}
{const N=new R.Net();road(N,[-300,0],[300,0],2.5);road(N,[0,-200],[0,200],2);const id=[...N.R.values()].find(r=>r.kw===2).id;T('普通改成带隔离带',!N.upR(id,2.5,0),'');T('再改回去',!N.upR(id,2,0));T('改单行就没有隔离带',(N.upR(id,2.5,1),N.R.get(id).kw===2));for(const r of[...N.R.values()])if(Math.abs(r.T[0].p.x)<1&&Math.abs(r.T[r.T.length-1].p.x)<1)N.upR(r.id,2.5,0);
 const p=N.planOver({j:[...N.city().values()].find(o=>o.m===4).n.id,r:id,m:'hop'});T('改成跨线',p.ok,p.reason||'');if(p.ok){N.load(p.over);T('跨线还是带隔离带的',[...N.R.values()].some(r=>r.kw===2.5&&r.T.some(q=>q.h>4)));sim(N,'跨线',200,7)}}
{const N=new R.Net();road(N,[-420,0],[420,0],2.5);road(N,[0,-260],[0,260],2.5);const j=[...N.city().values()].find(o=>o.m===4).n.id,r=[...N.R.values()].find(r=>Math.abs(r.T[0].p.z)<1).id;const p=N.planViaAt({j,r});T('高架从路口上过',p.ok,p.reason||'');if(p.ok){N.commitVia?N.commitVia(p):0;sim(N,'高架',240,7)}
 const M=new R.Net();road(M,[-420,0],[420,0],2.5);road(M,[0,-300],[0,300],2.5);const o=[...M.city().values()].find(o=>o.m===4),e=o.A[0];const L=M.planLeft({j:o.n.id,r:e.r.id,f:e.f});T('左转桥',L.ok,L.reason||'');if(L.ok){M.commitLeft(L);sim(M,'左转桥',240,7)}}
{const N=new R.Net();road(N,[-300,0],[300,0],2.5);N.commit(N.plan({A:F(-420,-190),B:F(420,-190),n:3,mode:'line'}));for(const[A,B]of[[()=>seg(N,-230,-190),()=>({kind:'rd',id:[...N.R.values()][0].id,s:300})]]){const p=N.planAuto({A:A(),B:B(),n:1,mode:'free',merge:true});T('匝道并进带隔离带的路',p.ok,p.reason||'');if(p.ok){N.commit(p);sim(N,'并进去',200,7)}}}
console.log(nbad()?'有'+nbad()+'项不过':'全部通过');
