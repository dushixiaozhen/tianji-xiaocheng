/* 新地图上乱来：修路、轨道、设施、挖地、水源、灾害、存取，看会不会出错 */
const TK=require('./track.js'),L=require('./link.js');const SIM=globalThis.SIM,W=SIM.WAT;let seed=+process.argv[3]||5;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,R=(a,b)=>a+rnd()*(b-a),pick=a=>a[Math.floor(rnd()*a.length)];
const err={},cnt={};const go=(k,f)=>{cnt[k]=(cnt[k]||0)+1;try{return f()}catch(e){const s=k+': '+e.message+' '+(e.stack.split('\n')[1]||'').trim();err[s]=(err[s]||0)+1}};
for(const id of process.argv[2]?[process.argv[2]]:['canyon2','isles','snow','delta2','volcano','oasis']){let C=SIM.City.fresh({id,theme:SIM.MAPS[id].theme}),n=C.net,X=n.X;C.unlockAll=true;C.money=1e9;W.init();const e=SIM.GEN.roads[0].slice(-1)[0];
const F=(x,z)=>{const w=X.wsf({x,z});return{kind:'free',x,z,h:w!=null?w+1.6:X.gnd({x,z}),up:0}},P=()=>[R(-490,490),R(-490,490)],near=()=>{const r=pick([...X.R.values()]),q=r&&r.T[Math.floor(rnd()*r.T.length)].p;return q?[q.x+R(-30,30),q.z+R(-30,30)]:P()};
const sn=p=>X.snapCity(()=>({x:p[0],z:p[1]}),14)||F(...p),re=()=>{L.level(n,C);L.sync(n);TK.mirror(n);C.regen()};
go('路',()=>{const p=X.planCity({A:sn(e),B:F(R(-100,200),e[1]+R(-60,60)),k:2,mode:'line'});p.ok&&X.commitCity(p);re()});
for(let i=0;i<120;i++){const a=rnd();
 if(a<.4)go('路',()=>{const p=X.planCity({A:sn(near()),B:sn(P()),k:pick([1,1,2]),mode:pick(['line','free']),hop:rnd()<.2,ow:rnd()<.1});if(p.ok){X.commitCity(p);re()}});
 else if(a<.5)go('高速',()=>{const p=X.planAuto({A:F(...P()),B:rnd()<.5?F(...P()):sn(near()),n:2,mode:'line',pair:true});if(p.ok){X.commit(p);re()}});
 else if(a<.6)go('轨道',()=>{const k=pick(['rail','mrail','path','bpath']),s=p=>TK.snap(n,()=>({x:p[0],z:p[1]}),14,k)||F(...p),p=TK.plan(n,{A:s(P()),B:s(P()),k,under:k==='mrail',svc:[...C.svc.values()]});if(p.ok){TK.commit(n,p);re()}});
 else if(a<.72)go('设施',()=>{const ty=pick(['wind','coal','pump','sewer','school','fire','park','wtower','train','hydro','pier','fishh','hosp','airport']);const p=near(),r=SIM.SV[ty]&&C.planSvc(ty,{x:p[0],z:p[1]});if(r&&r.ok)C.applySvc(r)});
 else if(a<.75)go('坝',()=>{const q=pick(SIM.GEN.rl[0]||[{x:0,z:0}]);const an=R(0,3.1),r=C.planDam({x:q.x+Math.cos(an)*70,z:q.z+Math.sin(an)*70},{x:q.x-Math.cos(an)*70,z:q.z-Math.sin(an)*70});if(r.ok){C.applySvc(r);const v=[...C.svc.values()].pop();C.setCrest(v,v.crest+R(-3,5))}});
 else if(a<.8)go('水源',()=>{const p=P();(W.USER=W.USER||[]).push({x:p[0],z:p[1],q:.3,lv:rnd()<.5?null:SIM.height(...p)+2});W.srcs();W.L=null});
 else if(a<.86)go('改地',()=>{const p=P();C.terraform({x:p[0],z:p[1]},40,pick(['up','down','flat','soft']),2,SIM.height(...p));W.ground(p[0]-50,p[1]-50,p[0]+50,p[1]+50);C.regen()});
 else if(a<.9)go('改高速',()=>{const r=pick([...X.R.values()]);X.toHw(r.id,2);re()});
 else if(a<.94)go('拆',()=>{rnd()<.7?X.delR(pick([...X.R.values()]).id):TK.get(n).T.size>1&&TK.del(n,[...TK.get(n).T.keys()].pop());re()});
 else if(a<.97)go('存取',()=>{const j=JSON.parse(JSON.stringify(C.serialize())),c=W.CR.slice(),D=SIM.City.load(j);if(D.net.X.segs.size!==X.segs.size)throw new Error('高速数不一样');C=D;n=C.net;X=n.X;C.unlockAll=true;W.init();for(const v of C.svc.values())if(v.a)W.wallLine(v.a,v.b,true,v.crest);W.damSet([...C.svc.values()]);if(C.wd0)W.unpack(C.wd0);W.L=null});
 else if(C.bld.size)go('灾害',()=>C.disaster(pick(['quake','tornado','tsunami','meteor','sinkhole','forest','lightning','flood'])));
 go('跑',()=>{if(!C._al){C._al=1;const al=C.alloc.bind(C);C.alloc=function(){al();for(const b of C.bld.values()){b.pw=b.wt=b.sw=b.swg=1;b.bad=0}C.st.pwS=1e5;C.st.pwU=1;C.st.wtS=1e5;C.st.wtU=1}}for(const c of C.cells)if(!c.zone)c.zone=pick(['rl','rh','c','i','o']);C.st.pwS=1e5;for(let k=0;k<6;k++){C.eBuy=1;C.tick();for(const b of C.bld.values()){b.pw=b.wt=b.sw=1}for(let q=0;q<15;q++)C.traffic.update(.05);W.step(6);C.waterTick(.4)}});
}
let bad=0;for(let k=0;k<W.D.length;k++)if(!(W.D[k]>=0)||W.D[k]>500)bad++;console.log(id,'路',X.R.size,'楼',C.bld.size,'人',C.st.pop,'车',C.traffic.veh.length,'坏水格',bad)}
console.log(cnt,'\n错',err)
