# 地面、水面换成分块的；所有「贴着地」的东西跟着地面高低走
a0=h.index(" const g=new THREE.PlaneGeometry(6400,6400,520,520)");a1=h.index(" /* 草地细节：");a2=h.index(" const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,map:gtex}))");a3=h.index("window.__groundMat=m.material;",a2)+len("window.__groundMat=m.material;")
def cut(a,b,t):
    global h,m
    if a<m: m+=len(t)-(b-a)
    h=h[:a]+t+h[b:]
cut(a2,a3,open(O+'groundmat.js',encoding='utf-8').read())
cut(a0,a1,open(O+'ground.js',encoding='utf-8').read())
w0=h.index(" {const W=SIM.WAT,N=320,wg=new THREE.PlaneGeometry(6380,6380");w1=h.index(" window.__waterTex=wn;")
cut(w0,w1,open(O+'water.js',encoding='utf-8').read())
G0="/* 地面高度：新地图按真的高度；老地图还是 0 */\nconst G0=(x,z)=>SIM.GEN?height(x,z):0;const rayT=(x,y,up)=>{up=up||0;ndc.set(x/innerWidth*2-1,-(y/innerHeight)*2+1);ray.setFromCamera(ndc,camera);const o=ray.ray.origin,d=ray.ray.direction,f=t=>{const a=o.x+d.x*t,b=o.z+d.z*t;let h=Math.max(SIM.GEN?-1.2:0,height(a,b));if(SIM.GEN&&SIM.WAT.on&&SIM.WAT.depth(a,b)>.4)h=SIM.WAT.surf(a,b);return o.y+d.y*t-h-up};let t0=d.y<-.01?Math.max(0,(o.y-up-210)/-d.y):0,s=Math.max(4,cam.dist*.02);if(f(t0)<0)t0=0;for(let t=t0+s,n=0;n<900&&t<9000;n++,t+=s*(1+n*.012)){if(f(t)<=0){let a=t-s*(1+n*.012),b=t;for(let i=0;i<14;i++){const c=(a+b)/2;f(c)>0?a=c:b=c}return{x:o.x+d.x*b,z:o.z+d.z*b}}}return null};\n"
rh("const ray=new THREE.Raycaster(),plane=new THREE.Plane(UP,0),ndc=new THREE.Vector2();","const ray=new THREE.Raycaster(),plane=new THREE.Plane(UP,0),ndc=new THREE.Vector2();")
rh("const v=ray.ray.intersectPlane(plane,new THREE.Vector3());return v?{x:v.x,z:v.z}:null}\nfunction panBy(x0,y0,x1,y1){const a=groundAt(x0,y0),b=groundAt(x1,y1);","const T=rayT(x,y,0);if(T)return T;const v=ray.ray.intersectPlane(plane,new THREE.Vector3());return v?{x:v.x,z:v.z}:null}\nconst flatAt=(x,y)=>{ndc.set(x/innerWidth*2-1,-(y/innerHeight)*2+1);ray.setFromCamera(ndc,camera);const o=ray.ray.origin,d=ray.ray.direction;if(d.y>-.02)return null;const t=(Math.max(0,G0(cam.tx,cam.tz))-o.y)/d.y;return{x:o.x+d.x*t,z:o.z+d.z*t}};\nfunction panBy(x0,y0,x1,y1){const a=flatAt(x0,y0),b=flatAt(x1,y1);")
rh("/* ---------- 地块边界 ---------- */",G0+"/* ---------- 地块边界 ---------- */")
rh("sun.position.set(cam.tx+sz*0.5,sz*1.2+200,cam.tz+sz*0.35);sun.target.position.set(cam.tx,0,cam.tz);","sun.position.set(cam.tx+sz*0.5,sz*1.2+200+th,cam.tz+sz*0.35);sun.target.position.set(cam.tx,th,cam.tz);")
rh("far:sz*4+600})","far:sz*4+900})")
# 贴地的
rh("strip(gb,S,0,S.L,0,2.4,0.55,10)","strip(gb,S,0,S.L,0,2.4,s=>{const q=S.at(s);return Math.max(SIM.GEN?-1:0,height(q.x,q.z))+.7},SIM.GEN?8:10)")
rh("strip(gb,S,0,S.L,0,w,0.6,2)}ghost","strip(gb,S,0,S.L,0,w,s=>{const q=S.at(s);return G0(q.x,q.z)+.6},2)}ghost")
rh("dashed(g2,S,0,S.L,0,r*0.5,r*2,r*1.5,0.7)}else disc(g2,m.x,m.z,m.r||r,0.7)}","dashed(g2,S,0,S.L,0,r*0.5,r*2,r*1.5,s=>{const q=S.at(s);return G0(q.x,q.z)+.7})}else disc(g2,m.x,m.z,m.r||r,G0(m.x,m.z)+.7)}")
rh("putI(dm,n++,a*24+12,0.5,b*24+12","putI(dm,n++,a*24+12,G0(a*24+12,b*24+12)+0.5,b*24+12")
rh("putI(cm,n++,c.x,0.08,c.z,","putI(cm,n++,c.x,G0(c.x,c.z)+0.2*(SIM.GEN?1:.4),c.z,")
rh("b.x-Math.sin(b.ang)*(b.D/2-PK/2),0.12,","b.x-Math.sin(b.ang)*(b.D/2-PK/2),0.12+(b.y||0),")
rh("putI(mm,n++,s.x,30,s.z","putI(mm,n++,s.x,30+(s.y||0),s.z")
rh("g.position.set(s.x,0,s.z);g.rotation.y=s.ang;","g.position.set(s.x,s.a?(s.crest!=null?0:Math.max(0,G0(s.x,s.z))):s.y||0,s.z);g.rotation.y=s.ang;")
rh("p.x,0.22,p.z","p.x,0.22+p.y,p.z",3)
rh("a:s.ang+Math.PI})}}","a:s.ang+Math.PI,y:s.y||0})}}")
rh("o.side*off*1,0.15,o.z-","o.side*off*1,0.15+(SIM.GEN?G0(o.x,o.z)+.12:0),o.z-")
rh("p.y||0.05,p.z,p.a,1.08","p.y==null?G0(p.x,p.z)+0.05:p.y,p.z,p.a,1.08")
rh("p.x,p.y||0.05,p.z","p.x,p.y==null?G0(p.x,p.z)+0.05:p.y,p.z",h.count("p.x,p.y||0.05,p.z"))
rh("putI(bm,nb++,x,0.05,z,a","putI(bm,nb++,x,0.05+G0(x,z),z,a")
rh("WL.push({x,y:0.55,z,a","WL.push({x,y:0.55+G0(x,z),z,a")
rh("ghostBox.position.set(b.x,0,b.z)","ghostBox.position.set(b.x,b.crest!=null?b.bed:G0(b.x,b.z),b.z)")
rh("d.position.set(v.x,0.7,v.z)","d.position.set(v.x,0.7+(v.y||0),v.z)");rh("g.position.set(v.x,0.75,v.z)","g.position.set(v.x,0.75+(v.y||0),v.z)")
rh("ringM.position.set(svcPlan.b.x,0.8,svcPlan.b.z)","ringM.position.set(svcPlan.b.x,0.8+G0(svcPlan.b.x,svcPlan.b.z),svcPlan.b.z)")
rh("const y=4+Math.min(26,","const y=G0(x,z)+4+Math.min(26,")
rh("Math.max(0.5,Math.abs(u)*0.12-12)","(a.y||0)+Math.max(0.5,Math.abs(u)*0.12-12)")
rh("d.y*Rr*0.7,cam.tz+d.z*Rr","G0(cam.tx,cam.tz)+d.y*Rr*0.7,cam.tz+d.z*Rr")
rh("[nd.x+Math.cos(a)*r,0.9,nd.z","[nd.x+Math.cos(a)*r,0.9+G0(nd.x,nd.z),nd.z")
rh("GY_","GY_",0)
n=h.count("Math.max(0,height(");print('抬高',n)
import re as _r
i=h.index("/* ---------- 地块边界 ---------- */")
# 树和石头
T1="if(hm<-0.05||hm>78)continue;if(Math.abs(z+40)<14&&x<-370)continue;const pc="
rh(T1,"if(SIM.GEN){const r=treeAt(x,z,hm,hash(k*7.1),hash(k*5.3+2));if(!r)continue;treePts.push({x,z,y:hm-.3,s:(.8+hash(k*3.3)*.7)*(r.s||1),k:hash(k*9.7)<r.c});continue}if(hm<-0.05||hm>78)continue;if(Math.abs(z+40)<14&&x<-370)continue;const pc=")
rh("if(!fo&&noise(x,z)<0.35&&hash(k*7.1)>(th==='tropic'?0.08:0.04))continue;","if(!SIM.GEN&&!fo&&noise(x,z)<0.35&&hash(k*7.1)>(th==='tropic'?0.08:0.04))continue;")
rh("/* 换地图后重新种树、重算地面 */","""/* 新地图：什么地方长什么树 */
const wetBy=(x,z,r)=>{for(let k=0;k<8;k++){const a=k*.785,p=Math.cos(a)*r,q=Math.sin(a)*r;if(SIM.lowWet(x+p,z+q))return 1}return 0};
function treeAt(x,z,h,r,r2){if(SIM.lowWet(x,z))return 0;const th=SIM.MAPC.theme,H=SIM.GEN.H,sl=Math.hypot(height(x+7,z)-height(x-7,z),height(x,z+7)-height(x,z-7))/14;if(sl>.95)return 0;const n=noise(x,z)+.5*noise(x*2.3+90,z*2.3);
 if(th==='desert')return wetBy(x,z,34)?r<.75&&{c:0,s:1.05}:wetBy(x,z,80)?r<.3&&{c:0}:r<.006&&{c:0,s:.6};
 if(th==='canyon')return h<H-6?(wetBy(x,z,50)?r<.6&&{c:.2}:r<.12&&{c:.5,s:.8}):sl>.5?0:n>.7?r<.35&&{c:.75,s:.75}:r<.02&&{c:.5,s:.7};
 if(th==='boreal')return h>H+62+n*12?0:h>H+3?r<(n>-.2?.9:.45)&&{c:.93,s:1.1}:n>.55?r<.8&&{c:.8}:r<.03&&{c:.7};
 if(th==='tropic')return h>H+6?r<.85&&{c:.06,s:1.1}:h<1.2?r<.25&&{c:0}:n>.3?r<.8&&{c:.05}:r<.07&&{c:0};
 return h>H+115?0:h>H+5?r<(n>-.3?.85:.35)&&{c:h>H+45?.8:.4}:n>.45?r<.75&&{c:.45}:r<.04&&{c:.4}}
/* 换地图后重新种树、重算地面 */""")
rh("coneT.material.color.set(th==='winter'","coneT.material.color.set(th==='canyon'?'#5f7340':th==='winter'");rh("ballT.material.color.set(th==='tropic'","ballT.material.color.set(th==='desert'?'#5f8f3f':th==='canyon'?'#7b8a45':th==='tropic'")
rh("h=height(x,z);if(h<-0.6)continue;const sl","h=height(x,z);if(h<-0.6||SIM.GEN&&SIM.lowWet(x,z))continue;const sl")
rh("const hm=height(jx,jz);if(hm<-0.2||hm>60)continue;","const hm=height(jx,jz);if(SIM.GEN?SIM.lowWet(jx,jz)||SIM.MAPC.theme==='desert'&&!wetBy(jx,jz,40)||SIM.MAPC.theme==='canyon'&&h1>.08||SIM.MAPC.theme==='boreal'&&hm>SIM.GEN.H+44:hm<-0.2||hm>60)continue;")
# 车道旁的灯、树：跟路面
print('地形补丁好')
rh(" renderer.render(scene,camera);requestAnimationFrame(loop)})();"," window.__glod(camera.position);renderer.render(scene,camera);requestAnimationFrame(loop)})();")

rh("W.wallLine(v.a,v.b,true);for(let k=0;k<160;k++)W.step(1);","W.wallLine(v.a,v.b,true,v.type==='quay'&&SIM.GEN?Math.max(height(v.a.x,v.a.z),height(v.b.x,v.b.z))+3:v.crest);W.damSet([...city.svc.values()]);if(city.wd0){W.unpack(city.wd0);W.L=null;city.wd0=null;W.step(8)}else for(let k=0;k<(SIM.GEN?500:160);k++)W.step(1);window.__waterUpd();")
rh("wAcc+=dt*8*Math.min(SPD[spd],4);let n=0;while(wAcc>=1&&n<6)","wAcc+=dt*(SIM.GEN?16:8)*Math.min(SPD[spd],4);let n=0;while(wAcc>=1&&n<(SIM.GEN?12:6))")

# 撤销
rh("city=City.load(JSON.parse(s));net=city.net;afterChange(true);updUndo();toast('已撤销')}","const W=SIM.WAT,T0=new Map(SIM.TERR),id0=JSON.stringify(SIM.MAPC);SIM.setMap.keep=1;try{city=City.load(JSON.parse(s))}finally{SIM.setMap.keep=0}net=city.net;if(W.on&&id0===JSON.stringify(SIM.MAPC)){/* 同一张图：水接着流，只重算动过的地 */wCity=city;city.wd0=null;let b=[1e9,1e9,-1e9,-1e9];const mk=k=>{const[i,j]=k.split(',').map(Number);b=[Math.min(b[0],i*10),Math.min(b[1],j*10),Math.max(b[2],i*10),Math.max(b[3],j*10)]};for(const[k,v]of T0)if(SIM.TERR.get(k)!==v)mk(k);for(const[k,v]of SIM.TERR)if(T0.get(k)!==v)mk(k);const w0=W.WALL.slice();W.WALL.fill(0);for(let k=0;k<w0.length;k++)if(w0[k]){const x=W.cx(k%320),z=W.cx(Math.floor(k/320));W.ground(x-1,z-1,x+1,z+1)}walls();if(b[0]<1e8)window.__reground(b[0]-12,b[1]-12,b[2]+12,b[3]+12,false);window.__waterUpd()}else W.on=false;afterChange(true);updUndo();toast('已撤销')}\nconst walls=()=>{const W=SIM.WAT;for(const v of city.svc.values())if((v.type==='dam'||v.type==='quay')&&v.a)W.wallLine(v.a,v.b,true,v.type==='quay'&&SIM.GEN?Math.max(height(v.a.x,v.a.z),height(v.b.x,v.b.z))+3:v.crest);W.damSet([...city.svc.values()])};")

rh("['园区和渔业',st.iArea]]","['园区和渔业',st.iArea],['卖电',st.iPow||0]]")
rh("['贷款还款',st.eLoan]]","['贷款还款',st.eLoan],['买电',st.ePow||0]]")
rh("`<table style=\"width:100%;font-size:13px;margin-top:10px;border-collapse:collapse\">${[['住宅税'","window.__nc.epw()+`<table style=\"width:100%;font-size:13px;margin-top:10px;border-collapse:collapse\">${[['住宅税'")
rh("for(let i=0;i<treePts.length;i++){const t=treePts[i];let hide=false;","for(let i=0;i<treePts.length;i++){const t=treePts[i];let hide=false;if(SIM.GEN||city&&(city.hm||city.wtr)){t.y=height(t.x,t.z)-.3;if(SIM.WAT.on&&SIM.WAT.depth(t.x,t.z)>.6||!SIM.GEN&&t.y<-1)continue}")

rh("Object.entries(SIM.MAPS).map(([k,m])=>","Object.entries(SIM.MAPS).filter(([,m])=>!m.gen).map(([k,m])=>",h.count("Object.entries(SIM.MAPS).map(([k,m])=>"))
rh("在路边建风力发电机或电厂","在路边建风力发电机或电厂，或者去「预算」打开「不够就买」",h.count("在路边建风力发电机或电厂"))

rh("function drawTransit(){drawRails();","function drawTransit(){drawRails();window.__tku&&__tku.draw();")
# 升级不再弹大窗：顶上一条，点开看解锁了什么
i=h.index("modal(`<h2>🎉 升级成“${SIM.MILE[m.k][1]}”</h2>");j=h.index("$('#go').onclick=closeM;renderSvcs();hud()}",i)+len("$('#go').onclick=closeM;")
cut(i,j,"abnShow({t:`城市升级成“${SIM.MILE[m.k][1]}”，奖励 ¥${fmt(SIM.MILE[m.k][2])}`,d:m.un.length?'新解锁：'+m.un.map(k=>NM[k]||(SV[k]&&SV[k].n)||k).join('、'):''});")

rh("""  <div class="brow" style="margin:12px 0 8px"><button class="big sec" id="dayT">""","""  <div class="ncg">${window.__nc.gfx()}</div><div class="brow" style="margin:12px 0 8px"><button class="big sec" id="dayT">""")
rh("treePts.length<Math.min(N0||13000,lowQ?6000:13000)","treePts.length<(lowQ?6000:13000)")
