// 天际小城 · 模拟层（只管“算”，不碰画面）
// 道路网络、曲线几何、地形规则。可原样被任何渲染层调用。
(function(G){
'use strict';
const GMAPS=typeof module!=='undefined'?require('./maps.js'):G.GENMAPS;

/* ---------- 道路类型 ---------- */
const RT={
 small:{n:'小路',d:'双向两车道',w:8,side:2.5,lanes:2,oneway:false,price:25,minR:8,speed:40},
 main:{n:'中路',d:'双向四车道',w:15,side:3,lanes:4,oneway:false,price:60,minR:14,speed:60},
 big:{n:'大路',d:'双向六车道',w:22,side:3.5,lanes:6,oneway:false,price:100,minR:20,speed:70},
 exp:{n:'快速路',d:'双向八车道',w:29,side:3.5,lanes:8,oneway:false,price:160,minR:28,speed:80},
 one:{n:'单行道',d:'单向两车道',w:8,side:2.5,lanes:2,oneway:true,price:30,minR:8,speed:50},
 hwy:{n:'高速',d:'单向三车道',w:12,side:0,lanes:3,oneway:true,price:120,minR:35,speed:100,hw:1},
 hwy2:{n:'高速两车道',d:'单向两车道',w:8.5,side:0,lanes:2,oneway:true,price:90,minR:30,speed:100,hw:1},
 hwy4:{n:'高速四车道',d:'单向四车道',w:15.5,side:0,lanes:4,oneway:true,price:160,minR:45,speed:110,hw:1},
 ramp:{n:'匝道',d:'单向一车道',w:5,side:0,lanes:1,oneway:true,price:40,minR:10,speed:60,hw:1},
 one3:{n:'单行三车道',d:'单向三车道',w:11.5,side:2.5,lanes:3,oneway:true,price:55,minR:12,speed:60},
 one4:{n:'单行四车道',d:'单向四车道',w:15,side:3,lanes:4,oneway:true,price:75,minR:16,speed:60},
 busr:{n:'公交专用道路',d:'四车道，最外侧公交专用',w:15,side:3,lanes:4,oneway:false,price:70,minR:14,speed:60,bus:1},
 tramr:{n:'电车轨道路',d:'四车道，中间电车轨道',w:18,side:3,lanes:4,oneway:false,price:90,minR:16,speed:60,tram:1,med:1.6},
 bike:{n:'自行车道路',d:'两车道 + 自行车道',w:11,side:2.5,lanes:2,oneway:false,price:35,minR:8,speed:40,bike:1},
 avenue:{n:'林荫大道',d:'四车道，中间绿化带',w:19,side:3,lanes:4,oneway:false,price:90,minR:16,speed:60,med:2},
 smallM:{n:'两车道（带隔离带）',d:'两车道，中间绿化带',w:11.5,side:3,lanes:2,oneway:false,price:45,minR:9,speed:50,med:2},
 bigM:{n:'大道（带隔离带）',d:'六车道，中间绿化带',w:25.5,side:3.5,lanes:6,oneway:false,price:130,minR:20,speed:70,med:2},
 gravel:{n:'碎石路',d:'便宜，慢，没有人行道',w:7,side:0,lanes:2,oneway:false,price:10,minR:6,speed:30},
 rail:{n:'火车轨道',d:'双线铁路：火车走，汽车不能走；路口就是道岔',w:8,side:0,lanes:2,oneway:false,price:60,minR:60,speed:120,ped:1,rail:1,tracks:2},
 mrail:{n:'地铁轨道',d:'双线地铁轨道：一般修在地下（按 ▼），也可以修在地面或高架',w:7,side:0,lanes:2,oneway:false,price:80,minR:40,speed:90,ped:1,rail:1,metro:1,tracks:2},
 ramp2:{n:'两车道匝道',d:'单向两车道：先从大路分出来，再分成往左、往右两条',w:8.5,side:0,lanes:2,oneway:true,price:70,minR:14,speed:60,hw:1},
 path:{n:'步行道',d:'只给行人走',w:3,side:0,lanes:2,oneway:false,price:8,minR:4,speed:5,ped:1},
 smallT:{n:'树荫小路',d:'双向两车道，两边种满树',w:8,side:3,lanes:2,oneway:false,price:32,minR:8,speed:40,tree:1},
 smallG:{n:'草坪小路',d:'双向两车道，人行道带草坪',w:8,side:3,lanes:2,oneway:false,price:30,minR:8,speed:40,grass:1},
 oneT:{n:'树荫单行道',d:'单向两车道，两边种满树',w:8,side:3,lanes:2,oneway:true,price:36,minR:8,speed:50,tree:1},
 mainT:{n:'树荫中路',d:'双向四车道，两边种满树',w:15,side:3.5,lanes:4,oneway:false,price:70,minR:14,speed:60,tree:1},
 mainG:{n:'草坪中路',d:'双向四车道，人行道带草坪',w:15,side:3.5,lanes:4,oneway:false,price:66,minR:14,speed:60,grass:1},
 mainBike:{n:'中路+自行车',d:'四车道 + 两边自行车道',w:18,side:3,lanes:4,oneway:false,price:70,minR:14,speed:60,bike:1},
 bigT:{n:'树荫大道',d:'双向六车道，两边种满树',w:22,side:4,lanes:6,oneway:false,price:112,minR:20,speed:70,tree:1},
 bigG:{n:'草坪大道',d:'双向六车道，人行道带草坪',w:22,side:4,lanes:6,oneway:false,price:108,minR:20,speed:70,grass:1},
 bigBus:{n:'大道+公交道',d:'六车道，最外侧公交专用',w:22,side:3.5,lanes:6,oneway:false,price:110,minR:20,speed:70,bus:1},
 bpath:{n:'自行车道',d:'只给自行车和行人走',w:4,side:0,lanes:2,oneway:false,price:10,minR:5,speed:15,ped:1,bike:1},
 pedst:{n:'步行街',d:'铺石板的街，两边能刷分区长房子；私家车不会穿过去，只有住户、送货和服务车开进来',w:8,side:2,lanes:2,oneway:false,price:30,minR:6,speed:10,pz:1},
 gpath:{n:'碎石步道',d:'只给行人走，便宜',w:3,side:0,lanes:2,oneway:false,price:4,minR:4,speed:5,ped:1,gravelP:1}
};
const MINANG=15*Math.PI/180,PKEY=q=>String(Math.round(q[0]*10)/10)+','+String(Math.round(q[1]*10)/10);

/* ---------- 几何工具 ---------- */
const V={lerp:(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t}),d:(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)};
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
function polyLen(p){let L=0;for(let i=1;i<p.length;i++)L+=V.d(p[i-1],p[i]);return L}
function bbox(p,m){let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;for(const q of p){if(q.x<x0)x0=q.x;if(q.x>x1)x1=q.x;if(q.z<z0)z0=q.z;if(q.z>z1)z1=q.z}return{x0:x0-m,z0:z0-m,x1:x1+m,z1:z1+m}}
const bbOver=(a,b)=>a.x0<=b.x1&&b.x0<=a.x1&&a.z0<=b.z1&&b.z0<=a.z1;
function segX(p1,p2,p3,p4){const d=(p2.x-p1.x)*(p4.z-p3.z)-(p2.z-p1.z)*(p4.x-p3.x);if(Math.abs(d)<1e-9)return null;
 const u=((p3.x-p1.x)*(p4.z-p3.z)-(p3.z-p1.z)*(p4.x-p3.x))/d,v=((p3.x-p1.x)*(p2.z-p1.z)-(p3.z-p1.z)*(p2.x-p1.x))/d;
 return u>=0&&u<1&&v>=0&&v<1?{u,v}:null}
function distPoly(p,poly){let best={d:Infinity,i:0,f:0};for(let i=1;i<poly.length;i++){const a=poly[i-1],b=poly[i],dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz||1e-9;
 const f=clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/l2,0,1),x=a.x+dx*f,z=a.z+dz*f,d=Math.hypot(p.x-x,p.z-z);if(d<best.d)best={d,i:i-1,f,x,z}}return best}

const Bz={
 pt(c,t){const u=1-t;return{x:u*u*c[0].x+2*u*t*c[1].x+t*t*c[2].x,z:u*u*c[0].z+2*u*t*c[1].z+t*t*c[2].z}},
 tan(c,t){const u=1-t;let x=2*u*(c[1].x-c[0].x)+2*t*(c[2].x-c[1].x),z=2*u*(c[1].z-c[0].z)+2*t*(c[2].z-c[1].z);
  if(Math.hypot(x,z)<1e-9){x=c[2].x-c[0].x;z=c[2].z-c[0].z}const l=Math.hypot(x,z)||1;return{x:x/l,z:z/l}},
 split(c,t){const a=V.lerp(c[0],c[1],t),b=V.lerp(c[1],c[2],t),m=V.lerp(a,b,t);return[[c[0],a,m],[m,b,c[2]]]},
 sub(c,t0,t1){if(t0>0){c=Bz.split(c,t0)[1];t1=(t1-t0)/(1-t0)}if(t1<1)c=Bz.split(c,t1)[0];return c},
 poly(c,n){const o=[];for(let i=0;i<=n;i++)o.push(Bz.pt(c,i/n));return o},
 len(c){return polyLen(Bz.poly(c,32))},
 minR(c){const ddx=2*(c[2].x-2*c[1].x+c[0].x),ddz=2*(c[2].z-2*c[1].z+c[0].z);let m=Infinity;
  for(let i=0;i<=24;i++){const t=i/24,u=1-t,dx=2*u*(c[1].x-c[0].x)+2*t*(c[2].x-c[1].x),dz=2*u*(c[1].z-c[0].z)+2*t*(c[2].z-c[1].z),sp=Math.hypot(dx,dz);
   if(sp<1e-6)return 0;const k=Math.abs(dx*ddz-dz*ddx)/(sp*sp*sp);if(k>1e-9)m=Math.min(m,1/k)}return m},
 straight:(a,b)=>[{x:a.x,z:a.z},V.lerp(a,b,0.5),{x:b.x,z:b.z}],
 through:(a,m,b)=>[{x:a.x,z:a.z},{x:2*m.x-(a.x+b.x)/2,z:2*m.z-(a.z+b.z)/2},{x:b.x,z:b.z}]
};

/* 自由画线：平滑采样点，拟合成一串二次曲线 */
function fitFree(pts,piece=45){
 if(pts.length<2)return[];
 const sm=pts.map((p,i)=>{if(i===0||i===pts.length-1)return p;let x=0,z=0,n=0;for(let k=Math.max(0,i-2);k<=Math.min(pts.length-1,i+2);k++){x+=pts[k].x;z+=pts[k].z;n++}return{x:x/n,z:z/n}});
 const cum=[0];for(let i=1;i<sm.length;i++)cum.push(cum[i-1]+V.d(sm[i-1],sm[i]));
 const L=cum[cum.length-1];if(L<1)return[];
 const n=Math.max(1,Math.round(L/piece)),at=s=>{let i=1;while(i<cum.length-1&&cum[i]<s)i++;const f=(s-cum[i-1])/((cum[i]-cum[i-1])||1);return V.lerp(sm[i-1],sm[i],clamp(f,0,1))};
 const out=[];for(let k=0;k<n;k++){const a=at(L*k/n),m=at(L*(k+0.5)/n),b=at(L*(k+1)/n);out.push(Bz.through(a,m,b))}
 return out}

/* ---------- 地形（岛屿、河流、海岸） ---------- */
const sm01=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
/* 地图设置：河、海岸、山、湖都由这里决定；不同地图只是参数不同 */
const MAPS={island:{n:'岛屿河流',d:'中间一条河，东边是海，西北有山（默认）',river:[230,120,330,40,120],coast:1150,mtn:null,lakes:[]},
 bay:{n:'海湾',d:'一个大海湾伸进陆地，海岸线长，港口多；河在西边',river:[-150,90,300,30,110],coast:1500,mtn:[{x:-1700,z:-1500,r:420,h:60},{x:-1800,z:1600,r:340,h:46}],lakes:[{x:1150,z:150,r:880},{x:600,z:-300,r:420}]},
 valley:{n:'山谷',d:'两边都是大山，一条弯弯的河穿过谷底，没有海',river:[150,260,420,60,140],coast:9999,mtn:[{x:-1400,z:-1200,r:700,h:85},{x:-1500,z:1100,r:680,h:78},{x:1500,z:-900,r:700,h:82},{x:1550,z:1300,r:660,h:74},{x:-2200,z:0,r:500,h:66},{x:2200,z:200,r:520,h:68}],lakes:[]},
 plains:{n:'平原湖泊',d:'几乎没有山，地方大，两个湖',river:[420,80,380,30,130],coast:1900,mtn:[],lakes:[{x:-900,z:700,r:230},{x:700,z:-1000,r:190}]},
 lakes:{n:'千湖',d:'没有河和海，到处是湖',river:null,coast:9999,mtn:[{x:-1800,z:-1800,r:350,h:55}],lakes:[{x:-600,z:-700,r:200},{x:500,z:400,r:260},{x:-1300,z:800,r:220},{x:1300,z:-1200,r:200},{x:200,z:-1600,r:170},{x:-200,z:1500,r:240},{x:1700,z:1200,r:200}]},
 delta:{n:'河口三角洲',d:'大河在东边入海，河口一片片水塘，港口和渔业好',river:[520,140,260,60,95],coast:1250,mtn:[],lakes:[{x:950,z:-700,r:240},{x:1050,z:300,r:280},{x:820,z:1150,r:220},{x:1250,z:-1500,r:260}]},
 peninsula:{n:'半岛',d:'三面环海，陆地伸进海里，海岸线很长',river:null,coast:850,mtn:[{x:-2000,z:-1700,r:380,h:58}],lakes:[{x:300,z:-2100,r:980},{x:300,z:2150,r:980}]},
 highland:{n:'高原',d:'四周都是高山，中间一块平地，一条小河，资源多',river:[60,160,520,70,170],coast:9999,mtn:[{x:-1900,z:-1500,r:560,h:90},{x:-1900,z:1500,r:560,h:88},{x:1400,z:-1600,r:620,h:95},{x:1500,z:1500,r:600,h:92},{x:2300,z:0,r:500,h:80},{x:-400,z:-2100,r:480,h:70},{x:-300,z:2100,r:480,h:72}],lakes:[{x:900,z:200,r:160}]},
 canyon:{n:'峡谷',d:'南北两排大山夹着一条长河，地方窄长，修路要过山',river:[260,70,520,30,210],coast:9999,mtn:[{x:-1700,z:-1050,r:420,h:80},{x:-900,z:-1100,r:430,h:84},{x:0,z:-1150,r:440,h:88},{x:900,z:-1100,r:430,h:86},{x:1800,z:-1050,r:420,h:82},{x:-1700,z:1050,r:420,h:78},{x:-900,z:1100,r:430,h:85},{x:0,z:1150,r:440,h:90},{x:900,z:1100,r:430,h:84},{x:1800,z:1050,r:420,h:80}],lakes:[]},
 hills:{n:'丘陵森林',d:'到处是小山丘和树林，适合林业，地形起伏',river:[300,110,340,40,120],coast:1700,mtn:[{x:-1200,z:-900,r:300,h:28},{x:-700,z:900,r:280,h:26},{x:-1800,z:600,r:260,h:30},{x:600,z:-1300,r:300,h:32},{x:900,z:1100,r:320,h:30},{x:-300,z:-1700,r:260,h:27},{x:1200,z:-300,r:240,h:24},{x:-2100,z:-1500,r:300,h:34}],lakes:[{x:-1500,z:1500,r:180}]},
 longcoast:{n:'长海岸',d:'东边一大片海，沙滩长，旅游和港口好；河在城边入海',river:[40,90,300,30,100],coast:560,mtn:[{x:-1900,z:1700,r:420,h:64}],lakes:[]}};
const MTN0=[{x:-2000,z:-1900,r:420,h:66},{x:150,z:2150,r:320,h:46},{x:-1850,z:2000,r:280,h:40},{x:400,z:-2150,r:300,h:44},{x:-1000,z:-1080,r:420,h:70},{x:-1020,z:980,r:330,h:50},{x:760,z:1130,r:280,h:40},{x:-1250,z:-640,r:200,h:32}];
for(const k in GMAPS.DEF){const m=GMAPS.DEF[k];MAPS[k]={n:m.n,d:m.d,gen:1,theme:m.theme,hard:m.hard,tag:m.tag,river:null,coast:9999,mtn:[],lakes:[]}}
/* 新地图：高度从算好的格子里取 */let GEN=null;const genH=(x,z)=>{const N=641,f=Math.max(0,Math.min(639.999,(x+3200)/10)),g=Math.max(0,Math.min(639.999,(z+3200)/10)),i=f|0,j=g|0,u=f-i,v=g-j,q=j*N+i,h=GEN.h;return(h[q]*(1-u)+h[q+1]*u)*(1-v)+(h[q+N]*(1-u)+h[q+N+1]*u)*v};
/* 新地图上一开始的水面（没有水是 null） */const genW=(x,z)=>{const i=Math.round((x+3200)/10),j=Math.round((z+3200)/10);if(i<0||j<0||i>640||j>640)return-1.2;const w=GEN.w[j*641+i];return w===w?w:null};
let MAPC={id:'island',theme:'temp'},RIV=MAPS.island.river,COAST=1150,LAKES=[];
const riverX=z=>RIV?RIV[0]+RIV[1]*Math.sin(z/RIV[2])+RIV[3]*Math.sin(z/RIV[4]+1):1e9;
const coastX=z=>COAST+70*Math.sin(z/210)+30*Math.sin(z/77);
function setMap(cfg){cfg=cfg||{id:'island',theme:'temp'};const M=MAPS[cfg.id]||MAPS.island;MAPC={id:cfg.id in MAPS?cfg.id:'island',theme:cfg.theme||'temp',custom:cfg.custom||null,...(cfg.blank?{blank:1}:{})};if(cfg.blank)cfg={...cfg,river:null,coast:9999,lakes:[],mtn:[]};GEN=M.gen?GMAPS.get(MAPC.id):null;if(!setMap.keep)WAT.on=false;RIV=cfg.river!==undefined?cfg.river:M.river;COAST=cfg.coast??M.coast;LAKES=cfg.lakes||M.lakes||[];MTN.length=0;for(const m of(cfg.mtn||M.mtn||MTN0))MTN.push(m);RESP.clear();for(const[k,v]of cfg.resp||[])RESP.set(k,v);if(typeof resCache!=='undefined')resCache.clear&&resCache.clear();if(cfg.custom){MAPC.river=RIV;MAPC.coast=COAST;MAPC.lakes=LAKES;MAPC.mtn=[...MTN];MAPC.resp=[...RESP.entries()]}}
const MTN=[...MTN0];const MTN_UNUSED=[{x:-1020,z:980,r:330,h:50},{x:760,z:1130,r:280,h:40},{x:-1250,z:-640,r:200,h:32}];
/* 山：中间高、四周缓，再叠上山脊和沟壑（多层“山脊噪声”），看起来像真的山 */
const ridge=(x,z)=>{let v=0,a=1,f=1/90;for(let k=0;k<4;k++){const n=Math.sin(x*f+k*1.7)*Math.cos(z*f*1.13-k*2.3)+0.5*Math.sin((x*0.7-z*0.9)*f*1.3+k);v+=a*(1-Math.abs(n)/1.5);a*=0.5;f*=2.07}return v/1.875};
function mtnH(x,z){let h=0;for(const m of MTN){const d=Math.hypot(x-m.x,z-m.z)/m.r;if(d<1){const t=1-d,core=t*t*(3-2*t),r=ridge(x+m.x*0.37,z-m.z*0.29);h=Math.max(h,m.h*2.1*core*(0.45+0.75*r*r)*(0.75+0.25*core))}}return h}
/* 玩家改的地形：10 米一格，存高度差，双线性插值 */
/* 名字照旧当 Map 用（存档要），另外抄一份在数组里：查高度是全游戏最多的活，用文字当钥匙太慢 */
const GO=330,GW=661,gix=k=>{const c=k.indexOf(','),i=+k.slice(0,c)+GO,j=+k.slice(c+1)+GO;return i<0||j<0||i>=GW||j>=GW?-1:i*GW+j};
const TA=new Float64Array(GW*GW),FA=new Uint8Array(GW*GW);
class TMap extends Map{set(k,v){if(this.log&&!this.log.has(k))this.log.set(k,this.get(k));const i=gix(k);if(i>=0)TA[i]=v;return super.set(k,v)}delete(k){if(this.log&&!this.log.has(k))this.log.set(k,this.get(k));const i=gix(k);if(i>=0)TA[i]=0;return super.delete(k)}clear(){this.log=null;TA.fill(0);super.clear()}}
class FSet extends Set{add(k){if(this.log&&!this.log.has(k))this.log.set(k,this.has(k));const i=gix(k);if(i>=0)FA[i]=1;return super.add(k)}delete(k){if(this.log&&!this.log.has(k))this.log.set(k,this.has(k));const i=gix(k);if(i>=0)FA[i]=0;return super.delete(k)}clear(){this.log=null;FA.fill(0);super.clear()}}
const TERR=new TMap();const tk=(i,j)=>i+','+j;const tg=(a,b)=>a>-GO&&b>-GO&&a<GO&&b<GO?TA[(a+GO)*GW+b+GO]:TERR.get(tk(a,b))||0;
function terrD(x,z){if(!TERR.size)return 0;const fx=x/10,fz=z/10,i=Math.floor(fx),j=Math.floor(fz),u=fx-i,v=fz-j,g=tg;return g(i,j)*(1-u)*(1-v)+g(i+1,j)*u*(1-v)+g(i,j+1)*(1-u)*v+g(i+1,j+1)*u*v}
/* 路下面铲平过的格子：四个角直接按格点高度插值，地面跟路面严丝合缝（不会从路中间冒出来） */
const FLAT=new FSet();const fg=(a,b)=>a>-GO&&b>-GO&&a<GO&&b<GO?FA[(a+GO)*GW+b+GO]===1:FLAT.has(tk(a,b));
/* 太陡的地方不能划分区、盖房子（坡度超过 25%） */
const steepAt=(x,z)=>{const a=height(x+4,z),b=height(x-4,z),c=height(x,z+4),d=height(x,z-4);return Math.hypot(a-b,c-d)/8>0.25}
function height(x,z){if(FLAT.size){const i=Math.floor(x/10),j=Math.floor(z/10);if(fg(i,j)||fg(i+1,j)||fg(i,j+1)||fg(i+1,j+1)){const u=x/10-i,v=z/10-j,c=(a,b)=>baseH(a*10,b*10)+tg(a,b);return c(i,j)*(1-u)*(1-v)+c(i+1,j)*u*(1-v)+c(i,j+1)*(1-u)*v+c(i+1,j+1)*u*v}}return baseH(x,z)+terrD(x,z)}
function baseH(x,z){if(GEN)return genH(x,z);if(MAPC.blank)return 0;let h=0;
 const dr=Math.abs(x-riverX(z));if(dr<50)h=Math.min(h,-4*sm01((50-dr)/14));for(const L of LAKES){const d=Math.hypot(x-L.x,z-L.z);if(d<L.r)h=Math.min(h,-4.5*sm01((L.r-d)/40))}
 const ds=x-coastX(z);if(ds>-10)h=Math.min(h,-5*sm01((ds+10)/50));
 const e=Math.max(Math.abs(z)-(2650+40*Math.sin(x/190)),-x-(2550+40*Math.sin(z/170)));if(e>-20)h=Math.min(h,-5*sm01((e+20)/60));
 return h<0?h:mtnH(x,z)}
/* ---------- 会流动的水（跟天际线一样）----------
   20 米一格：水往低处流，挖通了河就流进来，堵住就积起来；海面高度固定（海啸时会涨）；
   河水往下游漂，污水跟着水走；淹到房子就是洪水 */
const WC=20,WN=320,WO=-3200,SEAL=-1.2;
const WAT={on:false,G:new Float32Array(WN*WN),D:new Float32Array(WN*WN),P:new Float32Array(WN*WN),FX:new Float32Array(WN*WN),FZ:new Float32Array(WN*WN),VX:new Float32Array(WN*WN),VZ:new Float32Array(WN*WN),SEA:new Uint8Array(WN*WN),RIV:new Int32Array(WN*WN).fill(-1),WALL:new Uint8Array(WN*WN),CR:new Float32Array(WN*WN),SRC:[],SINK:[],DAMS:[],surge:0,ver:0,
 /* 坝顶：老地图是在河底上加 9 米；新地图按真的坝顶高度 */top(k,h){return !this.WALL[k]?h:this.CR[k]>-900?Math.max(h,this.CR[k]):h+9},
 idx(x,z){const i=Math.floor((x-WO)/WC),j=Math.floor((z-WO)/WC);return i<0||j<0||i>=WN||j>=WN?-1:j*WN+i},
 cx(i){return WO+(i+0.5)*WC},
 seaAt(x,z){if(MAPC.blank)return false;if(GEN){const i=Math.round((x+3200)/10),j=Math.round((z+3200)/10);return i<1||j<1||i>639||j>639||!!GEN.sea[j*641+i]}const ds=x-coastX(z),e=Math.max(Math.abs(z)-(2650+40*Math.sin(x/190)),-x-(2550+40*Math.sin(z/170)));return ds>15||e>5},
 /* 开局：天然的河、湖、海都灌到海面高度 */
 init(){const{G,D,P,SEA,RIV}=this;P.fill(0);RIV.fill(-1);for(let j=0;j<WN;j++)for(let i=0;i<WN;i++){const k=j*WN+i,x=this.cx(i),z=this.cx(j);G[k]=this.top(k,height(x,z));SEA[k]=this.seaAt(x,z)?1:0;if(GEN){const w=genW(x,z);D[k]=SEA[k]?Math.max(0,SEAL-G[k]):w!=null?Math.max(0,w-G[k]):0}else D[k]=baseH(x,z)<-1.2?Math.max(0,SEAL-G[k]):0;
   /* 河：每格记住下游那一格，污水往下游漂 */if(RIV&&RIVOK()){const dr=Math.abs(x-riverX(z));if(dr<55&&baseH(x,z)<-1.2){const z2=z+WC,x2=riverX(z2)+(x-riverX(z)),k2=this.idx(x2,z2);if(k2>=0)RIV[k]=k2}}}
  if(GEN)for(const L of GEN.rl)for(let q=0;q<L.length;q++){const a=L[q],b=L[Math.min(L.length-1,q+2)],dx=Math.sign(Math.round((b.x-a.x)/14)),dz=Math.sign(Math.round((b.z-a.z)/14));if(!dx&&!dz)continue;for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++){const k=this.idx(a.x+u*WC,a.z+v*WC);if(k>=0&&D[k]>.3&&!SEA[k]){const k2=this.idx(a.x+u*WC+dx*WC,a.z+v*WC+dz*WC);if(k2>=0&&D[k2]>0)RIV[k]=k2}}}
  this.srcs();this.L=null;this.on=true;this.ver++;for(let n=0;n<40;n++)this.step(1)},
 /* 水源：地图自带的 + 玩家放的 */
 srcs(){const O=[];for(const s of[...(GEN?GEN.src:[]),...(this.USER||[]).filter(q=>!q.sk)]){const K=[];for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){const k=this.idx(s.x+u*WC,s.z+v*WC);if(k>=0&&(u===0||v===0))K.push(k)}O.push({K,q:s.q/K.length,lv:s.lv==null?1e9:s.lv})}this.SRC=O;this.SINK=[...(GEN&&GEN.sink||[]),...(this.USER||[]).filter(q=>q.sk).map(q=>({x:q.x,z:q.z,r:30,lv:q.lv}))].map(s=>{const K=[];for(let x=-s.r;x<=s.r;x+=WC)for(let z=-s.r;z<=s.r;z+=WC)if(Math.hypot(x,z)<=s.r){const k=this.idx(s.x+x,s.z+z);if(k>=0)K.push(k)}return{K,lv:s.lv}})},
 /* 地形改了：这几格重新量地面高度，水面不变（地面抬高了水就被挤掉） */
 ground(x0,z0,x1,z1){if(!this.on)return;const i0=Math.max(0,Math.floor((x0-WO)/WC)),i1=Math.min(WN-1,Math.floor((x1-WO)/WC)),j0=Math.max(0,Math.floor((z0-WO)/WC)),j1=Math.min(WN-1,Math.floor((z1-WO)/WC));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*WN+i,S=this.G[k]+this.D[k],g=this.top(k,height(this.cx(i),this.cx(j)));this.G[k]=g;if(this.D[k]>0)this.D[k]=Math.max(0,S-g)}this.ver++},
 /* 大坝挡水：坝占的格子当成一堵墙 */
 wall(x0,z0,x1,z1,on){const i0=Math.max(0,Math.floor((x0-WO)/WC)),i1=Math.min(WN-1,Math.floor((x1-WO)/WC)),j0=Math.max(0,Math.floor((z0-WO)/WC)),j1=Math.min(WN-1,Math.floor((z1-WO)/WC));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)this.WALL[j*WN+i]=on?1:0;this.ground(x0-1,z0-1,x1+1,z1+1)},
 wallLine(a,b,on,crest){const L=Math.hypot(b.x-a.x,b.z-a.z),n=Math.ceil(L/6);let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(let i=0;i<=n;i++){const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n,k=this.idx(x,z);if(k>=0){this.WALL[k]=on?1:0;this.CR[k]=on&&crest!=null?crest:-999}
   /* 斜着的坝：旁边一格也堵上，免得水从格子角上漏过去 */const k2=this.idx(x+WC*0.5,z);if(k2>=0&&Math.abs(b.x-a.x)>1&&Math.abs(b.z-a.z)>1){this.WALL[k2]=on?1:0;this.CR[k2]=on&&crest!=null?crest:-999}x0=Math.min(x0,x);z0=Math.min(z0,z);x1=Math.max(x1,x);z1=Math.max(z1,z)}this.ground(x0-WC,z0-WC,x1+WC,z1+WC)},
 /* 每座坝：上游、下游紧挨着坝的那几格 */
 damSet(L){this.DAMS=[];for(const v of L){if(v.crest==null||!v.a)continue;const dx=v.b.x-v.a.x,dz=v.b.z-v.a.z,l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l,S=[new Set(),new Set()];for(let t=0;t<=l;t+=8)for(const f of[1,-1])for(const o of[30,48,64]){const k=this.idx(v.a.x+dx/l*t+nx*f*o,v.a.z+dz/l*t+nz*f*o);if(k>=0&&!this.WALL[k]&&this.G[k]<v.crest-.6)S[f>0?0:1].add(k)}const mean=A=>{let s=0;for(const k of A)s+=this.G[k];return A.size?s/A.size:1e9},low=A=>{let m=[...A].map(k=>this.G[k]).sort((a,b)=>a-b);const c=m[Math.min(2,m.length-1)];return[...A].filter(k=>this.G[k]<=c+2.5).slice(0,14)};let[p,q]=S;if(v.flip==null){const s=A=>{let m=-1e9;for(const k of A)if(this.D[k]>.2)m=Math.max(m,this.G[k]+this.D[k]);return m};const r1=[...p].some(k=>q.has(this.RIV[k]))?1:0;/* 看河往哪边流 */let d=0;for(const k of p)if(this.RIV[k]>=0){const r=this.RIV[k],ii=r%WN-k%WN,jj=Math.floor(r/WN)-Math.floor(k/WN);d+=-(ii*nx+jj*nz)}for(const k of q)if(this.RIV[k]>=0){const r=this.RIV[k],ii=r%WN-k%WN,jj=Math.floor(r/WN)-Math.floor(k/WN);d+=-(ii*nx+jj*nz)}if(Math.abs(d)<.5)d=s(p)-s(q)||mean(p)-mean(q);v.flip=d>=0?0:1}if(v.flip)[p,q]=[q,p];this.DAMS.push({v,su:0,sd:0,crest:v.crest,up:low(p),dn:low(q),q:v.flow||0,head:v.head||0})}},
 /* 存、取水：只记不是海的格子，单位厘米 */
 pack(){const o=[];let z=0;for(let k=0;k<WN*WN;k++){const d=this.SEA[k]?0:Math.min(9999,Math.round(this.D[k]*50));if(d<2){z++;continue}if(z){o.push(-z);z=0}o.push(d)}return o},
 unpack(o){let k=0;const S=this.SEA;for(let i=0;i<WN*WN;i++)if(!S[i])this.D[i]=0;for(const v of o){if(v<0)k-=v;else{if(k<WN*WN&&!S[k])this.D[k]=v/50;k++}}this.ver++},
 /* 水源进水、出水口、大坝过水 */
 inout(){const{G,D}=this;
   for(const s of this.SRC)for(const k of s.K)if(G[k]+D[k]<s.lv){D[k]+=s.q;this.wake(k)}for(const s of this.SINK)for(const k of s.K)if(G[k]+D[k]>s.lv)D[k]=Math.max(0,s.lv-G[k]);
   /* 大坝：蓄到快满才开闸，水从水轮机过去发电；没满时只放一点点 */for(const d of this.DAMS)if(d.up.length&&d.dn.length){let a=0,b=0;for(const k of d.up)a+=G[k]+D[k];for(const k of d.dn)b+=G[k]+D[k];a/=d.up.length;b/=d.dn.length;d.su=a;d.sd=b;d.head=Math.max(0,a-b);this.hold(d);const gt=d.v&&d.v.gate||0,op=gt===1?1:gt===2?0:clamp((a-(d.crest-2.6))/1.6,0,1);let q=d.head<.5?0:(.12+op*op*2.4);let m=0;for(const k of d.up){const t=Math.min(D[k]*.3,q/d.up.length);D[k]-=t;m+=t}for(const k of d.dn){D[k]+=m/d.dn.length;this.wake(k)}d.q+=(m-d.q)*.02;if(d.v){d.v.head=+d.head.toFixed(2);d.v.flow=d.q;d.v.hs=d.v.hs==null?d.head:d.v.hs+(d.head-d.v.hs)*.01;/* 两边都跟海面一样平：水不往下流，改成靠潮水涨落发电 */const sea=-1.2+(this.surge||0);d.v.tide=Math.abs(a-sea)<.45&&Math.abs(b-sea)<.45}}
 },
 /* 闸关死：上游的水出不去，越积越高，漫过岸就淹进城里。靠海的河也一样 */
 hold(d){const v=d.v,{G,D,SEA,WALL}=this;if(!v)return;if(v.gate!==2){if(v._rg){for(const k of v._sk)SEA[k]=1;v._rg=null;v._sk=null;v._lv=null;this.L=null;this.list()}return}
  if(!v._rg){const st=d.up.slice(),S=new Set(st),mx=v.x,mz=v.z,nx=Math.cos(v.ang+Math.PI/2),dx=v.b.x-v.a.x,dz=v.b.z-v.a.z,l=Math.hypot(dx,dz)||1,ux=-dz/l,uz=dx/l;let s0=0;for(const k of d.up)s0+=(this.cx(k%WN)-mx)*ux+(this.cx(Math.floor(k/WN))-mz)*uz;const f=Math.sign(s0)||1;while(st.length){const k=st.pop();for(const e of[k+1,k-1,k+WN,k-WN]){if(e<0||e>=WN*WN||S.has(e)||WALL[e]||D[e]<.05)continue;const x=this.cx(e%WN)-mx,z=this.cx(Math.floor(e/WN))-mz;if(Math.hypot(x,z)>520||(x*ux+z*uz)*f<4)continue;S.add(e);st.push(e)}}v._rg=[...S];v._sk=v._rg.filter(k=>SEA[k]);for(const k of v._sk)SEA[k]=0;v._lv=d.su}
  v._lv=Math.min(v.crest+.3,v._lv+.006);for(const k of v._rg){const t=v._lv-G[k];if(D[k]<t)D[k]+=Math.min(.06,t-D[k]);this.wake(k)}},
 wake(k){const L=this.L;if(L&&!this.IN[k]){this.IN[k]=1;L.push(k)}},
 /* 新地图的水：有惯性，会涌、会冲；只算有水的格子，省电 */
 list(){const N=WN,L=this.L=[],I=this.IN=new Uint8Array(N*N),S=this.SEA,D=this.D;this.FX.fill(0);this.FZ.fill(0);this.dd=new Float32Array(N*N);for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const k=j*N+i;if(S[k]?!S[k-1]||!S[k+1]||!S[k-N]||!S[k+N]:D[k]>.002){I[k]=1;L.push(k)}}},
 stepG(n){if(!this.L)this.list();const{G,D,P,FX,FZ,VX,VZ,SEA,RIV,IN,dd}=this,N=WN,lv=SEAL+this.surge,g=.13,dm=.962;
  for(let it=0;it<n;it++){this.inout();const L=this.L;let m=0;
   for(let q=0;q<L.length;q++){const k=L[q];if(!SEA[k]&&D[k]<.002){IN[k]=0;D[k]=0;P[k]=0;VX[k]=VZ[k]=FX[k]=FZ[k]=0;if(!IN[k-1])FX[k-1]=0;if(!IN[k-N])FZ[k-N]=0;continue}L[m++]=k;if(SEA[k])D[k]=Math.max(0,lv-G[k])}L.length=m;
   const ex=(F,a,b)=>{let f=F[a]*dm+g*(G[a]+D[a]-G[b]-D[b]);if(f>0?D[a]<=0:D[b]<=0)f=0;F[a]=f};
   for(let q=0;q<m;q++){const k=L[q],i=k%N;if(i<1||i>N-2||k<N||k>=N*N-N)continue;ex(FX,k,k+1);ex(FZ,k,k+N);if(!IN[k-1])ex(FX,k-1,k);if(!IN[k-N])ex(FZ,k-N,k)}
   for(let q=0;q<m;q++){const k=L[q],a=Math.max(0,FX[k]),b=Math.max(0,-FX[k-1]),c=Math.max(0,FZ[k]),d=Math.max(0,-FZ[k-N]),o=a+b+c+d,mx=D[k]*.7;if(o>mx){const s=mx/o;if(a)FX[k]*=s;if(b)FX[k-1]*=s;if(c)FZ[k]*=s;if(d)FZ[k-N]*=s}}
   for(let q=0;q<m;q++){const k=L[q];let f=FX[k];if(f>0){dd[k]-=f;dd[k+1]+=f}f=FX[k-1];if(f<0){dd[k]+=f;dd[k-1]-=f}f=FZ[k];if(f>0){dd[k]-=f;dd[k+N]+=f}f=FZ[k-N];if(f<0){dd[k]+=f;dd[k-N]-=f}}
   for(let q=0;q<m;q++){const k=L[q],p=P[k];if(p>.002&&D[k]>.03){let mv=0;const tr=(k2,f)=>{if(f<=0)return;const a=p*Math.min(.45,f/D[k]);P[k2]+=a;mv+=a};tr(k+1,FX[k]);tr(k-1,-FX[k-1]);tr(k+N,FZ[k]);tr(k-N,-FZ[k-N]);P[k]=Math.max(0,(P[k]-mv)*.9992);if(SEA[k])P[k]*=.95}else if(p&&p<=.002)P[k]=0}
   for(let q=0;q<m;q++){const k=L[q];for(const e of[k,k+1,k-1,k+N,k-N]){const t=dd[e];if(!t)continue;dd[e]=0;if(SEA[e])continue;D[e]=Math.max(0,D[e]+t);if(!IN[e]){IN[e]=1;L.push(e)}}if(!SEA[k]&&D[k]<.35&&RIV[k]<0)D[k]=Math.max(0,D[k]-.0006);VX[k]=VX[k]*.94+(FX[k]+FX[k-1])*.03;VZ[k]=VZ[k]*.94+(FZ[k]+FZ[k-N])*.03}}
  this.ver++},
 /* 走一步：每格的水往比它水面低的邻居流一点 */
 step(n){if(!this.on)return;if(GEN)return this.stepG(n);const{G,D,P,FX,FZ,VX,VZ,SEA,RIV}=this,N=WN,lv=SEAL+this.surge;
  for(let it=0;it<n;it++){
   this.inout();
   for(let j=0;j<N;j++){const r=j*N;for(let i=0;i<N;i++){const k=r+i,d=D[k],S=G[k]+d;
     if(i<N-1){const k2=k+1,d2=D[k2];if(d>0||d2>0){const dS=S-(G[k2]+d2);FX[k]=dS>0?Math.min(dS*0.22,d*0.24):-Math.min(-dS*0.22,d2*0.24)}else FX[k]=0}else FX[k]=0;
     if(j<N-1){const k2=k+N,d2=D[k2];if(d>0||d2>0){const dS=S-(G[k2]+d2);FZ[k]=dS>0?Math.min(dS*0.22,d*0.24):-Math.min(-dS*0.22,d2*0.24)}else FZ[k]=0}else FZ[k]=0}}
   for(let j=0;j<N;j++){const r=j*N;for(let i=0;i<N;i++){const k=r+i;let dd=-FX[k]-FZ[k];if(i>0)dd+=FX[k-1];if(j>0)dd+=FZ[k-N];
     D[k]=Math.max(0,D[k]+dd);if(SEA[k])D[k]=Math.max(0,lv-G[k]);VX[k]=VX[k]*0.9+FX[k]*0.1;VZ[k]=VZ[k]*0.9+FZ[k]*0.1}}
   /* 污染：跟着水流搬到下游格子，河里额外往下游漂，慢慢变淡 */
   for(let k=0;k<N*N;k++){const p=P[k];if(p<0.002){P[k]=0;continue}const d=D[k];if(d<0.05){P[k]*=0.9;continue}const ii=k%N;let mv=0;
    const tr=(k2,f)=>{if(k2<0||f<=0)return;const a=p*Math.min(0.45,f/d);P[k2]+=a;mv+=a};
    tr(ii<N-1?k+1:-1,FX[k]);tr(ii>0?k-1:-1,ii>0?-FX[k-1]:0);tr(k+N<N*N?k+N:-1,FZ[k]);tr(k-N>=0?k-N:-1,k-N>=0?-FZ[k-N]:0);
    if(RIV[k]>=0){const a=p*0.06;P[RIV[k]]+=a;mv+=a}P[k]=Math.max(0,(p-mv)*0.999);if(SEA[k])P[k]*=0.97}}
  this.ver++},
 /* 自己画的河、湖：按画的样子直接算，不用等水流过来 */own:null, depth(x,z){if(this.own){const o=this.own(x,z);if(o>0)return o}const k=this.idx(x,z);return k<0?0:this.D[k]},
 surf(x,z){const k=this.idx(x,z);return k<0?SEAL:this.G[k]+this.D[k]},
 pol(x,z,r){if(!r){const k=this.idx(x,z);return k<0?0:this.P[k]}let m=0;for(let dz=-r;dz<=r;dz+=WC)for(let dx=-r;dx<=r;dx+=WC){const k=this.idx(x+dx,z+dz);if(k>=0&&this.D[k]>0.2)m=Math.max(m,this.P[k])}return m},
 /* 往水里倒东西（污水口）：加水量和污染 */
 pour(x,z,vol,pol){const k=this.idx(x,z);if(k<0)return;this.D[k]+=vol;this.P[k]=Math.min(5,this.P[k]+pol)},
 /* 抽水（水泵）：周围最近的有水的格子 */
 wetNear(x,z,r){let best=-1,bd=1e9;for(let dz=-r;dz<=r;dz+=WC)for(let dx=-r;dx<=r;dx+=WC){const k=this.idx(x+dx,z+dz);if(k>=0&&this.D[k]>0.5){const d=dx*dx+dz*dz;if(d<bd){bd=d;best=k}}}return best}};
const RIVOK=()=>!!RIV;
const isWater=p=>{if(WAT.on)return WAT.depth(p.x,p.z)>0.4;if(!GEN)return height(p.x,p.z)<-1.2;const w=genW(p.x,p.z);return w!=null&&w-height(p.x,p.z)>.4};
/* 水面高度，没水是 null */const wsurf=p=>!isWater(p)?null:WAT.on?WAT.surf(p.x,p.z):GEN?genW(p.x,p.z):-1.2;
/* 这里算不算水边、水下（不能盖房子） */const lowWet=(x,z,k)=>{if(!GEN)return height(x,z)<(k||-0.2);if(WAT.on)return WAT.depth(x,z)>.2;const w=genW(x,z);return w!=null&&w-height(x,z)>.15};
const TILE=1000,TILEP=[300,800,1500,3000,5000,8000,12000,18000,22000,26000,30000,34000,38000,42000,46000,50000,55000,60000,65000,70000,76000,82000,88000,94000];
const isMtn=p=>height(p.x,p.z)>1;
/* 自然资源：工业区建在资源上会变成专业工业 */
const RES={farm:{n:'农业',b:'农场',c:'#9bd35a'},forest:{n:'林业',b:'伐木场',c:'#2f7a34'},ore:{n:'矿业',b:'矿场',c:'#a07a5a'},oil:{n:'石油',b:'油井',c:'#3a3a3a'}};
/* 跟天际线一样：石油和矿是会采完的（每 40 米一格记录挖掉了多少），农业、林业可以一直用 */
const RUSE=new Map(),rkey=(x,z)=>Math.floor(x/40)+','+Math.floor(z/40),resLeft=(x,z)=>Math.max(0,1-(RUSE.get(rkey(x,z))||0));
function resAt(x,z){const r=resAt0(x,z);if((r==='ore'||r==='oil')&&resLeft(x,z)<=0)return null;return r}
/* 地图编辑器里画的资源（每 40 米一格，'' 表示这里没有资源），优先于地图自带的 */
const RESP=new Map();
/* 风力：跟天际线一样，高的地方、海边、开阔的地方风大（0~1），风力发电机按风力发电 */
const windAt=(x,z)=>{const h=height(x,z),cd=Math.abs(x-coastX(z)),sea=cd<400?0.25*(1-cd/400):0;return clamp(0.35+Math.max(0,h)/70+sea+0.12*Math.sin(x/430+z/610),0.1,1)};
function resAt0(x,z){{const k=rkey(x,z);if(RESP.has(k))return RESP.get(k)||null}if(GEN){const h=genH(x,z),a=Math.sin(x/230+1.3)*Math.cos(z/260-.4),b=Math.sin(x/190-2.1)*Math.cos(z/170+.9),t=MAPC.theme;if(h>GEN.H+16&&a>.25)return'ore';if(b>.62&&(t==='desert'||t==='tropic'||h<4))return'oil';if(t!=='desert'&&a<-.45&&h<GEN.H+8)return'farm';if(t!=='desert'&&b<-.42)return'forest';return null}for(const m of MTN){const d=Math.hypot(x-m.x,z-m.z)/m.r;if(d>=0.92&&d<1.4)return 'ore'}
 const dc=coastX(z)-x;if(dc<260&&dc>40&&z<-150)return 'oil';
 const dr=Math.abs(x-riverX(z));if(dr>70&&dr<300&&z>150)return 'farm';
 if(Math.sin(x/160+0.7)*Math.cos(z/140-1.1)+0.4*Math.sin((x-z)/95)>0.85)return 'forest';
 return null}
function tileOf(p){return{i:Math.floor((p.x+1500)/TILE),j:Math.floor((p.z+1500)/TILE)}}

/* ---------- 道路网络 ---------- */
class Net{
 constructor(){this.nodes=new Map();this.segs=new Map();this.nid=1;this.unlocked=new Set(['1,1'])}
 /* 「不受限制」打开：整张图都能动 */
 inBounds(p){return this.fr&&Math.abs(p.x)<2400&&Math.abs(p.z)<2400?true:this.inB0(p)}
 inB0(p){const t=tileOf(p);return t.i>=-1&&t.j>=-1&&t.i<4&&t.j<4&&this.unlocked.has(t.i+','+t.j)}
 addNode(x,z){const id=this.nid++;this.nodes.set(id,{id,x,z,segs:new Set()});return id}
 nodeAt(x,z){for(const n of this.nodes.values())if(Math.hypot(n.x-x,n.z-z)<1)return n.id;return this.addNode(x,z)}
 curveOf(s){const a=this.nodes.get(s.a),b=this.nodes.get(s.b);return[{x:a.x,z:a.z},{x:s.cx,z:s.cz},{x:b.x,z:b.z}]}
 _cache(s){const c=this.curveOf(s);s.len=Bz.len(c);s.pn=clamp(Math.ceil(s.len/8),12,160);s.poly=Bz.poly(c,s.pn);s.bb=bbox(s.poly,0)}
 inh(n,o){if(n&&o&&o.st)n.st=o.st;if(n&&o&&o.nm!=null)n.nm=o.nm;if(n&&o&&o.cn)n.cn=o.cn;return n}
 addSeg(a,b,ctrl,type,locked,lv){const id=this.nid++,s={id,a,b,cx:ctrl.x,cz:ctrl.z,type,locked:!!locked,lv:lv||0,nm:id};this.sver=(this.sver||0)+1;this.segs.set(id,s);
  this.nodes.get(a).segs.add(id);this.nodes.get(b).segs.add(id);this._cache(s);return s}
 removeSeg(id,keep){const s=this.segs.get(id);if(!s)return;this.segs.delete(id);this.sver=(this.sver||0)+1;
  for(const n of[s.a,s.b]){const nd=this.nodes.get(n);if(!nd)continue;nd.segs.delete(id);if(!keep&&!nd.segs.size)this.nodes.delete(n)}}
 /* 同一条街：在每个路口把方向最顺的两段同类路连起来，整条街用最早那一段的名字 */
 street(s){if(this._stV!==this.sver||!this._st){const par=new Map(),f=x=>{while(par.get(x)!==x){par.set(x,par.get(par.get(x)));x=par.get(x)}return x};for(const id of this.segs.keys())par.set(id,id);
   const cls=g=>RT[g.type].hw?'h':g.type==='ramp'||RT[g.type].ped?'x'+g.id:RT[g.type].oneway?'o':'r';
   for(const nd of this.nodes.values()){const ids=[...nd.segs].filter(id=>this.segs.has(id));if(ids.length<2)continue;const pr=[];
    for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){const A=this.segs.get(ids[i]),B=this.segs.get(ids[j]);if(cls(A)!==cls(B))continue;const da=this.outDir(A.id,nd.id),db=this.outDir(B.id,nd.id),dot=da.x*db.x+da.z*db.z;if(dot<-0.8)pr.push([dot,A.id,B.id])}
    pr.sort((a,b)=>a[0]-b[0]);const used=new Set();for(const[,x,y]of pr){if(used.has(x)||used.has(y))continue;used.add(x);used.add(y);par.set(f(x),f(y))}}
   const nm=new Map();for(const g of this.segs.values()){const r=f(g.id),v=g.nm??g.id;if(!nm.has(r)||v<nm.get(r))nm.set(r,v)}
   this._st=new Map();for(const id of this.segs.keys())this._st.set(id,nm.get(f(id)));this._stV=this.sver}
  return this._st.get(s.id)??s.nm??s.id}
 between(a,b){for(const id of this.nodes.get(a).segs){const s=this.segs.get(id);if((s.a===a&&s.b===b)||(s.a===b&&s.b===a))return s}return null}
 outDir(id,node){const s=this.segs.get(id);if(!s||!this.nodes.has(s.a)||!this.nodes.has(s.b))return{x:1,z:0};/* 路刚被移走/拆掉时，还没换路线的车不报错 */const c=this.curveOf(s);if(s.a===node)return Bz.tan(c,0);const t=Bz.tan(c,1);return{x:-t.x,z:-t.z}}
 setType(id,type){const s=this.segs.get(id);s.type=type;this.sver=(this.sver||0)+1;this._cache(s)}
 /* 只拆掉一段路中间的一截（t0 到 t1），两头留着 */
 cutPart(sid,t0,t1){const g=this.segs.get(sid);if(!g||g.locked)return false;if(t0>t1)[t0,t1]=[t1,t0];t0=clamp(t0,0,1);t1=clamp(t1,0,1);if(t1-t0<1e-3)return false;
  const c=this.curveOf(g),keep=[];if(t0>0.02)keep.push([0,t0]);if(t1<0.98)keep.push([t1,1]);this.removeSeg(sid,true);
  for(const[a,b]of keep){const sc=Bz.sub(c,a,b),A=a===0?g.a:this.addNode(sc[0].x,sc[0].z),B=b===1?g.b:this.addNode(sc[2].x,sc[2].z);if(!this.nodes.has(A)||!this.nodes.has(B))continue;const n=this.inh(this.addSeg(A,B,sc[1],g.type,false,g.lv),g);if(g.vmax)n.vmax=g.vmax}for(const n of[g.a,g.b]){const nd=this.nodes.get(n);if(nd&&!nd.segs.size)this.nodes.delete(n)}return true}
 reverse(id){const s=this.segs.get(id);[s.a,s.b]=[s.b,s.a];this._cache(s)}
 waterLen(s){let w=0;for(let i=1;i<s.poly.length;i++)if(isWater(V.lerp(s.poly[i-1],s.poly[i],0.5)))w+=V.d(s.poly[i-1],s.poly[i]);return w}
 stats(){let len=0,junc=0;for(const s of this.segs.values())len+=s.len;for(const n of this.nodes.values())if(n.segs.size>=3)junc++;return{len,junc}}

 /* 吸附：优先吸到节点，其次吸到路段上 */
 snap(p,r,f){let best=null,bd=r;
  for(const n of this.nodes.values()){if(f&&![...n.segs].some(id=>f(this.segs.get(id))))continue;const d=Math.hypot(n.x-p.x,n.z-p.z);if(d<bd){bd=d;best={node:n.id,x:n.x,z:n.z}}}
  if(best)return best;
  let bs=null;bd=Infinity;
  for(const s of this.segs.values()){if(f&&!f(s))continue;const lim=Math.min(r*0.5,6)+RT[s.type].w/2+RT[s.type].side*0.5;if(p.x<s.bb.x0-lim||p.x>s.bb.x1+lim||p.z<s.bb.z0-lim||p.z>s.bb.z1+lim)continue;
   const h=distPoly(p,s.poly);if(h.d<lim&&h.d<bd){bd=h.d;bs={s,h}}}
  if(bs){const t=(bs.h.i+bs.h.f)/bs.s.pn,P=Bz.pt(this.curveOf(bs.s),t);
   for(const n of[bs.s.a,bs.s.b]){const nd=this.nodes.get(n);if(Math.hypot(nd.x-P.x,nd.z-P.z)<8)return{node:n,x:nd.x,z:nd.z}}
   return{seg:bs.s.id,t,x:P.x,z:P.z}}
  return{x:p.x,z:p.z}}
 pick(p,extra){let best=null,bd=Infinity;
  for(const s of this.segs.values()){const lim=RT[s.type].w/2+extra;if(p.x<s.bb.x0-lim||p.x>s.bb.x1+lim||p.z<s.bb.z0-lim||p.z>s.bb.z1+lim)continue;
   const d=distPoly(p,s.poly).d;if(d<lim&&d<bd){bd=d;best=s}}return best}

 /* 规划：检查能不能修、算出路口切分，但不改动网络 */
 /* 路的开头或结尾跟老路贴得太近（角度太小）时，自动往外掰一点再试，不再直接拦住 */
 planBuild(curves,type,sA,sB,lv,opt){const R=this.planBuild0(curves,type,sA,sB,lv,opt);opt=opt||{};
  if(R.ok||opt.noAng||!/方向几乎重合|夹角太小/.test(R.reason||''))return R;
  const nc=this.nudge(curves,type,sA,sB,lv||0,opt);if(!nc)return R;const R2=this.planBuild0(nc,type,sA,sB,lv,opt);if(R2.ok)R2.nudged=1;return R2.ok?R2:R}
 nudge(curves,type,sA,sB,lv,opt){const T=RT[type],ramp=T.oneway||lv!==0||!!opt.branch,n=curves.length,out=curves.map(c=>c.map(p=>({x:p.x,z:p.z})));let did=false;
  const rot=(c,o,a)=>{const C=Math.cos(a),S=Math.sin(a),dx=c.x-o.x,dz=c.z-o.z;return{x:o.x+dx*C-dz*S,z:o.z+dx*S+dz*C}};
  for(const[sn,ci,end]of[[sA,0,false],[sB,n-1,true]]){const c=out[ci],t=Bz.tan(c,end?1:0),d=end?{x:-t.x,z:-t.z}:t;let dirs=[],og=false;
   if(sn.node){const nd=this.nodes.get(sn.node);if(!nd)continue;const same=[...nd.segs].filter(id=>(this.segs.get(id).lv||0)===lv);og=same.some(id=>RT[this.segs.get(id).type].oneway);dirs=same.map(id=>this.outDir(id,sn.node))}
   else if(sn.seg&&this.segs.has(sn.seg)&&(this.segs.get(sn.seg).lv||0)===lv){const s=this.segs.get(sn.seg),u=Bz.tan(this.curveOf(s),sn.t);og=RT[s.type].oneway;dirs=[u,{x:-u.x,z:-u.z}]}
   if(!dirs.length)continue;const need=(ramp||og?2:15)*Math.PI/180+1.5*Math.PI/180;
   let best=null,ba=9;for(const e of dirs){const a=Math.acos(clamp(d.x*e.x+d.z*e.z,-1,1));if(a<ba){ba=a;best=e}}
   if(ba>=need||need-ba>25*Math.PI/180)continue;
   const P0=end?c[2]:c[0],far=end?out[0][0]:out[n-1][2];let cr=best.x*d.z-best.z*d.x;if(Math.abs(cr)<1e-4)cr=best.x*(far.z-P0.z)-best.z*(far.x-P0.x);const sg=cr>=0?1:-1;
   /* 方向点离端点太近时掰不动：先把它拉远一点 */
   let P1=c[1];const L=Math.hypot(P1.x-P0.x,P1.z-P0.z);if(L<1){const q=end?c[0]:c[2];P1={x:P0.x+(q.x-P0.x)*0.4,z:P0.z+(q.z-P0.z)*0.4}}
   c[1]=rot(P1,P0,sg*(need-ba));did=true}
  return did?out:null}
 planBuild0(curves,type,sA,sB,lv,opt){lv=lv||0;opt=opt||{};
  const T=RT[type],R={ok:false,reason:'',cost:0,len:0,bridge:0,curves,type,lv};const n=curves.length;if(!n)return R;
  const polys=[];let total=0,bridge=0;
  for(const c of curves){const L=Bz.len(c),p=Bz.poly(c,clamp(Math.ceil(L/3),8,200));polys.push(p);
   for(let i=1;i<p.length;i++){const d=V.d(p[i-1],p[i]);total+=d;if(isWater(V.lerp(p[i-1],p[i],0.5)))bridge+=d}}
  if(lv)bridge=0;R.len=total;R.bridge=bridge;R.cost=Math.round(lv>0?total*T.price*(1.5+lv):lv===-1?total*T.price*4:(total-bridge)*T.price+bridge*T.price*2);
  if(total<6){R.reason='路太短了';return R}
  for(const p of polys)for(const q of p)if(!this.inBounds(q)){R.reason='超出可建区域';return R}
  if(lv!==-1&&!opt.terrain)for(const p of polys)for(const q of p)if(isMtn(q)){R.reason='这里是山：选“隧道”才能穿过去';return R}
  if(!opt.free)for(const c of curves)if(Bz.minR(c)<T.minR){R.reason='弯太急了，'+T.n+'转弯半径至少 '+T.minR+' 米';return R}
  const splits=new Map();let kc=0;
  const splitRef=(s,t,x,z)=>{for(const id of[s.a,s.b]){const nd=this.nodes.get(id);if(Math.hypot(nd.x-x,nd.z-z)<6)return{node:id}}
   let arr=splits.get(s.id);if(!arr)splits.set(s.id,arr=[]);for(const e of arr)if(Math.hypot(e.x-x,e.z-z)<6)return{split:e.key};
   const key='k'+(kc++),P=Bz.pt(this.curveOf(s),t);arr.push({t,key,x:P.x,z:P.z});return{split:key}};
  const refOf=sn=>sn.node?{node:sn.node}:sn.seg?splitRef(this.segs.get(sn.seg),sn.t,sn.x,sn.z):{free:{x:sn.x,z:sn.z}};
  const ramp=T.oneway||lv!==0||!!opt.branch,MSG=ramp?'和已有道路方向几乎重合（至少要分开 2°），把方向稍微拉开一点':'和已有道路夹角太小（至少 15°）：把方向拉开一点；做立交匝道请用单行道、高速或高架',angOK=(d,dirs,mn)=>dirs.every(e=>Math.acos(clamp(d.x*e.x+d.z*e.z,-1,1))>=(mn||MINANG));const MRAMP=2*Math.PI/180;
  const A=curves[0][0],B=curves[n-1][2];
  if(!opt.noAng)for(const[sn,c,end]of[[sA,curves[0],false],[sB,curves[n-1],true]]){
   const t=Bz.tan(c,end?1:0),d=end?{x:-t.x,z:-t.z}:t;
   if(sn.node){const nd=this.nodes.get(sn.node);if(nd.segs.size>=6){R.reason='这个路口连的路太多了';return R}
    const same=[...nd.segs].filter(id=>(this.segs.get(id).lv||0)===lv),og=same.some(id=>RT[this.segs.get(id).type].oneway);if(!angOK(d,same.map(id=>this.outDir(id,sn.node)),ramp||og?MRAMP:0)){R.reason=MSG;return R}}
   else if(sn.seg&&(this.segs.get(sn.seg).lv||0)===lv){const s=this.segs.get(sn.seg),u=Bz.tan(this.curveOf(s),sn.t);if(!angOK(d,[u,{x:-u.x,z:-u.z}],ramp||RT[s.type].oneway?MRAMP:0)){R.reason=MSG;return R}}}
  if(sA.node&&sB.node&&sA.node===sB.node&&n===1){R.reason='起点和终点是同一个路口';return R}
  const cuts=curves.map(()=>[]),skips=[];
  for(const[sn,P]of[[sA,A],[sB,B]])if(sn.node||sn.seg)skips.push({x:P.x,z:P.z,r:ramp?90:32});
  for(let i=0;i<n;i++){const p=polys[i],bb=bbox(p,0),c=curves[i];
   for(const s of this.segs.values()){if((s.lv||0)!==lv||!bbOver(bb,s.bb)||(opt.ignore&&opt.ignore.has(s.id)))continue;const q=s.poly,cs=this.curveOf(s);
    for(let a=1;a<p.length;a++){const sa={x0:Math.min(p[a-1].x,p[a].x),x1:Math.max(p[a-1].x,p[a].x),z0:Math.min(p[a-1].z,p[a].z),z1:Math.max(p[a-1].z,p[a].z)};
     if(!bbOver(sa,s.bb))continue;
     for(let b=1;b<q.length;b++){const h=segX(p[a-1],p[a],q[b-1],q[b]);if(!h)continue;
      const x=p[a-1].x+(p[a].x-p[a-1].x)*h.u,z=p[a-1].z+(p[a].z-p[a-1].z)*h.u,X={x,z};
      if((sA.node||sA.seg)&&V.d(X,A)<6)continue;if((sB.node||sB.seg)&&V.d(X,B)<6)continue;
      const tn=(a-1+h.u)/(p.length-1),to=(b-1+h.v)/s.pn,dn=Bz.tan(c,tn),dold=Bz.tan(cs,to);
      const ang=Math.acos(clamp(Math.abs(dn.x*dold.x+dn.z*dold.z),0,1));
      if(ang<10*Math.PI/180&&!opt.free){R.reason='和别的路交叉的角度太小（至少 10°）。想从上面或下面穿过去，请选高架或隧道';return R}
      const ref=splitRef(s,to,x,z),r=Math.min(60,(T.w+RT[s.type].w)/2/Math.sin(ang)+4);
      cuts[i].push({t:tn,ref,x,z});skips.push({x,z,r})}}}}
  const joints=new Array(n+1).fill(null);joints[0]=refOf(sA);joints[n]=refOf(sB);
  for(let i=0;i<n;i++){cuts[i].sort((a,b)=>a.t-b.t);const keep=[];
   for(const c of cuts[i]){if(keep.length&&V.d(keep[keep.length-1],c)<5)continue;
    if(i>0&&!joints[i]&&V.d(c,curves[i][0])<5){joints[i]=c.ref;continue}
    if(i<n-1&&!joints[i+1]&&V.d(c,curves[i][2])<5){joints[i+1]=c.ref;continue}
    keep.push(c)}cuts[i]=keep}
  const nearEnd=q=>((sA.node||sA.seg)&&V.d(q,A)<Math.max(30,T.w*2.5))||((sB.node||sB.seg)&&V.d(q,B)<Math.max(30,T.w*2.5)),tight=T.oneway||T.hw;
  const adj=new Set();if(opt.branch)for(const sn of[sA,sB]){if(sn.seg)adj.add(sn.seg);if(sn.node){const nd=this.nodes.get(sn.node);if(nd)for(const id of nd.segs)adj.add(id)}}
  for(const p of polys)for(const q of p){if(skips.some(k=>V.d(k,q)<k.r)||nearEnd(q))continue;
   for(const s of this.segs.values()){if((s.lv||0)!==lv||adj.has(s.id)||(opt.ignore&&opt.ignore.has(s.id)))continue;const hw=opt.free?(T.w+RT[s.type].w)*0.22:(T.w+RT[s.type].w)/2+((tight||RT[s.type].oneway)?-0.6:0.5);if(q.x<s.bb.x0-hw||q.x>s.bb.x1+hw||q.z<s.bb.z0-hw||q.z>s.bb.z1+hw)continue;
    if(distPoly(q,s.poly).d<hw){R.reason='离已有道路太近';return R}}}
  R.ok=true;R.splits=splits;R.cuts=cuts;R.joints=joints;return R}

 /* 执行规划 */
 applyPlan(R){if(!R||!R.ok)return false;const keyNode=new Map();
  for(const[sid,arr]of R.splits){const s=this.segs.get(sid);if(!s)continue;const c=this.curveOf(s);arr.sort((a,b)=>a.t-b.t);
   const ids=[s.a],ts=[0];for(const e of arr){const id=this.addNode(e.x,e.z);keyNode.set(e.key,id);ids.push(id);ts.push(e.t)}ids.push(s.b);ts.push(1);
   this.removeSeg(sid,true);for(let k=0;k<ids.length-1;k++){const sc=Bz.sub(c,ts[k],ts[k+1]),ns=this.inh(this.addSeg(ids[k],ids[k+1],sc[1],s.type,s.locked,s.lv),s);const g=this.segs.get(typeof ns==='number'?ns:ns&&ns.id);if(g){if(s.vmax)g.vmax=s.vmax;if(s.toll)g.toll=1}}}
  const res=r=>r.node?r.node:r.split?keyNode.get(r.split):this.nodeAt(r.free.x,r.free.z);
  const n=R.curves.length,J=R.joints.map((r,i)=>r?res(r):this.nodeAt(R.curves[i][0].x,R.curves[i][0].z));
  for(let i=0;i<n;i++){const c=R.curves[i],pts=[{t:0,id:J[i]},...R.cuts[i].map(k=>({t:k.t,id:res(k.ref)})),{t:1,id:J[i+1]}];
   for(let k=0;k<pts.length-1;k++){const a=pts[k],b=pts[k+1];if(a.id===b.id||b.t-a.t<1e-4||this.between(a.id,b.id))continue;
    {const ns=this.addSeg(a.id,b.id,Bz.sub(c,a.t,b.t)[1],R.type,false,R.lv);/* 设置里选了「新修的路不带人行道」 */if(globalThis.__noSide&&RT[R.type].side&&!RT[R.type].ped&&!RT[R.type].rail)ns.st=(ns.st||0)|8}}}
  for(const nd of[...this.nodes.values()])if(!nd.segs.size)this.nodes.delete(nd.id);
  return true}

 /* 节点高度：连着地面路就是地面，否则跟着高架/隧道 */
 nodeLv(id){const nd=this.nodes.get(id);if(nd&&nd.segs.size===1){const g=this.segs.get([...nd.segs][0]);if(g&&g.lv>0&&RT[g.type].ped)return 0}let hi=0,lo=0,g=false;if(nd)for(const sid of nd.segs){const l=this.segs.get(sid).lv||0;if(!l)g=true;else if(l>0)hi=Math.max(hi,l);else lo=-1}return g?0:hi||lo}
 /* ---------- 立交模型：像都市天际线一样，整个放下去；范围内的路自动拆掉，四个出口接回原来的路 ---------- */
 prefabPieces(kind,tA,tB,sc){sc=sc||1;const D=Math.PI/180,P=[],arc=(cx,cy,R,t0,t1,k)=>{const o=[];for(let i=0;i<k;i++){const u0=t0+(t1-t0)*i/k,u1=t0+(t1-t0)*(i+1)/k,um=(u0+u1)/2,f=1/Math.cos((u1-u0)/2);o.push([[cx+R*Math.cos(u0),cy+R*Math.sin(u0)],[cx+R*f*Math.cos(um),cy+R*f*Math.sin(um)],[cx+R*Math.cos(u1),cy+R*Math.sin(u1)]])}return o};
  const line=(pts,type,lv)=>{for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];P.push({c:[a,[(a[0]+b[0])/2,(a[1]+b[1])/2],b],type,lv})}};
  const rot=(q,k)=>{let[u,v]=q;for(let i=0;i<k;i++)[u,v]=[-v,u];return[u,v]},H={},P2=[];
  const qsub=(c,k)=>{const o=[];const pt=t=>{const a=1-t;return[a*a*c[0][0]+2*a*t*c[1][0]+t*t*c[2][0],a*a*c[0][1]+2*a*t*c[1][1]+t*t*c[2][1]]};for(let i=0;i<k;i++){const t0=i/k,t1=(i+1)/k,p0=pt(t0),p1=pt(t1),tm=(t0+t1)/2,pm=pt(tm),cx=2*pm[0]-(p0[0]+p1[0])/2,cy=2*pm[1]-(p0[1]+p1[1])/2;o.push([p0,[cx,cy],p1])}return o};
  const bspl=W=>{const o=[];const M=i=>i===0?W[0]:i===W.length-2?W[W.length-1]:[(W[i][0]+W[i+1][0])/2,(W[i][1]+W[i+1][1])/2];for(let i=0;i<W.length-2;i++)o.push([M(i),W[i+1],M(i+1)]);return o};
  const K2={small:'one',main:'one',busr:'one',bike:'one',gravel:'one',avenue:'one',tramr:'one',big:'one3',exp:'one4'};
  const kk=q=>Math.round(q[0]*10)/10+','+Math.round(q[1]*10)/10;
  /* 一条匝道：cs 是连续的几段曲线，两头高度取自车道，中间按 hm 抬高（跨过别的路） */
  const ramp=(cs,hm,many)=>{const L=[];for(const c of cs)L.push(...qsub(c,many||1));const hs=H[kk(L[0][0])]??0,he=H[kk(L[L.length-1][2])]??0;L.forEach((c,i)=>{const f=(i+1)/L.length;if(i<L.length-1)H[kk(c[2])]=hs+(he-hs)*f+hm*Math.min(1,f/0.4,(1-f)/0.4);const h0=i?H[kk(c[0])]:hs,h1=i<L.length-1?H[kk(c[2])]:he,mx=Math.max(h0,h1);P.push({c,type:'ramp',lv:mx>12?2:mx>0.3?1:0,ramp:1})})};
  if(kind==='stack'||kind==='turbine'){/* 堆叠式 / 涡轮：右转走外侧匝道，左转走飞越匝道（分两层），全程没有红绿灯，也没有绕圈 */
   const cA=K2[tA]||'one',cB=K2[tB]||'one',o=Math.max(RT[cA].w,RT[cB].w)/2+2.5,PR=150*sc,Pd=110*sc,E=175*sc,S=175*sc+45,M=130*sc,X4=40*sc,xm=(o+M)/2,hA=v=>8*clamp((PR-Math.abs(v))/(PR-X4),0,1);
   const vs=[S,E,PR,Pd,X4,-X4,-Pd,-PR,-E,-S];
   for(let k=0;k<4;k++){const el=k%2===1,ty=el?cA:cB;
    for(let i=1;i<vs.length-2;i++){const a=rot([o,vs[i]],k),b=rot([o,vs[i+1]],k),lv=el&&Math.abs(vs[i])<PR&&Math.abs(vs[i+1])<PR?1:0;P.push({c:[a,[(a[0]+b[0])/2,(a[1]+b[1])/2],b],type:ty,lv})}
    for(const c of[...bspl([[0,S],[0,S-12],[o,E+12],[o,E]]),...bspl([[o,-E],[o,-E-12],[0,-S+12],[0,-S]])])P.push({c:c.map(q=>rot(q,k)),type:ty,lv:0});
    for(const v of vs.slice(1,-1))H[kk(rot([o,v],k))]=el?hA(v):0}
   for(let k=0;k<4;k++){const R2=q=>rot(q,k);
    ramp([[[o,PR],[o,M],[xm,xm]],[[xm,xm],[M,o],[PR,o]]].map(c=>c.map(R2)),0);
    const W=kind==='stack'?[[o,Pd],[o,-o],[-Pd,-o]]:[[o,Pd],[o,50*sc],[38*sc,-4*sc],[12*sc,-52*sc],[-50*sc,-o],[-Pd,-o]];
    const cs=kind==='stack'?[W]:bspl(W);ramp(cs.map(c=>c.map(R2)),k%2?20:13,kind==='stack'?8:2)}
   return{P,H,ext:[S,S],stubs:[[[-S,0],[-1,0],tA],[[S,0],[1,0],tA],[[0,-S],[0,-1],tB],[[0,S],[0,1],tB]],lights:[]}}
  if(kind==='trumpet'){/* 喇叭形（丁字路口）：支路从南边接进来。直行不受影响；右转走匝道；主路左转进支路绕一个圈；支路左转上主路走飞越匝道 */
   const cA=K2[tA]||'one',cB=K2[tB]||'one',o=Math.max(RT[cA].w,RT[cB].w)/2+2.5,S=175*sc+45,E=175*sc,LR=Math.max(16,32*sc),lc=o+LR,F=150*sc,H1=100*sc,H6=60*sc,hB=v=>8*clamp((H1-Math.abs(v))/(H1-40*sc),0,1);
   const seq=(pts,ty,hf)=>{for(let i=0;i+1<pts.length;i++){const a=pts[i],b=pts[i+1];P.push({c:[a,[(a[0]+b[0])/2,(a[1]+b[1])/2],b],type:ty,lv:hf&&(hf(a)>0.3&&hf(b)>0.3)?1:0})}if(hf)for(const q of pts)H[kk(q)]=hf(q)};
   // 主路两条单向车道（地面）
   seq([[-E,o],[-H1,o],[H1,o],[E,o]],cA);seq([[E,-o],[H1,-o],[-lc,-o],[-F,-o],[-E,-o]],cA);const stub=(W,ty)=>{for(const c of bspl(W))P.push({c,type:ty,lv:0})};stub([[-S,0],[-S+12,0],[-E-12,o],[-E,o]],cA);stub([[E,o],[E+12,o],[S-12,0],[S,0]],cA);stub([[S,0],[S-12,0],[E+12,-o],[E,-o]],cA);stub([[-E,-o],[-E-12,-o],[-S+12,0],[-S,0]],cA);for(const q of[[-E,o],[-H1,o],[H1,o],[E,o],[E,-o],[H1,-o],[-lc,-o],[-F,-o],[-E,-o]])H[kk(q)]=0;
   // 支路：北行到 v=60 结束；南行从圈的出口开始，架高跨过主路
   seq([[o,E],[o,H1],[o,H6]],cB,()=>0);stub([[0,S],[0,S-12],[o,E+12],[o,E]],cB);seq([[-o,-lc],[-o,40*sc],[-o,H1],[-o,E]],cB,q=>Math.abs(q[1])>=E?0:hB(q[1]));stub([[-o,E],[-o,E+12],[0,S-12],[0,S]],cB);
   // 右转：北行→东行；东行→南行
   ramp([[[o,H1],[o,o],[H1,o]]],0,2);ramp([[[-H1,o],[-o,o],[-o,H1]]],0,2);
   // 主路西行左转进支路：过了路口右出，绕 270° 的圈，接上南行
   ramp(arc(-lc,-lc,LR,Math.PI/2,2*Math.PI,6),0);
   // 支路左转上主路西行：飞越匝道跨过主路和南行车道
   /* 落地那一段走在主路西行车道外侧（不压在路面上），落到地面后再顺着路边并进去 */{const dw=RT[cA].w/2+RT.ramp.w/2+0.5;const Q=[-H1,-o-dw],FL=bspl([[o,H6],[o,0],[-25*sc,-32*sc],Q,[-F,-o-dw],[-E,-o]]);H[kk(FL[2][2])]=4;ramp(FL.slice(0,3),16,3);ramp(FL.slice(3),0,2)}
   return{P,H,ext:[S,S],stubs:[[[-S,0],[-1,0],tA],[[S,0],[1,0],tA],[[0,S],[0,1],tB]],lights:[]}}
  if(kind==='clover'){/* 双向路拆成两条单向车道；右转走外侧匝道（不等灯），左转先直行过桥再右出进“叶子”绕 270°；直行上下两层互不干扰 */
   const K={small:'one',main:'one',busr:'one',bike:'one',gravel:'one',avenue:'one',tramr:'one',big:'one3',exp:'one4'},cA=K[tA]||'one',cB=K[tB]||'one',w2=Math.max(RT[cA].w,RT[cB].w)/2+2.5;
   const o=w2,L=Math.max(o+13,38*sc),LR=L-o,PR=150*sc,E=175*sc,S=175*sc+45,M=130*sc,xm=(o+M)/2,key=PKEY;
   // 北行车道（u=+o，往 -v 走），转 k 次 90° 得到其余三条；k 为奇数的是架高的那条路
   const vs=[S,E,PR,L,-L,-PR,-E,-S];
   for(let k=0;k<4;k++){const el=k%2===1,ty=el?cA:cB,two=el?tA:tB;
    for(let i=1;i<vs.length-2;i++){const a=rot([o,vs[i]],k),b=rot([o,vs[i+1]],k),lv=el&&Math.abs(vs[i])<=PR&&Math.abs(vs[i+1])<=PR?1:0;P2.push({c:[a,[(a[0]+b[0])/2,(a[1]+b[1])/2],b],type:ty,lv})}
    // 两头和原来的双向路接上
    for(const c of[...bspl([[0,S],[0,S-12],[o,E+12],[o,E]]),...bspl([[o,-E],[o,-E-12],[0,-S+12],[0,-S]])])P2.push({c:c.map(q=>rot(q,k)),type:ty,lv:0});
    if(el)for(const v of[L,-L])H[key(rot([o,v],k))]=8;
    for(const v of[PR,-PR,E,-E])H[key(rot([o,v],k))]=0}
   for(let k=0;k<4;k++){
    // 左转叶子：从北行车道（过桥以后）右出，绕 270° 并进西行车道
    const lf=arc(L,-L,LR,Math.PI,2.5*Math.PI,6).map(c=>c.map(q=>rot(q,k)));
    // 右转匝道：路口之前就右出，绕到叶子外面，直接并进东行车道
    const rr=[[[o,PR],[o,M],[xm,xm]],[[xm,xm],[M,o],[PR,o]]].map(c=>c.map(q=>rot(q,k)));
    for(const cs of[lf,rr]){const hs=H[key(cs[0][0])]??0,he=H[key(cs[cs.length-1][2])]??0;cs.forEach((c,i)=>{if(i<cs.length-1)H[key(c[2])]=hs+(he-hs)*(i+1)/cs.length;P2.push({c,type:'ramp',lv:(hs||he)?1:0,ramp:1})})}}
   P.push(...P2);
   return{P,H,ext:[S,S],stubs:[[[-S,0],[-1,0],tA],[[S,0],[1,0],tA],[[0,-S],[0,-1],tB],[[0,S],[0,1],tB]],lights:[]}}
  if(kind==='overpass'){/* 分离式：一条路架高直接跨过另一条路，两条路不相连 */const E=150*sc,EB=60*sc,R0=130*sc,R1=55*sc;line([[-E,0],[-R0,0]],tA,0);line([[-R0,0],[-R1,0],[R1,0],[R0,0]],tA,1);line([[R0,0],[E,0]],tA,0);line([[0,-EB],[0,EB]],tB,0);H[PKEY([-R1,0])]=8;H[PKEY([R1,0])]=8;H[PKEY([-R0,0])]=0;H[PKEY([R0,0])]=0;
   return{P,H,ext:[E,EB],stubs:[[[-E,0],[-1,0],tA],[[E,0],[1,0],tA],[[0,-EB],[0,-1],tB],[[0,EB],[0,1],tB]],lights:[]}}
  {const P0=P.length;  const E=165,EB=52;line([[-E,0],[-160,0]],tA,0);line([[-160,0],[-70,0],[70,0],[160,0]],tA,1);line([[160,0],[E,0]],tA,0);
  line([[0,-EB],[0,-36],[0,36],[0,EB]],tB,0);H['-70,0']=8;H['70,0']=8;H['-160,0']=0;H['160,0']=0;
  const R4=[[[-70,0],[-35,36],[0,36]],[[0,36],[35,36],[70,0]],[[70,0],[35,-36],[0,-36]],[[0,-36],[-35,-36],[-70,0]]];for(const c of R4)P.push({c,type:'one',lv:1,ramp:1,i:0,n:1});
  for(let i=P0;i<P.length;i++)P[i].c=P[i].c.map(q=>[q[0]*sc,q[1]*sc]);const H2={};for(const k2 in H){const[x,y]=k2.split(',').map(Number);H2[PKEY([x*sc,y*sc])]=H[k2]}return{P,H:H2,ext:[E*sc,EB*sc],stubs:[[[-E*sc,0],[-1,0],tA],[[E*sc,0],[1,0],tA],[[0,-EB*sc],[0,-1],tB],[[0,EB*sc],[0,1],tB]],lights:[PKEY([0,36*sc]),PKEY([0,-36*sc])]}}}
 /* 转弯匝道：点路口的一个角，在这个角加一条右转匝道，右转的车提前拐出去，不用进路口等灯 */
 /* 部件：高速出口、高速入口、掉头匝道（点在单行路/高速上） */
 planPart(kind,p){const g=this.pick(p,10);if(!g)return{ok:false,reason:'点在一条路上'};const c=this.curveOf(g),h=distPoly(p,g.poly),t=clamp((h.i+h.f)/g.pn,0.05,0.95),P=Bz.pt(c,t),tg=Bz.tan(c,t),one=RT[g.type].oneway,lat=(p.x-P.x)*(-tg.z)+(p.z-P.z)*tg.x,f=one||lat>=0?tg:{x:-tg.x,z:-tg.z},rn={x:-f.z,z:f.x},w=one?RT[g.type].w/2:RT[g.type].w/4,rt=RT[g.type].hw?'ramp':RT[g.type].lanes>=4?'one':'one';/* 双向路：点在哪半边，就按那半边的行驶方向往右分出/并入 */
  const at=(dt,dr)=>({x:P.x+f.x*dt+rn.x*dr,z:P.z+f.z*dt+rn.z*dr}),snapOn={seg:g.id,t,x:P.x,z:P.z};
  if(kind==='exit'||kind==='entry'){const cv=kind==='exit'?[{x:P.x,z:P.z},at(45,Math.max(w*0.5,3)),at(90,w+26)]:[at(-90,w+26),at(-45,Math.max(w*0.5,3)),{x:P.x,z:P.z}];
   const R=this.planBuild([cv],rt,kind==='exit'?snapOn:{x:cv[0].x,z:cv[0].z},kind==='exit'?{x:cv[2].x,z:cv[2].z}:snapOn,Math.max(0,g.lv||0));R.kind=kind;return R}
  if(kind==='uturn'){if(!one)return{ok:false,reason:'掉头匝道要点在双向高速的其中一条（单向）上'};let best=null,bd=90;for(const o of this.segs.values()){if(o===g||!RT[o.type].oneway||(o.lv||0)!==(g.lv||0))continue;const ho=distPoly(P,o.poly);if(ho.d<bd&&ho.d>6){const tt=(ho.i+ho.f)/o.pn,to=Bz.tan(this.curveOf(o),tt);if(to.x*tg.x+to.z*tg.z<-0.8){bd=ho.d;best={o,tt}}}}
   if(!best)return{ok:false,reason:'旁边 90 米内没找到反方向的路'};const Q=Bz.pt(this.curveOf(best.o),best.tt),side=Math.sign((Q.x-P.x)*rn.x+(Q.z-P.z)*rn.z)||1,D=Math.max(45,bd*1.3),C2={x:(P.x+Q.x)/2+f.x*(D+40),z:(P.z+Q.z)/2+f.z*(D+40)};
   const sA={seg:g.id,t:clamp(t,0.02,0.98)},pa=Bz.pt(c,sA.t);sA.x=pa.x;sA.z=pa.z;const ot=clamp(best.tt,0.02,0.98),pb=Bz.pt(this.curveOf(best.o),ot),sB={seg:best.o.id,t:ot,x:pb.x,z:pb.z};
   /* 掉头做成两段四分之一圆：先往前开一段，绕半圈到对面 */const gap=Math.hypot(sB.x-sA.x,sB.z-sA.z),Lr=Math.max(10,gap*0.4),Rr=gap/2,M={x:(sA.x+sB.x)/2+f.x*(Lr+Rr),z:(sA.z+sB.z)/2+f.z*(Lr+Rr)},sv={x:(sB.x-sA.x)/(gap||1),z:(sB.z-sA.z)/(gap||1)},k3=Math.min(6,gap*0.15),c1={x:sA.x+f.x*(Lr+Rr)+sv.x*k3,z:sA.z+f.z*(Lr+Rr)+sv.z*k3},c2={x:sB.x+f.x*(Lr+Rr)-sv.x*k3,z:sB.z+f.z*(Lr+Rr)-sv.z*k3};
   const R=this.planBuild([[{x:sA.x,z:sA.z},c1,M],[M,c2,{x:sB.x,z:sB.z}]],'ramp',sA,sB,Math.max(0,g.lv||0));R.kind=kind;if(!R.ok&&R.reason&&R.reason.includes('弯'))R.reason='两条路离得太近，掉头弯太急：换宽一点的地方';return R}
  return{ok:false,reason:'不认识的部件'}}
 planSlip(p){let nd=null,bd=60;const isR=n=>[...n.segs].some(id=>this.segs.get(id).type==='ramp');for(const n of this.nodes.values()){if(n.segs.size<3||isR(n))continue;const d=Math.hypot(n.x-p.x,n.z-p.z);if(d<bd){bd=d;nd=n}}
  if(!nd)return{ok:false,reason:'点在路口的一个角上（离路口近一点）'};
  const ids=[...nd.segs].filter(id=>{const g=this.segs.get(id);return!RT[g.type].ped&&!g.lv});if(ids.length<2)return{ok:false,reason:'这个路口建不了转弯匝道'};
  const ang=d=>Math.atan2(d.z,d.x),L=ids.map(id=>{const d=this.outDir(id,nd.id);return{id,d,a:ang(d)}}).sort((x,y)=>x.a-y.a),qa=ang({x:p.x-nd.x,z:p.z-nd.z});
  let X=null,Y=null;for(let i=0;i<L.length;i++){const A=L[i],B=L[(i+1)%L.length];let span=B.a-A.a;if(span<=0)span+=2*Math.PI;let off=qa-A.a;while(off<0)off+=2*Math.PI;while(off>=2*Math.PI)off-=2*Math.PI;if(off<=span){X=A;Y=B;break}}
  if(!X)return{ok:false,reason:'点在两条路之间的角上'};
  let span=Math.acos(clamp(X.d.x*Y.d.x+X.d.z*Y.d.z,-1,1));if(span<35*Math.PI/180||span>150*Math.PI/180)return{ok:false,reason:'这个角太尖或太平，放不下匝道'};
  // 右侧通行：从 X 开进路口，右手边是 Y 才是右转；否则反过来
  if(Y.d.x*X.d.z-Y.d.z*X.d.x<0){const t=X;X=Y;Y=t}
  const gX=this.segs.get(X.id),gY=this.segs.get(Y.id);
  if(RT[gX.type].oneway&&gX.b!==nd.id)return{ok:false,reason:'这条单行道是往外开的，没有车要从这里右转'};
  if(RT[gY.type].oneway&&gY.a!==nd.id)return{ok:false,reason:'右转过去的单行道方向不对，车开不进去'};
  if(RT[gX.type].hw||RT[gY.type].hw)return{ok:false,reason:'高速路口请用立交'};
  // 顺着路往外走（中间没有岔路的小节点直接穿过去），找到离路口 D 米的位置
  const walk=(sid,D)=>{let g=this.segs.get(sid),from=nd.id,acc=0;const chain=[];for(let k=0;k<40;k++){chain.push(g.id);const o=g.a===from?g.b:g.a,on=this.nodes.get(o);
    if(acc+g.len>=D){const c=this.curveOf(g),fa=g.a===from,F=this.nodes.get(from),r=D-acc;let lo=0,hi=1;for(let q=0;q<30;q++){const m=(lo+hi)/2,P=Bz.pt(c,fa?m:1-m);if(Math.hypot(P.x-F.x,P.z-F.z)<r)lo=m;else hi=m}return{seg:g.id,t:fa?lo:1-lo,chain}}
    acc+=g.len;const nx=[...on.segs].filter(id=>id!==g.id);if(on.segs.size===2&&!isR(on)){const g2=this.segs.get(nx[0]);if(!RT[g2.type].ped&&!g2.lv&&!RT[g2.type].hw){from=o;g=g2;continue}}
    return{node:o,avail:acc,chain,ramp:isR(on)}}return{node:0,avail:acc,chain}};
  const pick=sid=>{let w=walk(sid,48);if(w.node){if(w.ramp&&w.avail<=52)return{node:w.node,chain:w.chain};if(w.avail*0.6<20)return null;w=walk(sid,w.avail*0.6)}return w};
  const wX=pick(X.id),wY=pick(Y.id);if(!wX||!wY)return{ok:false,reason:'离下一个路口太近（不到 35 米），匝道放不下。换个路口，或者把旁边的路口拆远一点'};
  const ptOf=w=>w.node?(n=>({x:n.x,z:n.z}))(this.nodes.get(w.node)):Bz.pt(this.curveOf(this.segs.get(w.seg)),w.t),PA=ptOf(wX),PB=ptOf(wY),DX=Math.hypot(PA.x-nd.x,PA.z-nd.z),DY=Math.hypot(PB.x-nd.x,PB.z-nd.z);
  const fX=wX.node?this.nodes.get(wX.node):null,fY=wY.node?this.nodes.get(wY.node):null,uX=!!fX,uY=!!fY,skip=new Set([...wX.chain,...wY.chain]);
  const perp=(u,v)=>{const k=v.x*u.x+v.z*u.z,x=v.x-k*u.x,z=v.z-k*u.z,l=Math.hypot(x,z)||1;return{x:x/l,z:z/l}},oX=RT[gX.type].w/2+2,oY=RT[gY.type].w/2+2;
  const pX=perp(X.d,Y.d),pY=perp(Y.d,X.d),c1={x:nd.x+X.d.x*DX*0.45+pX.x*oX,z:nd.z+X.d.z*DX*0.45+pX.z*oX},c2={x:nd.x+Y.d.x*DY*0.45+pY.x*oY,z:nd.z+Y.d.z*DY*0.45+pY.z*oY},M={x:(c1.x+c2.x)/2,z:(c1.z+c2.z)/2};
  for(const f of[uX&&fX,uY&&fY])if(f)for(const id of f.segs){const g=this.segs.get(id);if(g.type!=='ramp')continue;const o=this.nodes.get(g.a===f.id?g.b:g.a);if(o&&Math.hypot(o.x-M.x,o.z-M.z)<15)return{ok:false,reason:'这个角已经有匝道了'}}
  const curves=[[PA,c1,M],[M,c2,PB]];let len=0;
  for(const cv of curves){len+=Bz.len(cv);for(const q of Bz.poly(cv,10).slice(1,-1)){if(isMtn(q))return{ok:false,curves,reason:'匝道经过山'};for(const g of this.segs.values()){if(skip.has(g.id))continue;if((uX&&(g.a===fX.id||g.b===fX.id))||(uY&&(g.a===fY.id||g.b===fY.id)))continue;if(distPoly(q,g.poly).d<RT[g.type].w/2+2)return{ok:false,curves,reason:'匝道会压到别的路'}}}}
  return{ok:true,curves,node:nd.id,X:wX.seg,Y:wY.seg,tX:wX.t,tY:wY.t,uA:uX?fX.id:0,uB:uY?fY.id:0,cost:Math.round(len*RT.ramp.price)}}
 /* 城际公路只锁住地图外面那一段；岛上（地图里）那段和普通路一样，可以拆、改、拓宽、建立交 */
 freeIntercity(){for(const g of[...this.segs.values()]){if(!g.locked)continue;const c=this.curveOf(g),inM=q=>Math.abs(q.x)<=2500&&Math.abs(q.z)<=2500,A=inM(c[0]),B=inM(c[2]);if(A&&B){g.locked=false;continue}if(!A&&!B)continue;let lo=0,hi=1;for(let k=0;k<40;k++){const m=(lo+hi)/2;if(inM(Bz.pt(c,m))===A)lo=m;else hi=m}const t=(lo+hi)/2;if(t<0.01||t>0.99){if(A)g.locked=false;continue}
   const id=this.splitSeg(g.id,t);for(const sid of this.nodes.get(id).segs){const h=this.segs.get(sid),o=this.nodes.get(h.a===id?h.b:h.a);h.locked=!inM(o)}}}
 /* 匝道（单行道）接在双向路中间时，从双向路最右侧车道的边上分出去/并进来，不从路中线出来 */
 rampEnd(sid,nid){const s=this.segs.get(sid),nd=this.nodes.get(nid);if(!s||!nd||RT[s.type].ped||(nd.segs.size!==3&&nd.segs.size!==4))return 0;let o=[...nd.segs].filter(id=>id!==sid).map(id=>this.segs.get(id));if(o.some(g=>!g||RT[g.type].ped))return 0;
  /* 一条双向路的同一个点上一边分出去、一边并进来两条单行道：各算各的，都贴着主路边 */if(nd.segs.size===4){if(!RT[s.type].oneway)return 0;const tw=o.filter(g=>!RT[g.type].oneway);if(tw.length!==2||o.filter(g=>RT[g.type].oneway).length!==1)return 0;o=tw}if(o.length!==2)return 0;
  /* 双向路斜着分出去/并进来：也贴着主路的边接，不从中线长出来 */if(!RT[s.type].oneway){if(o.some(g=>RT[g.type].oneway)||(s.lv||0)!==(o[0].lv||0)||(o[0].lv||0)!==(o[1].lv||0))return 0;const d=this.outDir(sid,nid),d0=this.outDir(o[0].id,nid),d1=this.outDir(o[1].id,nid),p01=d0.x*d1.x+d0.z*d1.z;if(p01>-0.85)return 0;const c0=d.x*d0.x+d.z*d0.z,c1=d.x*d1.x+d.z*d1.z;if(Math.max(c0,c1)<0.8)return 0;/* 主路是最对得上的那两段，剩下那段才是分出去的路 */if(p01>Math.min(c0,c1)-1e-4&&!(Math.abs(p01-Math.min(c0,c1))<1e-3&&o[0].type===o[1].type&&o[0].type!==s.type))return 0;const dk=c0>c1?d0:d1,dd=d.x*dk.x+d.z*dk.z;let vx=d.x-dk.x*dd,vz=d.z-dk.z*dd;const vl=Math.hypot(vx,vz);if(vl<1e-6){vx=-dk.z;vz=dk.x}else{vx/=vl;vz/=vl}const t=s.a===nid?d:{x:-d.x,z:-d.z},sg=(vx*(-t.z)+vz*t.x)>=0?1:-1;return sg*(Math.min(RT[o[0].type].w,RT[o[1].type].w)/2+RT[s.type].w/2)}
  /* 三条单行路的并线/分岔：两条支路并排接到主干的左右两边，车道一条挨一条，不再挤到中线上 */
  if(o.every(g=>RT[g.type].oneway)){const d=this.outDir(sid,nid),D=o.map(g=>this.outDir(g.id,nid)),cs=D.map(e=>d.x*e.x+d.z*e.z);let pi=-1;for(let k=0;k<2;k++)if(cs[k]>0.8)pi=k;if(pi<0)return 0;const trunk=o[1-pi],dT=this.outDir(trunk.id,nid);if(d.x*dT.x+d.z*dT.z>-0.6)return 0;
   const tin=trunk.a===nid,T=tin?dT:{x:-dT.x,z:-dT.z},oth=D[pi],lat=d.x*(-T.z)+d.z*T.x,lo=oth.x*(-T.z)+oth.z*T.x,sg=lat>lo||(lat===lo&&sid>o[pi].id)?1:-1,nT=lanesDir(trunk.type),nB=lanesDir(s.type),nO=lanesDir(o[pi].type);
   /* 主线直行 + 匝道：主线对齐不挪，匝道接在主路边外面做加速/减速车道；车道数相加的并线：两条并排 */if(nO>=nT&&nB<nT)return sg*(RT[trunk.type].w/2+RT[s.type].w/2);if(nB>=nT&&nO<nT)return 0;const W=Math.max(0,RT[trunk.type].w/2-RT[s.type].w/2-0.2);return sg*W}
  if(o.some(g=>RT[g.type].oneway))return 0;
  const d=this.outDir(sid,nid),d0=this.outDir(o[0].id,nid),d1=this.outDir(o[1].id,nid);if(d0.x*d1.x+d0.z*d1.z>-0.85)return 0;if(Math.max(d.x*d0.x+d.z*d0.z,d.x*d1.x+d.z*d1.z)<0.8)return 0;
  /* 右侧通行：匝道要从主路行车方向的右边并进来/分出去；从左边接的当普通路口，不然会插到对向车道里 */{const dk=(d.x*d0.x+d.z*d0.z)<(d.x*d1.x+d.z*d1.z)?d0:d1,tr=s.b===nid?dk:{x:-dk.x,z:-dk.z};/* 匝道在接头处常常跟主路完全平行，用离开路口一段后的位置判断在哪边，不用接头处的方向（那里分不出左右） */const nd0=this.nodes.get(nid),P=Bz.pt(this.curveOf(s),s.a===nid?0.3:0.7),fx=P.x-nd0.x,fz=P.z-nd0.z;let sd=fx*(-tr.z)+fz*tr.x;if(Math.abs(sd)<0.5)sd=d.x*(-tr.z)+d.z*tr.x;if(sd<=0)return 0}
  const tw=Math.min(RT[o[0].type].w,RT[o[1].type].w);return tw/2+RT[s.type].w/2}
 rampOK(sid,nid){return this.rampEnd(sid,nid)!==0}
 /* 并线/分岔点：三条路，其中两条几乎同方向（夹角小于约 37°），而且不是普通双向路十字交叉——车道直接接过去，不当路口，不等 */
 mergeNode(n){const nd=this.nodes.get(n);if(nd&&nd.segs.size===4){const ids=[...nd.segs],ow=ids.filter(id=>{const g=this.segs.get(id);return g&&RT[g.type].oneway});return ow.length===2&&ow.every(id=>this.rampEnd(id,n)!==0)}if(!nd||nd.segs.size!==3)return false;const ids=[...nd.segs],G=ids.map(id=>this.segs.get(id));if(G.some(g=>!g||RT[g.type].ped))return false;if(ids.some(id=>this.rampEnd(id,n)!==0))return true;
  const D=ids.map(id=>this.outDir(id,n));let close=null;for(let a=0;a<3;a++)for(let b=a+1;b<3;b++)if(D[a].x*D[b].x+D[a].z*D[b].z>0.8)close=[a,b];if(!close)return false;const o=3-close[0]-close[1];
  if(D[o].x*(D[close[0]].x+D[close[1]].x)+D[o].z*(D[close[0]].z+D[close[1]].z)>-1.2)return false;const ow=G.filter(g=>RT[g.type].oneway).length;return ow===3||(ow===2&&!RT[G[o].type].oneway)}
 /* 分出去的路贴着主路的边走，直到自己离开主路为止（不是固定 55 米就收回中线），不会压在主路上 */
 hugOff(s,nid,W){const nd=this.nodes.get(nid),d=this.outDir(s.id,nid);let dk=null,bc=0.5;for(const id of nd.segs){if(id===s.id)continue;const o=this.outDir(id,nid),c=o.x*d.x+o.z*d.z;if(c>bc){bc=c;dk=o}}if(!dk)return null;const c=this.curveOf(s),L=s.len||1,aw=Math.abs(W),sg=W>0?1:-1,fromA=s.a===nid,sm=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  return sv=>{const t=clamp((fromA?sv:L-sv)/L,0,1),u=fromA?t:1-t,P=Bz.pt(c,u),lat=Math.abs((P.x-nd.x)*dk.z-(P.z-nd.z)*dk.x),along=(P.x-nd.x)*dk.x+(P.z-nd.z)*dk.z;if(along<-2)return 0;return sg*aw*sm(1-lat/aw)}}
 edgeOff(s){const Wa=this.rampEnd(s.id,s.a),Wb=this.rampEnd(s.id,s.b);if(!Wa&&!Wb)return null;
  if(!(s.par&3)){const fa=Wa?this.hugOff(s,s.a,Wa):null,fb=Wb?this.hugOff(s,s.b,Wb):null;if(fa||fb)return sv=>(fa?fa(sv):0)+(fb?fb(sv):0)}const L=s.len||1,Lr=Math.min(55,L*0.45),La=s.par&1?L:Lr,Lb=s.par&2?L:Lr,sm=t=>t<=0?0:t>=1?1:t*t*(3-2*t);/* par：这段匝道自己已经往外挪到主路边上了，偏移按整段渐变，两者加起来正好贴着主路边 */return sv=>Wa*sm(1-sv/La)+Wb*sm(1-(L-sv)/Lb)}
 /* 拆路后清理：删掉孤立的路口点和很短的断头路；一个点只连着两段同样的路、又差不多在一条直线上，就合成一段（房子和车站跟着换到新路上） */
 joinAt(nid,city,force){const nd=this.nodes.get(nid);if(!nd||nd.segs.size!==2||nd.light||nd.stop||nd.prio||(nd.h!=null||nd.gy)&&!force)return null;const[i1,i2]=[...nd.segs],g1=this.segs.get(i1),g2=this.segs.get(i2);if(!g1||!g2||g1.type!==g2.type||(g1.lv||0)!==(g2.lv||0)||g1.locked||g2.locked||g1.toll||g2.toll)return null;
  const T=RT[g1.type];if(T.oneway&&!((g1.b===nid&&g2.a===nid)||(g2.b===nid&&g1.a===nid)))return null;const d1=this.outDir(i1,nid),d2=this.outDir(i2,nid);if(!force&&d1.x*d2.x+d1.z*d2.z>-0.94)return null;
  let A,Bn;if(T.oneway){const first=g1.b===nid?g1:g2,second=first===g1?g2:g1;A=first.a;Bn=second.b}else{A=g1.a===nid?g1.b:g1.a;Bn=g2.a===nid?g2.b:g2.a}if(A===Bn)return null;
  const PA=this.nodes.get(A),PB=this.nodes.get(Bn);
  const ea=this.outDir(this.segs.get(i1).a===A||this.segs.get(i1).b===A?i1:i2,A),eb=this.outDir(this.segs.get(i1).a===Bn||this.segs.get(i1).b===Bn?i1:i2,Bn),den=ea.x*eb.z-ea.z*eb.x;let c={x:(PA.x+PB.x)/2,z:(PA.z+PB.z)/2};
  if(Math.abs(den)>0.02){const rx=PB.x-PA.x,rz=PB.z-PA.z,t=(rx*eb.z-rz*eb.x)/den;if(t>0&&t<Math.hypot(rx,rz)*1.2)c={x:PA.x+ea.x*t,z:PA.z+ea.z*t}}
  const keep={vmax:g1.vmax,nm:Math.min(g1.nm??g1.id,g2.nm??g2.id)};this.removeSeg(i1,true);this.removeSeg(i2,true);this.nodes.delete(nid);const ng=this.addSeg(A,Bn,c,g1.type,false,g1.lv);if(keep.vmax)ng.vmax=keep.vmax;ng.nm=keep.nm;if(g1.cn||g2.cn)ng.cn=g1.cn||g2.cn;
  if(city){for(const b of city.bld.values())if(b.seg===i1||b.seg===i2)b.seg=ng.id;for(const o of city.stops.values())if(o.seg===i1||o.seg===i2)o.seg=ng.id;for(const v of city.svc.values())if(v.seg===i1||v.seg===i2)v.seg=ng.id}return ng}
 /* 路口旁边的短路段：拆桥后剩下的点（还带着桥的高度）会把路口旁切出很短的一截，路口就画不好；把它并回去 */
 fixShort(city){let n=0;/* 匝道拆掉了：路口恢复原来能转的方向 */for(const nd of this.nodes.values())if(nd.ban){let has=false;for(const g of this.segs.values())if((g.type==='ramp'||g.par)&&Math.abs(g.poly[0].x-nd.x)<450&&Math.abs(g.poly[0].z-nd.z)<450){has=true;break}if(!has)delete nd.ban}for(const nd of this.nodes.values())if(nd.h!=null&&nd.segs.size&&[...nd.segs].every(id=>!(this.segs.get(id).lv>0)))delete nd.h;
  for(const nd of[...this.nodes.values()]){if(!this.nodes.has(nd.id)||nd.segs.size!==2)continue;const gs=[...nd.segs].map(id=>this.segs.get(id));if(!gs.some(g=>{if(g.len>=30)return false;const o=this.nodes.get(g.a===nd.id?g.b:g.a);return o&&o.segs.size>=3}))continue;if(this.joinAt(nd.id,city))n++}return n}
 tidy(city){let n=this.fixShort(city);for(const nd of[...this.nodes.values()])if(!nd.segs.size&&!nd.ent){this.nodes.delete(nd.id);n++}
  for(const g of[...this.segs.values()]){if(g.locked||g.len>=10)continue;const fa=this.nodes.get(g.a),fb=this.nodes.get(g.b);if(!fa||!fb)continue;if((fa.segs.size===1&&!fa.ent)||(fb.segs.size===1&&!fb.ent)){if(city&&[...city.bld.values()].some(b=>b.seg===g.id))continue;this.removeSeg(g.id);n++}}
  for(const nd of[...this.nodes.values()])if(nd.segs.size===2&&this.joinAt(nd.id,city))n++;return n}
 /* 拉直：路口只连两段路时，挪到两头连成的直线上，两段都拉直 */
 straightenAt(nid){const nd=this.nodes.get(nid);if(!nd||nd.segs.size!==2)return false;const[i1,i2]=[...nd.segs],g1=this.segs.get(i1),g2=this.segs.get(i2);const o1=this.nodes.get(g1.a===nid?g1.b:g1.a),o2=this.nodes.get(g2.a===nid?g2.b:g2.a);const vx=o2.x-o1.x,vz=o2.z-o1.z,L2=vx*vx+vz*vz||1,t=clamp(((nd.x-o1.x)*vx+(nd.z-o1.z)*vz)/L2,0.1,0.9);nd.x=o1.x+vx*t;nd.z=o1.z+vz*t;for(const g of[g1,g2]){const A=this.nodes.get(g.a),B=this.nodes.get(g.b);g.cx=(A.x+B.x)/2;g.cz=(A.z+B.z)/2;this._cache(g)}this.sver=(this.sver||0)+1;return true}
 straightenSeg(sid){const g=this.segs.get(sid);if(!g)return false;const A=this.nodes.get(g.a),B=this.nodes.get(g.b);g.cx=(A.x+B.x)/2;g.cz=(A.z+B.z)/2;this._cache(g);this.sver=(this.sver||0)+1;return true}
 /* 平行路：沿着一段路，往一侧挪 d 米得到的曲线 */
 parallelCurve(sid,d){const g=this.segs.get(sid);if(!g)return null;const c=this.curveOf(g),t0=Bz.tan(c,0),t1=Bz.tan(c,1),n0={x:-t0.z,z:t0.x},n1={x:-t1.z,z:t1.x},nm={x:n0.x+n1.x,z:n0.z+n1.z},l2=nm.x*nm.x+nm.z*nm.z||1;return[{x:c[0].x+n0.x*d,z:c[0].z+n0.z*d},{x:c[1].x+nm.x*2*d/l2,z:c[1].z+nm.z*2*d/l2},{x:c[2].x+n1.x*d,z:c[2].z+n1.z*d}]}
 splitSeg(sid,t){const s=this.segs.get(sid),c=this.curveOf(s),q=Bz.pt(c,t),id=this.addNode(q.x,q.z);this.removeSeg(sid,true);
  for(const[a,b,t0,t1]of[[s.a,id,0,t],[id,s.b,t,1]]){const g=this.inh(this.addSeg(a,b,Bz.sub(c,t0,t1)[1],s.type,s.locked,s.lv),s);if(s.vmax)g.vmax=s.vmax;if(s.toll)g.toll=1}return id}
 applySlip(R){if(!R||!R.ok)return false;const A=R.uA||this.splitSeg(R.X,R.tX),B=R.uB||this.splitSeg(R.Y,R.tY),m=R.curves[0][2],M=this.addNode(m.x,m.z);
  this.addSeg(A,M,R.curves[0][1],'ramp',false,0).slip=1;this.addSeg(M,B,R.curves[1][1],'ramp',false,0).slip=1;return true}
 planPrefab(kind,p,sc,rot){sc=sc||1;let c=null,a={x:1,z:0},tA='main',tB='main',bdir=null;
  let best=null,bd=45;for(const n of this.nodes.values()){if(n.segs.size<3)continue;const d=Math.hypot(n.x-p.x,n.z-p.z);if(d<bd){bd=d;best=n}}
  if(best){c={x:best.x,z:best.z};const ids=[...best.segs];let pick=ids[0],pd=Infinity;for(const id of ids){const g=this.segs.get(id),d=distPoly(p,g.poly).d-(Math.hypot(best.x-p.x,best.z-p.z)<8?RT[g.type].w:0);if(d<pd){pd=d;pick=id}}
   a=this.outDir(pick,best.id);const g=this.segs.get(pick);if(!RT[g.type].hw)tA=RT[g.type].oneway?'main':g.type;let bo=null,bb=2;for(const id of ids){if(id===pick)continue;const o=this.outDir(id,best.id),x=Math.abs(o.x*a.x+o.z*a.z);if(x<bb){bb=x;bo=this.segs.get(id);bdir=o}}if(bo&&!RT[bo.type].hw)tB=RT[bo.type].oneway?'main':bo.type;
   /* 对齐：两头的路不在一条直线上时，取两头方向的平分线做立交的轴，两边都只偏一点，再用平滑的连接段接上 */
   const opp=(d,ex)=>{let r=null,rd=-0.8;for(const id of ids){if(ex.includes(id))continue;const o=this.outDir(id,best.id),x=o.x*d.x+o.z*d.z;if(x<rd){rd=x;r=o}}return r},nz=v=>{const l=Math.hypot(v.x,v.z)||1;return{x:v.x/l,z:v.z/l}};
   const oa=opp(a,[pick]);if(oa)a=nz({x:a.x-oa.x,z:a.z-oa.z});if(bo&&bdir){const ob=opp(bdir,[pick,bo.id]);if(ob)bdir=nz({x:bdir.x-ob.x,z:bdir.z-ob.z})}}
  else{const g=this.pick(p,25);if(g){const h=distPoly(p,g.poly),t=(h.i+h.f)/g.pn,cv=this.curveOf(g),q=Bz.pt(cv,t);c=q;a=Bz.tan(cv,t);if(!RT[g.type].hw&&!RT[g.type].oneway)tA=g.type}else c={x:p.x,z:p.z}}
  if(kind==='trumpet'&&best){const ids=[...best.segs].filter(id=>!RT[this.segs.get(id).type].ped);let pr=null,pd=0.7;for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){const u=this.outDir(ids[i],best.id),v=this.outDir(ids[j],best.id),d=-(u.x*v.x+u.z*v.z);if(d>pd){pd=d;pr=[ids[i],ids[j]]}}
   if(pr){{const u=this.outDir(pr[0],best.id),v=this.outDir(pr[1],best.id),l=Math.hypot(u.x-v.x,u.z-v.z)||1;a={x:(u.x-v.x)/l,z:(u.z-v.z)/l}}const g=this.segs.get(pr[0]);tA=RT[g.type].hw||RT[g.type].oneway?'main':g.type;const st=ids.find(id=>!pr.includes(id));if(st){const sd=this.outDir(st,best.id),gs=this.segs.get(st);tB=RT[gs.type].hw||RT[gs.type].oneway?'main':gs.type;if(-a.z*sd.x+a.x*sd.z<0)a={x:-a.x,z:-a.z};bdir=sd}}}
  /* 自动对齐：横向那条路不一定正好垂直，立交跟着它的真实方向斜过去 */
  const n0={x:-a.z,z:a.x};let n=n0;if(bdir){let b={x:bdir.x,z:bdir.z};const l=Math.hypot(b.x,b.z)||1;b={x:b.x/l,z:b.z/l};if(b.x*n0.x+b.z*n0.z<0)b={x:-b.x,z:-b.z};const sn=b.x*n0.x+b.z*n0.z;if(sn<0.8)return{ok:false,curves:[],reason:'两条路的夹角太斜（小于 53°），放不下立交'};n=b}
  /* 手动转方向：在自动对齐的基础上再转 rot（弧度） */if(rot){const cr=Math.cos(rot),sr=Math.sin(rot),Rv=v=>({x:v.x*cr-v.z*sr,z:v.x*sr+v.z*cr});a=Rv(a);n=Rv(n)}
  const det=a.x*n.z-a.z*n.x,W=q=>({x:c.x+a.x*q[0]+n.x*q[1],z:c.z+a.z*q[0]+n.z*q[1]}),L=q=>{const dx=q.x-c.x,dz=q.z-c.z;return[(dx*n.z-dz*n.x)/det,(a.x*dz-a.z*dx)/det]};
  const F=this.prefabPieces(kind,tA,tB,sc),inF=q=>{const l=L(q);return Math.abs(l[0])<F.ext[0]-1&&Math.abs(l[1])<F.ext[1]-1};
  let cost=0;const curves=[];for(const pc of F.P){const cv=pc.c.map(W);curves.push(cv);const len=Bz.len(cv);cost+=len*RT[pc.type].price*(pc.lv?2.5:1);
   for(const q of Bz.poly(cv,8)){if(!this.inBounds(q))return{ok:false,curves,reason:'立交超出可建区域，换个地方或先买地'};if(isMtn(q))return{ok:false,curves,reason:'立交范围内有山'}}}
  let cut=0;for(const g of this.segs.values()){if(!g.poly.some(inF))continue;if(g.locked)return{ok:false,curves,reason:'立交范围内有城际公路'};cut++}
  return{ok:true,kind,c,a,n,F,curves,cut,cost:Math.round(cost),type:tA,sc}}
 applyPrefab(R){const{c,a,n,F}=R,det=a.x*n.z-a.z*n.x,W=q=>({x:c.x+a.x*q[0]+n.x*q[1],z:c.z+a.z*q[0]+n.z*q[1]}),L=q=>{const dx=q.x-c.x,dz=q.z-c.z;return[(dx*n.z-dz*n.x)/det,(a.x*dz-a.z*dx)/det]};
  const inF=q=>{const l=L(q);return Math.abs(l[0])<F.ext[0]-1&&Math.abs(l[1])<F.ext[1]-1},cuts=[];
  for(const g of[...this.segs.values()]){const P=g.poly;if(!P.some(inF))continue;const cv=this.curveOf(g),fi=P.findIndex(inF);let li=-1;for(let i=P.length-1;i>=0;i--)if(inF(P[i])){li=i;break}
   const pn=P.length-1,keep=[];if(fi>0)keep.push([0,(fi-0.5)/pn,'b']);if(li<pn)keep.push([(li+0.5)/pn,1,'a']);this.removeSeg(g.id,true);
   for(const[t0,t1,end]of keep){const sc=Bz.sub(cv,t0,t1);const cut=this.addNode(end==='b'?sc[2].x:sc[0].x,end==='b'?sc[2].z:sc[0].z);
    if(end==='b')this.inh(this.addSeg(g.a,cut,sc[1],g.type,false,g.lv),g);else this.inh(this.addSeg(cut,g.b,sc[1],g.type,false,g.lv),g);const tg=Bz.tan(sc,end==='b'?1:0);cuts.push({id:cut,type:g.type,dir:end==='b'?tg:{x:-tg.x,z:-tg.z}})}}
  const ids=new Map(),node=q=>{const k=PKEY(q);if(!ids.has(k)){const w=W(q),id=this.addNode(w.x,w.z);if(F.H[k]!=null)this.nodes.get(id).h=F.H[k];ids.set(k,id)}return ids.get(k)};
  for(const pc of F.P){const a0=node(pc.c[0]),a2=node(pc.c[2]),m=W(pc.c[1]);this.addSeg(a0,a2,m,pc.type,false,pc.lv)}
  for(const k of F.lights)if(ids.has(k))this.nodes.get(ids.get(k)).light=1;
  let joined=0;const used=new Set();
  for(const[q,d,type]of F.stubs){const sid=node(q),S=W(q),dw={x:a.x*d[0]+n.x*d[1],z:a.z*d[0]+n.z*d[1]};let bst=null,bdist=90;
   for(const cu of cuts){if(used.has(cu.id))continue;const P=this.nodes.get(cu.id),dx=P.x-S.x,dz=P.z-S.z,dist=Math.hypot(dx,dz);if(dist<bdist&&(dx*dw.x+dz*dw.z)>-8&&(cu.dir.x*dw.x+cu.dir.z*dw.z)<-0.3){bdist=dist;bst=cu}}
   if(bst){used.add(bst.id);const P=this.nodes.get(bst.id);if(Math.hypot(P.x-S.x,P.z-S.z)<1.5||(P.x-S.x)*dw.x+(P.z-S.z)*dw.z<5){for(const sg of[...this.nodes.get(bst.id).segs]){const g=this.segs.get(sg),A=g.a===bst.id?sid:g.a,B=g.b===bst.id?sid:g.b,cc={x:g.cx,z:g.cz},ty=g.type,lv=g.lv;this.removeSeg(sg,true);this.addSeg(A,B,cc,ty,false,lv)}this.nodes.delete(bst.id)}
    else{const D0=Math.hypot(P.x-S.x,P.z-S.z),e={x:bst.dir.x,z:bst.dir.z},den=dw.x*e.z-dw.z*e.x;let cc=null;
     /* 连接段：起点顺着立交出口方向，终点顺着原来那条路的方向，控制点取两条方向线的交点，接口处不打折 */
     if(Math.abs(den)>0.05){const rx=P.x-S.x,rz=P.z-S.z,t=(rx*e.z-rz*e.x)/den,u=(rx*dw.z-rz*dw.x)/den;if(t>0.5&&u>0.5&&t<D0*1.5&&u<D0*1.5)cc={x:S.x+dw.x*t,z:S.z+dw.z*t}}
     if(!cc)cc={x:(S.x+dw.x*D0*0.35+P.x+e.x*D0*0.35)/2,z:(S.z+dw.z*D0*0.35+P.z+e.z*D0*0.35)/2};this.addSeg(sid,bst.id,cc,type,false,0)}joined++}}
  for(const nd of[...this.nodes.values()])if(!nd.segs.size)this.nodes.delete(nd.id);
  R.loose=cuts.filter(cu=>!used.has(cu.id)&&this.nodes.has(cu.id)).length;R.joined=joined;return true}
 /* 苜蓿叶立交：一条路架高跨过去；右转走外侧匝道，左转走四个“叶子”绕 270°，全程不等灯 */
 planClover(p){let best=null,bd=45;for(const n of this.nodes.values()){if(n.segs.size<3)continue;const d=Math.hypot(n.x-p.x,n.z-p.z);if(d<bd){bd=d;best=n}}
  if(!best)return{ok:false,reason:'点在十字路口上'};
  const ids=[...best.segs];if(ids.length!==4||ids.some(id=>this.segs.get(id).lv))return{ok:false,reason:'只有普通十字路口才能建苜蓿叶立交'};
  const dirs=ids.map(id=>this.outDir(id,best.id)),pairs=[];
  for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)if(dirs[i].x*dirs[j].x+dirs[i].z*dirs[j].z<-0.85)pairs.push([ids[i],ids[j]]);
  if(pairs.length!==2)return{ok:false,reason:'两条路要直着穿过路口'};
  let pA=pairs[0];
  if(Math.hypot(best.x-p.x,best.z-p.z)<8)pA=pairs.slice().sort((a,b)=>RT[this.segs.get(b[0]).type].w-RT[this.segs.get(a[0]).type].w)[0];
  else{let pd=Infinity;for(const pr of pairs)for(const id of pr){const d=distPoly(p,this.segs.get(id).poly).d;if(d<pd){pd=d;pA=pr}}}
  const pB=pairs.find(x=>x!==pA),gA=pA.map(id=>this.segs.get(id)),gB=pB.map(id=>this.segs.get(id));
  if([...gA,...gB].some(g=>g.locked||RT[g.type].oneway))return{ok:false,reason:'单行道、高速、城际公路的路口建不了苜蓿叶立交'};
  const a=this.outDir(pA[1],best.id),db=this.outDir(pB[0],best.id);if(Math.abs(a.x*db.x+a.z*db.z)>0.2)return{ok:false,reason:'两条路要接近垂直（相差不超过 10°）'};
  const clear=(g,D)=>{let cur=g,from=best.id,acc=0;const out=[];for(let k=0;k<40;k++){out.push(cur.id);acc+=cur.len;if(acc>=D)return out;const to=cur.a===from?cur.b:cur.a,nd=this.nodes.get(to);if(nd.segs.size!==2)return null;const g2=this.segs.get([...nd.segs].find(id=>id!==cur.id));if(g2.lv||g2.type!==cur.type)return null;from=to;cur=g2}return null};
  const L=165,cs=[...gA,...gB].map(g=>clear(g,L));if(cs.some(c=>!c))return{ok:false,reason:'苜蓿叶立交很大：路口四个方向 165 米内都不能有别的路口'};
  const N={x:best.x,z:best.z},n={x:-a.z,z:a.x},W=(u,v)=>({x:N.x+a.x*u+n.x*v,z:N.z+a.z*u+n.z*v});
  for(const[c,d]of[[cs[0],a],[cs[1],a],[cs[2],n],[cs[3],n]])for(const id of c)for(const q of this.segs.get(id).poly)if(Math.hypot(q.x-N.x,q.z-N.z)<L&&Math.abs((q.x-N.x)*d.z-(q.z-N.z)*d.x)>4)return{ok:false,reason:'路不够直，建不了立交'};
  const r=18,RO=150,arc=(cx,cy,R,t0,t1,k)=>{const out=[];for(let i=0;i<k;i++){const u0=t0+(t1-t0)*i/k,u1=t0+(t1-t0)*(i+1)/k,um=(u0+u1)/2,f=1/Math.cos((u1-u0)/2);out.push([[cx+R*Math.cos(u0),cy+R*Math.sin(u0)],[cx+R*f*Math.cos(um),cy+R*f*Math.sin(um)],[cx+R*Math.cos(u1),cy+R*Math.sin(u1)]])}return out};
  const D=Math.PI/180,tmpl=[arc(r,r,r,-90*D,180*D,6),arc(RO,RO,RO,180*D,270*D,2)],rot=(q,k)=>{let[u,v]=q;for(let i=0;i<k;i++)[u,v]=[-v,u];return[u,v]};
  const ramps=[];for(let k=0;k<4;k++)for(const t of tmpl)ramps.push(t.map(c=>c.map(q=>W(...rot(q,k)))));
  const mine=new Set(cs.flat());
  for(const rp of ramps)for(const c of rp){if(Bz.minR(c)<RT.one.minR)return{ok:false,reason:'匝道转弯太急'};for(const q of Bz.poly(c,10)){if(!this.inBounds(q))return{ok:false,reason:'立交超出可建区域'};if(isWater(q)||isMtn(q))return{ok:false,reason:'立交范围内有水或山'};
   for(const g of this.segs.values()){if(mine.has(g.id))continue;const hw=(RT.one.w+RT[g.type].w)/2+1;if(q.x<g.bb.x0-hw||q.x>g.bb.x1+hw||q.z<g.bb.z0-hw||q.z>g.bb.z1+hw)continue;if(distPoly(q,g.poly).d<hw)return{ok:false,reason:'立交范围内有别的路，放不下匝道'}}}}
  let rl=0;for(const rp of ramps)for(const c of rp)rl+=Bz.len(c);const tA=gA[0].type,cost=Math.round(300*RT[tA].price*2.5+rl*RT.one.price*2.5);
  return{ok:true,clover:1,node:best.id,tA,a,n,N,ramps,cost,len:300+rl,type:tA,curves:[Bz.straight(W(-RO,0),W(RO,0)),...ramps.flat()]}}
 applyClover(R){const best=this.nodes.get(R.node);if(!best)return false;const{a,n,N}=R,W=(u,v)=>({x:N.x+a.x*u+n.x*v,z:N.z+a.z*u+n.z*v});
  const split=P=>{for(const nd of this.nodes.values())if(Math.hypot(nd.x-P.x,nd.z-P.z)<2&&!this.nodeLv(nd.id))return nd.id;let bs=null,bd2=3;
   for(const g of this.segs.values()){if(g.lv)continue;const h=distPoly(P,g.poly);if(h.d<bd2){bd2=h.d;bs={g,t:(h.i+h.f)/g.pn}}}if(!bs)return null;
   const g=bs.g,[c1,c2]=Bz.split(this.curveOf(g),bs.t),id=this.addNode(c1[2].x,c1[2].z);this.removeSeg(g.id,true);this.inh(this.addSeg(g.a,id,c1[1],g.type,g.locked,0),g);this.inh(this.addSeg(id,g.b,c2[1],g.type,g.locked,0),g);return id};
  const RO=150,r=18;
  const aW=split(W(-RO,0)),aE=split(W(RO,0)),bS=[split(W(0,-RO)),split(W(0,-r)),split(W(0,r)),split(W(0,RO))];if(!aW||!aE||bS.some(x=>!x))return false;
  for(const g of[...this.segs.values()]){if(g.lv||g.locked)continue;const m=g.poly[Math.floor(g.poly.length/2)],al=(m.x-N.x)*a.x+(m.z-N.z)*a.z,pe=Math.abs((m.x-N.x)*a.z-(m.z-N.z)*a.x);if(Math.abs(al)<RO-1&&pe<4)this.removeSeg(g.id)}
  best.light=0;const P=q=>{const id=this.addNode(q.x,q.z);return id};
  const a1=P(W(-r,0)),a2=P(W(r,0));this.nodes.get(a1).h=8;this.nodes.get(a2).h=8;this.nodes.get(aW).h=0;this.nodes.get(aE).h=0;
  const mid=(u,v)=>({x:(u.x+v.x)/2,z:(u.z+v.z)/2}),pw=W(-RO,0),pe=W(RO,0),q1=W(-r,0),q2=W(r,0);
  this.addSeg(aW,a1,mid(pw,q1),R.tA,false,1);this.addSeg(a1,a2,mid(q1,q2),R.tA,false,1);this.addSeg(a2,aE,mid(q2,pe),R.tA,false,1);
  const at=q=>{let bst=null,bd3=2.5;for(const nd of this.nodes.values()){const d=Math.hypot(nd.x-q.x,nd.z-q.z);if(d<bd3){bd3=d;bst=nd.id}}return bst};
  for(const rp of R.ramps){const s0=at(rp[0][0]),s1=at(rp[rp.length-1][2]);if(!s0||!s1)continue;const h0=this.nodes.get(s0).h??(this.nodeLv(s0)===1?8:0),h1=this.nodes.get(s1).h??(this.nodeLv(s1)===1?8:0);let prev=s0;
   rp.forEach((c,i)=>{let nx;if(i===rp.length-1)nx=s1;else{nx=this.addNode(c[2].x,c[2].z);this.nodes.get(nx).h=h0+(h1-h0)*(i+1)/rp.length}this.addSeg(prev,nx,c[1],'one',false,1);prev=nx})}
  for(const nd of[...this.nodes.values()])if(!nd.segs.size)this.nodes.delete(nd.id);return true}
 /* 立交适应路：读路口四条路的真实方向、宽度、车速；原来的路不剪断，只把直行那条在路口上方架高，匝道按每条路的真实方向生成 */
 adWalk(nid,d0,fn){const N=this.nodes.get(nid);let cur=null,bx=-2;for(const id of N.segs){const o=this.outDir(id,nid),x=o.x*d0.x+o.z*d0.z;if(x>bx){bx=x;cur=this.segs.get(id)}}
  let from=nid,acc=0;for(let k=0;k<200&&cur;k++){if(fn(cur,from,acc)===false)return acc;acc+=cur.len;const to=cur.a===from?cur.b:cur.a,nd=this.nodes.get(to);if(!nd||nd.ent)return acc;/* 已经接了匝道的点可以继续往前走 */const main=[...nd.segs].filter(id=>{const g=this.segs.get(id);return g&&g.type!=='ramp'});if(main.length!==2||!main.includes(cur.id))return acc;const nx=this.segs.get(main.find(id=>id!==cur.id));if(!nx||nx.lv<0||RT[nx.type].oneway!==RT[cur.type].oneway)return acc;from=to;cur=nx}return acc}
 adAt(nid,d0,s){let r=null;this.adWalk(nid,d0,(g,from,acc)=>{if(acc+g.len<s-0.01)return;const P=g.a===from?g.poly:g.poly.slice().reverse();let run=0;
   for(let i=1;i<P.length;i++){const sl=Math.hypot(P[i].x-P[i-1].x,P[i].z-P[i-1].z);if(run+sl>=s-acc||i===P.length-1){const f=sl?clamp((s-acc-run)/sl,0,1):0,dx=(P[i].x-P[i-1].x)/(sl||1),dz=(P[i].z-P[i-1].z)/(sl||1),tl=(i-1+f)/(P.length-1);r={x:P[i-1].x+(P[i].x-P[i-1].x)*f,z:P[i-1].z+(P[i].z-P[i-1].z)*f,dx,dz,g,t:g.a===from?tl:1-tl};return false}run+=sl}});return r}
 adSplit(nid,d0,s){const r=this.adAt(nid,d0,s);if(!r)return null;const g=r.g;if(r.t<0.04)return g.a;if(r.t>0.96)return g.b;return this.splitKeepH(g.id,r.t)}
 clone(){const n=new Net();for(const k of Object.keys(this))if(k!=='nodes'&&k!=='segs')n[k]=this[k];for(const[id,v]of this.nodes)n.nodes.set(id,{...v,segs:new Set(v.segs)});for(const[id,v]of this.segs)n.segs.set(id,{...v});return n}
 hY(id){const nd=this.nodes.get(id);if(nd&&nd.h!=null)return nd.h;const l=this.nodeLv(id);return l>0?8*l:0}
 sY(g,sv){if(!(g.lv>0))return 0;const na=this.nodes.get(g.a),nb=this.nodes.get(g.b);if((na&&na.h!=null)||(nb&&nb.h!=null)){const ya=this.hY(g.a),yb=this.hY(g.b);return ya+(yb-ya)*clamp(sv/(g.len||1),0,1)}const L=g.len||1,R=Math.min(RT[g.type].ped?14:60,L/2.2),f=d=>{const t=clamp(d/R,0,1);return t*t*(3-2*t)};const H=8*g.lv,ya=Math.min(H,this.hY(g.a)),yb=Math.min(H,this.hY(g.b));return Math.min(ya+(H-ya)*f(sv),yb+(H-yb)*f(L-sv))}
 /* 拆开一段路但保持高度：桥上新加的点记下它原来的高度 */
 splitKeepH(sid,t){const g=this.segs.get(sid),h=g.lv>0?this.sY(g,t*g.len):null,id=this.splitSeg(sid,t);if(h!=null)this.nodes.get(id).h=Math.max(0.5,h);return id}
 /* 找上下交叉的地方：一条高架从一条地面路上面跨过（两条路不相连） */
 findCross(p,r){let best=null,bd=r||55;const ok=g=>!RT[g.type].oneway&&!RT[g.type].ped&&!g.locked;
  for(const g1 of this.segs.values()){if(!(g1.lv>0)||!ok(g1))continue;if(p.x<g1.bb.x0-bd||p.x>g1.bb.x1+bd||p.z<g1.bb.z0-bd||p.z>g1.bb.z1+bd)continue;
   for(const g2 of this.segs.values()){if(g2.lv||!ok(g2))continue;if(g2.bb.x1<g1.bb.x0||g2.bb.x0>g1.bb.x1||g2.bb.z1<g1.bb.z0||g2.bb.z0>g1.bb.z1)continue;const P=g1.poly,Q=g2.poly;
    for(let a=1;a<P.length;a++)for(let b=1;b<Q.length;b++){const p1=P[a-1],p2=P[a],q1=Q[b-1],q2=Q[b],rx=p2.x-p1.x,rz=p2.z-p1.z,sx=q2.x-q1.x,sz=q2.z-q1.z,den=rx*sz-rz*sx;if(Math.abs(den)<1e-6)continue;
     const u=((q1.x-p1.x)*sz-(q1.z-p1.z)*sx)/den,v=((q1.x-p1.x)*rz-(q1.z-p1.z)*rx)/den;if(u<0||u>1||v<0||v>1)continue;const X={x:p1.x+rx*u,z:p1.z+rz*u},d=Math.hypot(X.x-p.x,X.z-p.z);
     if(d<bd){bd=d;best={g1:g1.id,t1:(a-1+u)/(P.length-1),g2:g2.id,t2:(b-1+v)/(Q.length-1),X}}}}}return best}
 planAdapt(kind,p,sc){let best=null,bd=45;for(const n of this.nodes.values()){if(n.segs.size!==4)continue;const d=Math.hypot(n.x-p.x,n.z-p.z);if(d<bd){bd=d;best=n}}
  const one=kind==='rturn'||kind==='lturn';
  if(best&&!one)return this.planCore(kind,p,sc,[best.id]);
  /* 以前已经在这个交叉修过匝道：桥上和地面上各有一个点叠在一起 */
  {let pr=null,pd=one?120:55;const nr=n=>[...n.segs].filter(id=>this.segs.get(id).type!=='ramp').length;for(const a of this.nodes.values()){if(this.nodeLv(a.id)<=0||nr(a)!==2)continue;const d=Math.hypot(a.x-p.x,a.z-p.z);if(d>=pd)continue;for(const b of this.nodes.values()){if(b===a||this.nodeLv(b.id)>0||nr(b)!==2)continue;if(Math.hypot(a.x-b.x,a.z-b.z)<1.5){pd=d;pr=[a.id,b.id]}}}
   if(pr){const R=this.planCore(kind,p,sc,pr);if(R)R.pair=1;return R}}
  const cx=this.findCross(p,one?120:55);if(!cx)return best||!one?null:{ok:false,curves:[],reason:'点在高架从地面路上方跨过的那个交叉的角上'};
  const C=this.clone(),nA=C.splitKeepH(cx.g1,cx.t1),nB=C.splitKeepH(cx.g2,cx.t2),R=C.planCore(kind,p,sc,[nA,nB]);if(R){R.cross=cx;R.req=kind;R.sc=sc;R.p={x:p.x,z:p.z}}return R}
 planCore(kind,p,sc,starts){sc=sc||1;const cross=starts.length===2,best=this.nodes.get(starts[0]),N={x:best.x,z:best.z},nid=starts[0];
  const arms=[];for(const n of starts)for(const id of this.nodes.get(n).segs)if(this.segs.get(id).type!=='ramp')arms.push({n,id,d:this.outDir(id,n),g:this.segs.get(id)});if(arms.length!==4)return null;
  if(!cross&&arms.some(a=>a.g.lv||RT[a.g.type].oneway||RT[a.g.type].ped||a.g.locked))return null;
  arms.sort((u,v)=>Math.atan2(u.d.z,u.d.x)-Math.atan2(v.d.z,v.d.x));
  const wOf=i=>RT[arms[i].g.type].w;let pa=wOf(0)+wOf(2)>=wOf(1)+wOf(3)?0:1;
  if(cross)pa=arms.findIndex(a=>a.n===starts[0])%2;else if(Math.hypot(N.x-p.x,N.z-p.z)>=10){let pd=Infinity;arms.forEach((a,i)=>{const d=distPoly(p,a.g.poly).d;if(d<pd){pd=d;pa=i%2}})}
  arms.forEach((a,i)=>{a.A=i%2===pa;a.L=this.adWalk(a.n,a.d,()=>{})});
  const tA=arms[pa].g.type,sp=RT[tA].speed,H=8,rt=v=>({x:-v.z,z:v.x}),dot=(u,v)=>u.x*v.x+u.z*v.z,nz=v=>{const l=Math.hypot(v.x,v.z)||1;return{x:v.x/l,z:v.z/l}};
  const D0=sc*(sp>=70?170:sp>=60?140:115);let mode=kind==='diamond'?'diamond':'clover',note='';const ramps=[];let Ds=arms.map(a=>a.A?Math.min(a.L-3,D0):0);
  const prof=(i,s)=>{if(!arms[i].A)return 0;const D=Ds[i],u=clamp((s-0.4*D)/(0.6*D),0,1);return H*(1-u*u*(3-2*u))};
  const at=(i,s)=>this.adAt(arms[i].n,arms[i].d,s);
  /* 只修一个角：手指点在哪两条路之间，就修那个角 */let onlyQ=-1;if(kind==='rturn'||kind==='lturn'){const ang=v=>Math.atan2(v.z,v.x),ap=ang({x:p.x-N.x,z:p.z-N.z});for(let q=0;q<4;q++){let a0=ang(arms[q].d),a1=ang(arms[(q+1)%4].d)-a0,b=ap-a0;while(a1<=0)a1+=2*Math.PI;while(b<0)b+=2*Math.PI;if(b<a1)onlyQ=q}}
  if(mode==='clover'){const g=15;let done=false;
   for(let R=sc*(sp>=70?42:34);R>=18&&!done;R-=4){const rs=[];let ok=true;
    for(let q=0;q<4&&ok;q++){if(onlyQ>=0&&q!==onlyQ)continue;const X=q,Y=(q+1)%4,dX=arms[X].d,dY=arms[Y].d;let phi=Math.atan2(dY.z,dY.x)-Math.atan2(dX.z,dX.x);while(phi<=0)phi+=2*Math.PI;if(phi>Math.PI*0.95){ok=false;break}
     /* 叶子圆圈贴着主路的路边走（不是贴着路中线），这样圈不会压进桥面；两头再顺着路边并进去 */const oX=RT[arms[X].g.type].w/2+RT.ramp.w/2+0.3,oY=RT[arms[Y].g.type].w/2+RT.ramp.w/2+0.3,sn=Math.sin(phi),cs=Math.cos(phi),uu=(R+oY)/sn,vv=(R+oX)/sn,C={x:N.x+dX.x*uu+dY.x*vv,z:N.z+dX.z*uu+dY.z*vv},sX=uu+vv*cs,sY=vv+uu*cs,sT=Math.max(sX,sY);
     if(sX>arms[X].L-20||sY>arms[Y].L-20){ok=false;break}
     const nX=nz({x:dY.x-cs*dX.x,z:dY.z-cs*dX.z}),nY=nz({x:dX.x-cs*dY.x,z:dX.z-cs*dY.z}),TX={x:N.x+dX.x*sX+nX.x*oX,z:N.z+dX.z*sX+nX.z*oX},TY={x:N.x+dY.x*sY+nY.x*oY,z:N.z+dY.z*sY+nY.z*oY};let p0=Math.atan2(TX.z-C.z,TX.x-C.x),sw=Math.atan2(TY.z-C.z,TY.x-C.x)-p0;while(sw<=0)sw+=2*Math.PI;
     const k=Math.ceil(sw/(Math.PI/4)),loop=[];for(let j=0;j<k;j++){const u0=p0+sw*j/k,u1=p0+sw*(j+1)/k,um=(u0+u1)/2,f=1/Math.cos((u1-u0)/2);loop.push([{x:C.x+R*Math.cos(u0),z:C.z+R*Math.sin(u0)},{x:C.x+R*f*Math.cos(um),z:C.z+R*f*Math.sin(um)},{x:C.x+R*Math.cos(u1),z:C.z+R*Math.sin(u1)}])}
     const ax=at(X,sX),ay=at(Y,sY);if(!ax||!ay){ok=false;break}loop[0][0]={x:ax.x,z:ax.z};loop[k-1][2]={x:ay.x,z:ay.z};if(kind!=='rturn')rs.push({c:loop,x:[X,sX],y:[Y,sY],loop:1});
     if(kind==='lturn')continue;
     /* 外侧右转匝道：从 Y 路进来的方向向右分出去，绕过叶子外面，再从右边并进 X 路 */
     let got=null;const Lm=Math.min(arms[X].L,arms[Y].L)-8,dl=30*Math.PI/180,rot=(v,a)=>({x:v.x*Math.cos(a)-v.z*Math.sin(a),z:v.x*Math.sin(a)+v.z*Math.cos(a)});
     for(let S=sT+R+25;S<=Lm&&!got;S+=8){const py=at(Y,S),px=at(X,S);if(!py||!px)break;const h0=rot({x:-py.dx,z:-py.dz},dl),h1=rot({x:px.dx,z:px.dz},-dl);
      const den=h0.x*h1.z-h0.z*h1.x;if(Math.abs(den)<1e-3)continue;const wx=px.x-py.x,wz=px.z-py.z,u=(wx*h1.z-wz*h1.x)/den,t=(wx*h0.z-wz*h0.x)/den;if(u<=0||t>=0)continue;
      const c=[{x:py.x,z:py.z},{x:py.x+h0.x*u,z:py.z+h0.z*u},{x:px.x,z:px.z}];if(Bz.poly(c,24).every(q=>Math.hypot(q.x-C.x,q.z-C.z)>R+g))got={c:Bz.split(c,0.5),S}}
     if(!got){ok=false;break}rs.push({c:got.c,x:[Y,got.S],y:[X,got.S]});if(arms[X].A)Ds[X]=Math.max(Ds[X],Math.min(arms[X].L-3,got.S+25));if(arms[Y].A)Ds[Y]=Math.max(Ds[Y],Math.min(arms[Y].L-3,got.S+25))}
    if(ok){ramps.push(...rs);done=true}}
   if(!done&&onlyQ>=0)return{ok:false,curves:[],reason:'这个角地方不够，周围有别的路口挡着'};if(!done){mode='diamond';note='路口周围地方不够放苜蓿叶，改成了菱形';Ds=arms.map(a=>a.A?Math.min(a.L-3,D0):0)}}
  if(mode==='diamond'){const Bs=[0,1,2,3].filter(i=>!arms[i].A),sB=i=>Math.max(12,Math.min(arms[i].L-10,sc*(RT[tA].w/2+32)));
   for(let i=0;i<4;i++){if(!arms[i].A)continue;const di=arms[i].d,inR={x:di.z,z:-di.x},outR=rt(di);
    const je=Bs.slice().sort((u,v)=>dot(arms[v].d,inR)-dot(arms[u].d,inR))[0],jn=Bs.slice().sort((u,v)=>dot(arms[v].d,outR)-dot(arms[u].d,outR))[0];
    /* 匝道在主路还没爬坡（回到地面）的地方分出去/并进来，不跟着主路一起爬到半空、贴着桥面走 */if(Ds[i]>arms[i].L-28)Ds[i]=Math.max(50,arms[i].L-28);const sE=Math.min(arms[i].L-10,Ds[i]+16),sN=Math.min(arms[i].L-10,Ds[i]+6);
    const E=at(i,sE),Bp=at(je,sB(je)),E2=at(i,sN),Bq=at(jn,sB(jn));if(!E||!Bp||!E2||!Bq)return{ok:false,curves:[],reason:'路口旁边的路太短，放不下匝道'};
    const mk=(P,Q,dd,fromA)=>{const ref=fromA?Q:P,oth=fromA?P:Q,k=((oth.x-ref.x)*dd.x+(oth.z-ref.z)*dd.z)*0.5;return Bz.split([{x:P.x,z:P.z},{x:ref.x+dd.x*k,z:ref.z+dd.z*k},{x:Q.x,z:Q.z}],0.5)};
    ramps.push({c:mk(E,Bp,di,true),x:[i,sE],y:[je,sB(je)],bj:1});ramps.push({c:mk(Bq,E2,di,false),x:[jn,sB(jn)],y:[i,sN],bj:1})}}
  let cost=0,rl=0;const curves=[];for(const r of ramps)for(const c of r.c){curves.push(c);rl+=Bz.len(c)}
  if(!cross)for(let i=0;i<4;i++)if(arms[i].A)this.adWalk(arms[i].n,arms[i].d,(g,from,acc)=>{if(acc>=Ds[i])return false;curves.push(this.curveOf(g));cost+=g.len*RT[g.type].price*1.5});
  for(const r of ramps)for(const c of r.c)for(const q of Bz.poly(c,8))if(!this.inBounds(q))return{ok:false,curves,reason:'立交超出可建区域，先买地'};
  cost=Math.round(cost+rl*RT.ramp.price*2.5);
  return{ok:true,adapt:1,kind:kind==='rturn'||kind==='lturn'?kind:mode,node:nid,starts:arms.map(a=>a.n),dirs:arms.map(a=>a.d),isA:arms.map(a=>a.A),Ds,H,ramps,cost,len:rl,type:tA,curves,note}}
 /* 平面路口的转弯匝道：右转在路口前就拐出去；左转从右边分出去，爬高从路口上方飞过去，接到要去的路上 */
 jArms(nid){const N=this.nodes.get(nid);return[...N.segs].filter(id=>this.segs.get(id).type!=='ramp').map(id=>({n:nid,id,d:this.outDir(id,nid),g:this.segs.get(id)})).sort((u,v)=>Math.atan2(u.d.z,u.d.x)-Math.atan2(v.d.z,v.d.x))}
 armOf(arms,N,p){let bi=0,bv=-2;const l=Math.hypot(p.x-N.x,p.z-N.z)||1;arms.forEach((a,i)=>{const v=(a.d.x*(p.x-N.x)+a.d.z*(p.z-N.z))/l;if(v>bv){bv=v;bi=i}});return bi}
 planTurn(kind,nid,p1,p2){const N=this.nodes.get(nid);if(!N)return{ok:false,curves:[],reason:'路口不见了'};const arms=this.jArms(nid);if(arms.length<3)return{ok:false,curves:[],reason:'这里不是路口'};
  arms.forEach(a=>a.L=this.adWalk(nid,a.d,()=>{}));const rt=v=>({x:-v.z,z:v.x}),dot=(u,v)=>u.x*v.x+u.z*v.z,at=(i,s)=>this.adAt(nid,arms[i].d,s),rot=(v,a)=>({x:v.x*Math.cos(a)-v.z*Math.sin(a),z:v.x*Math.sin(a)+v.z*Math.cos(a)});
  const fast=g=>RT[g.type].hw||RT[g.type].speed>=70;let F,T;
  if(kind==='r'){const ang=v=>Math.atan2(v.z,v.x),ap=ang({x:p1.x-N.x,z:p1.z-N.z});let q=-1;for(let k=0;k<arms.length;k++){let a0=ang(arms[k].d),a1=ang(arms[(k+1)%arms.length].d)-a0,b=ap-a0;while(a1<=0)a1+=2*Math.PI;while(b<0)b+=2*Math.PI;if(b<a1)q=k}
   if(q<0)return{ok:false,curves:[],reason:'点在两条路交叉形成的拐角里（路口旁边的空地上）'};T=q;F=(q+1)%arms.length;let phi=Math.atan2(arms[F].d.z,arms[F].d.x)-Math.atan2(arms[T].d.z,arms[T].d.x);while(phi<=0)phi+=2*Math.PI;if(phi>Math.PI*0.85)return{ok:false,curves:[],straight:1,reason:'你点的这一边是一条直路，没有拐弯，所以修不了右转。请点在两条路交叉形成的拐角里'};if(phi<Math.PI*0.2)return{ok:false,curves:[],reason:'这两条路夹得太紧，中间放不下匝道'}}
  else{F=this.armOf(arms,N,p1);T=this.armOf(arms,N,p2);if(F===T)return{ok:false,curves:[],reason:'起点和终点是同一条路，换一条点'};const din={x:-arms[F].d.x,z:-arms[F].d.z};if(dot(rt(din),arms[T].d)>0.2)return{ok:false,curves:[],reason:'这是右转，请用右转匝道'};if(dot(din,arms[T].d)>0.8)return{ok:false,curves:[],reason:'这是直行，不用修匝道'}}
  const gF=arms[F].g,gT=arms[T].g,curves=[],ramps=[];
  if(kind==='r'){const S0=(fast(gF)||fast(gT)?150:60);let got=null;
   for(const dl of[30,40,50,22]){const S1=Math.min(arms[F].L-6,S0+RT[gT.type].w/2),S2=Math.min(arms[T].L-6,S0+RT[gF.type].w/2);if(S1<20||S2<20)break;const py=at(F,S1),px=at(T,S2);if(!py||!px)break;
    const h0=rot({x:-py.dx,z:-py.dz},dl*Math.PI/180),h1=rot({x:px.dx,z:px.dz},-dl*Math.PI/180),den=h0.x*h1.z-h0.z*h1.x;if(Math.abs(den)<1e-3)continue;const wx=px.x-py.x,wz=px.z-py.z,u=(wx*h1.z-wz*h1.x)/den,t=(wx*h0.z-wz*h0.x)/den;if(u<=0||t>=0)continue;
    got={c:Bz.split([{x:py.x,z:py.z},{x:py.x+h0.x*u,z:py.z+h0.z*u},{x:px.x,z:px.z}],0.5),S1,S2};break}
   if(!got)return{ok:false,curves:[],reason:'路口附近的路太短，放不下右转匝道（前面有别的路口）'};ramps.push({c:got.c,x:[F,got.S1],y:[T,got.S2],h:[0,0]})}
  else{const H=9,Lr=fast(gF)||fast(gT)?110:75,S0=fast(gF)||fast(gT)?240:150;const S1=Math.min(arms[F].L-6,S0),S2=Math.min(arms[T].L-6,S0);if(S1<Lr+25||S2<Lr+25)return{ok:false,curves:[],reason:`左转飞跃匝道要爬高，路口前后各要 ${Lr+25} 米没有别的路口`};
   const a=at(F,S1),b=at(T,S2),din={x:-arms[F].d.x,z:-arms[F].d.z},to=arms[T].d,eF=RT[gF.type].w/2+RT.ramp.w/2+1.5,eT=RT[gT.type].w/2+RT.ramp.w/2+1.5;
   const qa=at(F,S1-Lr),qb=at(T,S2-Lr);if(!a||!b||!qa||!qb)return{ok:false,curves:[],reason:'路太短'};const rF=rt({x:-qa.dx,z:-qa.dz}),rT=rt({x:qb.dx,z:qb.dz});
   const P1={x:qa.x+rF.x*eF,z:qa.z+rF.z*eF},P2={x:qb.x+rT.x*eT,z:qb.z+rT.z*eT},hin={x:-qa.dx,z:-qa.dz},hout={x:qb.dx,z:qb.dz};
   const den=hin.x*hout.z-hin.z*hout.x,wx=P2.x-P1.x,wz=P2.z-P1.z;let C={x:(P1.x+P2.x)/2,z:(P1.z+P2.z)/2};if(Math.abs(den)>1e-3){const u=(wx*hout.z-wz*hout.x)/den,t=(wx*hin.z-wz*hin.x)/den;if(u>0&&t<0)C={x:P1.x+hin.x*u,z:P1.z+hin.z*u}}
   const mid=(u,v,k)=>({x:u.x+(v.x-u.x)*k,z:u.z+(v.z-u.z)*k});const c1=[{x:a.x,z:a.z},mid({x:a.x,z:a.z},P1,0.5),P1],[c2a,c2b]=Bz.split([P1,C,P2],0.5),c3=[P2,mid(P2,{x:b.x,z:b.z},0.5),{x:b.x,z:b.z}];
   ramps.push({c:[c1,c2a,c2b,c3],x:[F,S1],y:[T,S2],h:[0,H,H,H,0]})}
  let rl=0;for(const r of ramps)for(const c of r.c){curves.push(c);rl+=Bz.len(c)}for(const c of curves)for(const q of Bz.poly(c,8))if(!this.inBounds(q))return{ok:false,curves,reason:'超出可建区域，先买地'};
  const din={x:-arms[F].d.x,z:-arms[F].d.z},dout=arms[T].d;
  return{ok:true,turn:kind,node:nid,dirs:arms.map(a=>a.d),ramps,curves,len:rl,cost:Math.round(rl*RT.ramp.price*(kind==='l'?2.5:1)),ban:[+din.x.toFixed(3),+din.z.toFixed(3),+dout.x.toFixed(3),+dout.z.toFixed(3)]}}
 applyTurn(R){const N=this.nodes.get(R.node);if(!N)return false;const ends=[];for(const r of R.ramps){const a=this.adSplit(R.node,R.dirs[r.x[0]],r.x[1]),b=this.adSplit(R.node,R.dirs[r.y[0]],r.y[1]);if(a==null||b==null)return false;ends.push([a,b])}
  R.ramps.forEach((r,k)=>{const[a,b]=ends[k],n=r.c.length,lv=r.h.some(h=>h>0.3)?1:0;let prev=a;r.c.forEach((c,j)=>{let nx;if(j===n-1)nx=b;else{nx=this.addNode(c[2].x,c[2].z);if(lv)this.nodes.get(nx).h=Math.max(0.5,r.h[j+1])}this.addSeg(prev,nx,c[1],'ramp',false,lv);prev=nx})});
  N.ban=(N.ban||[]).concat([R.ban]);for(const nd of[...this.nodes.values()])if(!nd.segs.size)this.nodes.delete(nd.id);return true}
 applyAdapt(R){if(R.pair)return this.applyCore(R,true);if(R.cross){const c=R.cross;if(!this.segs.get(c.g1)||!this.segs.get(c.g2))return false;const nA=this.splitKeepH(c.g1,c.t1),nB=this.splitKeepH(c.g2,c.t2),R2=this.planCore(R.req,R.p,R.sc,[nA,nB]);if(!R2||!R2.ok)return false;return this.applyCore(R2,true)}return this.applyCore(R,false)}
 applyCore(R,cross){const best=this.nodes.get(R.node);if(!best||(!cross&&best.segs.size!==4))return false;const{starts,dirs,isA,Ds,H}=R;
  const prof=(i,s)=>{if(!isA[i])return 0;const D=Ds[i],u=clamp((s-0.4*D)/(0.6*D),0,1);return H*(1-u*u*(3-2*u))};
  const ends=new Map(),key=(i,s)=>i+':'+s.toFixed(2);
  const want=[];for(const r of R.ramps){want.push(r.x,r.y)}if(!cross)for(let i=0;i<4;i++)if(isA[i])want.push([i,Ds[i]]);
  for(const[i,s]of want){const k=key(i,s);if(ends.has(k))continue;const id=this.adSplit(starts[i],dirs[i],s);if(id==null)return false;ends.set(k,id)}
  if(!cross){/* 直行那条路：路口前后这一段改成高架，原来的点都留着，只是抬高；在路口处和横路分开 */
  const nid=R.node,N2=this.addNode(best.x,best.z);this.nodes.get(N2).h=H;
  for(let i=0;i<4;i++){if(!isA[i])continue;const list=[];this.adWalk(nid,dirs[i],(g,from,acc)=>{if(acc>=Ds[i]-0.5)return false;list.push({g,from,acc})});
   for(const{g,from,acc}of list){const to=g.a===from?g.b:g.a,toAcc=acc+g.len;if(toAcc<Ds[i]-1){const nd=this.nodes.get(to);nd.h=Math.max(0.5,prof(i,toAcc))}
    const c=this.curveOf(g),A=g.a===nid?N2:g.a,B=g.b===nid?N2:g.b;this.removeSeg(g.id,true);const ng=this.inh(this.addSeg(A,B,c[1],g.type,g.locked,1),g);if(g.vmax)ng.vmax=g.vmax}}
  best.light=0}
  for(const r of R.ramps){const a=ends.get(key(...r.x)),b=ends.get(key(...r.y));if(a==null||b==null)continue;const ha=this.hY(a),hb=this.hY(b),lv=(ha>0.3||hb>0.3)?1:0,n=r.c.length;let prev=a;
   r.c.forEach((c,j)=>{let nx;if(j===n-1)nx=b;else{nx=this.addNode(c[2].x,c[2].z);if(lv)this.nodes.get(nx).h=Math.max(0.5,ha+(hb-ha)*(j+1)/n)}this.addSeg(prev,nx,c[1],'ramp',false,lv);prev=nx});
   if(r.bj){const B=this.nodes.get(isA[r.x[0]]?b:a);if(B&&B.segs.size>=4)B.light=1}}
  for(const nd of[...this.nodes.values()])if(!nd.segs.size)this.nodes.delete(nd.id);return true}
 /* 菱形立交：一条路架成高架跨过路口，四条匝道下到横路上的两个红绿灯路口，左右转都走匝道 */
 planDiamond(p){let best=null,bd=45;for(const n of this.nodes.values()){if(n.segs.size<3)continue;const d=Math.hypot(n.x-p.x,n.z-p.z);if(d<bd){bd=d;best=n}}
  if(!best)return{ok:false,reason:'点在十字路口上'};
  const ids=[...best.segs];if(ids.length!==4||ids.some(id=>this.segs.get(id).lv))return{ok:false,fb:1,reason:'只有普通十字路口才能建带匝道的立交'};
  const dirs=ids.map(id=>this.outDir(id,best.id)),pairs=[];
  for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)if(dirs[i].x*dirs[j].x+dirs[i].z*dirs[j].z<-0.85)pairs.push([ids[i],ids[j]]);
  if(pairs.length!==2)return{ok:false,fb:1,reason:'两条路要直着穿过路口'};
  let pA=pairs[0];
  if(Math.hypot(best.x-p.x,best.z-p.z)<8)pA=pairs.slice().sort((a,b)=>RT[this.segs.get(b[0]).type].w-RT[this.segs.get(a[0]).type].w)[0];
  else{let pd=Infinity;for(const pr of pairs)for(const id of pr){const d=distPoly(p,this.segs.get(id).poly).d;if(d<pd){pd=d;pA=pr}}}
  const pB=pairs.find(x=>x!==pA),gA=pA.map(id=>this.segs.get(id)),gB=pB.map(id=>this.segs.get(id));
  if([...gA,...gB].some(g=>g.locked||RT[g.type].oneway))return{ok:false,fb:1,reason:'单行道、高速、城际公路的路口建不了带匝道的立交'};
  const a=this.outDir(pA[1],best.id),db=this.outDir(pB[0],best.id);if(Math.abs(a.x*db.x+a.z*db.z)>0.5)return{ok:false,fb:1,reason:'两条路要接近垂直'};
  const clear=(g,D)=>{let cur=g,from=best.id,acc=0;const out=[];for(let k=0;k<40;k++){out.push(cur.id);acc+=cur.len;if(acc>=D)return out;const to=cur.a===from?cur.b:cur.a,nd=this.nodes.get(to);if(nd.segs.size!==2)return null;const g2=this.segs.get([...nd.segs].find(id=>id!==cur.id));if(g2.lv||g2.type!==cur.type)return null;from=to;cur=g2}return null};
  const LA=165,LB=50,cA=gA.map(g=>clear(g,LA)),cB=gB.map(g=>clear(g,LB));
  if(!cA[0]||!cA[1])return{ok:false,fb:1,reason:'沿高架方向，路口前后各 165 米内不能有别的路口'};
  if(!cB[0]||!cB[1])return{ok:false,fb:1,reason:'横路在路口两边各 50 米内不能有别的路口'};
  const N={x:best.x,z:best.z},n={x:-a.z,z:a.x},P=(d,k,e,m)=>({x:N.x+d.x*k+(e?e.x*m:0),z:N.z+d.z*k+(e?e.z*m:0)});
  const off=(q,d)=>Math.abs((q.x-N.x)*d.z-(q.z-N.z)*d.x);
  for(const c of cA)for(const id of c)for(const q of this.segs.get(id).poly)if(Math.hypot(q.x-N.x,q.z-N.z)<LA&&off(q,a)>4)return{ok:false,fb:1,reason:'这段路不够直，建不了立交'};
  const A1=P(a,-160),A2=P(a,160),E1=P(a,-70),E2=P(a,70),b1=P(db,36),b2=P(db,-36),pos=db.x*n.x+db.z*n.z>0,Bp=pos?b1:b2,Bm=pos?b2:b1;
  const pr=(u,v)=>(v.x-u.x)*a.x+(v.z-u.z)*a.z,mv=(q,k)=>({x:q.x+a.x*k,z:q.z+a.z*k});
  const ramps=[[E1,mv(Bp,-pr(E1,Bp)/2),Bp],[Bp,mv(Bp,pr(Bp,E2)/2),E2],[E2,mv(Bm,pr(Bm,E2)/2),Bm],[Bm,mv(Bm,-pr(E1,Bm)/2),E1]];
  for(const c of ramps)if(Bz.minR(c)<RT.one.minR)return{ok:false,fb:1,reason:'匝道转弯太急'};
  const mine=new Set([...cA.flat(),...cB.flat()]);
  for(const c of ramps){const q0=Bz.poly(c,24);for(const q of q0){if(!this.inBounds(q))return{ok:false,fb:1,reason:'立交超出可建区域'};if(isWater(q)||isMtn(q))return{ok:false,fb:1,reason:'立交范围内有水或山'};
   for(const g of this.segs.values()){if(mine.has(g.id))continue;const hw=(RT.one.w+RT[g.type].w)/2+1;if(q.x<g.bb.x0-hw||q.x>g.bb.x1+hw||q.z<g.bb.z0-hw||q.z>g.bb.z1+hw)continue;if(distPoly(q,g.poly).d<hw)return{ok:false,fb:1,reason:'立交范围内有别的路，放不下匝道'}}}}
  const tA=gA[0].type;let rl=0;for(const c of ramps)rl+=Bz.len(c);const cost=Math.round(320*RT[tA].price*2.5+rl*RT.one.price*2.5);
  return{ok:true,dia:1,node:best.id,tA,a,A1,A2,E1,E2,Bp,Bm,ramps,cost,len:320+rl,type:tA,curves:[Bz.straight(A1,A2),...ramps]}}
 applyDiamond(R){const best=this.nodes.get(R.node);if(!best)return false;const{a,A1,A2,E1,E2,Bp,Bm}=R;
  const split=P=>{for(const nd of this.nodes.values())if(Math.hypot(nd.x-P.x,nd.z-P.z)<3&&!this.nodeLv(nd.id))return nd.id;let bs=null,bd2=4;
   for(const g of this.segs.values()){if(g.lv)continue;const h=distPoly(P,g.poly);if(h.d<bd2){bd2=h.d;bs={g,t:(h.i+h.f)/g.pn}}}if(!bs)return null;
   const g=bs.g,[c1,c2]=Bz.split(this.curveOf(g),bs.t),id=this.addNode(c1[2].x,c1[2].z);this.removeSeg(g.id,true);this.inh(this.addSeg(g.a,id,c1[1],g.type,g.locked,0),g);this.inh(this.addSeg(id,g.b,c2[1],g.type,g.locked,0),g);return id};
  const nA1=split(A1),nA2=split(A2),nBp=split(Bp),nBm=split(Bm);if(!nA1||!nA2||!nBp||!nBm)return false;
  const N={x:best.x,z:best.z};
  for(const g of[...this.segs.values()]){if(g.lv||g.locked)continue;const m=g.poly[Math.floor(g.poly.length/2)],al=(m.x-N.x)*a.x+(m.z-N.z)*a.z,pe=Math.abs((m.x-N.x)*a.z-(m.z-N.z)*a.x);if(Math.abs(al)<159&&pe<4)this.removeSeg(g.id)}
  best.light=0;const nE1=this.addNode(E1.x,E1.z),nE2=this.addNode(E2.x,E2.z),mid=(u,v)=>({x:(u.x+v.x)/2,z:(u.z+v.z)/2});
  this.addSeg(nA1,nE1,mid(A1,E1),R.tA,false,1);this.addSeg(nE1,nE2,mid(E1,E2),R.tA,false,1);this.addSeg(nE2,nA2,mid(E2,A2),R.tA,false,1);
  const ends=[[nE1,nBp],[nBp,nE2],[nE2,nBm],[nBm,nE1]];R.ramps.forEach((c,i)=>this.addSeg(ends[i][0],ends[i][1],c[1],'one',false,1));
  this.nodes.get(nBp).light=1;this.nodes.get(nBm).light=1;
  for(const nd of[...this.nodes.values()])if(!nd.segs.size)this.nodes.delete(nd.id);return true}
 /* 路口架桥：在十字路口上方加一段高架，直行的车走上面；
    两头的坡道接回原来的路，转弯的车走下面，在地面路口等红绿灯 */
 planOver(p){let best=null,bd=45;for(const n of this.nodes.values()){if(n.segs.size<3)continue;const d=Math.hypot(n.x-p.x,n.z-p.z);if(d<bd){bd=d;best=n}}
  if(!best)return{ok:false,reason:'点在十字路口上，或路口旁边你想架高架的那条路上'};
  const ids=[...best.segs].filter(id=>!this.segs.get(id).lv),dirs=ids.map(id=>this.outDir(id,best.id)),pairs=[];
  for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++)if(dirs[i].x*dirs[j].x+dirs[i].z*dirs[j].z<-0.8)pairs.push([ids[i],ids[j]]);
  if(!pairs.length)return{ok:false,reason:'这个路口没有能直着穿过去的路'};
  let pick=pairs[0],pd=Infinity;
  if(Math.hypot(best.x-p.x,best.z-p.z)<8)pick=pairs.slice().sort((a,b)=>RT[this.segs.get(b[0]).type].w-RT[this.segs.get(a[0]).type].w)[0];
  else for(const pr of pairs)for(const id of pr){const d=distPoly(p,this.segs.get(id).poly).d;if(d<pd){pd=d;pick=pr}}
  const g1=this.segs.get(pick[0]),g2=this.segs.get(pick[1]),type=g1.type;
  if(g1.locked||g2.locked)return{ok:false,reason:'城际公路不能改'};
  /* 顺着路往外走（可以跨过好几个路口），找到离路口一定距离的点 */
  const walk=(g,D)=>{let cur=g,from=best.id,acc=0;for(let k=0;k<30;k++){const L=cur.len;
    if(acc+L>=D){const d=D-acc,fa=cur.a===from,u=fa?d/L:1-d/L,P=Bz.pt(this.curveOf(cur),u);return{seg:cur.id,t:u,x:P.x,z:P.z,len:D}}
    acc+=L;const to=cur.a===from?cur.b:cur.a,nd=this.nodes.get(to),back=this.outDir(cur.id,to);let nx=null,bd=-0.85;
    for(const id of nd.segs){if(id===cur.id)continue;const g2=this.segs.get(id);if(g2.lv||g2.type!==type)continue;const o=this.outDir(id,to),dot=o.x*back.x+o.z*back.z;if(dot<bd){bd=dot;nx=g2}}
    if(!nx)return{len:acc};from=to;cur=nx}return{len:acc}};
  const e1=walk(g1,140),e2=walk(g2,140);
  const A=e1.seg?e1:e1.len>=60?walk(g1,e1.len-8):null,B=e2.seg?e2:e2.len>=60?walk(g2,e2.len-8):null;
  if(!A||!B)return{ok:false,reason:'路口两边的直路太短（每边至少 60 米），坡道放不下'};
  let sA=A,sB=B;if(RT[type].oneway&&g1.a===best.id){sA=B;sB=A}
  let lv=1;for(const g of this.segs.values())if(g.lv===1&&distPoly(best,g.poly).d<8){lv=-1;break}
  if(lv===-1)for(const g of this.segs.values())if(g.lv===-1&&distPoly(best,g.poly).d<8)return{ok:false,reason:'这个路口上面已经有高架、下面已经有隧道了'};
  const R=this.planBuild([Bz.through(sA,{x:best.x,z:best.z},sB)],type,sA,sB,lv,{noAng:true});R.node=best.id;R.over=1;R.under=lv===-1;
  if(!R.ok&&/弯/.test(R.reason))R.reason='这段路太弯了，架不了高架';return R}
 applyOver(R){if(!this.applyPlan(R))return false;const n=this.nodes.get(R.node);if(n&&n.segs.size>=3)n.light=1;return true}
 /* 环岛：逆时针（俯视）的一圈单行道 */
 planRound(c,r,rtp){rtp=rtp||'one';let off=0;for(let k=0;k<12;k++){const P={x:c.x+r*Math.cos(off),z:c.z+r*Math.sin(off)};if(!this.pick(P,6))break;off+=0.13}
  for(const s of this.segs.values())if(s.locked&&distPoly(c,s.poly).d<r+12)return{ok:false,reason:'城际公路上不能建环岛'};
  const n=6,f=1/Math.cos(Math.PI/n),cs=[];for(let k=0;k<n;k++){const a0=off-k*Math.PI*2/n,a1=off-(k+1)*Math.PI*2/n,am=(a0+a1)/2;cs.push([{x:c.x+r*Math.cos(a0),z:c.z+r*Math.sin(a0)},{x:c.x+r*f*Math.cos(am),z:c.z+r*f*Math.sin(am)},{x:c.x+r*Math.cos(a1),z:c.z+r*Math.sin(a1)}])}
  /* 跟天际线一样：环岛放在路的尽头旁边，就把那条路接到环岛上 */
  const stubs=[];for(const nd of this.nodes.values()){if(nd.segs.size!==1)continue;const g=this.segs.get([...nd.segs][0]);if(!g||g.locked||g.lv)continue;const d=Math.hypot(nd.x-c.x,nd.z-c.z);if(d>r+30||d<r*0.4)continue;const o=this.outDir(g.id,nd.id);if(-(o.x*(c.x-nd.x)+o.z*(c.z-nd.z))/d<0.5)continue;stubs.push({node:nd.id,seg:g.id})}
  const P=cs[0][0],R=this.planBuild(cs,rtp,{x:P.x,z:P.z},{x:P.x,z:P.z},0,{ignore:new Set(stubs.map(q=>q.seg))});R.round={c,r};R.stubs=stubs;return R}
 /* 圆形路：点圆心、再点圆边，修一整圈（不拆圈里的路，和别的路交叉的地方自动变成路口） */
 planCircle(c,r,rtp,lv){if(r<25)return{ok:false,curves:[],reason:'圆太小了（半径至少 25 米）'};let off=0;for(let k=0;k<24;k++){const P={x:c.x+r*Math.cos(off),z:c.z+r*Math.sin(off)};if(!this.pick(P,8))break;off+=0.13}
  const n=Math.max(6,Math.ceil(2*Math.PI*r/70)),f=1/Math.cos(Math.PI/n),cs=[];for(let k=0;k<n;k++){const a0=off-k*Math.PI*2/n,a1=off-(k+1)*Math.PI*2/n,am=(a0+a1)/2;cs.push([{x:c.x+r*Math.cos(a0),z:c.z+r*Math.sin(a0)},{x:c.x+r*f*Math.cos(am),z:c.z+r*f*Math.sin(am)},{x:c.x+r*Math.cos(a1),z:c.z+r*Math.sin(a1)}])}
  const P=cs[0][0],R=this.planBuild(cs,rtp,{x:P.x,z:P.z},{x:P.x,z:P.z},lv||0);R.curves=R.curves||cs;R.cs=cs;return R}
 ringSnap(Q,skipSeg,skipNode){for(const n of this.nodes.values())if(n.id!==skipNode&&n.segs.size&&Math.hypot(n.x-Q.x,n.z-Q.z)<4)return{node:n.id,x:n.x,z:n.z};let best=null,bd=6;for(const g of this.segs.values()){if(g.id===skipSeg||g.lv)continue;if(Q.x<g.bb.x0-6||Q.x>g.bb.x1+6||Q.z<g.bb.z0-6||Q.z>g.bb.z1+6)continue;const q=distPoly(Q,g.poly);if(q.d<bd){bd=q.d;const t=(q.i+q.f)/(g.poly.length-1),P=Bz.pt(this.curveOf(g),t);best={seg:g.id,t,x:P.x,z:P.z}}}return best}
 applyRound(R){if(!this.applyPlan(R))return false;const{c,r}=R.round;
  for(const st of R.stubs||[]){const g=this.segs.get(st.seg),E=this.nodes.get(st.node);if(!g||!E||E.segs.size!==1)continue;const F=this.nodes.get(g.a===E.id?g.b:g.a);if(!F)continue;const a=Math.atan2(E.z-c.z,E.x-c.x),Q={x:c.x+r*Math.cos(a),z:c.z+r*Math.sin(a)},sB=this.ringSnap(Q,g.id,E.id);if(!sB)continue;
   const cv=[{x:F.x,z:F.z},{x:g.cx,z:g.cz},{x:sB.x,z:sB.z}],R2=this.planBuild([cv],g.type,{node:F.id,x:F.x,z:F.z},sB,0,{ignore:new Set([g.id])});if(!R2.ok)continue;this.removeSeg(g.id,true);if(!E.segs.size)this.nodes.delete(E.id);this.applyPlan(R2)}
  for(const s of[...this.segs.values()]){if(s.locked||s.lv)continue;const m=s.poly[Math.floor(s.poly.length/2)];if(Math.hypot(m.x-c.x,m.z-c.z)<r-2)this.removeSeg(s.id)}
  for(const nd of[...this.nodes.values()])if(!nd.segs.size)this.nodes.delete(nd.id);return true}
 serialize(){return{nid:this.nid,un:[...this.unlocked],nodes:[...this.nodes.values()].map(n=>n.h!=null||n.gy||n.noLeft||n.prio||n.stop||n.nobl||n.nocw||n.arrows||n.ban||n.lc||n.lt||n.ror||n.jsz||n.jrd!=null?[n.id,+n.x.toFixed(2),+n.z.toFixed(2),n.light?1:0,n.h!=null?+n.h.toFixed(2):null,n.noLeft?1:0,n.prio?1:0,n.stop?1:0,n.nobl?1:0,n.nocw?1:0,n.arrows||0,n.ban||0,n.gy?+n.gy.toFixed(2):0,n.lc||0,n.lt||0,n.ror?1:0,n.jsz||0,n.jrd!=null?n.jrd:-1]:n.light?[n.id,+n.x.toFixed(2),+n.z.toFixed(2),1]:[n.id,+n.x.toFixed(2),+n.z.toFixed(2)]),
  segs:[...this.segs.values()].map(s=>s.vmax||s.toll||s.par||s.cn||s.st||(s.nm!=null&&s.nm!==s.id)?[s.id,s.a,s.b,+s.cx.toFixed(2),+s.cz.toFixed(2),s.type,s.locked?1:0,s.lv||0,s.vmax||0,s.toll?1:0,s.nm??s.id,s.par||0,s.cn||0,s.st||0]:[s.id,s.a,s.b,+s.cx.toFixed(2),+s.cz.toFixed(2),s.type,s.locked?1:0,s.lv||0])}}
 static load(o){const N=new Net();N.nid=o.nid;N.unlocked=new Set(o.un||['1,1']);for(const[id,x,z,l,h,nl,pr,st,nb,nc,ar,bn,gy,lc,lt,ror,jsz,jrd]of o.nodes){const nd={id,x,z,segs:new Set(),light:l?1:0};if(jsz)nd.jsz=jsz;if(jrd!=null&&jrd>=0)nd.jrd=jrd;if(ror)nd.ror=1;if(lc&&typeof lc==='object')nd.lc=lc;if(Array.isArray(lt))nd.lt=lt;if(h!=null)nd.h=h;if(gy)nd.gy=gy;if(nl)nd.noLeft=1;if(pr)nd.prio=1;if(st)nd.stop=1;if(nb)nd.nobl=1;if(nc)nd.nocw=1;if(ar)nd.arrows=ar;if(bn)nd.ban=bn;N.nodes.set(id,nd)}
  for(const[id,a,b,cx,cz,type,lk,lv,vm,tl,nm,pr,cn,st]of o.segs){const s={id,a,b,cx,cz,type,locked:!!lk,lv:lv||0,nm:nm??id};if(st)s.st=st;if(pr)s.par=pr;if(cn)s.cn=String(cn).slice(0,16);if(vm)s.vmax=vm;if(tl)s.toll=1;N.segs.set(id,s);N.nodes.get(a).segs.add(id);N.nodes.get(b).segs.add(id);N._cache(s)}return N}
 static fresh(){const N=new Net();if(GEN||MAPC.blank)return N;const a=N.addNode(-2600,-40),b=N.addNode(-380,-40);N.addSeg(a,b,{x:-1490,z:-40},'main',true);N.addEntrances();N.addRailEntrance();N.freeIntercity();return N}
 /* 岛外入口：西边跨海的城际公路，加上北边、南边各一条（和都市天际线一样，地图边上有好几个出入口） */
 /* 跟天际线一样：地图西边有一条通到外面的铁路（铁路出口），货运列车和城际火车从这里进出 */
 railExt(){for(const n of this.nodes.values())if(Math.abs(n.x)>2560||Math.abs(n.z)>2560){for(const id of n.segs){const g=this.segs.get(id);if(g&&g.type==='rail')return n}}return null}
 addRailEntrance(){if(GEN||MAPC.blank||this.railExt())return;const C=[];for(const z of[300,-380,520,-620,760,180])C.push([-2620,z,-1480,z]);for(const x of[-900,-1300,-600,400,800])C.push([x,-2620,x,-1480],[x,2620,x,1480]);
  for(const[x0,z0,x1,z1]of C){let ok=true;const L=Math.hypot(x1-x0,z1-z0),n=Math.ceil(L/20);for(let k=0;k<=n;k++){const x=x0+(x1-x0)*k/n,z=z0+(z1-z0)*k/n,h=height(x,z),inner=Math.abs(x)<2500&&Math.abs(z)<2500;if(h>0.8||h<-0.8&&inner){ok=false;break}}if(!ok)continue;
   let clash=false;for(const g of this.segs.values()){if(!g.poly)continue;for(let k=0;k<=n;k+=2)if(distPoly({x:x0+(x1-x0)*k/n,z:z0+(z1-z0)*k/n},g.poly).d<20){clash=true;break}if(clash)break}if(clash)continue;
   const a=this.addNode(x0,z0),b=this.addNode(x1,z1);this.addSeg(a,b,{x:(x0+x1)/2,z:(z0+z1)/2},'rail',true);return}}
 addEntrances(){if(GEN||MAPC.blank)return;const want=[[-300,-2600,-300,-1380],[-300,2600,-300,1380]];for(const[x0,z0,x1,z1]of want){let has=false;for(const n of this.nodes.values())if(Math.hypot(n.x-x0,n.z-z0)<30)has=true;if(has)continue;const a=this.addNode(x0,z0),b=this.addNode(x1,z1);this.addSeg(a,b,{x:(x0+x1)/2,z:(z0+z1)/2},'main',true)}}
 entNodes(){const o=[];for(const s of this.segs.values())if(s.locked)for(const id of[s.a,s.b]){const n=this.nodes.get(id);if(n&&n.segs.size===1&&(Math.abs(n.x)>2500||Math.abs(n.z)>2500))o.push(n)}return o}
}

/* ================= 第 2 步：分区、建筑、水电 ================= */
const ZT={
 rl:{n:'低密住宅',c:'#7bd389',dep:4,per:[0,3,4,5,6,7],k:'R',max:5},
 rh:{n:'高密住宅',c:'#2e9e57',dep:4,per:[0,12,20,30,38,46],k:'R',max:5},
 c:{n:'低密商业',c:'#5aa8ef',dep:3,per:[0,4,6,8],k:'C',max:3},
 ch:{n:'高密商业',c:'#2f6fd0',dep:4,per:[0,10,16,24],k:'C',max:3},
 i:{n:'工业',c:'#f0c04c',dep:4,per:[0,5,7,9],k:'I',max:3},
 o:{n:'办公',c:'#a58cf0',dep:4,per:[0,7,11,16],k:'O',max:3}
};
const SV={
 wind:{n:'风力发电机',w:1,d:1,cost:2500,up:80,power:6,d2:'发电 2~10 兆瓦：看“图层 → 风力”，高处和海边风大'},
 coal:{n:'燃煤电厂',w:4,d:4,cost:20000,up:700,power:45,d2:'发电 45 兆瓦，有污染'},
 oil:{n:'燃油电厂',w:3,d:3,cost:24000,up:650,power:60,d2:'发电 60 兆瓦，污染比燃煤小'},
 solar:{n:'太阳能电站',w:4,d:4,cost:30000,up:300,power:40,d2:'发电 40 兆瓦，没有污染'},
 hydro:{n:'水电站',hide:1,w:4,d:3,cost:45000,up:400,power:120,hydro:1,d2:'发电 120 兆瓦，要建在水边，没有污染'},
 nuclear:{n:'核电站',w:6,d:5,cost:150000,up:2600,power:600,d2:'发电 600 兆瓦，一座顶十几座燃煤，没有烟，但周围地价低'},
 pump:{n:'水泵站',w:2,d:2,cost:6000,up:220,water:60,d2:'供水 60，要建在水边'},
 metro:{n:'地铁站',w:2,d:2,cost:8000,up:300,d2:'地铁线路的车站',hide:1},
 sewer:{n:'污水排放口',w:2,d:2,cost:5000,up:150,sewage:70,d2:'处理污水 70，要建在水边，会污染下游'},
 dump:{n:'垃圾填埋场',w:4,d:4,cost:8000,up:280,garbage:60,store:6000,d2:'处理垃圾 60，周围有污染'},
 fire:{n:'消防局',w:2,d:3,cost:7000,up:250,rad:500,cv:'fire',d2:'覆盖 500 米（升级后更大），派消防车灭火'},
 police:{n:'警察局',w:2,d:3,cost:6000,up:220,rad:500,cv:'police',cells:10,d2:'覆盖 500 米（升级后更大），减少犯罪'},
 clinic:{n:'诊所',w:3,d:3,cost:9000,up:300,rad:550,cv:'health',beds:40,d2:'覆盖 550 米（升级后更大），派救护车'},
 hosp:{n:'医院',w:4,d:4,cost:32000,up:950,rad:1100,cv:'health',beds:160,d2:'大医院：覆盖 1100 米，病床 160，救护车多'},
 high:{n:'中学',w:3,d:3,cost:12000,up:380,rad:600,cv:'edu',hs:1,d2:'覆盖 600 米：孩子读完中学。高级住宅（4 级以上）要住户读过中学'},
 wtower:{n:'水塔',w:1,d:1,cost:4000,up:120,water:20,inland:1,d2:'供水 20，不用建在水边，适合起步或内陆'},
 wtreat:{n:'净水厂',w:3,d:3,cost:25000,up:600,sewage:120,clean:1,d2:'处理污水 120，排出干净的水，不会让下游的水泵变脏'},
 recyc:{n:'回收中心',w:3,d:3,cost:22000,up:500,garbage:80,d2:'处理垃圾 80，回收材料每月有收入，污染很小'},
 hotel:{n:'酒店',w:2,d:3,cost:18000,up:200,rooms:120,d2:'接待 120 位游客；游客有地方住，旅游收入更高'},
 park:{n:'小公园',w:2,d:2,cost:3000,up:50,park:130,lv:10,d2:'周围 130 米地价 +10'},
 cpark:{n:'城市公园',w:16,d:14,cost:60000,up:700,park:520,lv:16,tour:260,ppt:6,d2:'一整片大公园：湖、桥、茶馆、球场、林子；周围 520 米地价 +16，放在公园区里加很多等级'},
 plaza:{n:'广场',w:3,d:2,cost:6000,up:90,park:160,lv:12,d2:'周围 160 米地价 +12'},
 tower:{n:'观光塔（地标）',w:2,d:2,cost:30000,up:300,park:450,lv:10,d2:'周围 450 米地价 +10'},
 stadium:{n:'体育场（地标）',w:6,d:5,cost:45000,up:700,park:500,lv:14,d2:'周围 500 米地价 +14'},
 univ:{n:'大学',w:5,d:4,cost:50000,up:900,rad:1300,cv:'edu',park:300,lv:8,d2:'教育覆盖 1300 米，地价 +8'},
 hall:{n:'市政厅',w:3,d:3,cost:20000,up:400,park:600,lv:6,uniq:1,unlock:'pop1000',tour:60,d2:'独特建筑：周围 600 米地价 +6'},
 cath:{n:'大教堂',w:4,d:4,cost:40000,up:500,park:450,lv:12,uniq:1,unlock:'pop3000',tour:250,d2:'独特建筑：地价 +12，吸引游客'},
 mall:{n:'购物中心',w:5,d:4,cost:45000,up:600,park:300,lv:6,uniq:1,unlock:'com40',tour:300,cbonus:0.1,d2:'独特建筑：全城商业收入 +10%'},
 wheel:{n:'摩天轮',w:4,d:4,cost:35000,up:450,park:350,lv:10,uniq:1,unlock:'park5',tour:350,d2:'独特建筑：游客 +350'},
 sci:{n:'科技馆',w:4,d:3,cost:40000,up:500,rad:900,cv:'edu',park:300,lv:6,uniq:1,unlock:'univ',tour:150,d2:'独特建筑：教育覆盖 900 米'},
 sky:{n:'城市第一高楼',w:3,d:3,cost:80000,up:800,park:500,lv:10,uniq:1,unlock:'office10',tour:400,obonus:0.1,d2:'独特建筑：全城办公收入 +10%'},
 expo:{n:'会展中心',w:6,d:5,cost:90000,up:900,park:400,lv:8,uniq:1,unlock:'pop10000',tour:600,d2:'独特建筑：游客 +600'},
 opera:{n:'歌剧院',w:4,d:4,cost:60000,up:700,park:450,lv:10,uniq:1,unlock:'pop5000',tour:300,d2:'独特建筑：地价 +10，游客 +300'},
 tvtower:{n:'电视塔',w:3,d:3,cost:70000,up:700,park:600,lv:8,uniq:1,unlock:'pop8000',tour:500,d2:'独特建筑：全城看得见，游客 +500'},
 museum:{n:'博物馆',w:5,d:4,cost:50000,up:600,park:400,lv:8,rad:800,cv:'edu',uniq:1,unlock:'univ',tour:250,d2:'独特建筑：教育覆盖 800 米，游客 +250'},
 collider:{n:'强子对撞机（奇观）',w:8,d:8,cost:400000,up:2500,uniq:1,mon:1,unlock:'coll',tour:800,d2:'奇观：全城所有人都能上中学和大学'},
 eden:{n:'伊甸园（奇观）',w:7,d:6,cost:350000,up:2000,park:1500,lv:15,uniq:1,mon:1,unlock:'eden',tour:1500,d2:'奇观：全城污染减少 40%，人人更开心'},
 medcen:{n:'医学中心（奇观）',w:6,d:6,cost:300000,up:2200,uniq:1,mon:1,unlock:'med',beds:400,d2:'奇观：全城都有医疗覆盖，生病和去世的人减半'},
 space:{n:'太空电梯（奇观）',w:6,d:6,cost:300000,up:2000,park:1200,lv:15,uniq:1,mon:1,unlock:'allu',tour:2000,d2:'奇观：全城地价 +15，游客 +2000'},
 school:{n:'学校',w:3,d:2,cost:8000,up:260,rad:500,cv:'edu',d2:'覆盖 500 米（升级后更大），孩子长大受过教育'},
 roadm:{n:'养路站',w:3,d:3,cost:5000,up:160,rad:1400,d2:'派车修补坑洼的路，下雪时铲雪'},
 crem:{n:'火葬场',w:3,d:4,cost:12000,up:320,rad:1200,cv:'death',d2:'灵车接逝者火化，不占墓地容量'},
 cem:{n:'墓地',w:3,d:4,cost:6000,up:200,rad:1000,cv:'death',cap:200,d2:'灵车收殓逝者，能容纳 200 位'},
 port:{n:'货运港口',w:4,d:3,cost:25000,up:500,port:1,d2:'建在水边的路旁，货车可以就近进出口，减少高速车流'},
 jail:{n:'监狱',w:4,d:4,cost:22000,up:600,cells:120,d2:'关押警察抓到的犯人；警察局的拘留室满了，警车就不出警了'},
 incin:{n:'垃圾焚化厂',w:4,d:3,cost:30000,up:900,garbage:120,power:20,d2:'处理垃圾 120，不会被填满；烧垃圾发电 20 兆瓦，污染比填埋场大'},
 heli:{n:'消防直升机场',w:3,d:3,cost:20000,up:500,rad:1600,cv:'fire',d2:'覆盖 1600 米，直升机飞过去灭火，不怕堵车；也能扑灭大火'},
 mheli:{n:'医疗直升机场',w:3,d:3,cost:25000,up:550,rad:1600,cv:'health',d2:'覆盖 1600 米：医疗直升机飞过去接病人，不怕堵车'},
 pheli:{n:'警用直升机场',w:3,d:3,cost:22000,up:520,rad:1600,cv:'police',d2:'覆盖 1600 米：警用直升机巡逻，不怕堵车'},
 lib:{n:'图书馆',w:2,d:2,cost:9000,up:200,rad:600,cv:'edu',park:150,lv:4,d2:'覆盖 600 米：附近居民读书学习，教育更好，地价 +4'},
 cschool:{n:'社区学校',w:3,d:2,cost:6000,up:180,rad:450,cv:'edu',d2:'便宜的小学：能收 300 个学生，覆盖 450 米'},
 train:{n:'火车站',w:6,d:3,cost:20000,up:500,tour:150,hide:1,d2:'火车线路的车站，火车走高架铁轨'},
 mono:{n:'单轨站',w:2,d:2,cost:9000,up:250,hide:1,d2:'单轨线路的车站，单轨在空中走'},
 airport:{n:'机场（整座）',w:16,d:10,cost:150000,up:3000,tour:2000,unlock:'pop2000',d2:'整座机场一次建好：航站楼、跑道、停机坪、塔台都有。放在路边；想扩建，去“机场”那一栏把跑道、停机坪贴着它加'},
 taxi:{n:'出租车公司',w:3,d:3,cost:9000,up:250,d2:'城里有出租车跑，一部分人不再开私家车，收车费'},
 sawmill:{n:'锯木厂',w:3,d:3,cost:20000,up:500,res:'forest',proc:1,d2:'把林业的木头加工成板材：多赚钱，还给普通工厂供料'},
 flour:{n:'面粉厂',w:3,d:3,cost:20000,up:500,res:'farm',proc:1,d2:'把农业的粮食加工成面粉：多赚钱，还给普通工厂供料'},
 refine:{n:'炼油厂',w:3,d:3,cost:24000,up:600,res:'oil',proc:1,d2:'把石油炼成塑料和燃料：多赚钱，还给普通工厂供料；有污染'},
 smelter:{n:'冶炼厂',w:3,d:3,cost:24000,up:600,res:'ore',proc:1,d2:'把矿石炼成金属：多赚钱，还给普通工厂供料；有污染'},
 imain:{n:'工业区总部',w:3,d:3,cost:30000,up:400,area:'ind',d2:'放在“工业区”片区里：区里农业、林业、石油、矿业的产量和加工厂越多，工业区等级越高（最高 5 级），每级让区里加工厂多产 10%'},
 lux:{n:'高级工厂',w:4,d:4,cost:60000,up:1200,lux:1,d2:'用两种以上加工品做高档商品：收入很高，商店不缺货'},
 whouse:{n:'仓库',w:4,d:3,cost:15000,up:200,ware:2000,d2:'存 2000 件货：商店缺货时先从仓库补货'},
 cargost:{n:'货运火车站',w:6,d:3,cost:30000,up:600,cargo:1,d2:'货车就近进出口，不用都跑高速'},
 cargoair:{n:'货运机场',w:10,d:6,cost:120000,up:2000,cargo:1,d2:'进出口更快，工业收入 +10%；有噪音'},
 post:{n:'邮局',w:2,d:3,cost:9000,up:250,rad:900,cv:'mail',d2:'邮车上门收寄信件；信件堆着住户和商店都不高兴'},
 postsort:{n:'邮件分拣中心',w:4,d:4,cost:30000,up:700,d2:'全城的邮件在这里分拣：邮车更多，信件处理更快'},
 cablest:{n:'缆车站',w:2,d:2,cost:12000,up:300,hide:1,d2:'缆车线路的车站，缆车在空中直线走，能翻山过河'},
 blimpst:{n:'飞艇站',w:3,d:3,cost:20000,up:400,hide:1,tour:120,d2:'飞艇线路的车站，飞艇在空中慢慢飞，游客喜欢'},
 icbus:{n:'城际大巴站',w:4,d:3,cost:16000,up:300,tour:260,d2:'从外地来的大巴：游客更多，住户也能坐大巴出城'},
 hub:{n:'换乘枢纽',w:4,d:4,cost:40000,up:700,d2:'附近 200 米内的各条线路换乘方便，坐公交地铁的人更多'},
 depot:{n:'公交车库',w:4,d:3,cost:12000,up:250,d2:'公交、无轨电车、有轨电车从这里发车；没有车库，这些线路的车少、等得久'},
 pgate:{n:'公园大门',w:2,d:2,cost:15000,up:200,area:'park',park:200,lv:6,d2:'放在“公园区”片区里：区里公园、游乐场越多，公园区等级越高，卖门票、吸引游客'},
 play:{n:'游乐场',w:2,d:2,cost:8000,up:120,park:150,lv:8,ppt:2,d2:'周围地价 +8；放在公园区里，等级加得快'},
 garden:{n:'植物园',w:4,d:4,cost:40000,up:500,park:350,lv:12,tour:250,ppt:5,d2:'周围地价 +12，游客喜欢；放在公园区里加很多等级'},
 zoo:{n:'动物园',w:5,d:4,cost:60000,up:900,park:400,lv:12,tour:400,ppt:6,d2:'周围地价 +12，游客很多；放在公园区里加很多等级'},
 campus:{n:'大学园区主楼',w:4,d:4,cost:60000,up:900,rad:1400,cv:'edu',uni:1,area:'campus',d2:'放在“大学园区”片区里：大学教育覆盖 1400 米；建学院、体育馆提升园区等级'},
 fac:{n:'学院',w:3,d:3,cost:30000,up:500,cpt:1,d2:'放在大学园区里：园区等级 +，学费收入更多'},
 arena:{n:'校队体育馆',w:5,d:4,cost:50000,up:600,cpt:2,park:300,lv:6,d2:'放在大学园区里：每月有比赛，赢了全城开心，还有门票收入'},
 svcpt:{n:'步行街服务点',w:2,d:2,cost:12000,up:300,area:'ped',d2:'放在“步行街区”片区里：区里商店收入 +25%、地价 +6、更安静'},
 bank:{n:'银行',w:3,d:3,cost:40000,up:500,area:'fin',d2:'放在“金融区”片区里：区里写字楼收入 +30%，城市存款每月有利息'},
 exch:{n:'证券交易所',w:4,d:4,cost:120000,up:1500,area:'fin',uniq:1,unlock:'pop3000',d2:'放在金融区里：每月股市收益，有涨有跌'},
 child:{n:'托儿所',w:2,d:2,cost:8000,up:200,rad:450,cv:'child',d2:'覆盖 450 米：家里有孩子的更开心，生孩子的更多'},
 elder:{n:'养老院',w:3,d:3,cost:12000,up:300,rad:550,cv:'elder',d2:'覆盖 550 米：老人更开心、更长寿'},
 fishh:{n:'渔港',w:3,d:3,cost:20000,up:300,fish:1,d2:'建在水边：渔船出海捕鱼，每月有收入'},
 fishm:{n:'鱼市场',w:3,d:2,cost:12000,up:200,d2:'把渔港的鱼卖给商店：渔业收入翻倍，商店不缺货'},
 warn:{n:'灾害预警站',w:2,d:2,cost:15000,up:300,d2:'提前发现地震、海啸、陨石：有避难所的地方住户能撤离，不会伤亡'},
 shelter:{n:'避难所',w:3,d:3,cost:20000,up:300,rad:500,cv:'shelter',d2:'覆盖 500 米：有预警时，附近住户坐撤离大巴躲进来'},
 dru:{n:'救灾中心',w:4,d:3,cost:30000,up:600,d2:'灾后很快清理废墟，原地重建（没有它要等两个月）'},
 kidclinic:{n:'儿童健康中心',w:3,d:2,cost:14000,up:350,rad:600,cv:'child',d2:'覆盖 600 米：孩子少生病、更健康，家里有孩子的更开心'},
 sauna:{n:'桑拿浴室',w:3,d:3,cost:16000,up:300,rad:500,cv:'health',park:120,lv:3,d2:'覆盖 500 米：居民更健康、更开心，少生病'},
 policehq:{n:'警察总部',w:5,d:4,cost:45000,up:1200,rad:1200,cv:'police',cells:200,d2:'大型警局：覆盖 1200 米，拘留室 200，警车多'},
 intel:{n:'情报局',w:4,d:4,cost:120000,up:2500,uniq:1,d2:'全城犯罪减少一半；只能建一座'},
 firewatch:{n:'消防瞭望塔',w:1,d:1,cost:3000,up:60,rad:700,d2:'看守森林：700 米内的森林着火能马上发现，烧得少'},
 wtrans:{n:'垃圾转运站',w:3,d:3,cost:16000,up:350,garbage:40,d2:'垃圾车多、跑得近，把垃圾集中运走，处理 40'},
 wproc:{n:'垃圾处理中心',w:6,d:5,cost:120000,up:2200,garbage:300,d2:'大型垃圾处理：处理 300，几乎没有污染'},
 boiler:{n:'锅炉房',w:3,d:3,cost:12000,up:400,heat:120,d2:'冬季地图用：给房子供暖 120（没有供暖的房子会用电取暖，用电多 60%）；有一点污染'},
 geoheat:{n:'地热供暖站',w:4,d:4,cost:40000,up:900,heat:400,d2:'冬季地图用：干净的地热供暖 400'},
 aterm:{n:'航站楼',w:8,d:5,cost:60000,up:900,area:'air',unlock:'pop2000',apt:2,d2:'自己拼机场第一步：放在路边。再把跑道、停机坪、登机廊贴着它放，连在一起就是一座机场'},
 arun:{n:'跑道',w:5,d:36,cost:45000,up:400,apt:2,unlock:'pop2000',d2:'贴着航站楼或停机坪放，方向自动对齐，不用挨着路。没有跑道飞机起降不了；有噪音'},
 astand:{n:'停机坪',w:5,d:5,cost:15000,up:150,apt:1,unlock:'pop2000',d2:'贴着航站楼放，不用挨着路。每个停机坪多一班航班，游客更多'},
 aconc:{n:'登机廊',w:6,d:3,cost:25000,up:250,apt:2,unlock:'pop2000',d2:'贴着航站楼放，不用挨着路。旅客上下飞机更快，机场等级加得快'},
 acargo:{n:'航空货运站',w:6,d:5,cost:35000,up:400,apt:1,unlock:'pop2000',d2:'贴着机场放，不用挨着路。进出口更快，工业收入 +10%'},
 parking:{n:'停车场',w:3,d:2,cost:4000,up:40,park:90,lv:2,d2:'路边的停车场：周围 90 米地价 +2，商店的客人有地方停车'},
 quay:{n:'码头岸墙',w:4,d:3,cost:60,up:20,d2:'沿着水边修：先点一头，再点另一头（每米 ¥60）。石头岸墙挡住水，涨水、海啸都漫不过来'},
 dam:{n:'大坝',w:6,d:3,cost:220000,up:2800,power:320,hydro:1,d2:'横跨河修：先点这边岸，再点对岸。山里的河：坝越高、水越大，发电越多；靠海的平河：靠潮水涨落发电，河越宽越多。没有污染'},
 geo:{n:'地热电站',w:4,d:4,cost:110000,up:1200,power:140,d2:'发电 140 兆瓦，不用建在水边，没有污染'},
 fusion:{n:'核聚变电站',w:8,d:6,cost:500000,up:5000,power:1600,uniq:1,unlock:'pop10000',d2:'发电 1600 兆瓦，没有污染：城市的终极电厂'},
 pier:{n:'轮渡码头',w:2,d:2,cost:5000,up:150,pier:1,hide:1,d2:'轮渡线路的码头'}
};
const RNP='人民建设解放中山和平胜利友谊光明幸福文化青年东风长江黄河新华朝阳振兴迎宾滨河海滨春晓金桥银杏梧桐松林竹园望江',RNS={hw:'高速',big:'大道',exp:'快速路',avenue:'大道',main:'路',small:'街',one:'路',path:'步道',gravel:'小道'};
function rname(s,net){if(s.cn)return s.cn;const key=net&&net.street?net.street(s):(s.nm??s.id),k=Math.floor(hash01(key*3.3)*(RNP.length/2))*2,t=RT[s.type];return RNP.substr(k,2)+(t.hw?'高速':RNS[s.type]||(t.lanes>=4?'大道':'路'))}
const hash01=n=>{const x=Math.sin(n*12.9898+78.233)*43758.5453;return x-Math.floor(x)};
const SUR='王李张刘陈杨黄赵吴周徐孙马朱胡郭何高林罗郑梁谢宋唐许韩冯邓曹彭曾萧田董潘袁蔡蒋余于杜叶程苏魏吕丁任沈姚卢姜崔钟谭陆汪范金石廖贾夏韦付方白邹孟熊秦邱江尹薛段雷侯龙史陶黎贺顾毛郝龚邵万钱严武戴莫孔向汤',GIV='伟芳娜敏静丽强磊军洋勇艳杰娟涛明超秀霞平刚桂英华玉兰萍红鹏辉建文斌宇浩凯欣怡佳雪梦晨宁博子轩雨涵思琪俊豪诗婷鸣';
function cname(id){const a=hash01(id*1.13),b=hash01(id*2.71),c=hash01(id*5.03);return SUR[Math.floor(a*SUR.length)]+GIV[Math.floor(b*GIV.length)]+(c<0.6?GIV[Math.floor(hash01(id*7.7)*GIV.length)]:'')}
/* 片区特色（和都市天际线一样，一个片区每类分区选一种） */
const SPEC={R:{eco:{n:'自给自足住宅',d:'用电用水少 30%，地价 +3'}},C:{leisure:{n:'休闲区',d:'夜生活，收入 +30%，更吵'},tour:{n:'旅游区',d:'靠游客，收入 +20%，游客更多'},organic:{n:'有机商店',d:'地价 +4，收入 +15%，要受过教育的人'}},
 I:{forest:{n:'林业',r:'forest'},farm:{n:'农业',r:'farm'},oil:{n:'石油',r:'oil'},ore:{n:'矿业',r:'ore'}},O:{it:{n:'IT 园区',d:'收入 +40%，要大学学历的员工'}}};
const fmt0=n=>Math.round(n).toLocaleString('en-US');
const PROPS={tree:{n:'种树',cost:30,d:'降低噪音和污染，地价 +',tree:1,pv:.5},sakura:{n:'樱花树',cost:60,d:'降低噪音和污染，地价 +',tree:1,pv:.7},maple:{n:'红叶树',cost:50,d:'降低噪音和污染，地价 +',tree:1,pv:.6},pine:{n:'松树',cost:40,d:'降低噪音和污染，地价 +',tree:1,pv:.5},palm:{n:'棕榈树',cost:60,d:'降低噪音和污染，地价 +',tree:1,pv:.6},bush:{n:'灌木',cost:20,d:'地价 +',pv:.3},lamp:{n:'路灯',cost:80,d:'地价 +'},bench:{n:'长椅',cost:60,d:'地价 +'},flower:{n:'花坛',cost:100,d:'地价 +'},rock:{n:'石头',cost:40,d:'摆着好看',pv:.2},fence:{n:'围栏',cost:30,d:'一段 2 米，排起来围一圈',pv:.1},cone:{n:'路锥',cost:10,d:'摆着好看',pv:0},bin:{n:'垃圾箱',cost:50,d:'摆着好看',pv:0},statue:{n:'雕像',cost:2000,d:'地价 ++',pv:3},fount:{n:'喷泉',cost:3000,d:'地价 ++',pv:3}};
/* 里程碑（和都市天际线一样，按人口最高纪录升级，解锁新东西并发奖金） */
const MILE=[[0,'小村庄',0],[300,'小镇',8000],[800,'热闹小镇',15000],[1500,'小城市',30000],[3000,'城市',60000],[6000,'大城市',120000],[12000,'都市',250000],[25000,'大都市',500000],[50000,'超级都市',1000000]];
const MREQ={kidclinic:2,sauna:3,policehq:4,intel:5,wtrans:2,wproc:5,geoheat:3,imain:2,mheli:3,pheli:3,lib:1,warn:2,shelter:2,dru:3,dam:5,geo:4,pgate:2,play:1,garden:3,zoo:4,campus:4,fac:4,arena:4,svcpt:3,bank:4,child:2,elder:2,fishh:2,fishm:2,cablest:3,blimpst:4,icbus:2,hub:3,sawmill:2,flour:2,refine:2,smelter:2,whouse:2,lux:4,cargost:3,cargoair:5,post:3,postsort:4,high:1,hotel:2,hosp:3,wtreat:3,recyc:3,oil:1,solar:2,hydro:3,nuclear:5,roadm:1,taxi:1,crem:1,tower:1,rh:2,ch:2,jail:2,metro:2,tram:2,o:3,univ:3,incin:3,heli:3,stadium:3,train:4,port:2,mono:5,airport:5};
const MOODN={edu:'教育',health:'健康',police:'治安',crime:'犯罪',fire:'消防',death:'殡葬',dead:'逝者没人接',park:'公园休闲',care:'托儿养老',poll:'空气污染',noise:'噪音',wpol:'水污染',garb:'垃圾',mail:'信件',land:'地段',job:'找工作',jam:'堵车',view:'山水景色',tax:'税',eden:'伊甸园',pw:'停水停电'};
const mileOf=p=>{let k=0;for(let i=0;i<MILE.length;i++)if(p>=MILE[i][0])k=i;return k};
const ck=(s,side,i,d)=>s+'|'+side+'|'+i+'|'+d;
const FLEET={wproc:18,wtrans:14,post:6,postsort:12,hosp:8,recyc:8,fire:5,police:5,clinic:4,dump:10,cem:4,roadm:5,crem:5,incin:12,heli:2},CALLSV={mail:'post',fire:'fire',amb:'clinic',police:'police',garb:'dump',hearse:'cem',road:'roadm',patrol:'police'},ALTSV={post:['postsort'],cem:['crem'],dump:['incin','recyc','wproc','wtrans'],clinic:['hosp']};
const SERVN={clinic:2500,hosp:12000,sauna:2500,mheli:9000,police:4000,policehq:18000,pheli:9000,fire:5000,heli:12000};
const LVM=[1,1,2,3.5],LVR=[1,1,1.5,2.1];
/* 设施升级：等级 1~3，产能、覆盖、车辆都变多 */
/* 部门预算（和都市天际线一样 50%~150%）：影响维护费、产能、覆盖范围和车辆数 */
const DEPT={kidclinic:'health',sauna:'health',policehq:'police',intel:'police',firewatch:'fire',wtrans:'garb',wproc:'garb',boiler:'power',geoheat:'power',imain:'ind',mheli:'health',pheli:'police',lib:'edu',cschool:'edu',warn:'fire',shelter:'fire',dru:'fire',dam:'power',geo:'power',fusion:'power',pgate:'park',play:'park',garden:'park',zoo:'park',campus:'edu',fac:'edu',arena:'edu',svcpt:'park',bank:'trans',exch:'trans',child:'health',elder:'health',fishh:'ind',fishm:'ind',cablest:'trans',blimpst:'trans',icbus:'trans',hub:'trans',depot:'trans',sawmill:'ind',flour:'ind',refine:'ind',smelter:'ind',lux:'ind',whouse:'ind',cargost:'trans',cargoair:'trans',post:'post',postsort:'post',high:'edu',hosp:'health',wtower:'water',wtreat:'water',recyc:'garb',hotel:'park',oil:'power',solar:'power',hydro:'power',nuclear:'power',incin:'garb',wind:'power',coal:'power',solar:'power',pump:'water',sewer:'water',dump:'garb',fire:'fire',police:'police',jail:'police',clinic:'health',cem:'health',crem:'health',school:'edu',univ:'edu',sci:'edu',roadm:'road',park:'park',plaza:'park',tower:'park',stadium:'park',airport:'trans',train:'trans',cargo:'trans',heli:'fire'},DEPTN={power:'电力',water:'供水和污水',garb:'垃圾',health:'医疗和殡葬',fire:'消防',police:'警察',edu:'教育',road:'道路维护',park:'公园',trans:'交通',ind:'工业',post:'邮政'};let BUD={};
const bf=v=>(BUD[DEPT[v.type]]??100)/100;
/* 跟天际线一样：设施要工人。招满了全力运转，人不够就按比例打折（预算照付） */
const staffOf=v=>{const T=SV[v.type];if(!T||v.nord||!T.up||T.park||T.deco||T.hide||T.nostaff)return 0;/* 电厂、大坝靠机器，用不了几百个人 */return Math.max(3,Math.min(T.power?40:400,Math.round(T.up/12*(1+((v.lv||1)-1)*0.5))))};
const svv=(v,k)=>{const T=SV[v.type],l=v.lv||1,b0=bf(v),b=k==='up'?b0:b0*(v.eff??1);if(k==='rad')return T.rad?T.rad*LVR[l]*Math.sqrt(b):0;if(k==='up')return v.off?0:Math.round(T.up*0.75*(1+(l-1)*0.7)*b)+(v.extra||0)*30;if(k==='fleet')return FLEET[v.type]?Math.max(1,Math.round((FLEET[v.type]+(l-1)*3)*b)+(v.extra||0)):0;if(k==='cap')return T.cap?T.cap*LVM[l]:0;if(k==='beds')return T.beds?Math.round(T.beds*LVM[l]*b):0;if(k==='power'&&v.type==='wind')return Math.round(T.power*LVM[l]*b*(0.4+1.2*windAt(v.x,v.z))*10)/10;if(k==='power'&&v.crest!=null)return Math.round((v.nord?.5:1)*(v.tide?90*clamp((v.cross||80)/120,.35,1.5):clamp((v.flow||0)*(v.hs??v.head??0)*230,0,900))*(1+.15*(l-1))*b);if(k==='power'&&v.cross)return Math.round(T.power*clamp(v.cross/120,0.3,1.4)*(1+Math.min(2,Math.max(0,v.head||0))*0.2)*LVM[l]*b);return Math.round((T[k]||0)*LVM[l]*(['power','water','sewage','garbage','heat'].includes(k)?b:1))};
const upCost=v=>{const l=v.lv||1;return l>=3?0:Math.round(SV[v.type].cost*(l===1?1.2:2))};
/*SZ*/for(const[k,w,d]of[['pump',3,3],['sewer',3,3],['lib',5,5],['cschool',6,5],['policehq',10,9],['intel',10,10],['sauna',5,4],['boiler',5,5],['geoheat',8,7],['firewatch',2,2],['wtrans',7,5],['wproc',14,12],['imain',5,5],['kidclinic',5,4],['heli',6,6],['mheli',6,6],['pheli',6,6],['sawmill',9,7],['flour',8,7],['refine',11,9],['smelter',10,8],['park',5,5],['cpark',16,14],['play',4,4],['plaza',6,5],['pgate',4,3],['dump',10,9],['wtreat',8,7],['recyc',7,6],['incin',10,8],['cem',9,9],['crem',6,7],['jail',12,11],['post',4,4],['postsort',8,7],['roadm',6,5],['child',4,4],['elder',6,5],['garden',10,9],['zoo',14,12],['campus',10,9],['fac',7,6],['arena',12,10],['svcpt',3,3],['bank',5,5],['exch',7,7],['warn',4,4],['shelter',4,4],['dru',8,7],['hotel',5,6],['parking',5,4],['metro',3,2],['train',16,7],['port',16,9],['airport',44,30],['aterm',12,7],['arun',5,40],['astand',5,5],['aconc',8,4],['acargo',10,8],['taxi',6,5],['icbus',8,6],['hub',10,8],['depot',8,6],['lux',9,7],['whouse',8,5],['cargost',14,6],['cargoair',28,16],['fishh',6,4],['fishm',5,3],['solar',10,8],['hydro',8,4],['geo',9,8],['fusion',14,12],['tower',5,5],['stadium',22,18],['univ',18,14],['hall',9,8],['cath',7,10],['mall',16,12],['wheel',8,8],['sci',9,7],['sky',7,7],['expo',18,13],['opera',10,9],['tvtower',8,8],['museum',11,9],['collider',24,24],['eden',18,15],['medcen',16,14],['space',16,16],['hosp',11,8],['high',14,10],['school',10,7],['coal',16,12],['oil',11,9],['nuclear',18,15]])if(SV[k]){SV[k].w=w;SV[k].d=d}/*/SZ*/
const needWater=T=>(T.water&&!T.inland)||T.fish||T.sewage||T.port||T.pier||T.hydro;
const segHalf=s=>RT[s.type].w/2+RT[s.type].side;
function rectPts(b){const c=Math.cos(b.ang),s=Math.sin(b.ang),o=[];const nu=Math.max(2,Math.ceil(b.W/20)),nv=Math.max(2,Math.ceil(b.D/20));for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=i/nu-.5,v=j/nv-.5;o.push({x:b.x+u*b.W*c+v*b.D*s,z:b.z-u*b.W*s+v*b.D*c})}return o}
/* 查压没压到路：点要密，不然一条路正好从两个点中间穿过去 */function finePts(b){const c=Math.cos(b.ang),s=Math.sin(b.ang),o=[],nu=Math.max(2,Math.ceil(b.W/9)),nv=Math.max(2,Math.ceil(b.D/9));for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=(i/nu-.5)*b.W,v=(j/nv-.5)*b.D;o.push({x:b.x+u*c+v*s,z:b.z-u*s+v*c})}return o}
function inRect(p,b,m){const dx=p.x-b.x,dz=p.z-b.z,c=Math.cos(b.ang),s=Math.sin(b.ang),lx=dx*c-dz*s,lz=dx*s+dz*c;return Math.abs(lx)<=b.W/2+m&&Math.abs(lz)<=b.D/2+m}
const airTouch=(a,b)=>rectHit({...a,W:a.W+5,D:a.D+5},{...b,W:b.W+5,D:b.D+5});const AIRP=new Set(['aterm','arun','astand','aconc','acargo','airport']);const rectHit=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)<(Math.hypot(a.W,a.D)+Math.hypot(b.W,b.D))/2+1&&(rectPts(a).some(p=>inRect(p,b,-0.3))||rectPts(b).some(p=>inRect(p,a,-0.3)));
function arcAt(c,len,off){const n=clamp(Math.ceil(len/2),8,1200),P=[],S=[0];for(let i=0;i<=n;i++){const p=Bz.pt(c,i/n);P.push(p);if(i)S.push(S[i-1]+V.d(P[i-1],p))}
 if(off){const Q=P.map((p,i)=>{const o=off(S[i]);if(!o)return p;const t=Bz.tan(c,i/n);return{x:p.x-t.z*o,z:p.z+t.x*o}});for(let i=0;i<=n;i++)P[i]=Q[i];for(let i=1;i<=n;i++)S[i]=S[i-1]+V.d(P[i-1],P[i])}
 return s=>{let lo=0,hi=n;while(hi-lo>1){const m=(lo+hi)>>1;if(S[m]<=s)lo=m;else hi=m}const f=clamp((s-S[lo])/((S[hi]-S[lo])||1),0,1),a=P[lo],b=P[hi],l=V.d(a,b)||1;
  return{x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f,tx:(b.x-a.x)/l,tz:(b.z-a.z)/l}}}

/* 自己画的土路、墙、田、水坑：[{k 种类, p [x,z,x,z…], c 围成一圈}]。别人的存档也会读到，先查一遍 */
const vilOK=v=>Array.isArray(v)?v.slice(0,20000).map(q=>{if(!q||!/^[a-z0-9]{1,8}$/.test(q.k)||!Array.isArray(q.p)||q.p.length<2||q.p.length%2)return null;const o={k:q.k,p:q.p.slice(0,800).map(n=>Math.max(-4000,Math.min(4000,+n||0)))};if(q.c)o.c=1;for(const[k,a,b]of[['w',.3,3000],['h',.3,400],['b',0,50],['r',0,99],['l',0,1],['g',0,1e9]])if(q[k]!=null&&isFinite(q[k]))o[k]=Math.max(a,Math.min(b,+q[k]));if(typeof q.y==='string')o.y=q.y.slice(0,24);return o}).filter(Boolean):[];
class City{
 constructor(net){this.net=net;this.cells=[];this.cmap=new Map();this.cgrid=new Map();this.bld=new Map();this.svc=new Map();this.bid=1;this.day=0;this.money=150000;this.lastNet=0;
  this.tax={R:9,C:9,I:9,O:9};this.bud={};this.props=[];TERR.clear();FLAT.clear();RUSE.clear();BUD=this.bud;this.pol={};this.loans=[];this.stops=new Map();this.lines=new Map();this.dem={R:1,C:1,I:1,O:-1};this.st={pop:0,jC:0,jI:0,jO:0,pwS:0,pwU:0,wtS:0,wtU:0,inc:0,exp:0};this.conn=new Set();this.cit=new Map();this.cid=1;this.workers=[];this.citArr=[];this.ach=[];this.tut=0;this.rounds=0;this.calls=[];this.dists=new Map();this.dgrid=new Map();this.dis=1;this.yr={births:0,deaths:0,crimes:0}}
 seg(id){return this.net.segs.get(id)}
 /* 重算地块时，路和设施先按 64 米一格分好，每个点只看身边的，不用整城找一遍 */
 idxOn(){const R=new Map(),V=new Map(),put=(M,x0,x1,z0,z1,o)=>{for(let i=Math.floor(x0/64);i<=Math.floor(x1/64);i++)for(let j=Math.floor(z0/64);j<=Math.floor(z1/64);j++){const k=i*4096+j;(M.get(k)||M.set(k,[]).get(k)).push(o)}};for(const s of this.net.segs.values()){const h=segHalf(s)+6;put(R,s.bb.x0-h,s.bb.x1+h,s.bb.z0-h,s.bb.z1+h,s)}for(const b of this.svc.values()){const r=Math.hypot(b.W,b.D)/2+3;put(V,b.x-r,b.x+r,b.z-r,b.z+r,b)}this._ix={R,V}}
 _at(M,p){return M.get(Math.floor(p.x/64)*4096+Math.floor(p.z/64))||[]}
 roadClear(p,m){for(const s of this._ix&&m<=6?this._at(this._ix.R,p):this.net.segs.values()){if(s.lv===-1)continue;const h=segHalf(s)+m;if(p.x<s.bb.x0-h||p.x>s.bb.x1+h||p.z<s.bb.z0-h||p.z>s.bb.z1+h)continue;if(distPoly(p,s.poly).d<h)return false}return true}
 nearSeg(p,r,noHwy){let best=null,bd=r;for(const s of this._ix&&r<=6?this._at(this._ix.R,p):this.net.segs.values()){if((noHwy&&RT[s.type].hw)||s.lv||RT[s.type].ped)continue;const h=segHalf(s)+bd;if(p.x<s.bb.x0-h||p.x>s.bb.x1+h||p.z<s.bb.z0-h||p.z>s.bb.z1+h)continue;const q=distPoly(p,s.poly),d=q.d-segHalf(s);if(d<bd){bd=d;best={s,q,d}}}return best}
 inSvc(p,m){for(const b of this._ix&&(m||0)<=2.6?this._at(this._ix.V,p):this.svc.values())if(inRect(p,b,m||0))return b;return null}
/* 机场零件的路，跟着它贴着的那一块走 */
 footOK(b){/* 玩家选了「不受限制」摆的：不管压没压到路，只要还在自己的地里就留着 */if(b.fx){if(Math.abs(b.x)>2500||Math.abs(b.z)>2500)return false;if(b.air!=null&&AIRP.has(b.type)){const o=this.svc.get(b.air);if(o&&o!==b)b.seg=o.seg;return true}const ns=this.nearSeg(b,60,true);b.seg=ns?ns.s.id:0;return true}if(b.air!=null&&AIRP.has(b.type)){const pts=rectPts(b);for(const p of pts)if(!this.net.inBounds(p)||!this.roadClear(p,-.8))return false;let o=this.svc.get(b.air);if(!o||o.id===b.id)o=[...this.svc.values()].find(q=>q!==b&&AIRP.has(q.type)&&(q.air==null||q.id<b.id)&&airTouch(q,b));if(o){b.air=o.id;b.seg=o.seg}else b.seg=0;return true}if((b.type==='dam'||b.type==='quay')&&b.a)return true;if(b.rail){if(!this.net.segs.has(b.rail))return false;const ns=this.nearSeg(b,150,true);if(!ns)return false;b.seg=ns.s.id;return true}/* 贴着轨道的火车站：轨道还在、150 米内有公路就行 *//* 横跨河的大坝本来就在水上 */const pp=rectPts(b);for(let k=0;k<pp.length;k++){const p=pp[k];if(!this.net.inBounds(p)||(!needWater(SV[b.type]||{})&&lowWet(p.x,p.z))||(b.y==null&&!needWater(SV[b.type]||{})&&steepAt(p.x,p.z))||!this.roadClear(p,-0.8))return false}
  const c=Math.cos(b.ang),s=Math.sin(b.ang),f={x:b.x-0.5*b.D*s,z:b.z-0.5*b.D*c},ns=this.nearSeg(f,4,true);if(!ns)return false;b.seg=ns.s.id;return true}
 connect(){const net=this.net,ents=net.entNodes(),conn=new Set();this.entComp=new Map();
  for(const e of ents){if([...this.entComp.values()].some(S=>S.has([...e.segs][0])))continue;const seen=new Set([e.id]),st=[e.id],comp=new Set();while(st.length){const id=st.pop();for(const sid of net.nodes.get(id).segs){if(RT[net.segs.get(sid).type].ped)continue;comp.add(sid);conn.add(sid);const g=net.segs.get(sid),o=g.a===id?g.b:g.a;if(!seen.has(o)){seen.add(o);st.push(o)}}}this.entComp.set(e.id,comp)}
  this.conn=conn;/* 火车站、货运火车站：轨道有没有连到地图边上的铁路出口 */{const ex=net.railExt&&net.railExt();for(const v of this.svc.values())if(v.type==='cargost'||v.type==='train')v.railOut=ex?(this.railLeg(v,{x:ex.x,z:ex.z},false)?1:0):0}for(const b of this.bld.values())b.conn=conn.has(b.seg)?1:0;/* 大坝：坝顶的路接到城里，人才上得了班 */for(const v of this.svc.values())if(v.crest!=null&&v.a){let g=null;const m={x:(v.a.x+v.b.x)/2,z:(v.a.z+v.b.z)/2};for(const s of net.segs.values())if(s.nr&&!RT[s.type].ped&&distPoly(m,s.poly).d<4&&(!g||conn.has(s.id)))g=s;v.seg=g?g.id:0;v.top=g?1:0;v.nord=g&&conn.has(g.id)?0:1}for(const b of this.svc.values())b.conn=(conn.has(b.seg)||b.crest!=null)&&!b.off?1:0}/* 关掉的设施：跟断了路一样不干活 */
 trimOf(nd){let m=0;for(const id of nd.segs)m=Math.max(m,segHalf(this.seg(id)));return m+3}
 /* 沿路生成分区格子；道路变化后调用，旧分区按位置继承 */
 regen(){this._ix=null;this.idxOn();try{this.regen0()}finally{this._ix=null}this.occupy();this.connect();this.fixStops();if(this.traffic)this.traffic.rebuild()}
 regen0(){const net=this.net,old=new Map(),gk=(x,z)=>Math.floor(x/8)*4096+Math.floor(z/8);
  for(const c of this.cells)if(c.zone){const k=gk(c.x,c.z);(old.get(k)||old.set(k,[]).get(k)).push(c)}
  const findOld=(x,z)=>{let best=null,bd=5;const gx=Math.floor(x/8),gz=Math.floor(z/8);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const arr=old.get((gx+a)*4096+gz+b);if(arr)for(const c of arr){const d=Math.hypot(c.x-x,c.z-z);if(d<bd){bd=d;best=c}}}return best};
  for(const[id,b]of this.svc)if(!this.footOK(b))this.svc.delete(id);this.idxOn();const sv=(()=>{const S=[...this.svc.values()].map(v=>({v,r:Math.hypot(v.W,v.D)/2}));return b=>{const r=Math.hypot(b.W,b.D)/2+1;for(const o of S)if(Math.abs(o.v.x-b.x)<o.r+r&&Math.abs(o.v.z-b.z)<o.r+r&&rectHit(o.v,b))return true;return false}})();
  for(const[id,b]of this.bld)if(!this.footOK(b)||!b.ov&&!b.fx&&sv(b)){this.lose('roads',b);this.bld.delete(id)}
  const cells=[],cmap=new Map(),grid=new Map();
  const near=(x,z)=>{const gx=Math.floor(x/8),gz=Math.floor(z/8);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const arr=grid.get((gx+a)*4096+gz+b);if(arr)for(const c of arr)if(Math.hypot(c.x-x,c.z-z)<7.2)return true}return false};
  for(const s of net.segs.values()){if(RT[s.type].hw||s.lv||RT[s.type].ped)continue;const T=RT[s.type],at=arcAt(net.curveOf(s),s.len),na=net.nodes.get(s.a),nb=net.nodes.get(s.b);
   const t0=(na.segs.size>=3?this.trimOf(na):0)+4,t1=s.len-(nb.segs.size>=3?this.trimOf(nb):0)-4;let i=0;
   for(let st=t0;st<=t1;st+=8,i++){const q=at(st),nx=-q.tz,nz=q.tx;
    for(const side of[1,-1])for(let d=1;d<=4;d++){const off=T.w/2+T.side+4+8*(d-1),x=q.x+nx*side*off,z=q.z+nz*side*off,P={x,z};
     if(!net.inBounds(P)||lowWet(x,z)||steepAt(x,z)||lowWet(x+nx*side*3.5,z+nz*side*3.5)||near(x,z)||!this.roadClear(P,3.6)||this.inSvc(P,1)||WAT.on&&WAT.depth(x,z)>0.3)break;
     const cell={x,z,ang:Math.atan2(nx*side,nz*side),seg:s.id,side,i,d,zone:0,b:0},o=findOld(x,z);if(o)cell.zone=o.zone;
     cells.push(cell);cmap.set(ck(s.id,side,i,d),cell);const k=gk(x,z);(grid.get(k)||grid.set(k,[]).get(k)).push(cell)}}}
  this.cells=cells;this.cmap=cmap;this.cgrid=grid}
 cellsNear(p,r){const o=[],g=Math.ceil(r/8),gx=Math.floor(p.x/8),gz=Math.floor(p.z/8);for(let a=-g;a<=g;a++)for(let b=-g;b<=g;b++){const arr=this.cgrid.get((gx+a)*4096+gz+b);if(arr)for(const c of arr)if(Math.hypot(c.x-p.x,c.z-p.z)<=r)o.push(c)}return o}
 occupy(){for(const c of this.cells)c.b=0;for(const b of this.bld.values()){for(const c of this.cellsNear(b,Math.hypot(b.W,b.D)/2+1))if(inRect(c,b,-0.5))c.b=b.id}}
 /* 涂分区：zone 为 0 表示清除 */
 /* 离路远的格子：只有它和路之间的格子也是这种分区，才给刷（不然刷上了也永远不盖房） */
 frontOK(c,zone,set){if(!zone||!c.d||c.d<=1)return true;for(let d=c.d-1;d>=1;d--){const cc=this.cmap.get(ck(c.seg,c.side,c.i,d));if(!cc||!(cc.zone===zone||set.has(cc))||cc.b&&cc.zone!==zone)return false}return true}
 paintCells(cs,zone){let n=0;const kill=new Set();{const S0=new Set(cs);cs=cs.filter(c=>this.frontOK(c,zone,S0))}for(const c of cs){if((c.zone||0)===(zone||0))continue;c.zone=zone;n++;if(c.b){const b=this.bld.get(c.b);if(b&&b.zn!==zone)kill.add(b.id)}}for(const id of kill)this.bld.delete(id);if(kill.size)this.occupy();return n}
 /* 填充：从点的那一格开始，把连成一片、分区相同的格子都刷上（被路隔开就停） */
 fillCells(p){let c0=null,bd=12;for(const c of this.cellsNear(p,12)){const d=Math.hypot(c.x-p.x,c.z-p.z);if(d<bd){bd=d;c0=c}}if(!c0)return[];const src=c0.zone||0,seen=new Set([c0]),q=[c0];
  while(q.length&&seen.size<4000){const c=q.pop();for(const o of this.cellsNear(c,8.7))if(!seen.has(o)&&(o.zone||0)===src){seen.add(o);q.push(o)}}return[...seen]}
 boxCells(poly){const inside=(x,z)=>{let k=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a.z>z)!==(b.z>z)&&x<(b.x-a.x)*(z-a.z)/(b.z-a.z)+a.x)k=!k}return k};return this.cells.filter(c=>inside(c.x,c.z))}
 paint(pts,r,zone){let n=0;const kill=new Set();
  const cand=new Set();for(const p of pts)for(const c of this.cellsNear(p,r))if(c.zone!==zone)cand.add(c);
  for(const c of cand){if(!this.frontOK(c,zone,cand))continue;c.zone=zone;n++;if(c.b){const b=this.bld.get(c.b);if(b&&b.zn!==zone)kill.add(b.id)}}
  for(const id of kill)this.bld.delete(id);if(kill.size)this.occupy();return n}
 cap(b){return b.ab||b.cons>0||b.bb&&b.lk[0]==='x'&&!/^x_(wa|tu|xmb|gxs|zhan|wei|v[sthq]f|vph|vyd|vcs|vws|vs3j|vs5j|v5t|vhw|vlan|v2[lhw]|vcao|vsz|vmu|vdj|vtl2|vmgb|vzang|vmn|vsihe|vfan|vli|vwj|vnz|vkd|vxc|vqp|vdf|vyao2|vsj)$/.test(b.lk)?0:b.occ<1&&ZT[b.zn].k==='R'?Math.round(this.cap0(b)*b.occ):this.cap0(b)}/* 还在盖（工地）的房子没人住 */
 cap0(b){let n=(b.W/8)*(b.D/8);if(b.zn==='rl'&&n>4)n=4+(n-4)*.3;/* 院子大不等于住的人多 */return Math.max(1,Math.round((ZT[b.zn].per[b.lv]||ZT[b.zn].per[ZT[b.zn].max]||1)*n*(this.dn||1)*(b.zn==='rh'?this.dh||1:1)))}
 need(b){const n=this.cap0(b),k=ZT[b.zn].k,e=(this.pol&&this.pol.eco?0.8:1)*(k==='R'&&this.dspec(b,'R')==='eco'?0.7:1);const wv=this.pol&&this.pol.water?0.8:1;/* 节约用水：用水少 20% */return k==='R'?{p:n*0.012*e,w:n*0.015*wv}:{p:n*(k==='I'?0.035:0.025)*e,w:n*0.012*wv}}
 landValue(b){return this.memo('l',b,this.landValue0)}
 landValue0(b){let v=40;const k=(ZT[b.zn]||{}).k;
  for(let a=0;a<8;a++){const an=a*Math.PI/4;if(height(b.x+Math.cos(an)*45,b.z+Math.sin(an)*45)<-0.6){v+=12;break}}
  if(k!=='I'){let ind=0,com=0;for(const o of this.near(b,90)){const d=Math.hypot(o.x-b.x,o.z-b.z);if(d>90||o===b)continue;if(o.zn==='i')ind++;else if(ZT[o.zn].k==='C'&&d<60)com++}v-=Math.min(25,ind*3);if(k==='R')v+=Math.min(8,com)}
  for(const s of this.svc.values()){const d=Math.hypot(s.x-b.x,s.z-b.z);if(s.type==='coal'&&d<220)v-=20;if(s.type==='oil'&&d<180)v-=12;if(s.type==='nuclear'&&d<350)v-=18;if(s.type==='wind'&&d<40)v-=5}
  if(this.props&&this.props.length){let pv=0;for(const q of this.propNear(b,60)){const d=Math.hypot(q.x-b.x,q.z-b.z);if(d<60)pv+=((PROPS[q.t]||{}).pv??1)*(1-d/60)}v+=Math.min(10,Math.round(pv))}
  for(const s of this.svc.values()){const d=Math.hypot(s.x-b.x,s.z-b.z);if(s.type==='airport'&&d<400)v-=12;if(s.type==='incin'&&d<250)v-=15;if(s.type==='jail'&&d<120)v-=6}
  const h=this.nearSeg(b,40,false);if(h&&RT[h.s.type].hw)v-=10;if(h&&/^(avenue|smallM|bigM)$/.test(h.s.type))v+=4;if(h&&h.s.type==='bike')v+=2;
  const cv=b.cv||{};v+=(cv.fire?4:0)+(cv.police?5:0)+(cv.health?5:0)+(cv.edu?5:0);
  for(const s of this.svc.values()){const d=Math.hypot(s.x-b.x,s.z-b.z);if(s.type==='dump'&&d<160)v-=15;if(SV[s.type].park&&d<SV[s.type].park)v+=SV[s.type].lv||8}
  if(k==='R'&&this.wpoll)v-=10;{const d=this.distOf(b);if(d&&d.lvl){if(d.area==='park')v+=2*d.lvl;if(d.area==='ped')v+=6;if(d.area==='campus')v+=d.lvl}}{const sp=this.dspec(b,k);if(sp==='eco')v+=3;if(sp==='organic')v+=4}if(this.dpol(b,'green'))v+=6;if(this.dpol(b,'tour'))v+=4;if(b.dead)v-=10;v-=Math.min(12,(b.crimeH||0)*3);if(k!=='I')v-=Math.round(this.pollAt(b)*15);
  return clamp(Math.round(v),0,100)}
 lvCap(b){const c0=this.lvNeed(b).cap;if(this.dpol(b,'oldtown')||b.hist)return b.lv;/* 历史建筑：锁住，不升级也不改样子 *//* 老城区：房子保持原样，不再升级 */return this.dpol(b,'nohigh')?Math.min(ZT[b.zn].k==='R'?3:2,c0):c0}
 /* 升级条件：住宅、商业看地价（高级住宅还要教育），工业、办公看员工教育；返回能到的最高级和下一级还差什么 */
 lvNeed(b){const z=ZT[b.zn],k=z.k,p=this.st.pop,v=this.landValue(b),cv=b.cv||{},ns=(cv.fire?1:0)+(cv.police?1:0)+(cv.health?1:0)+(cv.edu?1:0),miss=[];let cap=1;
  const LV={R:[0,0,40,50,60,72],C:[0,0,48,60]}[k];
  for(let l=2;l<=z.max;l++){const m=[];
   if(LV){if(v<LV[l])m.push(`地价 ${LV[l]}（现在 ${v}）`)}
   if(k==='R'){if(l>=3&&ns<2)m.push('至少两种公共服务');if(l>=4&&ns<4)m.push('消防、警察、医疗、教育都要有');if(l>=4&&(b.eduRh||0)<0.4)m.push(`住户读过中学 40%（现在 ${Math.round((b.eduRh||0)*100)}%，附近要有中学）`);if(l>=5&&(b.eduR2||0)<0.3)m.push(`住户大学学历 30%（要中学和大学都覆盖）（现在 ${Math.round((b.eduR2||0)*100)}%）`)}
   if(k==='C'&&l>=3&&ns<2)m.push('至少两种公共服务');
   if(k==='I'){const need=[0,0,0.3,0.6][l];if((b.eduW||0)<need)m.push(`员工受教育 ${need*100}%（现在 ${Math.round((b.eduW||0)*100)}%）`)}
   if(k==='O'){const need=[0,0,0.5,0.8][l];if((b.eduW||0)<need)m.push(`员工受教育 ${need*100}%（现在 ${Math.round((b.eduW||0)*100)}%）`);if(l===3&&this.dspec(b,'O')==='it'&&(b.eduW2||0)<0.3)m.push('IT 园区要 30% 员工大学学历')}
   const pg=l<=2?150:l===3?500:l===4?1200:2500;if(p<pg)m.push(`全城人口 ${pg}`);
   if(m.length){if(l===b.lv+1)miss.push(...m);break}cap=l}
  return{cap,miss}}
 lvCap0(b){const k=ZT[b.zn].k,p=this.st.pop;if(k==='I')return p<300?1:p<1500?2:3;const v=this.landValue(b),cv=b.cv||{},ns=(cv.fire?1:0)+(cv.police?1:0)+(cv.health?1:0)+(cv.edu?1:0);let c=v<40?1:v<55?2:3;if(ns<2)c=Math.min(c,1);else if(ns<4)c=Math.min(c,2);if(p<150)c=1;else if(p<800)c=Math.min(c,2);return c}
 tryBuild(c){const z=ZT[c.zone];if(c.zone==='i'&&this.dpol(c,'noind'))return null;let dep=0;for(let d=1;d<=z.dep;d++){const cc=this.cmap.get(ck(c.seg,c.side,c.i,d));if(!cc||cc.zone!==c.zone||cc.b)break;dep++}
  if(!dep)return null;
  /* 地块切得像真的：独栋带前后院，公寓、写字楼、厂房占一大块，不再是细长一条贴着路边 */
  const rd=Math.random,wt={rl:rd()<.5?2:3,rh:3+Math.floor(rd()*2),c:2+Math.floor(rd()*2),ch:3+Math.floor(rd()*2),i:3+Math.floor(rd()*2),o:3+Math.floor(rd()*2)}[c.zone]||1;
  if(c.zone==='rl'&&dep>2&&rd()<.35)dep--;
  const col=k=>{const o=[];for(let d=1;d<=dep;d++){const q=this.cmap.get(ck(c.seg,c.side,c.i+k,d));if(!q||q.zone!==c.zone||q.b)return null;const da=Math.abs(Math.atan2(Math.sin(q.ang-c.ang),Math.cos(q.ang-c.ang)));if(da>.07||d===1&&Math.abs((q.x-c.x)*Math.sin(c.ang)+(q.z-c.z)*Math.cos(c.ang))>1.2)return null;o.push(q)}return o};
  const cs=col(0);if(!cs)return null;let w=1,lo=0,hi=0;while(w<wt){const a=col(hi+1);if(a){hi++;w++;cs.push(...a);continue}const b=col(lo-1);if(b){lo--;w++;cs.push(...b);continue}break}
  /* 旁边只剩一条窄缝就一起占了，省得留个塞不进东西的空 */if(w>1&&w<5){const a=col(hi+1);if(a&&!col(hi+2)){hi++;w++;cs.push(...a)}const b=w<5&&col(lo-1);if(b&&!col(lo-2)){lo--;w++;cs.push(...b)}}if(w<2&&rd()<.8)return null;/* 只有一格宽的缝，多半留作空地 */
  let x=0,zz=0;for(const q of cs){x+=q.x;zz+=q.z}x/=cs.length;zz/=cs.length;
  const b={id:this.bid++,zn:c.zone,lv:1,x,z:zz,ang:c.ang,W:w*8,D:dep*8,v:Math.floor(Math.random()*4),seg:c.seg,bad:0,ab:0,conn:1,pw:0,wt:0};if(c.zone==='i'){const sp=this.dspec(b,'I');if(sp){b.sp=sp;b.res=resAt(x,zz)===sp?1:0}}
  b.cons=5+Math.floor(Math.random()*4);/* 跟天际线一样：新房子先是工地，盖几天才住人 *//* 压着学校、水塔这些的地方不盖：不然以后一改路就被清掉 */for(const v of this.svc.values())if(Math.abs(v.x-x)<90&&Math.abs(v.z-zz)<90&&rectHit(v,b))return null;this.seat(b);if(!this.footOK(b))return null;this.bld.set(b.id,b);for(const q of cs)q.b=b.id;return b}
 /* ---------- 老城翻新：以前盖的窄房子，分批按新大小重盖。路、设施、历史建筑、起了名字的楼都不动 ---------- */
 slim(b){return!(b.hist||b.nm||b.sp||b.ruin||b.ab||b.fire||b.cons>0||this.dpol(b,'oldtown'))&&(b.W<(b.zn==='rl'||b.zn==='c'?16:24)||b.D<16)}
 slimN(){let n=0;for(const b of this.bld.values())if(this.slim(b))n++;return n}
 renewStart(){const L=[];for(const b of this.bld.values())if(this.slim(b))L.push([b.seg,Math.round(b.ang*50),b.id]);L.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:a[1]-b[1]||a[2]-b[2]);this.rn={tot:L.length,left:L.map(x=>x[2]),dn:this.dn||1,cap:this.capAll()};return L.length}
 /* 全城能住能上班的总数（按满密度算） */capAll(){const d=this.dn;this.dn=1;let n=0;for(const b of this.bld.values())n+=this.cap0(b);this.dn=d;return n}
 /* 每天翻新一小批：同一条路同一侧挨着的一起拆，马上按新地块开工，等级照旧 */
 renewDay(){const R=this.rn;if(!R)return false;let quota=Math.max(3,Math.ceil(R.tot/60)),did=false;const own=new Map();for(const c of this.cells)if(c.b){let a=own.get(c.b);if(!a)own.set(c.b,a=[]);a.push(c)}
  while(quota>0&&R.left.length){const id=R.left.shift(),b0=this.bld.get(id);if(!b0||!this.slim(b0))continue;const c0=(own.get(id)||[])[0];if(!c0)continue;
   const G=[b0],same=b=>{const c=(own.get(b.id)||[])[0];return c&&c.seg===c0.seg&&c.side===c0.side};for(let k=0;k<R.left.length&&G.length<8;){const b=this.bld.get(R.left[k]);if(!b||!this.slim(b)){R.left.splice(k,1);continue}if(same(b)){G.push(b);R.left.splice(k,1)}else k++}
   quota-=G.length;const zs=new Map(),row=new Map(),chg=[],mine=new Set();for(const b of G){const z=zs.get(b.zn)||{n:0,lv:0,hp:0,occ:0};z.n++;z.lv+=b.lv;z.hp+=b.hp??70;z.occ+=b.occ??1;zs.set(b.zn,z);this.bld.delete(b.id);for(const c of own.get(b.id)||[]){c.b=0;mine.add(c);if(c.d===1&&c.zone)row.set(c.i,c)}}
   /* 只刷了一两格深的，后面空着的地也算进院子 */for(const c of row.values())for(let d=2;d<=ZT[c.zone].dep;d++){const q=this.cmap.get(ck(c.seg,c.side,c.i,d));if(!q||q.b||q.zone&&q.zone!==c.zone)break;if(!q.zone){q.zone=c.zone;chg.push(q)}}
   const made=[];for(const i of[...row.keys()].sort((a,b)=>a-b)){const c=row.get(i);if(c.b)continue;const z=zs.get(c.zone);let b=null;for(let t=0;t<3&&!b;t++)b=this.tryBuild(c);if(!b)continue;if(z){const v=z.lv/z.n;b.lv=clamp(Math.floor(v+Math.random()),1,ZT[c.zone].per.length-1);b.cons=3;b.hp=Math.round(z.hp/z.n*10)/10;if(z.occ/z.n<1)b.occ=Math.round(z.occ/z.n*100)/100}made.push(b)}
   if(!made.length){for(const q of chg)q.zone=0;for(const b of G){this.bld.set(b.id,b);for(const c of own.get(b.id)||[])c.b=b.id}continue}did=true}
  /* 地用得更满了，每栋住的人相应少一点，总人口跟翻新前差不多，电和水才够用 */if(did){this.occupy();this.dn=Math.round(R.dn*clamp(R.cap/(this.capAll()||1),.5,1.3)*1000)/1000}if(!R.left.length){this.rn=null;this.rnEnd=1}return did}
 /* 跟天际线一样：坡上的房子，按门口（靠路那边）的高度铲平地基；平地上什么都不变 */
 seat(b){const c=Math.cos(b.ang),s=Math.sin(b.ang),fx=b.x-s*b.D/2,fz=b.z-c*b.D/2,y=b.y1!=null?b.y1+.0:GEN?height(fx,fz):Math.max(0,height(fx,fz));let mn=1e9,mx=-1e9;for(const p of rectPts(b)){const h=height(p.x,p.z);mn=Math.min(mn,h);mx=Math.max(mx,h)}mn=Math.min(mn,height(b.x,b.z));mx=Math.max(mx,height(b.x,b.z));
  if(mx<0.3&&y<0.3&&mn>-.3){b.y=0;return}const nw=b.type&&needWater(SV[b.type]);b.y=+(nw?Math.max(y,GEN?-9:0):y).toFixed(2);const r=Math.hypot(b.W,b.D)/2+4,i0=Math.floor((b.x-r)/10),i1=Math.ceil((b.x+r)/10),j0=Math.floor((b.z-r)/10),j1=Math.ceil((b.z+r)/10);
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const x=i*10,z=j*10,lx=(x-b.x)*c-(z-b.z)*s,lz=(x-b.x)*s+(z-b.z)*c,dx=Math.max(0,Math.abs(lx)-b.W/2),dz=Math.max(0,Math.abs(lz)-b.D/2),d=Math.hypot(dx,dz);if(d>10)continue;const k=tk(i,j),bh=baseH(x,z),cur=TERR.get(k)||0,now=bh+cur,w=d<=0.01?1:1-d/10,want=now+(y-0.12-now)*w;/* 靠水的：只把高出来的土削平，不往水里填 */if(nw&&(want>now-.02||lowWet(x,z)))continue;if(d<=0.01&&!FLAT.has(k))FLAT.add(k);TERR.set(k,want-bh)}
  (this.terrDirty||(this.terrDirty=[])).push([b.x-r-12,b.z-r-12,b.x+r+12,b.z+r+12])}
 alloc(){const g=this.allocG(0);while(!g.next().done);}
 /* 分段算的时候，中间要是又整个重算过一遍，后面的就不用算了 */*allocG(S){const V=this._av=(this._av||0)+1;if(this.hm){/* 自己建：不管水电，一下就过 */for(const b of this.bld.values()){b.conn=b.pw=b.wt=b.gb=b.sw=b.ht=1;b.short=b.dead=b.sick=b.crime=b.trash=b.mail=b.deadT=b.bad=0;b.occ=1;b.cv=b.cv||{}}for(const v of this.svc.values())v.conn=1;this.monC=this.monC||{};this.pbuy=this.psell=0;this.wpoll=false;Object.assign(this.st,{pwOwn:99,pwBuy:0,pwSell:0,htS:99,htU:0,pwS:99,pwU:9,wtS:99,wtU:9,swS:99,swU:9,gbS:99,gbU:9});return}let yn=0;let ps=0,ws=0,hs=0;for(const s of this.svc.values()){if(!s.conn)continue;ps+=svv(s,'power');ws+=svv(s,'water');hs+=svv(s,'heat')}
  /* 电不够，水泵也转不快 */if(this._pwr<.97&&(this.peak||0)>=300)ws=Math.round(ws*Math.max(.4,this._pwr));
  /* 跟天际线（冰雪）一样：冬季地图要供暖，供暖设施不够的房子用电取暖，多用 60% 的电 */const cold=MAPC.theme==='winter';let hu=0;
  let pu=0,wu=0;const ids=[...this.bld.keys()].sort((a,b)=>a-b);/* 跟外面连着电网：不够就买，多了就卖 */const own=ps,link=1;let need=0;for(const id of ids){if(S&&++yn%400===0){yield;if(this._av!==V)return}const b=this.bld.get(id);if(b&&b.conn&&!b.flood&&!b.ab)need+=this.need(b).p}need*=cold?1.3:1;this.pbuy=0;if(link&&this.eBuy&&need+8>ps){this.pbuy=Math.min(need+8-ps,400);ps+=this.pbuy}
  for(const id of ids){if(S&&++yn%300===0){yield;if(this._av!==V)return}const b=this.bld.get(id);if(!b)continue;const n=this.need(b);if(!b.conn||b.flood){b.pw=b.wt=0;continue}/* 被水淹了：停水停电 */
   let np=n.p;if(cold){const h=n.p*0.6;if(hu+h<=hs){hu+=h;b.ht=1}else{b.ht=0;np=n.p*1.6}}else b.ht=1;if(pu+np<=ps){pu+=np;b.pw=1}else b.pw=0;if(wu+n.w<=ws){wu+=n.w;b.wt=1}else b.wt=0;b.wtOK=b.wt}
  let ss=0,gs=0;for(const v of this.svc.values()){if(!v.conn)continue;ss+=svv(v,'sewage');gs+=svv(v,'garbage')*(v.empty?0.3:(v.type==='dump'&&(v.fill||0)>=svv(v,'store'))?0.3:1)}
  const early=(this.peak||0)<150;let su=0,gu=0;
  for(const id of ids){if(S&&++yn%300===0){yield;if(this._av!==V)return}const b=this.bld.get(id);if(!b||!b.conn)continue;const n=this.cap(b);const w=this.need(b).w,g=n*0.03*(this.pol&&this.pol.recycle?0.7:1);
   if(b.wt){if(su+w<=ss){su+=w;b.sw=1}else{b.sw=0;if(!early)b.wt=0}}if(gu+g<=gs){gu+=g;b.gb=1}else b.gb=early?1:0}
  const cvs=[...this.svc.values()].filter(v=>v.conn&&SV[v.type].cv);this.monC={};for(const v of this.svc.values())if(v.conn&&SV[v.type]&&SV[v.type].mon)this.monC[v.type]=1;
  /* 跟天际线一样：学校有名额（小学 300、中学 1000、大学 4500 人，升级更多），满了就收不下，范围内的孩子也上不了学 */
  const ECAP={school:300,cschool:300,high:1000,univ:4500,campus:3000};for(const v of cvs)if(ECAP[v.type]){v.stuCap=Math.round(ECAP[v.type]*LVM[v.lv||1]*bf(v)*(v.eff??1)*(this.pol&&this.pol.edu?1.25:1));v.stu=0}
  /* 医院、警察、消防照顾得过来的人有限：人太多就只顾得上一部分 */const big=(this.peak||0)>800;for(const v of cvs)if(SERVN[v.type]){v.sCap=Math.round(SERVN[v.type]*LVM[v.lv||1]*bf(v)*(v.eff??1));v.sq=big&&v.sLd>v.sCap?v.sCap/v.sLd:1;v.sN=0}
  const onW=this.onWay();for(const b of this.bld.values()){if(S&&++yn%150===0){yield;if(this._av!==V)return}const c={},kidN=ZT[b.zn].k==='R'?Math.max(1,Math.round(this.cap(b)*0.25)):0;for(const v of cvs){if(Math.hypot(v.x-b.x,v.z-b.z)<=svv(v,'rad')){if(v.stuCap!=null){if(!kidN||v.stu+kidN>v.stuCap)continue;v.stu+=kidN}if(v.sCap!=null){v.sN+=ZT[b.zn].k==='R'?this.cap(b):0;if(v.sq<1&&(b.id*37+v.id*11)%100>=v.sq*100)continue}c[SV[v.type].cv]=1;if(v.type==='univ'||SV[v.type].uni)c.uni=1;if(SV[v.type].hs)c.hs=1}}if(this.monC){if(this.monC.collider){c.edu=1;c.hs=1;c.uni=1}if(this.monC.medcen)c.health=1}b.cv=c;if(!early&&b.gb&&(b.trash||0)>=150&&!onW.has('garb|'+b.id))b.gb=0}
  for(const v of cvs)if(v.sCap!=null)v.sLd=v.sN;
  if(!WAT.on){let poll=false;for(const p of this.svc.values())if(p.type==='pump')for(const o of this.svc.values())if(o.type==='sewer'&&Math.hypot(o.x-p.x,o.z-p.z)<300)poll=true;this.wpoll=poll}
  for(const b of this.bld.values())if(this.hm||b.bb){/* 复刻模式、册子里的楼：不用操心水电垃圾 */b.conn=b.pw=b.wt=b.gb=1;b.short=b.dead=b.sick=b.crime=b.trash=b.mail=0;b.deadT=0;b.occ=1;if(b.goods<120)b.goods=120}if(this.hm){for(const v of this.svc.values())v.conn=1;ps=Math.max(ps,pu+20);ws=Math.max(ws,wu+20);ss=Math.max(ss,su+20);gs=Math.max(gs,gu+20);this.wpoll=false}
  this._pwr=need>ps+.5?ps/need:1;this.pbuy=Math.max(0,Math.min(this.pbuy,pu-own));this.psell=link&&this.eSell!==0&&!this.pbuy?Math.max(0,Math.round((ps-pu-Math.max(3,pu*.08))*10)/10):0;Object.assign(this.st,{pwOwn:own,pwBuy:Math.round(this.pbuy*10)/10,pwSell:this.psell,htS:Math.round(hs),htU:Math.round(hu),cold,pwS:ps,pwU:pu,wtS:ws,wtU:wu,swS:ss,swU:su,gbS:gs,gbU:gu})}
 stats(){let pop=0,jC=0,jI=0,jO=0;for(const b of this.bld.values()){const n=this.cap(b),k=ZT[b.zn].k;if(k==='R')pop+=n;else if(k==='C')jC+=n;else if(k==='I')jI+=n;else jO+=n}
  Object.assign(this.st,{pop,jC,jI,jO});this.peak=Math.max(this.peak||0,pop);/* 劳动力用真实的成年人数（18-64 岁），没有的时候才按 60% 估 */const wk=this.st.adults!=null&&pop>50?this.st.adults:pop*0.6,cl=v=>clamp(v,-1,1);let staff=0;for(const v of this.svc.values())staff+=v.staffN||0;
  const pen=this.traffic?clamp((this.traffic.ratio-1.8)*0.5,0,0.6):0;/* 和都市天际线一样：住宅需求看工作岗位够不够；商业需求看居民购物；工业和办公需求看有多少人没工作（劳动力） */
  /* 工作岗位需求：先算城里还差多少岗位（要上班的人 - 现有岗位），再按哪类分区还有空地来分配；
     哪类没有空地，就不给它需求，免得需求卡在盖不了的分区上（以前人口卡住就是这个原因） */
  const J=wk*1.05+40,jobs=jC+jI+jO,G=J-jobs-Math.min(staff,wk*.6),fr={C:0,I:0,O:0};for(const c of this.cells)if(c.zone&&!c.b&&c.d===1&&this.conn.has(c.seg)){const k=ZT[c.zone].k;if(k!=='R')fr[k]++}
  let eduR=1;if(this.bld.size){let r=0,e=0;for(const b of this.bld.values())if(ZT[b.zn].k==='R'){r++;if(b.cv&&b.cv.edu)e++}if(r)eduR=e/r}
  const wt={C:fr.C?0.5:0,I:fr.I?1:0,O:fr.O?0.3+0.7*eduR:0},ws=wt.C+wt.I+wt.O,sc2=Math.max(25,J*0.12),gd=k=>G>0?(ws?G*wt[k]/ws/sc2:0):G/Math.max(30,J*0.3);
  const tC=pop*0.12+15;this.jobGap=G;this.penR=pen;this.jobFree=fr;const md=this.moodD=pop>200&&this.st.happy!=null?clamp((this.st.happy-.55)*1.3,-.7,.2)*clamp((pop-200)/800,0,1)*(this.day<(this.mg||0)?.3:1):0;
  this.dem={R:cl(((jobs+staff)*1.1+50-wk)/(wk*0.5+50)-pen+md),C:cl(Math.max((tC-jC)/tC,gd('C'))),I:cl(gd('I')),O:fr.O?cl(gd('O')):-1};for(const k of['R','C','I','O']){const T=this.tax,tk=k==='R'?((T.rl??T.R)+(T.rh??T.R))/2:k==='C'?((T.c??T.C)+(T.ch??T.C))/2:T[k];this.dem[k]=cl(this.dem[k]-(tk-9)*0.05)}/* 电或水不够时房子不会长，需求柱也压低，免得玩家照着需求刷却什么都不长 */{const t=this.st;if(pop>0&&((t.pwU||0)>(t.pwS||0)+0.5||(t.wtU||0)>(t.wtS||0)+0.5))for(const k of['R','C','I','O'])if(this.dem[k]>0.25)this.dem[k]=0.25}}
 /* 过一天；返回画面是否需要重建 */
 /* 过一天。一口气算完用 tick()；画面里用 tickG(1)，一小段一小段算，每帧只占几毫秒，不会顿 */
 tick(){const g=this.tickG(0);let q;do q=g.next();while(!q.done);return q.value}
 *tickG(S){this.day++;if(this.hm){/* 自己建：不长不荒不出事，只让路上有人有车 */if(this.day%5===0){yield*this.allocG(S);if(S)yield;this.stats();if(S)yield;this.syncCit()}let c=false;for(const b of this.bld.values())if(b.cons>0){b.cons=0;c=true}return c}if(S)yield*this.allocG(S);else this.alloc();if(S)yield;this.stats();if(S)yield;let ch=false,yn=0;const late=(this.peak||0)>=150;
  if(this.rn&&this.renewDay())ch=true;
  this.fires=0;for(const[id,b]of this.bld){if(S&&++yn%120===0)yield;if(b.cons>0){b.cons--;if(!b.cons){ch=true}continue}if(this.hm||b.bb){/* 复刻模式、从册子里放的楼：楼不荒废、不着火、不升级，放成什么样就是什么样 */b.bad=0;b.fire=0;if(b.ab||b.ruin){b.ab=0;b.ruin=0;ch=true}continue}if(b.ruin){if(this.day-(b.abD??this.day)>105){this.bld.delete(id);ch=true}continue}
   if(b.fire>0){if(b.fire<60&&Math.random()<0.006*(this.bud&&this.bud.fire?100/this.bud.fire:1)&&!this.onWay().has('fire|'+id)){for(const o of this.bld.values()){if(o===b||o.fire||o.ab)continue;if(Math.abs(o.x-b.x)<22&&Math.abs(o.z-b.z)<22){o.fire=70;this.call('fire',o);this.spread=(this.spread||0)+1;break}}}b.fire--;this.fires++;if(!b.fire){this.lose('fire',b);this.bld.delete(id);this.burned=(this.burned||0)+1;ch=true;continue}continue}
   if(!b.ab&&Math.random()<(b.cv&&b.cv.fire?0.00004:0.00018)*(b.zn==='i'?2:1)*(1.2-.4*(b.eduR||b.eduW||0))*(this.dpol(b,'smoke')?0.5:1)){b.fire=70;this.call('fire',b);ch=true;continue}
   const cap=this.cap(b);
   if(late&&!b.ab){b.trash=(b.trash||0)+cap*0.005*(this.pol.recycle?0.7:1);if(b.trash>45&&!b.gcall){b.gcall=1;this.call('garb',b)}}
   if(late&&!b.ab&&this.mailOn()){b.mail=(b.mail||0)+cap*0.0025;if(b.mail>25&&!b.mcall){b.mcall=1;this.call('mail',b)}}
   if(!b.sick&&cap&&Math.random()<cap*0.000015*(b.cv&&b.cv.health?0.6:1)*(b.hp==null?1:clamp(2.4-b.hp*.023,.5,2.4))*(this.pol.nosmoke?0.7:1)*(1+2*(b.pol||0))*(this.wpoll&&ZT[b.zn].k==='R'?7:1)*(this.monC&&this.monC.medcen?0.5:1)){b.sick=this.day;this.call('amb',b)}
   if(b.sick&&this.day-b.sick>80){b.sick=0;this.killOne(b)}
   if(!b.crime&&cap&&Math.random()<cap*0.000012*(ZT[b.zn].k==='R'?1.35-.6*(b.eduR||0):1)*(b.hy<.4?1.5:1)*(this.monC&&this.monC.intel||this.hasSvc('intel')?0.5:1)*(b.cv&&b.cv.police?0.35:1.4)*(b.pat&&this.day-b.pat<45?0.5:1)*(this.noJail?1.5:1)*(1+(this.st.unemp||0)/20)){b.crime=this.day;this.yr.crimes++;this.call('police',b)}
   if(b.crime&&this.day-b.crime>60){b.crime=0;b.crimeH=(b.crimeH||0)+1}
   if(b.crimeH&&this.day%60===0)b.crimeH--;
   /* 跟天际线一样：商店工厂写字楼长期招不到人（不到三成）、犯罪太多，也会慢慢废弃 */
   const kz=ZT[b.zn].k;if(kz!=='R'&&cap>0&&(this.peak||0)>300&&(b.wk||0)<cap*0.3)b.noWk=(b.noWk||0)+1;else b.noWk=0;
   if(b.fx&&!b.seg){b.bad=0;b.ab=0}else if(!b.conn||!b.pw||!b.wt||!b.gb||(b.short&&b.goods<-30)||(b.deadT||0)>150||b.bk||(b.noWk||0)>90||(b.crimeH||0)>=4){b.bad++;b.why=this.whyBad(b);const soft=b.why==='garbage'||b.why==='garbcap'||b.why==='sewage';if(soft&&b.bad>=80&&b.bad%60===20&&b.lv>1&&!b.ab){const c0=this.cap(b);b.lv--;if(ZT[b.zn].k==='R'){const PM=this.pm||(this.pm={nb:0,up:0,dn:0});PM.dn+=c0-this.cap(b)}ch=true}if(!b.ab&&(soft?b.bad>90&&Math.random()<0.008:b.bad>45)){this.lose(b.why,b);b.ab=1;b.abD=this.day;ch=true}if(b.ab){if(b.abD==null)b.abD=this.day;if(this.day-b.abD>105){this.bld.delete(id);ch=true}}}
   else{b.bad=0;if(b.ab){b.ab=0;ch=true}if(b.zn==='i'&&!b.sp){b.raw=Math.max(-200,(b.raw??150)-1)}if(ZT[b.zn].k==='C'){b.goods=Math.max(-200,(b.goods??120)-1);const sh=b.goods<=0?1:0;if(sh!==(b.short||0)){b.short=sh;ch=true}}if(!b.short&&b.lv<ZT[b.zn].max&&Math.random()<0.006*(b.pm>0.2?1.8:b.pm!=null&&b.pm<0?0.3:1)&&this.lvCap(b)>b.lv){const c0=this.cap(b);b.lv++;if(ZT[b.zn].k==='R'){const PM=this.pm||(this.pm={nb:0,up:0,dn:0});PM.up+=this.cap(b)-c0}ch=true}}}
  if(S)yield;const sp=this.st.pwS-this.st.pwU,sw=this.st.wtS-this.st.wtU;
  const late2=(this.peak||0)>=150,ok2=!late||(this.st.swS-this.st.swU>0.6&&this.st.gbS-this.st.gbU>0.6);
  if(late&&!ok2&&!this.warnSG){this.warnSG=1;(this.alertQ||(this.alertQ=[])).push({k:'sg',t:'人口过了 150，城里开始产生垃圾和污水。',d:'现在垃圾或污水没地方处理：新房子盖得很慢，老房子会慢慢降级，时间长了住户会搬走。在“设施”里建垃圾填埋场和污水排放口（或净水厂）。'})}
  if(sp>0.6&&sw>0.6&&late2!==undefined){const cand=this.cells.filter(c=>c.d===1&&c.zone&&!c.b&&this.conn.has(c.seg));
   for(let k=0;k<(ok2?3+Math.floor(cand.length/60):(this.day%3===0?1:0))&&cand.length;k++){const c=cand[Math.floor(Math.random()*cand.length)];if(c.b)continue;const d=this.dem[ZT[c.zone].k];if(d<=0||Math.random()>d+0.15)continue;const id0=this.bid;if(this.tryBuild(c)){ch=true;const nb=this.bld.get(id0);if(nb&&ZT[nb.zn].k==='R'){const PM=this.pm||(this.pm={nb:0,up:0,dn:0});PM.nb+=this.cap(nb)}}}}
  if(ch){if(S)yield;this.occupy();if(S)yield;if(S)yield*this.allocG(S);else this.alloc();if(S)yield;this.stats();if(S)yield}
  {for(const g of this.net.segs.values()){if(g.locked||RT[g.type].ped)continue;g.cond=Math.max(0,(g.cond??100)-0.004);if(this.snowing)g.snow=Math.min(1,(g.snow||0)+0.03);else if(g.snow)g.snow=Math.max(0,g.snow-0.05);if(!g.rcall&&((g.cond??100)<50||(g.snow||0)>0.6)){g.rcall=1;this.calls.push({kind:'road',seg:g.id,day:this.day,veh:0})}}}
  if(this.day%10===0){const pend=new Set(this.calls.map(c=>c.kind+'|'+c.bld));for(const b of this.bld.values()){if(b.dead&&!pend.has('hearse|'+b.id))this.call('hearse',b);if((b.trash||0)>45&&!pend.has('garb|'+b.id)){b.gcall=1;this.call('garb',b)}if(b.sick&&!pend.has('amb|'+b.id))this.call('amb',b);if(b.crime&&!pend.has('police|'+b.id))this.call('police',b);if(b.fire&&!pend.has('fire|'+b.id))this.call('fire',b);if((b.mail||0)>25&&!pend.has('mail|'+b.id)){b.mcall=1;this.call('mail',b)}}}
  if(S)yield;this.life();if(S)yield;this.syncCit();if(S)yield;this.svcDaily();if(S)yield;{const pp=this.st.pop||0;/* 小城不来大灾：2000 人以后才有灾害，5000 人以前只有小的 */if(this.dis&&pp>=((this.disMul||1)>1?500:2000)&&Math.random()<(this.disMul||1)/2200){const L=pp<5000&&!((this.disMul||1)>1)?['lightning','forest','sinkhole']:['quake','tornado','tsunami','meteor','sinkhole','forest','lightning'];this.disaster(L[Math.floor(Math.random()*L.length)]);ch=true}}{let g=0,ok=0,sp=0;for(const b of this.bld.values())if(b.zn==='i'&&!b.ab){if(b.sp)sp++;else{g++;if((b.raw??150)>0)ok++}}this.st.gen=g;this.st.spc=sp;this.st.rawOK=g?ok/g:1}
  /* 盘点前十天，每天先算好十分之一，到月底就不会顿一下 */{const k=this.day%30;if(k>=20&&this.bld.size>150){if(k===20)this._pre={p:new Map(),n:new Map(),l:new Map()};if(this._pre){this._mm=this._pre;let pn=0;const pm=this._pre;try{for(const b of this.bld.values())if(b.id%10===k-20){if(S&&++pn%10===0){this._mm=null;yield;this._mm=pm}this.landValue(b);if(ZT[b.zn].k==='R'){this.pollAt(b);this.noiseAt(b)}}}finally{this._mm=null}}}}
  if(this.day%30===0){if(S)yield;yield*this.monthlyG(S)}
  return ch}
 mailWarn(){if(!this.warnMail&&(this.peak||0)>=1500&&!this.hasSvc('post')){this.warnMail=1;(this.alertQ||(this.alertQ=[])).push({t:'人口过了 1,500，大家开始寄信收信了',d:'城里还没有邮局：信件会堆在家里和店里，住户不高兴。在“设施 → 工业物流”里建邮局（人口多了再建邮件分拣中心）。'})}}
 mailOn(){return(this.peak||0)>=1500||[...this.svc.values()].some(v=>v.type==='post'||v.type==='postsort')}
 /* 跟天际线一样的挑战（剧本）：定好目标和期限，达成就赢，超时或欠债太多就输 */
 scenVals(){const s=this.st;return{pop:s.pop||0,money:Math.round(this.money),happy:Math.round((s.happy||0)*100),tour:s.tour||0}}
 scenCheck(){const S=this.scen;if(!S||S.done)return;const m=Math.floor(this.day/30),V=this.scenVals();if((S.win||[]).length&&S.win.every(([k,v])=>V[k]>=v)){S.done=1;S.at=m;this.scenMsg='win';return}if((S.lim&&m>=S.lim)||(S.debt!=null&&S.debt!==''&&this.money<S.debt)){S.done=-1;S.at=m;this.scenMsg='lose'}}
 *monthlyG(S){try{yield*this.month0(S)}finally{this._mm=null}}
 *month0(S){try{this.scenCheck()}catch(e){}const s=this.st;this.pmLast=this.pm||{nb:0,up:0,dn:0};this.pm={nb:0,up:0,dn:0};if(this.day>0){const H=this.hist||(this.hist=[]);H.push([this.day,s.pop||0,Math.round(this.money),s.inc||0,s.exp||0,s.tour||0,this.traffic.st.flow??100,Math.round((s.happy||0)*100),s.unemp||0]);if(H.length>360)H.splice(0,H.length-360)}if(S)yield;this.industry();if(S)yield;this.areas();if(S)yield;this.mailWarn();const mm=this._mm=this._pre||{p:new Map(),n:new Map(),l:new Map()};this._pre=null;for(const b of this.bld.values())if(ZT[b.zn].k==='R')b.pol=this.pollAt(b);this._mm=null;if(S)yield;this._mm=mm;this.lives();this._mm=null;if(S)yield;this._mm=mm;{const m=mileOf(this.peak||0);if(m>(this.mile||0)){for(let k=(this.mile||0)+1;k<=m;k++){this.money+=MILE[k][2];const un=Object.entries(MREQ).filter(e=>e[1]===k).map(e=>e[0]);this.mileUp={k,un};this.chirp(`我们这里升级成“${MILE[k][1]}”了！`)}this.mile=m}}if(Math.random()<0.7)this.chirpTick();
  /* 节日活动：人口过 300 后偶尔举办，十天里游客多 60%，晚上放烟花 */if((!this.fest||this.day>this.fest.until+200)&&s.pop>300&&Math.random()<0.15){const P=[...this.svc.values()].filter(v=>v.conn&&/park|plaza|stadium|tower|wheel|hall/.test(v.type));const at=P.length?P[Math.floor(Math.random()*P.length)]:[...this.bld.values()].find(b=>ZT[b.zn].k==='C');if(at){const N=['音乐节','美食节','灯光节','啤酒节','烟花大会'];this.fest={until:this.day+10,x:at.x,z:at.z,n:N[Math.floor(Math.random()*N.length)]};this.festNew=1;this.chirp(`${this.fest.n}开始啦！大家都出来玩，晚上还有烟花`)}}(this.lossH||(this.lossH=[])).push(this.lossM||{R:{},J:{}});if(this.lossH.length>2)this.lossH.shift();this.lossLast={R:{},J:{}};for(const m of this.lossH)for(const k of['R','J'])for(const w in m[k])this.lossLast[k][w]=(this.lossLast[k][w]||0)+m[k][w];this.lossM={R:{},J:{}};(this.popHist||(this.popHist=[])).push(s.pop);if(this.popHist.length>12)this.popHist.shift();let up=0;const ub={};for(const v of this.svc.values()){const u=svv(v,'up');up+=u;ub[v.type]=(ub[v.type]||0)+u}s.upBy=ub;let rl=0;for(const g of this.net.segs.values())if(!g.locked)rl+=g.len;
  let tr=0,ti=0;for(const L of this.lines.values()){ti+=this.pol.free?0:Math.round(L.riders*2*(L.fare??1));L.rm=L.riders;L.riders=0;const nv=this.lineVeh(L);tr+=(L.kind==='bus'||L.kind==='tram'?nv*(L.kind==='tram'?90:60):150+this.lineLen(L)*0.05+Math.max(0,nv-this.lineAuto(L))*120)*(L.sch?0.55:1)}s.tInc=ti;s.tExp=Math.round(tr);
  this._mm=null;if(S)yield;this._mm=mm;this.econ();this._mm=null;if(S)yield;this._mm=mm;/* 人住得稀，每个人交的税多一些，养得起同样大的一片城 */const yk=(this.dn||1)<1?2.6:1,er=1-(s.unemp||0)/100,rf=b=>(b.rf??1)*this.prodOf(b);
  const t=this.tax,f=k=>Math.max(.01,t[k])/9,tz=b=>{/* 跟天际线一样：片区可以单独设税率，没设就跟全城 */const d=this.distOf(b),k=ZT[b.zn].k,adj=d&&d.pol?(d.pol['tu'+k]?2:0)-(d.pol['td'+k]?2:0):0;return Math.max(0,(t[b.zn]??t[k])+adj)/9};{let ir=0;for(const b of this.bld.values())if(ZT[b.zn].k==='R')ir+=this.cap(b)/(b.zn==='rh'?this.dh||1:1)*(2.2+0.6*b.lv)*(.85+.3*(b.eduR||0))*tz(b);s.iR=Math.round(ir*(0.6+0.4*er)*yk)}{let ic=0,io=0;const cb=1+[...this.svc.values()].filter(v=>SV[v.type].cbonus).length*0.1,ob=1+[...this.svc.values()].filter(v=>SV[v.type].obonus).length*0.1;for(const b of this.bld.values()){const k=ZT[b.zn].k;if(k==='C'){const sp=this.dspec(b,'C');ic+=this.cap(b)*(3+0.8*b.lv)*(sp==='leisure'?1.3:sp==='tour'?1.2:sp==='organic'?1.15:1)*tz(b)/f('C')*rf(b)}else if(k==='O')io+=this.cap(b)*(3.5+b.lv)*(this.dspec(b,'O')==='it'?1.4:1)*rf(b)*tz(b)/f('O')}s.iC=Math.round(ic*f('C')*cb*yk);s.iO=Math.round(io*f('O')*ob*yk);{let pc=0,fo=0;for(const b of this.bld.values()){const d=this.distOf(b);if(!d||!d.lvl)continue;const k=ZT[b.zn].k;if(d.area==='ped'&&k==='C')pc+=this.cap(b)*(3+0.8*b.lv)*0.25;if(d.area==='fin'&&k==='O')fo+=this.cap(b)*(3.5+b.lv)*0.3}s.iC+=Math.round(pc*f('C'));s.iO+=Math.round(fo*f('O'))}}{let ii=0;for(const b of this.bld.values())if(b.zn==='i')ii+=this.cap(b)*(2.5+0.6*b.lv)*rf(b)*tz(b)/f('I');s.iI=Math.round(ii*f('I')*(0.8+0.4*(s.rawOK??1))*yk)}
  this._mm=null;if(S)yield;this._mm=mm;s.eRoad=Math.round(rl*0.02);s.eSvc=Math.round(up);s.ePol=Math.round(s.pop*((this.pol.eco?0.25:0)+(this.pol.recycle?0.3:0)+(this.pol.ev?0.2:0)+(this.pol.water?0.25:0)+(this.pol.nosmoke?0.1:0)+(this.pol.edu?0.4:0)));let lp=0;for(const L of this.loans){lp+=L.pay;L.left--}this.loans=this.loans.filter(L=>L.left>0);s.eLoan=Math.round(lp);
  {let t=0;for(const v of this.svc.values()){if(!v.conn)continue;t+=(v.type==='airport'?Math.min(2000,60+s.pop*.45):SV[v.type].tour)||{tower:300,stadium:500,univ:80,park:15,plaza:30,port:60}[v.type]||0}for(const b of this.bld.values())if(ZT[b.zn].k==='C'&&b.lv===3)t+=this.dpol(b,'tour')||this.dspec(b,'C')==='tour'?10:5;for(const b of this.bld.values())if(this.dspec(b,'C')==='leisure')t+=1;if(this.lines.size)t*=1.2;if(this.fest&&this.day<=this.fest.until)t*=1.6;t+=this.st.parkT||0;let rooms=0,star=0;for(const v of this.svc.values())if(v.conn&&SV[v.type].rooms){const lv=this.landValue(v);v.stars=Math.max(1,Math.min(5,Math.round(lv/22)));rooms+=svv(v,'rooms');star+=svv(v,'rooms')*v.stars}t*=1+Math.min(0.5,rooms/2000);s.tour=Math.round(t);s.rooms=rooms;s.stay=Math.min(rooms,Math.round(t*0.6));s.iT=Math.round(t*4+s.stay*(rooms?1+star/rooms:3))}
  {let r=0;for(const v of this.svc.values())if(v.conn&&v.type==='recyc')r+=600*(v.lv||1);s.iRec=r}
  {let g=0;for(const b of this.bld.values()){if(this.dpol(b,'green'))g+=3;if(this.dpol(b,'smoke'))g+=1}s.ePol+=g}
  {let nt=0;for(const v of this.svc.values())if(v.type==='taxi'&&v.conn)nt+=v.lv||1;this.taxiP=Math.min(0.25,nt*0.07);s.iTaxi=Math.round((this.taxiN||0)*4);this.taxiN=0}s.iToll=Math.round((this.traffic&&this.traffic.st.toll||0)*3);if(this.traffic)this.traffic.st.toll=0;
  if(SV&&[...this.svc.values()].some(v=>v.type==='cargoair'&&v.conn))s.iI=Math.round(s.iI*1.1);s.inc=s.iR+s.iC+s.iI+s.iO+ti+s.iT+s.iToll+(s.iTaxi||0)+(s.iRec||0)+(s.iInd||0)+(s.iArea||0)+(s.iPow||0);s.exp=s.eRoad+s.eSvc+Math.round(tr)+s.eLoan+s.ePol+(s.ePow||0);this.lastNet=s.inc-s.exp;this.money+=this.lastNet}
 /* 市场经济（每月）：商店按附近住户和游客的消费算营业额，工厂按产量和商品价格卖货（本地卖不完就出口，不够就进口），
    写字楼按员工和学历算产值；扣掉工资、房租（跟地价走）、进货成本就是利润。连续亏损 4 个月就倒闭；赚钱的更容易升级。
    交给城市的税跟企业经营好坏挂钩，住宅税跟就业率挂钩。商品价格和出口价格每月波动，偶尔会大涨大跌。 */
 econ(){const s=this.st,P=this.price||(this.price={g:100,x:100,h:[]}),rn=()=>Math.random()*2-1;
  P.g=clamp(P.g+(100-P.g)*0.12+rn()*3,65,150);P.x=clamp(P.x+(100-P.x)*0.12+rn()*3,65,150);P.ev='';
  if(this.day>360&&Math.random()<0.035){const k=Math.random()<0.5?'g':'x',up=Math.random()<0.5;P[k]=clamp(P[k]*(up?1.18:0.85),65,150);P.ev=(k==='g'?'进口商品':'出口商品')+(up?'大涨':'大跌');(this.alertQ||(this.alertQ=[])).push({t:`国际市场：${P.ev}`,d:k==='g'?(up?'商店进货变贵，利润变薄；本地工厂多的城市受影响小。':'商店进货便宜了，商店利润变好。'):(up?'工厂出口赚得更多。':'工厂出口赚得少了，工厂多的城市收入会下降。')})}
  P.h.push([Math.round(P.g),Math.round(P.x)]);if(P.h.length>24)P.h.shift();
  const B=[...this.bld.values()].filter(b=>!b.ab&&!b.ruin),eduR=this.st.eduH!=null?this.st.eduH/100:0.4;let emp=0;for(const b of B)if(ZT[b.zn].k!=='R')emp+=b.wk||0;
  const wk=Math.max(1,(s.pop||0)*0.6);if(s.adults==null)s.unemp=Math.round(clamp(1-emp/wk,0,1)*100);/* 失业率用每天按真实居民算的那个，不再按人口×0.6 另算一套 */const er=1-(s.unemp||0)/100;
  /* 住户按 200 米分格，商店看 400 米内有多少住户 */const G=new Map(),gk=(x,z)=>Math.floor(x/200)+','+Math.floor(z/200);for(const b of B)if(ZT[b.zn].k==='R'){const k=gk(b.x,b.z);G.set(k,(G.get(k)||0)+this.cap(b))}
  const near=b=>{let n=0;const cx=Math.floor(b.x/200),cz=Math.floor(b.z/200);for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)n+=G.get((cx+i)+','+(cz+j))||0;return n};
  const C=B.filter(b=>ZT[b.zn].k==='C'),I=B.filter(b=>b.zn==='i'&&!b.sp),O=B.filter(b=>ZT[b.zn].k==='O');
  const spend=wk*er*1.0+(s.pop||0)*0.25+(s.tour||0)*0.6;let W=0;const w=new Map();for(const b of C){const sp=this.dspec(b,'C'),x=this.cap(b)*(1+0.25*b.lv)*(0.3+near(b)/(near(b)+300))*(b.short?0.4:1)*(sp==='tour'||sp==='leisure'?1+Math.min(1,(s.tour||0)/2000):1);w.set(b,x);W+=x}
  let D=0;for(const b of C)D+=spend*w.get(b)/(W||1)*0.55;let Sg=0;for(const b of I)Sg+=(b.wk||0)*1.2*(b.mf??((b.raw??150)>0?1:0.6));
  const local=Math.min(D,Sg),imp=Math.max(0,D-Sg),ex=Math.max(0,Sg-D),impF=D?imp/D:0,locF=Sg?local/Sg:0;
  const acct=(b,rev,cost)=>{const m=rev>0?(rev-cost)/rev:(cost>0?-1:0);b.rev=Math.round(rev*10)/10;b.pm=b.pm==null?m:b.pm*0.6+m*0.4;if(b.pm<-0.03)b.lossM=(b.lossM||0)+1;else b.lossM=Math.max(0,(b.lossM||0)-1);if(b.lossM>=4)b.bk=1;else if(b.pm>0.03)b.bk=0;b.rf=clamp(1+b.pm*1.5,0.3,1.6)};
  const rent=b=>this.cap(b)*0.15*(this.landValue(b)/50),wage=(b,r)=>(b.wk||0)*r*(0.85+0.15*b.lv);const sum={C:[0,0,0],I:[0,0,0],O:[0,0,0]};
  for(const b of C){const rev=spend*w.get(b)/(W||1),goods=rev*0.55*(P.g/100)*(1+impF*0.12),cost=wage(b,0.55)+rent(b)+goods;acct(b,rev,cost);sum.C[0]++;sum.C[1]+=b.pm;if(b.pm<0)sum.C[2]++}
  for(const b of I){const out=(b.wk||0)*1.2*(b.mf??((b.raw??150)>0?1:0.6)),rev=out*(locF*P.g/100+(1-locF)*P.x/100*0.85),cost=wage(b,0.6)+rent(b);acct(b,rev,cost);sum.I[0]++;sum.I[1]+=b.pm;if(b.pm<0)sum.I[2]++}
  for(const b of O){const rev=(b.wk||0)*(1.4+0.9*eduR)*(this.dspec(b,'O')==='it'?1.3:1),cost=wage(b,0.85)+rent(b);acct(b,rev,cost);sum.O[0]++;sum.O[1]+=b.pm;if(b.pm<0)sum.O[2]++}
  let bk=0,risk=0;for(const b of[...C,...I,...O]){if(b.bk)bk++;else if((b.lossM||0)>=2)risk++}
  s.ec={g:Math.round(P.g),x:Math.round(P.x),ev:P.ev,imp:Math.round(imp),exp:Math.round(ex),self:D?Math.round(local/D*100):100,spend:Math.round(spend),bk,risk,pm:{C:sum.C[0]?sum.C[1]/sum.C[0]:0,I:sum.I[0]?sum.I[1]/sum.I[0]:0,O:sum.O[0]?sum.O[1]/sum.O[0]:0},loss:{C:sum.C[2],I:sum.I[2],O:sum.O[2]},n:{C:sum.C[0],I:sum.I[0],O:sum.O[0]}}}
 /* 工业链（像都市天际线的工业园）：特色工业出原料 → 加工厂 → 高级工厂；仓库存货给商店；货运站就近进出口 */
 industry(){const s=this.st,raw={},SVS=[...this.svc.values()].filter(v=>v.conn);
  /* 每个月：油井、矿场把脚下的资源挖掉一点（一级楼大约 5 年挖完一格），挖完了产量只剩三成 */
  for(const b of this.bld.values())if((b.sp==='ore'||b.sp==='oil')&&b.res&&!b.ab&&b.pw){const k=rkey(b.x,b.z);RUSE.set(k,Math.min(1,(RUSE.get(k)||0)+(b.lv||1)/60));if(resLeft(b.x,b.z)<=0){b.res=0;b.dep=1;if(!this._depMsg||this.day-this._depMsg>90){this._depMsg=this.day;this.chirp&&this.chirp(b.sp==='oil'?'这片油田抽干了，油井只能勉强维持……':'矿脉挖空了，矿场快没活干了')}}}
  for(const b of this.bld.values())if(b.sp&&!b.ab)raw[b.sp]=(raw[b.sp]||0)+this.cap(b)*4*(b.res?1.3:b.dep?0.3:1);
  const pr={};let inc=0;for(const v of SVS){const T=SV[v.type];if(!T.proc)continue;const dI=this.distOf(v),capP=500*(v.lv||1)*bf(v)*(v.eff??1)*(dI&&dI.area==='ind'&&dI.lvl?1+0.1*dI.lvl:1),use=Math.min(capP,raw[T.res]||0);raw[T.res]=(raw[T.res]||0)-use;v.made=Math.round(use);pr[T.res]=(pr[T.res]||0)+use;inc+=use*2.2}
  let made=0;const kinds=Object.keys(pr).filter(k=>pr[k]>50);for(const v of SVS){if(!SV[v.type].lux)continue;if(kinds.length<2){v.made=0;v.why='要有两种以上加工厂在运转';continue}const capL=400*(v.lv||1)*bf(v);let use=0;for(const k of kinds){const u=Math.min(pr[k],capL/kinds.length);pr[k]-=u;use+=u}v.made=Math.round(use);v.why='';made+=use;inc+=use*5}
  let feed=0;for(const k in pr)feed+=pr[k];/* 剩下的加工品给普通工厂当原料 */const gen=[...this.bld.values()].filter(b=>b.zn==='i'&&!b.sp&&!b.ab).sort((a,b)=>(a.raw??150)-(b.raw??150));for(const b of gen){if(feed<30)break;b.raw=150;feed-=30}
  /* 高级商品和仓库补商店的货 */let goods=made*0.5;const C=[...this.bld.values()].filter(b=>ZT[b.zn].k==='C'&&!b.ab).sort((a,b)=>(a.goods??120)-(b.goods??120));for(const v of SVS)if(SV[v.type].ware){v.stock=Math.min(svv(v,'ware'),(v.stock||0)+300*(v.lv||1));goods+=v.stock}
  for(const b of C){if(goods<40||(b.goods??120)>60)break;b.goods=120;b.short=0;goods-=40}for(const v of SVS)if(SV[v.type].ware)v.stock=Math.min(v.stock,Math.max(0,goods));
  const air=SVS.some(v=>v.type==='cargoair'||(v.type==='acargo'&&(()=>{const d=this.distOf(v);return d&&d.area==='air'&&d.lvl||((this.airs||[])[v.ag]||{}).lvl})()));s.iInd=Math.round(inc*(air?1.1:1));s.prod=Object.fromEntries(Object.entries(pr).map(([k,v])=>[k,Math.round(v)]));s.lux=Math.round(made)}
 /* 园区（像都市天际线的公园区、大学园区、步行街、金融区）：片区设了园区类型，里面要有主楼，等级看区里有多少配套 */
 /* 贴在一起的机场零件算一座（给飞机用） */
 airGroups(){const P=[...this.svc.values()].filter(v=>(AIRP.has(v.type)||v.type==='cargoair')&&!v.off),seen=new Set(),O=[];for(const a of P){if(seen.has(a))continue;const G=[a];seen.add(a);for(let i=0;i<G.length;i++)for(const q of P)if(!seen.has(q)&&(q.air===G[i].id||G[i].air===q.id||airTouch(q,G[i]))){seen.add(q);G.push(q)}O.push(G)}return O}
 areas(){const s=this.st;let inc=0,parkT=0;/* 坐飞机来的人跟城市大小有关：小城修再大的机场也来不了那么多人 */let airQ=60+(s.pop||0)*.45;const air=n=>{n=Math.round(Math.min(n,airQ));airQ-=n;return n};const ins=new Map();for(const v of this.svc.values()){if(!v.conn)continue;const d=this.distOf(v);if(!d)continue;(ins.get(d.id)||ins.set(d.id,[]).get(d.id)).push(v)}
  /* 工业区：先算每个片区本月的原料产量（特色工业楼）和加工量（加工厂） */const PROD=new Map();for(const b of this.bld.values())if(b.sp&&!b.ab){const d=this.distOf(b);if(d)PROD.set(d.id,(PROD.get(d.id)||0)+this.cap(b)*4*(b.res?1.3:b.dep?0.3:1))}for(const v of this.svc.values())if(v.conn&&SV[v.type].proc){const d=this.distOf(v);if(d)PROD.set(d.id,(PROD.get(d.id)||0)+(v.made||0))}
  for(const d of this.dists.values()){const L=ins.get(d.id)||[],has=t=>L.some(v=>v.type===t);d.lvl=0;d.why='';if(!d.area)continue;
   if(d.area==='ind'){if(!has('imain')){d.why='要在区里建工业区总部';continue}const pd=Math.round(PROD.get(d.id)||0);d.prod=pd;const TH=[0,1500,5000,12000,25000];let l=1;for(let k=1;k<TH.length;k++)if(pd>=TH[k])l=k+1;d.lvl=Math.min(5,l);d.next=d.lvl<5?TH[d.lvl]:0;continue}
   if(d.area==='park'){if(!has('pgate')){d.why='要在区里建公园大门';continue}let pt=0;for(const v of L)pt+=SV[v.type].ppt||(v.type==='park'?1:v.type==='plaza'?2:0);d.lvl=Math.min(5,1+Math.floor(pt/3));/* 跟天际线一样：门票自己定，票价越高游客越少，免费游客最多 */const tk=d.tk??3;d.visit=Math.round((d.lvl*120+pt*20)*clamp(1.6-tk*0.2,0.1,1.6));inc+=d.visit*tk;parkT+=d.visit}
   else if(d.area==='campus'){if(!has('campus')){d.why='要在区里建大学园区主楼';continue}let pt=0;for(const v of L)pt+=SV[v.type].cpt||0;d.lvl=Math.min(5,1+Math.floor(pt/2));inc+=d.lvl*600;if(has('arena')){const win=Math.random()<0.5+d.lvl*0.05;d.match=win?'赢':'输';inc+=win?3000:1200;if(win&&Math.random()<0.4)this.chirp(`我们大学校队赢了！${d.name}整晚都在庆祝`)}}
   else if(d.area==='air'){if(!has('aterm')){d.why='要在区里建航站楼';continue}if(!has('arun')){d.why='要在区里建跑道';continue}let pt=0,st=0;for(const v of L){pt+=SV[v.type].apt||0;if(v.type==='astand')st++}d.lvl=Math.min(5,1+Math.floor((pt-4)/4));d.stand=st;d.visit=air(Math.round((d.lvl*500+st*250)*(st?1:0.3)));parkT+=d.visit;inc+=d.visit*2}
   else if(d.area==='ped'){if(!has('svcpt')){d.why='要在区里建步行街服务点';continue}d.lvl=1}
   else if(d.area==='fin'){if(!has('bank')){d.why='要在区里建银行';continue}d.lvl=has('exch')?2:1;inc+=Math.round(Math.min(Math.max(0,this.money),2000000)*0.002);if(has('exch')){const r=Math.random()*1.6-0.4;d.stock=Math.round(((s.iO||0)*0.15)*r);inc+=d.stock}}}
  /* 自己拼的机场：贴在一起的就算一座，不用再画“机场区” */{const P=[...this.svc.values()].filter(v=>AIRP.has(v.type)&&v.conn&&(this.distOf(v)||{}).area!=='air'),seen=new Set();this.airs=[];for(const a of P){if(seen.has(a))continue;const G=[a];seen.add(a);for(let i=0;i<G.length;i++)for(const q of P)if(!seen.has(q)&&(q.air===G[i].id||G[i].air===q.id||airTouch(q,G[i]))){seen.add(q);G.push(q)}const n=t=>G.filter(v=>v.type===t).length,full=n('airport'),A={n:G.length,lvl:0,visit:0,stand:n('astand'),why:''};if(!full&&!n('aterm'))A.why='还差航站楼';else if(!full&&!n('arun'))A.why='还差跑道：没有跑道飞机起降不了';else{let pt=0;for(const v of G)pt+=SV[v.type].apt||0;A.lvl=Math.min(5,1+Math.floor(Math.max(0,pt-4)/4));A.visit=full?A.stand*250+n('arun')*300+n('aterm')*400+n('aconc')*150:Math.round((A.lvl*500+A.stand*250)*(A.stand?1:.3));A.visit=air(A.visit);if(!A.stand&&!full)A.why='还没有停机坪：航班很少'}for(const v of G)v.ag=this.airs.length;this.airs.push(A);parkT+=A.visit;inc+=A.visit*2}}
  /* 渔业 */let fish=0;for(const v of this.svc.values())if(v.conn&&v.type==='fishh')fish+=600*(v.lv||1)*bf(v);const mk=[...this.svc.values()].some(v=>v.conn&&v.type==='fishm');if(mk){fish*=2;let g=fish/20;for(const b of this.bld.values()){if(g<1)break;if(ZT[b.zn].k==='C'&&!b.ab&&(b.goods??120)<60){b.goods=120;b.short=0;g--}}}s.iFish=Math.round(fish);inc+=fish;/* 卖电、买电：每兆瓦每月 */s.iPow=Math.round(Math.min(600,this.psell||0)*24);s.ePow=Math.round((this.pbuy||0)*70);
  s.parkT=parkT;s.iArea=Math.round(inc)}
 /* ---------- 人口为什么减少：记下每次搬走的原因 ---------- */
 whyBad(b){if(b.flood)return'flood';if((b.noWk||0)>90&&b.conn&&b.pw&&b.wt)return'workers';if((b.crimeH||0)>=4&&b.conn&&b.pw&&b.wt)return'crime';if(b.bk&&b.conn&&b.pw&&b.wt)return'bankrupt';if(!b.conn)return'noroad';if(!b.pw)return'power';if(!b.wt)return b.wtOK?'sewage':'water';if(!b.gb)return(b.trash||0)>=150?'garbage':'garbcap';if((b.deadT||0)>150)return'dead';if(b.short)return'goods';return'other'}
 lose(why,b){if(b.ab)return;const n=this.cap(b);if(!n)return;const k=ZT[b.zn].k==='R'?'R':'J';const L=this.lossM||(this.lossM={R:{},J:{}});L[k][why]=(L[k][why]||0)+n}
 risk(){const r={};for(const b of this.bld.values()){if(b.ab||!b.bad||ZT[b.zn].k!=='R')continue;const w=b.why||this.whyBad(b);const o=r[w]||(r[w]={n:0,b:0,soon:0});o.n+=this.cap(b);o.b++;if(b.bad>8)o.soon++}return r}
 /* ---------- 服务呼叫：等服务车辆上门 ---------- */
 svcDaily(){const S=[...this.svc.values()],jails=S.filter(v=>v.type==='jail'&&v.conn);let full=false;
  for(const v of S){const T=SV[v.type];
   if((v.type==='clinic'||v.type==='hosp')&&v.pat)v.pat=Math.max(0,v.pat-Math.max(0.3,v.pat/12));
   if(v.type==='police'){if(v.pris)for(const j of jails){const sp=svv(j,'cells')-(j.pris||0);if(sp<=0)continue;const m=Math.min(sp,v.pris);j.pris=(j.pris||0)+m;v.pris-=m;if(!v.pris)break}if(v.pris)v.pris=Math.max(0,v.pris-Math.max(0.1,v.pris/45));if((v.pris||0)>=svv(v,'cells'))full=true;
    if(v.conn&&this.day%20===v.id%20&&(v.out||0)<svv(v,'fleet')/2&&!this.calls.some(c=>c.kind==='patrol'&&c.from===v.id)){const R=svv(v,'rad'),c=[...this.net.segs.values()].filter(g=>!g.locked&&!RT[g.type].ped&&!RT[g.type].hw&&this.conn.has(g.id)&&Math.hypot(g.poly[0].x-v.x,g.poly[0].z-v.z)<R);if(c.length){const g=c[Math.floor(Math.random()*c.length)];this.calls.push({kind:'patrol',seg:g.id,day:this.day,veh:0,from:v.id})}}}
   if(v.type==='jail'&&v.pris)v.pris=Math.max(0,v.pris-Math.max(0.2,v.pris/90));
   if(v.empty){if(v.type==='dump'){v.fill=Math.max(0,(v.fill||0)-svv(v,'store')*0.02);if(!v.fill)v.empty=0}else if(v.type==='cem'){v.used=Math.max(0,(v.used||0)-svv(v,'cap')*0.03);if(!v.used)v.empty=0}else v.empty=0}}
  this.noJail=full;
  // 消防直升机：不走路，直接飞过去
  const helis=S.filter(v=>v.type==='heli'&&v.conn);
  for(const c of this.calls){if(c.kind!=='fire')continue;const b=this.bld.get(c.bld);if(!b)continue;
   if(c.heli){if(this.day>=c.eta){b.fire=0;c.done=1;const h=this.svc.get(c.heli);if(h)h.hout=Math.max(0,(h.hout||1)-1);c.heli=0}continue}
   if(c.veh&&this.day-c.day<3)continue;let best=null,bd=Infinity;for(const h of helis){if((h.hout||0)>=svv(h,'fleet'))continue;const d=Math.hypot(h.x-b.x,h.z-b.z);if(d<=svv(h,'rad')&&d<bd){bd=d;best=h}}
   if(best){best.hout=(best.hout||0)+1;c.veh=1;c.heli=best.id;c.eta=this.day+2+Math.round(bd/400);(this.flights||(this.flights=[])).push({from:best.id,x:b.x,z:b.z,t0:this.day,t1:c.eta})}}
  if(this.flights)this.flights=this.flights.filter(f=>this.day<=2*f.t1-f.t0+1);
  this.calls=this.calls.filter(c=>!(c.kind==='fire'&&c.done))}
 patrolAt(g){for(const b of this.bld.values())if(distPoly(b,g.poly).d<120)b.pat=this.day}
 call(kind,b){this.calls.push({kind,bld:b.id,day:this.day,veh:0})}
 killOne(b){for(const c of this.cit.values())if(c.home===b.id){this.cit.delete(c.id);this.yr.deaths++;b.dead=(b.dead||0)+1;if(b.dead===1)this.call('hearse',b);return}}
 /* 一生：每年长一岁；老人会去世，要灵车接走 */
 life(){if(this.day%360===0){for(const c of this.cit.values()){c.age++;if(c.age===18){const h=this.bld.get(c.home),v=h&&h.cv||{};c.edu=v.edu?(v.uni&&v.hs?3:v.hs?2:1):0}}this.lastYr=this.yr;this.yr={births:0,deaths:0,crimes:0}}
  for(const c of this.cit.values()){if(c.age<70)continue;if(Math.random()<0.000025*(c.age-69)*(((this.bld.get(c.home)||{}).cv||{}).elder?0.6:1)*clamp(1.9-((this.bld.get(c.home)||{}).hp??65)*.013,.6,1.9)*(this.monC&&this.monC.medcen?0.5:1)){const b=this.bld.get(c.home);this.cit.delete(c.id);this.yr.deaths++;if(b){b.dead=(b.dead||0)+1;if(b.dead===1)this.call('hearse',b)}}}
  const onW=this.onWay();for(const b of this.bld.values())if(b.dead){if(onW.has('hearse|'+b.id))continue;b.deadT=(b.deadT||0)+1;if(b.deadT>150)b.bad+=1}else b.deadT=0}
 gapFor(seg){const net=this.net,g=net.segs.get(seg);if(!g)return null;const comp=new Set(),st=[g.a];comp.add(g.a);while(st.length){const id=st.pop();for(const sid of net.nodes.get(id).segs){const s=net.segs.get(sid);if(RT[s.type].ped)continue;const o=s.a===id?s.b:s.a;if(!comp.has(o)){comp.add(o);st.push(o)}}}
  const main=new Set();for(const sid of this.conn){const s=net.segs.get(sid);if(s){main.add(s.a);main.add(s.b)}}let best=null,bd=Infinity;
  for(const a of comp){const A=net.nodes.get(a);for(const b of main){const B=net.nodes.get(b);const d=Math.hypot(A.x-B.x,A.z-B.z);if(d<bd){bd=d;best={a:{x:A.x,z:A.z},b:{x:B.x,z:B.z},d}}}}return best}
 addProp(t,p){const P=PROPS[t];if(!P)return{ok:false,reason:'?'};if(lowWet(p.x,p.z,-0.8))return{ok:false,reason:'不能放在水里'};if(this.net.pick(p,1))return{ok:false,reason:'不能放在路上'};for(const s of this.svc.values())if(inRect(p,s,0))return{ok:false,reason:'这里有设施'};for(const b of this.bld.values())if(inRect(p,b,0))return{ok:false,reason:'这里有建筑'};for(const q of this.props)if(Math.hypot(q.x-p.x,q.z-p.z)<(t==='tree'?3.5:2.5))return{ok:false,reason:'太挤了'};
  const q={t,x:p.x,z:p.z,a:Math.random()*6.28};this.props.push(q);this.money-=P.cost;return{ok:true,q}}
 /* 附近的摆设：按 60 米一格记着，东西多了也不慢 */
 propNear(p,r){const L=this.props;if(L.length<200)return L;let G=this._pg;if(!G||G.L!==L||G.n!==L.length||G.v!==this._pv){G=this._pg={L,n:L.length,v:this._pv,m:new Map()};for(const q of L){const k=Math.floor(q.x/60)*4096+Math.floor(q.z/60);(G.m.get(k)||G.m.set(k,[]).get(k)).push(q)}}const o=[];for(let i=Math.floor((p.x-r)/60);i<=Math.floor((p.x+r)/60);i++)for(let j=Math.floor((p.z-r)/60);j<=Math.floor((p.z+r)/60);j++){const a=G.m.get(i*4096+j);if(a)for(const q of a)o.push(q)}return o}
 /* 工具放东西：fr=1 不受限制。放不下就返回原因 */
 putProp(t,x,z,a,sc,fr){const P=PROPS[t],p={x,z};if(!P)return'没有这样东西';if(this.props.length>=8000)return'摆设太多了，最多 8000 个';if(!this.net.inBounds(p))return'出了你的地';if(!fr){if(lowWet(x,z,-.8))return'在水里';const X=this.net.X;if(X)for(const r of X.all()){if(x<r.bb[0]||x>r.bb[1]||z<r.bb[2]||z>r.bb[3])continue;const y=XR.proj(r,p);if(y&&!y.end&&y.d<r.n*XR.LW/2+.3&&Math.abs((XR.at(r,y.s).h||0)-height(x,z))<3)return'在车道上'}if(this.inSvc(p,-.5))return'这里有设施';for(const c of this.bld.values())if(Math.abs(c.x-x)<60&&Math.abs(c.z-z)<60&&inRect(p,c,-.3))return'这里有房子'}for(const q of this.propNear(p,3))if(Math.hypot(q.x-x,q.z-z)<(fr?.6:P.tree?2.5:1.2))return'太挤了';const q={t,x,z,a:a??Math.random()*6.28};if(sc&&sc!==1)q.s=clamp(sc,.3,4);this.props.push(q);this.money-=P.cost;return null}
 /* 把楼或设施挪到新地方。返回原因就是没挪成；fr=1 不受限制 */
 canPut(o,x,z,ang,fr){const b={...o,x,z,ang};if(!this.net.inBounds(b))return'出了你的地';if(fr)return null;const svc=!!o.type,T=svc?SV[o.type]:{};const pp=rectPts(b);for(const p of pp){if(!this.net.inBounds(p))return'出了你的地';if(!needWater(T)&&lowWet(p.x,p.z))return'在水里';if(!this.roadClear(p,-.8))return'压到路了';if(!needWater(T)&&steepAt(p.x,p.z))return'这里地太陡'}if(!this.nearSeg(b,50,true))return'离路太远，要挨着路';for(const v of this.svc.values())if(v.id!==o.id&&rectHit(v,b))return'碰到'+(SV[v.type]||{}).n;for(const v of this.bld.values())if(v.id!==o.id&&rectHit(v,b))return'碰到别的房子';return null}
 moveTo(o,x,z,ang,fr){const w=this.canPut(o,x,z,ang,fr);if(w)return w;const bad=fr&&this.canPut(o,x,z,ang,0);o.x=x;o.z=z;o.ang=ang;delete o.y;delete o.y1;if(bad||o.bb)o.fx=1;else delete o.fx;this.seat(o);const ns=this.nearSeg(o,60,true);o.seg=ns?ns.s.id:0;return null}
 propAt(p,r){let best=-1,bd=r||4;this.props.forEach((q,i)=>{const d=Math.hypot(q.x-p.x,q.z-p.z);if(d<bd){bd=d;best=i}});return best}
 /* 地形：抬高、降低、铲平；路和建筑底下不动 */
 /* 跟天际线一样：改地形要花钱，按挖/填的土方算（每立方米 0.3 元） */
 terraform(p,r,mode,amt,target,sl){const near=(x,z)=>{if(this.net.pick({x,z},6))return true;for(const s of this.svc.values())if(inRect({x,z},s,4))return true;for(const b of this.bld.values())if(inRect({x,z},b,3))return true;return false};let n=0;this.tVol=0;
  /* 斜坡：从起点到终点拉一条直直的坡，宽度是笔刷大小 */
  let bx0=p.x-r,bx1=p.x+r,bz0=p.z-r,bz1=p.z+r;if(mode==='slope'&&sl){bx0=Math.min(sl.a.x,sl.b.x)-r;bx1=Math.max(sl.a.x,sl.b.x)+r;bz0=Math.min(sl.a.z,sl.b.z)-r;bz1=Math.max(sl.a.z,sl.b.z)+r}
  const i0=Math.floor(bx0/10),i1=Math.ceil(bx1/10),j0=Math.floor(bz0/10),j1=Math.ceil(bz1/10);
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const x=i*10,z=j*10;let d=Math.hypot(x-p.x,z-p.z),st=0;if(mode==='slope'&&sl){const ux=sl.b.x-sl.a.x,uz=sl.b.z-sl.a.z,L2=ux*ux+uz*uz||1;st=clamp(((x-sl.a.x)*ux+(z-sl.a.z)*uz)/L2,0,1);d=Math.hypot(x-(sl.a.x+ux*st),z-(sl.a.z+uz*st))}if(d>r||Math.abs(x)>2500||Math.abs(z)>2500||near(x,z))continue;const f=1-d/r,k=tk(i,j),cur=TERR.get(k)||0,bh=baseH(x,z);let nv=cur;
   if(mode==='up')nv=Math.min(60-bh,cur+amt*f);else if(mode==='down')nv=Math.max(-8-bh,cur-amt*f);else if(mode==='flat')nv=cur+((target-bh)-cur)*Math.min(1,f*0.6);else if(mode==='reset')nv=cur*(1-Math.min(1,f*0.6));
   else if(mode==='soft'){/* 抹平：往四周的平均高度靠，尖的地方变圆 */const av=(height(x-10,z)+height(x+10,z)+height(x,z-10)+height(x,z+10))/4;nv=cur+(av-(bh+cur))*Math.min(1,f*0.5*amt)}
   else if(mode==='slope'&&sl){const want=sl.ha+(sl.hb-sl.ha)*st,w=d<=r*0.6?1:1-(d-r*0.6)/(r*0.4);nv=cur+((want-bh)-cur)*clamp(w,0,1)}
   nv=clamp(nv,-8-bh-30,60-bh);this.tVol+=Math.abs(nv-cur)*100;
   if(Math.abs(nv)<0.02)TERR.delete(k);else TERR.set(k,nv);if(nv!==cur)n++}return n}
 /* ---------- 大家互相影响：每栋楼的健康和心情 ---------- */
 /* 小城要求低，人口到 1500 以后样样都要有 */
 want(){return clamp(((this.peak||0)-200)/1300,0,1)}
 parkN(b){let n=0;for(const v of this.svc.values()){const T=SV[v.type];if(T.park&&v.conn&&!v.off&&Math.hypot(v.x-b.x,v.z-b.z)<T.park)n++}return n}
 /* 看得见水、看得见山的地方住着舒服（地图不同，好地段就不同） */
 viewOf(b){if(b.vw!=null)return b.vw;let w=0;const h=height(b.x,b.z);for(let a=0;a<8&&w<2;a++){const an=a*Math.PI/4,c=Math.cos(an),s=Math.sin(an);if(lowWet(b.x+c*70,b.z+s*70,-.3))w=2;else if(height(b.x+c*150,b.z+s*150)>h+22)w=1}return b.vw=w}
 healthOf(b){const c=b.cv||{},g=this.want();return clamp(62+(c.health?28:-26*g)+Math.min(6,this.parkN(b)*3)+(c.child?3:0)+(c.elder?2:0)+(this.pol.nosmoke?5:0)-this.pollAt(b)*38-this.noiseAt(b)*8-(this.wpoll?36:0)-((b.trash||0)>90?10:0)-(b.dead?8:0)-(b.sick?6:0)-(b.ht===0?8:0),0,100)}
 moodParts(b){const c=b.cv||{},g=this.want(),s=this.st,P=[],a=(k,n,v)=>{if(Math.abs(v)>=.004)P.push([k,n,v])},hp=b.hp??this.healthOf(b),pk=this.parkN(b),un=s.unemp||0,T=this.tax,tk=((T.rl??T.R)+(T.rh??T.R))/2;
  a('edu',c.edu?(c.hs?(c.uni?'小学、中学、大学都能上':'能上小学和中学'):'有小学'):'孩子没学上',c.edu?.05+(c.hs?.03:0)+(c.uni?.02:0):-.1*g);
  a('health',hp>=60?'身体健康':'身体不好',(hp-60)*(hp<60?.006:.0035));
  a('police',c.police?'有警察':'没有警察',c.police?.05:-.06*g);if(b.crime||(b.crimeH||0)>0)a('crime','附近有犯罪',-(b.crime?.06:0)-Math.min(.12,(b.crimeH||0)*.04));
  a('fire',c.fire?'有消防':'没有消防',c.fire?.04:-.05*g);
  a('death',c.death?'有殡葬':'没有墓地',c.death?.02:-.03*g);if(b.dead)a('dead','逝者没人接走',-.1);
  a('park',pk?'附近有公园':'没地方休闲',pk?Math.min(.1,.05+.025*(pk-1)):-.05*g);if(c.child||c.elder)a('care','老人孩子有人照顾',(c.child?.025:0)+(c.elder?.025:0));
  a('poll','空气污染',-this.pollAt(b)*.2);a('noise','太吵',-this.noiseAt(b)*.1);if(this.wpoll)a('wpol','水不干净',-.08);
  if((b.trash||0)>90)a('garb','垃圾没人收',-.1);if((b.mail||0)>60)a('mail','信件没人送',-.04);
  {const w=this.viewOf(b);if(w)a('view',w>1?'住在水边':'有山景',w>1?.04:.03)}a('land','地段',(clamp(this.landValue(b),0,100)-50)*.0015);if(un>8)a('job','工作难找',-Math.min(.12,(un-8)*.008));if(this.penR)a('jam','路上太堵',-Math.min(.12,this.penR*.25));if(Math.abs(tk-9)>.5)a('tax',tk>9?'税太高':'税低',clamp((9-tk)*.015,-.15,.06));
  if(this.monC&&this.monC.eden)a('eden','伊甸园',.08);if(!b.pw||!b.wt)a('pw','停水停电',-.3);return P}
 happyOf(b){let v=.55;for(const p of this.moodParts(b))v+=p[2];return clamp(v,0,1)}
 /* 学历、健康、治安影响一家店、一个厂、一间办公室的产出 */
 prodOf(b){const k=ZT[b.zn].k,e=b.eduW||0,hp=this.st.hp??70;return(.8+.0028*hp)*(k==='O'?.65+.6*e:k==='I'?.85+.3*e:.9+.2*e)*(1-Math.min(.3,(b.crimeH||0)*.08))}
 /* 每月结算：健康慢慢变，心情差的住户一点点搬走，心情好了再搬回来 */
 lives(){const s=this.st,A={};let h=0,n=0,q=0;for(const b of this.bld.values()){if(ZT[b.zn].k!=='R'||b.ab||b.cons>0||b.ruin)continue;const t=this.healthOf(b);b.hp=Math.round((b.hp==null?t:b.hp+(t-b.hp)*.35)*10)/10;
   let v=.55;const w=this.cap0(b);for(const p of this.moodParts(b)){v+=p[2];const o=A[p[0]]||(A[p[0]]={v:0,up:0,dn:0});o.v+=p[2]*w;if(p[2]>0)o.up+=w;else o.dn+=w}v=clamp(v,0,1);b.hy=Math.round(v*100)/100;
   const c0=this.cap(b),oc=b.occ??1,to=v>=.6||(this.peak||0)<300||this.day<(this.mg||0)?1:clamp(.45+v/.6*.55,.45,1);b.occ=Math.round((to<oc?Math.max(to,oc-.05):Math.min(to,oc+.12))*100)/100;const d=c0-this.cap(b);if(d>0){const L=this.lossM||(this.lossM={R:{},J:{}});L.R.mood=(L.R.mood||0)+d}
   h+=v*w;q+=b.hp*w;n+=w}s.happy=n?h/n:0;s.hp=n?Math.round(q/n):70;for(const k in A){A[k].v=Math.round(A[k].v/(n||1)*1000)/1000;A[k].up=Math.round(A[k].up/(n||1)*100);A[k].dn=Math.round(A[k].dn/(n||1)*100)}s.mood=A}
 chirp(t,who){(this.chirps||(this.chirps=[])).unshift({d:this.day,w:who||cname(Math.floor(Math.random()*1e6)+1),t});if(this.chirps.length>40)this.chirps.length=40;this.newChirp=this.chirps[0]}
 chirpTick(){const s=this.st,r=this.risk(),P=[];const T=this.tax,avgT=(T.R+T.C+T.I+T.O)/4;
  for(const[k,o]of Object.entries(r))if(o.b>=2)P.push({noroad:'我家门口的路连不出去，出不了城！',power:'又停电了，冰箱里的东西都坏了……',water:'水龙头里一滴水都没有',sewage:'下水道堵了，臭得不行',workers:'店里招不到人，老板快撑不下去了',crime:'这条街晚上都不敢出门了',flood:'家里进水了，一楼全泡了',garbage:'垃圾堆到门口了，垃圾车什么时候来？',garbcap:'垃圾没地方倒，城里得再建个垃圾场',dead:'邻居家老人走了好几天，灵车还没来',goods:'楼下超市又没货了'}[k]);
  if(this.traffic&&this.traffic.ratio>2.2)P.push('上班路上堵了一个小时，这路该修修了');if(avgT>12)P.push('税这么高，日子没法过了');if(avgT<7)P.push('税这么低，市长真好！');
  if((s.unemp||0)>12)P.push('找了三个月工作都没找到');if(this.burned)P.push('昨天那场火吓死人了，消防局能不能近一点');if(this.cemFull&&this.day-this.cemFull<10)P.push('墓地都满了，人走了都没地方安葬');if(this.dumpFull&&this.day-this.dumpFull<10)P.push('垃圾场满了，垃圾车都不出门了');if(this.hospFull&&this.day-this.hospFull<10)P.push('医院床位满了，看个病还要排队');
  if((s.happy||0)>0.7)P.push('住在这座城市真开心');if(this.lines&&this.lines.size)P.push('坐地铁上班就是快，再也不堵车了');if(this.props&&this.props.length>20)P.push('街上的树越来越多了，空气都好了');
  const lv3=[...this.bld.values()].filter(b=>b.lv>=3).length;if(lv3>10)P.push('我们小区又升级了，房价涨了！');
  if(P.length)this.chirp(P[Math.floor(Math.random()*P.length)])}
 /* 人口增长检查表：每一项都写清楚现在怎么样、卡住了怎么办（给“人口”面板用） */
 growReport(){const st=this.st,R=[],add=(ok,n,v,fix)=>R.push({ok,n,v,fix}),z=this.cells.filter(c=>c.zone&&!c.b);
  const conn=this.cells.some(c=>c.zone&&this.conn.has(c.seg));add(conn,'道路接通城外',conn?'已接通':'分区的路没接到地图边上的城际公路','把路接到城际公路上，外面的人才能搬进来');
  const ps=st.pwS-st.pwU,ws=st.wtS-st.wtU;add(ps>0.6,'电够不够',`发电 ${Math.round(st.pwS||0)} · 用电 ${Math.round(st.pwU||0)} 兆瓦`,'多建电厂；剩余电力至少要 1 兆瓦才会盖新房');
  add(ws>0.6,'水够不够',`供水 ${Math.round(st.wtS||0)} · 用水 ${Math.round(st.wtU||0)}`,'多建水泵站或水塔');
  if((this.peak||0)>=150){add(st.swS-st.swU>0.6,'污水有没有地方排',`处理 ${Math.round(st.swS||0)} · 产生 ${Math.round(st.swU||0)}`,'建污水排放口或净水厂');add(st.gbS-st.gbU>0.6,'垃圾有没有地方放',`处理 ${Math.round(st.gbS||0)} · 产生 ${Math.round(st.gbU||0)}`,'建垃圾填埋场、焚化厂或回收中心')}
  const rz=z.filter(c=>ZT[c.zone].k==='R'&&c.d===1&&this.conn.has(c.seg)).length;add(rz>0,'住宅空地',`还有 ${rz} 块能盖房的住宅空地`,'沿着已接通的路多刷住宅区（低密或高密）');
  const wk=(st.pop||0)*0.6,jobs=(st.jC||0)+(st.jI||0)+(st.jO||0),jobPart=(jobs*1.1+50-wk)/(wk*0.5+50),pen=this.penR||0,T=this.tax,tk=((T.rl??T.R)+(T.rh??T.R))/2,taxP=(tk-9)*0.05;
  add(jobPart>0.05,'工作岗位够不够',`要上班的人 ${fmt0(wk)} · 岗位 ${fmt0(jobs)}`,'人比岗位多，没人愿意搬来：多刷商业、工业、办公区');
  add(pen<0.1,'交通堵不堵',pen<0.01?'不堵':`太堵了，住宅需求被扣掉 ${Math.round(pen*100)}%`,'打开“车流”看哪里红，加宽道路、加红绿灯或立交，多修公交地铁');
  add(taxP<=0.1,'住宅税',`现在 ${tk}%`+(taxP>0?`，需求被扣掉 ${Math.round(taxP*100)}%`:''),'住宅税调回 9% 左右');
  if((st.pop||0)>200&&st.mood){const w=Object.entries(st.mood).filter(([k,o])=>o.v<-.01).sort((a,b)=>a[1].v-b[1].v).slice(0,3).map(([k])=>MOODN[k]);add((this.moodD||0)>-.1,'大家住得开不开心',`幸福度 ${Math.round((st.happy||0)*100)}%`+((this.moodD||0)<0?`，住宅需求被扣掉 ${Math.round(-this.moodD*100)}%`:''),w.length?'最拖后腿的是：'+w.join('、'):'多建学校、医院、公园')}
  add(this.dem.R>0,'住宅需求（汇总）',`${Math.round(this.dem.R*100)}`+(this.dem.R>0?'（有人想搬来）':'（没人想搬来）'),'看上面哪一项打了叉');
  return R}
 growWhy(){const z=this.cells.filter(c=>c.zone&&!c.b);if(!this.cells.some(c=>c.zone))return'nozone';if(!z.length)return'';if(!z.some(c=>this.conn.has(c.seg)))return'noconn';const st=this.st;this.whyAt=null;const unc=f=>{const L=[...this.svc.values()].filter(v=>(SV[v.type][f]||0)>0);if(L.length&&!L.some(v=>v.conn)){this.whyAt=this.gapFor(L[0].seg);return true}return false};if(!(st.pwS>0))return unc('power')?'pwconn':'nopower';if(st.pwS-st.pwU<=0.6)return'power';if(!(st.wtS>0))return unc('water')?'wtconn':'nowater';if(st.wtS-st.wtU<=0.6)return'water';if((this.peak||0)>=150){if(!(st.swS-st.swU>0.6))return'sewage';if(!(st.gbS-st.gbU>0.6))return'garb'}const rz=z.filter(c=>ZT[c.zone].k==='R'&&this.conn.has(c.seg));if(!rz.length)return this.cells.some(c=>ZT[c.zone]&&ZT[c.zone].k==='R')?'rfull':'noR';if(!rz.some(c=>c.d===1))return'rdeep';if(this.dem.R<=0){if((this.moodD||0)<-.25)return'mood';if((this.penR||0)>0.15&&(this.jobGap||0)<=60)return'traffic';return(this.jobGap||0)>0&&!(this.jobFree.C+this.jobFree.I+this.jobFree.O)?'nojobzone':'demR'}return''}
 onWay(){const s=new Set();for(const c of this.calls)if(c.veh)s.add(c.kind+'|'+c.bld);return s}
 /* ---------- 市民：每个居民都有名字、年龄、家和工作 ---------- */
 syncCit(){const C=this.cit,homes=new Map();
  for(const c of C.values()){const b=this.bld.get(c.home);if(!b||ZT[b.zn].k!=='R'){C.delete(c.id);continue}(homes.get(b.id)||homes.set(b.id,[]).get(b.id)).push(c)}
  for(const b of this.bld.values()){if(ZT[b.zn].k!=='R')continue;const want=this.cap(b),have=homes.get(b.id)||[];
   if(have.length>want){for(const c of have.slice(want))C.delete(c.id)}
   else for(let k=have.length;k<want;k++){const id=this.cid++,r=hash01(id*3.7);let age=r<0.18?Math.floor(r/0.18*18):r<0.86?18+Math.floor((r-0.18)/0.68*47):65+Math.floor((r-0.86)/0.14*25);if(this.day>0&&have.length+k>=2&&Math.random()<((b.cv||{}).child?0.16:0.08)){age=0;this.yr.births++}const cv=b.cv||{},edu=age<18?0:cv.edu?(cv.uni&&cv.hs?3:cv.hs?2:1):hash01(id*9.1)<0.4?1:0;C.set(id,{id,home:b.id,age,job:0,edu})}}
  const slots=new Map();for(const b of this.bld.values()){if(ZT[b.zn].k==='R'||b.ab)continue;slots.set(b.id,{b,left:this.cap(b)})}
  for(const v of this.svc.values()){const n=v.conn?staffOf(v):0;v.staffN=n;if(n)slots.set('S'+v.id,{b:v,left:n,svc:1})}
  for(const c of C.values())if(c.job){const sl=slots.get(c.job);if(!sl||sl.left<=0||c.age<18||c.age>=65)c.job=0;else sl.left--}
  const open=[...slots.values()].filter(x=>x.left>0);let adults=0,emp=0,kids=0,stu=0,old=0;const W=[],A=[];
  for(const c of C.values()){A.push(c.id);if(c.age<18){kids++;const h=this.bld.get(c.home);if(h.cv&&h.cv.edu)stu++;continue}if(c.age>=65){old++;continue}adults++;
   if(!c.job&&open.length){const h=this.bld.get(c.home);let best=null,bd=Infinity;for(let t=0;t<6;t++){const sl=open[Math.floor(Math.random()*open.length)];if(sl.left<=0||(sl.b.zn==='o'&&!(c.edu>=1)))continue;const d=Math.hypot(sl.b.x-h.x,sl.b.z-h.z);if(d<bd){bd=d;best=sl}}
    if(best){c.job=best.svc?'S'+best.b.id:best.b.id;best.left--;if(best.left<=0)open.splice(open.indexOf(best),1)}}
   if(c.job){emp++;W.push(c.id)}}
  /* 新开的单位一个人都招不到：从人多的地方分几个过来，每天几个，慢慢就满了 */{const T=[...slots.values()].filter(s=>s.left>0&&s.b.zn!=='o'),cap=s=>s.svc?s.b.staffN:this.cap(s.b),fr=s=>1-s.left/Math.max(1,cap(s));let all=0,has=0;for(const s of slots.values()){all+=cap(s);has+=cap(s)-s.left}const av=all?has/all:0,low=T.filter(s=>s.svc&&fr(s)<av*.6).sort((a,b)=>fr(a)-fr(b));if(low.length){let n=Math.max(4,Math.round(emp*.02)),i=0;for(const c of C.values()){if(!n||!low.length)break;if(!c.job||hash01(c.id*1.3+this.day)>.3)continue;const s=slots.get(c.job);if(!s||s.svc||fr(s)<=av*.8)continue;const q=low[i++%low.length];s.left++;q.left--;c.job='S'+q.b.id;n--;if(fr(q)>=av*.8)low.splice(low.indexOf(q),1)}}}
  for(const sl of slots.values())sl.b.wk=(sl.svc?sl.b.staffN:this.cap(sl.b))-sl.left;
  /* 设施效率：城市还小（没到 300 人）时照常运转，免得一开始没人上班就什么都转不起来 */
  const small=(this.peak||0)<300;for(const v of this.svc.values()){const n=v.staffN||0,sd=SV[v.type]||{},util=!!(sd.power||sd.water||sd.sewage||sd.garbage);/* 水电污水垃圾：基础设施不受招工影响，免得城边的水泵电厂招不到人把整座城卡死 */v.eff=!n||small||util?1:+(0.25+0.75*Math.min(1,(v.wk||0)/n)).toFixed(2)}
  {const E=new Map(),add=(id,c)=>{let o=E.get(id);if(!o)E.set(id,o=[0,0,0,0]);o[0]++;if(c.edu>=1)o[1]++;if(c.edu>=3)o[2]++;if(c.edu>=2)o[3]++};for(const c of C.values()){if(c.age<18)continue;add('h'+c.home,c);if(c.job)add('w'+c.job,c)}
   for(const b of this.bld.values()){const h=E.get('h'+b.id),w=E.get('w'+b.id);b.eduR=h?h[1]/h[0]:0;b.eduR2=h?h[2]/h[0]:0;b.eduRh=h?h[3]/h[0]:0;b.eduW=w?w[1]/w[0]:0;b.eduW2=w?w[2]/w[0]:0}}
  let ed=0,eh=0,eu=0;for(const c of C.values())if(c.age>=18){if(c.edu)ed++;if(c.edu>=2)eh++;if(c.edu>=3)eu++}this.st.eduH=adults+old?Math.round(eh/(adults+old)*100):0;this.st.eduU=adults+old?Math.round(eu/(adults+old)*100):0;this.workers=W;this.citArr=A;Object.assign(this.st,{adults,emp,kids,stu,old,edu:adults+old?Math.round(ed/(adults+old)*100):0,unemp:adults?Math.round((adults-emp)/adults*100):0})}
 /* ---------- 片区和政策 ---------- */
 dkey(p){return Math.floor(p.x/24)+','+Math.floor(p.z/24)}
 distOf(p){if(!this.dgrid.size)return null;const id=this.dgrid.get(this.dkey(p));return id?this.dists.get(id):null}
 dpol(b,k){const d=this.distOf(b);return!!(d&&d.pol[k])}
 dspec(b,k){const d=this.distOf(b);return d&&d.spec?d.spec[k]||'':''}
 newDist(){const PAL=['#ff8a5b','#5bc0ff','#c77dff','#ffd166','#06d6a0','#ef476f','#8ecae6','#b5e48c'],id=this.bid++,n=this.dists.size+1;const d={id,name:'第'+'一二三四五六七八九十'.charAt((n-1)%10)+'区',color:PAL[(n-1)%PAL.length],pol:{}};this.dists.set(id,d);return d}
 paintDist(p,r,id){let n=0;const g=Math.ceil(r/24);const cx=Math.floor(p.x/24),cz=Math.floor(p.z/24);for(let a=-g;a<=g;a++)for(let b=-g;b<=g;b++){const x=(cx+a)*24+12,z=(cz+b)*24+12;if(Math.hypot(x-p.x,z-p.z)>r)continue;const k=(cx+a)+','+(cz+b);if(id){if(this.dgrid.get(k)!==id){this.dgrid.set(k,id);n++}}else if(this.dgrid.delete(k))n++}
  for(const d of[...this.dists.values()])if(![...this.dgrid.values()].includes(d.id))this.dists.delete(d.id);return n}
 /* 污染、噪音（给信息图层和地价用） */
 /* 按 50 米一格记下楼在哪，找附近的楼不用把全城翻一遍 */
 near(b,r){const B=this.bld;let g=this._ng;if(!g||g.B!==B||g.n!==B.size||g.id!==this.bid||g.day!==this.day){g=this._ng={B,n:B.size,id:this.bid,day:this.day,G:new Map()};for(const o of B.values()){const k=Math.floor(o.x/50)*4096+Math.floor(o.z/50),a=g.G.get(k);if(a)a.push(o);else g.G.set(k,[o])}}
  const R=[],x0=Math.floor((b.x-r)/50),x1=Math.floor((b.x+r)/50),z0=Math.floor((b.z-r)/50),z1=Math.floor((b.z+r)/50);for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const a=g.G.get(x*4096+z);if(a)for(const o of a)R.push(o)}return R}
 /* 每月盘点时，同一栋楼的污染、噪音、地价只算一次 */
 memo(k,b,f){const M=this._mm;if(!M)return f.call(this,b);let v=M[k].get(b);if(v===undefined)M[k].set(b,v=f.call(this,b));return v}
 pollAt(b){return this.memo('p',b,this.pollAt0)}
 pollAt0(b){let v=0;for(const o of this.near(b,120)){if(o.zn!=='i'||o===b)continue;const d=Math.hypot(o.x-b.x,o.z-b.z);if(d<120)v+=o.lv*(1-d/120)*(o.sp==='oil'||o.sp==='ore'?1.5:1)}
  for(const s of this.svc.values()){const d=Math.hypot(s.x-b.x,s.z-b.z);if(s.type==='coal'&&d<300)v+=6*(1-d/300);if(s.type==='oil'&&d<220)v+=3.5*(1-d/220);if(s.type==='dump'&&d<200)v+=4*(1-d/200);if(s.type==='sewer'&&d<120)v+=2*(1-d/120);if(s.type==='incin'&&d<320)v+=7*(1-d/320);if(s.type==='recyc'&&d<100)v+=1*(1-d/100);if((s.type==='refine'||s.type==='smelter')&&d<200)v+=4*(1-d/200);if(s.type==='cargoair'&&d<300)v+=1}return clamp(v/8*this.treeF(b)*(this.monC&&this.monC.eden?0.6:1),0,1)}
 treeF(b){if(!this.props||!this.props.length)return 1;let n=0;for(const q of this.propNear(b,50))if((PROPS[q.t]||{}).tree&&Math.abs(q.x-b.x)<50&&Math.abs(q.z-b.z)<50)n++;return Math.max(0.5,1-n*0.05)}
 noiseAt(b){return this.memo('n',b,this.noiseAt0)}
 noiseAt0(b){let v=0;const evk=this.pol&&this.pol.ev?0.6:1;{const d=this.distOf(b);if(d&&d.area==='ped'&&d.lvl)v-=1.5}const h=this.nearSeg(b,70,false);if(h){const t=h.s.type;v+=evk*(h.s.st&1?0.3:1)*(RT[t].hw?4*(1-h.d/70):/^(avenue|smallM|bigM)$/.test(t)?1.2*(1-h.d/40):RT[t].lanes>=4?2*(1-h.d/40):0.5*(1-h.d/20))}
  for(const o of this.near(b,50)){if(o===b)continue;const d=Math.hypot(o.x-b.x,o.z-b.z);if(d<50&&(ZT[o.zn].k==='C'||o.zn==='i'))v+=0.6*(1-d/50)*(this.dspec(o,'C')==='leisure'?2:1)}for(const s of this.svc.values()){const d=Math.hypot(s.x-b.x,s.z-b.z);if(s.type==='stadium'&&d<220)v+=3;if(s.type==='airport'&&d<500)v+=5*(1-d/500)}return clamp(v/6*this.treeF(b),0,1)}
 /* 水每秒跟城市打一次交道：污水口往水里排污水、水泵看抽上来的水干不干净、房子被水淹、海啸和洪水的水位 */
 waterTick(dt){const W=WAT;if(!W.on||dt<=0)return;this._wt=(this._wt||0)+dt;
  /* 海啸：海面先涨到 8 米再退回去，水自己冲上岸 */
  if(this.tsu){const T=this.tsu;T.t+=dt;const u=T.t/T.len;W.surge=u<0.3?T.peak*Math.sin(u/0.3*Math.PI/2):u<1?T.peak*(1-(u-0.3)/0.7):0;if(u>=1){W.surge=0;this.tsu=null}}
  /* 洪水（暴雨）：河里不停加水，大坝挡得住 */
  if(this.fld){const F=this.fld;F.t+=dt;if(F.t<F.len)for(let k=0;k<W.RIV.length;k++)if(W.RIV[k]>=0&&!W.SEA[k])W.D[k]+=0.012*dt;else if(F.t>=F.len)this.fld=null}
  if(this._wt<1)return;const sec=this._wt;this._wt=0;
  /* 大坝：量一下坝两边的水位差（上游比下游高多少） */
  for(const v of this.svc.values())if(v.type==='dam'&&v.a&&v.crest==null){const dx=v.b.x-v.a.x,dz=v.b.z-v.a.z,L=Math.hypot(dx,dz)||1,nx=-dz/L,nz=dx/L;let s1=-1e9,s2=-1e9;for(const f of[0.3,0.5,0.7]){const mx=v.a.x+dx*f,mz=v.a.z+dz*f;const a1=W.idx(mx+nx*30,mz+nz*30),a2=W.idx(mx-nx*30,mz-nz*30);if(a1>=0&&W.D[a1]>0.2)s1=Math.max(s1,W.G[a1]+W.D[a1]);if(a2>=0&&W.D[a2]>0.2)s2=Math.max(s2,W.G[a2]+W.D[a2])}v.head=s1>-1e8&&s2>-1e8?+Math.abs(s1-s2).toFixed(2):0}
  /* 污水排放口：排出的污水跟着水流往下游漂；净水厂排的是干净水 */
  for(const v of this.svc.values()){if(!v.conn)continue;if(v.type==='sewer'||v.type==='wtreat'){const k=W.wetNear(v.x,v.z,GEN?150:60);if(k<0){v.dry=1;continue}v.dry=0;const u=Math.min(1,(this.st.swU||0)/Math.max(1,this.st.swS||1));W.D[k]+=0.01*sec;if(v.type==='sewer')W.P[k]=Math.min(5,W.P[k]+0.25*u*sec)}}
  /* 水泵：抽上来的水被污染了，全城的水都脏（会有人生病） */
  let poll=false;for(const v of this.svc.values())if((v.type==='pump'||(SV[v.type]&&SV[v.type].water&&!SV[v.type].inland))&&v.conn){const k=W.wetNear(v.x,v.z,GEN?150:60);v.dry=k<0?1:0;/* 污水口就在旁边（130 米内）：水会打转，上游也躲不开 */const by=k>=0&&(this.st.pop||0)>30&&[...this.svc.values()].some(o=>o.type==='sewer'&&o.conn&&!o.dry&&(q=>q>=0&&Math.hypot(W.cx(q%WN)-W.cx(k%WN),W.cx(Math.floor(q/WN))-W.cx(Math.floor(k/WN)))<130)(W.wetNear(o.x,o.z,GEN?150:60)));if(k>=0&&(by||W.pol(W.cx(k%WN),W.cx(Math.floor(k/WN)),40)>0.12)){poll=true;v.dirty=1}else v.dirty=0}if(poll&&!this.wpoll&&(this.st.pop||0)>30&&this.day>(this._wpD||-99)+60){this._wpD=this.day;(this.alertQ||(this.alertQ=[])).push({k:'wp',t:'自来水被污水弄脏了',d:'水泵抽上来的是污水口排出来的脏水。喝了脏水的人会生病，生病的人多了，救护车和医院就忙不过来，来不及治的会去世，剩下的人会搬走。把水泵挪到污水口的上游，或者把污水排放口换成净水厂。'});this.chirp&&this.chirp('自来水一股怪味，全家都拉肚子了……')}this.wpoll=poll;
  /* 被水淹的房子：不能住人上班；淹太久（30 天）就废弃。海啸冲到 1.5 米以上直接冲毁 */
  for(const b of this.bld.values()){const d=W.depth(b.x,b.z);if(d>0.35){if(!b.flood){b.flood=1;b.floodD=this.day;this.chirp&&Math.random()<0.2&&this.chirp('家里进水了，一楼全泡了……')}if(this.tsu&&d>1.5&&!b.ab){this.lose('disaster',b);b.ab=1;b.ruin=1;b.fire=0;b.abD=this.day-45}else if(this.day-b.floodD>30&&!b.ab){this.lose('disaster',b);b.ab=1;b.bad=60}}else if(b.flood){b.flood=0}}}
 /* 灾害：地震、龙卷风、洪水 */
 disaster(kind,at){const R=[...this.bld.values()];if(!R.length)return null;let c=at||R[Math.floor(Math.random()*R.length)];let hit=0,saved=0;const warn=['quake','tsunami','meteor','tornado','sinkhole'].includes(kind)&&this.hasSvc('warn'),dru=this.hasSvc('dru');
  const kill=b=>{if(warn&&b.cv&&b.cv.shelter)saved+=this.cap(b);else this.lose('disaster',b);b.ab=1;b.ruin=1;b.fire=0;b.abD=this.day-(dru?95:45);hit++};
  if(kind==='quake'){for(const b of R)if(Math.hypot(b.x-c.x,b.z-c.z)<260&&Math.random()<0.22)kill(b);for(const g of this.net.segs.values())if(!g.locked&&Math.hypot(g.poly[0].x-c.x,g.poly[0].z-c.z)<260)g.cond=Math.min(g.cond??100,30)}
  else if(kind==='tornado'){const an=Math.random()*Math.PI*2,dx=Math.cos(an),dz=Math.sin(an);for(const b of R){const u=(b.x-c.x)*dx+(b.z-c.z)*dz,v=Math.abs(-(b.x-c.x)*dz+(b.z-c.z)*dx);if(Math.abs(u)<350&&v<22)kill(b)}}
  else if(kind==='tsunami'){c={x:coastX(0)-60,z:(Math.random()-0.5)*1600};/* 跟天际线一样：海面真的涨起来，水冲上岸，淹到哪算哪 */this.tsu={t:0,len:90,peak:8};WAT.surge=0}
  else if(kind==='meteor'){for(const b of R)if(Math.hypot(b.x-c.x,b.z-c.z)<90)kill(b);for(const g of[...this.net.segs.values()])if(!g.locked&&g.poly.some(q=>Math.hypot(q.x-c.x,q.z-c.z)<55))this.net.removeSeg(g.id)}
  else if(kind==='sinkhole'){for(const b of R)if(Math.hypot(b.x-c.x,b.z-c.z)<35)kill(b);for(const g of[...this.net.segs.values()])if(!g.locked&&g.poly.some(q=>Math.hypot(q.x-c.x,q.z-c.z)<22))this.net.removeSeg(g.id)}
  else if(kind==='forest'){const F=R.filter(b=>resAt(b.x,b.z)==='forest'||height(b.x,b.z)>1.5);c=F.length?F[Math.floor(Math.random()*F.length)]:c;/* 消防瞭望塔看得到：早发现，烧得少 */const fw=[...this.svc.values()].some(v=>v.type==='firewatch'&&v.conn&&Math.hypot(v.x-c.x,v.z-c.z)<700),pf=fw?0.15:0.5;for(const b of R)if(Math.hypot(b.x-c.x,b.z-c.z)<120&&Math.random()<pf&&!b.fire){b.fire=70;this.call('fire',b);hit++}}
  else if(kind==='lightning'){for(let k=0;k<3;k++){const b=R[Math.floor(Math.random()*R.length)];if(b&&!b.fire){b.fire=70;this.call('fire',b);hit++}}}
  else{/* 洪水：河里的水真的涨上来漫过河岸；地势低的地方先淹，大坝能挡住 */this.fld={t:0,len:60}}
  if(kind==='meteor'||kind==='sinkhole')this.regen();else if(hit)this.occupy();this.event={kind,x:c.x,z:c.z,hit,saved,warn,dru};if(warn&&saved)this.chirp(`预警响了，我们坐撤离大巴躲进了避难所，全家都没事`);return this.event}
 /* 公共设施：贴着最近的道路放 */
 /* 跟天际线一样：火车站贴着自己铺的火车轨道建（车站朝着轨道排开）；附近 150 米内还要有公路让乘客进出 */
 /* 火车站：先放标准大小；轨道弯、地方小就放小一号的 */planRailStn(type,p){let r0=null;for(const k of[1,.7,.45]){const r=this.planRailStn0(type,p,k);if(!r||r.ok)return r;r0=r0||r}return r0}
 planRailStn0(type,p,kz){const T=SV[type],R={ok:false,reason:'',type,cost:T.cost,kill:[]};let best=null;for(const g of this.net.segs.values()){if(!RT[g.type].rail||RT[g.type].metro||g.lv||!g.poly)continue;const bb=g.bb;if(p.x<bb.x0-70||p.x>bb.x1+70||p.z<bb.z0-70||p.z>bb.z1+70)continue;const q=distPoly(p,g.poly);if(q.d<60&&(!best||q.d<best.q.d))best={g,q}}
  if(!best)return null;const g=best.g,c=this.net.curveOf(g),t=(best.q.i+best.q.f)/g.pn,q=Bz.pt(c,t),tg=Bz.tan(c,t),n={x:-tg.z,z:tg.x},side=Math.sign((p.x-q.x)*n.x+(p.z-q.z)*n.z)||1;
  const W=T.w*8*kz,D=T.d*8*kz,off=RT[g.type].w/2+1+D/2,b={type,x:q.x+n.x*side*off,z:q.z+n.z*side*off,ang:Math.atan2(n.x*side,n.z*side),W,D,rail:g.id};R.b=b;
  for(const pt of rectPts(b)){if(!this.net.inBounds(pt)){R.reason='超出可建区域';return R}if(lowWet(pt.x,pt.z)){R.reason='不能建在水上';return R}if(!this.roadClear(pt,0.3)){R.reason='和道路或轨道重叠';return R}}
  {const ns=this.nearSeg(b,150,true);if(!ns){R.reason=T.n+'旁边 150 米内要有公路';return R}b.seg=ns.s.id}
  for(const o of this.svc.values())if(rectHit(o,b)){R.reason='和其他设施重叠';return R}
  R.kill=[...this.bld.values()].filter(o=>rectHit(o,b)).map(o=>o.id);R.ok=true;return R}
 /* 机场零件：不用挨着路，贴着已有的航站楼、跑道、停机坪放，方向自动对齐 */
 planAir(type,p){const T=SV[type],R={ok:false,reason:'',type,cost:T.cost};const c4=[];for(const o of this.svc.values()){if(!AIRP.has(o.type)||o.id===this.relocId)continue;const a=o.aa??o.ang,run=o.type==='arun'&&Math.abs(Math.sin(o.ang-a))>.5,ow=(run?o.D:o.W)/2,od=(run?o.W:o.D)/2,c=Math.cos(a),sn=Math.sin(a),dx=p.x-o.x,dz=p.z-o.z,u=dx*c-dz*sn,v=dx*sn+dz*c,du=Math.abs(u)-ow,dv=Math.abs(v)-od,d=Math.hypot(Math.max(0,du),Math.max(0,dv));if(d<150)c4.push({o,a,ow,od,c,sn,u,v,du,dv,d})}
  if(!c4.length)return null;c4.sort((x,y)=>x.d-y.d);
  /* 每一块旁边能放的位置都列出来，离手指最近的先试；对得整整齐齐的优先。挡着了就自己往旁边让 */
  const run=type==='arun',W=T.w*8,D=T.d*8,nw=(run?D:W)/2,nd=(run?W:D)/2,L=[];for(const q of c4.slice(0,10)){const put=(u,v,al)=>{const x=q.o.x+u*q.c+v*q.sn,z=q.o.z-u*q.sn+v*q.c,d=Math.hypot(x-p.x,z-p.z);if(d<280)L.push({q,x,z,k:d-(al?7:0)})};for(const g of[-1,1])for(const sd of[0,1]){const oh=sd?q.od:q.ow,nh=sd?nd:nw,f=g*((sd?q.ow+nw:q.od+nd)+.4),t0=sd?q.v:q.u,mx=oh+nh-12,S=new Map();for(const k of[0,oh-nh,nh-oh])if(Math.abs(k)<=mx)S.set(Math.round(k*10)/10,1);for(let k=Math.max(-mx,Math.round(t0/4)*4-64);k<=Math.min(mx,t0+64);k+=4)if(!S.has(k))S.set(k,0);for(const[t,al]of S)sd?put(f,t,al):put(t,f,al)}}
  L.sort((a,b)=>a.k-b.k);let R0=null,n=0;const SVC=[...this.svc.values()].filter(o=>o.id!==this.relocId&&Math.hypot(o.x-p.x,o.z-p.z)<520);
  for(const{q,x,z}of L){if(n>=260)break;const b={type,x,z,ang:q.a+(run?Math.PI/2:0),W,D,aa:q.a,air:q.o.id,seg:q.o.seg,y1:q.o.y},r={...R,b};let why='';
    if(SVC.some(o=>rectHit(o,b)))why='和其他设施重叠';else{n++;for(const pt of finePts(b)){if(!this.net.inBounds(pt)){why='超出可建区域';break}if(lowWet(pt.x,pt.z)){why='不能建在水上';break}if(!this.roadClear(pt,.3)){why='压到路了：往旁边挪一挪';break}if(Math.abs(height(pt.x,pt.z)-(b.y1||0))>14){why='这边地势高低差太大';break}}}
    if(why){r.reason=why;R0=R0||r;continue}r.kill=[...this.bld.values()].filter(o=>rectHit(o,b)).map(o=>o.id);r.ok=true;return r}
  return R0}
 /* 不受限制：手指点哪放哪，只管方向跟机场对齐 */
 airFree(type,p){const T=SV[type];let q=null,d0=600;for(const o of this.svc.values()){if(!AIRP.has(o.type)||o.id===this.relocId)continue;const d=Math.hypot(o.x-p.x,o.z-p.z);if(d<d0){d0=d;q=o}}if(!q)return null;const a=q.aa??q.ang;const b={type,x:p.x,z:p.z,ang:a+(type==='arun'?Math.PI/2:0),W:T.w*8,D:T.d*8,aa:a,air:q.id,seg:q.seg,y1:q.y,fx:1};if(!this.net.inBounds(b))return{ok:false,reason:'出了你的地',type,cost:T.cost};return{ok:true,reason:'',type,cost:T.cost,b,kill:[...this.bld.values()].filter(o=>rectHit(o,b)).map(o=>o.id)}}
 /* 拖着挪机场的零件：到哪都自己贴齐。连着它的别的零件改成跟旁边的算一家 */
 airPlan(o,p,free){const old=this.relocId;this.relocId=o.id;try{const r=this.planAir(o.type,p);if(free&&(!r||!r.ok||Math.hypot(r.b.x-p.x,r.b.z-p.z)>14))return this.airFree(o.type,p)||r;return r||{ok:false,reason:'离机场太远了，要贴着机场放'}}finally{this.relocId=old}}
 airMove(o,r){for(const k of r.kill||[])this.removeBld(k);const b=r.b,kid=[...this.svc.values()].filter(v=>v.air===o.id);if(kid.length&&b.air!=null){const up=kid.some(v=>v.id===b.air)?(o.air??b.air):b.air;for(const v of kid)v.air=v.id===up?(o.air!=null&&o.air!==v.id?o.air:o.id):up}delete o.y;delete o.fx;Object.assign(o,{x:b.x,z:b.z,ang:b.ang,aa:b.aa,air:b.air,seg:b.seg,y1:b.y1});if(b.fx)o.fx=1;this.seat(o)}
 planSvc(type,p){const T=SV[type],R={ok:false,reason:'',type,cost:T.cost};{const lk=this.unlockOK(type);if(lk){R.reason=lk;return R}}if(AIRP.has(type)&&type!=='airport'){const r=this.planAir(type,p);if(r&&(r.ok||type!=='aterm'))return r;if(type!=='aterm'){R.reason='先在路边放一座“航站楼”（或整座机场），再把'+T.n+'贴着它放，不用挨着路';return R}}if(type==='train'||type==='cargost'){const rr=this.planRailStn(type,p);if(rr)return rr}const ns=this.nearSeg(p,50,true);if(!ns){R.reason=T.water||T.sewage?T.n+'要建在挨着路的河边或海边：路还没通到水边的话，先修一条路过去':'要建在道路旁边';return R}
  const s=ns.s,c=this.net.curveOf(s),t=(ns.q.i+ns.q.f)/s.pn,q=Bz.pt(c,t),tg=Bz.tan(c,t),n={x:-tg.z,z:tg.x},side=Math.sign((p.x-q.x)*n.x+(p.z-q.z)*n.z)||1;
  const W=T.w*8,D=T.d*8,off=segHalf(s)+0.6+D/2,b={type,x:q.x+n.x*side*off,z:q.z+n.z*side*off,ang:Math.atan2(n.x*side,n.z*side),W,D};R.b=b;
  const pp=finePts(b);if(needWater(T)&&!T.pier){let w=0;for(const q of pp)if(isWater(q))w++;if(w>pp.length*.45){R.reason='大半都在水里了：往岸上挪一挪，只让背面挨着水';return R}}for(let k=0;k<pp.length;k++){const pt=pp[k];if(!this.net.inBounds(pt)){R.reason='超出可建区域';return R}if(!needWater(T)&&lowWet(pt.x,pt.z)){R.reason='不能建在水上';return R}if(!this.roadClear(pt,0.3)){R.reason='和道路重叠';return R}}
  if(!this.footOK(b)){R.reason=!needWater(T)&&pp.some(pt=>steepAt(pt.x,pt.z))?'这里地太陡了：往平一点的地方挪一挪':'离路太近或压到路了：往旁边挪一点';return R}
  for(const o of this.svc.values())if(o.id!==this.relocId&&rectHit(o,b)){R.reason='和其他设施重叠';return R}
  if(needWater(T)){let w=GEN&&(T.water||T.sewage)&&WAT.wetNear(b.x,b.z,150)>=0;const cc=Math.cos(b.ang),ss=Math.sin(b.ang);const kM=T.port?3:T.fish||T.pier||T.hydro?2:6;for(let k=-1;k<=kM&&!w;k++){let hit=0;for(const u of[-0.4,0,0.4]){const v=0.5+k*6/D,x=b.x+u*W*cc+v*D*ss,z=b.z-u*W*ss+v*D*cc;if(T.port||T.fish?isWater({x,z})&&(!WAT.on||WAT.depth(x,z)>.8):lowWet(x,z,-0.6))hit++}if(hit>=(T.port||T.fish?2:1))w=true}if(!w){R.reason='离水太远：'+T.n+'要建在河边或海边的路旁，背面朝水';return R}}
  R.kill=[...this.bld.values()].filter(o=>rectHit(o,b)).map(o=>o.id);R.ok=true;return R}
 /* 坝高能调：最低河底上 4 米，最高比矮的那边岸高 8 米（会淹上游） */
 damRange(v){const top=Math.min(height(v.a.x,v.a.z),height(v.b.x,v.b.z));return[+(v.bed+4).toFixed(1),+(top+8).toFixed(1),+(top-.5).toFixed(1)]}
 setCrest(v,c){const[a,b]=this.damRange(v);v.crest=+clamp(c,a,Math.max(a,b)).toFixed(1);WAT.wallLine(v.a,v.b,true,v.crest);WAT.damSet([...this.svc.values()])}
 /* 大坝：两岸各点一下，坝身横跨水面 */
 planDam(a,b,ty){ty=ty||'dam';const Q=ty==='quay',T=SV[ty],R={ok:false,reason:'',type:ty,cost:T.cost,kill:[]};{const lk=this.unlockOK(ty);if(lk){R.reason=lk;return R}}const L=Math.hypot(b.x-a.x,b.z-a.z),F=this.fr&&L>8;if(Q)R.cost=Math.round(L*T.cost);
  const bb={type:ty,x:(a.x+b.x)/2,z:(a.z+b.z)/2,ang:Math.atan2(b.x-a.x,b.z-a.z)+Math.PI/2,W:Math.max(16,L),D:Q?4:14,a:{x:a.x,z:a.z},b:{x:b.x,z:b.z}};R.b=bb;
  if(Q){if(L<20){R.reason='太短了：岸墙最短 20 米';return R}if(L>600){R.reason='太长了：一次最长修 600 米';return R}let wet=0,dry=0;const n=Math.ceil(L/5);for(let i=0;i<=n;i++){const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n;if(!this.net.inBounds({x,z})){R.reason='超出可建区域';return R}let w=0;for(const[ox,oz]of[[0,0],[12,0],[-12,0],[0,12],[0,-12]])if(isWater({x:x+ox,z:z+oz}))w=1;w?wet++:dry++}if(!wet){R.reason='要沿着水边修';return R}for(const o of this.svc.values())if(o.type!=='quay'&&rectHit(o,bb)){R.reason='和其他设施重叠';return R}R.kill=[...this.bld.values()].filter(o=>rectHit(o,bb)).map(o=>o.id);R.ok=true;return R}
  if(L<30){if(!F){R.reason='太短了：大坝要从河这边的岸拉到对岸';return R}}if(L>420){if(!F){R.reason='太长了：大坝最长 420 米';return R}}
  if(lowWet(a.x,a.z,-0.6)||lowWet(b.x,b.z,-0.6)){if(!F){R.reason='两头都要点在岸上';return R}}
  let wet=0;const n=Math.ceil(L/5);for(let i=0;i<=n;i++){const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n;if(!this.net.inBounds({x,z})){if(!F){R.reason='超出可建区域';return R}}if(isWater({x,z}))wet++}
  const cross=wet/(n+1)*L;if(cross<20){if(!F){R.reason='要横跨在河上：两头分别点在河的两岸';return R}}bb.cross=Math.round(cross);if(GEN){/* 坝顶比矮的那边岸低半米，水满了从坝顶漫过去，不淹两岸 */const top=Math.min(height(a.x,a.z),height(b.x,b.z));let bed=1e9;for(let i=0;i<=n;i++)bed=Math.min(bed,height(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n));bb.crest=+Math.max(bed+3,top-.5).toFixed(2);bb.bed=+bed.toFixed(2);bb.y=0;if(WAT.on){const k0=WAT.DAMS;WAT.damSet([bb]);const q=WAT.DAMS[0];WAT.DAMS=k0;if(!q||!q.up.length||!q.dn.length){if(!F){R.reason='这里河床太陡，存不住水：往平缓一点的河段挪';return R}}}R.high=Math.round(bb.crest-bed);R.cost=Math.round(T.cost*(.45+L/420+R.high/40))}
  for(const o of this.svc.values())if(rectHit(o,bb)){if(!F){R.reason='和其他设施重叠';return R}}
  R.kill=[...this.bld.values()].filter(o=>rectHit(o,bb)).map(o=>o.id);R.ok=true;return R}
 applySvc(R){if(!R.ok)return false;for(const id of R.kill)this.bld.delete(id);const b={id:this.bid++,...R.b};this.svc.set(b.id,b);if(b.a||b.x!=null&&SV[b.type]&&!b.a){if(!b.a)this.seat(b)}if((b.type==='dam'||b.type==='quay')&&b.a&&WAT.on){WAT.wallLine(b.a,b.b,true,b.type==='quay'&&GEN?Math.max(height(b.a.x,b.a.z),height(b.b.x,b.b.z))+3:b.crest);WAT.damSet([...this.svc.values()])}this.money-=R.cost;this.regen();this.alloc();this.stats();return true}
 /* 路会碰到哪些设施、多少栋房子（修路前提醒用） */
 roadHits(curves,type,lv){const hw=RT[type].w/2+RT[type].side,S=new Set(),Bd=new Set();if(lv===-1)return{svc:[],bld:0};for(const c of curves){const p=Bz.poly(c,clamp(Math.ceil(Bz.len(c)/3),8,200));for(const q of p){if(lv>0&&lv!==undefined){continue}for(const v of this.svc.values())if(inRect(q,v,hw))S.add(v);for(const b of this.bld.values())if(Math.abs(b.x-q.x)<40&&Math.abs(b.z-q.z)<40&&inRect(q,b,hw-1))Bd.add(b)}}return{svc:[...S],bld:Bd.size,bldL:[...Bd]}}
 roadHitsSvc(curves,type){const hw=RT[type].w/2+RT[type].side;for(const c of curves){const p=Bz.poly(c,clamp(Math.ceil(Bz.len(c)/3),8,200));for(const q of p)if(this.inSvc(q,hw))return true}return false}
 pickAt(p){for(const s of this.svc.values())if(inRect(p,s,1))return{svc:s};for(const b of this.bld.values())if(inRect(p,b,0.5))return{bld:b};const s=this.net.pick(p,4);return s?{seg:s}:null}
 removeBld(id){this.bld.delete(id);this.occupy()}
 unlockOK(type){if(this.fr)return'';if(!this.unlockAll&&!(GEN&&type==='dam')&&MREQ[type]!=null&&mileOf(this.peak||0)<MREQ[type]){const m=MILE[MREQ[type]];return`达到“${m[1]}”（人口 ${m[0].toLocaleString()}）解锁`}const T=SV[type];if(!T||!T.uniq)return'';if([...this.svc.values()].some(v=>v.type===type))return'已经建过了（每种只能建一座）';if(this.unlockAll)return'';const p=this.peak||0;let n=0;
  switch(T.unlock){case'pop1000':return p>=1000?'':'人口达到 1,000 解锁';case'pop3000':return p>=3000?'':'人口达到 3,000 解锁';case'pop10000':return p>=10000?'':'人口达到 10,000 解锁';case'pop5000':return p>=5000?'':'人口达到 5,000 解锁';case'pop8000':return p>=8000?'':'人口达到 8,000 解锁';
   case'com40':for(const b of this.bld.values())if(ZT[b.zn].k==='C')n++;return n>=40?'':`有 40 栋商业建筑解锁（现在 ${n}）`;
   case'park5':for(const v of this.svc.values())if(v.type==='park'||v.type==='plaza')n++;return n>=5?'':`建 5 个公园或广场解锁（现在 ${n}）`;
   case'univ':return[...this.svc.values()].some(v=>v.type==='univ')?'':'建一所大学解锁';
   case'office10':for(const b of this.bld.values())if(b.zn==='o'&&b.lv===3)n++;return n>=10?'':`有 10 栋 3 级办公楼解锁（现在 ${n}）`;
   case'coll':{const h=t=>[...this.svc.values()].some(v=>v.type===t);return h('univ')&&h('sci')&&h('campus')?'':'要先建大学、科技馆和大学园区主楼'}
   case'eden':{let n=0;for(const v of this.svc.values())if(v.type==='park'||v.type==='plaza'||v.type==='play')n++;const h=t=>[...this.svc.values()].some(v=>v.type===t);return h('zoo')&&h('garden')&&n>=10?'':`要先建动物园、植物园和 10 个公园/广场/游乐场（现在 ${n} 个）`}
   case'med':{let n=0;for(const v of this.svc.values())if(v.type==='hosp')n++;return n>=2&&[...this.svc.values()].some(v=>v.type==='elder')?'':`要先建 2 座医院（现在 ${n}）和一座养老院`}
   case'allu':{const need=Object.keys(SV).filter(k=>SV[k].uniq&&!SV[k].mon&&!SV[k].area&&k!=='fusion'),miss=need.filter(k=>![...this.svc.values()].some(v=>v.type===k)).length;return miss?`建齐其他 ${need.length} 座独特建筑解锁（还差 ${miss} 座）`:''}}return''}
 /* 自己加减车辆：每辆买车 ¥2,000，每月多 ¥30 */
 addVeh(id,d){const v=this.svc.get(id);if(!v||!FLEET[v.type])return false;const base=FLEET[v.type]+((v.lv||1)-1)*3,e=(v.extra||0)+d;if(base+e<1||e>30)return false;if(d>0){if(this.money<2000*d)return false;this.money-=2000*d}v.extra=e;return true}
 upgradeSvc(id){const v=this.svc.get(id);if(!v||(v.lv||1)>=3)return false;const c=upCost(v);if(c>this.money)return false;this.money-=c;v.lv=(v.lv||1)+1;this.alloc();this.stats();return true}
 removeSvc(id){{const v=this.svc.get(id);if(v&&(v.type==='dam'||v.type==='quay')&&v.a&&WAT.on)WAT.wallLine(v.a,v.b,false)}this.svc.delete(id);if(WAT.on)WAT.damSet([...this.svc.values()]);for(const L of[...this.lines.values()]){L.stops=L.stops.filter(x=>x!==id);if(L.stops.length<2)this.lines.delete(L.id)}this.regen();this.alloc();this.stats()}
 /* ---------- 经济和地块 ---------- */
 /* 跟天际线一样：三家银行，每家只能借一笔，金额、利率、期限都不同；可以提前还清 */
 takeLoan(i){const O=[[50000,0.05,12],[200000,0.07,24],[800000,0.09,60]][i];if(!O||this.loans.some(L=>L.bank===i))return false;const[a,r,m]=O;this.loans.push({bank:i,amt:a,left:m,pay:Math.round(a*(1+r*m/12)/m)});this.money+=a;return true}
 /* 一键重建：马上清掉所有废墟（每处 ¥500），地块空出来重新长房子 */
 rebuildAll(){let n=0;for(const[id,b]of[...this.bld])if(b.ruin){this.bld.delete(id);n++}if(n){this.money-=n*500;for(const c of this.cells)if(c.b&&!this.bld.has(c.b))c.b=0;this.occupy();this.alloc();this.stats()}return n}
 payLoan(k){const L=this.loans[k];if(!L)return false;const due=L.pay*L.left;if(this.money<due)return false;this.money-=due;this.loans.splice(k,1);return true}
 tilesAllowed(){const p=this.peak||0;return Math.min(9,1+TILEP.filter(x=>p>=x).length)}/* 跟天际线一样：最多买 9 块地 */
 tilePrice(){return 50000*this.net.unlocked.size}
 canBuyTile(i,j){if(i<-1||j<-1||i>3||j>3)return'超出地图';if(this.net.unlocked.has(i+','+j))return'已拥有';if(this.net.unlocked.size>=9)return'最多只能有 9 块地';if(this.net.unlocked.size>=this.tilesAllowed())return'人口不够';
  if(![[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>this.net.unlocked.has((i+a)+','+(j+b))))return'要和已有地块相邻';if(this.money<this.tilePrice())return'资金不足';return''}
 buyTile(i,j){if(this.canBuyTile(i,j))return false;this.money-=this.tilePrice();this.net.unlocked.add(i+','+j);this.regen();return true}
 /* ---------- 公共交通 ---------- */
 planStop(p){const ns=this.nearSeg(p,30,true);if(!ns)return{ok:false,reason:'公交站要放在道路旁边'};const s=ns.s,t=(ns.q.i+ns.q.f)/s.pn,c=this.net.curveOf(s),q=Bz.pt(c,t),tg=Bz.tan(c,t),n={x:-tg.z,z:tg.x},side=Math.sign((p.x-q.x)*n.x+(p.z-q.z)*n.z)||1;
  for(const o of this.stops.values())if(Math.hypot(o.x-q.x,o.z-q.z)<40)return{ok:false,reason:'离别的公交站太近'};
  return{ok:true,b:{kind:'bus',x:q.x,z:q.z,seg:s.id,side,ang:Math.atan2(tg.x,tg.z)}}}
 addStop(b){const st={id:this.bid++,...b};this.stops.set(st.id,st);return st}
 stopNodes(){const K={metro:'metro',pier:'ferry',train:'train',mono:'mono',cablest:'cable',blimpst:'blimp'};return[...this.stops.values()].concat([...this.svc.values()].filter(v=>K[v.type]).map(v=>({id:v.id,kind:K[v.type],x:v.x,z:v.z})))}
 stopAt(p,kind,r){let best=null,bd=r;for(const o of this.stopNodes()){if(o.kind!==kind)continue;const d=Math.hypot(o.x-p.x,o.z-p.z);if(d<bd){bd=d;best=o}}return best}
 stopPos(id){return this.stops.get(id)||this.svc.get(id)}
 /* 跟天际线一样：火车、地铁沿着自己铺的轨道走。车站附近 90 米内有对应的轨道，两站之间轨道连通，就按轨道开 */
 railLeg(a,b,metro,okF){const net=this.net,ok=okF||(g=>RT[g.type].rail&&!!RT[g.type].metro===metro);
  const near=p=>{let best=null;for(const g of net.segs.values()){if(!ok(g)||!g.poly)continue;const bb=g.bb;if(p.x<bb.x0-95||p.x>bb.x1+95||p.z<bb.z0-95||p.z>bb.z1+95)continue;const r=distPoly(p,g.poly);if(r.d<90&&(!best||r.d<best.d))best={g,d:r.d,i:r.i,f:r.f}}return best};
  const A=near(a),B=near(b);if(!A||!B)return null;const PL=g=>g.poly,tOf=h=>{const P=PL(h.g);return(h.i+h.f)/(P.length-1)};
  const yOf=(g,t)=>g.lv>0?this.net.sY(g,g.len*t):g.lv<0?-12:(()=>{const na=net.nodes.get(g.a),nb=net.nodes.get(g.b);return(na.gy||0)+((nb.gy||0)-(na.gy||0))*t})();
  const part=(g,t0,t1)=>{const P=PL(g),n=P.length-1,out=[];const at=t=>{const x=t*n,i=Math.min(n-1,Math.floor(x)),f=x-i;return{x:P[i].x+(P[i+1].x-P[i].x)*f,z:P[i].z+(P[i+1].z-P[i].z)*f,y:yOf(g,t)}};
   out.push(at(t0));if(t1>t0){for(let i=Math.ceil(t0*n+1e-6);i<t1*n;i++)out.push({x:P[i].x,z:P[i].z,y:yOf(g,i/n)})}else{for(let i=Math.floor(t0*n-1e-6);i>t1*n;i--)out.push({x:P[i].x,z:P[i].z,y:yOf(g,i/n)})}out.push(at(t1));return out};
  const ta=tOf(A),tb=tOf(B);let pts=null;
  if(A.g===B.g)pts=part(A.g,ta,tb);
  else{/* 最短路：从起点所在那段轨道的两头出发 */const D=new Map(),prev=new Map(),Q=[];const push=(n,d,pv)=>{if(d<(D.get(n)??1e18)){D.set(n,d);prev.set(n,pv);Q.push([d,n])}};
   push(A.g.a,ta*A.g.len,null);push(A.g.b,(1-ta)*A.g.len,null);
   while(Q.length){Q.sort((x,y)=>x[0]-y[0]);const[d,n]=Q.shift();if(d>(D.get(n)??1e18))continue;const nd=net.nodes.get(n);if(!nd)continue;for(const sid of nd.segs){const g=net.segs.get(sid);if(!g||!ok(g)||g===B.g)continue;const o=g.a===n?g.b:g.a;push(o,d+g.len,{seg:g,from:n})}}
   const ea=(D.get(B.g.a)??1e18)+tb*B.g.len,eb=(D.get(B.g.b)??1e18)+(1-tb)*B.g.len;if(Math.min(ea,eb)>=1e17)return null;const end=ea<=eb?B.g.a:B.g.b;
   const chain=[];let n=end;while(prev.get(n)){const pv=prev.get(n);chain.unshift(pv);n=pv.from}const start=n;
   pts=part(A.g,ta,start===A.g.a?0:1);for(const c of chain){const g=c.seg;pts.push(...part(g,c.from===g.a?0:1,c.from===g.a?1:0).slice(1))}pts.push(...part(B.g,end===B.g.a?0:1,tb).slice(1))}
  const out=[{x:a.x,z:a.z,y:pts[0].y},...pts,{x:b.x,z:b.z,y:pts[pts.length-1].y}];out.rail=true;return out}
 legPts(L,i){const a=this.stopPos(L.stops[i]),b=this.stopPos(L.stops[(i+1)%L.stops.length]);if(!a||!b)return null;if(L.kind==='train'||L.kind==='metro'){const r=this.railLeg(a,b,L.kind==='metro');if(r)return r}if(L.kind==='tram'&&L.sub!=='trolley'){/* 有轨电车沿“电车轨道路”走 */const r=this.railLeg(a,b,false,g=>!!RT[g.type].tram);if(r)return r}const v=L.via&&L.via[i];return v&&v.length?[a,...v,b]:[a,b]}
 legLen(L,i){const P=this.legPts(L,i);if(!P)return 0;let d=0;for(let k=1;k<P.length;k++)d+=Math.hypot(P[k].x-P[k-1].x,P[k].z-P[k-1].z);return d}
 lineLen(L){let d=0;for(let i=0;i<L.stops.length;i++)d+=this.legLen(L,i);return d}
 lineAuto(L){return L.kind==='bus'||L.kind==='tram'?clamp(Math.round(this.lineLen(L)/(L.kind==='tram'?600:500)),1,6):clamp(Math.round(this.lineLen(L)/700),1,4)}
 lineVeh(L){return L.nv||this.lineAuto(L)}
 /* 跟天际线（夜生活）一样：线路可以设成全天、只白天、只晚上开；不开的时候不发车、不拉客，养护费也省一半 */
 lineOn(L){return!L.sch||(L.sch===1?!this.night:!!this.night)}
 hasSvc(t){for(const v of this.svc.values())if(v.type===t&&v.conn)return true;return false}
 nearHub(o,r){for(const v of this.svc.values())if(v.type==='hub'&&v.conn&&Math.hypot(v.x-o.x,v.z-o.z)<(r||200))return true;return false}
 lineAttr(L){const f=L.fare??1,v=this.lineVeh(L)/this.lineAuto(L),road=L.kind==='bus'||L.kind==='tram',dep=!road||this.hasSvc('depot')?1:0.75,hub=L.stops.some(id=>{const o=this.stopPos(id);return o&&this.nearHub(o)})?1.1:1;return(this.lineOn(L)?1:0)*dep*hub*clamp((f<=0.5?1.15:f<=1?1:f<=1.5?0.85:0.7)*clamp(0.85+0.15*v,0.85,1.25),0.5,1.4)}
 addLine(kind,ids){const used=new Set([...this.lines.values()].map(l=>l.color));const PAL=['#e8423f','#2f7de1','#f2a71b','#2bb673','#9b59d0','#ff7aa8','#14b8c4','#8c6239'];const color=PAL.find(c=>!used.has(c))||PAL[this.lines.size%PAL.length];
  const L={id:this.bid++,kind,stops:ids.slice(),color,riders:0,rm:0,no:1+[...this.lines.values()].filter(l=>l.kind===kind).length};this.lines.set(L.id,L);this.money-=this.lineCost(L);return L}
 estLine(kind,ids){let pR=0,pJ=0,tR=0,tJ=0;const near=b=>ids.some(id=>{const o=this.stopPos(id);return o&&Math.hypot(o.x-b.x,o.z-b.z)<=320});
  for(const b of this.bld.values()){const n=this.cap(b),k=ZT[b.zn].k;if(k==='R'){tR+=n;if(near(b))pR+=n}else{tJ+=n;if(near(b))pJ+=n}}
  const p=kind==='metro'?0.6:0.42;return{pR,pJ,share:tR&&tJ?Math.round(pR/tR*pJ/tJ*p*100):0}}
 lineCost(L){return L.kind==='cable'?Math.round(this.lineLen(L)*25):L.kind==='blimp'?Math.round(this.lineLen(L)*8):L.sub==='trolley'?Math.round(this.lineLen(L)*10):L.kind==='metro'?Math.round(this.lineLen(L)*40):L.kind==='train'?Math.round(this.lineLen(L)*30):L.kind==='mono'?Math.round(this.lineLen(L)*35):L.kind==='tram'?Math.round(this.lineLen(L)*15*(1-this.tramShare(L))):0}
 tramShare(L){let n=0,t=0;for(const id of L.stops){const st=this.stops.get(id);if(!st)continue;t++;const g=this.net.segs.get(st.seg);if(g&&RT[g.type].tram)n++}return t?n/t:0}
 removeLine(id){this.lines.delete(id);if(this.traffic)this.traffic.veh=this.traffic.veh.filter(v=>v.line!==id)}
 removeStop(id){this.stops.delete(id);for(const L of[...this.lines.values()]){L.stops=L.stops.filter(x=>x!==id);if(L.stops.length<2)this.lines.delete(L.id)}}
 fixStops(){for(const[id,o]of this.stops){const ns=this.nearSeg(o,12,true);if(!ns){this.removeStop(id);continue}o.seg=ns.s.id}
  for(const L of[...this.lines.values()]){L.stops=L.stops.filter(x=>this.stopPos(x));if(L.stops.length<2)this.lines.delete(L.id)}}
 serialize(){return{fest:this.fest||null,daily:this.daily||null,ts:Date.now(),mile:this.mile||0,ch:(this.chirps||[]).slice(0,20),ua:this.unlockAll?1:0,pr:this.props.map(q=>[q.t,Math.round(q.x*10)/10,Math.round(q.z*10)/10,Math.round(q.a*100)/100,...(q.s&&q.s!==1?[Math.round(q.s*100)/100]:[])]),ru:[...RUSE.entries()],tf:[...FLAT],tr:[...TERR.entries()].filter(e=>Math.abs(e[1])>0.05).map(([k,v])=>[k,Math.round(v*100)/100]),name:this.name||'',mk:this.marks&&this.marks.length?this.marks:undefined,croads:CROADS.size?[...CROADS.values()].map(d=>({id:d.id,n:d.n,lanes:d.lanes,ow:d.ow,med:d.med,side:d.side,tree:d.tree,speed:d.speed})):undefined,sb:this.sb||undefined,scen:this.scen||null,thm:this.thm||null,pol:this.pol,tax:this.tax,bud:this.bud,loans:this.loans,peak:this.peak||0,ws:(this.warnSG?1:0)|(this.warnMail?2:0),stk:(()=>{const o={};for(const k of ['iR','iC','iI','iO','iT','iTaxi','iToll','iArea','iInd','iRec','iPow','ePow','eSvc','eRoad','ePol','eLoan','tInc','tExp','happy','hp','mood','upBy'])if(this.st[k]!=null)o[k]=this.st[k];return o})(),net:this.net.serialize(),stops:[...this.stops.values()].map(o=>[o.id,+o.x.toFixed(1),+o.z.toFixed(1),o.side,+o.ang.toFixed(3)]),lines:[...this.lines.values()].map(L=>[L.id,L.kind,L.stops,L.color,L.no,L.rm,L.nv||0,L.fare??1,L.via||0,L.sub||0,L.nm||0,L.sch||0]),day:this.day,money:Math.round(this.money),ln:this.lastNet,bid:this.bid,
  z:this.cells.filter(c=>c.zone).map(c=>[+c.x.toFixed(1),+c.z.toFixed(1),c.zone]),
  b:[...this.bld.values()].map(b=>[b.id,b.zn,b.lv,+b.x.toFixed(4),+b.z.toFixed(4),+b.ang.toFixed(6),b.W,b.D,b.v,b.bad,b.ab,b.goods??120,b.sp||0,b.raw??150,Math.round(b.trash||0),b.dead||0,b.ruin?1:0,b.pm!=null?Math.round(b.pm*1000)/1000:null,b.lossM||0,b.bk||0,b.y||0,b.cons||0,b.hist?1:0,b.nm||0,b.hp??null,b.occ??1,...(b.fx||b.lk?[b.fx?1:0,...(b.lk?[b.lk,...(b.bb?[[b.cl||0,b.fl||0,b.sg||0,...(b.lo?[1]:[])]]:[])]:[])]:[])]),mg:this.mg||0,dn:this.dn||1,...(this.dh&&this.dh<1?{dh:this.dh}:{}),rn:this.rn||null,rnA:this.rnA||0,price:this.price||null,ach:this.ach,tut:this.tut,map:MAPC.id==='island'&&MAPC.theme==='temp'&&!MAPC.custom?null:MAPC,hist:this.hist||[],seg0:this.seg0||0,chal:this.chal||null,dm:this.disMul||0,rounds:this.rounds,dis:this.dis,dists:[...this.dists.values()],dgrid:[...this.dgrid.entries()],
  s:[...this.svc.values()].map(s=>[s.id,s.type,+s.x.toFixed(4),+s.z.toFixed(4),+s.ang.toFixed(6),s.W,s.D,s.lv||1,Math.round(s.used||0),s.extra||0,Math.round(s.fill||0),Math.round(s.pat||0),Math.round(s.pris||0),(s.empty||0|(s.off?2:0))|(s.fx?4:0),s.a?[+s.a.x.toFixed(1),+s.a.z.toFixed(1),+s.b.x.toFixed(1),+s.b.z.toFixed(1),s.cross||0]:0,s.air!=null?[s.air,+(s.aa??s.ang).toFixed(6)]:s.rail||0,s.nm||0,...(s.y||s.crest!=null?[[+(s.y||0).toFixed(2),s.crest??null,s.flip??null,+(s.flow||0).toFixed(3),s.head||0,s.gate||0,s.bed??null]]:[])]),eb:this.eBuy?1:0,es:this.eSell===0?0:1,wsrc:WAT.USER&&WAT.USER.length?WAT.USER.map(q=>[+q.x.toFixed(1),+q.z.toFixed(1),+q.q.toFixed(3),q.lv==null?null:+q.lv.toFixed(2),...(q.sk?[1]:[])]):undefined,hm:this.hm?1:undefined,lbl:this.lbl&&this.lbl.length?this.lbl:undefined,vil:this.vil&&this.vil.length?this.vil:undefined,ow:this.ow||undefined,tb:this.tb&&this.tb.size?[...this.tb]:undefined,wd:WAT.on&&(GEN||this.hm||this.wtr||WAT.USER&&WAT.USER.length)?WAT.pack():undefined,wtr:this.wtr?1:undefined}}
 static load(o){if(Array.isArray(o.croads))for(const d of o.croads)try{regRoad(d)}catch(e){}WAT.USER=(o.wsrc||[]).map(([x,z,q,lv,sk])=>sk?{x,z,q,lv,sk}:{x,z,q,lv});setMap(o.map);const C=new City(Net.load(o.net));C.net.addEntrances();C.net.addRailEntrance();C.net.freeIntercity();C.peak=o.peak||0;if(o.stk)Object.assign(C.st,o.stk);C.eBuy=o.eb?1:0;C.eSell=o.es===0?0:1;C.wd0=o.wd||null;if(o.hm)C.hm=1;if(o.wtr)C.wtr=1;C.vil=vilOK(o.vil);if(o.ow&&typeof o.ow==='object'){const w=o.ow;C.ow={ph:typeof w.ph==='number'&&isFinite(w.ph)?w.ph:null,wx:/^(sun|cloud|rain|fog|snow)$/.test(w.wx)?w.wx:'sun',se:[-1,0,3,6,9].includes(w.se)?w.se:6}}if(Array.isArray(o.tb))C.tb=new Map(o.tb.filter(q=>Array.isArray(q)&&isFinite(q[1])));C.lbl=Array.isArray(o.lbl)?o.lbl.filter(q=>q&&typeof q.t==='string').slice(0,300).map(q=>({x:+q.x||0,z:+q.z||0,t:q.t.slice(0,16)})):[];C.warnSG=o.ws!=null?(o.ws&1?1:0):(C.peak>=150?1:0);C.warnMail=o.ws!=null?(o.ws&2?1:0):(C.peak>=1500?1:0);C.name=o.name||'';C.marks=Array.isArray(o.mk)?o.mk.filter(q=>q&&q.a&&q.b).slice(0,3000):[];C.scen=o.scen||null;if(o.sb)C.sb=1;C.thm=o.thm||null;if(o.tax)C.tax=o.tax;C.bud=o.bud||{};BUD=C.bud;C.fest=o.fest||null;C.daily=o.daily||null;C.mile=o.mile??mileOf(o.peak||0);C.chirps=o.ch||[];C.unlockAll=!!o.ua;C.props=(o.pr||[]).map(([t,x,z,a,s])=>s?{t,x,z,a,s}:{t,x,z,a});TERR.clear();for(const[k,v]of o.tr||[])TERR.set(k,v);FLAT.clear();for(const k of o.tf||[])FLAT.add(k);RUSE.clear();for(const[k,v]of o.ru||[])RUSE.set(k,v);C.pol=o.pol||{};C.loans=o.loans||[];C.day=o.day;C.money=o.money;C.lastNet=o.ln||0;C.bid=o.bid;
  C.cells=(o.z||[]).map(([x,z,zone])=>({x,z,zone}));
  C.rn=o.rn||null;C.rnA=o.rnA||0;C.dn=o.dn||1;C.dh=o.dh>.2&&o.dh<1?o.dh:1;if(o.price)C.price=o.price;for(const[id,zn,lv,x,z,ang,W,D,v,bad,ab,goods,sp,raw,trash,dead,ruin,pm,lossM,bk,by,cons,hist,nm,hp,occ,fx,lk,bb]of o.b||[]){const b={id,zn,lv,x,z,ang,W,D,v,bad,ab,goods:goods??120,short:(goods??120)<=0?1:0,conn:1,pw:1,wt:1,y:by||0};if(fx)b.fx=1;if(lk)b.lk=String(lk).slice(0,12);if(Array.isArray(bb)){b.bb=1;if(/^#[0-9a-f]{6}$/i.test(bb[0]))b.cl=bb[0];if(bb[1]>0)b.fl=Math.min(60,bb[1]|0);if(typeof bb[2]==='string')b.sg=bb[2].slice(0,10);if(bb[3])b.lo=1}if(cons)b.cons=cons;if(hist)b.hist=1;if(nm)b.nm=nm;if(hp!=null)b.hp=hp;if(occ<1)b.occ=occ;if(pm!=null){b.pm=pm;b.rf=clamp(1+pm*1.5,0.3,1.6)}if(lossM)b.lossM=lossM;if(bk)b.bk=1;if(ruin){b.ruin=1;b.abD=o.day-60}if(trash)b.trash=trash;if(dead)b.dead=dead;if(sp){b.sp=sp;b.res=resAt(x,z)===sp?1:0;if((sp==='ore'||sp==='oil')&&!b.res&&resAt0(x,z)===sp)b.dep=1}if(zn==='i'&&!sp)b.raw=raw??150;C.bld.set(id,b)}C.ach=o.ach||[];C.tut=o.tut||0;C.hist=o.hist||[];C.seg0=o.seg0||0;C.chal=o.chal||null;if(o.dm)C.disMul=o.dm;C.rounds=o.rounds||0;C.dis=o.dis??1;for(const d of o.dists||[])C.dists.set(d.id,d);C.dgrid=new Map(o.dgrid||[]);
  for(const[id,type,x,z,ang,W,D,lv,used,extra,fill,pat,pris,empty,dl,rl,nm,ex]of o.s||[])C.svc.set(id,{...(ex?{y:ex[0]||0,...(ex[1]!=null?{crest:ex[1],flip:ex[2],flow:ex[3]||0,bed:ex[6]??ex[1]-12,head:ex[4]||0,gate:ex[5]||0}:{})}:{}),...(Array.isArray(rl)?{air:rl[0],aa:rl[1],y1:ex?ex[0]||0:0}:rl?{rail:rl}:{}),...(nm?{nm}:{}),...(dl?{a:{x:dl[0],z:dl[1]},b:{x:dl[2],z:dl[3]},cross:dl[4]}:{}),id,type,x,z,ang,W,D,lv:lv||1,used:used||0,extra:extra||0,fill:fill||0,pat:pat||0,pris:pris||0,empty:(empty||0)&1,off:(empty||0)&2?1:0,...((empty||0)&4?{fx:1}:{})});
  for(const[id,v]of[...C.svc])if(!SV[v.type])C.svc.delete(id);/* 素材被删了：对应的建筑也去掉，免得出错 */
  for(const[id,x,z,side,ang]of o.stops||[])C.stops.set(id,{id,kind:'bus',x,z,side,ang,seg:0});for(const[id,kind,stops,color,no,rm,nv,fare,via,sub,nm,sch]of o.lines||[]){const L={id,kind,stops,color,no,rm:rm||0,riders:0,nv:nv||0,fare:fare??1};if(nm)L.nm=nm;if(sch)L.sch=sch;if(via)L.via=via;if(sub)L.sub=sub;C.lines.set(id,L)}
  /* 老存档第一次用新规则：先给半年时间补设施，不马上搬走 */C.mg=o.mg||0;if(!o.mg&&(o.b||[]).length>60&&(o.b||[]).every(x=>x[24]==null)){C.mg=(o.day||0)+180;(C.alertQ||(C.alertQ=[])).push({k:'mood',t:'住户开始在意日子过得好不好了',d:'学校、医院、警察、消防、公园、污染、税收，现在都会影响心情：心情好有人抢着搬来，心情差会一点点搬走。给你半年时间慢慢补。去“菜单 → 城市数据”看哪一项最拖后腿。'})}
  /* 路要由外面接着装的，装完再算一次就够，别先白算 */const fin=()=>{C.regen();C.alloc();C.stats();C.syncCit();C.traffic=new Traffic(C);if(o.stk)Object.assign(C.st,o.stk);if(C.st.happy==null)try{let h=0,n=0;for(const b of C.bld.values())if(ZT[b.zn].k==='R'&&!b.ab){h+=C.happyOf(b)*C.cap(b);n+=C.cap(b)}C.st.happy=n?h/n:0}catch(e){}};if(City.hold)C._fin=fin;else fin();return C}
 static fresh(cfg){WAT.USER=[];setMap(cfg);const C=new City(Net.fresh());C.day=90;C.dn=.28;C.dh=.55;/* 新开的城：公寓楼住得松一点 */C.regen();C.traffic=new Traffic(C);return C}
}

/* ================= 第 3 步：车辆寻路和堵车 ================= */
const LANEW=3.6,SIMSPD=2,MAXV=420;
/* 自己设计的路（像天际线的道路设计模组）：几条车道、单行双行、中间绿化带、人行道、种不种树、限速 */
const CROADS=new Map();
function regRoad(d){if(!d||!d.id)return null;const k='u'+String(d.id).replace(/[^0-9a-z]/gi,'').slice(0,12);const ln=clamp(d.lanes|0,1,4),ow=!!d.ow,tot=ow?ln:ln*2,med=ow?0:[0,2,5][clamp(d.med|0,0,2)],side=[0,2.5,4][clamp(d.side|0,0,2)],tree=!!d.tree,spd=clamp(d.speed|0||50,20,100);
 RT[k]={n:String(d.n||'我的路').slice(0,10),d:`${ow?'单向':'双向'}${tot}车道${med?'，中间绿化带':''}${tree?'，种树':''}，限速 ${spd}`,w:+(tot*LANEW+2*med).toFixed(1),side,lanes:tot,oneway:ow,price:Math.round(10+tot*9+med*4+side*3+(tree?8:0)),minR:8+tot*2,speed:spd,custom:1};if(med)RT[k].med=med;if(tree)RT[k].tree=1;CROADS.set(k,Object.assign({},d,{key:k}));return k}
const lanesDir0=t=>RT[t].oneway?RT[t].lanes:RT[t].lanes/2;
const lanesDir=t=>lanesDir0(t);
const laneOff=(t,l)=>RT[t].oneway?(l+0.5)*LANEW-RT[t].lanes*LANEW/2:(l+0.5)*LANEW+(RT[t].med||0);
class Heap{constructor(){this.a=[]}push(x){const a=this.a;a.push(x);let i=a.length-1;while(i){const p=(i-1)>>1;if(a[p].c<=a[i].c)break;[a[p],a[i]]=[a[i],a[p]];i=p}}
 pop(){const a=this.a,top=a[0],last=a.pop();if(a.length){a[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<a.length&&a[l].c<a[m].c)m=l;if(r<a.length&&a[r].c<a[m].c)m=r;if(m===i)break;[a[m],a[i]]=[a[i],a[m]];i=m}}return top}get size(){return this.a.length}}
class Traffic{
 get ratio(){return this.cm&&this.cf?this.cm/this.cf:1}

 constructor(city){this.city=city;this.wait=new Map();this.nodeQ=new Map();this.appQ=new Map();this.tc=new Map();this.veh=[];this.vid=1;this.t=0;this.st={done:0,gaveUp:0,noRoute:0,jams:0};this.segSt=new Map();this.pick=null;this.pickT=-99;this.spawnT=0;this.rebuild()}
 rebuild(){const net=this.city.net,old=this.arc?this.veh.map(v=>{try{return this.pos(v)}catch(e){return null}}):[];this.adj=new Map();this.arc=new Map();this.busy=new Map();
  for(const n of net.nodes.values())this.adj.set(n.id,[]);
  for(const s of net.segs.values()){this.arc.set(s.id,{at:arcAt(net.curveOf(s),s.len,net.edgeOff(s)),len:s.len,type:s.type});if(RT[s.type].ped)continue;this.adj.get(s.a).push({seg:s.id,to:s.b,dir:1});if(!RT[s.type].oneway)this.adj.get(s.b).push({seg:s.id,to:s.a,dir:-1})}
  this.banSeg=new Set();for(const s of net.segs.values()){const m=s.poly[Math.floor(s.poly.length/2)];if(this.city.dpol&&this.city.dpol(m,'heavy'))this.banSeg.add(s.id)}
  let ent=null;for(const n of net.entNodes())if(!ent||n.x<ent.x)ent=n;this.ent=ent?ent.id:0;
  const ok=p=>{const s=net.segs.get(p.seg);return s&&(p.dir===1?s.a===p.from&&s.b===p.to:s.b===p.from&&s.a===p.to&&!RT[s.type].oneway)};
  const keep=[];this.veh.forEach((v,i)=>{if(v.path.every(ok)){keep.push(v);return}const q=old[i];if(!q)return;const g=net.pick(q,8);if(!g)return;const h=distPoly(q,g.poly),A={seg:g.id,s:clamp((h.i+h.f)/g.pn,0,1)*g.len};
   if(v.type==='bus'){v.lane=0;if(this.busLegRaw(v,A))keep.push(v);return}
   if(v.type==='svc'){const C=this.city,g2=v.tseg&&net.segs.get(v.tseg),tg=v.phase==='go'?(g2?{seg:g2.id,s:g2.len/2}:C.bld.get(v.dst)&&this.posOnSeg(C.bld.get(v.dst))):C.svc.get(v.home)&&this.posOnSeg(C.svc.get(v.home));const path=tg&&this.route(A,tg,true);if(path){Object.assign(v,{path,i:0,s:path[0].s0,lane:0});keep.push(v)}return}
   const d=v.dst?this.city.bld.get(v.dst):null,B=v.dst?(d&&this.posOnSeg(d)):{node:this.entFor(this.pos(v))};if(!B)return;const path=this.route(A,B,v.type==='truck');if(!path)return;Object.assign(v,{path,i:0,s:path[0].s0,lane:0});keep.push(v)});this.veh=keep;for(const v of this.veh){const L=this.arc.get(v.path[v.i].seg).len;if(v.s>L)v.s=L;v.lane=Math.min(v.lane,lanesDir(net.segs.get(v.path[v.i].seg).type)-1)}this.pickT=-99}
 spd(s){if(!s)return 5;const c=s.cond??100,sn=s.snow||0;return(s.vmax||RT[s.type].speed)/3.6*SIMSPD*(this.wxf||1)*(this.smul||1)*(c<25?0.6:c<50?0.8:1)*(1-sn*0.4)}
 turnType(sa,node,sb){const net=this.city.net;if(!net.segs.has(sa)||!net.segs.has(sb))return'S';const o=net.outDir(sa,node),d=net.outDir(sb,node),rt=d.x*o.z-d.z*o.x;return rt>0.4?'R':rt<-0.4?'L':'S'}
 /* 提前选车道：左转靠左、右转靠右；有车道箭头就按箭头；公交专用道只给公交 */
 /* 智能车道：按实际转弯车流分配车道箭头 */
 autoArrows(nd){const net=this.city.net;let done=0;const res={};
  for(const id of nd.segs){const g=net.segs.get(id),T=RT[g.type];if(T.ped||(T.oneway&&g.b!==nd.id))continue;const n=T.oneway?T.lanes:T.lanes/2;if(n<2)continue;
   const c=this.tc.get(nd.id+'|'+id)||{L:0,S:0,R:0};let tot=c.L+c.S+c.R;let pL=tot?c.L/tot:0.25,pS=tot?c.S/tot:0.5,pR=tot?c.R/tot:0.25;
   const can={L:false,S:false,R:false};for(const o of nd.segs){if(o===id)continue;const og=net.segs.get(o);if(RT[og.type].ped||(RT[og.type].oneway&&og.a!==nd.id))continue;can[this.turnType(id,nd.id,o)]=true}
   if(!can.L)pL=0;if(!can.S)pS=0;if(!can.R)pR=0;const sum=pL+pS+pR||1;pL/=sum;pS/=sum;pR/=sum;
   let nL=pL>0.05?Math.max(1,Math.round(n*pL)):0,nR=pR>0.05?Math.max(1,Math.round(n*pR)):0;while(nL+nR>n-(pS>0.05?1:0)&&(nL>1||nR>1)){if(nL>=nR&&nL>1)nL--;else if(nR>1)nR--;else break}
   const a=[];for(let l=0;l<n;l++)a.push(l<nL?'L':l>=n-nR?'R':'S');
   if(pS>0.05&&!a.includes('S')){if(nL&&nR){a[nL-1]='LS'}else if(nL)a[n-1]='S';else a[0]='S'}
   if(a.every(x=>x==='S')){if(pL>0.05)a[0]='LS';if(pR>0.05)a[n-1]=a[n-1]==='LS'?'LSR':'SR'}
   if(!a.includes('S')&&!a.includes('LS')&&!a.includes('SR')&&pS>0.05)a[Math.floor(n/2)]='S';
   const has=t=>a.some(x=>x.includes(t)),fix=(i,t)=>{const set=new Set(a[i].split(''));set.add(t);a[i]=['L','S','R'].filter(x=>set.has(x)).join('')};
   if(can.L&&!has('L'))fix(0,'L');if(can.R&&!has('R'))fix(n-1,'R');if(can.S&&!has('S'))fix(Math.min(n-1,nL),'S');for(let i=0;i<n;i++)if(a[i]==='LR')a[i]='LSR';
   res[id]=a;done++;res['_'+id]=tot}
  nd.arrows=nd.arrows||{};for(const k in res)if(!k.startsWith('_'))nd.arrows[k]=res[k];if(!Object.keys(nd.arrows).length)delete nd.arrows;return{done,res}}
 laneFor(v,i){const net=this.city.net,p=v.path[i];if(!p)return 0;const s=net.segs.get(p.seg);if(!s)return 0;const T=RT[s.type],n=lanesDir(s.type);if(n<=1)return 0;let nx=v.path[i+1];let allow=null;
  /* 提前选车道：中间只是路段接头（不是真路口）时，往前看到下一个真路口要怎么转，提早并到对的车道，不在路口前最后一刻才变道 */
  let pj=p,j=i,acc=0;while(nx){const nd0=net.nodes.get(pj.to);if(!nd0||nd0.segs.size!==2||acc>260||j-i>4)break;const g=net.segs.get(nx.seg);if(!g||lanesDir(g.type)!==n)break;acc+=g.len;j++;pj=nx;nx=v.path[j+1]}if(pj!==p&&!nx){nx=v.path[i+1];pj=p}
  const sideL=(node,branch,trunk)=>{const dT=net.outDir(trunk,node),dB=net.outDir(branch,node);return dB.x*(-dT.z)+dB.z*dT.x};
  if(i>0&&this.rampNode(v.path[i-1].to)){const pv=v.path[i-1],nd=net.nodes.get(pv.to),other=[...nd.segs].find(id=>id!==pv.seg&&id!==p.seg),og=other&&net.segs.get(other);if(og&&net.outDir(other,pv.to)&&lanesDir(net.segs.get(pv.seg).type)<=lanesDir(og.type)&&RT[og.type].oneway===RT[net.segs.get(pv.seg).type].oneway){/* 从侧面并进来的车先走靠自己这边的车道 */const dT=net.outDir(p.seg,pv.to),back={x:-dT.x,z:-dT.z},dB=(()=>{const g=net.segs.get(pv.seg),c=net.curveOf(g),P=Bz.pt(c,g.a===pv.to?0.35:0.65),nd=net.nodes.get(pv.to),dx=P.x-nd.x,dz=P.z-nd.z,l=Math.hypot(dx,dz)||1;return{x:dx/l,z:dz/l}})(),r=dB.x*(-back.z)+dB.z*back.x,k=Math.min(n,lanesDir(net.segs.get(pv.seg).type));/* 并进来的路有几条道，就占自己这一边的几条道 */allow=r>0?[...Array(k).keys()]:[...Array(k).keys()].map(l=>n-k+l)}}
  if(!allow&&nx&&this.rampNode(pj.to)){const nd=net.nodes.get(pj.to),ng=net.segs.get(nx.seg),outs=[...nd.segs].filter(id=>{if(id===pj.seg||id===nx.seg)return false;const g=net.segs.get(id);if(!g||RT[g.type].ped||(RT[g.type].oneway&&g.a!==pj.to))return false;const din=net.outDir(pj.seg,pj.to),c=net.curveOf(g),P=Bz.pt(c,g.a===pj.to?0.35:0.65),nd2=net.nodes.get(pj.to),dx=P.x-nd2.x,dz=P.z-nd2.z,l=Math.hypot(dx,dz)||1;return (dx*din.x+dz*din.z)/l<0.3}),og=outs.length===1&&net.segs.get(outs[0]);
   /* 分岔：往右分出去的路有几条道，就用最右边那几条；往左（或者直走）的用左边那几条。四车道分成两条两车道：左两条直走、右两条分出去 */if(og&&ng){const far=(g,nid)=>{const c=net.curveOf(g),P=Bz.pt(c,g.a===nid?0.35:0.65),nd=net.nodes.get(nid),dx=P.x-nd.x,dz=P.z-nd.z,l=Math.hypot(dx,dz)||1;return{x:dx/l,z:dz/l}},dO=far(og,pj.to),dB=far(ng,pj.to),side=dB.x*(-dO.z)+dB.z*dO.x,m=Math.min(n,lanesDir(ng.type));if(m<n||lanesDir(og.type)<n){allow=side>0?[...Array(m).keys()].map(l=>n-m+l):[...Array(m).keys()]}}}
  if(allow);else if(nx&&net.rampEnd(nx.seg,pj.to))allow=[n-1];else if(!nx){/* 快到家的最后一段路：离家还远就哪条道空走哪条，快到了再靠右，不让回家的车全挤在最右边一条道 */const Le=p.end??(this.arc.get(p.seg)?this.arc.get(p.seg).len:0),cur=v.i===i?v.s:(p.s0||0);allow=Le-cur>70?[...Array(n).keys()]:[n-1]}else{const t=this.turnType(pj.seg,pj.to,nx.seg),nd=net.nodes.get(pj.to),ar=nd&&nd.arrows&&nd.arrows[pj.seg];
   if(ar){allow=[];for(let l=0;l<n;l++)if((ar[l]||'LSR').includes(t))allow.push(l);if(!allow.length)allow=null}
   /* 交通规则：左转靠左、右转靠右；三条车道以上最左边那条只给左转（路口能左转时），直行走中间和右边 */if(!allow){let avL=false;if(n>=3&&t==='S')for(const o of nd.segs){if(o===pj.seg)continue;const og=net.segs.get(o);if(!og||RT[og.type].ped||(RT[og.type].oneway&&og.a!==pj.to))continue;if(this.turnType(pj.seg,pj.to,o)==='L'){avL=true;break}}allow=t==='L'?(n>=4?[0,1]:[0]):t==='R'?(n>=4?[n-2,n-1]:[n-1]):[...Array(n).keys()].filter(l=>!(avL&&l===0))}
   /* 直行穿过路口、紧接着就要分出去上匝道：进路口之前就并到那一边的车道，不在路口里才变道 */if(t==='S'&&allow&&allow.length>1){const nx2=v.path[j+2],ng=net.segs.get(nx.seg);if(nx2&&ng&&ng.len<180&&this.rampNode(nx.to)&&net.rampEnd(nx2.seg,nx.to)!==0){const dT=net.outDir(nx.seg,nx.to),dI={x:-dT.x,z:-dT.z},dB=net.outDir(nx2.seg,nx.to),r=dB.x*(-dI.z)+dB.z*dI.x,want=r>0?n-1:0;if(allow.includes(want))allow=[want]}}}
  /* 车道连接（跟天际线的交通管理模组一样）：路口自己拉的线，决定哪条车道能去哪条路、进哪条车道 */
  {const ndO=net.nodes.get(p.to);if(ndO&&ndO.lc&&nx){const mine=[];let any=false;for(let l=0;l<n;l++){const t=ndO.lc[p.seg+'|'+l];if(!t)continue;any=true;if(t.some(x=>+x.split('|')[0]===nx.seg))mine.push(l)}if(any&&mine.length)allow=mine}
   if(i>0&&v.lane!=null){const pv=v.path[i-1],ndI=net.nodes.get(pv.to),t=ndI&&ndI.lc&&ndI.lc[pv.seg+'|'+v.lane];if(t){const L=t.filter(x=>+x.split('|')[0]===p.seg).map(x=>+x.split('|')[1]).filter(l=>l<n);if(L.length){const both=allow.filter(l=>L.includes(l));allow=both.length?both:L}}}}
  if(T.bus){if(v.type==='bus')return n-1;allow=allow.filter(l=>l<n-1);if(!allow.length)allow=[n-2]}
  this._lastAllow=allow;/* 分岔分出来的路：右边两条道接右边那条路的两条道，一条对一条，不在分岔里斜着穿 */if(i>0&&v.lane!=null&&allow.length>1){const pv=v.path[i-1],ps=net.segs.get(pv.seg),np=ps?lanesDir(ps.type):0;if(np>n&&this.rampNode(pv.to)){const c=v.lane>=n?v.lane-(np-n):v.lane;if(allow.includes(c))return c}}/* 直行过路口：留在原来那条车道，不在路口里斜着换道 */if(i>0&&v.lane!=null&&allow.length>1&&allow.includes(v.lane)){const pv=v.path[i-1],ps=net.segs.get(pv.seg);if(ps&&lanesDir(ps.type)===n&&this.turnType(pv.seg,pv.to,p.seg)==='S'){/* 原车道不比别的车道挤太多才留着；挤了就分到空的车道去，不让4条道只用1条 */const cn=l=>(this.laneCnt&&this.laneCnt.get(p.seg+'|'+p.dir+'|'+l))||0;let mn=Infinity;for(const l of allow)mn=Math.min(mn,cn(l)-(l===v.lane?1:0));if(cn(v.lane)-1<=mn+1)return v.lane}}
  let best=allow[0],bn=Infinity;for(const l of allow){const c=(this.laneCnt&&this.laneCnt.get(p.seg+'|'+p.dir+'|'+l))||0,sc=c+Math.random()*0.6;if(sc<bn){bn=sc;best=l}}return best}
 prioSegs(nd){const net=this.city.net,ids=[...nd.segs].filter(id=>!RT[net.segs.get(id).type].ped);let best=null,bw=-1;for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){const a=net.outDir(ids[i],nd.id),b=net.outDir(ids[j],nd.id);if(a.x*b.x+a.z*b.z>-0.7)continue;const w=RT[net.segs.get(ids[i]).type].w+RT[net.segs.get(ids[j]).type].w;if(w>bw){bw=w;best=[ids[i],ids[j]]}}return best||[]}
 rampNode(n){if(!this._rn||this._rnV!==this.arc){this._rn=new Map();this._rnV=this.arc}let r=this._rn.get(n);if(r==null){r=this.city.net.mergeNode(n);/* 双向路斜着接到双向路上：样子照样贴着主路边，但车还是按路口走（要让、不能直接横穿对面车道） */if(r){const nd=this.city.net.nodes.get(n);if(nd&&nd.segs.size===3&&[...nd.segs].every(id=>{const g=this.city.net.segs.get(id);return g&&!RT[g.type].oneway}))r=false}this._rn.set(n,r)}return r}
 /* 没有红绿灯的路口：不再一次只放一辆。车在路口里的路线（从哪条路进、到哪条路出）只有和正在通过的车交叉、或者要进同一条路时才等 */
 movAng(n,sid){const net=this.city.net;if(!net.segs.has(sid))return 0;const d=net.outDir(sid,n);return Math.atan2(d.z,d.x)}
 movConf(n,a,b){const L=this.mov&&this.mov.get(n);if(!L||!L.length)return false;const t=this.t;let k=0;for(const m of L)if(m.u>t)L[k++]=m;L.length=k;if(!k)return false;
  const D=0.12,in1=this.movAng(n,a)-D,out1=b!=null?this.movAng(n,b)+D:null,TW=Math.PI*2,norm=x=>((x%TW)+TW)%TW,inside=(x,p,q)=>{const w=norm(q-p),v=norm(x-p);return v>1e-6&&v<w-1e-6};
  for(const m of L){if(m.a===a)continue;if(b!=null&&m.b===b)return true;if(out1==null||m.b==null)continue;const in2=this.movAng(n,m.a)-D,out2=this.movAng(n,m.b)+D;if(inside(in2,in1,out1)!==inside(out2,in1,out1))return true}return false}
 movAdd(n,a,b,tt){const m=this.mov||(this.mov=new Map());const L=m.get(n)||m.set(n,[]).get(n);L.push({a,b,u:this.t+(tt==='R'?0.2:0.32)})}
 isBusy(n,seg,tt,out){const nd=this.city.net.nodes.get(n);
  if(nd&&nd.prio&&!nd.light&&nd.segs.size>=3){const P=this.prioSegs(nd);if(P.includes(seg))return(this.busy.get(n+'|'+seg)||0)>this.t;for(const id of P)if(this.appQ.get(n+'|'+id))return true;return(this.busy.get(n+'|'+seg)||0)>this.t||(this.busy.get(n)||0)>this.t}if(nd&&nd.light&&nd.segs.size>=3){/* 红灯右转：右转的车不管红灯，看路口没车就走 */if(nd.ror&&tt==='R')return(this.busy.get(n+'|'+seg)||0)>this.t;const ph=this.phase(nd);if(this.lightGroup(nd,seg)!==ph){let other=0;for(const id of nd.segs)if(id!==seg&&this.lightGroup(nd,id)===ph)other+=this.appQ.get(n+'|'+id)||0;if(other)return true}return(this.busy.get(n+'|'+seg)||0)>this.t}
  return(this.busy.get(n+'|'+seg)||0)>this.t||(nd&&!nd.prio&&nd.segs.size>=3?this.movConf(n,seg,out):(tt!=='R'&&(this.busy.get(n)||0)>this.t))}
 phase(nd){/* 跟天际线的交通管理模组一样：红绿灯时长可以自己定 */if(nd.lt){const a=nd.lt[0]||8,b=nd.lt[1]||8,c=(this.t+nd.id*3)%(a+b);return c<a?0:1}return Math.floor((this.t+nd.id*3)/8)%2}
 lightGroup(nd,seg){const net=this.city.net,ids=[...nd.segs].sort((a,b)=>{const da=net.outDir(a,nd.id),db=net.outDir(b,nd.id);return Math.atan2(da.z,da.x)-Math.atan2(db.z,db.x)});
  if(ids.length===3){const d=ids.map(id=>net.outDir(id,nd.id));let bi=0,bd=2;for(let i=0;i<3;i++){const j=(i+1)%3,dd=d[i].x*d[j].x+d[i].z*d[j].z;if(dd<bd){bd=dd;bi=i}}const main=[ids[bi],ids[(bi+1)%3]];return main.includes(seg)?0:1}
  return ids.indexOf(seg)%2}
 cong(sid,dir){const g=this.segSt.get(sid+'|'+dir);if(!g)return 1;const s=this.city.net.segs.get(sid);const cap=Math.max(1,s.len/9*lanesDir(s.type));return 1+3*Math.min(1.5,g.n/cap)}
 /* 起点、终点：{seg,s} 表示路段上某位置，{node} 表示路口（岛外入口） */
 pedSegs(){const C=this.city;if(this._pedV===C.net.sver&&this._pedD===C.dgrid.size)return this._ped;const S=new Set();if([...C.dists.values()].some(d=>d.area==='ped'&&d.lvl))for(const g of C.net.segs.values()){const m=g.poly[g.poly.length>>1],d=C.distOf(m);if(d&&d.area==='ped'&&d.lvl)S.add(g.id)}for(const g of C.net.segs.values())if(RT[g.type].pz)S.add(g.id);this._ped=S;this._pedV=C.net.sver;this._pedD=C.dgrid.size;return S}
 route(A,B,truck,onlyF){const r=this.route0(A,B,truck,onlyF,true);return r||this.route0(A,B,truck,onlyF,false)}
 /* 不在路口折回去：出去的路跟进来的路方向几乎相反（折回超过约 135°）的不走，路尽头才能掉头；这样找不到路时再放宽 */
 route0(A,B,truck,onlyF,noRev){const net=this.city.net,best=new Map(),prev=new Map(),h=new Heap(),nt=truck&&this.city.pol&&this.city.pol.notruck;
  const pedB=this.pedSegs();const cost=(sid,dir,len)=>{const g=net.segs.get(sid);if(onlyF&&!onlyF(g))return Infinity;return len/this.spd(g)*this.cong(sid,dir)*(pedB.has(sid)?12:1)*(nt&&(g.type==='small'||g.type==='one')?5:1)*(truck&&this.banSeg&&this.banSeg.has(sid)?6:1)*(truck&&(g.st&4)?60:1)+(g.toll?4:0)};
  /* 按「到了哪个点、从哪条路进来」分开记，转向规则（不折回、匝道只能顺着走）才不会互相挡住 */const start=(node,c,step)=>{const k=node+'|'+(step?step.seg:-1);if(c<(best.get(k)??Infinity)){best.set(k,c);prev.set(k,step);h.push({n:node,k,c})}};
  if(A.node)start(A.node,0,null);else{const s=net.segs.get(A.seg);if(!s)return null;start(s.b,cost(s.id,1,s.len-A.s),{seg:s.id,dir:1,from:s.a,to:s.b,s0:A.s,first:1});if(!RT[s.type].oneway)start(s.a,cost(s.id,-1,A.s),{seg:s.id,dir:-1,from:s.b,to:s.a,s0:s.len-A.s,first:1})}
  let goal=null,gc=Infinity;const gs=B.seg?net.segs.get(B.seg):null;
  if(A.seg&&gs&&A.seg===B.seg&&(!onlyF||onlyF(gs))){const fwd=B.s>=A.s;if(fwd||!RT[gs.type].oneway)return[{seg:gs.id,dir:fwd?1:-1,from:fwd?gs.a:gs.b,to:fwd?gs.b:gs.a,s0:fwd?A.s:gs.len-A.s,end:fwd?B.s:gs.len-B.s}]}
  while(h.size){const{n,k,c}=h.pop();if(c>(best.get(k)??Infinity))continue;if(c>=gc)break;const nn=net.nodes.get(n),st0=prev.get(k);let hin=null,arw=null,rin=null,mg=null;if(noRev&&nn&&nn.segs.size>=2&&st0&&net.segs.has(st0.seg))rin=net.outDir(st0.seg,n);
   /* 分出/汇入的接口：并进来的车只能顺着同方向的主路走（不能直接进别的匝道、不能横穿到对面）；主路上的车只能从右边的匝道分出去 */if(noRev&&st0&&nn&&nn.segs.size>=3&&net.segs.has(st0.seg)&&this.rampNode(n)){const gi=net.segs.get(st0.seg),oi=net.outDir(st0.seg,n),inR=RT[gi.type].oneway&&net.rampEnd(st0.seg,n)!==0;mg={inR,tw:!RT[gi.type].oneway,t:{x:-oi.x,z:-oi.z}}}if(nn&&(nn.noLeft||nn.arrows||nn.ban)&&st0){const o=net.outDir(st0.seg,n);hin={x:-o.x,z:-o.z};if(nn.arrows&&nn.arrows[st0.seg])arw=nn.arrows[st0.seg].join('')}
   const okTurn=sid=>{if(rin){const d=net.outDir(sid,n);if(d.x*rin.x+d.z*rin.z>0.7)return false}if(mg){const ge=net.segs.get(sid),d=net.outDir(sid,n),fw=d.x*mg.t.x+d.z*mg.t.z,oR=RT[ge.type].oneway&&net.rampEnd(sid,n)!==0;if(mg.inR){if(oR||fw<0.5)return false}else if(oR&&(fw<0.5||(mg.tw&&(d.x*(-mg.t.z)+d.z*mg.t.x)<-0.02)))return false}if(hin){const d=net.outDir(sid,n),rt=d.x*-hin.z+d.z*hin.x;if(d.x*hin.x+d.z*hin.z<-0.9)return false;if(nn.noLeft&&rt<-0.45)return false;if(nn.ban&&nn.ban.some(b=>hin.x*b[0]+hin.z*b[1]>0.85&&d.x*b[2]+d.z*b[3]>0.85))return false;if(arw){const t=rt>0.4?'R':rt<-0.4?'L':'S';if(!arw.includes(t))return false}}return true};
   if(B.node&&n===B.node){goal={n,k};gc=c;break}
   if(gs){if(n===gs.a&&okTurn(gs.id)){const cc=c+cost(gs.id,1,B.s);if(cc<gc){gc=cc;goal={n,k,last:{seg:gs.id,dir:1,from:gs.a,to:gs.b,s0:0,end:B.s}}}}
    if(n===gs.b&&!RT[gs.type].oneway&&okTurn(gs.id)){const cc=c+cost(gs.id,-1,gs.len-B.s);if(cc<gc){gc=cc;goal={n,k,last:{seg:gs.id,dir:-1,from:gs.b,to:gs.a,s0:0,end:gs.len-B.s}}}}}
   for(const e of this.adj.get(n)||[]){if(!net.segs.has(e.seg)||!okTurn(e.seg))continue;const s=net.segs.get(e.seg);if(!s)continue;const tn=net.nodes.get(e.to),jp=tn&&tn.segs.size>=3?(tn.light?4:2):0;start(e.to,c+cost(e.seg,e.dir,s.len)+jp,{seg:e.seg,dir:e.dir,from:n,to:e.to,s0:0,pk:k})}}
  if(!goal)return null;const path=[];if(goal.last)path.push(goal.last);let kk=goal.k;
  for(let g=0;g<5000;g++){const st=prev.get(kk);if(!st)break;path.push(st);if(st.first)break;kk=st.pk}
  path.reverse();if(!path.length)return null;const last=path[path.length-1];if(last.end===undefined)last.end=this.arc.get(last.seg).len;return path}
 posOnSeg(b){const s=this.city.net.segs.get(b.seg);if(!s)return null;const h=distPoly(b,s.poly);return{seg:s.id,s:clamp((h.i+h.f)/s.pn,0,1)*s.len}}
 weights(){const R=[],J=[],C=[],I=[],Gn=[],S=[];for(const b of this.city.bld.values()){if(b.ab||!b.conn)continue;const n=this.city.cap(b),k=ZT[b.zn].k;if(!n)continue;if(k==='R')R.push([b,n]);else{J.push([b,n]);if(k==='C')C.push([b,n]);if(k==='I'){I.push([b,n]);(b.sp?S:Gn).push([b,n])}}}
  const sb=new Map();for(const b of this.city.bld.values()){const a=sb.get(b.seg);if(a)a.push(b);else sb.set(b.seg,[b])}this.segB=sb;
  const tot=a=>{let t=0;for(const x of a)t+=x[1];return t};this.pick={R,J,C,I,Gn,S,tR:tot(R),tJ:tot(J),tI:tot(I),tG:tot(Gn),tS:tot(S)};this.pickT=this.t}
 wpick(a,t){let r=Math.random()*t;for(const x of a){r-=x[1];if(r<=0)return x[0]}return a.length?a[a.length-1][0]:null}
 spawn(){const P=this.pick;if(!P)return;let a,b,type='car',purpose,dst=0;const r=Math.random();
  const Cy=this.city,W=Cy.workers||[],CA=Cy.citArr||[];let cit=0,cargo=0;
  if((Cy.st.tour||0)>0&&Math.random()<Math.min(0.12,Cy.st.tour/4000)){const sights=[...Cy.svc.values()].filter(v=>v.conn&&(v.type==='tower'||v.type==='stadium'||v.type==='park'||v.type==='plaza'||v.type==='univ'));const tg=sights.length&&Math.random()<0.6?sights[Math.floor(Math.random()*sights.length)]:P.C.length?P.C[Math.floor(Math.random()*P.C.length)][0]:null;if(tg){const A={node:this.ent},B=this.posOnSeg(tg),path=B&&this.route(A,B);if(path)this.veh.push({id:this.vid++,type:'car',purpose:'tour',free:4,cit:0,cargo:0,src:0,dst:tg.id,path,i:0,s:path[0].s0,lane:0,v:0,wait:0,len:4.6,born:this.t,col:Math.floor(Math.random()*8)});return}}
  if(r<0.55&&P.R.length&&P.J.length){if(W.length){const c=Cy.cit.get(W[Math.floor(Math.random()*W.length)]),h=c&&Cy.bld.get(c.home),j=c&&(typeof c.job==='string'?Cy.svc.get(+c.job.slice(1)):Cy.bld.get(c.job));if(!h||!j||h.ab||j.ab||!h.conn||!j.conn)return;cit=c.id;if(Math.random()<(this.rw??.5)){a=h;b=j;purpose='work'}else{a=j;b=h;purpose='home'}}else{a=this.wpick(P.R,P.tR);b=this.wpick(P.J,P.tJ);purpose='work'}}
  else if(r<0.75&&P.R.length&&P.C.length){if(CA.length){const c=Cy.cit.get(CA[Math.floor(Math.random()*CA.length)]),h=c&&Cy.bld.get(c.home);if(!h||h.ab||!h.conn)return;cit=c.id;a=h}else a=this.wpick(P.R,P.tR);b=P.C[Math.floor(Math.random()*P.C.length)][0];purpose='shop'}
  else if(this.freight){if(r<0.9||!P.R.length)return;/* 货车另外派 */a=this.wpick(P.R,P.tR);b=P.C.length?P.C[Math.floor(Math.random()*P.C.length)][0]:null;purpose='shop'}
  else if(r<0.87&&P.C.length){type='truck';purpose='goods';let lo=null;for(const[x]of P.C){if(x._gt>this.t-140)continue;if(!lo||(x.goods??120)<(lo.goods??120))lo=x}if(Math.random()<0.5)lo=P.C[Math.floor(Math.random()*P.C.length)][0];if(!lo)lo=P.C[Math.floor(Math.random()*P.C.length)][0];lo._gt=this.t;b=lo;a=P.Gn.length&&Math.random()<0.65?this.wpick(P.Gn,P.tG):P.I.length&&Math.random()<0.5?this.wpick(P.I,P.tI):'out'}
  else if(r<0.95&&P.Gn.length){type='truck';purpose='raw';let lo=null;for(const[x]of P.Gn){if(!lo||(x.raw??150)<(lo.raw??150))lo=x}if(Math.random()<0.4)lo=P.Gn[Math.floor(Math.random()*P.Gn.length)][0];b=lo;a=P.S.length&&Math.random()<0.85?this.wpick(P.S,P.tS):'out';cargo=a==='out'?'imp':a.sp}
  else if(P.I.length){type='truck';purpose='export';a=P.S.length&&!P.Gn.length?this.wpick(P.S,P.tS):this.wpick(P.I,P.tI);b='out';cargo=a.sp||0}
  else return;if(!a||!b||a===b)return;
  if((purpose==='work'||purpose==='home'||purpose==='shop')){const hs=a&&a.seg&&this.city.net.segs.get(a.seg);if(hs&&RT[hs.type].bike&&Math.random()<0.25){this.st.bike=(this.st.bike||0)+1;return}if(this.tryTransit(a,b))return}
  const A=a==='out'?(type==='truck'?this.outFor(b):{node:this.entFor(b)}):this.posOnSeg(a),B=b==='out'?(type==='truck'?this.outFor(a):{node:this.entFor(a)}):this.posOnSeg(b);if(!A||!B||(A.node!==undefined&&!A.node)||(B.node!==undefined&&!B.node))return;
  const path=this.route(A,B,type==='truck');if(!path){this.st.noRoute++;return}
  let free=4;for(const q of path){const g=this.city.net.segs.get(q.seg);free+=Math.max(0,(q.end??this.arc.get(q.seg).len)-q.s0)/this.spd(g)+1}
  const s=this.city.net.segs.get(path[0].seg),p0=path[0],lane0=this.laneFor({path,type},0);for(const o of this.veh){const q=o.path[o.i];if(q.seg===p0.seg&&q.dir===p0.dir&&o.lane===lane0&&Math.abs(o.s-p0.s0)<14)return}
  this.veh.push({id:this.vid++,type,purpose,free,cit,cargo,src:a==='out'?0:a.id,dst:b==='out'?0:b.id,path,i:0,s:path[0].s0,lane:lane0,v:0,wait:0,len:type==='truck'?9:4.6,born:this.t,col:Math.floor(Math.random()*8),taxi:type==='car'&&Cy.taxiP&&Math.random()<Cy.taxiP?(Cy.taxiN=(Cy.taxiN||0)+1):0})}
 update(dt){if(dt<=0)return;this.t+=dt;const net=this.city.net;
  if(this.t-this.pickT>2)this.weights();
  const vm=this.vmul||1,P=this.pick,target=P?Math.min(Math.round(MAXV*vm),Math.round((this.city.st.pop+this.city.st.jC+this.city.st.jI+this.city.st.jO)*0.06*vm*(this.rm||1))):0;
  this.transitTick(dt);this.dispT=(this.dispT||0)+dt;if(this.dispT>0.5){this.dispT=0;this.dispatch()}let nc=0;for(const v of this.veh)if(v.type!=='bus'&&v.type!=='svc')nc++;
  this.spawnT+=dt;while(this.spawnT>0.08){this.spawnT-=0.08;if(nc<target){this.spawn();nc++}}
  const Q=new Map();for(const v of this.veh){const p=v.path[v.i],lastS=v.i===v.path.length-1,a=this.arc.get(p.seg),Le=lastS?(p.end??(a?a.len:0)):Infinity;v.bay=(lastS&&Le-v.s<(v.type==='bus'?24:16))||(v.i===0&&v.s-(v.path[0].s0||0)<(v.type==='bus'?14:9))||v.dwell>0?1:0;const k=p.seg+'|'+p.dir+'|'+(v.bay?'bay':v.lane);(Q.get(k)||Q.set(k,[]).get(k)).push(v)}
  for(const q of Q.values())q.sort((a,b)=>b.s-a.s);
  /* 从路边出来的车先看后面：同一车道后面有车快速开过来，就在路边等一下，不硬插进去让后车急刹 */
  for(const v of this.veh){if(!(v.i===0&&v.bay&&!v.dwell&&v.type!=='bus')){v.hold=0;continue}const p=v.path[0],q=Q.get(p.seg+'|'+p.dir+'|'+v.lane);v.hold=0;if(q)for(const o of q){const d=v.s-o.s;if(d>-6&&d<12+o.v*2.2&&o.v>1.5){v.hold=1;break}}}
  this.laneCnt=new Map();for(const[k,q]of Q)this.laneCnt.set(k,q.length);const jq=new Map();
  const seg=new Map(),nq=new Map(),aq=new Map();
  const gone=new Set();
  for(const q of Q.values())for(let k=0;k<q.length;k++){const v=q[k],p=v.path&&v.path[v.i];/* 路刚被改掉/拆掉：车所在的那段路没了，这辆车直接去掉，不报错 */if(!p||!net.segs.get(p.seg)||!this.arc.get(p.seg)||(v.i<v.path.length-1&&!net.segs.get(v.path[v.i+1].seg))){gone.add(v);continue}const s=net.segs.get(p.seg),L=this.arc.get(p.seg).len,last=v.i===v.path.length-1,vmax=this.spd(s);
   let gap=k?q[k-1].s-q[k-1].len-v.s:Infinity;v.wr=k&&gap<8?'follow':'';
   if(!k&&!last){const nx=v.path[v.i+1],ns=net.segs.get(nx.seg),nl=v.nl??Math.min(v.lane,lanesDir(ns.type)-1),nq=Q.get(nx.seg+'|'+nx.dir+'|'+nl);let room=Infinity;if(nq&&nq.length)room=nq[nq.length-1].s-nq[nq.length-1].len;
    /* 要去的那条车道排满了，等了一会儿就换一条同方向、还有空的车道 */
    if(room<v.len+2&&v.wait>0.8&&lanesDir(ns.type)>1){let bl=nl,br=room;for(let l=0;l<lanesDir(ns.type);l++){if(l===nl)continue;const q2=Q.get(nx.seg+'|'+nx.dir+'|'+l),r2=q2&&q2.length?q2[q2.length-1].s-q2[q2.length-1].len:Infinity;if(r2>br+4){br=r2;bl=l}}if(bl!==nl){const keep=v.nl;v.nl=bl;const ok=this.laneFor({path:v.path,type:v.type},v.i+1);v.nl=keep;const nxx=v.path[v.i+2];let fine=true;if(nxx){const tt=this.turnType(nx.seg,nx.to,nxx.seg),n2=lanesDir(ns.type);fine=tt==='S'||(tt==='L'&&bl<=(n2>=4?1:0))||(tt==='R'&&bl>=(n2>=4?n2-2:n2-1))}if(fine){v.nl=bl;room=br}}}
    const node=net.nodes.get(p.to),jn=node&&node.segs.size>=3&&!this.rampNode(p.to),stopK=p.to+'|'+v.i,mustStop=node&&node.stop&&!v.emg&&v.stopK!==stopK,noRoom=node&&node.nobl&&room<v.len+2,D=L-v.s-(jn?this.jrOf(p.to,p.seg):0),bz=jn&&!v.emg&&this.isBusy(p.to,p.seg,this.turnType(p.seg,p.to,nx.seg),nx.seg)&&D<6,blocked=bz||(mustStop&&D<8)||(noRoom&&D<6);gap=blocked?D-1:L-v.s+room;if(bz)v.wr=node.light&&this.lightGroup(node,p.seg)!==this.phase(node)?'red':'busy';else if(mustStop&&D<8)v.wr='stop';else if(noRoom&&D<6)v.wr='nobl';else if(room<v.len+2&&L-v.s<12)v.wr='room';
    if(mustStop&&D<3&&v.v<0.5){v.stw=(v.stw||0)+dt;if(v.stw>0.6){v.stK=stopK;v.stopK=stopK;v.stw=0}}}
   if(last&&v.type==='bus')gap=Math.min(gap,v.path[v.i].end-v.s+3);
   /* 路段中间也能变道：排队时旁边车道有空当、而且那条车道也能去目的地，就并过去 */
   if(((k&&v.v<1.5&&v.wait>1.5&&(this.t-(v.lcT||-9))>3)||(v.v>=1.5&&v.s>8&&v.s<(last?(p.end??L)-12:L-35)&&(this.t-(v.lcT||-9))>(last?2:5)))&&!v.bay&&!v.dwell&&v.type!=='bus'&&lanesDir(s.type)>1){v.lcT=this.t;const nl2=this.laneFor(v,v.i);if(nl2!==v.lane){const q2=Q.get(p.seg+'|'+p.dir+'|'+nl2);let free=true;if(q2)for(const o of q2){const dd=o.s-v.s;if(Math.abs(dd)<v.len+o.len*0.5+3+(v.v>=1.5?(dd<0?Math.max(0,o.v-v.v)*2+4:4):0)){free=false;break}}if(free){v.lane=nl2;v.wr='';if(v.i+1<v.path.length)v.nl=this.laneFor(v,v.i+1)}}}
   if(v.hold&&v.i!==0)v.hold=0;if(v.hold)v.wr='hold';if(v.hold){const lim=(v.path[0].s0||0)+8.5;if(v.s>=lim-0.3){gap=Math.min(gap,0)}else gap=Math.min(gap,lim-v.s+2)}
   const tv=Math.min(v.emg?vmax*1.4:vmax,Math.max(0,(gap-2)/1.1)),am=this.smul||1;v.v+=clamp(tv-v.v,-12*dt*am,4*dt*am);if(v.v<0)v.v=0;v.s+=v.v*dt;
   v.wait=v.v<0.6?v.wait+dt:0;{/* 要停下来的车（到站、上下客、收垃圾、救火、修路、从路边出来）一律靠到右边路沿或路肩上，不占车道 */const RTs=RT[s.type],tg=v.bay?RTs.w/2+(RTs.side>0?Math.min(RTs.side,2.5)*0.5+0.4:1.4):laneOff(s.type,v.lane);v.lof=v.lof==null?tg:v.lof+(tg-v.lof)*Math.min(1,dt*2.5)}
   if(v.dwell>0){v.dwell-=dt;v.v=0;continue}
   if(last&&v.s>=v.path[v.i].end-(v.type==='bus'?0.5:4)){if(this.arrive(v)!=='keep')gone.add(v);continue}
   if(v.wait>45&&v.type!=='bus'&&v.type!=='svc'){this.st.gaveUp++;gone.add(v);continue}
   if(v.s>=L&&!last){const node=net.nodes.get(p.to);if(node&&node.stop&&!v.emg&&v.stopK!==p.to+'|'+v.i){v.s=L;continue}if(node&&node.segs.size>=3&&!this.rampNode(p.to)){const nx2=v.path[v.i+1],tt=nx2?this.turnType(p.seg,p.to,nx2.seg):'S';if(!v.emg&&this.isBusy(p.to,p.seg,tt,nx2&&nx2.seg)){v.s=L;continue}if(nx2){const k=p.to+'|'+p.seg,o=this.tc.get(k)||this.tc.set(k,{L:0,S:0,R:0}).get(k);o[tt]++}this.busy.set(p.to+'|'+p.seg,this.t+(node.light?0.22:0.36)/Math.max(1,lanesDir(s.type)));if(!node.light){if(node.prio){if(tt!=='R')this.busy.set(p.to,this.t+(node.segs.size>=4?0.22:0.154))}else this.movAdd(p.to,p.seg,nx2&&nx2.seg,tt)}}
    v.plof=v.lof;v.s-=L;v.i++;if(v.kind==='garb'||v.kind==='hearse')this.collect(v.path[v.i].seg,v);const ns=net.segs.get(v.path[v.i].seg);v.lane=v.nl??this.laneFor(v,v.i);if(v._jg&&v._jg.fz&&v._jg.i===v.i-1&&v._jg.path===v.path&&!v.bay)v.lof=v._jg.ob;v.nl=v.i+1<v.path.length?this.laneFor(v,v.i+1):undefined;if(ns){ns.cond=Math.max(0,(ns.cond??100)-(RT[ns.type].hw?0.004:0.012)*(v.type==='truck'?3:1));if(v.kind==='road'){ns.snow=0;if((ns.cond??100)<70)ns.cond=Math.min(100,(ns.cond??100)+10)}if(ns.toll)this.st.toll=(this.st.toll||0)+1}}
   if(!last&&L-v.s<30){const ak=p.to+'|'+p.seg;aq.set(ak,(aq.get(ak)||0)+1)}
   if(!last&&!v.bay&&v.v<1.5){const k=p.to+'|'+p.seg,o=jq.get(k)||jq.set(k,{node:p.to,seg:p.seg,n:0,d:0}).get(k);o.n++;o.d=Math.max(o.d,L-v.s)}
   if(v.v<0.6&&!last&&L-v.s<25){const n=p.to;nq.set(n,(nq.get(n)||0)+1)}
   const sk=p.seg+'|'+p.dir,g=seg.get(sk)||seg.set(sk,{n:0,vs:0,vm:vmax,w:0}).get(sk);g.n++;g.vs+=v.v;if(v.wait>4&&!v.bay)g.w++}
  if(gone.size)this.veh=this.veh.filter(v=>!gone.has(v));
  {let stp=0;for(const v of this.veh)if(!v.svc&&(v.v||0)<0.3)stp++;this.st.flow=this.veh.length?Math.round(100*(1-stp/this.veh.length)):100}this.segSt=seg;this.nodeQ=nq;{let w=null;for(const o of jq.values())if(o.n>=6&&(!w||o.n>w.n))w=o;this.worstJam=w}this.appQ=aq;let jams=0;for(const g of seg.values())if(g.n>=4&&g.w>=3&&g.vs/g.n<g.vm*0.3)jams++;this.st.jams=jams}
 /* 服务车辆：从最近的服务建筑派车，到了解决问题，再开回去 */
 dispatch(){const C=this.city;{const live=new Set(),out=new Map();for(const v of this.veh)if(v.type==='svc'){if(v.phase==='go'&&v.call)live.add(v.call);out.set(v.home,(out.get(v.home)||0)+1)}for(const c of C.calls)if(c.veh&&!c.heli&&!live.has(c))c.veh=0;for(const v of C.svc.values())v.out=out.get(v.id)||0}C.calls=C.calls.filter(c=>{if(c.kind==='patrol')return!c.done&&C.day-c.day<25&&C.net.segs.has(c.seg);if(c.kind==='road'){const g=C.net.segs.get(c.seg);if(!g){return false}if((g.cond??100)>=50&&(g.snow||0)<=0.6){g.rcall=0;return false}return true}const b=C.bld.get(c.bld);if(!b)return false;if(c.kind==='fire'&&!b.fire)return false;if(c.kind==='amb'&&!b.sick)return false;if(c.kind==='mail'&&!((b.mail||0)>5)){b.mcall=0;return false}if(c.kind==='police'&&!b.crime)return false;if(c.kind==='hearse'&&!b.dead)return false;if(c.kind==='garb'&&!b.gcall)return false;return true});
  const PRI={fire:0,amb:1,police:2,hearse:3,garb:4,mail:4,road:5,patrol:6};let gN;C.calls.sort((a,b)=>PRI[a.kind]-PRI[b.kind]||a.day-b.day);let n=0,busy=new Set(),sent=new Set();for(const c of C.calls){if(c.veh||n>=60||busy.has(c.kind))continue;if((c.kind==='hearse'&&C.day-c.day<10)||(c.kind==='garb'&&C.day-c.day<2)||(c.kind==='mail'&&C.day-c.day<8))continue;const g0=c.seg?C.net.segs.get(c.seg):null,b=g0?{x:g0.poly[Math.floor(g0.poly.length/2)].x,z:g0.poly[Math.floor(g0.poly.length/2)].z,id:0}:C.bld.get(c.bld),st=CALLSV[c.kind],T=SV[st];if(c.kind==='garb'&&gN===undefined)gN=this.veh.filter(q=>q.kind==='garb').length;if(c.kind==='garb'&&gN>=Math.max(4,C.st.pop/1500))continue;if(c.kind==='garb'&&this.veh.some(q=>{if(q.kind!=='garb'||q.phase!=='go')return false;const o=C.bld.get(q.dst);return o&&b&&Math.hypot(o.x-b.x,o.z-b.z)<120}))continue;let best=null,bd=Infinity;
   for(const v of C.svc.values()){if(sent.has(v.id))continue;if((v.type!==st&&!(ALTSV[st]||[]).includes(v.type))||!v.conn||v.empty||(v.out||0)>=svv(v,'fleet'))continue;if(v.type==='cem'&&(v.used||0)>=svv(v,'cap')){C.cemFull=C.day;continue}if(v.type==='dump'&&(v.fill||0)>=svv(v,'store')){C.dumpFull=C.day;if(!C.dumpWarn||C.day-C.dumpWarn>90){C.dumpWarn=C.day;(C.alertQ||(C.alertQ=[])).push({t:'垃圾填埋场满了，垃圾车停在场里不出车',d:'居民家门口的垃圾没人收，时间长了会搬走。办法：点填埋场选“清空”（把垃圾运去焚化厂），或者再建一个填埋场、建垃圾焚化厂（焚化厂不会满）。'})}continue}if(c.kind==='amb'&&(v.pat||0)>=svv(v,'beds')){C.hospFull=C.day;continue}if(c.kind==='police'&&(v.pris||0)>=svv(v,'cells')){C.jailFull=C.day;continue}if(c.kind==='patrol'&&v.id!==c.from)continue;const d=Math.hypot(v.x-b.x,v.z-b.z);if(SV[v.type].rad&&d>svv(v,'rad')*2)continue;if(d<bd){bd=d;best=v}}
   if(!best){C.noVeh=C.noVeh||{};C.noVeh[c.kind]=C.day;continue}const A=this.posOnSeg(best),B=g0?{seg:g0.id,s:g0.len/2}:this.posOnSeg(b);if(!A||!B)continue;const path=this.route(A,B,true);if(!path)continue;n++;
   best.out=(best.out||0)+1;c.veh=1;if(!/^(fire|amb|police)$/.test(c.kind))sent.add(best.id);const big=c.kind==='fire'||c.kind==='garb';
   if(c.kind==='garb')gN++;this.veh.push({id:this.vid++,type:'svc',kind:c.kind,emg:c.kind==='fire'||c.kind==='amb'||c.kind==='police',home:best.id,dst:b.id,tseg:g0?g0.id:0,src:best.id,phase:'go',call:c,path,i:0,s:path[0].s0,lane:0,v:0,wait:0,len:big?9:4.8,born:this.t,col:0})}}
 collect(seg,v){const a=this.segB&&this.segB.get(seg);const h=v&&this.city.svc.get(v.home);if(v&&v.kind==='hearse'){if(a&&h)for(const b of a)if(b.dead&&(h.type!=='cem'||(h.used||0)<svv(h,'cap'))){h.used=(h.used||0)+b.dead;b.dead=0;b.deadT=0}return}if(a)for(const b of a)if(b.trash>3){if(h&&h.type==='dump')h.fill=(h.fill||0)+b.trash;b.trash=0;b.gcall=0}}
 svcArrive(v){const C=this.city;if(v.kind==='garb'){this.collect(v.path[v.i].seg,v);/* 到了就把附近几栋一起收了，不用一栋一辆车 */const o=v.phase==='go'&&C.bld.get(v.dst),h=C.svc.get(v.home);if(o)for(const b of C.bld.values())if(b.trash>3&&Math.hypot(b.x-o.x,b.z-o.z)<200){if(h&&h.type==='dump')h.fill=(h.fill||0)+b.trash;b.trash=0;b.gcall=0}}if(v.phase==='go'&&(v.kind==='road'||v.kind==='patrol')){const g=C.net.segs.get(v.tseg);if(g&&v.kind==='road'){g.cond=100;g.snow=0;g.rcall=0}if(g&&v.kind==='patrol')C.patrolAt(g);v.call.done=1;const home=C.svc.get(v.home);if(!home||!g||Math.hypot(home.x-g.poly[0].x,home.z-g.poly[0].z)>250){if(home)home.out=Math.max(0,(home.out||1)-1);return}const A={seg:g.id,s:g.len/2},B=this.posOnSeg(home),path=A&&B&&this.route(A,B,true);if(!path){home.out=Math.max(0,(home.out||1)-1);return}Object.assign(v,{phase:'back',path,i:0,s:path[0].s0,dwell:2});return'keep'}
  if(v.phase==='go'){const b=C.bld.get(v.dst);if(b){if(v.kind==='fire')b.fire=0;else if(v.kind==='amb'){b.sick=0;const h=C.svc.get(v.home);if(h)h.pat=(h.pat||0)+1;let k=0;for(const o of C.bld.values())if(o.sick&&k<5&&Math.hypot(o.x-b.x,o.z-b.z)<220){o.sick=0;k++}if(h)h.pat+=k}else if(v.kind==='police'){b.crime=0;for(const o of C.bld.values())if(o.crime&&Math.hypot(o.x-b.x,o.z-b.z)<220)o.crime=0;const h=C.svc.get(v.home);if(h&&Math.random()<0.7)h.pris=(h.pris||0)+1}else if(v.kind==='garb'){const h=C.svc.get(v.home);if(h&&h.type==='dump')h.fill=(h.fill||0)+(b.trash||0);b.trash=0;b.gcall=0}else if(v.kind==='mail'){b.mail=0;b.mcall=0}else if(v.kind==='hearse'){const h=C.svc.get(v.home);if(h)h.used=(h.used||0)+(b.dead||0);b.dead=0;b.deadT=0;for(const o of C.bld.values())if(o.dead&&h&&Math.hypot(o.x-b.x,o.z-b.z)<300&&(h.type!=='cem'||(h.used||0)<svv(h,'cap'))){h.used+=o.dead;o.dead=0;o.deadT=0}}}
   v.call.done=1;
   if((v.kind==="garb"||v.kind==="hearse"||v.kind==='mail')&&b&&(v.load=(v.load||0)+1)<(v.kind==='hearse'?8:20)){const hm=C.svc.get(v.home);if(v.kind==='hearse'&&hm&&hm.type==='cem'&&(hm.used||0)>=svv(hm,'cap')){}else{let nx=null,nd=600;for(const c of C.calls){if(c.kind!==v.kind||c.veh)continue;const t=C.bld.get(c.bld);if(!t)continue;if(v.kind==='garb'&&this.veh.some(q=>{if(q===v||q.kind!=='garb'||q.phase!=='go')return false;const o=C.bld.get(q.dst);return o&&Math.hypot(o.x-t.x,o.z-t.z)<190}))continue;const d=Math.hypot(t.x-b.x,t.z-b.z);if(d<nd){nd=d;nx=c}}
    if(nx){const t=C.bld.get(nx.bld),A=this.posOnSeg(b),B=this.posOnSeg(t),path=A&&B&&this.route(A,B,true);if(path){nx.veh=1;Object.assign(v,{call:nx,dst:t.id,path,i:0,s:path[0].s0,dwell:1.5});return'keep'}}}}
   const home=C.svc.get(v.home);/* 办完事离站远的车直接收车（算作回站），免得满街都是空车往回开 */if(!home||!b||Math.hypot(home.x-b.x,home.z-b.z)>250){if(home)home.out=Math.max(0,(home.out||1)-1);return}const A=this.posOnSeg(b),B=this.posOnSeg(home),path=A&&B&&this.route(A,B,true);if(!path){home.out=Math.max(0,(home.out||1)-1);return}
   Object.assign(v,{phase:'back',emg:false,path,i:0,s:path[0].s0,dwell:2});return'keep'}
  const home=C.svc.get(v.home);if(home)home.out=Math.max(0,(home.out||1)-1)}
 /* 最近的岛外出口：城际公路或货运港口 */
 entFor(p){const C=this.city,net=C.net;let best=this.ent,bd=Infinity;const sg=p&&(p.seg||(p.id&&C.bld.get(p.id)&&C.bld.get(p.id).seg));for(const[id,comp]of C.entComp||[]){if(sg&&!comp.has(sg))continue;const n=net.nodes.get(id);if(!n)continue;const d=p?Math.hypot(n.x-(p.x||0),n.z-(p.z||0)):0;if(d<bd){bd=d;best=id}}return best}
 outFor(b){let best={node:this.entFor(b)},bd=Infinity;const net=this.city.net;const en=net.nodes.get(best.node);if(en&&b)bd=Math.hypot(en.x-b.x,en.z-b.z);for(const v of this.city.svc.values()){if(!SV[v.type]||!(v.type==='port'||SV[v.type].cargo)||!v.conn||(v.type==='cargost'&&!v.railOut))continue;/* 货运火车站没用铁轨连到铁路出口：货车不会去 */const d=b?Math.hypot(v.x-b.x,v.z-b.z):0;if(d<bd){const P=this.posOnSeg(v);if(P){bd=d;best=P}}}return best}
 tryTransit(a,b){let best=null,bp=0;for(const L of this.city.lines.values()){let da=Infinity,db=Infinity;for(const id of L.stops){const o=this.city.stopPos(id);if(!o)continue;da=Math.min(da,Math.hypot(o.x-a.x,o.z-a.z));db=Math.min(db,Math.hypot(o.x-b.x,o.z-b.z))}
   if(da>320||db>320)continue;let p=L.kind==='train'?0.62:L.kind==='mono'?0.55:L.kind==='metro'?0.6:L.kind==='tram'?0.52:L.kind==='ferry'?0.5:L.kind==='cable'?0.5:L.kind==='blimp'?0.4:L.sub==='trolley'?0.47:0.42;if(L.kind==='bus'||L.kind==='tram')p*=clamp(L.sr??1,0.3,1);p*=this.city.lineAttr(L);if(this.city.pol&&this.city.pol.free)p+=0.15;if(p>bp){bp=p;best=L}}
  if(!best){/* 换乘：起点附近的线和终点附近的线有相近的车站 */const near=(L,p)=>{let m=Infinity;for(const id of L.stops){const o=this.city.stopPos(id);if(o)m=Math.min(m,Math.hypot(o.x-p.x,o.z-p.z))}return m};
   const LA=[...this.city.lines.values()].filter(L=>near(L,a)<=320),LB=[...this.city.lines.values()].filter(L=>near(L,b)<=320);
   for(const L1 of LA)for(const L2 of LB){if(L1===L2)continue;let link=false;for(const i of L1.stops){const o=this.city.stopPos(i);if(!o)continue;for(const j of L2.stops){const q=this.city.stopPos(j);if(q&&Math.hypot(o.x-q.x,o.z-q.z)<120){link=true;break}}if(link)break}
    if(link&&Math.random()<([...this.city.svc.values()].some(v=>v.type==='hub'&&v.conn)?0.55:0.3)){L1.riders++;L2.riders++;this.st.transit=(this.st.transit||0)+1;this.st.transfer=(this.st.transfer||0)+1;return true}}}
  if(best&&Math.random()<bp){let ns=null,nd=Infinity;for(const id of best.stops){const o=this.city.stopPos(id);if(!o)continue;const d=Math.hypot(o.x-a.x,o.z-a.z);if(d<nd){nd=d;ns=id}}if(ns)this.wait.set(ns,Math.min(40,(this.wait.get(ns)||0)+1));best.riders++;this.st.transit=(this.st.transit||0)+1;return true}return false}
 transitTick(dt){const C=this.city,net=C.net;
  for(const L of C.lines.values()){if(L.kind==='bus'||L.kind==='tram'){const want=C.lineOn(L)?C.lineVeh(L):0;L.buses=want;const have=this.veh.filter(v=>v.line===L.id);
    for(let k=have.length;k<want;k++){const si=(k*Math.max(1,Math.floor(L.stops.length/want)))%L.stops.length,st=C.stops.get(L.stops[si]);if(!st||!net.segs.get(st.seg))break;const A=this.stopOn(st);if(!A)break;this.busLeg({id:this.vid++,type:'bus',line:L.id,purpose:'bus',col:0,len:L.kind==='tram'?20:12,v:0,wait:0,lane:0,born:this.t,next:(si+1)%L.stops.length},A)}
    let sr=0,n=0;for(const v of have){if(v.dwell>0)continue;const s=net.segs.get(v.path[v.i].seg);if(s){sr+=v.v/this.spd(s);n++}}if(n)L.sr=(L.sr??1)*0.98+0.02*Math.min(1,sr/n*1.6)}
   else{L.trains=L.trains||[];const want=C.lineOn(L)?C.lineVeh(L):0;while(L.trains.length<want)L.trains.push({p:L.trains.length/want*L.stops.length,dw:0});L.trains.length=want;
    for(const tr of L.trains){if(tr.dw>0){tr.dw-=dt;continue}const i=Math.floor(tr.p)%L.stops.length;if(!C.legPts(L,i))continue;const d=Math.max(1,C.legLen(L,i));
     const np=tr.p+dt*(L.kind==='blimp'?10:L.kind==='cable'?14:22)*SIMSPD/d;if(Math.floor(np)>Math.floor(tr.p)){tr.dw=3;const sid=L.stops[Math.floor(np)%L.stops.length];this.wait.set(sid,Math.max(0,(this.wait.get(sid)||0)-60))}tr.p=np%L.stops.length}}}
  this.veh=this.veh.filter(v=>v.type!=='bus'||(C.lines.has(v.line)&&C.lineOn(C.lines.get(v.line))))}
 trainPos(L,tr){const C=this.city,i=Math.floor(tr.p)%L.stops.length,P=C.legPts(L,i);if(!P)return null;const f=tr.p-Math.floor(tr.p),tot=C.legLen(L,i);let want=f*tot;for(let k=1;k<P.length;k++){const a=P[k-1],b=P[k],l=Math.hypot(b.x-a.x,b.z-a.z);if(want<=l||k===P.length-1){const u=l?Math.min(1,want/l):0;return{x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u,y:a.y!=null&&b.y!=null?a.y+(b.y-a.y)*u:undefined,ang:Math.atan2(b.x-a.x,b.z-a.z)}}want-=l}return null}
 stopOn(st){const s=this.city.net.segs.get(st.seg);if(!s)return null;const h=distPoly(st,s.poly);return{seg:s.id,s:clamp((h.i+h.f)/s.pn,0,1)*s.len}}
 busLegRaw(v,A){const L=this.city.lines.get(v.line);if(!L)return false;const st=this.city.stops.get(L.stops[v.next]);if(!st||!this.city.net.segs.get(st.seg))return false;const B=this.stopOn(st);if(!B)return false;/* 跟天际线一样：有轨电车只走电车轨道路；一段都没有就照旧走普通路，线路上提示要修电车轨道 */const Lx=this.city.lines.get(v.line),tramOnly=Lx&&Lx.kind==='tram'&&Lx.sub!=='trolley';let path=tramOnly?this.route(A,B,false,g=>!!RT[g.type].tram):this.route(A,B);if(tramOnly){Lx.noTrack=path?0:1;if(!path)path=this.route(A,B)}if(!path)return false;Object.assign(v,{path,i:0,s:path[0].s0,lane:0});return true}
 busLeg(v,A){const L=this.city.lines.get(v.line);if(!L)return false;const st=this.city.stops.get(L.stops[v.next]);if(!st)return false;const B=this.stopOn(st);if(!B)return false;let path=this.route(A,B);
  if(!path){v.next=(v.next+1)%L.stops.length;return false}Object.assign(v,{path,i:0,s:path[0].s0,lane:this.laneFor({path,type:'bus'},0),nl:undefined});if(!this.veh.includes(v))this.veh.push(v);return true}
 arrive(v){if(v.type==='svc')return this.svcArrive(v);if(v.type==='bus'){const L=this.city.lines.get(v.line);if(!L)return;const sid=L.stops[v.next];this.wait.set(sid,Math.max(0,(this.wait.get(sid)||0)-30));const p=v.path[v.path.length-1],A={seg:p.seg,s:p.dir===1?p.end:this.arc.get(p.seg).len-p.end};v.next=(v.next+1)%L.stops.length;v.wait=0;v.v=0;v.dwell=3;return this.busLeg(v,A)?'keep':undefined}this.st.done++;if((v.purpose==='work'||v.purpose==='home')&&v.free>1){const k=0.05;this.cm=(this.cm??v.free)*(1-k)+(this.t-v.born)*k;this.cf=(this.cf??v.free)*(1-k)+v.free*k}if(v.purpose==='goods'&&v.dst){const b=this.city.bld.get(v.dst);if(b){b.goods=240;/* 一车货顺路送附近最缺的六家 */const N=[];for(const x of this.city.bld.values())if(x!==b&&!x.ab&&ZT[x.zn].k==='C'&&(x.goods??120)<90&&Math.hypot(x.x-b.x,x.z-b.z)<260)N.push(x);N.sort((p,q)=>(p.goods??120)-(q.goods??120));for(const x of N.slice(0,6))x.goods=200}}if(v.purpose==='raw'&&v.dst){const b=this.city.bld.get(v.dst);if(b)b.raw=240;if(v.src)this.st.rawL=(this.st.rawL||0)+1;else this.st.rawI=(this.st.rawI||0)+1}}
 /* 路口半径：三条路以上相交的路口，车在路口外停、在路口里沿弧线转弯 */
 /* 每条路在路口退多少（跟画面一样算）：车停在停止线前，转弯弧从这里开始 */
 armT(nid,sid){const net=this.city.net;if(!this._at||this._atV!==net.sver){this._at=new Map();this._atV=net.sver}const key=nid+'|'+sid;let v=this._at.get(key);if(v!=null)return v;const nd=net.nodes.get(nid);v=0;
  if(nd&&nd.segs.size>=3){const A=[];for(const id of nd.segs){const g=net.segs.get(id);if(!g)continue;const t=RT[g.type],d=net.outDir(id,nid);A.push({id,h:t.w/2+((g.st&8)?0:(t.side||0)),a:Math.atan2(d.z,d.x),tp:0,tm:0})}A.sort((p,q)=>p.a-q.a);const n=A.length;for(const r of A){r.tp=r.tm=r.h+1.5}
   for(let i=0;i<n;i++){const P=A[i],Q=A[(i+1)%n];let th=Q.a-P.a;if(i===n-1)th+=Math.PI*2;if(th<=0.02||th>=Math.PI-0.02)continue;const sn=Math.sin(th),cs=Math.cos(th),rc=Math.max(1.5,Math.min(6,6*sn)),fl=rc/Math.tan(th/2);P.tp=Math.max(P.tp,(Q.h+P.h*cs)/sn+fl);Q.tm=Math.max(Q.tm,(P.h+Q.h*cs)/sn+fl)}
   const k=nd.jsz||1;for(const r of A){const T=Math.max(r.h+0.6,Math.min(60,r.tp*k),Math.min(60,r.tm*k));this._at.set(nid+'|'+r.id,T);if(r.id===sid)v=T}}
  this._at.set(key,v);return v}
 jrOf(id,sid){if(sid!=null){const nd=this.city.net.nodes.get(id);if(nd&&nd.segs.size>=3&&!this.rampNode(id)){const t=this.armT(id,sid);if(t>0)return t}}if(!this._jr||this._jrV!==this.arc){this._jr=new Map();this._jrV=this.arc}let r=this._jr.get(id);if(r!=null)return r;const nd=this.city.net.nodes.get(id);r=0;if(nd&&nd.segs.size>=3)for(const sid of nd.segs){const g=this.city.net.segs.get(sid);if(g)r=Math.max(r,RT[g.type].w/2+(RT[g.type].side?1.5:0.5))}this._jr.set(id,r);return r}
 lanePt(pp,a,sd,off){const s=clamp(pp.dir===1?sd:a.len-sd,0,a.len),q=a.at(s),fx=q.tx*pp.dir,fz=q.tz*pp.dir;return{x:q.x-fz*off,z:q.z+fx*off,fx,fz}}
/* 路口转弯的弧线：一个弯从进到出用同一条线（进弯时定下来，中途不再重算，车不会先往里歪再往外甩）；
    右转弯半径至少 5.5 米，从停止线前一点就顺着拐，不在路角原地打钩 */
 jGeo(v,i,old){const c=v._jg;if(c&&c.i===i&&c.path===v.path&&c.arc===this.arc&&(c.fz||old))return c;
  const p=v.path[i],nx=v.path[i+1];if(!p||!nx)return null;const a=this.arc.get(p.seg),b=this.arc.get(nx.seg);if(!a||!b)return null;const jr=this.jrOf(p.to);if(jr<=0.5)return null;
  const oa=old?(v.plof??laneOff(a.type,v.lane)):(v.lof??laneOff(a.type,v.lane)),lb=old?v.lane:(v.nl??Math.min(v.lane,lanesDir(b.type)-1)),ob=laneOff(b.type,lb);
  let r=this.jrOf(p.to,p.seg),rn=this.jrOf(p.to,nx.seg);if(this.turnType(p.seg,p.to,nx.seg)==='R'){r=Math.max(r,Math.abs(oa)+5.5);rn=Math.max(rn,Math.abs(ob)+5.5)}r=Math.min(r,a.len/2);rn=Math.min(rn,b.len/2);if(r<0.5||rn<0.5)return null;
  const P0=this.lanePt(p,a,a.len-r,oa),P2=this.lanePt(nx,b,rn,ob),dx=P2.x-P0.x,dz=P2.z-P0.z,den=P0.fx*P2.fz-P0.fz*P2.fx;let C={x:(P0.x+P2.x)/2,z:(P0.z+P2.z)/2};
  if(Math.abs(den)>0.15){const u=(dx*P2.fz-dz*P2.fx)/den,d=Math.hypot(dx,dz);if(u>0&&u<d*1.5)C={x:P0.x+P0.fx*u,z:P0.z+P0.fz*u}}
  return v._jg={i,path:v.path,arc:this.arc,r,rn,ob,P0,P2,C,fz:old?1:0}}
 pos(v){const p=v.path[v.i],a=this.arc.get(p.seg);if(!a)return null;
  {let P0=null,P2=null,t=0;const L=a.len,nx=v.path[v.i+1],pv=v.i>0?v.path[v.i-1]:null;
   const jr=nx?this.jrOf(p.to,p.seg):0;let g=null;
   if(nx&&jr>0.5&&L-v.s<jr+9&&(g=this.jGeo(v,v.i,false))&&L-v.s<g.r){g.fz=1;P0=g.P0;P2=g.P2;t=(g.r-(L-v.s))/(g.r+g.rn)}
   else if(pv&&this.jrOf(pv.to)>0.5&&(g=this.jGeo(v,v.i-1,true))&&v.s<g.rn){P0=g.P0;P2=g.P2;t=(g.r+v.s)/(g.r+g.rn)}
   if(P0&&P2){const C=g.C;
    t=clamp(t,0,1);const w=1-t,x=w*w*P0.x+2*w*t*C.x+t*t*P2.x,z=w*w*P0.z+2*w*t*C.z+t*t*P2.z,tx=2*w*(C.x-P0.x)+2*t*(P2.x-C.x),tz=2*w*(C.z-P0.z)+2*t*(P2.z-C.z);
    return{x,z,ang:Math.hypot(tx,tz)>1e-6?Math.atan2(tx,tz):Math.atan2(P0.fx,P0.fz),seg:p.seg,u:a.len?clamp(p.dir===1?v.s:a.len-v.s,0,a.len)/a.len:0}}}const s=clamp(p.dir===1?v.s:a.len-v.s,0,a.len),q=a.at(s),fx=q.tx*p.dir,fz=q.tz*p.dir,o=v.lof??laneOff(a.type,v.lane);
  return{x:q.x-fz*o,z:q.z+fx*o,ang:Math.atan2(fx,fz),seg:p.seg,u:a.len?s/a.len:0}}
 segInfo(id){let n=0,vs=0,vm=1;for(const d of[1,-1]){const g=this.segSt.get(id+'|'+d);if(g){n+=g.n;vs+=g.vs;vm=g.vm}}return{n,kmh:n?Math.round(vs/n/SIMSPD*3.6):null,ratio:n?vs/n/vm:1}}
}

G.SIM={svcWater:t=>needWater(SV[t]||{}),PROPS_:1,MOODN,SERVN,regRoad,CROADS,LANEW,laneOff,lanesDir,MAPS,setMap,mapCfg:()=>({resp:[...RESP.entries()],id:MAPC.id,theme:MAPC.theme,custom:MAPC.custom||null,river:RIV?[...RIV]:null,coast:COAST,lakes:LAKES.map(o=>({...o})),mtn:MTN.map(o=>({...o}))}),get MAPC(){return MAPC},get GEN(){return GEN},wsurf,lowWet,isWater,steepAt,TILEP,MILE,MREQ,mileOf,PROPS,TERR,FLAT,WAT,RUSE,RESP,windAt,resLeft,resAt0,height,baseH,terrD,DEPT,DEPTN,RT,Bz,V,Net,City,Traffic,ZT,SV,fitFree,height,isWater,riverX,coastX,TILE,tileOf,clamp,distPoly,rectPts,inRect,MTN,mtnH,isMtn,RES,resAt,cname,hash01,FLEET,svv,upCost,SPEC,rname};
})(typeof window!=='undefined'?window:globalThis);
