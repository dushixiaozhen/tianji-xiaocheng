const I=require('/tmp/ix.js'),{K,mk,near,Z,D3,F,R,right}=I;
const at=(k,s,D,h)=>{const d=Z[k];return F(d.x*s-d.z*D,d.z*s+d.x*D,h)};
// 一串匝道：起点路上 → 几个空中的点 → 终点路上
const chain=(q,nm,A,pts,B,o={})=>{let a=A,l=null;for(let i=0;i<=pts.length;i++){const b=i<pts.length?pts[i]:B;const p=q.N.planAuto({A:a,B:b,n:o.n||1,mode:b.C?'curve':'free',...(b.C?{C:b.C}:{}),hop:o.hop!==false});if(!p.ok){q.bad.push(nm+' 第'+(i+1)+'段：'+p.reason);return false}l=q.N.commit(p);a={kind:'node',id:l.b}}return true};
const W=(k,s,D,h,k2)=>{const p=at(k,s,D,h);p.d=Z[k2==null?k:k2];return p};const e=(n,d)=>+(process.env[n]||d);
K.stack=()=>{const q=mk();const G=e('G',760);q.hw([-G,0],[G,0],3);q.hw([0,-G],[0,G],3,true);const a=e('A',170),l=e('O',34);
 for(const[k,H]of[[0,13],[2,13],[1,19.5],[3,19.5]]){const m=(k+3)%4,s=a+(H>15?250:170);chain(q,'左转桥'+k,q.P(k,-s,D3),[W(k,-a,l,H),W(m,a,l,H)],q.P(m,s,D3))}
 const B=e('B',s0(a));for(let k=0;k<4;k++)q.T('右转'+k,q.N.planAuto({A:q.P(k,-B,D3),B:q.P((k+1)%4,B,D3),n:1,mode:'free',merge:true}));return q};
function s0(a){return a+330}
K.turbine=()=>{const q=mk();const G=e('G',760);q.hw([-G,0],[G,0],3);q.hw([0,-G],[0,G],3,true);const r=e('R',130),r2=r*e('Q',1.3),H=e('H',7.6);
 for(let k=0;k<4;k++){const m=(k+3)%4;chain(q,'涡轮'+k,q.P(k,-(r+e('S',230)),D3),[W(k,-r*e('U',1.12),e('O',48),0.2),W(k,r*.05,r,H),W(k,r2,-r*.05,H,m)],q.P(m,r2+e('S2',240),D3))}
 for(let k=0;k<4;k++)q.T('右转'+k,q.N.planAuto({A:q.P(k,-(r+e('B',330)),D3),B:q.P((k+1)%4,r+e('B',330),D3),n:1,mode:'free',merge:true}));return q};
K.trumpet=()=>{const q=mk();const TG=e('G',600),TS=e('S',560),RR=e('B',290);q.hw([-TG,0],[TG,0],3);const z=e('Z',80);q.hw([0,TS],[0,-z],2,true);const S=[...q.N.nodes.values()].filter(n=>Math.abs(n.x)<14&&Math.abs(n.z+z)<4);const up=S.find(n=>[...q.N.segs.values()].some(s=>s.b===n.id)),dn=S.find(n=>n!==up);if(!up||!dn){q.bad.push('杆头没找到'+S.length);return q}
 const r=e('R',62);q.T('圈',q.N.planAuto({A:q.P(2,r+8,D3),B:{kind:'node',id:dn.id},n:1,mode:'loop',size:r}));
 const w=F(-r-6,-z-r-e('M',26),6);w.d={x:-1,z:0};chain(q,'外圈',{kind:'node',id:up.id},[w],q.P(2,e('E',330),D3));
 q.T('右上',q.N.planAuto({A:near(q.N,5.7,RR,0,-1),B:q.P(0,RR,D3),n:1,mode:'free',merge:true}));q.T('右下',q.N.planAuto({A:q.P(0,-RR,D3),B:near(q.N,-5.7,RR,0,1),n:1,mode:'free',merge:true}));return q};
K.round=()=>{const q=mk(),N=q.N,r=42,c=.5523*r;const J=[[r,0],[0,r],[-r,0],[0,-r]];const pt=(x,z)=>N.snapCity(()=>({x,z}),6)||F(x,z);for(let i=0;i<4;i++){const a=J[(4-i)%4],b=J[(3-i+4)%4];const C={x:a[0]+b[0],z:a[1]+b[1]};q.T('弧'+i,N.planCity({A:pt(...a),B:pt(...b),k:2,ow:1,mode:'curve',C}),'c')}for(const[x,z]of J)q.T('接路',N.planCity({A:pt(x*6,z*6),B:pt(x,z),k:2,mode:'line'}),'c');return q};
const stat=(k)=>{const q=K[k]();let mh=0,e=0,W='';const S=[...q.N.segs.values()];for(const g of S)for(const p of g.T)mh=Math.max(mh,p.h);for(const g of S)for(const p of g.T)for(const w of q.N.all()){if(w===g)continue;const y=R.proj(w,p.p);if(!y||y.end||y.d>((w.n+g.n)/2*3.6-.6))continue;const d=Math.abs(R.at(w,y.s).h-p.h);if(d>.4&&d<4.6){e++;W=W||(p.p.x|0)+','+(p.p.z|0)+' 差'+d.toFixed(1)}}console.log(k,'| 没成',q.bad.join(' ; ')||'无','| 最高',mh.toFixed(1),'| 打架',e,W,'| 段',S.length,q.N.R.size);return q};
module.exports={K,stat};if(require.main===module)for(const k of(process.argv[2]||Object.keys(K).join()).split(','))stat(k);
