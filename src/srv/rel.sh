# rel.sh 版本号 "更新说明1|说明2"  把正式版的游戏放进 web/game，并做成更新包
set -e
cd /home/claude/nc; bash mk.sh | tail -1; W=/home/claude/srv/web; G=$W/game; V=$(cat vnum); rm -rf $G; mkdir -p /tmp/gb && rm -rf /tmp/gb/* && mkdir -p /tmp/gb/nc $G
python3 - <<'P'
s=open('/home/claude/nc/site/new.html').read();a='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';assert s.count(a)==1
s=s.replace(a,'three.min.js');import re
s=re.sub(r"try\{if\('serviceWorker' in navigator.*?catch\(e\)\{\}",'',s,1)
open('/tmp/gb/index.html','w').write(s)
P
cp -r site/nc/* /tmp/gb/nc/; cp ver.txt /tmp/gb/; cp /home/claude/srv/packs/packs.json /tmp/gb/packs.json; cp /home/claude/srv/packs/*.zip $G/ 2>/dev/null || true
echo "window.ZZC={srv:'http://121.196.233.2:8088',gate:1};" > /tmp/gb/nc/conf.js
python3 - "$V" "$1" <<'P'
import sys,os,json,zipfile,hashlib,time,base64
from cryptography.hazmat.primitives import serialization,hashes
from cryptography.hazmat.primitives.asymmetric import padding
V,log=sys.argv[1:3];G='/home/claude/srv/web/game/';c=int(open('/tmp/gb/ver.txt').read()) ;c=int(time.time()//60)
f=G+'game.zip';z=zipfile.ZipFile(f,'w',zipfile.ZIP_DEFLATED,compresslevel=9)
for d,_,fs in os.walk('/tmp/gb'):
    for x in sorted(fs):p=os.path.join(d,x);i=zipfile.ZipInfo(os.path.relpath(p,'/tmp/gb'),(2026,1,1,0,0,0));i.compress_type=zipfile.ZIP_DEFLATED;z.writestr(i,open(p,'rb').read())
z.close();b=open(f,'rb').read();h=hashlib.sha256(b).hexdigest()
k=serialization.load_pem_private_key(open('/home/claude/key/zz.pem','rb').read(),None);sg=base64.b64encode(k.sign(f'{c}:{h}'.encode(),padding.PKCS1v15(),hashes.SHA256())).decode()
A='/home/claude/srv/web/app/zhangzhong.apk';o={'v':V,'code':c,'sha':h,'sig':sg,'n':len(b),'date':time.strftime('%Y-%m-%d',time.localtime(time.time()+28800)),'log':log.split('|')}
if os.path.exists(A):o['size']=os.path.getsize(A);o['apk']=json.load(open('/home/claude/srv/apk.json'))['code']
json.dump(o,open(G+'ver.json','w'),ensure_ascii=False);json.dump({'code':c},open('/tmp/gb/bundle.json','w'));print(o['v'],c,len(b)//1024,'KB')
P
