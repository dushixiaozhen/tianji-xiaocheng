import sys;sys.path.insert(0,'/home/claude/nc/snd_src')
from syn import *
O='/home/claude/nc/snd/';R=np.random.default_rng(11)
T=lambda s:np.arange(int(s*SR))/SR
def fin(n,x,pk=.8,wet=0,dec=.8,mono=True):
    if x.ndim==1:x=st(x)
    if n not in('boom','thun'):x=x-.6*sosfilt(butter(1,230,'low',fs=SR,output='sos'),x,axis=0)
    if wet:
        t=T(dec*1.3);ir=R.standard_normal((len(t),2))*np.exp(-t*6.9/dec)[:,None];ir=sosfilt(butter(2,[300,4000],'band',fs=SR,output='sos'),ir,axis=0);ir/=np.sqrt((ir**2).sum(0))
        y=np.stack([fftconvolve(x[:,c],ir[:,c]) for c in(0,1)],1);z=np.zeros_like(y);z[:len(x)]=x;x=z+y*wet
    k=min(len(x),int(.03*SR));x=x.copy();x[-k:]*=np.linspace(1,0,k)[:,None];x*=pk/np.abs(x).max();save(O+n+'.mp3',x,'56k',1 if mono else 2)
def seq(L,sec):
    M=Mix(sec);M.r=np.random.default_rng(1)
    for i,m,t,d,g in L:M.note(i,m,t,d,g,0,0,hum=0,rel=.2)
    return M.d[:int(sec*SR)]
# ---- 点按钮、盖东西 ----
fin('tap',seq([('mar',76,0,.12,1)],.25),.5)
fin('ok',seq([('mar',72,0,.2,.8),('mar',79,.08,.3,1)],.6),.6,.15)
fin('bad',seq([('mar',55,0,.18,1),('mar',51,.13,.3,1)],.6),.7,.1)
fin('zone',seq([('pz',72,0,.25,1)],.4),.5,.1)
def thud(f=95,d=.09):t=T(.35);return (np.sin(2*np.pi*(f*.9*t+f*.03*(1-np.exp(-t*30))))+.45*np.sin(2*np.pi*f*2.1*t)*np.exp(-t/.04)+.3*np.sin(2*np.pi*f*4.3*t)*np.exp(-t/.018))*np.exp(-t/d)
def wood(f=420,d=.02):t=T(.12);return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*2.71*t)+.3*np.sin(2*np.pi*f*5.1*t))*np.exp(-t/d)*np.minimum(1,t/.0008)
def metal(f,d):t=T(d*5);return sum(a*np.sin(2*np.pi*f*r*t+r)*np.exp(-t/(d/r**.6)) for r,a in((1,1),(2.76,.6),(5.4,.35),(8.9,.2)))*np.minimum(1,t/.0006)
def put(L,sec):
    x=np.zeros(int(sec*SR))
    for a,t,g in L:i=int(t*SR);a=a[:len(x)-i];x[i:i+len(a)]+=a*g
    return x
def grit(d,lo,hi,n):
    # 石子声：很多小颗粒，不是连着的沙沙声
    x=np.zeros(int((d+.05)*SR))
    for _ in range(n):
        k=int(SR*R.uniform(.002,.007));g=bp(R.standard_normal(k+200),lo,hi)[200:]*np.hanning(k);i=int(R.beta(1.3,2.4)*d*SR);x[i:i+k]+=g*R.uniform(.2,1)
    return x
fin('road',st(put([(thud(90),0,.9),(grit(.32,900,3800,60),.02,.35),(thud(75),.17,.7),(wood(260),.17,.25)],.55))+seq([('mar',67,.04,.3,.5)],.55),.8,.12)
fin('build',st(put([(wood(520),0,.7),(thud(120,.05),0,.5),(wood(560),.14,.8),(thud(125,.05),.14,.5)],1.1))+seq([('mar',72,.3,.3,.7),('gl',84,.38,.6,.25)],1.1),.8,.2)
fin('del',put([(thud(70,.16),0,1),(grit(.6,350,2600,130),.02,.6),(wood(210,.03),.09,.5),(wood(160,.03),.2,.4),(thud(55,.14),.22,.6)],1.0),.8,.2)
fin('money',seq([('gl',88,0,.2,.6),('gl',91,.07,.2,.6),('gl',96,.15,.5,.8)],.9),.55,.2)
fin('mile',seq([('hp',m,.055*i,1.4,.55) for i,m in enumerate([60,64,67,72,76,79,84])]+[('st',m,.35,1.9,.3) for m in(60,67,76)]+[('gl',96,.42,1.2,.35),('hn',67,.35,1.7,.35)],3),.8,.3,1.4)
t=T(3);fin('boom',put([(np.sin(2*np.pi*(38*t+14*(1-np.exp(-t*5))))*np.exp(-t/.7),0,1),(lp(R.standard_normal(len(t)),220)*np.exp(-t/.6),0,1.6),(grit(1.6,300,1800,220),.1,.5)],3),.9,.2)
fin('done',seq([('vib',79,0,.6,.6),('vib',84,.13,1,.7)],1.3),.5,.25)
# ---- 鸟：每种一个调子 ----
def chirp(P,sec):
    x=np.zeros(int(sec*SR))
    for t0,d,f0,f1,g,vib in P:
        t=T(d);u=t/d;f=f0+(f1-f0)*u+vib*np.sin(2*np.pi*32*t);a=np.sin(np.pi*u)**.7*g;i=int(t0*SR);s=np.sin(2*np.pi*np.cumsum(f)/SR)*a+.12*np.sin(4*np.pi*np.cumsum(f)/SR)*a;x[i:i+len(s)]+=s[:len(x)-i]
    return x
fin('bird1',chirp([(0,.09,3900,3100,1,0),(.14,.09,4000,3150,.9,0),(.28,.09,3950,3100,1,0),(.44,.22,3300,3700,.8,120)],1),.5,.35,1.1)
fin('bird2',chirp([(.09*i,.055,4600-90*i,5200-90*i,.5+.06*i,0) for i in range(9)],1.1),.45,.35,1.1)
fin('bird3',chirp([(0,.32,2650,2700,1,0),(.4,.28,2250,2230,.9,0)],1),.45,.5,1.3)
fin('bird4',chirp([(0,.12,3000,4200,.8,0),(.17,.1,4100,3300,1,0),(.31,.16,3400,4500,.9,200),(.52,.07,4300,3600,.7,0),(.61,.07,4300,3600,.7,0),(.7,.13,3800,2900,.8,0)],1.1),.45,.4,1.2)
def coo():
    x=np.zeros(int(1.5*SR))
    for t0,d,f in((0,.26,430),(.33,.42,520),(.85,.36,440)):
        t=T(d);a=np.sin(np.pi*t/d)**1.2;ph=2*np.pi*(f*t+6*np.sin(np.pi*t/d));i=int(t0*SR);x[i:i+len(t)]+=(np.sin(ph)+.22*np.sin(2*ph))*a
    return x
fin('dove',coo(),.5,.3,1)
# ---- 夜里：蛐蛐、猫头鹰 ----
def cricket(f,sec,n):
    x=np.zeros(int(sec*SR))
    for k in range(n):
        for j in range(3):t=T(.017);i=int((.1+k*.42+j*.03)*SR);x[i:i+len(t)]+=np.sin(2*np.pi*f*t)*np.sin(np.pi*t/.017)*(.7+.15*j)
    return x
fin('cric1',cricket(4300,2.4,5),.35,.2,.7);fin('cric2',cricket(3750,2.0,4),.35,.2,.7)
def owl():
    x=np.zeros(int(1.6*SR))
    for t0,d,g in((0,.2,.7),(.36,.13,.6),(.55,.13,.6),(.8,.5,1)):t=T(d);ph=2*np.pi*(360*t+3*np.sin(np.pi*t/d));i=int(t0*SR);x[i:i+len(t)]+=(np.sin(ph)+.15*np.sin(2*ph))*np.sin(np.pi*t/d)*g
    return x
fin('owl',owl(),.5,.6,1.8)
# ---- 车开过去：发动机音高先高后低，轮胎声只在经过那一下 ----
def car(f,d,v,ty,h=6,wob=0):
    t=T(d);x=(t-d/2)*v;r=np.sqrt(x*x+36);dop=343/(343+v*x/r);am=(6/r)**1.25;ph=2*np.pi*np.cumsum(f*dop*(1+wob*np.sin(2*np.pi*5*t)))/SR
    e=sum(np.sin(ph*k*.5+k*k)/k**.85 for k in range(2,h*2+2));e=lp(e-lp(e,240)*.6,1300)
    ti=bp(R.standard_normal(len(t)),420,1500);ti=lp(ti,1700)
    return (e*.5+ti*ty*.22)*am*np.minimum(1,np.minimum(t,d-t)/.35)
fin('car1',car(105,3.0,14,.5),.7);fin('car2',car(128,2.6,16,.45),.7);fin('car3',car(92,3.2,13,.55),.7);fin('fast1',car(150,2.0,29,.9),.7);fin('fast2',car(132,2.2,27,1),.7)
fin('truck',car(58,3.8,12,.5,12,.01),.8)
def horn(fs,d):t=T(d);x=sum(np.sin(2*np.pi*f*k*t)/k for f in fs for k in(1,2,3,4,5));return lp(x,2600)*np.minimum(1,t/.015)*np.minimum(1,(d-t)/.03)
fin('horn1',put([(horn((415,520),.16),0,1),(horn((415,520),.26),.24,1)],.55),.5,.25,.9);fin('horn2',horn((350,440),.4),.5,.25,.9)
fin('bell',put([(metal(2450,.22),0,1),(metal(2450,.3),.16,.9)],1.2),.45,.15)
def siren(a,b,p,sec,two=0):
    t=T(sec);f=np.where((t/p)%1<.5,a,b) if two else (a+b)/2+(b-a)/2*np.sin(2*np.pi*t/p-np.pi/2);ph=2*np.pi*np.cumsum(f)/SR;x=lp(np.sin(ph)+.4*np.sin(2*ph)+.25*np.sin(3*ph),2400);return x*np.minimum(1,np.minimum(t/.6,(sec-t)/.9))
fin('sir1',siren(650,1350,2.6,5.2),.5,.35,1.2);fin('sir2',siren(440,585,1.1,4.4,1),.5,.35,1.2)
# ---- 工地、工厂 ----
fin('ham1',put([(metal(910,.035),i*.31,.8) for i in range(3)]+[(wood(300),i*.31,.8) for i in range(3)],1.1),.6,.3,.8)
fin('ham2',put([(wood(480),i*.24,1) for i in range(4)],1.1),.6,.3,.8)
def saw():t=T(1.3);f=np.interp(t,[0,.25,.6,.9,1.3],[180,420,330,410,150]);ph=2*np.pi*np.cumsum(f)/SR;return lp(sum(np.sin(ph*k)/k for k in range(1,12)),2300)*np.minimum(1,np.minimum(t/.15,(1.3-t)/.4))
fin('saw',saw(),.4,.3,.8)
fin('fac1',put([(thud(80,.07),i*.55,1) for i in range(4)]+[(metal(610,.05),.27+i*.55,.4) for i in range(4)],2.4),.6,.35,1.3)
def puff(d):t=T(d);return bp(R.standard_normal(len(t)),700,2600)*np.minimum(1,t/.02)*np.exp(-t/(d*.28))
fin('fac2',put([(puff(.5),0,.7),(metal(380,.09),.5,.6),(puff(.35),.95,.5),(metal(380,.09),1.35,.6)],2),.5,.3,1.2)
# ---- 店铺、学校、车站、水边 ----
fin('shop',seq([('gl',91,0,.4,.5),('gl',87,.22,.7,.5)],1.2),.45,.25)
fin('cash',put([(metal(3100,.2),.16,.8),(wood(700,.01),0,.6),(wood(620,.01),.06,.6)],1.1),.45,.15)
fin('walk',put([(np.sin(2*np.pi*1050*T(.045))*np.hanning(len(T(.045))),i*.17,1) for i in range(9)],1.7),.35,.25,.7)
fin('school',seq([('vib',m,i*.62,1.6,.6) for i,m in enumerate([76,72,74,67])],4),.5,.5,1.6)
fin('clock',st(put([(metal(262,1.1),0,1),(metal(262,1.1),1.7,.95)],5)),.5,.5,2)
def train():
    t=T(4.5);L=[]
    for k in range(9):
        for o in(0,.14):L.append((wood(230,.018)+0,.15+k*.47+o,.9*np.exp(-((k-4)/3)**2)));L.append((thud(100,.04),.15+k*.47+o,.8*np.exp(-((k-4)/3)**2)))
    return put(L,4.6)
fin('train',train(),.7,.35,1);fin('thorn',horn((311,370,466),1.1),.5,.6,2)
def ship():t=T(2.4);x=sum(np.sin(2*np.pi*f*k*t)/k**1.1 for f in(98,123.5) for k in range(1,9));return lp(x,900)*np.minimum(1,np.minimum(t/.2,(2.4-t)/.5))
fin('ship',ship(),.6,.6,2.4)
def gull():return chirp([(0,.3,1500,1050,1,60),(.38,.24,1600,1150,.9,60),(.68,.2,1550,1150,.8,60)],1.2)+.5*chirp([(0,.3,3000,2100,1,120),(.38,.24,3200,2300,.9,120),(.68,.2,3100,2300,.8,120)],1.2)
fin('gull',gull(),.4,.5,1.5)
def lap():
    x=np.zeros(int(1.6*SR))
    for _ in range(26):
        d=R.uniform(.03,.08);t=T(d);f=R.uniform(380,1100);s=np.sin(2*np.pi*(f*t+f*2.2*t*t))*np.sin(np.pi*t/d)**2*R.uniform(.2,1);i=int(R.beta(2,2.6)*1.45*SR);x[i:i+len(s)]+=s
    return x
fin('lap1',lap(),.45,.25,.8);fin('lap2',lap(),.45,.25,.8)
def rain():
    # 一滴一滴的雨，头尾能接上
    n=int(5*SR);x=np.zeros((n,2))
    for _ in range(1500):
        d=R.uniform(.004,.013);t=T(d);f=R.uniform(1400,5200);s=np.sin(2*np.pi*f*t)*np.exp(-t/(d*.3))*R.uniform(.08,1)**2;i=int(R.uniform(0,n));p=R.uniform(.2,.8);j=(i+np.arange(len(s)))%n;x[j,0]+=s*p;x[j,1]+=s*(1-p)
    return x
save(O+'rain.mp3',rain()/3,'56k',2)
def thunder():t=T(4);x=lp(R.standard_normal(len(t)),170)*(np.exp(-t/1.1)+.6*np.exp(-((t-1.1)/.5)**2)+.4*np.exp(-((t-2.1)/.6)**2))*np.minimum(1,t/.05);return x
fin('thun',thunder(),.8,.3,2)
import glob;F=sorted(glob.glob(O+'*.mp3'));print(len(F),'个',sum(os.path.getsize(f) for f in F if not re.search(r'/m\d',f))//1024,'KB')
