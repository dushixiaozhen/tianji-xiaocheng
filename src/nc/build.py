import os
import re
O='/home/claude/nc/'
h=open('/home/claude/nc/base.html',encoding='utf-8').read()
x=open('/home/claude/xin/index.html',encoding='utf-8').read()
def rep(s,a,b,n=1):
    c=s.count(a)
    if n and c!=n: raise SystemExit(f'没对上 {c}: {a[:90]}')
    return s.replace(a,b)
# ---------- 试修场的界面 → 装进老游戏 ----------
u=x[x.index('(()=>{const{LW,SH,Net'):x.rindex('})();\n</script>')]
a=u.index("(()=>{const{LW");b=u.index("const net=new Net()")
mats=re.search(r"const flat=\(o,k\)=>.*?;\n",u,re.S).group(0).replace('mA=flat(0x666b71)','mA=flat(0x4b4f56)').replace('mA2=flat(0x8b9198)','mA2=flat(0x6a7078)').replace('mK=flat(0xb9b6ab)','mK=flat(0xa9a79f)');assert '0x4b4f56' in mats and '0x6a7078' in mats
head='''const NR=(()=>{const{LW,SH,Net,at,V,add,sub,dot,len,nrm,rt,clamp}=XR,$=s=>document.querySelector(s.replace(/#(\\w+)/g,'#nr_$1').replace(/^\\[data-/,'#nr_bot [data-')),qa=s=>document.querySelectorAll('#nr_bot '+s);
const sc=new THREE.Group();scene.add(sc);var Y={k:.1,a:.2,w:.3,s:.16};
'''+mats+'''const mS=flat(0xbdbab1);
let net=null,tr=null,ct=null;const cv=document.getElementById('nr_pad');let act=false;
const hist={length:1,push(){},pop(){}};'''
rest=u[b:]
rest=rep(rest,"const net=new Net(),tr=new Traffic(net),ct=new CityTraffic(net,tr);let cls='city'","let cls='city'")
rest=rep(rest,"let hist=[];","")
rest=re.sub(r"const save=\(\)=>\{try\{localStorage.*?\};\n","const save=()=>{};\n",rest,1)
rest=rep(rest,"const road=new THREE.Group()","const road=new THREE.Group()")
rest=rep(rest,"function mesh(P,mat,ord,sh){","function mesh(P,mat,ord,sh){if(sh!==2)for(let i=0;i<P.length;i+=9)if((P[i+5]-P[i+2])*(P[i+6]-P[i])-(P[i+3]-P[i])*(P[i+8]-P[i+2])<0){for(let j=0;j<3;j++){const t=P[i+3+j];P[i+3+j]=P[i+6+j];P[i+6+j]=t}}")
# 不画的：树、车、颜色换算、镜头
i=rest.index("/* 树：路边的自动让开 */");j=rest.index("const rc=new THREE.Raycaster()")
rest=rest[:i]+'''const Q=0,v3=(x,y,z)=>new THREE.Vector3(x,y,z);
const cm={get x(){return cam.tx},set x(v){cam.tx=v},get z(){return cam.tz},set z(v){cam.tz=v},get d(){return cam.dist},set d(v){cam.dist=v},get yaw(){return cam.yaw},set yaw(v){cam.yaw=v}};const W=()=>innerWidth,H=()=>innerHeight;const setCam=()=>updCam();
'''+rest[j:]
rest=rep(rest,"},cam);const o=rc.ray","},camera);const o=rc.ray")
rest=rep(rest,".project(cam)",".project(camera)")
rest=rep(rest,"2*cm.d*Math.tan(.366)/H()","2*cm.d*Math.tan(.393)/H()")
rest=rep(rest,"trees()}\n/* 桥","}\n/* 桥")
# 原样保留的城际公路由老画法画
rest=rep(rest,"for(const r of net.R.values()){const o1=M.get(r.a)","for(const r of net.R.values()){if(net.lk&&net.lk.has(r.id)&&!net.gen)continue;const o1=M.get(r.a)")
rest=rep(rest,"seg(A,r,1,a,b,-w,w,Y.a);","seg(A,r,1,a,b,-w,w,Y.a);{const e=SIDEW[r.kw],Z=[];for(let x=a;x<b;x+=4){const y=Math.min(b,x+4),l=Z[Z.length-1];const mq=at(r,(x+y)/2);if(NRL.wet(mq.p)||RL(mq)>.75)continue;l&&Math.abs(l[1]-x)<.01?l[1]=y:Z.push([x,y])}for(const[za,zb]of Z)for(const g of[-1,1])seg(SW,r,1,za,zb,g>0?w+.5:-e,g>0?e:-w-.5,Y.s)}if(o1.m===1&&!o1.A[0].one)cap(K,A,o1,r,1,w);if(o2.m===1&&!o2.A[0].one)cap(K,A,o2,r,-1,w);")
rest=rep(rest,"function cityRoads(","""const SIDEW={1:6.5,2:10.5,3:14.5,1.5:8.3,2.5:12.3,3.5:16.3};let SW=[];
/* 断头路的圆头：车在这里掉头 */
function cap(K,A,o,r,f,w){const hh=o.n.h||0;if(net.linkList().some(k=>k.r===r))return;const c=net.lanePos(r,f,0,0),d=c.d,n=rt(d),fan=(P,R,y)=>{for(let i=0;i<14;i++){const p=t=>add(add(c.p,n,Math.cos(t)*R),d,-Math.sin(t)*R*.55),u=p(Math.PI*i/14),v=p(Math.PI*(i+1)/14);P.push(c.p.x,hh+y,c.p.z,u.x,hh+y,u.z,v.x,hh+y,v.z)}};if(hh-GD(c.p)<.75&&!NRL.wet(c.p))fan(SW,SIDEW[r.kw],Y.s);fan(K,w+.55,Y.k);fan(A,w,Y.a)}
function cityRoads(""")
rest=rep(rest,"if(K.length)road.add(mesh(K,mK,1,1),mesh(A,mA,2,1));","if(SW.length)road.add(mesh(SW,mS,1,1));if(K.length)road.add(mesh(K,mK,1,1),mesh(A,mA,2,1));")
rest=rep(rest,"function drawRoad(){clr(road);","function drawRoad(){bind();clr(road);SW=[];")
rest=rep(rest,"const L=net.lines();for(const l of L.E)","{const TG=[],TK=[],DK=[];tunnels(B,TK,TG,DK);if(TK.length){const m=mesh(TK,mBk,1,2);road.add(m)}if(DK.length)road.add(mesh(DK,mDk,1));if(TG.length){tunG=mesh(TG,mTg,5);tunG.visible=act;road.add(tunG)}else tunG=null}const L=net.lines();for(const l of L.E)")
rest=rep(rest,"function drawRoad(){","const mBk=new THREE.MeshLambertMaterial({color:0x8d8f86,side:THREE.DoubleSide}),mDk=new THREE.MeshBasicMaterial({color:0x0b0e12,side:THREE.DoubleSide}),mTg=new THREE.MeshBasicMaterial({color:0x3f9dff,transparent:true,opacity:.42,depthTest:false,depthWrite:false,side:THREE.DoubleSide});let tunG=null;\n"+open(O+'tunnel.js',encoding='utf-8').read()+"\nfunction drawRoad(){")
# 手势：点一下才放点；在空地上拖＝挪地图；按住圆圈拖＝调整那个点
rest=rep(rest,"if(!S){S=place(s0);hop=hand=dig=false;ringR=0;slA=null;g={k:'start',s0,undo};upd();return}","if(!S){g={k:'tap',s0,p,go(){S=place(s0);hop=hand=dig=false;ringR=0;slA=null;upd()}};return}")
rest=rep(rest,"g={k:'E',undo,s0};if(dE>34){E=place(s0,true);slB=null;C=mode==='curve'?defC():null;upd()}});","if(dE>34){g={k:'tap',s0,p,go(){E=place(s0,true);slB=null;C=mode==='curve'?defC():null;upd()}};return}g={k:'E',undo,s0}});")
rest=rep(rest,"if(mv<10&&!g.on)return;g.on=1;","if(mv<10&&!g.on)return;g.on=1;if(g.k==='tap'||g.k==='pick'){g={k:'pan',p:g.p,s0:g.s0};return}")
rest=rep(rest,"const up=e=>{if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);","const up=e=>{if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);if(g&&g.k==='tap'){const t=g;g=null;if(e.type==='pointerup'&&Math.hypot(e.clientX-t.s0[0],e.clientY-t.s0[1])<14)t.go();return}")
rest=rep(rest,"const p=gnd(e.clientX,e.clientY);if(!p)return;if(g.k==='via')return;","const p=gnd(e.clientX,e.clientY);if(!p)return;if(g.k==='via'){if(Math.hypot(e.clientX-g.s0[0],e.clientY-g.s0[1])>14)g={k:'pan',p,s0:g.s0};return}")
rest=rep(rest,"：点一下放起点，或者按住直接拖出去。穿过别的路会接成路口","：点一下放起点。手指拖动是挪地图")
# 水上的平桥：两边有护栏和桥身，下面立桥墩
i=rest.index("function bridge(P,s,w){");j=rest.index("d+=26){",i);j=rest.index("}\n",j)+2;rest=rest[:i]+open(O+'bridge.js',encoding='utf-8').read()+rest[j:]
# 钱、地形、地块
assert rest.count('Math.round(Math.atan2(v.z,v.x)/(Math.PI/12))*Math.PI/12')==2
rest=rest.replace('Math.round(Math.atan2(v.z,v.x)/(Math.PI/12))*Math.PI/12','(window.__gA||0)+Math.round((Math.atan2(v.z,v.x)-(window.__gA||0))/(Math.PI/12))*Math.PI/12')
rest=rep(rest,"const P=plan;","const P=guard(plan);",0)
rest=rep(rest,"function updCity(A){","""const PR={c:{1:25,2:60,3:100,1.5:45,2.5:90,3.5:135},h:{1:40,2:90,3:120,4:160}};
/* 能不能修在这里：地块、水、山、钱 */
function guard(P){if(!P||P.gd)return P;P.gd=1;const Ls=P.pair?P.pair.map(q=>[q.T,q.n]):Array.isArray(P.T)&&P.T.length&&Array.isArray(P.T[0])?P.T.map((T,i)=>[T,P.W?P.W[i]:1]):P.T?[[P.T,P.n]]:[];let cost=0,why=null;for(const[T,n]of Ls){if(!T)continue;for(let i=1;i<T.length;i++){const q=T[i],hh=q.h||0,g=height(q.p.x,q.p.z),d=Math.max(0,(q.s||0)-(T[i-1].s||0));cost+=d*(P.city?PR.c[P.k]:PR.h[n]||120)*(NRL.wet(q.p)||hh-g>2.4?2.5+Math.min(2,Math.max(0,hh-g-8)/12):hh-g<-5.3?3:hh-g<-3?1.8:1);if(why)continue;if(!NW().inBounds(q.p))why='出了你的地块：去菜单「买地」买旁边的地';}}P.cost=P.hk?Math.round((P.gap||20)*120):Math.round(cost);if(P.ok&&why){P.ok=false;P.reason=why}if(P.ok&&P.cost>city.money){P.ok=false;P.reason=`钱不够：要 ¥${P.cost.toLocaleString()}，现在有 ¥${Math.round(city.money).toLocaleString()}`}return P}
const NW=()=>city.net;
function updCity(A){""")
rest=rep(rest,"function tip(t,b){const e=$('#tip');e.textContent=t;","function tip(t,b){const e=$('#tip');if(!b&&plan&&plan.ok&&/好了点「修」/.test(t))t=t.replace(/[。，]?\\s*(可以再拖圆圈微调，)?好了点「修」/,'').replace(/ · 弯道半径 \\d+ 米/,'').replace(/ · [起终]点占[^·，。]*/g,'')+(plan.cost?` · ¥${plan.cost.toLocaleString()}`:'');e.textContent=t;")
rest=rep(rest,"$('#mgT').style.display=cyE?'':'none';","$('#mgT').style.display=cyE&&!plan.ac?'':'none';")
rest=rep(rest,"if(!P.ok)tip(P.reason,true);else{const a=where(","if(!P.ok)tip(P.reason,true);else if(P.ac)tip(`${P.up?'下高速':'上高速'} · ${P.nr?'对着车道顺着'+(P.up?'并进来':'开出去'):'从高速上面跨过去'} · ${Math.round(P.L)} 米。好了点「修」`);else{const a=where(")
rest=rep(rest,"$('#ok').onclick=()=>{if(!plan||!plan.ok)return;","$('#ok').onclick=()=>{if(!plan||!plan.ok)return;const fee=plan.cost||0;PAY=fee;")
rest=rep(rest,"const push=()=>{hist.push(net.save());if(hist.length>60)hist.shift()},done=()=>{drawRoad();save();$('#undo').disabled=!hist.length};","let PAY=0;const push=()=>pushUndo(1),done=()=>{city.money-=PAY;PAY=0;NRL.level(city.net,city);NRL.sync(city.net);bind();afterChange(false,true)};")
rest=rest.replace("const b0=net.save()","const b0=(pushUndo(1),net.save())").replace("b0=net.save(),id=VS","b0=(pushUndo(1),net.save()),id=VS").replace("net.load(b0);","net.load(b0);undoStack.pop();PAY=0;")
rest=rest.replace("document.querySelectorAll('[data-c]')","qa('[data-c]')").replace("document.querySelectorAll('[data-n]')","qa('[data-n]')").replace("document.querySelectorAll('[data-m]')","qa('[data-m]')")
rest=rest.replace("document.createElement('button');b.textContent=GN","document.createElement('button');b.textContent=GN")
# 按钮：撤销、完成
rest=rest[:rest.index("$('#undo').onclick=")]+rest[rest.index("document.addEventListener('contextmenu'"):]
k=rest.index("try{const j=localStorage.getItem('xin-road')")
rest=rest[:k]+'''
$('#undo').onclick=()=>{if(S||E){drop();return}undo();bind();drop()};$('#bye').onclick=()=>setTool('view');
function bind(){const X=city.net.X;if(net!==X){net=X;gK='-';S=E=C=null;VS=null;plan=null}if(city.traffic){city.traffic.eng&&city.traffic.eng();tr=city.traffic.hw;ct=city.traffic.ct}return net}
function open(){bind();act=true;document.body.classList.add('nr');mode='line';cls='city';n=2;btn();drop()}
function close(){if(!act)return;document.body.classList.remove('nr-e');act=false;document.body.classList.remove('nr');VS=null;S=E=C=null;plan=null;clr(ghost);gapUI()}
return{guard:(P,k)=>{const o=n;n=k;try{return guard(P)}finally{n=o}},open,close,bind,draw:drawRoad,frame(){if(!net||net!==city.net.X)return;if(tunG)tunG.visible=act;if(act){const b=$('#dg'),v=E&&cls!=='tk'&&['line','curve','free'].includes(mode)?'':'none',t=dig?'改走地面':'走地下';if(b.style.display!==v)b.style.display=v;if(b.textContent!==t)b.textContent=t}ct=city.traffic&&city.traffic.ct||ct;if(ct)try{lampsUpd()}catch(e){}if(act)gapUI()},get on(){return act},get st(){return{S,E,plan,mode,cls,n,kd:TKU.kd,ow,md,pan,pair,snap:snapOn,hv:H0,sel:!!(LB||VS)}},laneEd,laneGo,laneAt,wind(v){if(!v)window.__wd=0;else window.__wd=v;upd()},tryW(mx){if(!S||!E||!plan||!plan.city||!plan.ok||plan.hill||mode==='curve')return null;const o={A:S,B:E,C:null,k:n+(md&&!ow?.5:0),ow,mode},p=net.planHill(o,mx);return p&&{p,for:plan.L+'|'+S.x+'|'+E.x+'|'+E.z}},setPair(v){pair=v;if(S&&S.kind==='pair')S=E=C=null;btn();upd()},setMd(v){md=v;btn();upd()},setPan(v){pan=v;btn();upd()},setOw(v){ow=v;btn();upd()},setKd(v){TKU.kd=v;S=E=C=null;btn();upd()},scr,pt,cm,setCam,get net(){return net}}})();window.__nr=NR;
'''
# 路口灯：路面上没有车流时
exec(open(O+'build_nr.py',encoding='utf-8').read())
ui=head+rest
# ---------- 界面的壳 ----------
css=x[x.index('.bar{'):x.index('</style>')]
css=css.replace('body{','body.zz{')
css=re.sub(r'#(bot|top|side|hv|act|hop|tip|gaps)\b',r'#nr_\1',css)
css='\n'.join(l if l.startswith('@') or 'nr_' in l else l.replace('.bar','.nrb') for l in css.split('\n'))
css='''@media(max-width:920px){#nc_rb button{padding:0 6px!important;font-size:13px!important}#nc_rb{gap:4px!important}#nc_rb .sg span{font-size:12.5px!important;padding:0 2px!important}}
.nrb{position:fixed;display:none;gap:6px;background:rgba(28,33,39,.92);padding:6px;border-radius:14px;z-index:30}
.nrb button,#nr_gaps button{font:600 14px/1 system-ui,"PingFang SC","Microsoft YaHei",sans-serif;color:#fff;background:rgba(255,255,255,.1);border:0;border-radius:10px;min-height:42px;padding:0 9px;white-space:nowrap}.nrb button{flex:none}.nrb button.on{background:#f2b632;color:#22262b}
#nr_pad{position:fixed;inset:0;z-index:5;display:none;touch-action:none}body.nr #nr_pad{display:block}
#nr_tip{display:none;z-index:30;color:#fff;font:14px/1.35 system-ui,"PingFang SC","Microsoft YaHei",sans-serif}body.nr #nr_tip{display:block}body.nr #nr_bot,body.nr #nr_side{display:flex}#nr_side{top:calc(52px + env(safe-area-inset-top))!important}body.nr #u2build,body.nr #u2rcol,body.nr #guide,body.nr #tip{display:none!important}
body.nr #tools,body.nr #railBtn,body.nr #tip,body.nr #rleft,body.nr #rbar,body.nr #chip,body.nr #dc,body.nr #guide,body.nr #advise{display:none!important}
'''+css.replace('.nrb{position:fixed;display:flex;','.zzz{').replace('#nr_top{','#nr_topx{').replace('z-index:2}','z-index:30}')
css=css.replace('#nr_tip{position:fixed;left:calc(10px + env(safe-area-inset-left));top:calc(10px + env(safe-area-inset-top));','#nr_tip{position:fixed;left:calc(10px + env(safe-area-inset-left));top:calc(56px + env(safe-area-inset-top));')
css=css.replace('#nr_act{left','body:not(.nr) #nr_act{display:none!important}#nr_act{left')
html=x[x.index('<div id="side"'):x.index('<script>window.__need')]
html=re.sub(r'id="(\w+)"',r'id="nr_\1"',html).replace('class="bar"','class="nrb"')
html=html.replace('data-m="view">浏览','data-m="view">移动').replace('<button id="nr_hu">','<button id="nr_bye" style="background:#2f9e5b">完成</button><button id="nr_undo">撤销</button><button id="nr_hu">')
html=html.replace('data-c="ic">立交</button>','data-c="ic">立交</button><button data-c="tk">轨道</button>');html='<div id="nr_pad"></div><div id="nr_tip" role="status"></div>'+html
# ---------- 改老游戏 ----------
h=rep(h,"const SK='tianji-v3'","const SK='tianji-nc1'")
h=rep(h,'<script src="sim.js?v=12241330"></script>','<script src="nc/maps.js?v=@V"></script><script src="nc/sim.js?v=@V"></script><script src="nc/road.js?v=@V"></script><script src="nc/city.js?v=@V"></script><script src="nc/link.js?v=@V"></script><script src="nc/track.js?v=@V"></script><script src="nc/conf.js?v=@V"></script><script src="nc/zz.js?v=@V"></script><script src="nc/gf.js?v=@V"></script>')
h=rep(h,"let vy=0.22;const sg=net.segs.get(q.seg);if(sg&&sg.lv){","let vy=0.22;const sg=net.segs.get(q.seg);if(q.h!=null)vy=q.h+0.22;else if(sg&&sg.lv){")
h=re.sub(r'<button class="big sec" id="tXin".*?</button>','',h,1)
h=rep(h,"<style>\n/* 顶部信息","<style>"+css+"</style>\n<style>\n/* 顶部信息")
h=rep(h,'<button class="big sec" id="radT">📻 换台：${RADIO[station]}</button>','')
h=rep(h,"['sndT','声音',t=>/^关闭/.test(t)],['musT','电台音乐',t=>/^关闭/.test(t)],['radT','换电台','go']]","['musT','音乐',t=>/^关闭/.test(t)],['sndT','音效',t=>/^关闭/.test(t)]]")
h=rep(h,"${musOn?'关闭':'打开'}电台音乐","${musOn?'关闭':'打开'}音乐")
h=rep(h,"${sndOn?'关闭':'打开'}声音","${sndOn?'关闭':'打开'}音效")
h=rep(h,"o=(Tt.ped?Tt.w*0.22:Tt.w/2+Tt.side*0.55)*w.side","o=wlat(w,Tt)")
h=rep(h,'<b>${Math.round(v.v/2*3.6)} 公里/时</b>','<b>${__nc.kmh(v)} 公里/时</b>')
h=rep(h,"if(mdl(SVCM[v.kind],q.x,vy,q.z,q.ang,","if(mdl((v.kind==='police'||v.kind==='patrol')&&(performance.now()/280+v.id*.37|0)%2?'police2':SVCM[v.kind],q.x,vy,q.z,q.ang,")
h=rep(h,"v.emg&&(performance.now()/250|0)%2?'#ffb0b0':SVCT[v.kind]","v.emg&&v.kind!=='police'&&v.kind!=='patrol'&&(performance.now()/250|0)%2?'#ffb0b0':SVCT[v.kind]")
h=rep(h,"const lx=-s.W/2+3.4+i*3.2,lz=-s.D/2+4.4;","const PQ=SVPK[s.type],pk=SV[s.type].w*8===s.W?1:s.W/(SV[s.type].w*8);if(PQ&&i>=PQ[2])break;const lx=PQ?(PQ[0]+i*3.2)*pk:-s.W/2+3.4+i*3.2,lz=PQ?PQ[1]*pk:-s.D/2+4.4;")
h=rep(h,"const PARKK={","const SVPK={dump:[-37,-20,7],recyc:[10,19,5],cem:[14,-31,5],crem:[-2,24,4],roadm:[-20,16.6,8],postsort:[-8,-22.6,9],hosp:[-40,-2,3]};const PARKK={")
h=rep(h,"off=a.D/2-14,x=a.x","kA=Math.min(a.W/(SV.airport.w*8),a.D/(SV.airport.d*8)),off=a.D/2-34*kA,x=(g.scale.setScalar(.45+.55*kA),a.x)")
h=rep(h,"b.ang,sc,sy,sc,lmet.has(b.id)","b.ang,sc,sy,FT.sz||sc,lmet.has(b.id)")
h=rep(h,"[['','普通（现代）'],['eu','欧洲老城']]","[['','国内城市'],['us','欧美现代'],['eu','欧洲老城']]")
h=rep(h,":'普通现代风格'))",":c.value==='us'?'欧美现代风格':'国内城市的样子'))")
h=rep(h,"const A=[...city.svc.values()].filter(v=>v.type==='airport');","const A=[...city.svc.values()].filter(v=>v.type==='airport'||v.type==='arun'&&v.conn);")
h=rep(h,"const t=((performance.now()/1000+i*13)%36)/36,","const rw=a.type==='arun';if(rw){const t=((performance.now()/1000+i*17)%40)/40,u=(t-.5)*1500;g.scale.setScalar(1);g.position.set(a.x-Math.sin(a.ang)*u,(a.y||0)+Math.max(2.4,Math.abs(u)*.12-12),a.z-Math.cos(a.ang)*u);g.rotation.y=a.ang+Math.PI;return}const t=((performance.now()/1000+i*13)%36)/36,")
h=h.replace("shop:'去购物',","shop:'去购物',visit:'去办事',")
h=rep(h,"const what=T.area?(()=>{const d=city.distOf(v);","const what=['aterm','arun','astand','aconc','acargo'].includes(v.type)&&(city.distOf(v)||{}).area!=='air'?(()=>{if(!v.conn)return'没连上：把航站楼放在路边，其他的贴着它';const A=(city.airs||[])[v.ag];return !A?'下个月结算':A.lvl?`机场 ${A.lvl} 级 · 停机坪 ${A.stand} 个 · 每月游客 ${fmt(A.visit)}${A.why?'（'+A.why+'）':''}`:A.why})():T.area?(()=>{const d=city.distOf(v);")
# 行人：各靠右走，有快有慢；前面的人慢，旁边空着就侧身超过去，不从人身上穿过去
h=rep(h,"function walkTick(dt,now){",open(O+'walk_in.js',encoding='utf-8').read()+"function walkTick(dt,now){")
h=rep(h,"side:Math.random()<0.5?1:-1,v:1.2+Math.random()*0.6,","side:Math.random()<0.5?1:-1,lt:0,ln:0,cid:0,v:.95+Math.random()*1.15,")
h=rep(h,"const WL2=[];let n=0;\n for(const w of walkers){const a=T.arc.get(w.seg);if(!a){Object.assign(w,newWalker());continue}w.s+=w.d*w.v*dt;","const WL2=[];let n=0;walkQ(walkers,dt,w=>w.seg+'|'+w.side,w=>w.s,w=>w.d,w=>w.v);\n for(const w of walkers){const a=T.arc.get(w.seg);if(!a){Object.assign(w,newWalker());continue}w.s+=w.d*(w.cv==null?w.v:w.cv)*dt;")
h=rep(h,"for(let i=WK.length-1;i>=0;i--){const w=WK[i],g=net.segs.get(w.seg);w.life-=dt;if(!g||w.life<0){WK.splice(i,1);continue}w.t+=w.dir*w.spd*dt/g.len;","walkQ(WK.filter(w=>net.segs.has(w.seg)),dt,w=>w.seg+'|'+w.side+'|'+w.bike,w=>w.t*net.segs.get(w.seg).len,w=>w.dir,w=>w.spd);for(let i=WK.length-1;i>=0;i--){const w=WK[i],g=net.segs.get(w.seg);w.life-=dt;if(!g||w.life<0){WK.splice(i,1);continue}w.t+=w.dir*(w.cv==null?w.spd:w.cv)*dt/g.len;")
h=rep(h,"o=w.bike?(T.w/2-0.9):g.lv>0&&T.ped?(T.w/4):(T.w/2+T.side*0.5)","o=w.bike?T.w/2-1.05+.42*wk1(w,w.dir):g.lv>0&&T.ped?T.w*(.36+.045*wk1(w,w.dir)):(T.w/2+T.side*0.5)")
h=rep(h,"spd:bike?4.5:1.3+Math.random()*0.4","spd:bike?3.6+Math.random()*2:1+Math.random()*1")
h=rep(h,"WL2.push({x:q.x-q.tz*o,y:wy,","WL2.push({x:q.x-q.tz*o,y:g&&g.lv?wy:Math.max(wy,height(q.x-q.tz*o,q.z+q.tx*o)+.12),")
# 行人：近处少数几个用真人，远了用小人，再远就不画
h=rep(h,"if(lowQ||cam.dist>230){for(const k of pplUsed)","const NR0=(cam.dist<95?14:cam.dist<150?7:0)>>(fam==='svp'?1:0);if(lowQ||!NR0){for(const k of pplUsed)")
h=rep(h,"const R=Math.max(60,cam.dist*1.1),rest=[],cnt={};let n=0;","const R=Math.max(45,cam.dist*.7),rest=[],cnt={},cx=camera.position.x,cz=camera.position.z;let n=0;L=L.slice().sort((a,b)=>Math.hypot(a.x-cx,a.z-cz)-Math.hypot(b.x-cx,b.z-cz));")
h=rep(h,"if(n<60&&M&&","if(n<NR0&&M&&")
h=rep(h,"function drawPersons(fam,L,max){L=drawReal(fam,L);","function drawPersons(fam,L,max){if(cam.dist>420)L=[];else if(cam.dist>120){const q=cam.dist*1.25;L=L.filter(p=>Math.abs(p.x-cam.tx)<q&&Math.abs(p.z-cam.tz)<q).slice(0,cam.dist>260?90:160)}L=drawReal(fam,L);")
h=rep(h,"new THREE.SphereGeometry(0.15,10,8).translate(0,1.62,0)","new THREE.SphereGeometry(0.15,6,5).translate(0,1.62,0)")
h=rep(h,"new THREE.SphereGeometry(0.16,10,6,0,","new THREE.SphereGeometry(0.16,6,4,0,")
h=rep(h,"if(wDraw>0.2){wDraw=0;","if(wDraw>(SIM.WAT.surge||cam.dist<160?0.25:0.6)){wDraw=0;")
m=h.index("(function loop(now){now=now||performance.now();")
hook=open(O+'track_in.js',encoding='utf-8').read()+ui+'''
/* 老的画路只画原样保留的城际公路和轨道，其余交给新画法 */
{const br=buildRoads;buildRoads=function(){const S=net.segs,N=net.nodes;if(net.X){net.segs=new Map([...S].filter(([,g])=>!g.nr||g.lkd&&!net.X.gen));const M=new Map();for(const[id,n]of N){const k=[...n.segs].filter(s=>net.segs.has(s));if(k.length)M.set(id,{...n,segs:new Set(k)})}net.nodes=M}try{br()}finally{net.segs=S;net.nodes=N}NR.draw();TKU.draw();if(net.X)window.__roadCh([...[...net.X.all()].map(g=>g.T),...(net.TK?[...net.TK.T.values()].map(t=>t.T):[])])};
const ac=afterChange;afterChange=function(f,r){if(net&&net.X&&(f||r)&&!net._sy){net._sy=1;try{if(SIM.GEN&&r&&!f)NRL.level(net,city,1);NRL.sync(net)}finally{net._sy=0}}NR.bind();return ac(f,r)};
fixDangling=()=>0;alignRamps=()=>0;danglers=()=>[];cloudSave=()=>{};segActs=()=>'';
delSeg=function(id){const g=net.segs.get(id),X=net.X;if(!g||!g.nr||g.lkd)return;if(g.nr[0]==='T'){NTK.del(net,+g.nr.slice(1));return}g.nr[0]==='R'?X.delR(+g.nr.slice(1)):X.delRoad(+g.nr.slice(1))};
const st=setTool;setTool=function(t){if(t==='road'&&!visiting){st('view');document.querySelectorAll('.tool').forEach(b=>b.classList.toggle('on',b.dataset.t==='road'));document.body.classList.remove('u2open');NR.open();return}NR.close();if(t==='svc'&&city)try{renderSvcs()}catch(e){}return st(t)}}
'''
h=rep(h,"sp.visible=!!it&&tool!=='zone'","sp.visible=!!it&&!window.__ncT&&tool!=='zone'")
m=h.index("(function loop(now)") if False else m+len("!window.__ncT&&")*(h.index("!window.__ncT&&")<m)
hook+=open(O+'shell_in.js',encoding='utf-8').read()+open(O+'svc_in.js',encoding='utf-8').read()+''.join(open(O+f'des{i}_in.js',encoding='utf-8').read() for i in(1,2,3,4,5) if os.path.exists(O+f'des{i}_in.js'))+open(O+'cn_in.js',encoding='utf-8').read()+open(O+'cun_in.js',encoding='utf-8').read()+open(O+'gate_in.js',encoding='utf-8').read()+open(O+'mood_in.js',encoding='utf-8').read()+open(O+'look_in.js',encoding='utf-8').read()+open(O+'water_in.js',encoding='utf-8').read()+open(O+'perf_in.js',encoding='utf-8').read()+open(O+'gfx_in.js',encoding='utf-8').read()+open(O+'hd_in.js',encoding='utf-8').read()+open(O+'car_in.js',encoding='utf-8').read()+open(O+'cop_in.js',encoding='utf-8').read()+open(O+'hill_in.js',encoding='utf-8').read()+open(O+'tree_in.js',encoding='utf-8').read()+open(O+'msg_in.js',encoding='utf-8').read()+open(O+'lane_in.js',encoding='utf-8').read()+open(O+'cross_in.js',encoding='utf-8').read()+open(O+'idle_in.js',encoding='utf-8').read()+open(O+'tool_in.js',encoding='utf-8').read()+open(O+'home_in.js',encoding='utf-8').read()+open(O+'vil_in.js',encoding='utf-8').read()+open(O+'book_in.js',encoding='utf-8').read()+open(O+'yard_in.js',encoding='utf-8').read()+'window.__ownpic='+open(O+'ownpic.json').read()+';\n'+open(O+'own_in.js',encoding='utf-8').read()+open(O+'mdl_in.js',encoding='utf-8').read()+open(O+'net_in.js',encoding='utf-8').read()+open(O+'snd_in.js',encoding='utf-8').read()+open(O+'far_in.js',encoding='utf-8').read()+open(O+'fpv_in.js',encoding='utf-8').read()
n0=len(h[:m])
def rh(a,b,n=1):
    global h,m
    m+=(len(b)-len(a))*h[:m].count(a);h=rep(h,a,b,n)
rh("isB=/^(b_|k_|km_)/.test(k)","isB=/^(b_|k_|km_)/.test(k)&&!/nat2?\\//.test(k)")
rh("[0.42,0.44,0.5]","(/^km_/.test(k)?[.86,.86,.88]:[0.42,0.44,0.5])")
rh("sun.color.setHSL(0.09,0.62,0.6+0.29*day)","sun.color.setHSL(0.1,0.62-0.3*day,0.6+0.29*day)")
rh("cam.tilt=clamp(cam.tilt,-0.62,0.4)","cam.tilt=clamp(cam.tilt,window.__or?-1.4:(cam.dist<90?0.03+0.19*clamp((cam.dist-14)/76,0,1):0.22)-.42-f*.82,window.__or?1.1:1.03-f*.82)")
rh("const lo=cam.dist<90?0.03","const lo=window.__or?.03:cam.dist<90?0.03")
rh("let dayOn=true,clock=60;","let dayOn=true,clock=88;")
rh("const x=P.x+nx*o*sg,z=P.z+nz*o*sg;if(T.tree","const x=P.x+nx*o*sg,z=P.z+nz*o*sg;if(NRL.wet({x,z}))continue;if(T.tree")
rh("o=T.w/2+T.side*0.55;for(const sg of[1,-1])","o=T.w/2+T.side*.24;if(/^(avenue|smallM|bigM)$/.test(g.type)&&!NRL.wet(P)&&!(g.nr&&g.nr[0]==='R'&&(q=>q&&q.k<Math.floor(q.kw))(net.X&&net.X.R.get(+g.nr.slice(1)))))tr.push([P.x,P.z,(g.id*3+i)%5]);for(const sg of[1,-1])")
rh("lmet.has(b.id)?heat(lmet.get(b.id)):'#ffffff');bTop","lmet.has(b.id)?heat(lmet.get(b.id)):window.__tint?__tint(b):'#ffffff');bTop")
# 拆一截：没拆成就直说，别说拆了
rh("pushUndo();net.cutPart(g.id,h.cut.a,h.cut.b);delDirty=1;","if(g.nr&&g.nr[0]!=='R'){cutA=null;toast(g.nr[0]==='T'?'轨道和小路不能拆一截：用「点选」整段拆':'高速和匝道不能拆一截：用「点选」整段拆',true);return}pushUndo(1);if(!net.cutPart(g.id,h.cut.a,h.cut.b)){undoStack.pop();updUndo();cutA=null;toast('这一截没拆成，路没有动',true);return}delDirty=1;")
rh("y=(g.lv>=0?segY(g,g.len/2):0)+0.3,a=sp","y=(window.__segH?__segH(g):g.lv>=0?segY(g,g.len/2):0)+0.3,a=sp")
exec(open(O+'build_terr.py',encoding='utf-8').read())

h=h[:m]+hook+h[m:]
h,nh=re.subn(r'const HELP=`<ul>.*?</ul>`;',lambda _:'const HELP=`'+open(O+'help.html',encoding='utf-8').read().strip()+'`;',h,count=1,flags=re.S);assert nh==1
h=rep(h,'waterTick(dt)}catch(e){console.error(e)}','waterTick(dt);window.__nc&&__nc.tick(now)}catch(e){console.error(e)}')
h=rep(h,"requestAnimationFrame(loop)})();\n}","requestAnimationFrame(loop)})();\n}",0)
h=rep(h,"ambient();\n city.traffic.update(","ambient();NR.frame();\n city.traffic.update(")
k=h.index('<div id="nr_pad">') if '<div id="nr_pad">' in h else -1
bi=h.index('<script>window.THREE||document.write')
h=rep(h,"let u2sub='set';","let u2sub='set';window.__u2sub=k=>u2sub=k;window.__u2key=()=>u2sub;")
bi=h.index('let u2sub=')<bi and bi+len("window.__u2sub=k=>u2sub=k;window.__u2key=()=>u2sub;") or bi
h=h[:bi]+html+open(O+'shell.html',encoding='utf-8').read()+h[bi:]
h=h.replace('</head>','<style>'+open(O+'shell.css',encoding='utf-8').read()+'</style></head>',1) if '</head>' in h else h
assert 'nc_top{' in h
h+='\n<style>'+open(O+'shell.css',encoding='utf-8').read()+'</style><script>'+open(O+'shell_out.js',encoding='utf-8').read()+'</script>'
h=re.sub(r"try\{window\.__allMap=localStorage.*?\}catch\(e\)\{window\.__allMap=true\}",'window.__allMap=false',h,count=1);assert 'window.__allMap=false' in h
# 画质：统一调色（亮、艳、不发灰）、光、雾、天气
GR='''vec3 qGr(vec3 c){float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.1);c=max(c,0.);c=mix(c,c*c*(3.-2.*min(c,1.)),.3);c=c/(1.+max(c-.82,0.)*.55);return c+vec3(-.006,0.,.014)*(1.-l);}'''
h=rep(h,"const renderer=new THREE.WebGLRenderer({antialias:true});","{const K=THREE.ShaderChunk;K.dithering_pars_fragment+=`\\n"+GR+"`;K.dithering_fragment+=`\\ngl_FragColor.rgb=qGr(gl_FragColor.rgb);`}const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});")
h=rep(h,"uniform vec3 top;uniform vec3 hor;varying float h;void main(){","uniform vec3 top;uniform vec3 hor;varying float h;"+GR+"void main(){")
h=rep(h,"gl_FragColor=vec4(mix(hor,top,t),1.0);","gl_FragColor=vec4(qGr(mix(hor,top,t)),1.0);")
h=rep(h,"scene.add(new THREE.HemisphereLight(0xd6e8ff,0x56603f,0.55));","scene.add(new THREE.HemisphereLight(0xdcebff,0x7d7a70,0.55));")
h=rep(h,"scene.fog.near=cam.dist*1.6*fogK;scene.fog.far=(cam.dist*6+1500)*fogK;","scene.fog.near=(cam.dist*2.4+500)*fogK;scene.fog.far=(cam.dist*8+4200)*fogK;")
h=rep(h,"DAYC=new THREE.Color('#b9d9ea')","DAYC=new THREE.Color('#aad6f2')")
h=rep(h,"GREY=new THREE.Color('#8e979e')","GREY=new THREE.Color('#9db6ca')")
h=rep(h,"{cloud:0.75,rain:0.55,fog:0.7,snow:0.8}[wx.k]","{cloud:0.92,rain:0.8,fog:0.88,snow:0.92}[wx.k]")
h=h.replace("fogK=k==='fog'?0.35:k==='rain'||k==='snow'?0.7:1","fogK=k==='fog'?0.5:k==='rain'||k==='snow'?0.85:1");h=rep(h,"fogK=wx.k==='fog'?0.35:wx.k==='rain'||wx.k==='snow'?0.7:1","fogK=wx.k==='fog'?0.5:wx.k==='rain'||wx.k==='snow'?0.85:1")
h=rep(h,"(r<0.45?'sun':r<0.7?'cloud':r<0.9?'rain':'fog')","(thm==='canyon'||thm==='desert'?(r<.86?'sun':r<.95?'cloud':'rain'):r<.68?'sun':r<.82?'cloud':r<.95?'rain':'fog')")
h=rep(h,"el=Math.sin((ph-0.25)*Math.PI*2),day=","el=Math.sin((ph-0.25)*Math.PI*2)+.16,day=")
h=rep(h,"if(flowOn&&(now|0)%500<20)drawFlow();","")
# 旧的「高清画质」开关会把汽车模型、细树、路灯、行人都关掉：不用它了，统一用「画质：自动/高清/流畅」
h=rep(h,"let lowQ=false;try{lowQ=localStorage.getItem('tianji-lowq')==='1'}catch(e){}","let lowQ=false;")
h=rep(h,"['lqT','高清画质','',t=>/高清/.test(t)&&!/省电/.test(t)],","")
h=rep(h,"near=cam.dist<520,KL=[]","near=cam.dist<900,KL=[]")
h=rep(h,"if(!near||nMod>=140||Math.abs(x-cam.tx)>260||Math.abs(z-cam.tz)>260)return false;nMod++;const M=km('car/'+n);if(!M)return false;","if(!near)return false;const ok=__carOk(x,y,z,nMod);if(ok===0)return true;if(!ok)return false;const M=km('car/'+n);if(!M)return false;nMod++;")
h=rep(h,"绿色畅通，黄色缓慢，红色堵车","绿：能走，等红灯也算；黄：排队变长；红：真堵了，一个绿灯放不完")
h=rep(h,"sun.position.set(cam.tx+sz*0.5,sz*1.2+200+th,cam.tz+sz*0.35)","{const k=sz*1.2+200;sun.position.set(cam.tx+k*.62,k+th,cam.tz+k*.3)}")
h=rep(h,"if(goalQ.length)toast(goalQ.shift())","while(goalQ.length)window.__mini?window.__mini(goalQ.shift()):goalQ.shift()")
h=rep(h,"toast(`✅ 今日目标完成","(window.__mini||toast)(`✅ 今日目标完成")
h=rep(h,"toast(`🎆 ${f.n}开始了","(window.__mini||toast)(`🎆 ${f.n}开始了")
h=rep(h,"icoList=L.slice(0,cam.dist>600?30:60)","{const S=[],mg=clamp(cam.dist*.028,4.5,20)*2.6;for(const q of L){if(q[2]!=='fire'&&S.some(o=>o[2]===q[2]&&Math.hypot(o[1].x-q[1].x,o[1].z-q[1].z)<mg))continue;S.push(q);if(S.length>=(cam.dist>600?24:40))break}icoList=S}")
h=rep(h,"if(b.ab||!prob)continue;putI(mm","if(1)continue;putI(mm")
h=h.replace("居民需要电：选“水电”","居民需要电：选“设施”")
h=rep(h,"function undo(){const s=undoStack.pop();if(!s)return;phFlush();","function undo(){const s=undoStack.pop();if(!s)return;phFlush();SIM.TERR.log=SIM.FLAT.log=null;if(s.lite)return undoLite(s);{const d=[0,JSON.parse(s).day];if(d&&city.day-d[1]>45){undoStack.length=0;updUndo();toast('过去太久了，撤销会把整座城一起退回去，所以不能撤了。不要的路用「拆除」',true);return}}")
h=rep(h,"garbcap:'垃圾场的处理量不够了：升级垃圾场或多建一个（菜单 → 预算里能看到用量）'","garbcap:'垃圾场满了，或者处理不过来：点开垃圾场看一眼，满了就再建一个；有钱就建垃圾焚化厂，不会满'")
# 载入画面：先出一张城市图，进度条按真的载了几个文件走；等开机画面后面的城市画好才撤
import base64
i0=h.index('<div id="load"');i1=h.index('</div></div></div>',h.index('id="loadMsg"',i0))+18
h=h[:i0]+open(O+'load.html',encoding='utf-8').read().strip()+h[i1:]
h=rep(h,"{const L=$('#load');L.style.opacity='0';L.style.pointerEvents='none';setTimeout(()=>L.remove(),550)}","{const L=$('#load');let e=0;window.__loadEnd=()=>{if(e)return;e=1;L.classList.add('ok');__loadFin(()=>{L.style.opacity='0';L.style.pointerEvents='none';setTimeout(()=>L.remove(),500)})};setTimeout(__loadEnd,6000)}")
import time
VER=time.strftime('%m%d%H%M')
for a in ("if(!online||!acct){toast(online?'先在“联机”里登录':'工坊要连上你自己的服务器；现在可以先“导出”文件发给别人',true);return}const a=AL[+b.dataset.aup];api('ws/put',{kind:'asset',title:a.n,desc:a.kind==='svc'?'设施':'房子',data:JSON.stringify({kind:'asset',data:a})}).then(()=>toast('已上传到工坊')).catch(e=>toast(e.message,true))","if(!online||!acct){toast(online?'先在“联机”里登录':'工坊要连上你自己的服务器',true);return}const m=C[+b.dataset.mu];api('ws/put',{kind:'map',title:m.title,desc:'',data:JSON.stringify(mapObj(m))}).then(()=>toast('已上传到工坊')).catch(e=>toast(e.message,true))"):
    h=rep(h,a,"closeM();__zz.up('asset',+b.dataset.aup)" if 'aup' in a else "closeM();__zz.up('map',+b.dataset.mu)")
for x,y in [('跟天际线一样改地图', '改地图'), ('跟天际线一样自己拼建筑', '自己拼建筑'), ('（跟天际线的无限制修路模组一样，修出来', '（修出来'), ('直接修好（跟天际线一样）', '直接修好'), ('跟天际线2一样，默认全开', '默认全开'), ('把存档发给 Claude', '把存档发出去'), ('选 Claude（或者微信）把', '选微信或者别的，把'), ('到 Claude 的聊天框里长按', '到聊天框里长按'), ('然后粘贴给 Claude', '然后粘贴出去'), ('出错了（请截图发给 Claude）', '出错了，请截个图告诉我们')]:
    h=h.replace(x,y)
# 大家互相影响：城市数据页、楼、设施的面板
h=rep(h,"改名</button></div>`+chartsHTML()+","改名</button></div>`+__nc.renewHTML()+__nc.moodHTML()+chartsHTML()+")
h=rep(h,"""<p><span>地价</span><b>${city.landValue(b)}</b></p>""","${__nc.moodB(b)}<p><span>地价</span><b>${city.landValue(b)}</b></p>")
h=rep(h,"""<p><span>现在</span><b>${what||T.d2}</b></p>""","<p><span>现在</span><b>${what||T.d2}</b></p>${__nc.moodS(v)}")
h=rep(h,"const WHYN={","const WHYN={mood:'住得不开心',")
h=rep(h,"WHYF={","WHYF={mood:'学校、医院、公园、警察这些不够，或者污染、堵车、税高：看“菜单 → 城市数据”哪项最拖后腿',")
h=rep(h,"const GROWN={","const GROWN={mood:'大家住得不开心，没人想搬来：去“菜单 → 城市数据”看哪项最拖后腿',")
# 楼的胖瘦：按等级定高度，底下不够宽就不许盖得太高；大地块放两三栋，剩下是院子
h=rep(h,"function drawLots(){const DL=[]","""const HTM={rl:[9,9,10,11,12.5,14],rh:[18,18,28,42,56,72],c:[9,9,13,19],ch:[18,18,32,50],i:[11,11,15,20],o:[22,22,42,72]};
const fitOf=(b,M)=>{if(b.bb){const k=M.ts||1;return{sc:k,sz:k,sy:k,nx:1,gx:b.W}}const D=b.D-pkOf(b);if(M.cn){/* 国内的楼按真尺寸做的：宽和深各自微调，高只差一点点 */const nx=b.W/M.w>1.75?2:1,sc=clamp(b.W*.95/nx/M.w,.45,1.22),sz=clamp(D*.96/M.d,.45,1.18),k=Math.min(sc,sz),sy=(k<.75?.6+k*.5:1)*(.95+hash(b.id*4.7)*.1);return{sc,sz,sy,nx,gx:b.W/nx}}const fit=Math.min(b.W/M.w,D/M.d)*.94,H=((HTM[b.zn]||HTM.c)[b.lv]||12)*(.85+hash(b.id*4.7)*.3),sc=Math.max(fit*.55,Math.min(fit,H*1.3/M.h)),sy=Math.min(clamp(H/M.h,sc*.75,sc*1.4),3.4*M.w*sc/M.h,3.4*M.d*sc/M.h),nx=b.zn==='rl'?1:clamp(Math.floor(b.W*.97/(M.w*sc+2)),1,3);return{sc,sy,nx,gx:b.W/nx}};
function drawLots(){const DL=[]""")
h=rep(h,"const M=KM[mn],PK=pkOf(b),bd=D-PK,sc=Math.min(W/M.w,bd/M.d)*0.94,dd=M.d*sc,ww=M.w*sc,back=D/2-(PK/2+dd/2),side=(W-ww)/2;","const M=KM[mn],PK=pkOf(b),bd=D-PK,FT=fitOf(b,M),sc=FT.sc,dd=M.d*(FT.sz||sc),ww=M.w*sc*FT.nx,back=D/2-(PK/2+dd/2),side=(W-ww)/2;if((b.zn==='rh'||b.zn==='o')&&back>3.5){const m=Math.max(2,Math.round(W/8));for(let k=0;k<m;k++){const lx=-W/2+(k+.5)*W/m;add(b,r(k+3)<.6?'nat/tree_oak':'nat/plant_bushLarge',lx,D/2-1.8-r(k)*1.2,r(k+5)*6,r(k+3)<.6?4.6+r(k+1)*1.6:6)}if(W>=24)for(const q of[-1,1])add(b,'nat/plant_bush',q*(W/2-1.4),-D/2+1.3,0,6)}")
h=rep(h,"已拥有 ${own} 块，人口允许 ${al} 块。","已拥有 ${own} 块，人口允许 ${al} 块。一座城最多 9 块，挑喜欢的地方买。")
# 小轿车压低到真车的高度
h=rep(h,"a+CAR_ROT,sc*0.78,sc*0.92,sc,c]","a+CAR_ROT,sc*0.72,sc*(/sedan|suv|hatch|taxi|police/.test(n)?0.7:0.88),sc*(/sedan|suv|hatch|taxi|police/.test(n)?0.97:1),c]")
# 街区中间空着的地方种上树
h=rep(h,"  if(b.ab)continue;\n  if(b.sp==='farm')","""  if(b.ab)continue;
  if(b.bb)continue;if(!lowQ&&!b.sp&&b.zn!=='i'){const ky=net.sver+'|'+city.bld.size+'|'+city.svc.size;if(!b._bk||b._bk.k!==ky&&(!window.__lotB||lotN++<window.__lotB||(window.__lotMore=1,0))){const v=[];for(let k=0;k<Math.max(1,Math.round(W/9));k++){const lx=-W/2+(k+.3+r(k+4)*.4)*9,lz=D/2+3.5+r(k+9)*7,[x,z]=lotXZ(b,lx,lz);if(!city.roadClear({x,z},3)||SIM.lowWet(x,z))continue;let hit=false;for(const o of city.near({x,z},34))if(o!==b&&SIM.inRect({x,z},o,2)){hit=true;break}if(!hit)for(const o of city.svc.values())if(SIM.inRect({x,z},o,2.5)){hit=true;break}if(!hit)v.push([lx,lz,k])}b._bk={k:ky,v}}for(const[lx,lz,k]of b._bk.v){const T=r(k+2)<.65,M=km(T?'nat/tree_oak':'nat/plant_bushLarge');if(!M)continue;const[x,z]=lotXZ(b,lx,lz);DL.push([T?'nat/tree_oak':'nat/plant_bushLarge',x,SIM.height(x,z)-.05,z,r(k)*6,T?4.4+r(k+6)*2:6,T?4.4+r(k+6)*2:6,T?4.4+r(k+6)*2:6])}}
  if(b.sp==='farm')""")
h=rep(h,"pm=pool('km_'+n,M.geo,M.mat,arr.length);","pm=pool('km_'+n,M.geo,M.mat,arr.length*3);")
h=rep(h,"sc=Math.min(b.W/M.w,bd/M.d)*0.94,sy=sc*(b.zn==='rh'&&b.lv>=3&&n.indexOf('skyscraper')<0?1.3:1);putI(pm,i++,bx,0.1+(b.y||0),bz,","FT=fitOf(b,M),sc=FT.sc,sy=FT.sy;for(let q=0;q<FT.nx;q++)putI(pm,i++,bx+(q-(FT.nx-1)/2)*FT.gx*Math.cos(b.ang),0.1+(b.y||0),bz-(q-(FT.nx-1)/2)*FT.gx*Math.sin(b.ang),")
h=rep(h,"0.82+hash(b.id*4.1)*0.4:1;putI(bm","(0.82+hash(b.id*4.1)*0.4)*Math.min(1,3.4*Math.min(b.W,bd)/a.h):1;putI(bm")
h=rep(h,"b.zn==='rl'?'#7c9f5c':b.zn==='i'","b.bb&&(b.zn==='rl'||b.zn==='rm')?'#a89d86':b.zn==='rl'?'#7c9f5c':b.zn==='rh'&&b.W>=16?'#8ba571':b.zn==='i'")
# 行人都放在镜头附近的街上，看得见
h=rep(h,"return g&&g.lv!==-1&&(!g.lv||RT[g.type].ped)&&(RT[g.type].side>0||RT[g.type].ped)})}","return g&&g.lv!==-1&&(!g.lv||RT[g.type].ped)&&(RT[g.type].side>0||RT[g.type].ped)&&(m=>Math.hypot(m.x-cam.tx,m.z-cam.tz)<cam.dist*.9+90+g.len/2)(g.poly[g.poly.length>>1])});{const S=new Set(walkSeg.map(x=>x[0]));for(let i=walkers.length-1;i>=0;i--)if(!S.has(walkers[i].seg))walkers.splice(i,1)}window.__wk=[cam.tx,cam.tz]}")
h=rep(h,"if(now-walkT>3000){walkT=now;","if(now-walkT>3000||window.__wk&&now-walkT>400&&Math.hypot(cam.tx-__wk[0],cam.tz-__wk[1])>cam.dist*.4){walkT=now;")
h=rep(h,"Math.min(lowQ?120:320,Math.round(city.st.pop/8)+10):0","Math.min(lowQ?80:200,Math.round(city.st.pop/40)+3,walkSeg.length*3):0")
# 建议里说最拖后腿的一项
h=rep(h," const rt=city.traffic.ratio;if(rt>1.8)return"," {const M=st.mood,T={edu:'孩子没学上：建学校、中学',health:'住户身体不好：建诊所或医院，让住宅离工厂电厂远一点',police:'有的地方没警察：建警察局',fire:'有的地方没消防：建消防局',park:'没地方休闲：在住宅旁边建小公园',poll:'空气太脏：把工厂、燃煤电厂搬远，或者换成干净的电',death:'没有墓地：建墓地或火葬场',tax:'税太高：去预算里调低一点',job:'工作难找：多刷商业、工业、办公'};if(M&&st.pop>300){const w=Object.entries(M).filter(([k,o])=>T[k]&&o.v<-.03).sort((a,b)=>a[1].v-b[1].v)[0];if(w)return T[w[0]]}}\n const rt=city.traffic.ratio;if(rt>1.8)return")
# 楼有变化时隔一会儿再一起重画，不每天都重画全城；自动存档跟月底盘点错开
h=h.replace('天际小城','掌中之城').replace('@V',VER).replace('@N',open(O+'vnum').read().strip());open(O+'ver.txt','w').write(VER)
open(O+'new.html','w',encoding='utf-8').write(h)
print('写好',len(h))
