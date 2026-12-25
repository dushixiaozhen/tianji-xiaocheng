/* 堵车判断：小城几十辆车 vs 真堵，看新旧规则各报几处 */
const L=require('./link.js'),SIM=globalThis.SIM,fs=require('fs');for(const f of['/home/claude/nc/site/demo.json']){const d=JSON.parse(fs.readFileSync(f));console.log(f,Object.keys(d).slice(0,12).join(),JSON.stringify(d).length)}
