
/* ---------- 消息：照天际线，小事只在楼上冒图标，都收进「消息」里；大事才弹 ---------- */
{const NC=window.__nc,ML=[];let un=0;const bt=document.createElement('div');bt.innerHTML='<button id="nc_msg" aria-label="消息"><svg viewBox="0 0 24 24"><path d="M6 16.500V11a6 6 0 0112 0v5.500l1.500 2h-15zM10 21h4"/></svg><i></i></button>';document.getElementById('nc_top').insertBefore(bt,document.getElementById('nc_top').lastElementChild);
 const pn=document.createElement('div');pn.id='nc_ml';document.body.appendChild(pn);const mn=document.createElement('div');mn.id='nc_mn';document.body.appendChild(mn);
 const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c])),day=d=>(Math.floor(d/360)+1)+'年'+(Math.floor(d%360/30)+1)+'月',key=s=>s.replace(/[\d,.%¥]+/g,'').slice(0,18);
 const log=(t,red)=>{t=htxt(String(t));const k=key(t),o=ML.find(m=>m.k===k);if(o){o.t=t;if(city.day-o.d<90)return;o.d=city.day;ML.splice(ML.indexOf(o),1);ML.unshift(o)}else ML.unshift({k,t,d:city.day});if(ML.length>40)ML.pop();if(red&&!pn.classList.contains('on')){un++;bt.classList.add('new')}if(pn.classList.contains('on'))draw()};
 NC.log=log;
 /* 边上一小条：成就、任务。一次来好几个就合成一条 */
 let q=[],qt=0;window.__mini=s=>{log(s,false);q.push(s);clearTimeout(qt);qt=setTimeout(()=>{if(document.body.classList.contains('nc-t')){q=[];return}mn.textContent=q.length>1?'完成了 '+q.length+' 个目标，点铃铛看':q[0];q=[];mn.classList.add('on');setTimeout(()=>mn.classList.remove('on'),3200)},700)};
 /* 现在的问题：点一下，镜头飞过去 */
 const NM={fire:'着火了',flood:'被水淹了',ab:'废弃了',noroad:'没连上路',power:'没电',water:'没水',sewage:'污水排不出去',garbage:'垃圾没人收',dead:'等灵车',sick:'有人生病',crime:'有小偷',goods:'缺货',workers:'招不到人',dep:'资源挖完了'};
 const now=()=>{const M={};for(const b of city.bld.values()){const k=bIssue(b);if(k)(M[k]||(M[k]=[])).push(b)}return Object.keys(NM).filter(k=>M[k]).map(k=>[k,M[k]])};const at={};
 function draw(){const P=now();let a='';try{a=city.st.pop<50&&city.growWhy()?viewTip():advise()}catch(e){}const H=`<div class="mh"><b>消息</b><button data-x="1" aria-label="关闭">✕</button></div>${P.length?P.map(([k,L])=>`<button class="mp" data-k="${k}"><i style="background:${ICO[k][1]}">${ICO[k][0]}</i><span>${L.length} 栋${NM[k]}</span><u>去看</u></button>`).join(''):'<p class="mo">城里现在没有问题</p>'}${a?`<p class="ma"><b>建议</b>${esc(a)}</p>`:''}${ML.length?'<h4>最近</h4>'+ML.slice(0,14).map(m=>`<p class="mr"><u>${day(m.d)}</u>${esc(m.t)}</p>`).join(''):''}<button class="mz" data-chirp="1">居民说了什么</button>`;if(H!==lH||!pn.firstChild){lH=H;pn.innerHTML=H}}let lH='';
 const show=v=>{pn.classList.toggle('on',v);if(v){un=0;bt.classList.remove('new');showInfo(null);draw()}};bt.querySelector('button').onclick=()=>show(!pn.classList.contains('on'));
 pn.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.x)return show(false);if(b.dataset.chirp){show(false);openMenu('chirp');return}const L=(now().find(x=>x[0]===b.dataset.k)||[])[1];if(!L)return draw();const i=at[b.dataset.k]=((at[b.dataset.k]??-1)+1)%L.length,h=L[i];cam.tx=h.x;cam.tz=h.z;cam.dist=Math.min(cam.dist,170);updCam()};
 const ac=afterChange;afterChange=function(){if(document.body.classList.contains('nc-t')){ML.length=0;un=0;bt.classList.remove('new');show(false)}return ac.apply(this,arguments)};
 const st=setTool;setTool=function(t){show(false);return st.apply(this,arguments)};
 /* 提示条：不修东西的时候不出来，内容进消息里 */
 const tu=tipUpd;tipUpd=function(){tu();if(tool==='view'){const t=$('#tip');t.classList.add('hide');clearTimeout(tipHT)}};
 chirpShow=()=>{};
 const as=abnShow;abnShow=a=>{log(a.t+(a.d?'：'+a.d:''),true);if(/城市升级|没钱|破产|灾|撤离/.test(a.t))as(a)};
 const sd=showDis;showDis=function(e){if(/forest|lightning/.test(e.kind)){log((e.kind==='forest'?'森林着火，':'打雷引起火灾，')+(e.hit||0)+' 栋房子着火',true);drawBuildings();return}log('发生了灾害，'+(e.hit||0)+' 栋房子受损',true);return sd(e)};
 let lt=0,neg=0;const tk=NC.tick;NC.tick=n=>{tk(n);if(n-lt<1500||document.body.classList.contains('nc-t'))return;lt=n;if(city.money<0&&!neg){neg=1;abnShow({t:'没钱了',d:'先别扩建，等税收进来；或者去「菜单 → 预算税率」看哪里花得多'})}else if(city.money>5000)neg=0;if(pn.classList.contains('on')&&!pn.matches(':hover'))draw()}}
