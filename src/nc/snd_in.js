/* ================= 声音：音乐、环境声、操作音，三样分开管 =================
   照天际线的做法：音乐是电台；环境声跟着镜头走，看着哪就听见哪，离远了变小；晚上和白天不一样 */
{const NC=window.__nc,LV=[0,.35,.7,1.1],LN=['关','小','中','大'];let V={m:2,a:2,f:2};try{V={...V,...JSON.parse(localStorage.getItem('tianji-vol')||'{}')}}catch(e){}
 const BUF=new Map(),U='nc/snd/',get=n=>{if(BUF.has(n))return BUF.get(n);const p=fetch(U+n+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((k,j)=>AC.decodeAudioData(b,k,j))).catch(()=>{BUF.delete(n);return null});BUF.set(n,p);return p};
 let MS=null,G={},live=0,cur=null,nextT=0,songs=[],lastS='',ld=0,rainS=null;const S=window.__snd={V,G,log:[],env:null,get cur(){return cur&&cur.n}};
 const lv=()=>{if(!AC)return;const t=AC.currentTime;for(const[k,g]of[['m',V.m],['a',V.a],['f',V.f]])G[k].gain.setTargetAtTime((k==='m'?(musOn?1.1:0):sndOn?(k==='a'?1.15:.75):0)*LV[g],t,.12)};
 S.set=(k,x)=>{V[k]=x;try{localStorage.setItem('tianji-vol',JSON.stringify(V))}catch(e){}if(k==='m'&&x&&!musOn){musOn=true;try{localStorage.setItem('tianji-music','1')}catch(e){}}lv()};S.name=k=>LN[V[k]];
 audioInit=()=>{if(AC||!sndOn&&!musOn)return;try{AC=new(window.AudioContext||window.webkitAudioContext)();MS=AC.createDynamicsCompressor();MS.threshold.value=-12;MS.ratio.value=5;MS.connect(AC.destination);for(const k of'maf'){G[k]=AC.createGain();G[k].gain.value=0;G[k].connect(MS)}FXG=G.f;AMG=G.a;lv();for(const n of['tap','ok','bad','road','del','build','zone'])get(n)}catch(e){AC=null}};
 /* 放一声：音量、左右、远近（远了发闷）、音高稍微变一变，免得每次都一样 */
 const play=(n,g,v,o={})=>{if(!AC||AC.state!=='running'||live>14)return;live++;get(n).then(b=>{if(!b||!AC){live--;return}const s=AC.createBufferSource();s.buffer=b;s.playbackRate.value=o.r||1;const a=AC.createGain();a.gain.value=v;let q=s;if(o.f){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=o.f;q.connect(f);q=f}if(o.p&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=clamp(o.p,-.85,.85);q.connect(p);q=p}q.connect(a);a.connect(G[g]);s.onended=()=>{live--;a.disconnect()};s.start();S.log.push(n);if(S.log.length>400)S.log.shift()})};S.play=play;
 /* ---- 操作音 ---- */
 const FX={bad:['bad',.7],del:['del',.85],road:['road',.9],build:['build',.85],zone:['zone',.55],money:['money',.7],mile:['mile',.9],boom:['boom',1],click:['tap',.4],ok:['ok',.45]};let lf=0,lk='';
 sfx=(k,force)=>{if(!AC||!sndOn)return;const n=performance.now(),x=FX[k]||FX.ok;if(!FX[k]||k==='ok')k='ok';if(n-lf<(force?60:160)||k==='ok'&&n-lf<700)return;lf=n;lk=k;play(x[0],'f',x[1],{r:k==='zone'?[1,1.122,1.26,1.498][Math.random()*4|0]:.97+Math.random()*.06})};
 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button,.u2row,[data-a]');if(b&&!b.disabled&&performance.now()-lf>90){const t0=lf;setTimeout(()=>{if(lf===t0)play('tap','f',.4)},30)}},true);
 /* ---- 音乐：电台 ---- */
 RADIO.splice(0,9,'跟着白天黑夜换','轻快的','安静的');if(station>2)station=0;
 const list=()=>{if(NC.inTitle())return['m0'];const n=!!city.night;return station===1?['m1','m3','m2']:station===2?['m0','m4','m5','m2']:n?['m4','m5']:['m1','m3','m2','m0']};
 const stop=(f=1.2)=>{if(!cur)return;const c=cur;cur=null;try{c.g.gain.cancelScheduledValues(AC.currentTime);c.g.gain.setTargetAtTime(0,AC.currentTime,f/3);c.s.onended=null;c.s.stop(AC.currentTime+f*1.6)}catch(e){}};
 const song=()=>{if(!AC||AC.state!=='running'||!musOn||!V.m||cur||ld||performance.now()<nextT)return;const L=list();if(!songs.length||songs.some(n=>!L.includes(n)))songs=L.slice().sort(()=>Math.random()-.5);if(songs[0]===lastS&&songs.length>1)songs.push(songs.shift());const n=songs.shift();ld=1;
  fetch(U+n+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((k,j)=>AC.decodeAudioData(b,k,j))).then(b=>{ld=0;if(!musOn||cur||!list().includes(n))return;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;g.gain.value=0;g.gain.setTargetAtTime(1,AC.currentTime,.5);s.connect(g);g.connect(G.m);s.onended=()=>{cur=null;nextT=performance.now()+(NC.inTitle()?2500:5000+Math.random()*9000)};s.start();cur={s,g,n};lastS=n}).catch(()=>{ld=0;nextT=performance.now()+20000})};
 radioStart=()=>{lv();nextT=0};musStart=()=>{audioInit();lv();nextT=0};musStop=()=>{stop(.6);lv()};
 radioNext=()=>{station=(station+1)%RADIO.length;musOn=true;try{localStorage.setItem('tianji-radio',station);localStorage.setItem('tianji-music','1')}catch(e){}songs=[];stop(.8);nextT=performance.now()+900;lv();toast('电台：'+RADIO[station])};
 /* ---- 环境声 ---- */
 const vP=new THREE.Vector3(),pan=(x,z)=>{vP.set(x,0,z).project(camera);return clamp(vP.x,-1,1)*.75};let eT=0,E=null,cT=0,sT=0,CARS=[],HW=[];
 const look=()=>{const R=clamp(cam.dist*.75,70,520),x0=cam.tx,z0=cam.tz,e={r:0,c:0,i:0,o:0,cons:null,n:0,sch:null,trn:null,wet:0,emg:null,clk:null};const P={r:null,c:null,i:null};
  for(const b of city.bld.values()){const dx=b.x-x0,dz=b.z-z0;if(dx>R||dx<-R||dz>R||dz<-R)continue;e.n++;if(b.cons>0){if(!e.cons||Math.random()<.3)e.cons=b;continue}const k=b.zn&&b.zn[0];if(k in P){e[k]++;if(!P[k]||Math.random()<1/e[k])P[k]=b}else e.o++}e.P=P;
  for(const s of city.svc.values()){const dx=s.x-x0,dz=s.z-z0;if(Math.abs(dx)>R||Math.abs(dz)>R)continue;if(/school|elem|high|uni/.test(s.type))e.sch=s;else if(/train|metro|mono|tram/.test(s.type))e.trn=s;else if(/church|hall|clock|city/.test(s.type))e.clk=s}
  CARS=[];HW=[];const T=city.traffic;for(const v of T.veh){const q=v.lp;if(!q)continue;const dx=q.x-x0,dz=q.z-z0;if(Math.abs(dx)>R||Math.abs(dz)>R)continue;if(v.emg)e.emg=q;if((v.v||0)<5)continue;(v.v>26?HW:CARS).push(v)}
  try{for(const[a,b]of[[0,0],[.6,0],[-.6,0],[0,.6],[0,-.6]])if(SIM.WAT.depth(x0+a*R,z0+b*R)>.3){e.wet++;e.wp=e.wp||{x:x0+a*R,z:z0+b*R}}}catch(x){}
  e.R=R;e.urb=Math.min(1,e.n/(R*R*4/1e4*7+1));return e};
 ambient=()=>{if(!AC)return;song();if(!sndOn||!V.a||AC.state!=='running'||document.hidden)return;const now=performance.now();if(NC.inTitle())return;if(now-eT>800||!E){eT=now;E=S.env=look()}if(now-cT<100)return;const dt=Math.min(.5,(now-cT)/1000);cT=now;
  /* 近大远小：贴地最响，拉到看全城几乎听不见 */const d=cam.dist,z=clamp(1-Math.log(d/45)/Math.log(1500/45),0,1),F=clamp(9000*Math.pow(60/Math.max(60,d),.75),900,9000),run=spd>0,nt=!!city.night,cold=/winter/.test(SIM.MAPC.theme||''),wetW=wx.k==='rain'||wx.k==='snow',hit=r=>Math.random()<r*dt,at=(n,v,p,r)=>play(n,'a',v,{f:F,p:p?pan(p.x,p.z)+(Math.random()-.5)*.2:(Math.random()-.5)*1.2,r:(r||1)*(.94+Math.random()*.12)});
  if(z<=.02)return;const pick=A=>A[Math.random()*A.length|0],fresh=A=>{const v=pick(A);if(now-(v._sn||-1e9)<9000)return null;v._sn=now;return v};
  /* 车：挑真的在跑的那辆，从它那边响过去 */if(run){if(CARS.length&&hit(Math.min(1.5,.18+CARS.length*.045))){const v=fresh(CARS);if(v&&v.lp)at(v.type==='truck'||v.type==='bus'?'truck':pick(['car1','car2','car3']),.34*z,v.lp)}if(HW.length&&hit(Math.min(1.9,.25+HW.length*.06))){const v=fresh(HW);if(v&&v.lp)at(v.type==='truck'?'truck':pick(['fast1','fast2','car1']),.36*z,v.lp)}
   if(CARS.length>14&&!nt&&hit(.035))at(pick(['horn1','horn2']),.16*z,pick(CARS).lp);if(E.emg&&now>sT){sT=now+4600;at(pick(['sir1','sir2']),.3*z,E.emg,1)}
   if(E.cons&&!nt&&hit(.5))at(pick(['ham1','ham2','ham1','saw']),.36*z,E.cons);if(E.i&&hit(Math.min(.5,.1+E.i*.03)))at(pick(['fac1','fac2']),.34*z,E.P.i);
   if(E.c&&!nt){if(hit(Math.min(.22,.03+E.c*.012)))at(pick(['shop','cash','bell']),.22*z,E.P.c);if(E.c>5&&CARS.length>5&&hit(.07))at('walk',.16*z,E.P.c,1)}
   if(E.sch&&!nt&&hit(.018))at('school',.24*z,E.sch,1);if(E.trn&&hit(.05))at(Math.random()<.75?'train':'thorn',.32*z,E.trn);if(E.r>8&&!nt&&hit(.02))at('bell',.2*z,E.P.r)}
  /* 鸟：树多房少的地方叫得多，小区里也有几只；冬天、下雨、夜里不叫 */const nat=1-E.urb*.8;if(!cold&&!wetW){if(!nt){if(hit(.42*nat))at(pick(['bird1','bird2','bird3','bird4']),.26*z*(.5+Math.random()*.5));if(E.r&&hit(.05))at('dove',.24*z,E.P.r)}else{if(hit(.5*nat))at(pick(['cric1','cric2']),.17*z);if(E.urb<.4&&hit(.03))at('owl',.24*z)}}
  if(E.wet){if(hit(.2+E.wet*.14))at(pick(['lap1','lap2']),.26*z,E.wp);if(E.wet>2&&!nt&&hit(.05))at('gull',.2*z,E.wp);if(E.wet>2&&hit(.008))at('ship',.24*z,E.wp,1)}
  if(wx.k==='rain'&&hit(.012))play('thun','a',.5,{p:Math.random()-.5});
  if(wx.k==='rain'&&!rainS){rainS=1;get('rain').then(b=>{if(!b){rainS=null;return}const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;s.loop=true;g.gain.value=0;g.gain.setTargetAtTime(.16,AC.currentTime,1.5);s.connect(g);g.connect(G.a);s.start();rainS={s,g}})}else if(wx.k!=='rain'&&rainS&&rainS.s){const q=rainS;rainS=null;q.g.gain.setTargetAtTime(0,AC.currentTime,.8);q.s.stop(AC.currentTime+4)}};
 /* 白天黑夜、进城出城：换歌 */let was='';setInterval(()=>{if(!AC)return;lv();const k=NC.inTitle()?'t':'c';if(cur&&k!==was&&was){stop(2);nextT=performance.now()+2600;songs=[]}was=k;if(NC.inTitle())song()},700);
 document.addEventListener('visibilitychange',()=>{if(!AC)return;document.hidden?AC.suspend():AC.resume()});
 /* App 里不用等手指点，打开就有音乐 */setTimeout(()=>{audioInit()},600)}
