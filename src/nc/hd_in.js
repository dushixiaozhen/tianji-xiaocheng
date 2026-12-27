/* ---------- 凑近看的细节：柏油的颗粒、草坪的草、人行道的小砖、墙面的粗糙 ----------
   远了自己淡掉。只加在不会动的东西上：路、院子、设施、国内样式的楼 */
{const NC=window.__nc,U=THREE,K=window.__hdK={value:1},N=256,cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d'),I=g.createImageData(N,N);let sd=5;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
const soft=n=>{const G=[];for(let i=0;i<n*n;i++)G.push(rn());return(x,y)=>{const u=x/N*n,v=y/N*n,i=u|0,j=v|0,f=u-i,h=v-j,s=t=>t*t*(3-2*t),a=(p,q)=>G[(q%n)*n+p%n];return(a(i,j)*(1-s(f))+a(i+1,j)*s(f))*(1-s(h))+(a(i,j+1)*(1-s(f))+a(i+1,j+1)*s(f))*s(h)}},A=soft(6),B=soft(16),C=soft(48);
for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4,r=rn();/* 红：颗粒；绿：大块深浅；蓝：细的粗糙 */I.data[i]=clamp(118+(r-.5)*110+(r>.965?70:r<.03?-60:0),0,255);I.data[i+1]=(A(x,y)*.55+B(x,y)*.45)*255;I.data[i+2]=(C(x,y)*.6+rn()*.4)*255;I.data[i+3]=255}g.putImageData(I,0,0);
const T=new U.CanvasTexture(cv);T.wrapS=T.wrapT=U.RepeatWrapping;T.anisotropy=8;const gU=window.__gU||{},UN={hK:K,hT:{value:T},hG:gU.tG||{value:null},hR:gU.d||{value:0}};
const on=m=>{if(!m||m._hd||!m.isMeshLambertMaterial||m.transparent)return;m._hd=1;const p=m.onBeforeCompile,ck=m.customProgramCacheKey.call(m);let h=5381;for(let i=0;i<ck.length;i++)h=(h*33^ck.charCodeAt(i))|0;const key='hd-'+(m.map?1:0)+h;m.onBeforeCompile=function(s,r){p&&p.call(this,s,r);Object.assign(s.uniforms,UN);
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vHd;').replace('#include <project_vertex>',`#include <project_vertex>
{vec4 hq=vec4(transformed,1.);
#ifdef USE_INSTANCING
hq=instanceMatrix*hq;
#endif
vHd=(modelMatrix*hq).xyz;}`);
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vHd;uniform float hK,hR;uniform sampler2D hT,hG;').replace('#include <color_fragment>',`#include <color_fragment>
if(hK>0.){vec3 c=diffuseColor.rgb,hx=dFdx(vHd),hy=dFdy(vHd),n=normalize(cross(hx,hy));float lu=dot(c,vec3(.3,.59,.11));
if(abs(n.y)>.75){vec2 p=vHd.xz;float gr=smoothstep(.04,.14,c.g-max(c.r,c.b)),md=texture2D(hT,p/23.).g-.5,dk=1.-smoothstep(.42,.6,lu);
 float a=(texture2D(hT,p/3.1).r-.46)*mix(.16,.5,dk)+md*mix(.10,.16,dk);
 /* 浅色的铺地：小砖缝 */vec2 q=p/vec2(.6,.3);q.x+=.5*mod(floor(q.y),2.);vec2 f=abs(fract(q)-.5),w=fwidth(p)/vec2(.6,.3);float ln=max(smoothstep(.5-.03-w.x,.5-.02,f.x),smoothstep(.5-.06-w.y,.5-.04,f.y))*(1.-smoothstep(.10,.32,max(w.x,w.y)));
 #ifndef USE_MAP
 a-=ln*.11*(1.-dk)*step(.5,lu);
 #endif
 c*=1.+a*(1.-gr);
 if(gr>.01&&hR>.5){vec3 t=texture2D(hG,p/13.).rgb/vec3(.467,.659,.13),t2=texture2D(hG,vec2(p.y,-p.x)/47.).rgb/vec3(.467,.659,.13);t=mix(t,t2,.35);t=mix(vec3(dot(t,vec3(.33))),t,.35);c=mix(c,c*vec3(.86,.88,.80)*t*(1.+md*.3),gr);}
}else{vec2 q=abs(n.x)>abs(n.z)?vHd.zy:vHd.xy;float b=(texture2D(hT,q/2.7).b-.5)*.16+(texture2D(hT,q/vec2(9.,31.)).g-.5)*.13;c*=1.+b;}
diffuseColor.rgb=c;}`)};m.customProgramCacheKey=()=>key;m.needsUpdate=true};
/* 会动的（车、人）不加，不然花纹会在身上滑 */const scan=()=>{on(window.__cnMat);for(const k of['pad','lot'])if(pools[k])on(pools[k].m.material);const walk=o=>{if(heliM.includes(o)||planeM.includes(o))return;if(o.isMesh&&!o.isInstancedMesh){const m=o.material;if(Array.isArray(m))m.forEach(on);else if(m!==window.__groundMat)on(m)}for(const c of o.children)walk(c)};walk(scene)};
let t0=0;const tk=NC.tick;NC.tick=now=>{tk(now);if(now-t0>1200){t0=now;try{scan()}catch(e){}}}}
