import subprocess,json,sys
from PIL import Image
import array
js='''const G=require('./maps.js');const fs=require('fs');for(const id of Object.keys(G.DEF)){const t=Date.now(),M=G.get(id);const N=641,b=Buffer.alloc(N*N*3);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const q=j*N+i,h=M.h[q];const hx=i<N-1?M.h[q+1]-h:0,hz=j<N-1?M.h[q+N]-h:0;let l=Math.max(.25,Math.min(1.35,1-(hx+hz)*.09));let c=h<14?[110,150,80]:h<40?[150,150,95]:h<80?[160,130,95]:h<130?[140,130,120]:[240,240,245];if(M.w[q]>h){const d=Math.min(1,(M.w[q]-h)/5);c=[60*(1-d)+20,130-50*d,190-20*d];l=1}b[q*3]=Math.min(255,c[0]*l);b[q*3+1]=Math.min(255,c[1]*l);b[q*3+2]=Math.min(255,c[2]*l)}fs.writeFileSync('/tmp/map_'+id+'.rgb',b);let hi=-99;for(const v of M.h)hi=Math.max(hi,v);console.log(id,Date.now()-t+'ms','最高',hi.toFixed(0),'水源',JSON.stringify(M.src.map(s=>[s.x|0,s.z|0,s.q])))}'''
print(subprocess.run(['node','-e',js],capture_output=True,text=True))
ids=['canyon2','isles','snow','delta2','volcano','oasis'];W=Image.new('RGB',(641*3+20,641*2+10),'white')
for k,i in enumerate(ids):
  im=Image.frombytes('RGB',(641,641),open(f'/tmp/map_{i}.rgb','rb').read());W.paste(im,((k%3)*651,(k//3)*651))
W.save('/tmp/maps.png')
