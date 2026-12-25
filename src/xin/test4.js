const R=require('./road.js');const F=(x,z)=>({kind:'free',x,z});
for(const pair of[true,false])for(const n of[3,2]){const mk=()=>{const N=new R.Net();N.commit(N.plan({A:F(-380,0),B:F(380,0),n,mode:'line',pair}));N.commit(N.plan({A:F(0,-380),B:F(0,380),n,mode:'line',pair,hop:true}));return N};
 const N=mk(),D=pair?n*R.LW/2+R.SH+1.4:0,Z=[[1,0],[0,1],[-1,0],[0,-1]];const pick=(k,s)=>{const[x,z]=Z[k],p={x:x*s-z*D,z:z*s+x*D};for(const g of N.segs.values()){const q=R.proj(g,p),y=q&&R.at(g,q.s);if(q&&!q.end&&q.d<3&&y.d.x*x+y.d.z*z>.9)return{kind:'seg',id:g.id,s:q.s}}};
 let bad=new Map(),ok=0;const no=(w,m)=>{const k=w+'：'+m;bad.set(k,(bad.get(k)||0)+1)};
 for(let k=0;k<4;k++){const A=pick(k,70),B=pick((k+3)%4,-60);if(A&&B)for(let r=20;r<=110;r+=5){const p=N.planAuto({A,B,n:1,mode:'loop',size:r});p.ok?ok++:no('圈'+r,p.reason)}
  for(const s of[60,80,100,130,170,220,280])for(const t of[60,80,100,130,170,220,280]){const A=pick(k,-s),B=pick((k+1)%4,t);if(!A||!B)continue;const p=N.planAuto({A,B,n:1,mode:'free'});p.ok?ok++:/坡/.test(p.reason)&&no('右转'+s+'/'+t+' 长'+Math.round(p.L),p.reason)}}
 console.log(pair?'双向':'单向',n+'道','成功',ok);for(const[k,v]of bad)console.log('   ',k,'×'+v)}
