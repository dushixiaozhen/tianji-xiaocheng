/* 照用户的照片：上面丁字路口（左六车道右四车道），往下六车道，隔 D 米又一个丁字路口往右 */
const L=require('./link.js');const SIM=globalThis.SIM;
for(const id of(process.argv[2]||'oasis').split(','))for(const D of[50,60,70,85,100,130]){const C=SIM.City.fresh({id,theme:SIM.MAPS[id].theme}),X=C.net.X;const F=(x,z)=>({kind:'free',x,z,h:X.gnd({x,z}),up:0}),sn=(x,z)=>X.snapCity(()=>({x,z}),12)||F(x,z);const R=(a,b,k)=>{const p=X.planCity({A:sn(...a),B:sn(...b),k,mode:'line'});if(!p.ok)return p.reason;X.commitCity(p);return''};
const e=[R([-220,-60],[0,-60],3),R([0,-60],[220,-60],2),R([0,-60],[0,240],3),R([0,-60+D],[220,-60+D],2)].filter(Boolean);C.net.lv0=null;L.level(C.net,C);L.sync(C.net);
const J=[...X.city().values()].filter(o=>o.m===3).sort((a,b)=>a.n.z-b.n.z);const o=J[0],o2=J[1];const out=[];
for(const [nm,O] of[['上',o],['下',o2]]){if(!O)continue;for(const a of O.A){const n=nm+(Math.abs(a.d.x)>.9?(a.d.x>0?'右':'左'):(a.d.z>0?'下':'上'));const g=X.leftGeo?1:0;let r;try{r=X.planLeft({j:O.n.id,r:a.r.id,f:a.f});}catch(e){r={ok:0,reason:'ERR '+e.message}}out.push('左转桥 '+n+' '+(r.ok?'行':r.reason));}const v=O.A.map(a=>X.planViaAt({j:O.n.id,r:a.r.id})).find(r=>r.ok)||X.planViaAt({j:O.n.id,r:O.A[0].r.id});out.push('高架 '+nm+' '+(v.ok?'行':v.reason))}
console.log(id,D,e.join()||'路好','\n   '+out.join('\n   '))}
