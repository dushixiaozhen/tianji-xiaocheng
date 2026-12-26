# pub.sh "说明1|说明2"：做正式版、更新包，放到 GitHub 的备用主页
set -e
[ -n "$NOREL" ] || bash /home/claude/srv/rel.sh "$1"
python3 - <<'P'
import os,json,zipfile,hashlib
S='/home/claude/srv/';W=S+'web/';apk=W+'app/zhangzhong.apk';v=json.load(open(W+'game/ver.json'));F={}
for d,_,fs in os.walk(W):
    for f in fs:
        p=os.path.join(d,f)
        if p!=apk or os.environ.get('WITHAPK'):F['web/'+os.path.relpath(p,W)]=open(p,'rb').read()
F['server.py']=open(S+'server.py','rb').read()
F.pop('web/game/up.sig',None)
m={'app':'zhangzhong','v':v['v'],'code':v['code'],'files':{k:hashlib.sha256(b).hexdigest() for k,b in F.items()},'apk_sha':hashlib.sha256(open(apk,'rb').read()).hexdigest()}
import base64
from cryptography.hazmat.primitives import serialization,hashes
from cryptography.hazmat.primitives.asymmetric import padding
M=json.dumps(m,ensure_ascii=False).encode();G=base64.b64encode(serialization.load_pem_private_key(open('/home/claude/key/zz.pem','rb').read(),None).sign(M,padding.PKCS1v15(),hashes.SHA256()))
with zipfile.ZipFile(S+'update.zip','w',zipfile.ZIP_DEFLATED) as z:
    z.writestr('version.json',M);z.writestr('web/game/up.sig',G)
    for k,b in sorted(F.items()):z.writestr(k,b)
print('更新包',os.path.getsize(S+'update.zip')//1024,'KB',len(F),'个文件')
P
R=/home/claude/tianji-xiaocheng; mkdir -p $R/zz; rsync -a --delete --exclude admin.html --exclude zz.js web/ $R/zz/ 2>/dev/null || { rm -rf $R/zz; mkdir $R/zz; cp -r /home/claude/srv/web/* $R/zz/; rm -f $R/zz/admin.html $R/zz/zz.js; }
cp /home/claude/srv/update.zip $R/zz/; cd $R; git add zz; git commit -qm "掌中之城 $(cat /home/claude/nc/vnum)：$1

Co-Authored-By: Claude <noreply@anthropic.com>"; git push -q origin main; git log --oneline -1; du -sh zz
