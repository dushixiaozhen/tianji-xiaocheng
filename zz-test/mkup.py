import zipfile,json,sys,hashlib
S='/home/claude/srv/' if len(sys.argv)<3 else sys.argv[2]+'/';O=sys.argv[1]+'/';z=zipfile.ZipFile(S+'update.zip');m=json.loads(z.read('version.json'));F={n:z.read(n) for n in z.namelist() if n!='version.json'}
def w(f,F,m):
    with zipfile.ZipFile(O+f,'w') as q:
        q.writestr('version.json',json.dumps(m))
        for k,b in F.items():q.writestr(k,b)
G=dict(F);v=json.loads(G['web/game/ver.json']);v['v']='9.9.9';G['web/game/ver.json']=json.dumps(v).encode();G['server.py']=G['server.py'].replace(b"VER = '1.0.0'",b"VER = '9.9'");n=dict(m,v='9.9.9',files={k:hashlib.sha256(b).hexdigest() for k,b in G.items()});w('new.zip',G,n)
G2=dict(G);G2['web/index.html']=b'x';w('bad.zip',G2,n);G3=dict(G);G3['data/x']=b'1';w('evil.zip',G3,n);open(O+'no.zip','wb').write(b'hello')
