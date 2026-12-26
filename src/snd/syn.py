import json,re,base64,subprocess,numpy as np,os
from scipy.signal import fftconvolve,butter,sosfilt
SR=44100;W='/tmp/sf/w/';C={};RAW={}
N={'C':0,'Db':1,'D':2,'Eb':3,'E':4,'F':5,'Gb':6,'G':7,'Ab':8,'A':9,'Bb':10,'B':11};NM={v:k for k,v in N.items()}
INS={'pn':'acoustic_grand_piano','ep':'electric_piano_1','vib':'vibraphone','gt':'acoustic_guitar_nylon','bs':'acoustic_bass','st':'string_ensemble_1','pz':'pizzicato_strings','fl':'flute','cel':'celesta','mar':'marimba','pad':'pad_2_warm','cl':'clarinet','hp':'orchestral_harp','gl':'glockenspiel','hn':'french_horn'}
def smp(i,m):
    k=(i,m)
    if k in C:return C[k]
    if i not in RAW:RAW[i]=dict(re.findall(r'"([A-G]b?\d)":\s*"data:audio/mp3;base64,([^"]+)"',open(W+INS[i]+'.js').read()))
    n='%s%d'%(NM[m%12],m//12-1);b=base64.b64decode(RAW[i][n])
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','quiet','-i','-','-f','f32le','-ac','2','-ar',str(SR),'-'],input=b,capture_output=True).stdout,np.float32).reshape(-1,2).copy()
    j=np.argmax(np.abs(a).max(1)>.004);C[k]=a[max(0,j-40):];return C[k]
class Mix:
    def __init__(s,sec):s.n=int(sec*SR);s.d=np.zeros((s.n+SR*6,2),np.float32);s.w=np.zeros_like(s.d);s.r=np.random.default_rng(7)
    def add(s,a,t,g=1,pan=0,wet=.25):
        i=int(t*SR)
        if i<0 or i>=len(s.d):return
        a=a[:len(s.d)-i];p=(pan+1)*np.pi/4;b=a*np.array([np.cos(p),np.sin(p)],np.float32)*1.414*g;s.d[i:i+len(b)]+=b;s.w[i:i+len(b)]+=b*wet
    def note(s,ins,m,t,d,g=1,pan=0,wet=.25,rel=.25,hum=.008,att=0):
        a=smp(ins,m);n=int((d+rel)*SR);a=a[:n].copy();r=min(int(rel*SR),len(a))
        if r:a[-r:]*=np.linspace(1,0,r)[:,None]**1.5
        if att:k=min(int(att*SR),len(a));a[:k]*=np.linspace(0,1,k)[:,None]
        s.add(a,max(0,t+s.r.uniform(-hum,hum)),g*s.r.uniform(.88,1.06),pan,wet)
    def out(s,f,fade=3,rms=.1,br='64k',dec=1.9):
        n=int(SR*dec*1.4);t=np.arange(n)/SR;ir=s.r.standard_normal((n,2))*np.exp(-t*6.9/dec)[:,None];ir[:int(.012*SR)]=0
        ir=sosfilt(butter(2,[250,4200],'band',fs=SR,output='sos'),ir,axis=0);ir/=np.sqrt((ir**2).sum(0))
        w=np.stack([fftconvolve(s.w[:,c],ir[:,c])[:len(s.d)] for c in(0,1)],1);x=s.d+w
        x=sosfilt(butter(2,45,'high',fs=SR,output='sos'),x,axis=0)[:s.n+int(fade*SR)]
        L=sosfilt(butter(1,260,'low',fs=SR,output='sos'),x,axis=0);x=x-.72*L
        k=int(fade*SR);x[-k:]*=np.linspace(1,0,k)[:,None]**1.3
        B=sosfilt(butter(2,[320,6000],'band',fs=SR,output='sos'),x,axis=0);x*=rms/np.sqrt((B**2).mean());x=np.tanh(x*1.1)/1.1;x*=min(1,.93/np.abs(x).max());save(f,x,br);return x
def save(f,x,br='64k',ac=2):
    if x.ndim==1:x=np.stack([x,x],1)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-ac',str(ac),*(['-ar','32000'] if br=='64k' else []),'-b:a',br,f],input=x.astype(np.float32).tobytes(),check=True)
def env(n,a,d):t=np.arange(n)/SR;return np.minimum(1,t/a)*np.exp(-t/d)
def st(x):return np.stack([x,x],1).astype(np.float32)
_r=np.random.default_rng(3)
def bp(x,a,b):return sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
def lp(x,a):return sosfilt(butter(2,a,'low',fs=SR,output='sos'),x)
def kick():n=int(.3*SR);t=np.arange(n)/SR;return st(np.sin(2*np.pi*(52*t+3.2*(1-np.exp(-t*38))))*env(n,.002,.09))
def rim():n=int(.09*SR);t=np.arange(n)/SR;return st((np.sin(2*np.pi*820*t)*.6+np.sin(2*np.pi*1730*t)*.3)*env(n,.0008,.014)+bp(_r.standard_normal(n),1500,5000)*env(n,.0008,.012)*.4)
def brush():n=int(.2*SR);return st(bp(_r.standard_normal(n),900,5200)*env(n,.006,.045)*.6)
def shk():n=int(.07*SR);return st(bp(_r.standard_normal(n),5200,10500)*env(n,.012,.014)*.7)
