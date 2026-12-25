const S0=require('./sim.js');const L=require('./link.js');const SIM=globalThis.SIM||S0.SIM||S0,XR=require('../xin/city.js');
const C=SIM.City.fresh({id:'island',theme:'temp'});let n=C.net;console.log('段',n.segs.size,'X路',n.X.R.size,'锁',n.X.lk.size,'格',C.cells.length,'入口',n.entNodes().length);
const un=[...n.unlocked];console.log('地块',un);const J=[...n.X.J.values()].filter(j=>n.inBounds(j)).map(j=>[Math.round(j.x),Math.round(j.z),n.X.deg(j.id)]);console.log(J.join(' | '));
