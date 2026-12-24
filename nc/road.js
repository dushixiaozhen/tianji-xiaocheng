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
/* 高度：每个点记高度和坡度，中间用平顺曲线连，切开以后形状不变 */
const hz=(h0,g0,h1,g1,L,s)=>{const t=clamp(s/L,0,1),a=t*t,b=a*t;return{h:h0*(2*b-3*a+1)+g0*L*(b-2*a+t)+h1*(3*a-2*b)+g1*L*(b-a),g:(h0*(6*a-6*t)+h1*(6*t-6*a))/L+g0*(3*a-4*t+1)+g1*(3*a-2*t)}};
const cut=(c,t)=>{const a=lerp(c[0],c[1],t),b=lerp(c[1],c[2],t),d=lerp(c[2],c[3],t),e=lerp(a,b,t),f=lerp(b,d,t),m=lerp(e,f,t);return[[c[0],a,e,m],[m,f,d,c[3]]]};
const CLR=4.9,GMAX=.125;
function at(g,s){const q=at0(g,s);if(g.H){const y=hz(...g.H,g.L,s);q.h=y.h;q.g=y.g}else q.h=q.g=0;return q}
function at0(g,s){const T=g.T,m=T.length-1,f=clamp(s/g.L,0,1)*m,i=Math.min(m-1,Math.floor(f)),u=f-i,a=T[i],b=T[i+1];return{p:lerp(a.p,b.p,u),d:nrm(lerp(a.d,b.d,u)),t:a.t+(b.t-a.t)*u}}
/* 点到路中线：只算路身旁边（不含两头以外），返回横向距离（右为正）和沿路距离 */
function proj(g,p){if(p.x<g.bb[0]||p.x>g.bb[1]||p.z<g.bb[2]||p.z>g.bb[3])return null;let bd=1e9,r=null;const T=g.T;for(let i=1;i<T.length;i++){const a=T[i-1].p,b=T[i].p,e=sub(b,a),l2=dot(e,e)||1,raw=dot(sub(p,a),e)/l2,u=clamp(raw,0,1),q=lerp(a,b,u),d=len(sub(p,q));if(d<bd){bd=d;r={d,s:T[i-1].s+(T[i].s-T[i-1].s)*u,lat:crs(nrm(e),sub(p,q)),end:(i===1&&raw<-1e-6)||(i===T.length-1&&raw>1+1e-6)}}}return r}
const isC=q=>q&&(q.kind==='jn'||q.kind==='rd'),isM=q=>q&&q.kind==='mg';/* mg：顺着并进城市路（不变成路口） */
class Net{
 constructor(){this.nodes=new Map();this.segs=new Map();this.J=new Map();this.R=new Map();this.vias=new Map();this.id=1;this.ver=0}
 addNode(x,z,d,h=0,g=0){const n={id:this.id++,x,z,dx:d.x,dz:d.z,h,g};this.nodes.set(n.id,n);return n}
 nd(n){return V(n.dx,n.dz)}
 *all(){yield*this.segs.values();yield*this.R.values()}
 /* 点上从第 slot 条车道起、占 n 条，这一头的中心在哪。0 号车道的左边线就在点的基准线上 */
 endPos(nd,slot,n){return add(V(nd.x,nd.z),rt(this.nd(nd)),(slot+n/2)*LW)}
 geom(s){const A=this.nodes.get(s.a),B=this.nodes.get(s.b);for(const[n,k]of[[A,s.sa],[B,s.sb]]){const j=n.j&&this.J.get(n.j);if(j){const o=add(V(j.x,j.z),rt(this.nd(n)),-(k+s.n/2)*LW);n.x=o.x;n.z=o.z}else if(n.m&&this.R.has(n.m.r)){const q=this.R.get(n.m.r),y=this.lanePos(q,n.m.f,(q.k-.5)*LW,n.m.f>0?n.m.s:q.L-n.m.s),o=add(y.p,rt(y.d),-(k+s.n/2)*LW);n.x=o.x;n.z=o.z;n.dx=y.d.x;n.dz=y.d.z;n.h=y.h;n.g=y.g}}const p0=this.endPos(A,s.sa,s.n),p3=this.endPos(B,s.sb,s.n);const c=[p0,add(p0,this.nd(A),s.ha),add(p3,this.nd(B),-s.hb),p3];Object.assign(s,table(c),{c,H:[A.h||0,A.g||0,B.h||0,B.g||0]});for(const q of s.T)q.h=hz(...s.H,s.L,q.s).h;const w=s.n*LW/2+6;let b=[1e9,-1e9,1e9,-1e9];for(const q of s.T){b[0]=Math.min(b[0],q.p.x);b[1]=Math.max(b[1],q.p.x);b[2]=Math.min(b[2],q.p.z);b[3]=Math.max(b[3],q.p.z)}s.bb=[b[0]-w,b[1]+w,b[2]-w,b[3]+w];return s}
 addSeg(a,b,n,sa,sb,ha,hb,ord,gp,tw){const s={id:this.id++,a,b,n,sa,sb,ha,hb,ord:0,gp:gp||0,tw:tw||0};s.ord=ord||s.id;this.segs.set(s.id,this.geom(s));this.ver++;return s}
 ins(id){return[...this.segs.values()].filter(s=>s.b===id)}
 outs(id){return[...this.segs.values()].filter(s=>s.a===id)}
 /* 匝道一条是好几小段，拆就整条拆 */
 delRoad(id){const s=this.segs.get(id);if(!s)return;const v=this.vias.get(s.gp);/* 高架整座一起拆，中间的上下口也拆 */if(v){const g=new Set([v.id,...v.rp.map(q=>q.gp)]);for(const x of[...this.segs.values()])if(g.has(x.gp))this.del(x.id);this.vias.delete(v.id);this.ver++;this.heal&&this.heal();return}for(const w of this.vias.values())w.rp=w.rp.filter(q=>q.gp!==s.gp);const L=s.gp?[...this.segs.values()].filter(x=>x.gp===s.gp).map(x=>x.id):[id];for(const x of L)this.del(x);this.heal&&this.heal()}
 del(id){const s=this.segs.get(id);if(!s)return;this.segs.delete(id);for(const n of[s.a,s.b])if(!this.ins(n).length&&!this.outs(n).length){const j=(this.nodes.get(n)||{}).j;this.nodes.delete(n);if(j&&this.J.has(j)&&![...this.R.values()].some(q=>q.a===j||q.b===j)&&![...this.nodes.values()].some(q=>q.j===j))this.J.delete(j)}this.ver++}
 /* 从中间切开：两半严格还是原来那条曲线，路形一点不变 */
 split(id,t){const s=this.segs.get(id),c=s.c,a=lerp(c[0],c[1],t),b=lerp(c[1],c[2],t),d=lerp(c[2],c[3],t),e=lerp(a,b,t),f=lerp(b,d,t),m=lerp(e,f,t),dir=nrm(sub(f,e)),o=add(m,rt(dir),-s.n/2*LW);const y=at(s,s.L*0+this.sOf(s,t)),n=this.addNode(o.x,o.z,dir,y.h,y.g);this.segs.delete(id);
  this.addSeg(s.a,n.id,s.n,s.sa,0,len(sub(a,c[0])),len(sub(m,e)),s.ord,s.gp,s.tw);this.addSeg(n.id,s.b,s.n,0,s.sb,len(sub(f,m)),len(sub(c[3],d)),s.ord,s.gp,s.tw);return n}
 sOf(s,t){const T=s.T;for(let i=1;i<T.length;i++)if(T[i].t>=t){const a=T[i-1],b=T[i];return a.s+(b.s-a.s)*(t-a.t)/((b.t-a.t)||1)}return s.L}
 save(){return JSON.stringify({id:this.id,V:[...this.vias.values()],n:[...this.nodes.values()],s:[...this.segs.values()].map(s=>[s.id,s.a,s.b,s.n,s.sa,s.sb,s.ha,s.hb,s.ord,s.gp,s.tw,s.lr||0]),J:[...this.J.values()],R:[...this.R.values()].map(q=>[q.id,q.a,q.b,q.k,q.c.map(v=>[v.x,v.z]),...(q.ow?[1]:[])])})}
 load(j){const o=JSON.parse(j);this.vias=new Map((o.V||[]).map(v=>[v.id,v]));this.J=new Map((o.J||[]).map(n=>[n.id,n]));this.R=new Map();for(const a of o.R||[]){const q={id:a[0],a:a[1],b:a[2],k:a[3],ow:a[5]?1:0,c:a[4].map(v=>V(v[0],v[1]))};this.R.set(q.id,this.geomR(q))}this.nodes=new Map(o.n.map(n=>[n.id,n]));this.segs=new Map();this.id=o.id;for(const a of o.s){const s={id:a[0],a:a[1],b:a[2],n:a[3],sa:a[4],sb:a[5],ha:a[6],hb:a[7],ord:a[8],gp:a[9]||0,tw:a[10]||0,lr:a[11]||0};this.segs.set(s.id,this.geom(s))}this.ver++;this.heal&&this.heal()}
 /* 吸附：先吸点，再吸路身 */
 snap(P,r){const f=typeof P==='function'?P:()=>P;let sg=null,sd=r*.7;for(const s of this.segs.values()){const q=this.hit(s,f);if(!q||q.end)continue;const w=s.n*LW/2,dd=Math.max(0,q.d-w)-q.h*.01+q.d*.001;if(dd<sd){sd=dd;sg={s,q,w}}}
  const on=sg&&sd<1;let best=null,bd=r;for(const n of this.nodes.values()){const all=[...this.ins(n.id),...this.outs(n.id)];if(!all.length||n.m)continue;const p=f(n.h||0);if(!p)continue;const lo=Math.min(...all.map(s=>s.a===n.id?s.sa:s.sb)),hi=Math.max(...all.map(s=>(s.a===n.id?s.sa:s.sb)+s.n)),q=sub(p,V(n.x,n.z)),d=this.nd(n),la=dot(q,rt(d)),dx=Math.abs(dot(q,d)),dy=Math.max(0,lo*LW-la,la-hi*LW),dd=Math.hypot(dx,dy)-(n.h||0)*.01;if(on){const open=!this.ins(n.id).length||!this.outs(n.id).length;if(sg.s.a!==n.id&&sg.s.b!==n.id||dx>(open?Math.min(r*.8,20):10))continue}if(dd<bd&&dx<r*.8){bd=dd;best=n.j&&this.J.has(n.j)?{kind:'jn',id:n.j}:{kind:'node',id:n.id,la}}}
  if(best)return best;if(!sg)return null;const{s,q,w}=sg;if(q.s<8||s.L-q.s<8){if(s.L<18)return null;q.s=clamp(q.s,8,s.L-8)}return{kind:'seg',id:s.id,s:q.s,la:q.lat+w}}
 /* 手指点到这段路的哪里（桥在高处，要按桥面高度算） */
 hit(s,f){let h=(s.H[0]+s.H[2])/2,q=null;for(let k=0;k<4;k++){const p=f(h);if(!p)return null;q=proj(s,p);if(!q)return null;const y=at(s,q.s).h;if(Math.abs(y-h)<.05){q.h=y;return q}h=y}q.h=h;return q}
 /* 一头接在哪：给出方向、位置、可选的车道位置。role: 'out' 从这里开出去，'in' 开进来 */
 frame(q){if(q.kind==='node'){const n=this.nodes.get(q.id);if(!n)return null;const I=this.ins(n.id),O=this.outs(n.id),all=[...I.map(s=>({s,k:s.sb,io:'in'})),...O.map(s=>({s,k:s.sa,io:'out'}))];return{o:V(n.x,n.z),d:this.nd(n),all,h:n.h||0,g:n.g||0}}
  const s=this.segs.get(q.id);if(!s)return null;const a=at(s,q.s);return{o:add(a.p,rt(a.d),-s.n/2*LW),d:a.d,h:a.h,g:a.g,all:[{s,k:0,io:'in'},{s,k:0,io:'out'}]}}
 slots(F,n){const lo=Math.min(...F.all.map(e=>e.k)),hi=Math.max(...F.all.map(e=>e.k+e.s.n)),a=Math.min(lo,hi-n),b=Math.max(lo,hi-n),o=[];for(let k=a;k<=b;k++)o.push(k);return o}
 /* 自动选车道：先用还没被占的车道，再看是往右还是往左 */
 pickSlot(F,n,io,side){const L=this.slots(F,n),occ=k=>F.all.filter(e=>e.io===io).reduce((t,e)=>t+Math.max(0,Math.min(k+n,e.k+e.s.n)-Math.max(k,e.k)),0);return L.slice().sort((a,b)=>occ(a)-occ(b)||(side>0?b-a:a-b))[0]}
 /* 一串曲线的点表 */
 path(cs){const T=[];let L=0;cs.forEach((c,k)=>{const g=table(c);for(const q of g.T.slice(k?1:0))T.push({...q,s:q.s+L,k});L+=g.L});return{T,L}}
 plan(o){for(const K of['A','B']){const q=o[K];if(q&&q.kind==='seg'){const g=this.segs.get(q.id);if(g&&g.L>8&&(q.s<3||g.L-q.s<3))o={...o,[K]:{kind:'node',id:q.s<3?g.a:g.b}}}}/* o:{A,B,C,n,mode,slA,slB,hop,pair} */const{n,mode}=o;if(!o._c&&mode==='loop'&&(isC(o.A)||isC(o.B)))return this.planLoopC(o);if(!o._c&&(isC(o.A)||isC(o.B)))return this.planLink(o);const{A,B}=o,bad=(reason,x)=>({ok:false,reason,...x});if(A.kind==='pair'||o.pair)return this.planPair(o);
  let FA=A.kind!=='free'&&!isC(A)&&!isM(A)?this.frame(A):null,FB=B.kind!=='free'&&!isC(B)&&!isM(B)?this.frame(B):null;
  if(mode==='loop')return this.planLoop(o,FA,FB);
  if(FA&&FB&&A.kind===B.kind&&A.id===B.id)return bad(A.kind==='node'?'两头不能是同一个点':'两头不能接在同一段路上');
  let p0=V(A.x,A.z),p3=V(B.x,B.z),t0=FA?FA.d:A.d||null,t3=FB?FB.d:B.d||null,sa=0,sb=0;
  const mid=(F)=>add(F.o,rt(F.d),(Math.min(...F.all.map(e=>e.k))+Math.max(...F.all.map(e=>e.k+e.s.n)))/2*LW);
  if(FA){const tgt=FB?mid(FB):p3,la=dot(sub(tgt,mid(FA)),rt(t0));sa=o.slA!=null&&this.slots(FA,n).includes(o.slA)?o.slA:this.pickSlot(FA,n,'out',la>6?1:-1);p0=add(FA.o,rt(t0),(sa+n/2)*LW)}
  if(FB){const la=dot(sub(FA?p0:V(A.x,A.z),mid(FB)),rt(t3));sb=o.slB!=null&&this.slots(FB,n).includes(o.slB)?o.slB:this.pickSlot(FB,n,'in',la>6?1:-1);p3=add(FB.o,rt(t3),(sb+n/2)*LW)}
  let ch=sub(p3,p0),L=len(ch);if(L<16)return bad('太短了：再拉长一点',{sa,sb,FA,FB});
  if(t0&&!t3){const la=dot(ch,rt(t0)),al=dot(ch,t0);if(al>0&&Math.abs(la)<Math.min(5,al*0.05)){p3=add(p0,t0,al);ch=sub(p3,p0);L=al}}
  const cd=nrm(ch),refl=t=>{const k=2*dot(t,cd);return nrm(V(cd.x*k-t.x,cd.z*k-t.z))};let C=o.C;
  const arcH=(a,b)=>{const f=Math.min(2.7,Math.acos(clamp(dot(a,b),-1,1)));return f<0.02?L/3:Math.min(L*1.1,4/3*Math.tan(f/4)/(2*Math.sin(f/2))*L)};let ha,hb;
  if(mode==='curve'&&C&&!t3){if(t0)C=add(p0,t0,Math.max(8,dot(sub(C,p0),t0)));const u=sub(C,p0),w=sub(p3,C);if(len(u)<6||len(w)<6)return bad('拐弯的点离两头太近',{sa,sb,FA,FB});t0=nrm(u);t3=nrm(w);ha=len(u)*2/3;hb=len(w)*2/3}
  else{if(!t0&&!t3){t0=cd;t3=cd}else if(!t0)t0=refl(t3);else if(!t3){if(mode==='line'){const k=add(p0,t0,Math.max(8,Math.min(L*0.45,Math.max(dot(ch,t0)*0.6,8))));t3=nrm(sub(p3,k))}else t3=refl(t0)}ha=hb=arcH(t0,t3)}
  const cs=[[p0,add(p0,t0,ha),add(p3,t3,-hb),p3]];const pre=dot(t0,cd)<-0.2||dot(t3,cd)<-0.2?'拐得太急：终点往前放一点':null;
  const base={n,sa,sb,FA,FB,A,B,C,hop:o.hop,maxTurn:3.5,ta:isC(A)||isM(A),tb:isC(B)||isM(B)};const R0=this.finish({...base,cs,pre});if(R0.ok||!(FA||isM(A))||!(FB||isM(B))||mode==='curve')return R0;
  /* 两头都接在路上、直接连不行：改成「先拐一点、走直线、再拐一点」，从里面的东西外侧绕过去 */
  const f=Math.atan2(crs(t0,t3),dot(t0,t3)),sg=Math.sign(f)||1,af=Math.abs(f);if(af>.35&&af<2.7){const rot=(v,a)=>V(v.x*Math.cos(a)-v.z*Math.sin(a),v.x*Math.sin(a)+v.z*Math.cos(a)),arc=(p,d,a,q)=>{const c0=add(p,rt(d),q*sg),e=rot(d,a*sg),p2=add(c0,rt(e),-q*sg),h=4/3*Math.tan(a/4)*q;return[p,add(p,d,h),add(p2,e,-h),p2]};
   for(const q of[160,120,90,70,55,45,36,30,24]){if(q<RMIN[n]*1.2)break;const ev=a=>{const c1=arc(p0,t0,a,q),dm=rot(t0,a*sg),z=arc(V(0,0),dm,af-a,q),m=sub(sub(p3,z[3]),c1[3]);return{c1,dm,m,x:crs(dm,m),l:dot(dm,m)}};let lo=.04,hi=af-.04,a=ev(lo),b=ev(hi);if(a.x*b.x>0)continue;for(let k=0;k<40;k++){const m=(lo+hi)/2,e=ev(m);if(e.x*a.x>0){lo=m;a=e}else hi=m}const e=ev((lo+hi)/2);if(e.l<4)continue;const p1=e.c1[3],p2=add(p1,e.dm,e.l),c3=arc(p2,e.dm,af-(lo+hi)/2,q);c3[3]=p3;const R1=this.finish({...base,cs:[e.c1,[p1,add(p1,e.dm,e.l/3),add(p1,e.dm,e.l*2/3),p2],c3]});if(R1.ok)return R1}
   if(R0.canHop)return{...R0,reason:'会碰到里面的路：两头都往外挪一点，或者用 ▲ 升高'}}
  return R0}
 /* 手指点到了双向路的另一边：换到对的那一边再试 */
 twin(q){if(!q||q.kind!=='seg')return null;const s=this.segs.get(q.id);if(!s||!s.tw)return null;const p=at(s,q.s).p;let b=null;for(const o of this.segs.values()){if(o.ord!==s.tw)continue;const r=proj({...o,bb:[-1e9,1e9,-1e9,1e9]},p);if(r&&!r.end&&r.d<40&&(!b||r.d<b.d))b={d:r.d,id:o.id,s:clamp(r.s,Math.min(8,o.L/2),Math.max(o.L-8,o.L/2))}}return b&&{kind:'seg',id:b.id,s:b.s}}
 planAuto(o){const R=this.plan(o);if(R.ok||o.pair||o.hop)return R;const lk=isC(o.A)||isC(o.B),both=o.A.kind!=='free'&&o.B.kind!=='free'&&o.mode!=='loop',flip=q=>{const Q=this.plan({...o,A:q.B,B:q.A,slA:null,slB:null,C:o.C});return Q.ok?{...Q,swap:1,slotsA:null,slotsB:null}:null};if(lk&&both){const Q=flip(o);if(Q)return Q}const a=this.twin(o.A),b=this.twin(o.B);for(const[x,y]of[[a,null],[null,b],[a,b]]){if(!x&&!y||x===null&&!b||y===null&&!a)continue;const Q=this.plan({...o,A:x||o.A,B:y||o.B,slA:x?null:o.slA,slB:y?null:o.slB});if(Q.ok)return Q}if(both){const Q=flip(o);if(Q)return Q;if(lk)for(const q of[{A:a||o.A,B:b||o.B}])if(a||b){const Q2=flip(q);if(Q2)return Q2}
  /* 离桥太近、坡太陡：高速上的接头自动往外挪，挪到放得下 */if(lk&&!(isC(o.A)&&isC(o.B))){const c=isC(o.A)?o.A:o.B,h=isC(o.A)?o.B:o.A,hs=[h,this.twin(h)].filter(x=>x);let msg=null;for(let d=12;d<=108;d+=12)for(const h0 of hs)for(const up of[0,1]){const q=this.slide(h0,up?d:-d);if(!q)continue;const X={...o,slA:null,slB:null,A:up?c:q,B:up?q:c},Q3=this.plan(X);if(Q3.ok)return{...Q3,swap:isC(o.A)!==!!up?1:0,moved:d,slotsA:null,slotsB:null};if(/坡/.test(Q3.reason))msg=Q3}if(msg)return{...R,reason:msg.reason}}}return R}
 /* 绕圈：从一条路右边出去，转一个正圆，从右边并进另一条路。终点自动滑到刚好接上的地方 */
 /* 沿着同一条路往前／往后挪 d 米 */
 slide(q,d){let s,x;if(q.kind==='seg'){s=this.segs.get(q.id);x=q.s}else{const a=this.outs(q.id).sort((a,b)=>b.n-a.n)[0],b=this.ins(q.id).sort((a,b)=>b.n-a.n)[0];s=a||b;x=a?0:s.L}x+=d;for(let k=0;k<30;k++){if(x>s.L){const o=this.outs(s.b).find(e=>e.ord===s.ord);if(!o)return null;x-=s.L;s=o}else if(x<0){const o=this.ins(s.a).find(e=>e.ord===s.ord);if(!o)return null;x+=o.L;s=o}else break}return x<3?{kind:'node',id:s.a}:s.L-x<3?{kind:'node',id:s.b}:{kind:'seg',id:s.id,s:x}}
 /* 附近已经修好的圈有多大 */
 loopNear(p,R=420){let b=null;for(const s of this.segs.values()){if(!s.lr)continue;const d=len(sub(s.T[0].p,p));if(d<R&&(!b||d<b.d||d===b.d&&s.id>b.id))b={d,id:s.id,r:s.lr}}return b&&b.r}
 /* 指定圈的大小：起点自动前后挪，挪到圈正好那么大 */
 planLoop(o,FA,FB){const w=o.size;if(!w||!FA||!FB)return this.loop1(o,FA,FB);let q=o.A,P=null,d=0,k=1,last=null;for(let i=0;i<14;i++){const F=this.frame(q);P=F&&this.loop1({...o,A:q},F,FB,1);if(!P||!P.r0){if(!last)break;d=(d+last.d)/2;q=this.slide(o.A,d);if(!q)return{ok:false,reason:'这条路不够长，放不下这么大的圈',FA,FB};continue}const e=w-P.r0;if(Math.abs(e)<.05)return this.loop1({...o,A:q},F,FB);if(last&&Math.abs(d-last.d)>.01){const g=(P.r0-last.r)/(d-last.d);if(Math.abs(g)>.1)k=1/g}last={d,r:P.r0};d+=clamp(e*k,-60,60);q=this.slide(o.A,d);if(!q)return{ok:false,reason:'这条路不够长，放不下这么大的圈',FA,FB}}
  return this.loop1(o,FA,FB)}
 loop1(o,FA,FB,only){const{A,B,n}=o,bad=r=>({ok:false,reason:r,FA,FB});if(!FA)return bad('绕圈的起点要点在路上：点在车开过桥以后的那一段');if(!FB)return bad('绕圈的终点要点在另一条路上');
  const L0=this.slots(FA,n),sa=L0[L0.length-1],t0=FA.d,n0=rt(t0),p0=add(FA.o,n0,(sa+n/2)*LW);const bs=B.kind==='seg'?this.segs.get(B.id):[...this.ins(B.id),...this.outs(B.id)].sort((a,b)=>b.n-a.n)[0],as=FA.all.map(e=>e.s.ord);let best=null;
  const ev=(s,x)=>{const q=at(s,x),t3=q.d,n3=rt(t3),p3=add(q.p,n3,(s.n-n)/2*LW),e=sub(n0,n3),ee=dot(e,e);if(ee<.05)return null;const d=sub(p3,p0),r=dot(d,e)/ee,res=len(sub(V(e.x*r,e.z*r),d));let f=Math.atan2(crs(t0,t3),dot(t0,t3));if(f<0)f+=2*Math.PI;return{s,x,r,res,f,p3,t3}};
  for(const s of this.segs.values()){if(!(s.ord===bs.ord||bs.tw&&s.ord===bs.tw)||as.includes(s.ord)||s.n<n)continue;for(let x=0;x<=s.L;x+=2){const e=ev(s,x);if(!e||e.r<5||e.f<3.4||e.f>5.9)continue;if(!best||e.res<best.res)best=e}}
  if(best)for(let d=1;d>.002;d/=2)for(const k of[-d,d]){const x=clamp(best.x+k,0,best.s.L),e=ev(best.s,x);if(e&&e.res<best.res)best=e}
  if(only)return best&&best.res<1?{r0:best.r}:null;
  if(!best||best.res>1)return bad('从这里绕不过去：起点放在车开过桥以后的那一段，终点那条路也要够长');if(best.r<RMIN[n])return bad('圈太小了：起点往外挪，离桥远一点');if(best.r>160)return bad('圈太大了：起点往桥那边挪近一点');
  const k=Math.ceil(best.f/1.4),cs=[],c0=add(p0,n0,best.r),h=4/3*Math.tan(best.f/k/4)*best.r,rot=(v,a)=>V(v.x*Math.cos(a)-v.z*Math.sin(a),v.x*Math.sin(a)+v.z*Math.cos(a));for(let i=0;i<k;i++){const u=rot(t0,best.f*i/k),v=rot(t0,best.f*(i+1)/k),a=add(c0,rt(u),-best.r),b=add(c0,rt(v),-best.r);cs.push([a,add(a,u,h),add(b,v,-h),b])}cs[k-1][3]=best.p3;
  const B2=best.x<3?{kind:'node',id:best.s.a}:best.s.L-best.x<3?{kind:'node',id:best.s.b}:{kind:'seg',id:best.s.id,s:best.x},F2=this.frame(B2),base=B2.kind==='node'?(best.x<3?best.s.sa:best.s.sb):0;
  return this.finish({cs,n,sa,sb:base+best.s.n-n,FA,FB:F2,A,B:B2,maxTurn:7,loop:best.r})}
 /* 双向：按中线画一次，两边各修一条，方向相反 */
 planPair(o){const{A,B,n}=o;let a=A;if(A.kind==='pair'){const n1=this.nodes.get(A.id),n2=this.nodes.get(n1&&n1.tw);if(!n1||!n2)return{ok:false,reason:'起点不见了，重新点'};const k=[...this.ins(n1.id)][0];if(k.n!==n)return{ok:false,reason:`接着修双向路，车道数要一样：选${k.n}车道`};const m=lerp(this.endPos(n1,k.sb,n),this.endPos(n2,this.outs(n2.id)[0].sa,n),.5);a={kind:'free',x:m.x,z:m.z,h:n1.h,g:n1.g,d:this.nd(n1)}}
  const P=this.plan({...o,pair:false,A:a,B:{...B,kind:'free'},hop:false,dry:true});if(!P.cs)return P;const D=n*LW/2+SH+1.4;
  const side=(c,D)=>{const d0=nrm(sub(c[1],c[0])),d1=nrm(sub(c[3],c[2])),tn=Math.atan2(crs(d0,d1),dot(d0,d1)),L=table(c).L,k=(L-D*tn)/L,p=add(c[0],rt(d0),D),q=add(c[3],rt(d1),D);return[p,add(p,d0,len(sub(c[1],c[0]))*k),add(q,d1,-len(sub(c[3],c[2]))*k),q]};
  const mk=(c,rev)=>{const E={h:B.h||0,g:0},S0={h:a.h||0,g:a.g||0};if(rev){c=c.slice().reverse();[S0.h,E.h]=[E.h,S0.h];[S0.g,E.g]=[-E.g,-S0.g]}return this.finish({cs:[c],n,sa:0,sb:0,A:{kind:'free',...S0},B:{kind:'free',...E},hop:o.hop,maxTurn:3.5,ta:A.kind==='pair'&&!rev,tb:A.kind==='pair'&&rev})};
  const R=mk(side(P.cs[0],D)),L=mk(side(P.cs[0],-D),true),w=!R.ok?R:!L.ok?L:null;return{...P,ok:!w,reason:w?w.reason:'',canHop:R.canHop||L.canHop,pair:[R,L],A,R:Math.min(R.R,L.R)}}
 /* 定高度、切段、查有没有撞上别的路 */
 finish(o){const{cs,n,sa,sb,FA,FB,A,B,C}=o,{T,L}=this.path(cs);const hA=FA?FA.h:A.h||0,gA=FA?FA.g:A.g||0,hB=FB?FB.h:B.h||0,gB=FB?FB.g:B.g||0;
  const R={ok:true,cs,c:[cs[0][0],0,0,cs[cs.length-1][3]],n,sa,sb,FA,FB,A,B,L,C,T,hA,hB,loop:o.loop,slotsA:FA&&!o.loop?this.slots(FA,n):null,slotsB:FB&&!o.loop?this.slots(FB,n):null},no=(reason,x)=>({...R,ok:false,reason,...x});
  let rm=1e9,turn=0;for(let i=1;i<T.length;i++){const a=Math.acos(clamp(dot(T[i-1].d,T[i].d),-1,1));turn+=a;rm=Math.min(rm,(T[i].s-T[i-1].s)/(a||1e-9))}R.R=rm;
  let K=[{s:0,h:hA,g:gA},{s:L,h:hB,g:gB}];if(L>90&&Math.abs(hA-hB)>.1||L>90&&(gA||gB)){if(isC(B))K.splice(1,0,{s:L-36,h:hB,g:0});if(isC(A))K.splice(1,0,{s:36,h:hA,g:0})}const near=(q,m)=>{let b=null;if(o.hop&&this.wet&&q.h<3&&this.wet(q.p))b={gap:-9,s:null,r:{d:0},h:0,g:0};for(const s of this.all()){const r=proj(s,q.p);if(!r||r.end)continue;const gap=r.d-(s.n+n)/2*LW-m;if(gap<0){const y=at(s,r.s);if(Math.abs(y.h-q.h)<CLR&&(!b||gap<b.gap))b={gap,s,r,h:y.h,g:y.g*Math.sign(dot(at(s,r.s).d,q.d)||1)}}}return b};
  const setH=()=>{for(const q of T){let i=1;while(i<K.length-1&&K[i].s<q.s)i++;const a=K[i-1],b=K[i],y=hz(a.h,a.g,b.h,b.g,b.s-a.s,q.s-a.s);q.h=y.h;q.g=y.g}};
  /* 刚分开／快并上的那一小段，高度跟着旁边的路走，不错台 */
  {if(o.K)K=o.K.map(k=>({g:0,...k}));const flat=o.K||!hA&&!gA&&!hB&&!gB;if(!flat){const walk=(from,dir,h,g)=>{let last=null;for(let i=from;i>=0&&i<T.length;i+=dir){const q=T[i],d=dir>0?q.s:L-q.s;if(d>L*.42)break;q.h=last?last.h:h;const b=near(q,2*SH+.3);if(b)last={s:q.s,h:b.h,g:b.g};else{if(d<4)continue;break}}return last&&last.s>3&&last.s<L-3?last:null};const a=(FA||isM(A))&&walk(0,1,hA,gA),b=(FB||isM(B))&&walk(T.length-1,-1,hB,gB);if(a&&a.s<K[1].s-8)K.splice(1,0,a);if(b&&b.s>K[K.length-2].s+8)K.splice(K.length-1,0,b)}}
  /* 坡度先缓下来再走，不冲过头（不会沉到地下、也不会拱起来） */
  const calm=(dm)=>{for(let i=0;i+1<K.length;i++){const a=K[i],b=K[i+1],D=b.s-a.s,dh=b.h-a.h,okm=(g)=>Math.abs(g)<.004||g*dh>0&&Math.abs(g)<=2.6*Math.abs(dh)/D;const ease=(k,g,room)=>{const need=g*(k===a?1:-1)*(k===a?dh:-dh)>0?2*Math.abs(dh)/Math.abs(g):1e9;let d=Math.min(dm,room,need);if((k===a?g<0:g>0))d=Math.min(d,2*k.h/Math.abs(g));return d};const ins=[];if(!okm(a.g)){const d=ease(a,a.g,D*.42);if(d>4)ins.push({s:a.s+d,h:a.h+a.g*d/2,g:0})}if(!okm(b.g)){const d=ease(b,b.g,D*.42);if(d>4)ins.push({s:b.s-d,h:b.h-b.g*d/2,g:0})}if(ins.length){K.splice(i+1,0,...ins);i+=ins.length}}};
  /* 顺坡缓下来的那段留多长：几种都试，挑整条最不陡的 */{const K0=K;let bm=1e9,bK=null;for(const dm of[45,32,24,18]){K=K0.slice();calm(dm);let m=0;for(const q of T){let i=1;while(i<K.length-1&&K[i].s<q.s)i++;const a=K[i-1],b=K[i];m=Math.max(m,Math.abs(hz(a.h,a.g,b.h,b.g,b.s-a.s,q.s-a.s).g))}if(m<bm-.004){bm=m;bK=K}}K=bK}
  if(this.wet&&!o.hop&&!o.K&&Math.abs(hA-hB)<.1&&hA<3&&!gA&&!gB){const W=this.wetK(T,L,hA);if(W.bad)return no(W.bad);if(W.K)K=W.K}
  /* 地不平：顺着地走 */const fr=(q,F)=>!F&&q.kind==='free'&&!q.d,GP=lift=>this.gnd&&this.prof&&!o.K&&!(A.up>0)&&!(B.up>0)?this.prof(T,L,{hA:fr(A,FA)?null:hA,hB:fr(B,FB)?null:hB,gA:fr(A,FA)?null:gA,gB:fr(B,FB)?null:gB,lift,GM:n===1?.1:.075}):null;let PF=GP();if(PF&&PF.bad&&!o.hop)return no(PF.bad);const uP=()=>{K=PF.K;R.hA=PF.hA;R.hB=PF.hB;R.gr=1};if(PF&&!PF.bad)uP();setH();const hits=()=>{const v=T.map(q=>near(q,-.4));let i=0,j=v.length-1;if(FA||o.ta)while(i<=j&&(v[i]||i<2))i++;if(FB||o.tb)while(j>=i&&(v[j]||j>v.length-3))j--;return{v,i,j}};let X=hits();
  const steep=()=>{let m=0,at=0;for(const q of T)if(Math.abs(q.g)>m){m=Math.abs(q.g);at=q.s}return m};
  let xs=[];for(let k=X.i;k<=X.j;k++)if(X.v[k])xs.push(k);
  if(o.pre||turn>o.maxTurn)return no(o.pre||'拐得太急：终点往前放一点');
  if(rm<RMIN[n]-1)return no(`弯太急：${n} 车道至少要 ${RMIN[n]} 米半径，拉远一点`);
  if(X.i>=X.j&&(FA||FB||isM(A)||isM(B)))if(!o.noSep)return no('还没和原来的路分开：再拉远一点，或者往旁边多偏一点');
  if(xs.length&&!o.hop)return no('会撞上另一条路：点「从上面跨过」，或者用 ▲ 升高',{canHop:true,hitS:T[xs[0]].s});
  if(xs.length&&o.hop&&PF){const top=Math.max(...xs.map(k=>X.v[k].h))+6;PF=GP({s0:T[xs[0]].s-6,s1:T[xs[xs.length-1]].s+6,h:top});if(PF.bad)return no(PF.bad,{canHop:true});uP();setH();X=hits();for(let k=X.i;k<=X.j;k++)if(X.v[k])return no('跨过去还是会碰到路，换个位置',{canHop:true});R.hop=top}else if(xs.length&&o.hop){const top=Math.max(...xs.map(k=>X.v[k].h))+6,x0=T[xs[0]].s,x1=T[xs[xs.length-1]].s,Z=o.steepOk?[[13,16],[13,8],[11.5,5],[9.8,4]]:[[13,16],[13,8],[12.1,5]],/* 地方够就修缓一点，不够就陡一点 */fit=(room,dh)=>dh?Z.find(z=>room-z[1]>=dh*z[0]):[0,Math.min(16,Math.max(0,room-1))],dA=Math.abs(top-K[0].h),dB=Math.abs(top-K[K.length-1].h),zl=Z[Z.length-1],fA=fit(x0,dA),fB=fit(L-x1,dB),nA=Math.ceil(dA*zl[0]+zl[1]),nB=Math.ceil(dB*zl[0]+zl[1]);if(!fA)return no(`桥前面要留 ${nA} 米爬坡，现在只有 ${Math.floor(x0)} 米：起点往后挪`,{canHop:true,short:{e:'A',d:nA-x0+1}});if(!fB)return no(`桥后面要留 ${nB} 米下坡，现在只有 ${Math.floor(L-x1)} 米：终点拉远一点`,{canHop:true,short:{e:'B',d:nB-L+x1+1}});const up=dA*fA[0],dn=dB*fB[0],s0=x0-fA[1],s1=x1+fB[1];
   const N=[K[0]];/* 路够长时，桥面多平一段，方便接匝道 */const e0=Math.min(35,Math.max(0,s0-up)),e1=Math.min(35,Math.max(0,L-s1-dn));if(up){if(s0-up-e0>2)N.push({s:s0-up-e0,h:K[0].h,g:0});N.push({s:s0-e0,h:top,g:0})}if(dn){N.push({s:s1+e1,h:top,g:0});if(L-s1-dn-e1>2)N.push({s:s1+dn+e1,h:K[K.length-1].h,g:0})}N.push(K[K.length-1]);K=N;setH();X=hits();for(let k=X.i;k<=X.j;k++)if(X.v[k])return no('跨过去还是会碰到路，换个位置',{canHop:true});R.hop=top}
  /* 一车道的匝道可以陡一点 */const gm=o.gm?o.gm:n===1&&(FA||FB||isM(A)||isM(B))||o.steepOk&&o.hop?.156:GMAX;if(steep()>(PF?.17:gm)){const d=Math.max(1,Math.round(Math.abs(hB-hA)));return no(FA||FB?`坡太陡：桥上和地面差 ${d} 米，匝道太短。把接在路上的两头往离桥远的地方挪`:`坡太陡：高差 ${d} 米，至少要拉 ${Math.ceil(Math.abs(hB-hA)*1.5/GMAX/5)*5} 米长`)}
  R.K=K;return R}
 commit(R){if(!R||!R.ok)return null;if(R.pc)return this.commitPC(R).last;if(R.hk){const q=this.commitHook(R),s=[...this.segs.values()].find(x=>(q.ids||[]).some(i=>x.a===i||x.b===i));return s||null}let ja=null,jb=null;if(isC(R.A))ja=this.cityEnd(R.A).id;if(isC(R.B))jb=this.cityEnd(R.B).id;if(R.pair){const a=this.commit({...R.pair[0]}),b=this.commit({...R.pair[1]});const f=x=>[...this.segs.values()].filter(s=>s.ord===x.ord),ra=f(a),rb=f(b);for(const s of ra)s.tw=b.ord;for(const s of rb)s.tw=a.ord;const A0=ra[0],A1=ra[ra.length-1],B0=rb[0],B1=rb[rb.length-1],lk=(x,y)=>{this.nodes.get(x).tw=y;this.nodes.get(y).tw=x};if(R.A.kind==='pair'){const n1=this.nodes.get(R.A.id),n2=this.nodes.get(n1.tw);this.weld(n1.id,A0.a);this.weld(B1.b,n2.id);delete n1.tw;delete n2.tw}else lk(B1.b,A0.a);lk(A1.b,B0.a);return a}
  const res=(q,F)=>!F?null:q.kind==='node'?this.nodes.get(q.id):this.split(q.id,at(this.segs.get(q.id),q.s).t);const a0=res(R.A,R.FA),b0=res(R.B,R.FB);
  /* 在高度转折处和曲线接头处切开 */
  const P=[];let L0=0;R.cs.forEach(c=>{const g=table(c),Ks=R.K.map(k=>k.s-L0).filter(x=>x>1.5&&x<g.L-1.5);let rest=c,base=0,done=0;for(const x of Ks){const t=at0(g,x).t,[p,q]=cut(rest,(t-base)/(1-base));P.push({c:p,s0:L0+done,s1:L0+x});rest=q;base=t;done=x}P.push({c:rest,s0:L0+done,s1:L0+g.L});L0+=g.L});
  const hAt=s=>{const K=R.K;let i=1;while(i<K.length-1&&K[i].s<s-1e-6)i++;const a=K[i-1],b=K[i];return hz(a.h,a.g,b.h,b.g,b.s-a.s,s-a.s)};const mk=(p,d,s)=>{const o=add(p,rt(d),-R.n/2*LW),y=hAt(s);return this.addNode(o.x,o.z,d,y.h,y.g)};
  let prev=a0||mk(P[0].c[0],nrm(sub(P[0].c[1],P[0].c[0])),0),first=null,last=null;const ord=this.id++,tE=(F,q)=>F||isC(q)||isM(q),gp=R.gp||(tE(R.FA,R.A)&&tE(R.FB,R.B)?ord:0);P.forEach((p,k)=>{const end=k===P.length-1,nx=end&&b0?b0:mk(p.c[3],nrm(sub(p.c[3],p.c[2])),p.s1);last=this.addSeg(prev.id,nx.id,R.n,k?0:R.sa,end?R.sb:0,len(sub(p.c[1],p.c[0])),len(sub(p.c[3],p.c[2])),ord,gp,0);first=first||last;prev=nx});if(isM(R.A)||isM(R.B)){const m=q=>({r:q.r,s:q.s,f:q.f,...(q.t?{t:q.t}:{})});if(isM(R.A))this.nodes.get(first.a).m=m(R.A);if(isM(R.B))this.nodes.get(last.b).m=m(R.B);this.geom(first);this.geom(last);this.ver++}if(ja||jb){if(ja)this.nodes.get(first.a).j=ja;if(jb)this.nodes.get(last.b).j=jb;this.geom(first);this.geom(last);this.ver++}last.first=first.id;if(R.gr)for(const s of this.segs.values())if(s.ord===ord)s.gr=1;if(R.loop)for(const s of this.segs.values())if(s.gp===ord)s.lr=Math.round(R.loop*100)/100;return last}
 /* 把重合的两个点合成一个 */
 weld(keep,drop){if(keep===drop)return;for(const s of this.segs.values()){if(s.a===drop)s.a=keep;if(s.b===drop)s.b=keep}this.nodes.delete(drop);for(const s of this.segs.values())if(s.a===keep||s.b===keep)this.geom(s);this.ver++}
 /* 升级：换车道数。优先让开旁边已经分出去的路占的车道，这样 4 就能变成 2+2 */
 upgrade(id,n){const s0=this.segs.get(id);if(!s0||s0.n===n)return null;const old=s0.n;/* 匝道是好几小段：整条一起改 */
  let L=[s0];if(s0.gp){const S=[...this.segs.values()].filter(x=>x.gp===s0.gp&&x.n===old);let f=s0;for(let q;(q=S.find(x=>x.b===f.a&&x!==f))&&q!==s0;)f=q;L=[f];for(let q;(q=S.find(x=>x.a===L[L.length-1].b))&&!L.includes(q);)L.push(q)}
  const F=L[0],E=L[L.length-1],me=new Set(L),kk=(x,nid)=>x.a===nid?x.sa:x.sb;const pick=(nid,k0,io)=>{const sib=(io==='out'?this.outs(nid):this.ins(nid)).filter(x=>!me.has(x)),opp=(io==='out'?this.ins(nid):this.outs(nid)).filter(x=>!me.has(x)),oc=(k,Q)=>{let t=0;for(let l=k;l<k+n;l++)if(Q.some(x=>l>=kk(x,nid)&&l<kk(x,nid)+x.n))t++;return t};const c=[];for(let k=Math.min(k0,k0+old-n);k<=Math.max(k0,k0+old-n);k++)c.push(k);/* 先保证每条车道都有路接，再让开旁边的路 */return c.sort((a,b)=>oc(b,opp)-oc(a,opp)||oc(a,sib)-oc(b,sib)||a-b)[0]};
  const fa=this.ins(F.a).length+this.outs(F.a).length>1,fb=this.ins(E.b).length+this.outs(E.b).length>1;let sa=pick(F.a,F.sa,'out'),sb=pick(E.b,E.sb,'in');if(!fb)sb=E.sb+(sa-F.sa);else if(!fa)sa=F.sa+(sb-E.sb);
  const da=sa+n/2-F.sa-old/2,db=sb+n/2-E.sb-old/2;for(let i=0;i<L.length-1;i++){const d=da+(db-da)*(i+1)/L.length,k=Math.round(L[i].sb+old/2+d-n/2);L[i].sb=k;L[i+1].sa=k}F.sa=sa;E.sb=sb;for(const x of L){x.n=n;this.geom(x)}this.ver++;return s0}
 /* 前后车道数不一样多时，窄的那边慢慢加宽过去，不留断头。返回每段路两头左右各要多宽几条车道 */
 ext(){if(this._e&&this._ev===this.ver)return this._e;const M=new Map(),I=new Map(),O=new Map(),add1=(id,k,v)=>{const a=M.get(id)||M.set(id,[0,0,0,0]).get(id);a[k]=Math.max(a[k],v)};for(const s of this.segs.values()){(I.get(s.b)||I.set(s.b,[]).get(s.b)).push(s);(O.get(s.a)||O.set(s.a,[]).get(s.a)).push(s)}
  for(const[n,A]of I){const B=O.get(n);if(!B)continue;const lo=(Q,f)=>Q.reduce((a,b)=>f(b)<f(a)?b:a),hi=(Q,f)=>Q.reduce((a,b)=>f(b)+b.n>f(a)+a.n?b:a),fa=s=>s.sb,fb=s=>s.sa,al=lo(A,fa),bl=lo(B,fb),ar=hi(A,fa),br=hi(B,fb),dl=al.sb-bl.sa,dr=(br.sa+br.n)-(ar.sb+ar.n);if(dl>0)add1(al.id,2,dl);if(dl<0)add1(bl.id,0,-dl);if(dr>0)add1(ar.id,3,dr);if(dr<0)add1(br.id,1,-dr)}
  this._e=M;this._ev=this.ver;return M}
 /* 这段路在 pos 处，某一边（-1 左、1 右）的半宽 */
 half(s,g,pos){const w=s.n*LW/2,e=this.ext().get(s.id);if(!e)return w;const f=(k,d)=>{if(!k)return 0;const l=Math.min(s.L*.6,24*k),t=clamp(1-d/l,0,1);return k*LW*t*t*(3-2*t)};return w+Math.max(f(e[g<0?0:1],pos),f(e[g<0?2:3],s.L-pos))}
 /* 点上：第几条车道能去哪几条路（车、箭头都只看这一个结果） */
 /* 从这段路开到下一段路，能用哪几条车道（点上的编号）。两车道以上的匝道分出去／并进来时，靠外的车道只给匝道用，不然两股车会交叉 */
 lanesFor(s,o){if(this._lv!==this.ver){this._lv=this.ver;this._lf=new Map()}const K=s.id+'>'+o.id;let r=this._lf.get(K);if(r)return r;let a=Math.max(s.sb,o.sa),b=Math.min(s.sb+s.n,o.sa+o.n)-1;const a0=a,b0=b,cutBy=(L,me,f)=>{for(const x of L){if(x===me||x.ord<=me.ord)continue;const p=f(x),q=f(me),lo=Math.max(p,q),hi=Math.min(p+x.n,q+me.n);if(hi-lo<2)continue;if(p+x.n>=q+me.n&&p>q)b=Math.min(b,lo);else if(p<=q&&p+x.n<q+me.n)a=Math.max(a,hi-1)}};cutBy(this.outs(s.b),o,x=>x.sa);cutBy(this.ins(s.b),s,x=>x.sb);if(a>b){a=a0;b=b0}r=[a,b];this._lf.set(K,r);return r}
 exits(s,lane){const k=s.sb+lane;return this.outs(s.b).filter(o=>{const r=this.lanesFor(s,o);return k>=r[0]&&k<=r[1]}).map(o=>({s:o,lane:k-o.sa}))}
 /* 画线：全部按曲线＋车道算；被别的路的车道盖住的地方不画 */
 lines(){const S=[...this.segs.values()],E=[],D=[];const AL=[...this.all()],cov=(p,s,m,f,h=0)=>{for(const o of AL){if(o===s||f&&!f(o))continue;const r=proj(o,p);if(r&&!r.end&&r.d<this.half(o,r.lat<0?-1:1,r.s)-m&&Math.abs(at(o,r.s).h-h)<1.5)return true}return false};
  const run=(s,off,test,dash,out)=>{const N=Math.max(2,Math.ceil(s.L)),pts=[],of=typeof off==='function'?off:()=>off,cl=this.trim?this.trim(s):[0,0];let cur=null;const flush=()=>{if(cur&&cur.length>1)out.push(cur);cur=null};for(let i=0;i<=N;i++){const q=at(s,s.L*i/N),p=add(q.p,rt(q.d),of(s.L*i/N));const z=s.L*i/N,on=z>=cl[0]-.01&&z<=s.L-cl[1]+.01&&!test(p,q.h)&&(!dash||((s.L*i/N)%10)<=4.01);if(on)(cur=cur||[]).push({p,d:q.d,h:q.h});else flush()}flush()};
  for(const s of S){const w=s.n*LW/2;for(const sg of[-1,1])run(s,x=>sg*this.half(s,sg,x),(p,h)=>cov(p,s,0.12,null,h),false,E);for(let k=1;k<s.n;k++)run(s,-w+k*LW,(p,h)=>cov(p,s,0.3,o=>o.ord<s.ord,h),true,D)}return{E,D}}
 arrows(){const o=[];for(const s of this.segs.values()){const O=this.outs(s.b);if(O.length<2)continue;const nd=this.nodes.get(s.b),d=this.nd(nd);const ang=new Map(O.map(q=>{const p=at(q,Math.min(q.L,70)).p,v=sub(p,q.T[0].p);return[q.id,Math.atan2(crs(d,v),dot(d,v))]}));const kind=a=>a>0.1?'r':a<-0.1?'l':'s';for(let i=0;i<s.n;i++){const X=this.exits(s,i),K=new Set(X.map(e=>kind(ang.get(e.s.id))));for(const back of[22,62])if(s.L>back+8)o.push({s,at:s.L-back,off:(i-(s.n-1)/2)*LW,k:[...K].sort().join('')||'x'})}}return o}
}
/* ---- 车：走的就是车道那条线，过点时位置和方向都连着，不会跳 ---- */
class Traffic{
 constructor(net){this.net=net;this.cars=[];this.id=1;this.q=new Map();this.done=0;this.max=140;this.miss=0;this.rnd=Math.random}
 pickNext(s,lane,c){if(c&&c.trip&&this.want){const k=this.want(c);if(k&&k[0]==='S'){const id=+k.slice(1),o=this.net.segs.get(id);if(o&&o.a===s.b)return id}}const O=this.net.outs(s.b).filter(o=>o.sa<s.sb+s.n&&o.sa+o.n>s.sb);if(!O.length)return null;const wt=o=>{let w=o.n;if(O.some(x=>x!==o&&x.sa<o.sa+o.n&&x.sa+x.n>o.sa&&x.ord<o.ord))w*=0.6;if(lane!=null){const r=this.net.lanesFor(s,o);if(s.sb+lane>=r[0]&&s.sb+lane<=r[1])w*=5};return w};let t=O.reduce((a,o)=>a+wt(o),0)*this.rnd();for(const o of O)if((t-=wt(o))<=0)return o.id;return O[0].id}
 need(c,s){const o=c.next!=null&&this.net.segs.get(c.next);if(!o||o.a!==s.b){const O=this.net.outs(s.b);if(!O.length)return[0,s.n-1];c.next=this.pickNext(s,c.lane,c);const q=this.net.segs.get(c.next);if(!q)return[0,s.n-1];return this.need(c,s)}{const r=this.net.lanesFor(s,o);return r[0]>r[1]?[0,s.n-1]:[r[0]-s.sb,r[1]-s.sb]}}
 off(s,l){return(l-(s.n-1)/2)*LW}
 step(dt){const net=this.net;this.cars=this.cars.filter(c=>net.segs.has(c.seg));
  for(const c of this.cars){const s=net.segs.get(c.seg);if(c.lane>=s.n)c.lane=s.n-1;if(c.from!=null&&(c.from>s.n||c.from<-1))c.from=null;if(c.s>s.L)c.s=s.L-1}
  /* 从路的开头开进来：先定去哪，再挑对的车道 */
  if(this.auto!==false)for(const s of net.segs.values()){if(net.ins(s.a).length||net.nodes.get(s.a).j&&net.J.has(net.nodes.get(s.a).j)||net.nodes.get(s.a).m)continue;for(let l=0;l<s.n;l++){const k=s.id+':'+l,t=(this.q.get(k)??this.rnd()*3)-dt;if(t>0){this.q.set(k,t);continue}this.q.set(k,2+this.rnd()*4);if(this.cars.length>=this.max||s.L<20)continue;if([...this.cars,...(this.peer?this.peer.onSegs():[])].some(o=>o.seg===s.id&&o.s<(o.v<7?34:16)&&(o.lane===l||o.from===l)))continue;const O=net.exits(s,l);let nx=null;if(O.length)nx=O[Math.floor(this.rnd()*O.length)].s.id;else if(net.outs(s.b).length)continue;this.cars.push({id:this.id++,seg:s.id,lane:l,from:null,f:1,s:1,v:14,v0:17+this.rnd()*5,next:nx,col:Math.floor(this.rnd()*8),big:this.rnd()<0.1,wait:0})}}
  const by=new Map();for(const c of this.cars){const a=by.get(c.seg)||by.set(c.seg,[]).get(c.seg);a.push(c)}
  /* 已经交给城市路口管的车，这边照样看得见 */if(this.peer)for(const c of this.peer.onSegs()){const a=by.get(c.seg)||by.set(c.seg,[]).get(c.seg);a.push(c)}
  const LEN=c=>c.big?9:4.6;
  /* 每辆车先把前面 90 米要走的路线列出来；要并线的地方记下谁还有多远到 */
  const OU=new Map(),IN=new Map();for(const s of net.segs.values()){(OU.get(s.a)||OU.set(s.a,[]).get(s.a)).push(s);(IN.get(s.b)||IN.set(s.b,[]).get(s.b)).push(s)}const AP=new Map();
  for(const c of this.cars){c.hops=[];let s=net.segs.get(c.seg),lane=c.lane,fr=c.from!=null&&c.f<.7?c.from:null,d=s.L-c.s,nx=c.next!=null?net.segs.get(c.next):null;for(let k=0;k<9&&d<90;k++){const O=OU.get(s.b);if(!O)break;const abs=s.sb+lane;if(!nx||nx.a!==s.b){const E=O.filter(o=>{const r=net.lanesFor(s,o);return abs>=r[0]&&abs<=r[1]});nx=E.find(o=>o.ord===s.ord)||E[0]}if(!nx)break;const l=abs-nx.sa,h={s:nx,lane:l,abs,d,via:s.id};c.hops.push(h);if((IN.get(s.b)||[]).length>1){const L=AP.get(s.b)||AP.set(s.b,[]).get(s.b);L.push({c,to:nx.id,via:s.id,abs,fr:fr!=null?s.sb+fr:null,d})}if(l<0||l>=nx.n)break;if(fr!=null)fr=s.sb+fr-nx.sa;d+=nx.L;s=nx;lane=l;nx=null}}
  for(const c of this.cars){const s=net.segs.get(c.seg),nd=this.need(c,s),rem=s.L-c.s;let gap=1e9,lv=0;const see=(d,o)=>{if(d<gap){gap=d;lv=o.v}};
   const lanes=c.from!=null&&c.f<0.7?[c.lane,c.from]:[c.lane];
   for(const o of by.get(c.seg)||[]){if(o===c||o.s<=c.s&&!(o.s===c.s&&o.id<c.id))continue;if(lanes.includes(o.lane)||o.from!=null&&o.f<0.7&&lanes.includes(o.from))see(o.s-c.s-(LEN(o)+LEN(c))/2,o)}
   const nx=c.next!=null&&net.segs.get(c.next);
   /* 刚分开的那一小段两条路还叠着：同一条车道上的车互相看得见 */if(c.s<36)for(const x of OU.get(s.a)||[])if(x!==s)for(const o of by.get(x.id)||[])if(o.s<38&&o.s>c.s&&(o.lane+x.sa===s.sa+c.lane||o.from!=null&&o.f<.7&&o.from+x.sa===s.sa+c.lane))see(o.s-c.s-(LEN(o)+LEN(c))/2,o);
   for(const h of c.hops){for(const o of by.get(h.s.id)||[])if(o.lane===h.lane||o.from===h.lane&&o.f<0.7)see(h.d+o.s-(LEN(o)+LEN(c))/2,o);
    /* 刚分出去、还没离开这条车道的车 */for(const x of OU.get(h.s.a)||[])if(x!==h.s)for(const o of by.get(x.id)||[])if(o.s<40&&o.lane+x.sa===h.abs)see(h.d+o.s-(LEN(o)+LEN(c))/2,o);
    /* 并进同一条车道：谁离得近谁先走，一辆一辆插 */if(h.d<75)for(const q of AP.get(h.s.a)||[]){const o=q.c;if(o===c||q.to!==h.s.id||q.via===h.via||q.abs!==h.abs&&q.fr!==h.abs)continue;if(q.d<h.d||q.d===h.d&&o.id<c.id)see(h.d-q.d-(LEN(o)+LEN(c))/2,o)}}
   if(this.peer)this.peer.look(c,s,(d,v)=>see(d,{v}));let v0=c.v0;{/* 弯道减速 */const a=at(s,c.s+4),b=at(s,c.s+14),an=Math.acos(clamp(dot(a.d,b.d),-1,1));if(an>0.02)v0=Math.min(v0,Math.sqrt(3.2*10/an))}
   /* 车道不对：早点换，慢慢换 */
   const inOk=c.lane>=nd[0]&&c.lane<=nd[1];if(c.from==null&&c.s>((OU.get(s.a)||[]).length>1?38:4)){let dir=0;if(!inOk)dir=c.lane<nd[0]?1:-1;else if(gap<22&&lv<c.v0-4&&rem>60&&this.rnd()<dt*0.5){const a=[1,-1].filter(k=>c.lane+k>=nd[0]&&c.lane+k<=nd[1]);dir=a[Math.floor(this.rnd()*a.length)]||0}
    if(dir&&rem>(net.outs(s.b).length>1?34:12)){const l=c.lane+dir;let ok=true;for(const o of by.get(c.seg))if(o!==c&&(o.lane===l||o.from===l)){const d=o.s-c.s,m=(LEN(o)+LEN(c))/2;if(d>=0?d<m+2+(c.wait>2?0:Math.max(0,c.v-o.v)*1.2):-d<m+2+(c.wait>2?0:Math.max(0,o.v-c.v)*1.5+3)){ok=false;break}}if(ok&&c.s<38)for(const x of OU.get(s.a)||[])if(x!==s)for(const o of by.get(x.id)||[])if(o.s<45&&Math.abs(o.s-c.s)<12&&o.lane+x.sa===s.sa+l)ok=false;if(ok)for(const h of c.hops)if(h.d<75)for(const q of AP.get(h.s.a)||[])if(q.c!==c&&q.via!==h.via&&q.abs===h.abs+dir&&Math.abs(q.d-h.d)<15)ok=false;if(ok){c.from=c.lane;c.lane=l;c.f=0;c.wait=0}else if(!inOk)c.wait+=dt}}
   if(!inOk&&nx){/* 换不过去：能走别的就走别的，走不了才在前面等 */if(rem<34){const X=net.exits(s,c.lane);if(X.length){c.next=X[0].s.id;this.miss++}else see(Math.max(0.1,rem-6),{v:0})}}
   if(!nx&&net.outs(s.b).length&&!net.exits(s,c.lane).length)see(Math.max(0.1,rem-6),{v:0});
   const st=2+Math.max(0,c.v*1.1+c.v*(c.v-lv)/(2*Math.sqrt(2.2*3))),a=2.2*(1-Math.pow(c.v/v0,4)-(gap<1e8?Math.pow(st/Math.max(0.3,gap),2):0));c.a=clamp(a,-7,2.2)}
  const keep=[];for(const c of this.cars){c.v=Math.max(0,c.v+c.a*dt);c.s+=c.v*dt;if(c.from!=null){c.f+=dt*clamp(c.v/14,0.15,1)/2.6;if(c.f>=1){c.from=null;c.f=1}}let s=net.segs.get(c.seg);if(this.peer&&this.peer.take(c,s))continue;if(c.trip&&this.arrive&&this.arrive(c,'S'+c.seg,c.s))continue;
   if(c.s>=s.L){const nx=c.next!=null&&net.segs.get(c.next);if(!nx){if(net.outs(s.b).length===0){this.done++;continue}c.s=s.L-0.1;c.v=0;keep.push(c);continue}const k=s.sb+c.lane-nx.sa;if(k<0||k>=nx.n){c.s=s.L-0.1;c.v=0;keep.push(c);continue}const kf=c.from!=null?s.sb+c.from-nx.sa:null;c.s-=s.L;c.lane=k;/* 换道换到一半过点也接着换，不跳 */if(kf!=null)c.from=kf;c.seg=nx.id;c.next=this.pickNext(nx,k,c)}keep.push(c)}this.cars=keep}
 pos(c){const s=this.net.segs.get(c.seg),q=at(s,c.s),t=c.from!=null?c.f*c.f*(3-2*c.f):1,a=c.from!=null?this.off(s,c.from):0,b=this.off(s,c.lane),l=c.from!=null?a+(b-a)*t:b;let d=q.d;if(c.from!=null){const sl=(b-a)*6*c.f*(1-c.f)/(2.6*14);d=nrm(add(q.d,rt(q.d),sl))}const p=add(q.p,rt(q.d),l);return{x:p.x,z:p.z,d,h:q.h,g:q.g}}
}
const X={hz,table,cut,at0,bz,GMAX,lerp,CLR,LW,SH,Net,Traffic,at,proj,V,add,sub,dot,len,nrm,rt,crs,clamp,RMIN};if(typeof module!=='undefined')module.exports=X;G.XR=X;
})(typeof window!=='undefined'?window:globalThis);
