// 七种立交：在空地上修，检查上下不打架、车能走通
const path='/home/claude/xin/';const R=require(path+'city.js');const LW=3.6;
const F=(x,z,h=0)=>({kind:'free',x,z,h});
const near=(N,x,z,dx,dz)=>{let b=null;for(const g of N.segs.values()){const q=R.proj(g,{x,z});if(!q||q.end||q.d>g.n*1.8+4)continue;const d=R.at(g,q.s).d;if(dx!=null&&d.x*dx+d.z*dz<.7)continue;if(!b||q.d<b.d)b={d:q.d,q:{kind:'seg',id:g.id,s:q.s}}}for(const g of N.R.values()){const q=R.proj(g,{x,z});if(q&&!q.end&&q.d<g.k*3.6+4&&(!b||q.d<b.d))b={d:q.d,q:{kind:'rd',id:g.id,s:q.s}}}return b&&b.q};
const Z=[{x:1,z:0},{x:0,z:1},{x:-1,z:0},{x:0,z:-1}];
function mk(log){const N=new R.Net(),bad=[];const T=(n,p,c)=>{if(p&&p.ok){return c==='c'?N.commitCity(p):N.commit(p)}bad.push(n+'：'+((p&&p.reason)||'没有点'));return null};
 const hw=(a,b,n,hop)=>T('高速',N.plan({A:F(...a),B:F(...b),n,mode:'line',pair:true,hop:!!hop}));const cy=(a,b,k,hop,o={})=>T('城市路',N.planCity({A:a.kind?a:N.snapCity(()=>({x:a[0],z:a[1]}),10)||F(...a),B:b.kind?b:N.snapCity(()=>({x:b[0],z:b[1]}),10)||F(...b),k,mode:'line',hop:!!hop,...o}),'c');
 return{N,bad,T,hw,cy,P:(k,s,D)=>{const d=Z[k];return near(N,d.x*s-d.z*D,d.z*s+d.x*D,d.x,d.z)}}}
const D3=3*1.8+2.1;
const right=(q,S,n=1)=>{for(let k=0;k<4;k++)q.T('右转'+k,q.N.planAuto({A:q.P(k,-S,D3),B:q.P((k+1)%4,S,D3),n,mode:'free',merge:true}))};
const K={
 clover(){const q=mk();q.hw([-460,0],[460,0],3);q.hw([0,-460],[0,460],3,true);let sz=56;for(let k=0;k<4;k++)q.T('左转圈'+k,q.N.planAuto({A:q.P(k,86,D3),B:q.P((k+3)%4,-66,D3),n:1,mode:'loop',size:sz}));right(q,+process.env.CR||285);return q},
 stack(){const q=mk();q.hw([-560,0],[560,0],3);q.hw([0,-560],[0,560],3,true);right(q,300);for(const k of[0,2,1,3])q.T('左转桥'+k,q.N.planAuto({A:q.P(k,-(+process.env.S1||380),D3),B:q.P((k+3)%4,+process.env.S1||380,D3),n:1,mode:'free',hop:true}));return q},
 diamond(){const q=mk();q.cy([0,-300],[0,300],2);q.hw([-460,0],[460,0],3,true);const J=z=>({kind:'jn',id:([...q.N.J.values()].find(j=>Math.abs(j.x)<6&&Math.abs(j.z-z)<14)||{}).id});q.T('1',q.N.planAuto({A:q.P(0,-230,D3),B:near(q.N,0,75),n:1,mode:'free'}));q.T('2',q.N.planAuto({A:J(75),B:q.P(0,230,D3),n:1,mode:'free'}));q.T('3',q.N.planAuto({A:q.P(2,-230,D3),B:near(q.N,0,-75),n:1,mode:'free'}));q.T('4',q.N.planAuto({A:J(-75),B:q.P(2,230,D3),n:1,mode:'free'}));return q},
 over(){const q=mk();q.hw([-460,0],[460,0],3);q.cy([0,-300],[0,300],2,true);return q},
};
module.exports={K,mk,near,Z,D3,F,R,right};
if(require.main===module){for(const k of(process.argv[2]||Object.keys(K).join()).split(',')){const q=K[k]();let mh=0,e=0;const S=[...q.N.segs.values()];for(const g of S)for(const p of g.T)mh=Math.max(mh,p.h);for(const g of S)for(const p of g.T)for(const w of q.N.all()){if(w===g)continue;const y=R.proj(w,p.p);if(!y||y.end||y.d>((w.n+g.n)/2*LW-.6))continue;const d=Math.abs(R.at(w,y.s).h-p.h);if(d>.4&&d<4.6)e++}console.log(k,'没成',q.bad.join(' ; ')||'无','最高',mh.toFixed(1),'打架',e,'段',S.length)}}
