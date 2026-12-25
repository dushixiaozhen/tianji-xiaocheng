import cv2,numpy as np
from PIL import Image
a=cv2.imread('/mnt/user-data/uploads/1d58bc7b-image.png',-1);bgr=a[...,:3].astype('float32')
# 每种地：从图里挑干净的长方块当样子（不带边、不带石头）
SRC={'grass':[(870,65,1035,150),(110,75,165,160),(225,70,275,150),(1262,100,1370,125),(1290,135,1370,165),(905,150,1010,185)],
 'flower':[(100,60,300,185),(490,48,690,180),(860,55,1050,170)],
 'soil':[(885,590,1050,650),(890,650,1000,690),(1260,340,1365,430),(945,560,1005,590)],
 'snow':[(100,898,212,955),(55,862,72,880),(165,865,225,900),(165,790,215,828),(125,820,200,850)],
 'rock':[(640,592,725,655),(484,545,570,600),(215,590,292,645),(112,603,182,658),(165,515,235,562),(565,665,615,712),(885,868,945,912),(545,790,600,835),(95,545,140,595),(1345,520,1400,700)]}
rng=np.random.default_rng(3);N=384
def quilt(S,B,O,FL,tries=700):
    MEAN=np.mean([bgr[r[1]:r[3],r[0]:r[2]].mean((0,1)) for r in S],0);US=[]
    st=B-O;n=N//st;st=N//n;B=st+O;out=np.zeros((N,N,3),'float32');done=np.zeros((N,N),bool)
    P=[]
    for r in S:
        x0,y0,x1,y1=r;p=bgr[y0:y1,x0:x1];lo=cv2.GaussianBlur(p,(0,0),14);p=np.clip(p-(lo-MEAN)*FL,0,255)
        if min(p.shape[:2])<B+2:p=cv2.resize(p,None,fx=(B+6)/min(p.shape[:2]),fy=(B+6)/min(p.shape[:2]),interpolation=cv2.INTER_CUBIC)
        P+=[p,p[:,::-1]]
    W=np.array([p.shape[0]*p.shape[1] for p in P],float);W/=W.sum()
    for i in range(n):
        for j in range(n):
            yy=(np.arange(B)+i*st)%N;xx=(np.arange(B)+j*st)%N;ix=np.ix_(yy,xx);cur=out[ix];m=done[ix];C=[]
            for _ in range(tries):
                pi=rng.choice(len(P),p=W);p=P[pi];y=rng.integers(0,p.shape[0]-B+1);x=rng.integers(0,p.shape[1]-B+1);q=p[y:y+B,x:x+B];pen=sum(np.exp(-((y-u[1])**2+(x-u[2])**2)/(2*(B*.35)**2)) for u in US if u[0]//2==pi//2);C.append(((((q-cur)**2).sum(2)[m].mean() if m.any() else rng.random())*(1+pen*1.6)+pen*250,len(C),q,(pi,y,x)))
            C.sort(key=lambda t:t[:2]);c0=C[rng.integers(0,3)];q=c0[2];US.append(c0[3])
            # 接缝：沿着差别最小的地方走，再轻轻羽化
            e=((q-cur)**2).sum(2);w=np.ones((B,B),'float32')
            def seam(E):
                D=E.copy()
                for r in range(1,len(D)):
                    l=np.pad(D[r-1],1,constant_values=1e18);D[r]+=np.minimum(np.minimum(l[:-2],l[1:-1]),l[2:])
                k=int(D[-1].argmin());K=[k]
                for r in range(len(D)-2,-1,-1):
                    lo=max(0,k-1);k=lo+int(D[r][lo:k+2].argmin());K.append(k)
                return K[::-1]
            X=np.arange(B)
            for sl,f in ((m[B//2,:O].all(),'l'),(m[B//2,-O:].all(),'r'),(m[:O,B//2].all(),'t'),(m[-O:,B//2].all(),'b')):
                if not sl:continue
                E={'l':e[:,:O],'r':e[:,-O:],'t':e[:O].T,'b':e[-O:].T}[f];K=np.array(seam(E))[:,None]
                g=np.clip((X[None]-(K if f in'lt' else K+B-O))/3+.5,0,1);g=g if f in'lt' else 1-g;w=np.minimum(w,g if f in'lr' else g.T)
            w=np.where(m,w,1)[...,None];out[ix]=cur*(1-w)+q*w;done[ix]=True
    return out
R=[]
for k,(B,O,FL) in {'grass':(56,22,.9),'flower':(72,24,.5),'soil':(54,20,.7),'snow':(42,18,.8),'rock':(44,16,.5)}.items():
    o=quilt(SRC[k],B,O,FL)
    # 去掉大块的明暗差，铺开来看不出一格一格
    t=np.tile(o,(3,3,1));lo=cv2.GaussianBlur(t,(0,0),55)[N:2*N,N:2*N];o=np.clip(o-lo*.75+o.mean((0,1))*.75,0,255);
    if k in('soil','snow'):o=(o-o.mean((0,1)))*1.15+o.mean((0,1))
    if k=='snow':
        u=np.tile(np.clip(o,0,255).astype('uint8'),(3,3,1));mk=cv2.dilate((u.min(2)<150).astype('uint8'),np.ones((7,7)));o=cv2.inpaint(u,mk,5,cv2.INPAINT_TELEA)[N:2*N,N:2*N].astype('float32')
    im=cv2.resize(np.tile(np.clip(o,0,255),(3,3,1)),(1536,1536),interpolation=cv2.INTER_CUBIC)[512:1024,512:1024];im=np.clip(im,0,255).astype('uint8')
    Image.fromarray(im[...,::-1]).save(f'm_gd_{k}.webp',quality=80,method=6);print(k,[round(float(x)/255,3) for x in im.mean((0,1))[::-1]])
    R.append(np.tile(im,(2,2,1)))
cv2.imwrite('/tmp/o.png',cv2.resize(cv2.hconcat(R),None,fx=.38,fy=.38,interpolation=cv2.INTER_AREA))
