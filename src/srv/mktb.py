import zipfile,json,hashlib,base64,re
from cryptography.hazmat.primitives import serialization,hashes
from cryptography.hazmat.primitives.asymmetric import padding
T='/home/claude/tianji-xiaocheng/zz-android/tb/';p=zipfile.ZipFile(T+'game.zip').read('index.html').decode()
c=open('/home/claude/nc/shell.css').read();i=c.index('/* 账号、工坊 */');J=open('/home/claude/nc/net_in.js').read();kb=re.search(r'/\* 键盘 \*/(.*?)/\* 键盘完 \*/',J,re.S).group(1)
a=p.index('/* 账号、工坊 */');b=p.index('body{margin:0;background:#4fb4f5');p=p[:a]+c[i:]+p[b:]
p=re.sub(r"(const L=t=>\{.*?\};)(/\*KB\*/)?(.*?)\n\(async",lambda m:m.group(1)+kb+"\n(async",p,1,re.S)
p=re.sub(r"const i=new Image\(\).*?fav\.png';","fetch('http://121.196.233.2:8088/img/fav.png').then(r=>r.blob()).then(b=>{const i=new Image();i.onload=()=>L('img ok');i.onerror=()=>L('img BAD');i.src=URL.createObjectURL(b)});",p)
with zipfile.ZipFile(T+'game.zip','w',zipfile.ZIP_DEFLATED) as z:z.writestr('index.html',p);z.writestr('nc/zz.js',open('/home/claude/srv/web/zz.js').read())
k=serialization.load_pem_private_key(open('/home/claude/key/zz.pem','rb').read(),None);C=40000000;h=hashlib.sha256(open(T+'game.zip','rb').read()).hexdigest();json.dump({'v':'9','code':C,'sha':h,'sig':base64.b64encode(k.sign(f'{C}:{h}'.encode(),padding.PKCS1v15(),hashes.SHA256())).decode()},open(T+'ver.json','w'))
