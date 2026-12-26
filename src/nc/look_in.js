/* ---------- 修路的格子：一小格 10 米，粗线 50 米；方向跟着起点那条路（或者最近的路）走 ---------- */
{const NC=window.__nc,gm={uniforms:window.__gU};let gOn=null;
const lb=document.getElementById('nc_lb');let last='',key='';
const dirAt=(x,z)=>{let b=null,bd=170;for(const s of NR.net.all()){const q=XR.proj(s,{x,z});if(q&&q.d<bd){bd=q.d;b=XR.at(s,q.s)}}return b};
const old=NC.tick;NC.tick=now=>{old(now);const on=NR.on&&!!NR.net;if(gOn!==on){gOn=on;key='';if(!on){lb.style.display='none';gm.uniforms.r.value=0}}if(!on)return;
 const st=NR.st,S=st.S&&st.S.kind?NR.pt(st.S):null,E=S&&st.E&&st.E.kind?NR.pt(st.E):null,h=S?S.h||0:0;
 /* 起点没定时跟着镜头附近的路；定了起点就固定在起点上 */
 const k=S?'S'+S.x.toFixed(1)+','+S.z.toFixed(1):'c'+Math.round(cam.tx/60)+','+Math.round(cam.tz/60)+','+NR.net.ver;if(k!==key){key=k;const x=S?S.x:cam.tx,z=S?S.z:cam.tz,r=dirAt(x,z);let a=r?Math.atan2(r.d.z,r.d.x):0;a=((a+Math.PI/4)%(Math.PI/2)+Math.PI/2)%(Math.PI/2)-Math.PI/4;gm.uniforms.a.value=a;window.__gA=a;if(S)gm.uniforms.o.value.set(S.x,S.z);else if(r)gm.uniforms.o.value.set(r.p.x,r.p.z);else gm.uniforms.o.value.set(0,0)}
 const R=Math.min(900,Math.max(150,cam.dist*1.25));gm.uniforms.r.value=R;gm.uniforms.m.value=cam.dist/900;const cx=S&&Math.hypot(S.x-cam.tx,S.z-cam.tz)<R?(S.x+cam.tx)/2:cam.tx,cz=cx===cam.tx?cam.tz:(S.z+cam.tz)/2;gm.uniforms.c.value.set(cx,cz);
 if(S&&E&&Math.hypot(E.x-S.x,E.z-S.z)>4){const dx=E.x-S.x,dz=E.z-S.z,L=st.plan&&!st.plan.hk&&st.plan.L||Math.hypot(dx,dz);let d=Math.abs(Math.atan2(dz,dx)-window.__gA)*180/Math.PI%90;/* 和格子（路）的夹角 */const A=((Math.atan2(dz,dx)-gm.uniforms.a.value)*180/Math.PI%180+180)%180,an=Math.round(Math.min(A,180-A)),t=Math.round(L)+' 米 · '+(an===0?'平直':an===90?'直角':an+'°')+(st.plan&&st.plan.ok&&st.plan.cost?' · ¥'+st.plan.cost.toLocaleString():'');if(t!==last){last=t;lb.textContent=t}const p=NR.scr(E);lb.style.display='block';lb.style.transform=`translate(${Math.round(Math.min(innerWidth-150,Math.max(80,p[0])))}px,${Math.round(Math.max(60,p[1]-46))}px) translateX(-50%)`}else lb.style.display='none'}}
/* 点路口：只留新路用得上的红绿灯，老版本那一堆开关不要了 */
showJunc=function(nd){showInfo(null);let o=null,d=30;for(const j of net.X.city().values()){if(j.m<3)continue;const k=Math.hypot(j.n.x-nd.x,j.n.z-nd.z);if(k<d){d=k;o=j}}if(!o)return;const e=$('#info');setGhost([],0,'#fff',[{x:o.n.x,z:o.n.z,r:12}]);e.innerHTML=`<h3>${o.m===3?'丁字路口':o.m===4?'十字路口':o.m+' 条路的路口'}</h3><button class="big ${o.light?'':'sec'}" id="ncLt" style="height:42px;width:100%">红绿灯：${o.light?'开':'关'}</button>`;e.style.display='block';e.querySelector('#ncLt').onclick=()=>{pushUndo();o.n.light=!o.light;net.X.ver++;NRL.sync(net);NR.bind();afterChange(false,true);showJunc(nd)}};
/* ---------- 房子：外墙、屋顶各自换颜色，不再一片灰 ---------- */
{const skin=k=>{const m=KMAT[k];if(!m||m._sk)return;m._sk=1;m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vRf;').replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nvRf=fract(sin(dot(floor(instanceMatrix[3].xz*2.),vec2(12.9898,78.233)))*43758.5453);\n#else\nvRf=0.;\n#endif');
s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vRf;').replace('#include <color_fragment>',`
{vec3 t=diffuseColor.rgb;float l=dot(t,vec3(.333)),mx=max(t.r,max(t.g,t.b)),mn=min(t.r,min(t.g,t.b));
#ifdef USE_COLOR
if(t.g>t.r+.12&&t.g>t.b+.02){vec3 rf=vRf<.22?vec3(.70,.33,.25):vRf<.40?vec3(.36,.42,.50):vRf<.56?vec3(.52,.35,.27):vRf<.72?vec3(.33,.49,.60):vRf<.86?vec3(.78,.60,.38):vec3(.40,.50,.38);diffuseColor.rgb=rf*(.62+l*.75);}
else if(mx-mn<.17&&l>.30&&l<.66){diffuseColor.rgb=vColor*(.62+l*.72);}
#endif
}`)};m.needsUpdate=true};
const db=drawBuildings;drawBuildings=function(){for(const k of['com','sub','ind'])skin(k);return db()};
const tCn=window.__tint;window.__tint=b=>{const M0=KM[modelFor(b)];if(M0&&M0.cn&&tCn)return tCn(b);const L=WALL[b.zn]||WALL.c;return'#'+jitC.set(L[(b.id*7+b.v*3)%L.length]).offsetHSL(0,(hash(b.id*1.7)-.4)*.16,(hash(b.id*2.3)-.6)*.1).getHexString()};
/* 一部分楼用自己画的样式，和模型混着长，高低样子都拉开 */
const mf=modelFor;modelFor=function(b){const m0=mf(b);if(m0&&KM[m0]&&KM[m0].cn)return m0;if(b.zn!=='rl'&&b.zn!=='i'&&(b.id*2654435761>>>0)%100<45&&!(ASSET&&ASSET.size&&growAsset(b)))return null;return mf(b)}}
window.__scr=(x,z,h)=>{const v=new THREE.Vector3(x,h!=null?h:height(x,z)+.3,z).project(camera);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]};
