import sys,os,json,time,shutil,zipfile,subprocess,hashlib,base64,sqlite3,http.server,threading,importlib.util
S='/home/claude/srv/';W='/tmp/aut/';shutil.rmtree(W,ignore_errors=True);os.makedirs(W+'web');os.makedirs(W+'up/game');os.makedirs(W+'up/app')
from cryptography.hazmat.primitives import serialization,hashes
from cryptography.hazmat.primitives.asymmetric import padding,rsa
K=serialization.load_pem_private_key(open('/home/claude/key/zz.pem','rb').read(),None)
z=zipfile.ZipFile(S+'update.zip');M0=json.loads(z.read('version.json'));F0={n:z.read(n) for n in z.namelist() if n not in('version.json','web/game/up.sig')}
z.extractall(W+'srv');os.makedirs(W+'srv/web/app',exist_ok=True);shutil.copy(S+'web/app/zhangzhong.apk',W+'srv/web/app/')
def mk(code,v,srv=None,key=K,tamper=False,apk=None):
    F=dict(F0);j=json.loads(F['web/game/ver.json']);j['code']=code;j['v']=v;F['web/game/ver.json']=json.dumps(j).encode()
    if srv:F['server.py']=srv
    m=dict(M0,v=v,code=code,files={k:hashlib.sha256(b).hexdigest() for k,b in F.items()})
    if apk:open(W+'up/app/zhangzhong.apk','wb').write(apk);m['apk_sha']=hashlib.sha256(apk).hexdigest()
    b=json.dumps(m).encode();g=base64.b64encode(key.sign(b,padding.PKCS1v15(),hashes.SHA256()))
    if tamper:F['web/index.html']+=b'<!--x-->'
    with zipfile.ZipFile(W+'up/update.zip','w') as q:
        q.writestr('version.json',b);q.writestr('web/game/up.sig',g)
        for k,x in F.items():q.writestr(k,x)
    json.dump(j,open(W+'up/game/ver.json','w'))
os.environ['ZZ_DATA']=W+'srv/data'
class Q(http.server.SimpleHTTPRequestHandler):
    cut=0
    def __init__(s,*a):super().__init__(*a,directory=W+'up')
    def log_message(s,*a):pass
    def do_GET(s):
        r=s.headers.get('Range');p=W+'up'+s.path.split('?')[0]
        if r and os.path.exists(p):
            b=open(p,'rb').read();n=int(r[6:-1]);x=b[n:];s.send_response(206);s.send_header('Content-Length',str(len(x)));s.end_headers()
            if Q.cut:Q.cut=0;x=x[:len(x)//2]
            s.wfile.write(x);s.close_connection=True;return
        super().do_GET()
h=http.server.ThreadingHTTPServer(('127.0.0.1',8795),Q);threading.Thread(target=h.serve_forever,daemon=True).start()
sp=importlib.util.spec_from_file_location('zs',W+'srv/server.py');m=importlib.util.module_from_spec(sp);sp.loader.exec_module(m);m.init();m.set_admin();m.MIRROR='http://127.0.0.1:1/x';m.restart=lambda:None
m.setconf('upurl','http://127.0.0.1:8795/update.zip');c=M0['code'];bad=0
def T(n,ok,x=''):
    global bad;bad+=not ok;print('过  ' if ok else '不过',n,x)
info=lambda:json.loads(m.conf('autoinfo','{}'));ver=lambda:m.web_ver()['code']
mk(c,'1');m.auto_update();T('没新版就不动',ver()==c and info()['ok'],info()['msg'])
mk(c+1,'2',key=rsa.generate_private_key(65537,2048));w=m.auto_update();T('别人签的不装',ver()==c and w==900,info()['msg'])
mk(c+1,'2',tamper=True)
T('改过的过不了签名',m.signed(W+'up/update.zip') is None)
m.auto_update();T('改过一个字节的不装',ver()==c,info()['msg'])
mk(c+1,'2',srv=b'import nothere\n');m.auto_update();T('跑不起来的不换',ver()==c and m.skipcode()==c+1,info()['msg']);m.auto_update();T('坏的那版不再试',ver()==c,info()['msg'])
mk(c+2,'3');m.auto_update();T('正常更新',ver()==c+2,info()['msg']);T('有重启标记',os.path.exists(m.MARK))
mk(c+1,'2');m.auto_update();T('不会退回旧版',ver()==c+2,info()['msg'])
A=os.urandom(3000000);Q.cut=1;mk(c+3,'4',apk=A);w=m.auto_update();p=[f for f in os.listdir(m.DATA) if f.startswith('apk-')];T('安装包断了先不换',ver()==c+2 and p,(info()['msg'],os.path.getsize(m.DATA+'/'+p[0])));m.auto_update();T('接着下完就换',ver()==c+3 and m.file_sha(m.WEB+'/app/zhangzhong.apk')==M0.get('x',hashlib.sha256(A).hexdigest()))
m.setconf('auto','0');mk(c+4,'5',apk=A);m.auto_update();T('关了就不更新',ver()==c+3);m.setconf('auto','1')
h.shutdown();h.server_close();w=m.auto_update();T('连不上就过一刻钟再试',w==900,info()['msg'])
# 起不来自动退回：把现在的程序弄坏，让 systemd 反复拉
m.rm(m.MARK);src=open(W+'srv/server.py').read();open(W+'srv/server.old.py','w').write(src);shutil.rmtree(W+'srv/web.old',ignore_errors=True);shutil.copytree(W+'srv/web',W+'srv/web.old');j=json.load(open(W+'srv/web.old/game/ver.json'));j['code']=c;json.dump(j,open(W+'srv/web.old/game/ver.json','w'))
open(W+'srv/server.py','w').write(src.replace("def init():\n","def init():\n    raise RuntimeError('boom')\n",1));json.dump({'n':0,'code':c+3},open(m.MARK,'w'))
for i in range(6):
    P=subprocess.Popen([sys.executable,W+'srv/server.py','8796'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(2.5)
    if P.poll() is None:break
T('连着起不来就退回旧版',P.poll() is None and ver()==c and m.skipcode()==c+3,'第%d次'%(i+1));P.kill()
print('全部通过' if not bad else '%d项不过'%bad);os._exit(0)
