# 给安装包签名（APK Signature Scheme v2）：sign.py 没签名.apk 签好.apk
import sys,struct,hashlib
from cryptography import x509
from cryptography.hazmat.primitives import serialization,hashes
from cryptography.hazmat.primitives.asymmetric import padding
K='/home/claude/key/';key=serialization.load_pem_private_key(open(K+'zz.pem','rb').read(),None);cert=x509.load_pem_x509_certificate(open(K+'zz.crt','rb').read())
D=serialization.Encoding.DER;cd_=cert.public_bytes(D);pub=key.public_key().public_bytes(D,serialization.PublicFormat.SubjectPublicKeyInfo)
b=open(sys.argv[1],'rb').read();e=b.rfind(b'PK\x05\x06');cs,co=struct.unpack('<II',b[e+12:e+20]);assert co+cs==e
if b[co-16:co]==b'APK Sig Block 42':n=struct.unpack('<Q',b[co-24:co-16])[0];ent=b[:co-n-8]
else:ent=b[:co]
cd=b[co:co+cs];o0=len(ent);eo=bytearray(b[e:]);eo[16:20]=struct.pack('<I',o0)
C=[]
for s in(ent,cd,bytes(eo)):
    for i in range(0,len(s),1<<20):c=s[i:i+(1<<20)];C.append(hashlib.sha256(b'\xa5'+struct.pack('<I',len(c))+c).digest())
top=hashlib.sha256(b'\x5a'+struct.pack('<I',len(C))+b''.join(C)).digest()
L=lambda x:struct.pack('<I',len(x))+x;A=0x0103
sd=L(L(struct.pack('<I',A)+L(top)))+L(L(cd_))+L(b'')
sg=key.sign(sd,padding.PKCS1v15(),hashes.SHA256());signer=L(sd)+L(L(struct.pack('<I',A)+L(sg)))+L(pub)
v=L(L(signer));pair=struct.pack('<Q',len(v)+4)+struct.pack('<I',0x7109871a)+v
pad=(4096-(o0+8+len(pair)+12+24)%4096)%4096;pair+=struct.pack('<Q',pad+4)+struct.pack('<I',0x42726577)+b'\0'*pad
n=len(pair)+24;blk=struct.pack('<Q',n)+pair+struct.pack('<Q',n)+b'APK Sig Block 42'
eo[16:20]=struct.pack('<I',o0+len(blk));open(sys.argv[2],'wb').write(ent+blk+cd+bytes(eo));print('签好了',(o0+len(blk)+cs)//1048576,'MB')
