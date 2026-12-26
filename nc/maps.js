/* 新地图：地形按 10 米一格先算好，路、水、房子都从这里取高度。
   每张图给出：高度 h[]、水面 w[]（没水是 NaN）、水源 src、进城公路 roads、开局的样子 */
(function(G){
const N=641,O=-3200,C=10,cl=(v,a,b)=>v<a?a:v>b?b:v,sm=t=>{t=cl(t,0,1);return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t;
const mkN=seed=>{const P=new Uint8Array(512);let s=seed||1;const r=()=>(s=(s*16807)%2147483647)/2147483647;const A=[...Array(256).keys()];for(let i=255;i>0;i--){const j=Math.floor(r()*(i+1));[A[i],A[j]]=[A[j],A[i]]}for(let i=0;i<512;i++)P[i]=A[i&255];
 const n2=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,a=u*u*(3-2*u),b=v*v*(3-2*v),g=(p,q)=>P[P[p&255]+(q&255)]/255;return mix(mix(g(i,j),g(i+1,j),a),mix(g(i,j+1),g(i+1,j+1),a),b)*2-1};
 const fbm=(x,z,o=4)=>{let v=0,a=.5,f=1;for(let k=0;k<o;k++){v+=a*n2(x*f+k*17.3,z*f-k*9.1);a*=.5;f*=2.03}return v};
 const rid=(x,z,o=5)=>{let v=0,a=.55,f=1,w=1;for(let k=0;k<o;k++){let n=1-Math.abs(n2(x*f+k*31.7,z*f+k*11.9));n*=n*w;w=cl(n*1.8,0,1);v+=a*n;a*=.5;f*=2.1}return v};return{n2,fbm,rid}};
/* 平滑曲线上的点：[x,z,...] 每隔 12 米一个，带走过的长度 */
const spline=P=>{const o=[];for(let i=0;i<P.length-1;i++){const p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)],n=Math.max(2,Math.ceil(Math.hypot(p2[0]-p1[0],p2[1]-p1[1])/12));for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t,f=j=>.5*(2*p1[j]+(p2[j]-p0[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(3*p1[j]-p0[j]-3*p2[j]+p3[j])*t3);o.push([f(0),f(1)])}}o.push([P[P.length-1][0],P[P.length-1][1]]);let s=0;return o.map((p,i)=>{if(i)s+=Math.hypot(p[0]-o[i-1][0],p[1]-o[i-1][1]);return{x:p[0],z:p[1],s}})};
/* 一条河：每格到河中线的距离 d 和沿河位置 s。只算 R 米以内的 */
const near=(L,R)=>{const D=new Float32Array(N*N).fill(1e9),S=new Float32Array(N*N);for(let k=1;k<L.length;k++){const a=L[k-1],b=L[k],dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz||1,i0=cl(Math.floor((Math.min(a.x,b.x)-R-O)/C),0,N-1),i1=cl(Math.ceil((Math.max(a.x,b.x)+R-O)/C),0,N-1),j0=cl(Math.floor((Math.min(a.z,b.z)-R-O)/C),0,N-1),j1=cl(Math.ceil((Math.max(a.z,b.z)+R-O)/C),0,N-1);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=O+i*C-a.x,z=O+j*C-a.z,t=cl((x*dx+z*dz)/l2,0,1),d=Math.hypot(x-dx*t,z-dz*t),q=j*N+i;if(d<D[q]){D[q]=d;S[q]=a.s+(b.s-a.s)*t}}}return{D,S}};
/* 河分成一级一级：每级水面 lv，级和级之间是坎（瀑布）。st:[[从多远开始,水面高]...] */
const lvl=(st,s)=>{let v=st[0][1];for(const q of st)if(s>=q[0])v=q[1];return v};
/* 按真的地势排台阶：水面永远比两边的地低，不会悬在半空 */
const auto=(M,L,step,w,top,end)=>{const T=[];let m=top==null?1e9:top;for(const p of L){let h=1e9;for(let a=0;a<8;a++){const x=cl(Math.round((p.x+Math.cos(a*.785)*(w+22)-O)/C),0,N-1),z=cl(Math.round((p.z+Math.sin(a*.785)*(w+22)-O)/C),0,N-1);h=Math.min(h,M.h[z*N+x])}m=Math.min(m,h-1.1);T.push(m)}const st=[];let i=0;while(i<L.length){let j=i;while(j+1<L.length&&(T[i]-T[j+1]<step||L[j+1].s-L[i].s<66))j++;st.push([L[i].s,Math.max(end==null?-1.2:end,T[j])]);i=j+1}return st};
/* 把河挖进地里。w 河面半宽，deep 水深，bank(d 离岸多远, s) 给两岸从水面往上的样子 */
const carve=(M,L,st,o)=>{const R=o.R||260,{D,S}=near(L,R),end=L[L.length-1].s;for(let q=0;q<N*N;q++){const d=D[q];if(d>R)continue;const s=S[q],lv=lvl(st,s),w=typeof o.w==='function'?o.w(s):o.w;let up=1e9;for(const z of st)if(z[0]>s&&z[0]-s<up)up=z[0]-s;/* 坎前面留一道门槛，水才蓄得住 */const sill=up<34&&up<1e8?mix(.75,o.deep,sm((up-14)/20)):o.deep;
  if(d<w){const b=lv-sill*sm((w-d)/Math.min(w*.7,22))-.15;if(M.h[q]>b||o.force)M.h[q]=b;M.w[q]=lv}else{const e=o.bank(d-w,s,lv,M.h[q]);if(e<M.h[q])M.h[q]=e;if(M.h[q]<lv+.5&&M.h[q]>-1&&d<w+45&&!(M.w[q]>-1e8))M.h[q]=Math.max(M.h[q],lv+Math.min(1.7,(d-w)*.11+.3))}
  if(o.riv&&d<w+4)M.rv[q]=1}M.rl.push(L);return{D,S}};
const each=(M,f)=>{for(let j=0;j<N;j++)for(let i=0;i<N;i++){const q=j*N+i;M.h[q]=f(O+i*C,O+j*C,M.h[q],q)}};
const blank=()=>({h:new Float32Array(N*N),w:new Float32Array(N*N).fill(NaN),rv:new Uint8Array(N*N),rl:[],src:[],roads:[],rails:[]});
/* 四周落到海里。keep(x,z) 是 1 的地方不落（进城的路要过） */
const rim=(M,F,o={})=>each(M,(x,z,h,q)=>{const an=Math.atan2(z,x),cs=Math.cos(an)*1.7,sn=Math.sin(an)*1.7,e=Math.pow(Math.pow(Math.abs(x),4.5)+Math.pow(Math.abs(z),4.5),1/4.5)-(2790+330*F.fbm(cs*2+3,sn*2-5,4)+60*F.fbm(x/200,z/200)+(o.r||0));if(e<-200||Math.abs(z+40)<70&&x<0&&x>-2700&&h>-1)return h;return mix(h,-6,sm((e+200)/260))});
/* 海：低于海面、又跟图边连着的地方 */
const sea=M=>{const Q=[],S=new Uint8Array(N*N);for(let i=0;i<N;i++)for(const q of[i,(N-1)*N+i,i*N,i*N+N-1])if(M.h[q]<-1.2&&!S[q]){S[q]=1;Q.push(q)}while(Q.length){const q=Q.pop(),i=q%N;for(const k of[i?q-1:-1,i<N-1?q+1:-1,q-N,q+N])if(k>=0&&k<N*N&&!S[k]&&M.h[k]<-1.2){S[k]=1;Q.push(k)}}M.sea=S;for(let q=0;q<N*N;q++)if(S[q]&&!(M.w[q]>-1.2))M.w[q]=-1.2};
/* 路下面的走廊：铺平 */
const lane=(M,P,H,w=46,b=90)=>{const L=spline(P),{D,S}=near(L,w+b);for(let q=0;q<N*N;q++){const d=D[q];if(d>w+b||M.rv[q])continue;const t=typeof H==='function'?H(S[q]/L[L.length-1].s):H;M.h[q]=mix(t,M.h[q],sm((d-w)/b))}};
const flat=(M,x0,z0,r,H,b=160,F)=>each(M,(x,z,h,q)=>{if(M.rv[q])return h;const d=Math.hypot(x-x0,z-z0)-r+(F?60*F.fbm(x/200,z/200):0);return d>b?h:mix(H,h,sm(d/b))});

const DEF={
 canyon2:{n:'大峡谷',hard:3,theme:'canyon',d:'高原被一条大河切开，两岸是二十多米的悬崖。架桥、修大坝最好的地方。',tag:['悬崖','大坝','架高桥'],cam:[60,-40,900,.7],
  make(){const F=mkN(11),M=blank(),H=34;each(M,(x,z)=>{/* 台地一层一层 */let v=F.fbm(x/900+3,z/900-2,4)*1.15+.12*F.fbm(x/170,z/170,3);const dC=Math.hypot(x+60,z)/1000;v-=.55*sm(1.25-dC);const T=[[.02,24],[.2,26],[.38,34]];let h=H+1.1*F.fbm(x/240,z/240,3);for(const[t,k]of T)h+=k*sm((v-t)/.045);if(v>.38)h+=26*sm((v-.38)/.25)*F.rid(x/420,z/420);return h});
   flat(M,-60,0,430,H,170,F);lane(M,[[-3200,-40],[-1500,-40],[-380,-40]],H,50,110);lane(M,[[-300,3200],[-240,1900],[-330,1200],[-300,520]],H,40,90);
   const L=spline([[1500,-3200],[1250,-2500],[700,-1900],[820,-1300],[430,-820],[250,-420],[330,-60],[240,330],[420,760],[260,1200],[640,1750],[520,2350],[900,3200]]).filter(p=>p.z>-2400),st=[[0,30],[950,23],[1900,16.5],[2900,9],[4100,4],[5000,.6],[5900,-1.2]];
   carve(M,L,st,{w:s=>44+10*Math.sin(s/300),deep:3.4,riv:1,R:330,bank:(d,s,lv,h)=>{const top=h,ledge=lv+(top-lv)*.42;return d<14?lv+1.1+d*.06:d<34?mix(lv+1.9,ledge,sm((d-14)/20)):d<52+16*F.fbm(s/90,d/60)?ledge+ (d-34)*.05:mix(ledge+1,top+3,sm((d-52)/34))}});
   rim(M,F);M.src=[{x:L[4].x,z:L[4].z,q:.8}];M.roads=[[[-2600,-40],[-1500,-40],[-380,-40]],[[-300,2600],[-240,1900],[-330,1200],[-300,520]]];M.H=H;return M}},
 isles:{n:'群岛',hard:2,theme:'tropic',d:'海上大大小小十来个岛，要靠桥连起来。沙滩多，适合港口和旅游。',tag:['海岛','跨海桥','港口'],cam:[0,0,1300,.6],
  make(){const F=mkN(29),M=blank(),I=[[-40,0,640,4,0],[-1250,-40,430,4,0],[-2350,-40,360,4,0],[150,-1330,520,4,58],[1180,-560,430,4,20],[1120,560,520,4,0],[250,1350,560,4,34],[-1050,1150,400,4,70],[-1150,-1250,420,4,0],[2050,120,380,4,46],[1950,1450,360,4,0],[1750,-1650,420,4,90],[-2050,-1750,360,4,30],[-2150,1550,380,4,0]];each(M,(x,z)=>{let h=-7;for(const[a,b,r,H,p]of I){const an=Math.atan2(z-b,x-a),d=Math.hypot(x-a,z-b)/(r*(1+.62*F.fbm(Math.cos(an)*1.5+a*.013,Math.sin(an)*1.5+b*.017,3)+.16*F.fbm(x/130,z/130,3)));let v=d<1.35?mix(H,-7,sm((d-.86)/.34)):-7;if(p&&d<.75)v+=p*Math.pow(sm(1-d/.75),1.3)*(.55+.75*F.rid(x/260,z/260));h=Math.max(h,v)}return h});
   for(const x of[-2350,-1250])lane(M,[[x-260,-40],[x+260,-40]],4,60,60);flat(M,-120,0,330,4,120);rim(M,F,{r:120});M.roads=[[[-2600,-40],[-1500,-40],[-380,-40]],[[2600,300],[1500,300],[450,300]]];M.H=4;return M}},
 snow:{n:'雪山河谷',hard:2,theme:'boreal',d:'两边是雪山，雪水从高处冲下来，有几道大瀑布。谷底平，山坡要绕着上。',tag:['雪山','瀑布','盘山路'],cam:[100,-100,1100,.2],
  make(){const F=mkN(53),M=blank(),H=13,ax=z=>120*Math.sin(z/620)+90*Math.sin(z/1500+1);each(M,(x,z)=>{const d=Math.abs(x-ax(z)-40)-(560+110*F.fbm(z/500,3.3,3)+70*Math.sin(z/780)),t=sm(d/900);let h=H+1.3*F.fbm(x/260,z/260,3);if(d>0)h+=t*(55+150*F.rid(x/760+2,z/760,6))+d*.035;h+=34*sm((-z-1750)/650)*(1-t);return h});
   lane(M,[[-300,3200],[-260,1900],[-200,1100],[-220,300],[-240,-40]],H,46,130);flat(M,-120,0,380,H,120,F);
   const R1=spline([[260,-2650],[180,-2100],[330,-1500],[230,-900],[340,-420],[270,60],[380,520],[250,1050],[420,1650],[300,2300],[420,3200]]).filter(p=>p.z>-2400);
   carve(M,R1,[...auto(M,R1.filter(p=>p.s<1500),9,44,44,11.4).filter(q=>q[1]>11.5),[1500,11.4],[2700,8.2],[3900,4.2],[4800,-1.2]],{w:s=>40+9*Math.sin(s/260),deep:3,riv:1,R:240,bank:(d,s,lv,h)=>mix(lv+.4+Math.min(1.3,d*.09),h,sm(d/80))});
   for(const[P,a]of[[[[1500,-700],[1150,-640],[900,-560],[720,-520],[560,-480],[350,-430]],0],[[[-1500,560],[-1150,600],[-880,650],[-700,690],[-420,720],[40,700],[340,640]],1]]){const L=spline(P),e=L[L.length-1].s,s0=e*.42;carve(M,L,auto(M,L,12,26,null,a?8.2:11.4),{w:26,deep:2,riv:1,R:170,bank:(d,s,lv,h)=>d<8?lv+.5+d*.12:mix(lv+1.5,h,sm((d-8)/60))});M.src.push({x:L[4].x,z:L[4].z,q:.150})}
   rim(M,F);M.src.push({x:R1[4].x,z:R1[4].z,q:.440});M.roads=[[[-300,2600],[-260,1900],[-200,1100],[-220,380]],[[-500,-2600],[-300,-1700],[-100,-800]]];M.H=H;return M}},
 delta2:{n:'河口平原',hard:1,theme:'temp',d:'大河在这里分成几条流进海。地最平、水最多，第一次玩选这张。',tag:['新手','平坦','水多'],cam:[80,0,900,.8],
  make(){const F=mkN(71),M=blank(),H=2.2;each(M,(x,z)=>{const c=x-(1750+260*F.fbm(z/520,.7,3)+120*Math.sin(z/300));let h=H+.35*F.fbm(x/300,z/300,2);h+=26*Math.pow(sm((-x-1250)/900+.35*F.fbm(x/500,z/500)),1.2)*(.5+F.rid(x/500,z/500))*sm((Math.abs(z+40)-120)/260);return mix(h,-7,sm((c+90)/220))});
   lane(M,[[-3200,-40],[-380,-40]],H,46,90);lane(M,[[-300,-3200],[-300,-900]],H,40,70);const k={w:62,deep:4.2,riv:1,R:190,bank:(d,s,lv,h)=>Math.min(h,lv+.6+Math.min(1,d*.08)+d*.03)};const st=[[0,-.2],[900,-.7],[2200,-1.2]];
   const T=spline([[-1500,3200],[-1100,2500],[-600,1900],[-350,1450]]).filter(p=>p.z<2400);carve(M,T,[[0,1.4],[900,.6],[1500,-.2]],{...k,w:74});for(const[P,w]of[[[[-350,1450],[150,1050],[300,560],[360,0],[620,-620],[1150,-1050],[2100,-1350]],58],[[[-350,1450],[350,1280],[950,900],[1500,560],[2300,420]],52],[[[-350,1450],[300,1650],[1000,1750],[2300,1950]],46],[[[360,0],[800,-60],[1300,-260],[2200,-420]],40]])carve(M,spline(P),st.map(q=>[q[0],q[1]]),{...k,w});
   for(const[x,z,r]of[[1300,150,150],[1250,1250,130],[950,-1500,170],[-900,-1000,120]])each(M,(a,b,h,q)=>{const d=Math.hypot(a-x,b-z)/(r*(1+.3*F.fbm(a/150,b/150)));if(d<1.25){const v=mix(-4.5,h,sm((d-.7)/.5));if(d<1&&!(M.w[q]>-9))M.w[q]=-1.2;return Math.min(h,v)}return h});
   rim(M,F);M.src=[{x:T[6].x,z:T[6].z,q:1.000}];M.roads=[[[-2600,-40],[-1500,-40],[-380,-40]],[[-300,-2600],[-300,-1500],[-300,-900]]];M.H=H;return M}},
 volcano:{n:'火山湖',hard:3,theme:'temp',d:'一座大火山，山顶有个湖，水从缺口一级一级冲下来。修坝发电，坡地难修路。',tag:['火山','高山湖','水力发电'],cam:[150,-300,1500,.5],
  make(){const F=mkN(97),M=blank(),H=8,vx=520,vz=-1250;each(M,(x,z)=>{const an=Math.atan2(z,x),R=2350*(1+.17*F.fbm(Math.cos(an)*1.6+4,Math.sin(an)*1.6,4)),c=Math.hypot(x,z)-R;let h=H+1.5*F.fbm(x/280,z/280,3)+20*sm(F.fbm(x/620+9,z/620,3)*2.2-.35)*F.rid(x/300,z/300);const d=Math.hypot(x-vx,z-vz)*(1+.09*F.fbm(x/260,z/260,3));if(d<1130){const e=Math.pow(1-d/1130,1.7)*330*(.84+.28*F.rid(x/300,z/300));h=Math.max(h,H+e*sm((1130-d)/200));if(d<330)h=Math.min(h,mix(136,196,sm((d-190)/140))+5*F.fbm(x/60,z/60))}return mix(h,-7,sm((c+80)/200))});
   lane(M,[[-3200,-40],[-380,-40]],H,46,120);flat(M,-80,60,410,H,140,F);
   for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=O+i*C,z=O+j*C,q=j*N+i,d=Math.hypot(x-vx,z-vz);if(d<215&&M.h[q]<149.5){M.w[q]=150;M.h[q]=Math.min(M.h[q],mix(134,149,sm((d-90)/115)))}}
   const L=spline([[470,-1180],[380,-1010],[300,-820],[340,-600],[250,-380],[310,-60],[230,260],[380,650],[250,1100],[500,1650],[380,2100],[520,2900]]);carve(M,L,[[0,150],...auto(M,L.filter(p=>p.s>190&&p.s<1000),13,26,150,5.6).filter(q=>q[1]>5.7),[1000,5.6],[1150,5.4],[2300,1.6],[3000,-1.2]],{w:s=>s<950?26:42,deep:2.8,riv:1,R:210,bank:(d,s,lv,h)=>d<8?lv+.5+d*.12:mix(lv+1.5,h,sm((d-8)/(s<950?46:70)))});
   rim(M,F,{r:200});M.src=[{x:vx,z:vz,q:.600}];M.roads=[[[-2600,-40],[-1500,-40],[-380,-40]],[[-100,2600],[-100,1700],[-100,800]]];M.H=H;return M}},
 oasis:{n:'沙漠绿洲',hard:3,theme:'desert',d:'四面是沙丘和红石头山，只有一小片湖。水不够用，要从远处山里引过来。',tag:['缺水','引水渠','沙丘'],cam:[0,0,1000,.9],
  make(){const F=mkN(131),M=blank(),H=9;each(M,(x,z)=>{const du=8*Math.pow(Math.abs(F.n2(x/210+F.fbm(x/700,z/700)*1.6,z/520)),1.4)+2.2*F.fbm(x/160,z/160,2);let h=H+du*sm((Math.hypot(x+40,z)-430)/380);const v=F.fbm(x/800+7,z/800-4,4);h+=46*sm((v-.2)/.05)+20*sm((v-.36)/.05);h+=(60+130*F.rid(x/600,z/600))*sm((-z-1650)/600);return h});
   lane(M,[[-3200,-40],[-380,-40]],H,46,130);lane(M,[[3200,220],[1500,240],[520,160]],H,40,120);flat(M,-60,0,420,H,170,F);
   for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=O+i*C,z=O+j*C,q=j*N+i,d=Math.hypot((x-290)/1.35,z-250)*(1+.2*F.fbm(x/120,z/120));if(d<150){const v=mix(3.2,H,sm((d-55)/70));if(v<M.h[q])M.h[q]=v;if(M.h[q]<7.2)M.w[q]=7.2}}
   const L=spline([[-700,-2350],[-560,-2050],[-660,-1750],[-520,-1420],[-620,-1150]]).filter(p=>p.z>-2330);carve(M,L,auto(M,L,10,30,null,8.2),{w:28,deep:2.6,riv:1,R:170,bank:(d,s,lv,h)=>d<8?lv+.5+d*.12:mix(lv+1.5,h,sm((d-8)/54))});each(M,(x,z,h,q)=>{const d=Math.hypot(x+620,z+1060)/150;if(d<1.2&&!(M.w[q]>20)){const v=mix(4.6,h,sm((d-.6)/.5));if(v<7.5)M.w[q]=7.6;return Math.min(h,v)}return h});
   rim(M,F);M.src=[{x:L[5].x,z:L[5].z,q:0.400},{x:290,z:250,q:0.012}];M.sink=[{x:-620,z:-1060,lv:7.7,r:120}];M.roads=[[[-2600,-40],[-1500,-40],[-380,-40]],[[2600,220],[1500,240],[520,160]]];M.H=H;return M}}
};
const cache={};G.GENMAPS={N,O,C,DEF,get(id){if(!DEF[id])return null;if(!cache[id]){for(const k in cache)delete cache[k];const M=DEF[id].make();sea(M);cache[id]=M}return cache[id]}};
if(typeof module!=='undefined')module.exports=G.GENMAPS;
})(typeof globalThis!=='undefined'?globalThis:window);
