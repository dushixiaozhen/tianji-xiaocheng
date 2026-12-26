import sys;sys.path.insert(0,'/home/claude/nc/snd_src')
from syn import *
O='/home/claude/nc/snd/'
MAJ=[0,2,4,5,7,9,11];MIN=[0,2,3,5,7,8,10]
def deg(k,sc,d,o=0):return k+sc[d%7]+12*(d//7+o)
Q={'':[0,4,7],'m':[0,3,7],'M7':[0,4,7,11],'m7':[0,3,7,10],'7':[0,4,7,10],'M9':[0,4,7,11,14],'m9':[0,3,7,10,14],'s':[0,5,7],'6':[0,4,7,9],'a':[0,4,7,14],'d':[0,3,6,10]}
def ch(s,b=48):
    m=re.match(r'([A-G]b?)(.*?)(?:/([A-G]b?))?$',s);r=N[m[1]];q=Q[m[2]];return r,[r+x for x in q],N[m[3]] if m[3] else r
def voice(s,lo,hi,prev=None):
    _,q,_=ch(s);best=None
    P=[sorted(lo+(x-lo)%12+ (12 if k&(1<<i) and lo+(x-lo)%12+12<=hi else 0) for i,x in enumerate(q)) for k in range(1<<len(q))]
    P=[p for p in P if len(set(p))==len(p) and all(b-a>1 for a,b in zip(p,p[1:]))] or P
    if prev is None:return min(P,key=lambda p:abs(np.mean(p)-(lo+hi)/2))
    return min(P,key=lambda p:abs(np.mean(p)-np.mean(prev))+sum(min(abs(x-y) for y in prev) for x in p)*.4)
def low(r,b):return b+(r-b)%12
# 旋律写法：每小节一串 "音级:拍数"，- 是休止；音级 1..7，加 ' 高八度，加 , 低八度，# 升半音
def mel(M,ins,txt,k,sc,t0,bt,g,pan=0,wet=.35,oct=0,leg=.95,**kw):
    t=t0
    for tok in txt.replace('|',' ').split():
        a,d=tok.split(':');d=float(d)
        if a!='-':
            n=int(a[0])-1;m=deg(k,sc,n,oct+a.count("'")-a.count(','))+a.count('#')-a.count('b');M.note(ins,m,t,d*bt*leg,g,pan,wet,**kw)
        t+=d*bt
    return t
D=dict(k=kick(),r=rim(),b=brush(),s=shk())
def drum(M,p,t,bt,g,sw=0):
    # p: 每个乐器16格
    for k,s in p.items():
        for i,c in enumerate(s):
            if c!='.':M.add(D[k],t+(i+(sw if i%2 else 0))*bt/4,g*{'k':.55,'r':.3,'b':.32,'s':.1}[k]*(1 if c=='x' else .5),{'s':.35,'r':-.25}.get(k,0),.12)

def title():
    # 清晨：钢琴分解和弦，弦乐铺底，长笛唱旋律
    bt=60/80;bar=4*bt;k=62
    A=['D','A/Db','Bm7','G','D','A/Db','GM7','As'];B=['Bm7','G','D','A','Em7','G','As','A'];P=['D','GM7']+A+A+B+A[:6]+['G','A','D']
    M=Mix(len(P)*bar);pv=None
    for i,c in enumerate(P):
        t=i*bar;r,q,b=ch(c);v=pv=voice(c,57,76,pv);full=2<=i;rich=i>=10
        M.note('pn',low(b,38),t,bar,.5,-.1,.2)
        if rich:M.note('bs',low(b,38),t,bar*.9,0.30,0,.05)
        for j,x in enumerate([0,1,2,1,len(v)-1,1,2,1]):M.note('pn',v[x%len(v)],t+j*bt/2,bt*1.2,.32+(.06 if j%4==0 else 0),.15,.35)
        if full:
            for x in v[:3]:M.note('st',x,t,bar*1.02,.12 if not rich else .17,.2,.4,rel=.7,att=.35)
        if rich and i%2==0:M.note('cel',v[-1]+12,t+bt*2,bt*2,.18,.5,.6)
    m1="5:1.5 3:.5 2:1 1:1 | 2:1.5 3:.5 2:1 7,:1 | 1:1.5 2:.5 3:1 5:1 | 4:2 3:1 2:1 | 5:1.5 3:.5 2:1 1:1 | 2:1 3:.5 4:.5 5:2 | 6:1.5 5:.5 3:1 1:1 | 2:3 -:1"
    m2="6:1 1':1 7:.5 6:.5 5:1 | 6:1.5 5:.5 4:1 3:1 | 3:1 5:1 1':1.5 7:.5 | 7:1 6:1 5:2 | 6:1 5:.5 4:.5 3:1 2:1 | 4:1.5 5:.5 6:1 1':1 | 2':2 1':1 6:1 | 7:3 -:1"
    m3="5:1.5 3:.5 2:1 1:1 | 2:1.5 3:.5 2:1 7,:1 | 1:1.5 2:.5 3:1 5:1 | 4:1 5:1 6:1 1':1 | 3':1.5 2':.5 1':1 5:1 | 7:1 6:.5 7:.5 5:2 | 6:1.5 5:.5 4:1 6:1 | 5:1.5 4:.5 2:2 | 1:4"
    mel(M,'fl',m1,k,MAJ,2*bar,bt,.34,-.15,.5,1,rel=.3);mel(M,'fl',m1,k,MAJ,10*bar,bt,.3,-.2,.5,1,rel=.3);mel(M,'vib',m1,k,MAJ,10*bar,bt,.22,.3,.5,0)
    mel(M,'cl',m2,k,MAJ,18*bar,bt,.34,.1,.45,0,rel=.25);mel(M,'fl',m3,k,MAJ,26*bar,bt,.36,-.15,.5,1,rel=.3);mel(M,'hn',m3,k,MAJ,26*bar,bt,.16,.3,.5,0,rel=.3)
    return M.out(O+'m0.mp3',5)
def road():
    # 上路：吉他拨弦，木琴点缀，贝斯轻快走
    bt=60/104;bar=4*bt;k=67
    A=['G','Em7','C','D','G','Em7','CM7','Ds'];B=['Em7','C','G','D','Em7','C','Am7','D'];P=['G','C']+A+A+B+A+B+A[:6]+['CM7','D','G']
    M=Mix(len(P)*bar);pv=None
    for i,c in enumerate(P):
        t=i*bar;r,q,b=ch(c);v=pv=voice(c,55,72,pv);lb=low(b,40)
        for j,x in enumerate([0,2,1,3,2,1,3,2]):
            M.note('gt',v[x%len(v)],t+j*bt/2,bt*.9,.4 if j in(0,3,6) else .28,-.35,.2)
        M.note('gt',low(b,43),t,bt*1.8,.36,-.3,.15)
        if i>=2:
            for o,d,n in((0,1.4,0),(1.5,.5,0),(2,1.4,7),(3.5,.5,12 if lb<45 else 0)):M.note('bs',lb+n,t+o*bt,d*bt,0.34,0,.05,rel=.08)
        if i>=10:
            for o in(.5,1.5,2.5,3,3.5):M.note('mar',v[int(o*2)%len(v)]+12,t+o*bt,.3,.24,.45,.25)
        if i>=6 and i<len(P)-1:drum(M,{'k':'x.....x.x.......','r':'....x.......x..o','s':'x.o.x.o.x.o.x.o.'},t,bt,.8)
    a="3:1 5:.5 5:1 6:.5 5:1 | 3:1 2:.5 1:1.5 -:1 | 4:1 4:.5 5:1 6:.5 5:1 | 2:2.5 -:1.5 | 3:1 5:.5 5:1 6:.5 1':1 | 7:1 5:.5 3:1.5 -:1 | 4:1 3:.5 2:1 1:.5 2:1 | 5:2.5 -:1.5"
    b="1':1 7:.5 6:1 5:.5 3:1 | 6:1.5 5:.5 4:2 | 5:1 3:.5 5:1 1':.5 7:1 | 6:.5 7:.5 5:2 -:1 | 1':1 7:.5 6:1 5:.5 3:1 | 4:1 5:1 6:1 1':1 | 2':1.5 1':.5 6:1 4:1 | 5:2 7:1 2':1"
    c="3':1 5:.5 5:1 6:.5 5:1 | 3:1 2:.5 1:1.5 -:1 | 4:1 4:.5 5:1 6:.5 1':1 | 7:2 5:1 -:1 | 3':1 2':.5 1':1 7:.5 5:1 | 7:1 5:.5 3:1.5 -:1 | 4:1 3:.5 2:1 1:.5 4:1 | 2:1.5 7,:.5 2:2 | 1:4"
    for s,x,i,g,pn,o in((a,2,'vib',.4,.2,0),(a,10,'vib',.42,.2,0),(b,18,'cl',.36,.1,0),(a,26,'fl',.32,.1,1),(b,34,'cl',.32,.1,0),(b,34,'gl',.12,.4,1),(c,42,'vib',.42,.2,0),(c,42,'fl',.22,-.2,1)):mel(M,i,s,k,MAJ,x*bar,bt,g,pn,.35,o,rel=.3)
    return M.out(O+'m1.mp3',4)
def corner():
    # 街角：电钢琴爵士和弦，慢悠悠
    bt=60/84;bar=4*bt;k=65;sw=.28
    A=['Gm9','C7','FM9','Dm7','Gm9','C7','FM9','FM9'];B=['BbM7','Am7','Gm7','FM7','BbM7','Am7','Dm9','C7'];P=['FM9','BbM7']+A+A+B+A[:7]+['F6']
    M=Mix(len(P)*bar);pv=None
    for i,c in enumerate(P):
        t=i*bar;r,q,b=ch(c);v=pv=voice(c,55,73,pv);lb=low(r,38)
        for o,d,g in((0,1.3,.34),(1.5+sw/4,1,.26),(2.75,1.2,.28)):
            for x in v:M.note('ep',x,t+o*bt,d*bt,g,-.15 if x<64 else .15,.3)
        if i>=2:
            for o,d,n in((0,1.6,0),(1.75,.3,0),(2,1.2,7),(3.25,.7,q[1]-r+(12 if False else 0))):M.note('bs',lb+n,t+o*bt,d*bt,0.34,0,.04,rel=.08)
            drum(M,{'k':'x......x..x.....','b':'....x.......x...','s':'x.o.o.o.x.o.o.oo'},t,bt,.85,sw)
    a="-:1 5:.5 6:.5 1':1 6:1 | 5:1.5 3:.5 2:1 -:1 | -:.5 3:.5 5:1 6:.5 5:1.5 | 6:2 -:2 | -:1 5:.5 6:.5 1':1 2':1 | 1':1.5 6:.5 5:1 3:1 | 5:3 -:1 | -:4"
    b="6:1.5 1':.5 2':1 1':1 | 5:1.5 6:.5 1':2 | 4:1 5:.5 6:1.5 5:1 | 3:3 -:1 | 6:1.5 1':.5 2':1 3':1 | 2':1 1':1 6:1 5:1 | 6:2 1':1 6:1 | 5:3 -:1"
    a2="-:1 5:.5 6:.5 1':1 6:1 | 5:1.5 3:.5 2:1 -:1 | -:.5 3:.5 5:1 6:.5 5:1.5 | 6:2 -:2 | -:1 5:.5 6:.5 1':1 2':1 | 1':1.5 6:.5 5:1 2:1 | 3:2 2:1 6,:1 | 1:4"
    for s,x,i,g in((a,2,'vib',.4),(a,10,'cl',.34),(b,18,'vib',.4),(a2,26,'vib',.42)):mel(M,i,s,k,MAJ,x*bar,bt,g,.2,.4,0,rel=.4)
    return M.out(O+'m2.mp3',4)
def plan():
    # 蓝图：拨弦和单簧管，轻巧俏皮
    bt=60/112;bar=4*bt;k=60
    A=['C','G/B','Am','F','C','G/B','F','G'];B=['F','G','Em','Am','F','G','C','C'];P=['C','F']+A+A+B+A+B+A[:6]+['F','G','C']
    M=Mix(len(P)*bar);pv=None
    for i,c in enumerate(P):
        t=i*bar;r,q,b=ch(c);v=pv=voice(c,60,76,pv);lb=low(b,43)
        for o in(0,2):M.note('pz',lb+(7 if o and r==b else 0),t+o*bt,.5,.6,-.2,.25)
        for o in(1,3):
            for x in v[:3]:M.note('pz',x,t+o*bt,.35,.3,.2,.3)
        if i>=10:
            for j in range(8):M.note('mar',v[[0,1,2,1][j%4]%len(v)],t+j*bt/2,.3,.2 if j%2 else .28,.4,.25)
        if i>=18:
            for x in v[:3]:M.note('st',x,t,bar,.1,0,.4,rel=.5,att=.25)
            M.note('bs',lb-12 if lb>=52 else lb,t,bt*1.5,.5,0,.05)
        if i>=10 and i<len(P)-1:drum(M,{'k':'x.......x.......','r':'....o..o....o...','s':'..o...o...o...o.'},t,bt,.7)
    a="5:.5 3:.5 5:1 1':1 -:1 | 7:.5 5:.5 7:1 2':1 -:1 | 1':.5 7:.5 6:.5 5:.5 6:1 3:1 | 4:1 5:.5 6:.5 5:1 -:1 | 5:.5 3:.5 5:1 1':1 -:1 | 7:.5 5:.5 7:1 2':1 -:1 | 1':1 6:.5 4:.5 6:1 1':1 | 7:1.5 6:.5 5:1 -:1"
    b="6:1.5 5:.5 4:1 6:1 | 5:1.5 4:.5 2:1 5:1 | 3:1.5 4:.5 5:1 7:1 | 6:2 -:2 | 6:1 1':1 2':1 1':1 | 7:1 5:1 2':1 7:1 | 1':1 5:.5 3:.5 5:2 | -:4"
    c="5:.5 3:.5 5:1 1':1 -:1 | 7:.5 5:.5 7:1 2':1 -:1 | 1':.5 7:.5 6:.5 5:.5 6:1 3:1 | 4:1 5:.5 6:.5 5:1 -:1 | 5:.5 3:.5 5:1 1':1 3':1 | 2':.5 7:.5 5:1 7:1 -:1 | 6:1 4:.5 6:.5 1':1 6:1 | 7:1 5:.5 6:.5 7:1 2':1 | 1':4"
    for s,x,i,g,o in((a,2,'cl',.36,0),(a,10,'cl',.36,0),(a,10,'gl',.1,1),(b,18,'fl',.34,1),(a,26,'vib',.4,0),(b,34,'fl',.34,1),(b,34,'cl',.22,0),(c,42,'cl',.36,0),(c,42,'gl',.12,1)):mel(M,i,s,k,MAJ,x*bar,bt,g,.1,.35,o,leg=.8,rel=.15)
    return M.out(O+'m3.mp3',4)
def lamp():
    # 灯火：晚上，电钢琴和竖琴，留很多空
    bt=60/66;bar=4*bt;k=64
    A=['EM9','Dbm7','AM9','B'],;A=['EM9','Dbm9','AM9','Bs'];B=['AM7','Gbm7','Dbm7','B'];P=A+A+A+B+B+A+['EM9'];M=Mix(len(P)*bar);pv=None
    for i,c in enumerate(P):
        t=i*bar;r,q,b=ch(c);v=pv=voice(c,56,74,pv)
        for x in v:M.note('pad',x,t,bar*1.05,.13,0,.5,rel=1.2,att=.8);M.note('ep',x,t+.02*(x%5),bar*.95,.27,-.1,.45)
        M.note('bs',low(r,38),t,bar*.8,0.28,0,.1)
        w=sorted(set(v+[x+12 for x in v]))
        for j in range(6):M.note('hp',w[(j*(1 if i%2 else 2))%len(w)],t+(1+j*.5)*bt,2,.2,.35 if j%2 else -.35,.5)
    a="3:2 5:1 6:1 | 5:3 3:1 | 2:1.5 3:.5 5:2 | 4:2 2:2";b="1':2 7:1 6:1 | 4:1.5 5:.5 6:2 | 5:2 3:1 5:1 | 7:1 6:1 5:2"
    for s,x,i,g,o in((a,4,'vib',.3,0),(a,8,'fl',.26,1),(b,12,'fl',.28,0),(b,16,'cl',.28,0),(a,20,'vib',.3,0)):mel(M,i,s,k,MAJ,x*bar,bt,g,.1,.55,o,rel=.6)
    M.note('vib',76,24*bar,4,.3,.1,.5)
    return M.out(O+'m4.mp3',6,.085,dec=2.6)
def lastbus():
    # 末班车：小调钢琴，刷子鼓
    bt=60/76;bar=4*bt;k=57
    A=['Am9','Dm7','G7','CM7','FM7','Dm7','E7','Am7'];B=['FM7','G','Em7','Am7','Dm7','G7','CM7','E7'];P=['Am9','FM7']+A+A+B+A
    M=Mix(len(P)*bar);pv=None
    for i,c in enumerate(P):
        t=i*bar;r,q,b=ch(c);v=pv=voice(c,55,72,pv);lb=low(r,36+4)
        for j,x in enumerate(v):M.note('pn',x,t+j*.02,bt*1.7,.32,-.15,.35);M.note('pn',x,t+2.5*bt+j*.02,bt*1.2,.22,-.15,.35)
        if i>=2:
            for o,d,n in((0,1.8,0),(2,1,7),(3,.9,q[1]-r)):M.note('bs',lb+n,t+o*bt,d*bt,0.33,0,.05,rel=.1)
            drum(M,{'k':'x.......x.......','b':'....x..o....x...'},t,bt,.6,.2)
        if i>=10:
            for x in v[:3]:M.note('st',x,t,bar,.1,.2,.5,rel=.7,att=.5)
    a="5:1.5 3:.5 4:1 5:1 | 4:1.5 3:.5 1:2 | 7,:1 1:.5 2:.5 4:2 | 3:3 -:1 | 1':1.5 7:.5 6:1 5:1 | 4:1 5:1 6:1 1':1 | 7:1 5#:1 7:2 | 5:3 -:1"
    b="1':1.5 2':.5 3':1 1':1 | 7:1.5 6:.5 4:2 | 5:1.5 7:.5 2':1 7:1 | 1':3 -:1 | 6:1 5:.5 4:.5 6:1 1':1 | 7:1.5 6:.5 4:1 2:1 | 3:2 5:1 7:1 | 5#:3 -:1"
    c="5:1.5 3:.5 4:1 5:1 | 4:1.5 3:.5 1:2 | 7,:1 1:.5 2:.5 4:2 | 3:3 -:1 | 1':1.5 7:.5 6:1 5:1 | 4:1 3:1 1:1 4:1 | 2:1 7,:1 5#,:2 | 1:4"
    for s,x,i,g,o in((a,2,'cl',.34,0),(a,10,'vib',.34,1),(b,18,'fl',.3,1),(c,26,'cl',.34,0)):mel(M,i,s,k,MIN,x*bar,bt,g,.15,.5,o,rel=.4)
    return M.out(O+'m5.mp3',5,.09,dec=2.3)
if __name__=='__main__':
    for n in(sys.argv[1:] or 'title road corner plan lamp lastbus'.split()):x=globals()[n]();print(n,'%.0f秒'%(len(x)/SR),'峰',np.abs(x).max().round(2),flush=True)
