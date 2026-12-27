 window.__wU={wL:{value:1},wMix:{value:.3},wSh:{value:new THREE.Color('#5c8f7c')},wDp:{value:new THREE.Color('#134e63')},wHor:{value:new THREE.Color('#cfe3ef')},wTop:{value:new THREE.Color('#5d9fd6')},wSun:{value:new THREE.Vector3(.5,.8,.3)}};
 const gU=window.__gU={o:{value:new THREE.Vector2()},c:{value:new THREE.Vector2()},a:{value:0},r:{value:0},m:{value:.3},band:{value:.25},ct:{value:0},d:{value:0},fl:{value:1},sl:{value:1e4},tn:{value:new THREE.Vector3(1,1,1)},tG:{value:null},tF:{value:null},tS:{value:null},tR:{value:null},mS:{value:new THREE.Vector3(1,1,1)},dry:{value:0},sun:{value:new THREE.Vector3(.5,.8,.3)}};
 const gmat=new THREE.MeshLambertMaterial({vertexColors:true,map:gtex});gmat.onBeforeCompile=s=>{for(const k in gU)s.uniforms['g_'+k]=gU[k];s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vGw;varying float vGn;varying vec2 vGh;').replace('#include <begin_vertex>','#include <begin_vertex>\nvGw=position;vGn=normal.y;vGh=normal.xz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vGw;varying float vGn;uniform vec2 g_o,g_c;uniform float g_a,g_r,g_m,g_band,g_ct,g_d,g_fl,g_sl,g_dry;uniform vec3 g_sun;varying vec2 vGh;uniform vec3 g_tn,g_mS;uniform sampler2D g_tG,g_tF,g_tS,g_tR;
float gln(vec2 p,float s,float k){vec2 q=p/s,f=abs(fract(q-.5)-.5)*s,d=fwidth(p);vec2 l=1.-smoothstep(d*k*.5,d*(k*.5+1.),f);return max(l.x,l.y);}`).replace('#include <color_fragment>',`#include <color_fragment>
if(g_d>.5){/* 真实地面：草、野花、沙土或雪、岩石。只取图片的纹理，颜色还跟着地图走 */
vec3 c=vColor;c.g-=max(0.,c.g-c.r-.22)*.75;vec2 p=vGw.xz;float gw=smoothstep(-.03,.05,c.g-c.r);
vec3 a=texture2D(g_tG,p/17.).rgb/vec3(.467,.659,.13),b=texture2D(g_tG,vec2(p.y,-p.x)/61.+.37).rgb/vec3(.467,.659,.13);a=mix(a,b,.42);a=mix(vec3(dot(a,vec3(.33))),a,.5);/* 凑近了再加一层细草 */{float fw=max(fwidth(p.x),fwidth(p.y)),nk=1.-smoothstep(.02,.075,fw);if(nk>0.){vec3 e=texture2D(g_tG,vec2(p.x*.83+p.y*.55,p.y*.83-p.x*.55)/5.3).rgb;a*=mix(1.,dot(e,vec3(.33))/.419,.62*nk);}}
float n1=sin(p.x*.031+sin(p.y*.023)*1.7)+sin(p.y*.037+sin(p.x*.019)*2.1)+.5*sin((p.x+p.y)*.09),fm=smoothstep(.75,1.35,n1)*g_fl*gw;
vec4 f=texture2D(g_tF,p/15.);vec3 fr=f.rgb/vec3(.467,.634,.14);float fk=smoothstep(.02,.16,f.b-.16+max(0.,f.r-f.g)*.8);/* 花瓣用本来的颜色 */
vec3 s=texture2D(g_tS,p/19.).rgb/g_mS;s=mix(vec3(1.),s,1.15);
vec3 g=c*g_tn*a;g=mix(g,mix(c*mix(vec3(dot(fr,vec3(.33))),fr,.5),f.rgb,fk),fm);
vec3 sc=c;float dn=0.;
if(g_dry>0.){/* 干旱地图：自己的一套颜色，沙、红土、干草 */float lu=clamp(dot(c,vec3(.3,.59,.11))/.60,.6,1.15);float m1=smoothstep(-1.1,1.1,n1),m2=smoothstep(-.9,.9,sin(p.x*.0113+1.7*sin(p.y*.0071))+sin(p.y*.0131-p.x*.006));
 vec3 A=g_dry>1.5?vec3(.70,.55,.38):vec3(.58,.44,.31),B=g_dry>1.5?vec3(.60,.45,.31):vec3(.50,.36,.25),D=g_dry>1.5?vec3(.60,.50,.32):vec3(.47,.42,.25);
 sc=mix(mix(A,B,m2),D,(1.-m1)*(g_dry>1.5?.25:.55))*lu;sc=mix(sc,g_dry>1.5?vec3(.55,.33,.21):vec3(.46,.26,.17),smoothstep(.985,.93,vGn)*.75);
 g=mix(vec3(.31,.39,.16),vec3(.43,.46,.22),m1)*mix(vec3(1.),a,.9)*clamp(lu*1.05,.7,1.1);gw=smoothstep(.0,.14,c.g-c.r);
 /* 沙丘和风吹的沙纹 */float w1=p.x*.62+p.y*.78+9.*sin(p.x*.021)+7.*sin(p.y*.027+1.);float d1=sin(w1*.115+1.2*sin(p.y*.017)+1.4*n1)*(g_dry>1.5?1.:.4)*(.45+.55*m1)*(1.-.55*smoothstep(.6,3.,fwidth(p.x)+fwidth(p.y))),d2=sin(w1*1.9+2.*sin(p.x*.11));dn=(d1*.10+d2*.035*(1.-smoothstep(.25,1.1,fwidth(w1)*1.9)))*(1.-gw)*smoothstep(.90,.97,vGn);}
vec3 col=mix(sc*s,g,gw);
float rk=g_dry>0.?smoothstep(.945,.87,vGn+.05*(s.g-1.)):smoothstep(.90,.74,vGn+.05*(a.g-1.));vec2 q=abs(vGh.x)>abs(vGh.y)?vec2(p.y,vGw.y):vec2(p.x,vGw.y);
if(g_d>.5){vec3 t=texture2D(g_tR,q/21.).rgb/vec3(.59,.568,.515);vec3 rc=mix(c,vec3(.50,.485,.45),gw*.85)*mix(vec3(1.),t,.9);if(g_dry>0.){/* 一层一层的红石头 */float y=vGw.y+1.6*sin(p.x*.019+sin(p.y*.015)*2.)+.7*sin(p.y*.07)+(t.g-1.)*1.3,l1=sin(y*.55+.4*sin(y*.21)),l2=sin(y*1.55+1.);
 vec3 r1=mix(vec3(.46,.25,.17),vec3(.60,.36,.24),smoothstep(-.25,.2,l1));r1=mix(r1,vec3(.70,.54,.38),smoothstep(.72,.9,l1)*.8);r1*=1.+.14*l2*(1.-smoothstep(.8,3.,fwidth(y)));rc=r1*mix(vec3(1.),t,.95);}
 col=mix(col,rc,rk);}
/* 起伏：把坡度放大一点来算明暗，向阳亮、背阴暗 */{vec3 N1=normalize(vec3(vGh.x*2.6,max(vGn,.05),vGh.y*2.6));float h0=clamp(dot(N1,g_sun)/max(g_sun.y,.2),0.,1.6);col*=clamp(mix(1.,h0,g_dry>0.?.46:.55),.70,1.16)*(1.+dn);}
float sw=smoothstep(0.,14.,vGw.y-g_sl+n1*5.+(a.g-1.)*14.)*smoothstep(.66,.88,vGn+.16*(a.g-1.));col=mix(col,vec3(.70,.74,.80)*mix(vec3(1.),a.ggg,.22),sw*.96);
diffuseColor.rgb=col;}
else {/* 陡坡上一层一层的石头 */float st=smoothstep(.93,.72,vGn);if(st>.01){float y=vGw.y+1.8*sin(vGw.x*.021+sin(vGw.z*.017)*2.)+.8*sin(vGw.z*.06);float b=sin(y*.62)*.5+sin(y*1.7+1.3)*.32+sin(y*4.1)*.18;b*=1.-smoothstep(.6,2.6,fwidth(y));diffuseColor.rgb*=1.+st*b*(.1+.22*g_band);diffuseColor.r*=1.+st*b*.08*g_band;}}`).replace('#include <dithering_fragment>',`#include <dithering_fragment>
if(g_ct>0.){/* 等高线：细线 3 米一条，粗线 15 米一条；平地上不画 */float sl=sqrt(max(0.,1.-vGn*vGn))/max(vGn,.05),w=fwidth(vGw.y),a1=1.-smoothstep(w*.6,w*1.6,abs(fract(vGw.y/3.-.5)-.5)*3.),a2=1.-smoothstep(w*1.1,w*2.2,abs(fract(vGw.y/15.-.5)-.5)*15.);float k=max(a1*.34*(1.-smoothstep(.8,1.8,w)),a2*.62)*smoothstep(.025,.07,sl);gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.33,.16,.05),k);}
if(g_r>0.){vec2 v=vGw.xz-g_o;float C=cos(g_a),S=sin(g_a);vec2 p=vec2(v.x*C+v.y*S,-v.x*S+v.y*C);float fa=1.-smoothstep(g_r*.55,g_r,length(vGw.xz-g_c));float k=max(gln(p,10.,.5)*.27*(1.-smoothstep(.5,1.4,g_m)),gln(p,50.,1.)*.5)*fa;gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.),k);}`)};
 window.__groundMat=gmat;for(const q of CH){q.m=new THREE.Mesh(cgeo(q,3),gmat);q.m.receiveShadow=true;q.m.matrixAutoUpdate=false;scene.add(q.m)}window.__theme('temp');
 /* 每一帧按离镜头多远换粗细 */const LK=()=>window.__loK||1;window.__gch=CH;window.__glod=p=>{if(fullP)fullP--;for(const q of CH){const d=Math.max(0,Math.hypot(p.x-q.x,p.z-q.z,(p.y-(q.hi||0))*.9)-420)/LK(),l0=d<420?0:d<1100?1:d<2300?2:3,l=q.rd||q.wt?(l0<2?0:1):l0;/* 有路的地方一直用细的，不然远看地会盖住路 */if(l!==q.lo){q.lo=l;q.m.geometry=cgeo(q,l)}}};
