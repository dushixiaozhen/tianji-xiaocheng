/* 新修路核心（从零写，不含旧代码）
   唯一的数据：点（位置＋方向）、段（连哪两个点、几条车道、每一头占用点上的第几条车道）。
   路面、边线、虚线、箭头、车走的线，全部由这一份数据算出来。 */
(function(G){
const LW=3.6,SH=0.7,STEP=2;
const V=(x,z)=>({x,z}),add=(a,b,k=1)=>V(a.x+b.x*k,a.z+b.z*k),sub=(a,b)=>V(a.x-b.x,a.z-b.z),dot=(a,b)=>a.x*b.x+a.z*b.z,len=a=>Math.hypot(a.x,a.z),
 nrm=a=>{const l=len(a)||1;return V(a.x/l,a.z/l)},rt=d=>V(-d.z,d.x),crs=(a,b)=>a.x*b.z-a.z*b.x,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>V(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t);
const RMIN={1:15,2:20,3:28,4:36};
const bz=(c,t)=>{const u=1-t,a=u*u*u,b=3*u*u*t,d=3*u*t*t,e=t*t*t;return V(a*c[0].x+b*c[1].x+d*c[2].x+e*c[3].x,a*c[0].z+b*c[1].z+d*c[2].z+e*c[3].z)};
const bzT=(c,t)=>{const u=1-t;return nrm(V(u*u*(c[1].x-c[0].x)+2*u*t*(c[2].x-c[1].x)+t*t*(c[3].x-c[2].x),u*u*(c[1].z-c[0].z)+2*u*t*(c[2].z-c[1].z)+t*t*(c[3].z-c[2].z)))};
/* 把曲线变成等距的点表：位置、方向、走了多远 */
function table(c){const N=96,P=[bz(c,0)],S=[0];for(let i=1;i<=N;i++){const p=bz(c,i/N);S.push(S[i-1]+len(sub(p,P[i-1])));P.push(p)}const L=S[N],m=Math.max(2,Math.round(L/STEP)),T=[];let k=0;
 for(let j=0;j<=m;j++){const s=L*j/m;while(k<N-1&&S[k+1]<s)k++;const t=(k+clamp((s-S[k])/((S[k+1]-S[k])||1),0,1))/N;T.push({p:bz(c,t),d:bzT(c,t),s,t})}return{T,L}}
function at(g,s){const T=g.T,m=T.length-1,f=clamp(s/g.L,0,1)*m,i=Math.min(m-1,Math.floor(f)),u=f-i,a=T[i],b=T[i+1];return{p:lerp(a.p,b.p,u),d:nrm(lerp(a.d,b.d,u)),t:a.t+(b.t-a.t)*u}}
/* 点到路中线：只算路身旁边（不含两头以外），返回横向距离（右为正）和沿路距离 */
function proj(g,p){if(p.x<g.bb[0]||p.x>g.bb[1]||p.z<g.bb[2]||p.z>g.bb[3])return null;let bd=1e9,r=null;const T=g.T;for(let i=1;i<T.length;i++){const a=T[i-1].p,b=T[i].p,e=sub(b,a),l2=dot(e,e)||1,raw=dot(sub(p,a),e)/l2,u=clamp(raw,0,1),q=lerp(a,b,u),d=len(sub(p,q));if(d<bd){bd=d;r={d,s:T[i-1].s+(T[i].s-T[i-1].s)*u,lat:crs(nrm(e),sub(p,q)),end:(i===1&&raw<-1e-6)||(i===T.length-1&&raw>1+1e-6)}}}return r}
class Net{
 constructor(){this.nodes=new Map();this.segs=new Map();this.id=1;this.ver=0}
 addNode(x,z,d){const n={id:this.id++,x,z,dx:d.x,dz:d.z};this.nodes.set(n.id,n);return n}
 nd(n){return V(n.dx,n.dz)}
 /* 点上从第 slot 条车道起、占 n 条，这一头的中心在哪。0 号车道的左边线就在点的基准线上 */
 endPos(nd,slot,n){return add(V(nd.x,nd.z),rt(this.nd(nd)),(slot+n/2)*LW)}
 geom(s){const A=this.nodes.get(s.a),B=this.nodes.get(s.b),p0=this.endPos(A,s.sa,s.n),p3=this.endPos(B,s.sb,s.n);const c=[p0,add(p0,this.nd(A),s.ha),add(p3,this.nd(B),-s.hb),p3];Object.assign(s,table(c),{c});const w=s.n*LW/2+6;let b=[1e9,-1e9,1e9,-1e9];for(const q of s.T){b[0]=Math.min(b[0],q.p.x);b[1]=Math.max(b[1],q.p.x);b[2]=Math.min(b[2],q.p.z);b[3]=Math.max(b[3],q.p.z)}s.bb=[b[0]-w,b[1]+w,b[2]-w,b[3]+w];return s}
 addSeg(a,b,n,sa,sb,ha,hb,ord){const s={id:this.id++,a,b,n,sa,sb,ha,hb,ord:0};s.ord=ord||s.id;this.segs.set(s.id,this.geom(s));this.ver++;return s}
 ins(id){return[...this.segs.values()].filter(s=>s.b===id)}
 outs(id){return[...this.segs.values()].filter(s=>s.a===id)}
 del(id){const s=this.segs.get(id);if(!s)return;this.segs.delete(id);for(const n of[s.a,s.b])if(!this.ins(n).length&&!this.outs(n).length)this.nodes.delete(n);this.ver++}
 /* 从中间切开：两半严格还是原来那条曲线，路形一点不变 */
 split(id,t){const s=this.segs.get(id),c=s.c,a=lerp(c[0],c[1],t),b=lerp(c[1],c[2],t),d=lerp(c[2],c[3],t),e=lerp(a,b,t),f=lerp(b,d,t),m=lerp(e,f,t),dir=nrm(sub(f,e)),o=add(m,rt(dir),-s.n/2*LW);const n=this.addNode(o.x,o.z,dir);this.segs.delete(id);
  this.addSeg(s.a,n.id,s.n,s.sa,0,len(sub(a,c[0])),len(sub(m,e)),s.ord);this.addSeg(n.id,s.b,s.n,0,s.sb,len(sub(f,m)),len(sub(c[3],d)),s.ord);return n}
 save(){return JSON.stringify({id:this.id,n:[...this.nodes.values()],s:[...this.segs.values()].map(s=>[s.id,s.a,s.b,s.n,s.sa,s.sb,s.ha,s.hb,s.ord])})}
 load(j){const o=JSON.parse(j);this.nodes=new Map(o.n.map(n=>[n.id,n]));this.segs=new Map();this.id=o.id;for(const a of o.s){const s={id:a[0],a:a[1],b:a[2],n:a[3],sa:a[4],sb:a[5],ha:a[6],hb:a[7],ord:a[8]};this.segs.set(s.id,this.geom(s))}this.ver++}
 /* 吸附：先吸点，再吸路身 */
 snap(p,r){let best=null,bd=r;for(const n of this.nodes.values()){const all=[...this.ins(n.id),...this.outs(n.id)];if(!all.length)continue;const lo=Math.min(...all.map(s=>s.a===n.id?s.sa:s.sb)),hi=Math.max(...all.map(s=>(s.a===n.id?s.sa:s.sb)+s.n)),q=sub(p,V(n.x,n.z)),d=this.nd(n),la=dot(q,rt(d)),dx=Math.abs(dot(q,d)),dy=Math.max(0,lo*LW-la,la-hi*LW),dd=Math.hypot(dx,dy);if(dd<bd){bd=dd;best={kind:'node',id:n.id,la}}}
  if(best)return best;bd=r*0.7;for(const s of this.segs.values()){const w=Math.max(0,s.n*LW/2),q=proj(s,p);if(!q||q.end)continue;const dd=Math.max(0,q.d-w);if(dd>=bd)continue;if(q.s<14||s.L-q.s<14){if(s.L<30)continue;q.s=clamp(q.s,14,s.L-14)}bd=dd;best={kind:'seg',id:s.id,s:q.s,la:q.lat+w}}return best}
 /* 一头接在哪：给出方向、位置、可选的车道位置。role: 'out' 从这里开出去，'in' 开进来 */
 frame(q){if(q.kind==='node'){const n=this.nodes.get(q.id);if(!n)return null;const I=this.ins(n.id),O=this.outs(n.id),all=[...I.map(s=>({s,k:s.sb,io:'in'})),...O.map(s=>({s,k:s.sa,io:'out'}))];return{o:V(n.x,n.z),d:this.nd(n),all}}
  const s=this.segs.get(q.id);if(!s)return null;const a=at(s,q.s);return{o:add(a.p,rt(a.d),-s.n/2*LW),d:a.d,all:[{s,k:0,io:'in'},{s,k:0,io:'out'}]}}
 slots(F,n){const lo=Math.min(...F.all.map(e=>e.k)),hi=Math.max(...F.all.map(e=>e.k+e.s.n)),a=Math.min(lo,hi-n),b=Math.max(lo,hi-n),o=[];for(let k=a;k<=b;k++)o.push(k);return o}
 /* 自动选车道：先用还没被占的车道，再看是往右还是往左 */
 pickSlot(F,n,io,side){const L=this.slots(F,n),occ=k=>F.all.filter(e=>e.io===io).reduce((t,e)=>t+Math.max(0,Math.min(k+n,e.k+e.s.n)-Math.max(k,e.k)),0);return L.slice().sort((a,b)=>occ(a)-occ(b)||(side>0?b-a:a-b))[0]}
 plan(o){/* o:{A,B,C,n,mode,slA,slB} */const{A,B,n,mode}=o,bad=(reason,x)=>({ok:false,reason,...x});let FA=A.kind!=='free'?this.frame(A):null,FB=B.kind!=='free'?this.frame(B):null;
  if(FA&&FB&&A.kind==='node'&&B.kind==='node'&&A.id===B.id)return bad('两头不能是同一个点');
  if(FA&&FB&&A.kind==='seg'&&B.kind==='seg'&&A.id===B.id)return bad('两头不能接在同一段路上');
  let p0=V(A.x,A.z),p3=V(B.x,B.z),t0=FA&&FA.d,t3=FB&&FB.d,sa=0,sb=0;
  const mid=(F)=>add(F.o,rt(F.d),(Math.min(...F.all.map(e=>e.k))+Math.max(...F.all.map(e=>e.k+e.s.n)))/2*LW);
  if(FA){const tgt=FB?mid(FB):p3,la=dot(sub(tgt,mid(FA)),rt(t0));sa=o.slA!=null&&this.slots(FA,n).includes(o.slA)?o.slA:this.pickSlot(FA,n,'out',la>6?1:-1);p0=add(FA.o,rt(t0),(sa+n/2)*LW)}
  if(FB){const la=dot(sub(FA?p0:V(A.x,A.z),mid(FB)),rt(t3));sb=o.slB!=null&&this.slots(FB,n).includes(o.slB)?o.slB:this.pickSlot(FB,n,'in',la>6?1:-1);p3=add(FB.o,rt(t3),(sb+n/2)*LW)}
  let ch=sub(p3,p0),L=len(ch);if(L<16)return bad('太短了：再拉长一点',{sa,sb,FA,FB});
  /* 顺着原来的路直直往前：自动拉正 */
  if(t0&&!t3&&o.snapDir!==false){const la=dot(ch,rt(t0)),al=dot(ch,t0);if(al>0&&Math.abs(la)<Math.min(5,al*0.05)){p3=add(p0,t0,al);ch=sub(p3,p0);L=al}}
  const cd=nrm(ch),refl=t=>{const k=2*dot(t,cd);return nrm(V(cd.x*k-t.x,cd.z*k-t.z))};let c,C=o.C;
  const arcH=(a,b)=>{const f=Math.min(2.7,Math.acos(clamp(dot(a,b),-1,1)));return f<0.02?L/3:Math.min(L*1.1,4/3*Math.tan(f/4)/(2*Math.sin(f/2))*L)};let ha,hb;
  if(mode==='curve'&&C&&!t3){if(t0)C=add(p0,t0,Math.max(8,dot(sub(C,p0),t0)));const u=sub(C,p0),w=sub(p3,C);if(len(u)<6||len(w)<6)return bad('拐弯的点离两头太近',{sa,sb,FA,FB});t0=nrm(u);t3=nrm(w);ha=len(u)*2/3;hb=len(w)*2/3}
  else{if(!t0&&!t3){t0=cd;t3=cd}else if(!t0)t0=refl(t3);else if(!t3){if(mode==='line'){const k=add(p0,t0,Math.max(8,Math.min(L*0.45,Math.max(dot(ch,t0)*0.6,8))));t3=nrm(sub(p3,k))}else t3=refl(t0)}ha=hb=arcH(t0,t3)}
  c=[p0,add(p0,t0,ha),add(p3,t3,-hb),p3];const g=table(c),R={ok:true,c,n,sa,sb,FA,FB,A,B,t0,t3,ha,hb,L:g.L,C,T:g.T,slotsA:FA?this.slots(FA,n):null,slotsB:FB?this.slots(FB,n):null};
  let rm=1e9,turn=0;for(let i=1;i<g.T.length;i++){const a=Math.acos(clamp(dot(g.T[i-1].d,g.T[i].d),-1,1));turn+=a;rm=Math.min(rm,(g.T[i].s-g.T[i-1].s)/(a||1e-9))}R.R=rm;
  if(dot(t0,cd)<-0.2||dot(t3,cd)<-0.2||turn>3.5)return{...R,ok:false,reason:'拐得太急：终点往前放一点'};
  if(rm<RMIN[n]-1)return{...R,ok:false,reason:`弯太急：${n} 车道至少要 ${RMIN[n]} 米半径，拉远一点`};
  /* 和别的路：接口旁边可以重合（正在分开/正在并进来），别处不行 */
  const ov=g.T.map(q=>{for(const s of this.segs.values()){const r=proj(s,q.p);if(r&&!r.end&&r.d<(s.n+n)/2*LW-0.4)return true}return false});let i=0,j=ov.length-1;if(FA)while(i<=j&&(ov[i]||i<2))i++;if(FB)while(j>=i&&(ov[j]||j>ov.length-3))j--;
  if(i>=j&&(FA||FB))return{...R,ok:false,reason:'还没和原来的路分开：再拉远一点，或者往旁边多偏一点'};
  for(let k=i;k<=j;k++)if(ov[k])return{...R,ok:false,reason:'会横穿另一条路：路口和高架这一步还没做'};
  return R}
 commit(R){if(!R||!R.ok)return null;const res=(q,F,sl)=>{if(!F){return null}if(q.kind==='node')return this.nodes.get(q.id);return this.split(q.id,at(this.segs.get(q.id),q.s).t)};
  let a=res(R.A,R.FA,R.sa);let b=res(R.B,R.FB,R.sb);const mk=(p,d)=>{const o=add(p,rt(d),-R.n/2*LW);return this.addNode(o.x,o.z,d)};if(!a)a=mk(R.c[0],R.t0);if(!b)b=mk(R.c[3],R.t3);return this.addSeg(a.id,b.id,R.n,R.sa,R.sb,R.ha,R.hb)}
 /* 升级：换车道数。优先让开旁边已经分出去的路占的车道，这样 4 就能变成 2+2 */
 upgrade(id,n){const s=this.segs.get(id);if(!s||s.n===n)return null;const old=s.n;const pick=(nid,k0,mine)=>{const sib=(mine==='out'?this.outs(nid):this.ins(nid)).filter(x=>x!==s),opp=mine==='out'?this.ins(nid):this.outs(nid);const kk=x=>x.a===nid?x.sa:x.sb;const oc=(k,L)=>L.reduce((t,x)=>t+Math.max(0,Math.min(k+n,kk(x)+x.n)-Math.max(k,kk(x))),0);const c=[];for(let k=Math.min(k0,k0+old-n);k<=Math.max(k0,k0+old-n);k++)c.push(k);return c.sort((a,b)=>oc(a,sib)-oc(b,sib)||oc(b,opp)-oc(a,opp)||a-b)[0]};
  const fa=this.outs(s.a).length+this.ins(s.a).length>1,fb=this.outs(s.b).length+this.ins(s.b).length>1;let sa=pick(s.a,s.sa,'out'),sb=pick(s.b,s.sb,'in');if(!fb)sb=s.sb+(sa-s.sa);else if(!fa)sa=s.sa+(sb-s.sb);s.n=n;s.sa=sa;s.sb=sb;this.geom(s);this.ver++;return s}
 /* 点上：第几条车道能去哪几条路（车、箭头都只看这一个结果） */
 exits(s,lane){const k=s.sb+lane;return this.outs(s.b).filter(o=>k>=o.sa&&k<o.sa+o.n).map(o=>({s:o,lane:k-o.sa}))}
 /* 画线：全部按曲线＋车道算；被别的路的车道盖住的地方不画 */
 lines(){const S=[...this.segs.values()],E=[],D=[];const cov=(p,s,m,f)=>{for(const o of S){if(o===s||f&&!f(o))continue;const r=proj(o,p);if(r&&!r.end&&r.d<o.n*LW/2-m)return true}return false};
  const run=(s,off,test,dash,out)=>{const N=Math.max(2,Math.ceil(s.L)),pts=[];let cur=null;const flush=()=>{if(cur&&cur.length>1)out.push(cur);cur=null};for(let i=0;i<=N;i++){const q=at(s,s.L*i/N),p=add(q.p,rt(q.d),off);const on=!test(p)&&(!dash||((s.L*i/N)%10)<=4.01);if(on)(cur=cur||[]).push({p,d:q.d});else flush()}flush()};
  for(const s of S){const w=s.n*LW/2;for(const sg of[-1,1])run(s,sg*w,p=>cov(p,s,0.12),false,E);for(let k=1;k<s.n;k++)run(s,-w+k*LW,p=>cov(p,s,0.3,o=>o.ord<s.ord),true,D)}return{E,D}}
 arrows(){const o=[];for(const s of this.segs.values()){const O=this.outs(s.b);if(O.length<2)continue;const nd=this.nodes.get(s.b),d=this.nd(nd);const ang=new Map(O.map(q=>{const p=at(q,Math.min(q.L,70)).p,v=sub(p,q.T[0].p);return[q.id,Math.atan2(crs(d,v),dot(d,v))]}));const kind=a=>a>0.1?'r':a<-0.1?'l':'s';for(let i=0;i<s.n;i++){const X=this.exits(s,i),K=new Set(X.map(e=>kind(ang.get(e.s.id))));for(const back of[22,62])if(s.L>back+8)o.push({s,at:s.L-back,off:(i-(s.n-1)/2)*LW,k:[...K].sort().join('')||'x'})}}return o}
}
/* ---- 车：走的就是车道那条线，过点时位置和方向都连着，不会跳 ---- */
class Traffic{
 constructor(net){this.net=net;this.cars=[];this.id=1;this.q=new Map();this.done=0;this.max=140;this.miss=0;this.rnd=Math.random}
 pickNext(s,lane){const O=this.net.outs(s.b).filter(o=>o.sa<s.sb+s.n&&o.sa+o.n>s.sb);if(!O.length)return null;const wt=o=>{let w=o.n;if(O.some(x=>x!==o&&x.sa<o.sa+o.n&&x.sa+x.n>o.sa&&x.ord<o.ord))w*=0.6;if(lane!=null&&s.sb+lane>=o.sa&&s.sb+lane<o.sa+o.n)w*=5;return w};let t=O.reduce((a,o)=>a+wt(o),0)*this.rnd();for(const o of O)if((t-=wt(o))<=0)return o.id;return O[0].id}
 need(c,s){const o=c.next!=null&&this.net.segs.get(c.next);if(!o||o.a!==s.b){const O=this.net.outs(s.b);if(!O.length)return[0,s.n-1];c.next=this.pickNext(s,c.lane);const q=this.net.segs.get(c.next);if(!q)return[0,s.n-1];return this.need(c,s)}return[Math.max(0,o.sa-s.sb),Math.min(s.n-1,o.sa+o.n-1-s.sb)]}
 off(s,l){return(l-(s.n-1)/2)*LW}
 step(dt){const net=this.net;this.cars=this.cars.filter(c=>net.segs.has(c.seg));
  for(const c of this.cars){const s=net.segs.get(c.seg);if(c.lane>=s.n)c.lane=s.n-1;if(c.from!=null&&c.from>=s.n)c.from=null;if(c.s>s.L)c.s=s.L-1}
  /* 从路的开头开进来：先定去哪，再挑对的车道 */
  for(const s of net.segs.values()){if(net.ins(s.a).length)continue;for(let l=0;l<s.n;l++){const k=s.id+':'+l,t=(this.q.get(k)??this.rnd()*3)-dt;if(t>0){this.q.set(k,t);continue}this.q.set(k,2+this.rnd()*4);if(this.cars.length>=this.max||s.L<20)continue;if(this.cars.some(o=>o.seg===s.id&&o.s<16&&(o.lane===l||o.from===l)))continue;const O=net.exits(s,l);let nx=null;if(O.length)nx=O[Math.floor(this.rnd()*O.length)].s.id;else if(net.outs(s.b).length)continue;this.cars.push({id:this.id++,seg:s.id,lane:l,from:null,f:1,s:1,v:14,v0:17+this.rnd()*5,next:nx,col:Math.floor(this.rnd()*8),big:this.rnd()<0.1,wait:0})}}
  const by=new Map();for(const c of this.cars){const a=by.get(c.seg)||by.set(c.seg,[]).get(c.seg);a.push(c)}
  const LEN=c=>c.big?9:4.6;
  for(const c of this.cars){const s=net.segs.get(c.seg),nd=this.need(c,s),rem=s.L-c.s;let gap=1e9,lv=0;const see=(d,o)=>{if(d<gap){gap=d;lv=o.v}};
   const lanes=c.from!=null&&c.f<0.7?[c.lane,c.from]:[c.lane];
   for(const o of by.get(c.seg)||[]){if(o===c||o.s<=c.s&&!(o.s===c.s&&o.id<c.id))continue;if(lanes.includes(o.lane)||o.from!=null&&o.f<0.7&&lanes.includes(o.from))see(o.s-c.s-(LEN(o)+LEN(c))/2,o)}
   const nx=c.next!=null&&net.segs.get(c.next);if(nx&&rem<90){const nl=s.sb+c.lane-nx.sa;for(const o of by.get(nx.id)||[])if(o.lane===nl||o.from===nl&&o.f<0.7)see(rem+o.s-(LEN(o)+LEN(c))/2,o);
    /* 刚分出去、还没离开这条车道的车 */for(const x of net.outs(s.b))if(x!==nx)for(const o of by.get(x.id)||[])if(o.s<28&&o.lane+x.sa===s.sb+c.lane)see(rem+o.s-(LEN(o)+LEN(c))/2,o);
    /* 并进同一条车道：谁离得近谁先走，一辆一辆插 */for(const x of net.ins(s.b))if(x!==s&&rem<70)for(const o of by.get(x.id)||[])if(o.next===c.next&&o.lane+x.sb===s.sb+c.lane){const r2=x.L-o.s;if(r2<rem||r2===rem&&o.id<c.id)see(rem-r2-(LEN(o)+LEN(c))/2,o)}}
   let v0=c.v0;{/* 弯道减速 */const a=at(s,c.s+4),b=at(s,c.s+14),an=Math.acos(clamp(dot(a.d,b.d),-1,1));if(an>0.02)v0=Math.min(v0,Math.sqrt(3.2*10/an))}
   /* 车道不对：早点换，慢慢换 */
   const inOk=c.lane>=nd[0]&&c.lane<=nd[1];if(c.from==null&&c.s>4){let dir=0;if(!inOk)dir=c.lane<nd[0]?1:-1;else if(gap<22&&lv<c.v0-4&&rem>60&&this.rnd()<dt*0.5){const a=[1,-1].filter(k=>c.lane+k>=nd[0]&&c.lane+k<=nd[1]);dir=a[Math.floor(this.rnd()*a.length)]||0}
    if(dir&&rem>12){const l=c.lane+dir;let ok=true;for(const o of by.get(c.seg))if(o!==c&&(o.lane===l||o.from===l)){const d=o.s-c.s,m=(LEN(o)+LEN(c))/2;if(d>=0?d<m+2+(c.wait>2?0:Math.max(0,c.v-o.v)*1.2):-d<m+2+(c.wait>2?0:Math.max(0,o.v-c.v)*1.5+3)){ok=false;break}}if(ok){c.from=c.lane;c.lane=l;c.f=0;c.wait=0}else if(!inOk)c.wait+=dt}}
   if(!inOk&&nx){/* 换不过去：能走别的就走别的，走不了才在前面等 */if(rem<30){const X=net.exits(s,c.lane);if(X.length){c.next=X[0].s.id;this.miss++}else see(Math.max(0.1,rem-6),{v:0})}}
   if(!nx&&net.outs(s.b).length&&!net.exits(s,c.lane).length)see(Math.max(0.1,rem-6),{v:0});
   const st=2+Math.max(0,c.v*1.1+c.v*(c.v-lv)/(2*Math.sqrt(2.2*3))),a=2.2*(1-Math.pow(c.v/v0,4)-(gap<1e8?Math.pow(st/Math.max(0.3,gap),2):0));c.a=clamp(a,-7,2.2)}
  const keep=[];for(const c of this.cars){c.v=Math.max(0,c.v+c.a*dt);c.s+=c.v*dt;if(c.from!=null){c.f+=dt*clamp(c.v/14,0.15,1)/2.6;if(c.f>=1){c.from=null;c.f=1}}let s=net.segs.get(c.seg);
   if(c.s>=s.L){const nx=c.next!=null&&net.segs.get(c.next);if(!nx){if(net.outs(s.b).length===0){this.done++;continue}c.s=s.L-0.1;c.v=0;keep.push(c);continue}const k=s.sb+c.lane-nx.sa;if(k<0||k>=nx.n){c.s=s.L-0.1;c.v=0;keep.push(c);continue}const kf=c.from!=null?s.sb+c.from-nx.sa:null;c.s-=s.L;c.lane=k;/* 换道换到一半过点也接着换，不跳 */if(kf!=null)c.from=kf;c.seg=nx.id;c.next=this.pickNext(nx,k)}keep.push(c)}this.cars=keep}
 pos(c){const s=this.net.segs.get(c.seg),q=at(s,c.s),t=c.from!=null?c.f*c.f*(3-2*c.f):1,a=c.from!=null?this.off(s,c.from):0,b=this.off(s,c.lane),l=c.from!=null?a+(b-a)*t:b;let d=q.d;if(c.from!=null){const sl=(b-a)*6*c.f*(1-c.f)/(2.6*14);d=nrm(add(q.d,rt(q.d),sl))}const p=add(q.p,rt(q.d),l);return{x:p.x,z:p.z,d}}
}
const X={LW,SH,Net,Traffic,at,proj,V,add,sub,dot,len,nrm,rt,crs,clamp,RMIN};if(typeof module!=='undefined')module.exports=X;G.XR=X;
})(typeof window!=='undefined'?window:globalThis);
