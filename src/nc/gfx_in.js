
/* ---------- 画质：颜色、天空、楼的玻璃和墙脚、影子 ---------- */
{const NC=window.__nc,U3=THREE,sky=skyDome.material.uniforms,GU={gTop:sky.top,gHor:sky.hor,gDay:{value:1},gSun:{value:new U3.Vector3(.4,.8,.3)}};
const look=s=>{Object.assign(s.uniforms,GU);
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vQp;varying float vQh;').replace('#include <project_vertex>',`#include <project_vertex>
{vec4 q=vec4(transformed,1.);
#ifdef USE_INSTANCING
q=instanceMatrix*q;vQh=q.y-instanceMatrix[3].y;
#else
vQh=q.y;
#endif
vQp=(modelMatrix*q).xyz;}`);
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vQp;varying float vQh;uniform vec3 gTop,gHor,gSun;uniform float gDay;').replace('#include <map_fragment>',`#include <map_fragment>
vec3 qT=diffuseColor.rgb;
#if defined(GLV)
qT*=vColor;
#endif
float qG=smoothstep(.02,.09,qT.b-qT.r)*(1.-smoothstep(.5,.72,qT.g));`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
{vec3 N=normalize(cross(dFdx(vQp),dFdy(vQp))),V=normalize(cameraPosition-vQp);if(dot(N,V)<0.)N=-N;float sd=1.-smoothstep(.4,.7,abs(N.y));
/* 墙脚暗一点，楼就“站”在地上 */diffuseColor.rgb*=mix(1.,mix(.66,1.,smoothstep(0.,6.,vQh)),sd);
/* 玻璃映出天空和太阳 */float g=qG*sd;if(g>.01){vec3 R=reflect(-V,N);float f=.34+.5*pow(1.-max(dot(N,V),0.),3.);vec3 k=mix(gHor,gTop,clamp(R.y*1.9+.12,0.,1.));k*=mix(.72,1.,smoothstep(-.05,.1,R.y));diffuseColor.rgb*=1.-g*f*.8*gDay;totalEmissiveRadiance+=g*gDay*(k*f+vec3(1.,.93,.78)*pow(max(dot(R,normalize(gSun)),0.),48.)*.7);}}`)};
const wrap=(m,key,gl)=>{if(!m||m._gl)return;m._gl=1;const p=m.onBeforeCompile;m.onBeforeCompile=function(s,r){p&&p.call(this,s,r);look(s);if(gl)s.fragmentShader='#define GLV\n'+s.fragmentShader};m.customProgramCacheKey=()=>'gfx-'+key;m.needsUpdate=true};
for(const k in bodyMats)wrap(bodyMats[k],'body');for(const m of window.__svM||[])wrap(m,'svc',1);
const db=drawBuildings;drawBuildings=function(){const r=db();for(const k of['com','sub','ind'])if(KMAT[k]&&KMAT[k]._sk)wrap(KMAT[k],'km'+k);return r};
/* 白天、夜里的光 */
const dn=dayNight,SB=new U3.Color('#1c69cf'),NB=new U3.Color('#2a4f86'),NT=new U3.Color('#16325f'),NS=new U3.Color('#a9c4ff'),NH=new U3.Color('#86a9f0'),NG=new U3.Color('#3f4d6e'),HD=hemiL?hemiL.color.clone():NB,HG0=hemiL?hemiL.groundColor.clone():NB;dayNight=function(){const t=dn();GU.gSun.value.copy(sun.position).sub(sun.target.position);if(tOn0()){if(hemiL){hemiL.color.copy(HD);hemiL.groundColor.copy(HG0)}GU.gDay.value=1;return t}const b=Object.values(bodyMats)[0],nt=clamp((b?b.emissiveIntensity:0)/.9,0,1),dy=1-nt;GU.gDay.value=dy;
 sky.top.value.lerp(SB,.42*dy).lerp(NT,.7*nt);sky.hor.value.lerp(NB,.7*nt);for(const k in bodyMats)bodyMats[k].emissiveIntensity*=.6;sun.color.lerp(NS,.75*nt);scene.fog.color.copy(sky.hor.value);sun.intensity=sun.intensity*1.05+.1*nt;if(hemiL){hemiL.intensity+=.06*dy+.3*nt;hemiL.color.copy(HD).lerp(NH,.85*nt);hemiL.groundColor.copy(HG0).lerp(NG,.8*nt)}return t};
const tOn0=()=>document.body.classList.contains('nc-t');
/* 影子隔一帧算一次，省下来的力气留给清晰度 */
let fr=0;const tk=NC.tick;renderer.shadowMap.autoUpdate=false;NC.tick=now=>{tk(now);if(++fr%2===0)renderer.shadowMap.needsUpdate=true;if(NC.flow()&&now-ft>450){ft=now;drawFlow()}};let ft=0;

/* ---------- 车流：贴着路面画（山上、桥上、高速都有），左右两边分开，拐角连起来 ---------- */
const EM=new Map(),cg=new U3.Color('#2fd06a'),cy=new U3.Color('#ffc928'),cr=new U3.Color('#f0322f'),cf=new U3.Color();let eCity=null;flowMesh.material.opacity=.86;
drawFlow=function(){flowMesh.visible=flowOn;if(!flowOn)return;const X=net.X,T=city.traffic,BIN=20,bins=new Map(),P=[],C=[];if(eCity!==city){eCity=city;EM.clear()}
 /* 等红灯不算堵：看这个方向每条车道排了几辆。一个绿灯大概放 7 辆，排得比这长、或者有车等了两轮灯，才算堵 */
 const G=new Map(),gk=(g,f)=>(g.nr?g.nr:'g'+g.id)+'|'+f;for(const v of T.veh){if(v.bay||v.dwell>0)continue;const p=v.path[v.i];if(!p)continue;const sg=net.segs.get(p.seg);if(!sg||(v.v||0)>1.2)continue;const f=p.dir===1||p.dir==null?1:-1,s=f>0?v.s:sg.len-v.s,q=gk(sg,f);let o=G.get(q);if(!o){const R=RT[sg.type];G.set(q,o={n:0,l:Math.max(1,R.oneway?R.lanes:R.lanes/2),w:0})}o.n++;if(v.wait>45)o.w++;bins.set(sg.id+'|'+f+'|'+Math.max(0,Math.floor(s/BIN)),q)}
 for(const o of G.values())o.b=Math.max(clamp((o.n/o.l-3.5)/4.5,0,1),o.w>1?clamp(.2+o.w*.12,0,1):0);
 for(const[k,e]of EM)if(!bins.has(k)&&(e.b*=.8)<.03)EM.delete(k);
 for(const[k,q]of bins){const bad=G.get(q).b,e=EM.get(k);if(e)e.b+=(bad-e.b)*.3;else EM.set(k,{b:bad*.4})}
 const col=k=>{const e=EM.get(k),b=e?e.b:0;return b<.3?cf.copy(cg).lerp(cy,b/.3):cf.copy(cy).lerp(cr,Math.min(1,(b-.3)/.3))};
 for(const s of net.segs.values()){const R=RT[s.type];if(s.lv===-1||R.ped)continue;let at=null,o=null;const w=R.w/2;
  if(X&&s.nr&&s.nr[0]!=='T'){o=s.nr[0]==='R'?X.R.get(+s.nr.slice(1)):X.segs.get(+s.nr.slice(1));if(!o)continue;at=u=>{const q=XR.at(o,s.x0+(s.x1-s.x0)*u);return[q.p.x,q.h+.55,q.p.z,q.d.x,q.d.z]}}
  else{const S=offS(sampler(net.curveOf(s),s.len),s);at=u=>{const q=S.at(S.L*u),y=s.lv>0?segY(s,s.len*u):height(q.x,q.z);return[q.x,y+.65,q.z,q.tx,q.tz]}}
  const ow=R.oneway||o&&(o.ow||s.nr[0]==='S'),far=Math.max(Math.abs(s.poly[0].x),Math.abs(s.poly[0].z))>1500,step=far?40:8,nb=Math.max(1,Math.ceil(s.len/BIN)),D=ow?[[1,-w,w]]:[[1,.25,w],[-1,-w,-.25]];
  const m=Math.max(1,Math.ceil(s.len/step)),Q=[];for(let i=0;i<=m;i++)Q.push(at(i/m));
  for(const[f,a,b]of D)for(let i=0;i<m;i++){const p=Q[i],q=Q[i+1],kc=u=>{const c=col(s.id+'|'+f+'|'+Math.min(nb-1,Math.floor(u*s.len/BIN)));return[c.r,c.g,c.b]},c0=kc(i/m+1e-4),c1=kc((i+1)/m-1e-4),pt=(z,o)=>[z[0]-z[4]*o,z[1],z[2]+z[3]*o],A=pt(p,a),B=pt(p,b),E=pt(q,a),F=pt(q,b);P.push(...A,...B,...E,...B,...F,...E);C.push(...c0,...c0,...c1,...c0,...c1,...c1)}}
 /* 最堵的几个路口画圈 */
 for(const[id]of[...(T.jamN||new Map()).entries()].sort((a,b)=>b[1]-a[1]).slice(0,4)){const nd=net.nodes.get(id);if(!nd)continue;const y=(X&&nd.h!=null?Math.max(nd.h,height(nd.x,nd.z)):height(nd.x,nd.z))+1.2,R0=16,R1=20;for(let k=0;k<32;k++){const p=(r,i)=>[nd.x+Math.cos(i/16*Math.PI)*r,y,nd.z+Math.sin(i/16*Math.PI)*r];P.push(...p(R0,k),...p(R1,k),...p(R1,k+1),...p(R0,k),...p(R1,k+1),...p(R0,k+1));for(let i=0;i<6;i++)C.push(cr.r,cr.g,cr.b)}}
 const g=new U3.BufferGeometry();g.setAttribute('position',new U3.Float32BufferAttribute(P,3));g.setAttribute('color',new U3.Float32BufferAttribute(C,3));flowMesh.geometry.dispose();flowMesh.geometry=g};
flowMesh.material.polygonOffset=true;flowMesh.material.polygonOffsetFactor=-8;flowMesh.material.polygonOffsetUnits=-8}
