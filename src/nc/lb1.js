/* 左转桥能不能放上去：各种路口、平地和山地 */
const L=require('./link.js'),SIM=globalThis.SIM,XR=require('../xin/city.js');let seed=+process.argv[2]||11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,R=(a,b)=>a+rnd()*(b-a);
const tally=(nm,mk,N)=>{const why={};let ok=0,tot=0,thr=0,tm=0;for(let i=0;i<N;i++){const X=mk(i);if(!X)continue;for(const o of [...X.city().values()]){if(o.m<3)continue;for(const a of o.A){if(X.lk&&X.lk.has(a.r.id))continue;tot++;const t=Date.now();let p;try{p=X.planLeft({j:o.n.id,r:a.r.id,f:a.f,right:0})}catch(e){thr++;why['崩:'+e.message]=(why['崩:'+e.message]||0)+1;continue}tm=Math.max(tm,Date.now()-t);if(!p){why['空']=(why['空']||0)+1;continue}if(p.ok)ok++;else{const w=(p.reason||'没有原因').replace(/\d+/g,'#');why[w]=(why[w]||0)+1}}}}
 console.log('==',nm,ok+'/'+tot,'崩',thr,'最慢',tm+'ms');for(const[k,v]of Object.entries(why).sort((a,b)=>b[1]-a[1]).slice(0,9))console.log('   ',v,k)};
const F=(x,z,h=0)=>({kind:'free',x,z,h});
const flat=(len,ang)=>()=>{const N=new XR.Net();const k1=1+(rnd()*3|0),k2=1+(rnd()*3|0),an=Math.PI/2+R(-ang,ang),l=()=>R(len*.8,len*1.2);let p=N.planCity({A:F(-l(),0),B:F(l(),0),k:k1,mode:'line'});if(!p.ok)return;N.commitCity(p);const c=Math.cos(an),s=Math.sin(an);const b=rnd()<.6?l():0;const e=l();p=N.planCity({A:F(c*e,s*e),B:b?F(-c*b,-s*b):{kind:'rd',id:[...N.R.values()][0].id,s:XR.proj([...N.R.values()][0],{x:0,z:0}).s},k:k2,mode:'line'});if(!p.ok)return;N.commitCity(p);return N};
module.exports={tally,flat};
if(require.main===module){
for(const l of[300,200,150,110])tally('平地 每条路约'+l+'米',flat(l,.25),25);tally('平地 斜路口 250米',flat(250,.8),25);
for(const id of['canyon2','snow','isles','volcano','delta2','oasis']){const C=SIM.City.fresh({id,theme:SIM.MAPS[id].theme}),n=C.net,X=n.X,j0=X.save();const e=SIM.GEN.roads[0].slice(-1)[0];
 const G=(x,z)=>{const w=X.wsf({x,z});return{kind:'free',x,z,h:w!=null?w+1.6:X.gnd({x,z}),up:0}},sn=q=>X.snapCity(()=>({x:q[0],z:q[1]}),12)||G(...q);
 tally(id,()=>{X.load(j0);for(let t=0;t<6;t++){const x=R(-350,350),z=R(-350,350),a=R(0,3.14),l=R(180,300),k=1+(rnd()*3|0);const D=[[a,l],[a+Math.PI/2+R(-.2,.2),l]];for(const[b,m]of D){const c=Math.cos(b)*m,s=Math.sin(b)*m;const p=X.planCity({A:sn([x-c,z-s]),B:sn([x+c,z+s]),k,mode:'line'});if(p.ok)X.commitCity(p)}}return X},4)}}
