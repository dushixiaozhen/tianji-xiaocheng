/* 一条人行道分里外两道：lt=0 走自己那道（靠右），lt=1 借旁边那道超人 */const wk1=(w,d)=>(d*w.side>0?1:-1)*(1-2*(w.lt||0)),wlat=(w,T)=>{const r=wk1(w,w.d);return(T.ped?T.w*(.2+.045*r):T.w/2+T.side*(.73+.16*r))*w.side};
function walkQ(L,dt,key,pos,dir,vel){const M=new Map();for(const w of L){const k=key(w);let a=M.get(k);if(!a)M.set(k,a=[]);a.push(w)}
 for(const a of M.values()){for(const w of a){w._p=pos(w);w._d=dir(w);/* 他现在占着哪道：正在换的两道都占 */const o=w._d>0?1:0;w._a=(w.lt||0)<.75?o:-1;w._b=(w.lt||0)>.25||w.ln?1-o:-1}
  for(const w of a){const d=w._d,V=vel(w),own=d>0?1:0,oth=1-own,G=w.key||(V>3?2.1:1);let gap=1e9,fv=0;const at=w.ln?oth:own;
   for(const q of a){if(q===w)continue;const e=(q._p-w._p)*d;if(e<0||e===0&&a.indexOf(q)>a.indexOf(w)||e>=gap)continue;if(q._a===at||q._b===at||w._a>=0&&w._b>=0&&(q._a===w._a||q._b===w._b)&&e<G*.9&&e>.0){gap=e;fv=q._d===d?(q.cv==null?vel(q):q.cv):-1}}
   const free=(ln,back,ahead,on)=>a.every(q=>{if(q===w||q._a!==ln&&q._b!==ln)return true;const e=(q._p-w._p)*d;return q._d===d?e<-back||e>ahead:e<-back||e>on});
   if(!w.ln&&(w.lt||0)<.05&&gap<G*2.6&&fv<V-.12&&free(oth,G*1.5,G*4.5,G*11))w.ln=1;else if(w.ln&&(free(own,G*1.4,G*1.8,G*1.8)))w.ln=0;
   w.cv=gap>G*2?V:gap<G*.95?0:Math.max(0,Math.min(V,Math.max(0,fv)+(gap-G)*.8));/* 迎面借道撞上了：借道的人让回去，让不开就慢慢侧身过 */if(!w.cv){w.st=(w.st||0)+dt;if(w.st>2.5){w.cv=V*.45;if(w.st>4.5)w.st=0}}else if(w.st)w.st=Math.max(0,w.st-dt);
   const t=w.ln?1:0;w.lt=(w.lt||0)+Math.max(-dt*1.5,Math.min(dt*1.5,t-(w.lt||0)))}}}
