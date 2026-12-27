# 新路界面：手指点在有高低的地上
rest=rep(rest,"function gnd(x,y,h=0){","function gnd(x,y,h=GH()){")
rest=rep(rest,"const rc=new THREE.Raycaster();","const GH=()=>G0(cam.tx,cam.tz);const rc=new THREE.Raycaster();/* 手指指着的地面（山坡也准） */function gndT(x,y,up=0){return rayT(x,y,up)||gnd(x,y,GH()+up)}\nconst FP=(x,z)=>{const p={x,z},w=net.wsf?net.wsf(p):null,g=w==null?Math.max(GD(p),SIM.GEN?-99:0):SIM.GEN?Math.max(w+1.6,GD(p)):0;return{kind:'free',x,z,h:+(g+H0).toFixed(2),up:H0}};")
n=rest.count("gnd(xy[0],xy[1],H0)");assert n==2;rest=rest.replace("gnd(xy[0],xy[1],H0)","gndT(xy[0],xy[1],H0)")
rest,n=re.subn(r"\{kind:'free',x:([\w.]+),z:([\w.]+),h:H0\}",r" FP(\1,\2)",rest);assert n>=5,n
assert 'h:H0' not in rest
rest=rep(rest,"if(E&&E.kind==='free')E.h=H0;else if(S&&!E&&S.kind==='free')S.h=H0;","if(E&&E.kind==='free')E=FP(E.x,E.z);else if(S&&!E&&S.kind==='free')S=FP(S.x,S.z);")
# 两层的、立柱
rest=rep(rest,"slab(P,z.p,z.d,u-.65,u+.65,-.8,.8,0,z.h-1.1)","slab(P,z.p,z.d,u-.65,u+.65,-.8,.8,Math.min(z.h-3,GD(p)-1),z.h-1.1)")
rest=rep(rest,"slab(P,q.p,q.d,u-.5,u+.5,-.9,.9,0,v.H-1.1)","slab(P,q.p,q.d,u-.5,u+.5,-.9,.9,GD(add(q.p,rt(q.d),u))-1,v.H-1.1)")
rest=rep(rest,"if(y===Y.k&&(a.h>=.12||b.h>=.12))continue;","if(y===Y.k&&(RL(a)>=.4||RL(b)>=.4))continue;")
rest=rep(rest,"if(p.h>.5){const g=new THREE.Mesh(new THREE.CylinderGeometry(.25,.25,p.h,6)","const gy=GD(p),rh=(p.h||0)-gy;if(rh>.5){const g=new THREE.Mesh(new THREE.CylinderGeometry(.25,.25,rh,6)")
rest=rep(rest,"g.position.set(p.x,p.h/2,p.z)","g.position.set(p.x,gy+rh/2,p.z)")
rest=rep(rest,"opacity:.62,depthWrite:false,side","opacity:.62,depthWrite:false,depthTest:false,side")
rest=rep(rest,"gL=new THREE.MeshBasicMaterial({color:0xffffff,depthWrite:false,","gL=new THREE.MeshBasicMaterial({color:0xffffff,depthWrite:false,depthTest:false,")
# 轨道和小路
rest=rep(rest,"function place(xy,isEnd){","function place(xy,isEnd){if(cls==='tk'){const p=gndT(xy[0],xy[1],H0);const q=TKU.place(xy,isEnd,H0,clamp(mpp()*24,6,24),h=>gnd(xy[0],xy[1],h),null);if(q&&!(isEnd&&S&&S.tk&&q.tk&&S.tk.id===q.tk.id))return q;if(!p)return isEnd&&E||FP(cm.x,cm.z);if(isEnd&&snapOn&&S&&!S.tk&&mode==='line'){const v=sub(p,S),L=Math.round(len(v)/5)*5,a=(window.__gA||0)+Math.round((Math.atan2(v.z,v.x)-(window.__gA||0))/(Math.PI/12))*Math.PI/12,k=V(S.x+Math.cos(a)*L,S.z+Math.sin(a)*L);if(len(sub(k,p))<mpp()*22)return FP(k.x,k.z)}return FP(p.x,p.z)}")
rest=rep(rest,"function upd(){clr(ghost);plan=null;const A=$('#act');","""function updTk(A){for(const b of['#mgT','#lbR','#hop','#lm','#lp','#slA','#slB'])$(b).style.display='none';if(S)disc(S,S.tk||S.rd?0x59e08a:0xffffff);if(!S){A.style.display='none';tip(TKU.hint());return}A.style.display='flex';$('#ok').style.display=E?'':'none';if(!E){tip(S.tk?'接在轨道上了，再点终点':'起点放好了，再点终点');return}
 plan=TKU.plan(S,E,mode==='curve'?C:null,H0);plan.hA=plan.K?plan.K[0].h:S.h;plan.hB=plan.K?plan.K[plan.K.length-1].h:E.h;plan.C=mode==='curve'?C:null;plan.gd=1;if(plan.ok&&plan.cost>city.money){plan.ok=false;plan.reason='钱不够：要 ¥'+plan.cost.toLocaleString()}const P=plan;$('#ok').disabled=!P.ok;if(P.T){const G=[],w=NTK.KD[TKU.kd].w/2,T=P.un?P.T.map(q=>({...q,h:GD(q.p)})):P.T;strip(G,T,-w,w,.4);ghost.add(mesh(G,P.ok?gOK:gNO,6))}for(const j of P.J||[])disc({x:j.p.x,z:j.p.z,h:P.K?NTK.hAt(P.K,0):0,...{h:j.h}},0x59e08a,1.2);disc(E,E.tk||E.rd?0x59e08a:0xffd34d);if(mode==='curve'&&C)disc({...C,h:GD(C)},0xff9d3b,.85);if(!P.ok)tip(P.reason,true);else tip(TKU.say(P))}
function upd(){clr(ghost);plan=null;const A=$('#act');if(cls==='tk'&&!['up','del','light','view'].includes(mode))return updTk(A);""")
rest=rep(rest,"if(!plan||!plan.ok)return;const fee=plan.cost||0;PAY=fee;","if(!plan||!plan.ok)return;const fee=plan.cost||0;PAY=fee;sfx('road',true);if(cls==='tk'){push();const t=TKU.commit(plan);done();const z=NTK.pos(t,t.L);S=plan.B.tk||plan.B.rd?null:{kind:'free',x:z.p.x,z:z.p.z,h:z.h,up:0,fix:1,tk:{id:t.id,e:1,s:t.L}};E=C=null;upd();tip(S?'修好了。接着点下一个终点；想从别处开始，点右上角「换起点」':'修好了，已经接上');return}")
rest=rep(rest,"if(!b)tip('点在路上',true);else if(mode==='del')","const tk=mode==='del'&&!b&&TKU.near(h=>gnd(g.s0[0],g.s0[1],h),bd);if(tk){push();TKU.del(tk);done();tip('拆掉了。不想拆就点「撤销」')}else if(!b)tip('点在路上',true);else if(mode==='del')")
rest=rep(rest,"const C=cls==='city';","const C=cls==='city'||cls==='tk';")
rest=rep(rest,"if(b.dataset.c){cls=b.dataset.c;","if(b.dataset.c){if(b.dataset.c==='tk'){cls='tk';S=E=C=null;hop=false;LB=null;VS=null;if(!['line','curve'].includes(mode))mode='line';btn();upd();return}cls=b.dataset.c;")
rest=rep(rest,"if(isCy(S)","if(isCy(S)",0)
# 两条双向高速对接、普通路改高速
rest=rep(rest,"if(isEnd&&snapOn&&cls==='hw'&&pair&&S&&mode!=='loop'){const q=","if(isEnd&&snapOn&&cls==='hw'&&pair&&S&&mode!=='loop'){const pe=net.pairEnd(h=>gnd(xy[0],xy[1],h),clamp(mpp()*26,8,26));if(pe&&!(S.kind==='pair'&&(pe===S.id||(net.nodes.get(S.id)||{}).tw===pe)))return{kind:'pair',id:pe};const q=")
rest=rep(rest,"isCy(S)&&(E.kind==='free'||isCy(E)))","isCy(S)&&(E.kind==='free'||E.kind==='pair'||isCy(E)))")
rest=rep(rest,"toRoad=plan.FB||","toRoad=plan.swap&&plan.pair||plan.B&&plan.B.kind==='pair'||plan.FB||")
rest=rep(rest,"else if(b.city){const k=Math.min(3,n)+(md&&!ow?.5:0);","else if(b.city&&cls==='hw'){if(!pair){tip('普通路只能改成双向高速：下面选「双向」',true);g=null;return}push();const w=net.toHw(b.id,Math.max(2,n));if(w){hist.pop();tip(w,true)}else{done();tip('这一段改成了双向'+({2:'四',3:'六',4:'八'})[Math.max(2,n)]+'车道高速，两头的路口还接着')}}else if(b.city){const k=Math.min(3,n)+(md&&!ow?.5:0);")
rest=rest.replace("hist.pop()","(hist.pop(),undoStack.pop(),updUndo(),PAY=0)")
rest=rep(rest,"`点一段路，把它改成${cls==='city'?CN[KM()]:NAME[n]}`","(cls==='hw'&&pair?`点一段普通路，改成双向${{2:'四',3:'六',4:'八'}[Math.max(2,n)]}车道高速`:`点一段路，把它改成${cls==='city'?CN[KM()]:NAME[n]}`)")

rest=rep(rest,"tip(`${ow?'单行道 · ':''}${CN[KM()]} · ${Math.round(P.L)} 米","tip(`${P.pan?'盘山 · ':P.hill?'直着太陡，自动绕弯上去 · ':''}${(d=>d>8&&!P.pan&&!P.dig&&!P.hop?`要挖填 ${Math.round(d)} 米，想顺着山修就点「盘山」 · `:'')(Math.max(0,...(P.T||[]).map(q=>NRL.wet(q.p)?0:Math.abs((q.h||0)-GD(q.p)))))}${ow?'单行道 · ':''}${CN[KM()]} · ${Math.round(P.L)} 米")
rest=rep(rest,"${P.right?' · 右转也走这个出口':''}，好了点「修」","${P.right?' · 右转也走这个出口':P.noR?' · 地方不够，右转还走路口':''}。好了点「修」")

rest=rep(rest,"plan=net.planCity({A:S,B:E,C:mode==='curve'?C:null,k:KM(),ow,mode,hop,dig});","{const o={A:S,B:E,C:mode==='curve'?C:null,k:KM(),ow,mode,hop,dig,...(pan&&mode==='line'&&!hop&&!dig?{pan:1}:{})};plan=net.planCity(o);if(window.__wd&&!hop&&!dig&&mode!=='curve'&&plan.ok&&!plan.hill){const w=window.__wd.for===plan.L+'|'+S.x+'|'+E.x+'|'+E.z&&window.__wd.p;if(w)plan=w;else window.__wd=0}else window.__wd=0}")
rest=rep(rest,"P.hill?'直着太陡，自动绕弯上去 · ':''}","P.hill?(window.__wd&&P.fw?'绕着山走 · ':'直着太陡，自动绕弯上去 · '):''}")
rest=rep(rest,"const drop=()=>{LB=null;","const drop=()=>{window.__wd=0;LB=null;")
rest=rep(rest,"const GH=()=>G0(cam.tx,cam.tz);","const GH=()=>G0(cam.tx,cam.tz);cv.addEventListener('pointerdown',()=>{window.__acd=1},true);for(const t of['pointerup','pointercancel'])cv.addEventListener(t,()=>setTimeout(()=>{window.__acd=0;if(plan&&(plan.ac||S&&E&&cls!=='city'&&cls!=='tk'&&plan.ac!=null))upd()},0));")
