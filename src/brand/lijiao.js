const fs=require('fs');process.chdir('/home/claude/nc');const L=require('/home/claude/nc/link.js'),TK=require('/home/claude/nc/track.js');const S=globalThis.SIM,R=globalThis.XR||require('/home/claude/xin/road.js');let sd=+process.argv[2]||5;Math.random=()=>(sd=(sd*16807)%2147483647)/2147483647;
const C=S.City.fresh({id:'delta2',theme:S.MAPS.delta2.theme}),n=C.net,X=n.X;S.WAT.init&&S.WAT.init();C.money=1e9;C.unlockAll=1;for(let i=-1;i<4;i++)for(let j=-1;j<4;j++)n.unlocked.add(i+','+j);console.log('解锁样子',[...n.unlocked].slice(0,3));
// 找一块平地
let best=null;for(let x=-900;x<=900;x+=50)for(let z=-900;z<=900;z+=50){let mn=1e9,mx=-1e9,w=0;for(let a=-480;a<=480;a+=80)for(let b=-480;b<=480;b+=80){const h=S.height(x+a,z+b);mn=Math.min(mn,h);mx=Math.max(mx,h);if(S.lowWet(x+a,z+b))w++}const s=(mx-mn)+w*.6;if(!best||s<best[0])best=[s,x,z,w,mn,mx]}console.log('平地',best.map(v=>+v.toFixed(2)).join());const O={x:+(process.argv[3]||best[1]),z:+(process.argv[4]||best[2])};
const F0=(x,z)=>({kind:'free',x:x+O.x,z:z+O.z,h:X.gnd({x:x+O.x,z:z+O.z}),up:0}),sn=(x,z)=>X.snapCity(()=>({x:x+O.x,z:z+O.z}),12)||F0(x,z);let bad=[];
const city=(a,b,k,hop)=>{const p=X.planCity({A:sn(...a),B:sn(...b),k,mode:'line',hop:!!hop});if(p.ok)X.commitCity(p);else bad.push(a+'→'+b+' '+p.reason);return p.ok};
const pt=(x,z)=>{x+=O.x;z+=O.z;let b=null;for(const g of X.segs.values()){if(g.n<2)continue;const q=R.proj(g,{x,z});if(q&&!q.end&&q.d<6&&(!b||q.d<b.d))b={d:q.d,q:{kind:'seg',id:g.id,s:q.s}}}for(const g of X.R.values()){const q=R.proj(g,{x,z});if(q&&!q.end&&q.d<g.k*3.6+3&&(!b||q.d<b.d))b={d:q.d,q:{kind:'rd',id:g.id,s:q.s}}}return b&&b.q};
console.log('原有',X.segs.size,X.R.size,[...X.all()].map(g=>[g.n,...g.c.filter((_,i)=>i%3==0).map(p=>(p.x-O.x|0)+','+(p.z-O.z|0))].join(' ')).join(' / '));if(process.env.CL){X.segs.clear();X.nodes.clear();X.R.clear();X.J.clear();X.ver++}
if(process.env.FL)X.gnd=()=>S.height(O.x,O.z);
const F=(x,z,h=0)=>({kind:'free',x:x+O.x,z:z+O.z,h:X.gnd({x:x+O.x,z:z+O.z})+h,up:h});const LW=3.6;
const near=(N,x,z,dx,dz)=>{x+=O.x;z+=O.z;let b=null;for(const g of N.segs.values()){const q=R.proj(g,{x,z});if(!q||q.end||q.d>g.n*1.8+4)continue;const d=R.at(g,q.s).d;if(dx!=null&&d.x*dx+d.z*dz<.7)continue;if(!b||q.d<b.d)b={d:q.d,q:{kind:'seg',id:g.id,s:q.s}}}for(const g of N.R.values()){const q=R.proj(g,{x,z});if(q&&!q.end&&q.d<g.k*3.6+4&&(!b||q.d<b.d))b={d:q.d,q:{kind:'rd',id:g.id,s:q.s}}}return b&&b.q};
const Z=[{x:1,z:0},{x:0,z:1},{x:-1,z:0},{x:0,z:-1}];
function mk(log){const N=X,bad=[];const T=(n,p,c)=>{if(p&&p.ok){return c==='c'?N.commitCity(p):N.commit(p)}bad.push(n+'：'+((p&&p.reason)||'没有点'));return null};
 const hw=(a,b,n,hop)=>T('高速',N.plan({A:F(...a),B:F(...b),n,mode:'line',pair:true,hop:!!hop}));const cy=(a,b,k,hop,o={})=>T('城市路',N.planCity({A:a.kind?a:N.snapCity(()=>({x:a[0]+O.x,z:a[1]+O.z}),10)||F(...a),B:b.kind?b:N.snapCity(()=>({x:b[0]+O.x,z:b[1]+O.z}),10)||F(...b),k,mode:'line',hop:!!hop,...o}),'c');
 return{N,bad,T,hw,cy,P:(k,s,D)=>{const d=Z[k];return near(N,d.x*s-d.z*D,d.z*s+d.x*D,d.x,d.z)}}}
const D3=3*1.8+2.1;
const right=(q,S,n=1)=>{for(let k=0;k<4;k++)q.T('右转'+k,q.N.planAuto({A:q.P(k,-S,D3),B:q.P((k+1)%4,S,D3),n,mode:'free',merge:true}))};
const K={
 clover(){const q=mk();q.hw([-460,0],[460,0],3);q.hw([0,-460],[0,460],3,true);let sz=56;for(let k=0;k<4;k++)q.T('左转圈'+k,q.N.planAuto({A:q.P(k,86,D3),B:q.P((k+3)%4,-66,D3),n:1,mode:'loop',size:sz}));right(q,+process.env.CR||285);return q},
 stack(){const q=mk();q.hw([-560,0],[560,0],3);q.hw([0,-560],[0,560],3,true);right(q,300);for(const k of[0,2,1,3])q.T('左转桥'+k,q.N.planAuto({A:q.P(k,-(+process.env.S1||380),D3),B:q.P((k+3)%4,+process.env.S1||380,D3),n:1,mode:'free',hop:true}));return q},
 diamond(){const q=mk();q.cy([0,-300],[0,300],2);q.hw([-460,0],[460,0],3,true);const J=z=>({kind:'jn',id:([...q.N.J.values()].find(j=>Math.abs(j.x-O.x)<6&&Math.abs(j.z-O.z-z)<14)||{}).id});q.T('1',q.N.planAuto({A:q.P(0,-230,D3),B:near(q.N,0,75),n:1,mode:'free'}));q.T('2',q.N.planAuto({A:J(75),B:q.P(0,230,D3),n:1,mode:'free'}));q.T('3',q.N.planAuto({A:q.P(2,-230,D3),B:near(q.N,0,-75),n:1,mode:'free'}));q.T('4',q.N.planAuto({A:J(-75),B:q.P(2,230,D3),n:1,mode:'free'}));return q},
 over(){const q=mk();q.hw([-460,0],[460,0],3);q.cy([0,-300],[0,300],2,true);return q},
};
const at=(k,s,D,h)=>{const d=Z[k];return F(d.x*s-d.z*D,d.z*s+d.x*D,h)};
// 一串匝道：起点路上 → 几个空中的点 → 终点路上
const chain=(q,nm,A,pts,B,o={})=>{let a=A,l=null;for(let i=0;i<=pts.length;i++){const b=i<pts.length?pts[i]:B;const p=q.N.planAuto({A:a,B:b,n:o.n||1,mode:b.C?'curve':'free',...(b.C?{C:b.C}:{}),hop:o.hop!==false});if(!p.ok){q.bad.push(nm+' 第'+(i+1)+'段：'+p.reason);return false}l=q.N.commit(p);a={kind:'node',id:l.b}}return true};
const W=(k,s,D,h,k2)=>{const p=at(k,s,D,h);p.d=Z[k2==null?k:k2];return p};const WD=(k,s,D,h,a)=>{const p=at(k,s,D,h),d=Z[k],c=Math.cos(a/57.3),q=Math.sin(a/57.3);p.d={x:d.x*c-d.z*q,z:d.z*c+d.x*q};return p};const e=(n,d)=>+(process.env[n]||d);
K.stack=()=>{const q=mk();const G=e('G',760);q.hw([-G,0],[G,0],3);q.hw([0,-G],[0,G],3,true);const a=e('A',170),l=e('O',34);
 for(const[k,H]of[[0,13],[2,13],[1,19.5],[3,19.5]]){const m=(k+3)%4,s=a+(H>15?250:170);chain(q,'左转桥'+k,q.P(k,-s,D3),[W(k,-a,l,H),W(m,a,l,H)],q.P(m,s,D3))}
 const B=e('B',s0(a));for(let k=0;k<4;k++)q.T('右转'+k,q.N.planAuto({A:q.P(k,-B,D3),B:q.P((k+1)%4,B,D3),n:1,mode:'free',merge:true}));return q};
function s0(a){return a+330}
K.turbine=()=>{const q=mk();const G=e('G',760);q.hw([-G,0],[G,0],3);q.hw([0,-G],[0,G],3,true);const r=e('R',130),r2=r*e('Q',1.3),H=e('H',7.6);
 for(let k=0;k<4;k++){const m=(k+3)%4;chain(q,'涡轮'+k,q.P(k,-(r+e('S',230)),D3),[WD(k,-r*e('U',1.12),e('O',48),0.2,e('AN',30)),W(k,r*.05,r,H),W(k,r2,-r*.05,H,m)],q.P(m,r2+e('S2',240),D3))}
 for(let k=0;k<4;k++)q.T('右转'+k,q.N.planAuto({A:q.P(k,-(r+e('B',330)),D3),B:q.P((k+1)%4,r+e('B',330),D3),n:1,mode:'free',merge:true}));return q};
K.trumpet=()=>{const q=mk();q.hw([-600,0],[600,0],3);const z=e('Z',80);q.hw([0,560],[0,-z],2,true);const S=[...q.N.nodes.values()].filter(n=>Math.abs(n.x-O.x)<14&&Math.abs(n.z-O.z+z)<4);const up=S.find(n=>[...q.N.segs.values()].some(s=>s.b===n.id)),dn=S.find(n=>n!==up);if(!up||!dn){q.bad.push('杆头没找到'+S.length);return q}
 const r=e('R',62);q.T('圈',q.N.planAuto({A:q.P(2,r+8,D3),B:{kind:'node',id:dn.id},n:1,mode:'loop',size:r}));
 const w=F(-r-6,-z-r-e('M',26),6);w.d={x:-1,z:0};chain(q,'外圈',{kind:'node',id:up.id},[w],q.P(2,e('E',330),D3));
 q.T('右上',q.N.planAuto({A:near(q.N,5.7,290,0,-1),B:q.P(0,290,D3),n:1,mode:'free',merge:true}));q.T('右下',q.N.planAuto({A:q.P(0,-290,D3),B:near(q.N,-5.7,290,0,1),n:1,mode:'free',merge:true}));return q};
K.round=()=>{const q=mk(),N=q.N,r=42,c=.5523*r;const J=[[r,0],[0,r],[-r,0],[0,-r]];const pt=(x,z)=>N.snapCity(()=>({x:x+O.x,z:z+O.z}),6)||F(x,z);for(let i=0;i<4;i++){const a=J[(4-i)%4],b=J[(3-i+4)%4];const C={x:a[0]+b[0]+O.x,z:a[1]+b[1]+O.z};q.T('弧'+i,N.planCity({A:pt(...a),B:pt(...b),k:2,ow:1,mode:'curve',C}),'c')}for(const[x,z]of J)q.T('接路',N.planCity({A:pt(x*6,z*6),B:pt(x,z),k:2,mode:'line'}),'c');return q};

const T0=process.env.T;const q0=K[T0]();console.log(T0,'没成',q0.bad.join(' ; ')||'无','段',X.segs.size,X.R.size);{let e=0;for(const g of X.segs.values())for(const p of g.T)for(const w of X.all()){if(w===g)continue;const y=R.proj(w,p.p);if(!y||y.end||y.d>((w.n+g.n)/2*3.6-.6))continue;const d=Math.abs(R.at(w,y.s).h-p.h);if(d>.4&&d<4.6)e++}console.log('打架',e)}
{let mr=1e9;for(const g of X.segs.values())if(g.n===1&&g.T.length>3)for(let i=2;i<g.T.length;i++){const a=g.T[i-2].p,b=g.T[i-1].p,c=g.T[i].p,u=Math.hypot(b.x-a.x,b.z-a.z),v=Math.hypot(c.x-b.x,c.z-b.z);if(u<.5||v<.5)continue;const w=Math.abs(Math.asin(Math.max(-1,Math.min(1,((b.x-a.x)*(c.z-b.z)-(b.z-a.z)*(c.x-b.x))/u/v))));if(w>1e-4)mr=Math.min(mr,(u+v)/2/w)}console.log('打架 最急半径',mr.toFixed(0))}
if(process.env.DRY)process.exit(0);
if(T0!=='round'&&T0!=='over')C.nobld=1;const g0=+(process.env.G0||240),gs=[0,1,2,3,4].map(i=>g0+i*92);let sk=0;const c2=(a,b,k)=>{const l=bad.length;city(a,b,k);if(bad.length>l)sk++};
for(const p of[1,-1])for(const q of[1,-1]){for(const z of gs)c2([(process.env.J0?0:g0)*p,z*q],[(g0+368)*p,z*q],1);for(const x of gs)c2([x*p,g0*q],[x*p,(g0+368)*q],1)}console.log('街没修上',sk,bad.slice(0,3).join(';'));
L.level(n,C);L.sync(n);TK.mirror&&TK.mirror(n);C.regen();
const al=C.alloc.bind(C);C.alloc=function(){al();for(const b of C.bld.values()){b.pw=b.wt=b.sw=b.gb=1;b.trash=b.mail=0;b.goods=200;b.dead=b.sick=b.fire=b.crime=0;b.bad=0;b.bk=b.noWk=b.crimeH=b.deadT=0}C.st.pwS=C.st.wtS=C.st.swS=C.st.gbS=1e6};const st=C.stats.bind(C);C.stats=function(){st();C.dem.R=C.dem.C=C.dem.I=1};
for(const c of C.cells){const x=c.x-O.x,z=c.z-O.z,d=Math.hypot(x,z);c.zone=d<470?['rh','o','ch','rh'][Math.floor(Math.abs(Math.sin((Math.round(x/60)*7.1+Math.round(z/60)*13.7)))*3.99)]:d<590?((x+z|0)%3?'rh':'c'):'rl'}
C.day=1175;for(let r=0;r<6;r++){const L=C.cells.filter(c=>c.d===1&&!c.b&&c.zone);for(let i=L.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}for(const c of L)if(!c.b)C.tryBuild(c)}
for(const b of C.bld.values()){const d=Math.hypot(b.x-O.x,b.z-O.z),m=S.ZT[b.zn].per.length-1;b.lv=Math.max(1,Math.min(m,Math.round(m*(1.35-d/700)+Math.random()*1.6-.8)));b.cons=0;b.ab=0;b.occ=1;b.ruin=0;b.fire=0;b.conn=1}
{const D=[Math.sin(.72),Math.cos(.72)],V0=+(process.env.V0||230);for(const[id,b]of[...C.bld])if((b.x-O.x)*D[0]+(b.z-O.z)*D[1]>V0&&Math.abs((b.x-O.x)*D[1]-(b.z-O.z)*D[0])<330)C.bld.delete(id)}
{const near=p=>{for(const g of[...X.segs.values(),...X.R.values()]){const q=R.proj(g,p);if(q&&q.d<((g.n||g.k*2)*1.8+5.5))return true}for(const b of C.bld.values())if(Math.hypot(b.x-p.x,b.z-p.z)<Math.max(b.W,b.D)*.7+3)return true;return false};let k=0;const ct=[];for(let i=0;i<150;i++){const a=Math.random()*6.283,r=30+Math.random()*(+process.env.TR||420);ct.push([Math.cos(a)*r,Math.sin(a)*r])}for(let t=0;t<30000&&k<1500;t++){const c=ct[Math.random()*ct.length|0],x=c[0]+(Math.random()+Math.random()-1)*26,z=c[1]+(Math.random()+Math.random()-1)*26,p={x:x+O.x,z:z+O.z};if(near(p)||C.props.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<4.2))continue;C.props.push({t:'tree',x:p.x,z:p.z,a:Math.random()*6.28});k++}console.log('树',k)}
console.log('人口',C.st.pop,'楼',C.bld.size,'格子',C.cells.length);fs.writeFileSync(`/tmp/ic_${T0}.json`,JSON.stringify(C.serialize()));fs.writeFileSync(`/tmp/ic_${T0}.o`,O.x+' '+O.z)
