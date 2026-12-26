import re
L=[l.split() for l in open('/home/claude/nc/sz.txt') if l.strip()]
s=open('/home/claude/nc/sim.js',encoding='utf-8').read()
t='/*SZ*/for(const[k,w,d]of'+'['+','.join("['%s',%s,%s]"%tuple(l) for l in L)+'])if(SV[k]){SV[k].w=w;SV[k].d=d}/*/SZ*/'
s=re.sub(r'/\*SZ\*/.*?/\*/SZ\*/',lambda _:t,s,flags=re.S);open('/home/claude/nc/sim.js','w',encoding='utf-8').write(s);print(len(L))
