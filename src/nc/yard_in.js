/* ================= 整院：一户一户放，沿街一拖一排 ================= */
{const NC=window.__nc,X=NC.tX,say=NC.tSay,hyp=Math.hypot,U=THREE,VK=NC.VK,D=window.__cnD;
/* [编号, 名字, 墙, 门, 正房, 宽, 深, 偏房1, 偏房2, 地面, 零碎] ；正房靠里，门在街边 */
const A=[
['a1','红砖小院','hong','x_vtie','x_vs3j',14,17,'x_vzf','','ni','x_vsg x_vch x_tf0'],
['a2','红砖三间带偏房','hong','x_vml','x_vsf',18,20,'x_vpf','x_vzf','ni','x_vsg x_vyb x_ta0 x_vjw'],
['a3','红砖五间大院','hong','x_vml','x_vs5j',22,24,'x_vpf','x_vzf','ni','x_vyb x_vch x_tg1 x_vym x_vsm'],
['a4','红砖院（水泥地）','hong','x_vtie','x_vs3j',14,18,'x_vcg','','sn','x_vsg x_vly x_vzhuo'],
['a5','红砖二层小楼','hong','x_vtie','x_v2h',16,18,'x_vzf','','sn','x_vly x_vjc'],
['a6','矮墙小院','ai','x_men','x_vs3j',14,17,'x_vzf','','ni','x_vsg x_tg6 x_vjw'],
['b1','土墙小院','tuq','x_vtm','x_vtf',15,18,'x_vpt','','ni','x_vsm x_vch x_tg1'],
['b2','土墙大院','tuq','x_vtm','x_v5t',20,22,'x_vpt','x_vzf','ni','x_vsm x_vym x_vch x_vzj'],
['b3','土坯老院','tuq','x_vtm','x_vtf',14,16,'x_vzf','','ni','x_vsg x_duo x_vjw'],
['b4','茅草房院','li','','x_vcao',13,16,'x_vzf','','ni','x_vjw x_vch x_tf0'],
['b5','土墙砖房','tuq','x_vml','x_vs3j',15,18,'x_vpt','','ni','x_vsg x_vym x_tg6'],
['c1','青砖院','qing','x_vml','x_vqf',17,20,'x_vpf','','zd','x_vyb x_vsg x_tf2'],
['c2','青砖大院','qing','x_vml','x_vqf',20,24,'x_vpf','x_vzf','zd','x_vyb x_vzhuo x_tg1'],
['c3','四合院','','','x_vsihe',24,26,'','','',''],
['d1','白墙瓦房院','bai','x_vtie','x_vhf',18,19,'x_vzf','','sn','x_vly x_tf2 x_vsg'],
['d2','白墙红瓦平房','bai','x_vtie','x_vhw',18,18,'x_vcg','','sn','x_vjc x_tg7'],
['d3','蓝瓦平房院','bai','x_vtie','x_vlan',18,18,'x_vcg','','sn','x_vslc x_vly'],
['d4','白墙二层小楼','bai','x_vtie','x_v2l',16,18,'','','sn','x_vjc x_tf7'],
['d5','灰瓦小楼院','bai','x_vml','x_v2w',19,19,'x_vpf','','zd','x_vzhuo x_tf2'],
['d6','欧式小洋楼','bai','x_vtie','r_yang',16,20,'','','sn','x_vjc x_jht x_tf4'],
['e1','平顶房小院','hong','x_vtie','x_vph',14,17,'x_vzf','','sn','x_vly x_vsg'],
['e2','平顶房大院','hong','x_vtie','x_vph',18,20,'x_vcg','x_vzf','sn','x_vtl x_vym x_tg6'],
['f1','窑洞院','tuq','x_vtm','x_vyd',20,22,'x_vzf','','ni','x_vsm x_vch x_ta0'],
['f2','窑洞小院','li','','x_vyd',19,18,'','','ni','x_vsm x_vjw x_tg6'],
['g1','石头房院','ai','x_men','x_vsz',14,17,'x_vzf','','ni','x_vsg x_vch x_tg1'],
['g2','木头房院（东北）','li','','x_vmu',14,18,'x_vcg','','ni','x_vch x_vym x_tp1'],
['g3','吊脚楼人家','li','','x_vdj',14,17,'','','caod','x_vjw x_tg3'],
['g4','徽州人家','bai','x_vml','r_hui',17,20,'','','zd','x_vsg x_tf2'],
['g5','闽南古厝','hong','x_vtie','x_vmn',18,18,'','','zd','x_vsg x_vzhuo'],
['g6','蒙古包营地','li','','x_vmgb',16,16,'','','caod','x_ayang x_ayang x_ama'],
['g7','藏式院子','qing','x_vtm','x_vzang',16,20,'','','ni','x_vsg x_aniu'],
['h1','养羊的人家','hong','x_vtie','x_vs3j',20,20,'x_vyj','x_vzf','ni','x_ayang x_ayang x_duo x_agou'],
['h2','养牛的人家','tuq','x_vtm','x_vtf',20,20,'x_peng','x_vzf','ni','x_aniu x_duo x_agou'],
['h3','养猪的人家','hong','x_vtie','x_vs3j',18,20,'x_vzj','x_vzf','ni','x_aji x_aji2 x_vch'],
['h4','有拖拉机的院子','hong','x_vtie','x_vph',20,20,'x_vchp','x_vzf','sn','x_vtl x_vzh x_vtu'],
['h5','开小卖部的人家','hong','','x_xmb',12,16,'x_vzf','','sn','x_vly x_vsg'],
['i1','没人住的老院','tuq','','x_vtf',14,17,'','','caod','x_tg6 x_vs7 x_vs8 x_vzh'],
['i2','荒了的砖院','ai','','x_vs3j',14,17,'','','caod','x_ta3 x_vs7 x_vs8'],
['i3','正在盖的新房','ai','','x_v2h',16,18,'','','ls','x_vzh x_vzh x_vtu x_vtl'],
['i4','空院子','hong','x_vtie','',14,17,'','','ni',''],
['i5','菜园子','li','x_men','',14,16,'','','cai','x_vcao2']];
/* 大院：[编号, 名字, 墙, 宽, 深, 地面, [[样子,x,z,朝向,层数,招牌],…]] */
const B2=[
['s1','村小学','hong',46,42,'ni',[['x_vxx',0,14,0],['x_vxx',-16,-2,-90],['x_vtie',0,-21,0],['x_jqg',4,0,0],['x_vlq',12,-4,0],['x_tg4',-20,-17,0],['x_tg4',20,18,0]]],
['s2','镇上中学','bai',74,64,'sn',[['x_xiao',0,22,0,4,'第一中学'],['x_xiao',-22,-4,-90,3],['x_vtie',0,-32,0],['x_jqg',0,6,0],['x_vlq',20,-4,0],['x_vjs',26,-26,0],['x_tg3',-30,-26,0],['x_tg3',30,26,0]]],
['s3','幼儿园','li',28,28,'caod',[['x_vyey',0,7,0,0,'小太阳幼儿园'],['x_jqs',-7,-6,0],['x_vqq',6,-6,0],['x_vtie',0,-14,0],['x_tf0',10,-10,0]]],
['s4','卫生院','bai',36,34,'sn',[['x_zwy',0,8,0,3,'镇卫生院'],['x_vtie',0,-17,0],['x_jht',-8,-6,0],['x_jht',8,-6,0],['x_jmb',12,-10,90],['x_tf2',-14,-12,0]]],
['s5','镇政府大院','hong',52,48,'sn',[['x_zzf',0,14,0,4,'镇人民政府'],['x_vtie',0,-24,0],['x_jqg',0,-6,0],['x_jht',-8,-6,0],['x_jht',8,-6,0],['x_tp3',-20,-16,0],['x_tp3',20,-16,0],['x_vjc',18,2,0]]],
['s6','村委会大院','hong',32,32,'sn',[['x_wei',0,9,0,2,'村民委员会'],['x_vtie',0,-16,0],['x_jqg',0,-3,0],['x_vjs',-9,-8,0],['x_vxcl',10,-10,0],['x_jlb',12,2,0]]],
['j1','家属院（三栋）','hong',66,78,'sn',[['h_brk',-14,24,0],['h_brk',14,24,0],['h_brk',-14,0,0],['h_brk',14,0,0],['h_brk',-14,-24,0],['h_brk',14,-24,0],['x_vtie',0,-39,0],['x_vjs',26,-34,0],['x_tg2',0,12,0],['x_tg2',0,-12,0],['x_jzx',5,-32,0]]],
['j2','筒子楼大院','hong',50,48,'sn',[['x_ztl',0,14,0,4],['x_ztl',0,-6,0,4],['x_vtie',0,-24,0],['x_vgc',-19,-18,0],['x_vly',10,4,0],['x_vly',-10,4,0],['x_tg1',18,-17,0]]],
['j3','新式小区','bai',92,92,'caod',[['h_xg11',-24,28,0],['h_xg11',24,28,0],['h_xg11b',-24,-4,0],['h_xg11b',24,-4,0],['h_t18',0,12,0],['x_jpq',0,-20,0],['x_vtie',0,-46,0],['x_jqs',-26,-32,0],['x_vjs',26,-32,0],['x_tg3',-10,-34,0],['x_tg3',10,-34,0],['x_tf0',-38,12,0],['x_tf0',38,12,0]]],
['k1','老厂子','hong',84,66,'sn',[['i_ju',-24,16,0],['i_ju',10,16,0],['i_lan',-24,-12,0],['x_yan',34,20,0],['x_shuita',34,0,0],['x_zsd',26,-20,0],['x_vtie',0,-33,0],['x_jhc',4,-14,0],['x_tg4',-36,-28,0]]],
['k2','粮站大院','hong',60,56,'sn',[['x_zls',-8,14,0],['x_liang',20,16,0],['x_liang',20,4,0],['x_zpc',-16,-14,0,2],['x_vtie',4,-28,0],['x_jhc',8,-8,30]]],
['k3','养殖场','ai',56,44,'ni',[['x_vyj',-18,12,0],['x_vyj',-8,12,0],['x_peng',6,12,0],['x_vzj',20,12,0],['x_vs3j',-16,-10,0],['x_duo',12,-8,0],['x_duo',18,-6,0],['x_vtie',0,-22,0],['x_ayang',2,0,0],['x_ayang',4,2,0],['x_aniu',10,0,0],['x_agou',-4,-10,0]]],
['m1','庙院','hong',30,36,'zd',[['x_vdd',0,8,0],['x_paifang',0,-18,0,0,'古寺'],['x_vssz',-5,-8,0],['x_vssz',5,-8,0],['x_tp3',-11,-10,0],['x_tp3',11,-10,0]]],
['m2','祠堂大院','qing',26,30,'zd',[['x_citang',0,6,0],['x_vml',0,-15,0],['x_vssz',-4,-9,0],['x_vssz',4,-9,0],['x_tg1',-9,-8,0]]],
['m3','赶集的场子','',46,30,'ni',[['x_zdp',0,7,0],['x_jcai',-14,-8,0],['x_jsg',-9,-8,0],['x_jxc',-4,-8,0],['x_jbh',1,-8,0],['x_jsk',6,-8,0],['x_jcai',11,-8,0],['x_vslc',16,-8,0],['x_aren',-6,-12,0],['x_aren',5,-12,0]]],
['m4','小广场','',40,32,'zd',[['x_xitai',0,9,0],['x_vjs',-13,-8,0],['x_vjs',13,-8,0],['x_jyz',-5,-10,0],['x_jyz',5,-10,0],['x_tg2',-17,10,0],['x_tg2',17,10,0],['x_jlb',12,12,0],['x_aqi',-8,0,0]]]];
const L=[...A.map(q=>({id:q[0],n:q[1],w:q[2],g:q[3],m:q[4],W:q[5],D:q[6],s1:q[7],s2:q[8],gd:q[9],ex:q[10]?q[10].split(' '):[]})),...B2.map(q=>({id:q[0],n:q[1],w:q[2],W:q[3],D:q[4],gd:q[5],o:q[6],big:1}))],M=new Map(L.map(q=>[q.id,q]));
const rnd=s=>{let a=(s*2654435761>>>0)||1;return()=>((a=(Math.imul(a^(a>>>15),2246822519)+0x6d2b79f5)>>>0)/4294967296)};
/* 一座院子里都有什么：[样子, x, z, 转多少, 层数, 招牌, 颜色] */
const TINT=['','','','#fff2e2','#f4e6d6','#ffe9dc'];
const plan=(q,seed)=>{const r=rnd(seed+7),O=[],W=q.W,Dp=q.D;if(q.o){for(const[k,x,z,a,fl,sg]of q.o)if(D[k])O.push([k,x,z,(a||0)*Math.PI/180,fl||0,sg||(NC.bk.INFO.get(k)||[])[2]||'']);return{O,gx:0}}
 const fl=seed?r()<.5?-1:1:1,sz=k=>[D[k][0],D[k][1]],tn=seed?TINT[r()*TINT.length|0]:'';let back=Dp/2;if(q.m){const[w,d]=sz(q.m);const x=fl*Math.min(0,-(W-w)/2+.4)*(q.s1&&W-w>3?.55:0);O.push([q.m,x,q.w?Dp/2-d/2-.2:0,0,0,(NC.bk.INFO.get(q.m)||[])[2]||'',tn]);back=Dp/2-d-.6}
 const front=-Dp/2;let zl=back,zr=back;const side=(k,s)=>{if(!k||!D[k])return;const[w,d]=sz(k),z=(s<0?zl:zr)-w/2-.3;if(z-w/2<front+2)return;O.push([k,s*(W/2-d/2-.25),z,s<0?-Math.PI/2:Math.PI/2,0,'',tn]);if(s<0)zl=z-w/2;else zr=z-w/2};side(q.s1,-fl);side(q.s2,fl);
 let gx=0;if(q.g){const[gw]=sz(q.g),room=W/2-gw/2-1.2;gx=q.m&&W>16?(seed?[0,0,fl*room*.8,-fl*room*.5][r()*4|0]:0):seed?(r()<.5?0:fl*room*.7):0;O.push([q.g,gx,front,0])}
 /* 零碎放在空着的地方：贴着两边、避开进门那条道 */const occ=[...O],free=(x,z,w,d)=>{if(Math.abs(x)>W/2-w/2-.5||z<front+d/2+.6||z>Dp/2-d/2-.4)return false;if(Math.abs(x-gx)<w/2+1.3&&z<front+Dp*.55&&w<4.5&&q.g)return false;for(const[k,a,b,t]of occ){const[p,s]=sz(k),sw=Math.abs(Math.sin(t))>.7,pw=sw?s:p,ps=sw?p:s;if(Math.abs(a-x)<(pw+w)/2+.25&&Math.abs(b-z)<(ps+d)/2+.25)return false}return true};
 for(const k of q.ex){if(!D[k]||seed&&r()<.18)continue;let[w,d]=sz(k);if(/^x_[tv]s?/.test(k)&&NC.bk.TREE.has(k))w=d=2.4;for(let t=0;t<26;t++){const s=t%2?1:-1,x=t<16?s*(W/2-w/2-.6-r()*1.2):(r()-.5)*(W-w-2),z=front+d/2+.8+r()*(Dp-d-2);if(free(x,z,w,d)){const a=k==='x_vyb'?0:NC.bk.TREE.has(k)||/^x_a/.test(k)?r()*6:w>d*1.4&&t<16?(s<0?-Math.PI/2:Math.PI/2):0,sw=Math.abs(Math.sin(a))>.7&&!NC.bk.TREE.has(k);if(sw&&!free(x,z,d,w))continue;const e=[k,sw?s*(W/2-d/2-.5):x,z,a];O.push(e);occ.push(e);break}}}
 /* 影壁：正对着门 */const yb=O.find(o=>o[0]==='x_vyb');if(yb){yb[1]=gx;yb[2]=front+4.6}return{O,gx}};
const loc=(c,a,x,z)=>({x:c.x+x*Math.cos(a)+z*Math.sin(a),z:c.z-x*Math.sin(a)+z*Math.cos(a)}),fx=v=>+v.toFixed(2);
const make=(id,seed,c,a)=>{const q=M.get(id),P=plan(q,seed),W=q.W/2,H=q.D/2,v=[],rect=(m)=>[[-W+m,-H+m],[W-m,-H+m],[W-m,H-m],[-W+m,H-m]].flatMap(([x,z])=>{const o=loc(c,a,x,z);return[fx(o.x),fx(o.z)]});if(q.w)v.push({k:q.w,p:rect(0),c:1,y:id+'.'+seed});if(q.gd&&(q.gd!=='ni'||!q.w)&&VK[q.gd])v.push({k:q.gd,p:rect(q.w?.2:0),c:1,...(q.w?{}:{y:id+'.'+seed})});const b=P.O.map(([k,x,z,t,fl,sg,cl])=>{const o=loc(c,a,x,z);return NC.bkMake(k,{cl:cl||'',fl:fl||0,sg:sg||''},o.x,o.z,a+t)});return{v,b}};
NC.yard={L,M,make,plan};
/* —— 小图 —— */NC.yardShot=id=>{const q=M.get(id),g=new U.Group(),P=plan(q,0),WC={hong:'#b8604a',tuq:'#c49d6c',qing:'#8a9093',bai:'#f2efe6',li:'#9a7a50',ai:'#b8604a'},GC={ni:'#c0a078',sn:'#cfccc3',zd:'#a9705a',caod:'#6f9a48',cai:'#7d8a42',ls:'#cbb58a'};const fl=new U.Mesh(new U.PlaneGeometry(q.W,q.D).rotateX(-Math.PI/2),new U.MeshLambertMaterial({color:GC[q.gd]||'#b9b4a6'}));fl.position.y=.03;g.add(fl);let mh=4;for(const[k,x,z,t]of P.O){if(NC.bk.TREE.has(k)){const m=new U.Mesh(new U.IcosahedronGeometry(1.8,1),new U.MeshLambertMaterial({color:/tf0|tf4/.test(k)?'#e8a0b8':/^x_ta/.test(k)?'#e0a030':'#5f8f40'}));m.position.set(x,3.6,z);g.add(m);const s=new U.Mesh(new U.CylinderGeometry(.16,.2,2.4,6),new U.MeshLambertMaterial({color:'#6b5038'}));s.position.set(x,1.2,z);g.add(s);continue}const K=KM[__cnGet(k)];if(!K||!K.geo)continue;const m=new U.Mesh(K.geo,window.__cnMat);m.position.set(x,.04,z);m.rotation.y=t;g.add(m);if(K.h<20)mh=Math.max(mh,K.h)}if(q.w){const h=VK[q.w].h,m=new U.MeshLambertMaterial({color:WC[q.w]}),gp=P.O.find(o=>NC.vGate.has(o[0])),gw=gp?D[gp[0]][0]-.6:q.g===''?3:0,bx=(x,z,w,d)=>{const o=new U.Mesh(new U.BoxGeometry(w,h,d),m);o.position.set(x,h/2,z);g.add(o)};bx(0,q.D/2,q.W,.35);bx(-q.W/2,0,.35,q.D);bx(q.W/2,0,.35,q.D);const x0=gp?gp[1]:0;bx((-q.W/2+x0-gw/2)/2,-q.D/2,x0-gw/2+q.W/2,.35);bx((q.W/2+x0+gw/2)/2,-q.D/2,q.W/2-x0-gw/2,.35)}const u=NC.bk.shot('Y'+id,{g,h:mh,w:q.W*.92,d:q.D*.92});g.traverse(o=>{if(o.isMesh&&o.material!==window.__cnMat){o.geometry.dispose();o.material.dispose()}});return u};
/* —— 放：点一下一户，拖一下一排 —— */
const near=(p,r)=>NC.bkRoad(p,r);
/* 门朝路；离路近就让院墙正好贴着路边 */const pose=(q,p,snap)=>{const r=near(p,70);if(!r)return{c:p,a:cam.yaw+Math.PI,no:1};let dx,dz;{const t=r.v?{x:r.v.dx,z:r.v.dz}:XR.at(r.q,r.s).d,l=hyp(t.x,t.z)||1;dx=t.x/l;dz=t.z/l}let nx=-dz,nz=dx;if((p.x-r.x)*nx+(p.z-r.z)*nz<0){nx=-nx;nz=-nz}const a=Math.atan2(nx,nz),want=(r.w||3)+(r.v?.9:4)+q.D/2,cur=(p.x-r.x)*nx+(p.z-r.z)*nz;if(snap!==0&&cur<want+q.D*.55)return{c:{x:r.x+nx*want+((p.x-r.x)*dx+(p.z-r.z)*dz)*dx,z:r.z+nz*want+((p.x-r.x)*dx+(p.z-r.z)*dz)*dz},a,dx,dz};return{c:p,a,dx,dz}};
const bad=(q,c,a,no)=>{const W=q.W/2,H=q.D/2;for(let i=0;i<=4;i++)for(let j=0;j<=4;j++){const p=loc(c,a,(-1+i/2)*W*.94,(-1+j/2)*H*.94);if(!net.inBounds(p))return'出了你的地';const y=NC.vil.yard(p);if(y&&y.q!==no)return'那里已经有院子了';if(!city.roadClear(p,-.8))return'压到马路了';if(SIM.WAT.own&&SIM.WAT.own(p.x,p.z)>0)return'在水里'}for(const o of city.bld.values())if(!o.lo2&&Math.abs(o.x-c.x)<q.D+20&&Math.abs(o.z-c.z)<q.D+20){const dx=o.x-c.x,dz=o.z-c.z,x=dx*Math.cos(a)-dz*Math.sin(a),z=dx*Math.sin(a)+dz*Math.cos(a);if(Math.abs(x)<W+Math.min(o.W,o.D)*.3&&Math.abs(z)<H+Math.min(o.W,o.D)*.3&&!(no&&no._in&&no._in.has(o)))return'碰到别的房子'}return null};
const put=(S,sel)=>{/* S:[[id,seed,c,a]…] */const V=[],N=[];pushUndo(1);const u=undoStack[undoStack.length-1];u.nb=city.bid;for(const[id,sd,c,a]of S){const o=make(id,sd,c,a);V.push(...o.v);for(const b of o.b){NC.bkPut(b);N.push(b)}}let cost=0;for(const b of N)cost+=NC.bkPrice(b.lk);if(!(city.hm||city.sb))city.money-=cost;city.vil=[...(city.vil||[]),...V];u.d=u.m-city.money;fin();try{sfx('place',true)}catch(e){}return V.length?V[V.length-(S.length?make(S[S.length-1][0],S[S.length-1][1],S[S.length-1][2],S[S.length-1][3]).v.length:0)]:null};
const fin=()=>{city.occupy();city.alloc();city.stats();updateTrees();drawCity();saveSoon();hud()};
const angOf=w=>Math.atan2(-(w.p[3]-w.p[1]),w.p[2]-w.p[0]),cen=w=>({x:(w.p[0]+w.p[4])/2,z:(w.p[1]+w.p[5])/2});
/* 换个样子：原地重放一座 */const swap=(w,id,sd)=>{const G=NC.vGroup(w),q=M.get(id),c0=cen(w),a=angOf(w),fr={x:(w.p[0]+w.p[2])/2,z:(w.p[1]+w.p[3])/2},c=loc(fr,a,0,q.D/2),ob=new Set(G.b);w._in=ob;const e=bad(q,c,a,w);if(e){toast('这种放不下：'+e,true);return null}pushUndo(1);const u=undoStack[undoStack.length-1];u.nb=city.bid;u.d=0;for(const b of G.b)city.bld.delete(b.id);const o=make(id,sd,c,a);for(const b of o.b)NC.bkPut(b);const s=new Set(G.v);city.vil=[...city.vil.filter(x=>!s.has(x)),...o.v];fin();return o.v[0]};NC.yardSwap=swap;
X.yd=()=>{let id=NC.yardK||'a2',mix=0,P=null,B=null,S=null,sd=1+Math.random()*1e5|0,DR=null;const same=()=>{/* 混着来：同一类里轮着放 */const c=id[0];return M.get(id).big?[id]:L.filter(q=>q.id[0]===c&&!q.big&&Math.abs(q.W-M.get(id).W)<=4).map(q=>q.id)};
 const ui=t=>{const q=M.get(id),s=S&&S.y?M.get(S.y.split('.')[0]):null;say(t||(S?`<b>${s?s.n:'院子'}</b> 按住能挪`:`<b>${q.n}</b> 点一下放一户，沿着街拖就是一排`),S?`<i class="sg"><button data-b="pv" aria-label="上一种">‹</button><button data-b="vr">换个样</button><button data-b="nx" aria-label="下一种">›</button></i><button data-b="tn">转</button><button data-b="cp">复制</button><button data-b="ed">改里面</button><button data-b="d">拆掉</button>`:`<i class="sg"><button data-b="m0" class="${mix?'':'on'}">一种样子</button><button data-b="m1" class="${mix?'on':''}">混着来</button></i>`)};
 const box=(c,a,q,bd)=>{const W=q.W/2,H=q.D/2;return[[-W,-H],[W,-H],[W,H],[-W,H]].map(([x,z])=>loc(c,a,x,z))},segs=P=>P.map((p,i)=>Bz.straight(p,P[(i+1)%4]));
 const line=()=>{/* 从 P 到 B 一排：先看靠着哪条路 */const q=M.get(id),K=mix?same():[id],a0=pose(q,P),O=[];let ux=a0.dx,uz=a0.dz;const vx=B.x-P.x,vz=B.z-P.z,l=hyp(vx,vz);if(a0.no||Math.abs((vx*ux+vz*uz)/(l||1))<.6){/* 不顺着路：就按手指的方向 */ux=vx/(l||1);uz=vz/(l||1);a0.c=P;const r=near({x:(P.x+B.x)/2,z:(P.z+B.z)/2},80);let nx=-uz,nz=ux;const s=r?((r.x-(P.x+B.x)/2)*nx+(r.z-(P.z+B.z)/2)*nz>0?-1:1):(nx*Math.sin(cam.yaw)+nz*Math.cos(cam.yaw)>0?-1:1);a0.a=Math.atan2(nx*s,nz*s)}const sg=vx*ux+vz*uz>0?1:-1,len=Math.abs(vx*ux+vz*uz);let t=0,i=0;while(i<40){const k=K[(i*7+sd)%K.length|0],Q=M.get(k),w=Q.W+.35;if(i&&t+w*.5>len+q.W*.5)break;const u=t+(i?w/2-M.get(K[0]).W/2:0);let c={x:a0.c.x+ux*sg*u,z:a0.c.z+uz*sg*u},a=a0.a;/* 路弯了就跟着弯 */if(!a0.no){const z=pose(Q,c);if(z.dx!=null&&Math.abs(Math.cos(z.a-a0.a))>.6){c=z.c;a=z.a}}O.push([k,sd+i*13,c,a]);t=u+w-(i?w/2:M.get(K[0]).W/2)+(i?0:0);t=u+w/2+.0+M.get(K[0]).W/2;i++}return O};
 const ghost=O=>{const C=[];for(const[k,,c,a]of O)C.push(...segs(box(c,a,M.get(k))));setGhost(C,Math.max(.6,cam.dist*.005),'#ffd84a',[])};
 const mark=()=>{if(!S)return clearGhost();const m=[];for(let i=0;i<S.p.length;i+=2)m.push({x:S.p[i],z:S.p[i+1]});setGhost(segs(m),Math.max(.6,cam.dist*.005),'#ffd84a',[])};
 const at=p=>{const y=NC.vil.yard(p);return y&&!y.q.l?y.q:null};
 let ed=0;return{sel:()=>{if(!S)return null;const c=cen(S);return{...c,q:S,r:hyp(S.p[0]-S.p[4],S.p[1]-S.p[5])/2.6}},setK(k){id=k;NC.yardK=k;S=null;clearGhost();ui()},open(){const a=NC.tArg;NC.tArg=null;if(a&&a.q){ed=1;S=a.q;if(S.y&&M.has(S.y.split('.')[0]))id=S.y.split('.')[0];mark();return ui()}if(a&&a.k)id=a.k;NC.yardK=id;ui()},close(){clearGhost()},
  grab(p){if(!p)return false;const q=at(p);if(S&&q===S){DR=p;B=p;return true}if(ed)return false;P=p;B=p;return true},
  move(p){if(!p)return;B=p;if(DR){const dx=p.x-DR.x,dz=p.z-DR.z,m=[];for(let i=0;i<S.p.length;i+=2)m.push({x:S.p[i]+dx,z:S.p[i+1]+dz});return setGhost(segs(m),Math.max(.6,cam.dist*.005),'#5ef08a',[])}if(P&&hyp(p.x-P.x,p.z-P.z)>Math.max(4,cam.dist*.03)){S=null;const O=line();ghost(O);const e=document.querySelector('#nc_tb span');if(e)e.textContent=O.length+' 户'}},
  end(ok){if(DR){const a=DR;DR=null;if(ok===false||hyp(B.x-a.x,B.z-a.z)<.5)return mark();const m=NC.vMove(NC.vGroup(S),B.x-a.x,B.z-a.z,0);if(m)S=m.get(S);mark();return ui()}const a=P;P=null;if(!a||ok===false||hyp(B.x-a.x,B.z-a.z)<=Math.max(4,cam.dist*.03)){if(!S)clearGhost();return}P=a;const O=line();P=null;clearGhost();const G=[];let no='';for(const o of O){const e=bad(M.get(o[0]),o[2],o[3]);if(e){no=e;continue}/* 同一批里互相也别压着 */if(G.some(g=>hyp(g[2].x-o[2].x,g[2].z-o[2].z)<(M.get(g[0]).W+M.get(o[0]).W)*.42))continue;G.push(o)}if(!G.length)return ui('这里放不下：'+no);put(G);sd+=97;ui(`放了 ${G.length} 户${no?'，有几户'+no+'，没放':''}。点一户能换样子`)},
  tap(p){if(!p)return;const q=at(p);if(ed&&NC.own)return NC.ownTap(p,null,S);if(q){S=q;mark();return ui()}const Q=M.get(id),z=pose(Q,p),e=bad(Q,z.c,z.a);if(e)return toast('放不下：'+e,true);const K=mix?same():[id],w=put([[K[sd%K.length],sd,z.c,z.a]]);sd+=13;const Y=(city.vil||[]).slice(-3).find(v=>v.y&&v.c&&VK[v.k].g==='w');S=Y||null;mark();ui()},
  btn(b){if(b==='m0'||b==='m1'){mix=b==='m1'?1:0;return ui()}if(!S)return;const[k,s]=(S.y||'a2.1').split('.');if(b==='pv'||b==='nx'||b==='vr'){const I=L.filter(q=>!!q.big===!!(M.get(k)||{}).big&&q.w),i=I.findIndex(q=>q.id===k),n=b==='vr'?I[Math.max(0,i)]:I[(Math.max(0,i)+(b==='nx'?1:-1)+I.length)%I.length],w=swap(S,n.id,b==='vr'?1+Math.random()*1e5|0:+s||1);if(w){S=w;mark();ui()}return}if(b==='tn'){const m=NC.vMove(NC.vGroup(S),0,0,Math.PI/12);if(m)S=m.get(S);mark();return ui()}if(b==='cp'){NC.cpFrom=S;return NC.tRun({id:'cp'})}if(b==='d'){const G=NC.vGroup(S);pushUndo(1);undoStack[undoStack.length-1].d=0;const s2=new Set(G.v);city.vil=city.vil.filter(q=>!s2.has(q));for(const o of G.b)city.bld.delete(o.id);S=null;fin();clearGhost();ui('拆掉了')}}}};
}
