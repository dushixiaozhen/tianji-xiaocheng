import cv2,numpy as np
from PIL import Image
S={'flower':'d662040b','fall':'98eb3753','pine':'6c434afe','green':'45d7d09a'}
CW=CH=512;BARE={('fall',2),('fall',3),('fall',5),('fall',6),('fall',7)};O={}
for k,f in S.items():
    a=cv2.imread(f'/mnt/user-data/uploads/{f}-image.png',-1);H,W=a.shape[:2]
    m=(a[...,3]>150).astype('uint8');m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9)));n,l,s,c=cv2.connectedComponentsWithStats(m)
    B=[list(map(int,x[:4]))+[i+1] for i,x in enumerate(s[1:]) if x[4]>5000];B.sort(key=lambda b:(b[1]>H*.4,b[0]))
    D=np.stack([cv2.distanceTransform((l!=b[4]).astype('uint8'),cv2.DIST_L2,3) for b in B]);own=D.argmin(0);at=np.zeros((CH*2,CW*4,4),'uint8');M=[]
    for i,b in enumerate(B):
        bare=(k,i) in BARE;lim=60 if bare else 8
        if bare:
            z=(own==i)&(D[i]<lim)&(a[...,3]>70);ys,xs=np.where(z);x,w=xs.min(),xs.max()-xs.min();y=ys.min();h=b[1]+b[3]-y
        else:x,y,w,h=b[:4]
        p=6;x0,y0,x1,y1=max(0,x-p),max(0,y-p),min(W,x+w+p),y+h
        q=a[y0:y1,x0:x1].copy();q[...,3]=np.where((own[y0:y1,x0:x1]==i)&(D[i][y0:y1,x0:x1]<lim),q[...,3],0)
        A=q[...,3].astype('float32');A=np.clip((A-35)/110,0,1) if bare else np.clip((A-60)/140,0,1)
        th=110 if bare else 215;rgb=q[...,:3].astype('float32');w0=(q[...,3]>th).astype('float32');out=rgb*w0[...,None];ow=w0.copy()
        for r in(3,7,15,41,121,301):
            bw=cv2.GaussianBlur(w0,(r,r),0);bc=cv2.GaussianBlur(rgb*w0[...,None],(r,r),0);z=(ow<.5)&(bw>.004);out[z]=bc[z]/bw[z][:,None];ow[z]=1
        med=np.median(q[q[...,3]>th][:,:3],0);out[ow<.5]=med
        pad=8;iw,ih=CW-2*pad,CH-pad-2;c=cv2.resize(out,(iw,ih),interpolation=cv2.INTER_LINEAR);al=cv2.resize(A,(iw,ih),interpolation=cv2.INTER_LINEAR)
        cell=np.zeros((CH,CW,4),'float32');cell[...,:3]=med;cell[pad:pad+ih,pad:pad+iw,:3]=c;cell[pad:pad+ih,pad:pad+iw,3]=al*255
        r,cc=divmod(i,4);at[r*CH:(r+1)*CH,cc*CW:(cc+1)*CW]=np.clip(cell,0,255).astype('uint8');M.append(round(float(x1-x0)/(y1-y0),3))
    Image.fromarray(cv2.cvtColor(at,cv2.COLOR_BGRA2RGBA)).save(f'm_tr_{k}.webp',quality=82,alpha_quality=80,method=6,exact=True);O[k]=M
print(str(O).replace(' ',''))
