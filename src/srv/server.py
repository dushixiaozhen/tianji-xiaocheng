#!/usr/bin/env python3
# 掌中之城 · 服务器：主页下载、注册登录、云存档、工坊、审核、备份、更新
# 只用 Python 自带的东西（3.6 以上），不用装别的。所有数据都在 data 文件夹里。
import base64, gzip, hashlib, hmac, http.server, io, json, os, re, secrets, shutil, socket, sqlite3, subprocess, sys, threading, time, zipfile
from socketserver import ThreadingMixIn
from urllib.parse import unquote, parse_qs
from urllib.error import HTTPError
from urllib.request import urlopen, Request

ROOT = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.join(ROOT, 'web')
DATA = os.environ.get('ZZ_DATA') or os.path.join(ROOT, 'data')
DB = os.path.join(DATA, 'game.db')
VER = '1.0.0'
TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.mp4': 'video/mp4', '.glb': 'model/gltf-binary', '.zip': 'application/zip', '.sig': 'application/octet-stream', '.apk': 'application/vnd.android.package-archive', '.txt': 'text/plain; charset=utf-8'}
NAME_RE = re.compile(r'^[0-9A-Za-z_\u4e00-\u9fff]{2,16}$')
MB = 1024 * 1024
KINDS = {'city': 4 * MB, 'map': 3 * MB, 'junc': 400 * 1024, 'asset': 200 * 1024, 'mod': 100 * 1024, 'pic': 700 * 1024, 'tool': 40 * 1024, 'model': 3 * MB}
MAX_BODY = 6 * MB
lock = threading.RLock()
local = threading.local()


class Bad(Exception):
    def __init__(self, msg, code=400, **kw):
        Exception.__init__(self, msg)
        self.code, self.msg, self.kw = code, msg, kw


def now():
    return int(time.time())


def day(t=None):
    return time.strftime('%Y-%m-%d', time.localtime(t or time.time()))


def db():
    c = getattr(local, 'c', None)
    if c is None or getattr(local, 'p', None) != DB:
        c = sqlite3.connect(DB, timeout=20, isolation_level=None)
        c.row_factory = sqlite3.Row
        c.execute('pragma journal_mode=wal')
        c.execute('pragma synchronous=normal')
        c.execute('pragma foreign_keys=on')
        local.c, local.p = c, DB
    return c


def q(sql, *a):
    return db().execute(sql, a)


def one(sql, *a):
    return db().execute(sql, a).fetchone()


SCHEMA = '''
create table if not exists users(id integer primary key, name text not null unique collate nocase, salt text, hash text, qs text, qsalt text, qhash text, role integer default 0, ban text default '', created integer, seen integer default 0, ip text default '');
create table if not exists sess(id text primary key, uid integer not null, k text not null, created integer, seen integer);
create index if not exists sess_u on sess(uid);
create table if not exists saves(id integer primary key, uid integer not null, rev integer, label text, pop integer, size integer, created integer);
create index if not exists saves_u on saves(uid, rev);
create table if not exists ws(id integer primary key, uid integer not null, kind text, title text, descr text, size integer, st integer default 0, why text default '', likes integer default 0, dl integer default 0, rep integer default 0, created integer, done integer default 0);
create index if not exists ws_k on ws(st, kind, created);
create index if not exists ws_u on ws(uid);
create table if not exists wslike(id integer, uid integer, primary key(id, uid));
create table if not exists report(id integer primary key, ws integer, uid integer, why text, created integer, done integer default 0, unique(ws, uid));
create table if not exists stat(d text, k text, n integer default 0, primary key(d, k));
create table if not exists active(d text, uid integer, primary key(d, uid));
create table if not exists conf(k text primary key, v text);
create table if not exists log(id integer primary key, t integer, uid integer, what text);
create table if not exists msg(id integer primary key, uid integer, txt text, created integer, re text default '', done integer default 0);
'''


def conf(k, d=None):
    r = one('select v from conf where k=?', k)
    return r['v'] if r else d


def setconf(k, v):
    q('insert or replace into conf values(?,?)', k, str(v))


def bump(k, n=1):
    q('insert or ignore into stat values(?,?,0)', day(), k)
    q('update stat set n=n+? where d=? and k=?', n, day(), k)


def wlog(uid, what):
    q('insert into log(t,uid,what) values(?,?,?)', now(), uid, what[:300])


# ---------------- 加密：没有 https 也不让密码明着传 ----------------
def is_prime(n, k=24):
    if n % 2 == 0:
        return n == 2
    for p in (3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97):
        if n % p == 0:
            return n == p
    d, r = n - 1, 0
    while d % 2 == 0:
        d //= 2
        r += 1
    for _ in range(k):
        x = pow(secrets.randbelow(n - 3) + 2, d, n)
        if x in (1, n - 1):
            continue
        for _ in range(r - 1):
            x = pow(x, 2, n)
            if x == n - 1:
                break
        else:
            return False
    return True


def egcd_inv(a, m):
    g, x, y, b = a, 1, 0, m
    while b:
        t = g // b
        g, b = b, g - t * b
        x, y = y, x - t * y
    return x % m


def make_key():
    def prime():
        while True:
            p = secrets.randbits(1024) | (3 << 1022) | 1
            if p % 65537 != 1 and is_prime(p):
                return p
    p = prime()
    r = prime()
    while r == p:
        r = prime()
    n = p * r
    return n, egcd_inv(65537, (p - 1) * (r - 1))


KEY = {}


def load_key():
    f = os.path.join(DATA, 'key.json')
    if not os.path.exists(f):
        n, d = make_key()
        with open(f, 'w') as h:
            json.dump({'n': '%x' % n, 'd': '%x' % d}, h)
        os.chmod(f, 0o600)
    with open(f) as h:
        o = json.load(h)
    KEY['n'], KEY['d'], KEY['nx'] = int(o['n'], 16), int(o['d'], 16), o['n']


def sha(b):
    return hashlib.sha256(b).digest()


def mac(k, b):
    return hmac.new(k, b, hashlib.sha256).digest()


def mgf(seed, n):
    o = b''
    i = 0
    while len(o) < n:
        o += sha(seed + i.to_bytes(4, 'big'))
        i += 1
    return o[:n]


def xor(a, b):
    return bytes(x ^ y for x, y in zip(a, b))


def unwrap(hx):
    """RSA-OAEP(SHA-256) 解出 32 字节的临时钥匙"""
    c = int(hx, 16)
    if c >= KEY['n']:
        raise Bad('请求不对，重新打开 App 再试')
    em = pow(c, KEY['d'], KEY['n']).to_bytes(256, 'big')
    seed = xor(em[1:33], mgf(em[33:], 32))
    dbl = xor(em[33:], mgf(seed, 223))
    i = dbl.find(b'\x01', 32)
    if em[0] != 0 or dbl[:32] != sha(b'') or i < 0 or any(dbl[32:i]) or len(dbl) - i - 1 != 32:
        raise Bad('请求不对，重新打开 App 再试')
    return dbl[i + 1:]


def stream(k, n, data):
    o = b''
    i = 0
    while len(o) < len(data):
        o += mac(k, n + i.to_bytes(4, 'big'))
        i += 1
    return xor(data, o)


def seal(k, tag, obj):
    b = json.dumps(obj, ensure_ascii=False).encode()
    n = secrets.token_bytes(12)
    c = stream(mac(k, tag + b'e'), n, b)
    return (n + c + mac(mac(k, tag + b'm'), n + c)).hex()


def unseal(k, tag, hx):
    b = bytes.fromhex(hx)
    n, c, m = b[:12], b[12:-32], b[-32:]
    if len(b) < 44 or not hmac.compare_digest(m, mac(mac(k, tag + b'm'), n + c)):
        raise Bad('请求不对，重新打开 App 再试')
    return json.loads(stream(mac(k, tag + b'e'), n, c).decode())


def pw_hash(pw, salt):
    return hashlib.pbkdf2_hmac('sha256', pw.encode(), bytes.fromhex(salt), 160000).hex()


# ---------------- 防捣乱 ----------------
hits = {}


def limit(key, n, sec, add=True, msg='太频繁了，过一会儿再试'):
    t = time.time()
    with lock:
        if len(hits) > 20000:
            for k in [k for k, v in hits.items() if not v or t - v[-1] > 3600]:
                hits.pop(k, None)
        a = [x for x in hits.get(key, []) if t - x < sec]
        if len(a) >= n:
            hits[key] = a
            raise Bad(msg, 429)
        if add:
            a.append(t)
        hits[key] = a


def miss(key):
    with lock:
        hits.setdefault(key, []).append(time.time())


seen_n = {}


def fresh_nonce(n):
    t = time.time()
    with lock:
        if n in seen_n:
            return False
        seen_n[n] = t
        if len(seen_n) > 50000:
            for k in [k for k, v in seen_n.items() if t - v > 700]:
                del seen_n[k]
    return True


BADW = ['习近平', '毛泽东', '法轮', '六四', '台独', '港独', '藏独', '疆独', '共产党', '色情', '裸聊', '约炮', '赌博', '博彩', '彩票', '代开发票', '枪支', '冰毒', '海洛因', '管理员', '官方', 'admin', 'fuck', '傻逼', '操你', '草你妈', '加微信', '加qq']


def clean(s, n, what, need=False):
    s = re.sub(r'[\x00-\x1f\x7f\u200b-\u200f\u202a-\u202e]+', ' ', str(s or '')).strip()[:n]
    if need and not s:
        raise Bad(what + '不能空着')
    low = s.lower().replace(' ', '')
    if any(w in low for w in BADW):
        raise Bad(what + '里有不能用的字，换一个')
    return s


# ---------------- 文件 ----------------
def fpath(kind, *p):
    f = os.path.join(DATA, kind, *[str(x) for x in p])
    d = os.path.dirname(f)
    if not os.path.isdir(d):
        os.makedirs(d, exist_ok=True)
    return f


def fwrite(f, b):
    t = f + '.tmp' + secrets.token_hex(4)
    with open(t, 'wb') as h:
        h.write(b)
    os.replace(t, f)


def fread(f):
    try:
        with open(f, 'rb') as h:
            return h.read()
    except OSError:
        raise Bad('文件找不到了', 404)


def rm(f):
    try:
        os.remove(f)
    except OSError:
        pass


def img_ok(b):
    if b[:3] == b'\xff\xd8\xff':
        return 'image/jpeg'
    if b[:8] == b'\x89PNG\r\n\x1a\n':
        return 'image/png'
    if b[:4] == b'RIFF' and b[8:12] == b'WEBP':
        return 'image/webp'
    return None


def durl(s, mx, what):
    m = re.match(r'^data:image/(png|jpeg|webp);base64,([0-9A-Za-z+/=]+)$', s or '')
    if not m:
        raise Bad(what + '的格式不对')
    try:
        b = base64.b64decode(m.group(2))
    except Exception:
        raise Bad(what + '的格式不对')
    if not img_ok(b):
        raise Bad(what + '不是图片')
    if len(b) > mx:
        raise Bad(what + '太大了，最多 %d KB' % (mx // 1024))
    return b


def check_ws(kind, data):
    """上传的东西先由程序看一遍：格式不对、太大、会卡手机的直接挡掉"""
    try:
        o = json.loads(data)
        assert isinstance(o, dict) and o.get('kind') == kind
    except Exception:
        raise Bad('作品格式不对')
    d = o.get('data')
    if kind == 'asset':
        P = d.get('parts') if isinstance(d, dict) else None
        if not isinstance(P, list) or not 0 < len(P) <= 80:
            raise Bad('建筑的零件要在 1 到 80 个之间，太多会卡手机')
    elif kind == 'city':
        if not isinstance(d, dict) or not isinstance(d.get('b', []), list):
            raise Bad('城市存档不对')
        if len(d.get('b', [])) > 6000:
            raise Bad('城市太大了，别人的手机打不开')
    elif kind == 'junc':
        if not isinstance(d, dict) or not isinstance(d.get('R'), list) or len(d['R']) + len(d.get('s', [])) > 200:
            raise Bad('路口不对，或者路太多了')
    elif kind == 'pic':
        if not isinstance(d, dict) or d.get('use') not in ('tree', 'wall', 'ground'):
            raise Bad('图片要选用在哪里')
        durl(d.get('img'), 500 * 1024, '图片')
    elif kind == 'map' and not isinstance(o.get('cfg'), dict):
        raise Bad('地图不对')
    elif kind == 'tool':
        if not isinstance(d, dict) or not (isinstance(d.get('code'), str) and 0 < len(d['code']) <= 20000 or isinstance(d.get('def'), dict) and isinstance(d['def'].get('do'), list) and 0 < len(d['def']['do']) <= 6):
            raise Bad('这个工具没说要干什么')
    elif kind == 'model':
        g = d.get('geo') if isinstance(d, dict) else None
        if not isinstance(g, dict) or g.get('v') != 1 or not isinstance(d.get('meta'), dict) or not all(isinstance(g.get(k), str) and re.match(r'^[A-Za-z0-9+/=]+$', g[k]) for k in 'pncti'):
            raise Bad('模型格式不对')
        if len(g['i']) > 24000 * 3 * 4 * 4 // 3 + 4000 or len(g['p']) > 80000 * 6 * 4 // 3:
            raise Bad('模型的面太多，会卡手机')
        if g.get('x'):
            durl(g['x'], 1100 * 1024, '贴图')
    elif kind == 'mod' and not isinstance(d, dict):
        raise Bad('规则包不对')
    return o


# ---------------- 备份 ----------------
def make_backup(tag='auto'):
    d = os.path.join(DATA, 'backups')
    os.makedirs(d, exist_ok=True)
    f = os.path.join(d, 'backup-%s-%s.zip' % (time.strftime('%Y%m%d-%H%M%S'), tag))
    t = os.path.join(d, 'tmp-%s.db' % secrets.token_hex(4))
    s = sqlite3.connect(DB, timeout=30)
    try:
        if hasattr(s, 'backup'):
            o = sqlite3.connect(t)
            s.backup(o)
            o.close()
        else:
            s.execute('pragma wal_checkpoint(truncate)')
            shutil.copyfile(DB, t)
    finally:
        s.close()
    with zipfile.ZipFile(f + '.part', 'w', zipfile.ZIP_STORED, allowZip64=True) as z:
        z.write(t, 'game.db', zipfile.ZIP_DEFLATED)
        z.write(os.path.join(DATA, 'key.json'), 'key.json')
        for k in ('saves', 'ws'):
            for dp, _, fs in os.walk(os.path.join(DATA, k)):
                for x in fs:
                    if '.tmp' not in x:
                        p = os.path.join(dp, x)
                        try:
                            z.write(p, os.path.relpath(p, DATA))
                        except OSError:
                            pass
    os.replace(f + '.part', f)
    rm(t)
    L = sorted(x for x in os.listdir(d) if x.startswith('backup-') and x.endswith('.zip'))
    for x in L[:-7]:
        rm(os.path.join(d, x))
    return os.path.basename(f)


def chores():
    last, nxt = '', time.time() + 180
    while True:
        time.sleep(60)
        try:
            if time.strftime('%H') == '04' and last != day():
                last = day()
                make_backup()
                q('delete from sess where seen<?', now() - 86400 * 90)
                q('delete from log where t<?', now() - 86400 * 180)
                q('delete from active where d<?', day(now() - 86400 * 100))
            if time.time() >= nxt:
                nxt = time.time() + 600
                nxt = time.time() + auto_update()
        except Exception as e:
            print('定时任务出错', e, flush=True)


# ---------------- 更新 ----------------
# 自己每小时看一次有没有新版。更新包上要有我们的签名，不是我们发的不装；装之前先试跑，装完起不来就退回
PUB_N = int('b695f0da1391e00e823f250a13b721e43b78ec3a8ca107aff56e4cd7c88996ee2642829c9145c0713a268d06ecf2c60dc6a73a75f706762fdd5ca5fdcd1c825dac7cb411f2dc4bcf0430e4c3b3b1f450278318210fbd174f0c790dfc086aa9de0aa299717adc4eca2c0b1ce5d16167a5d5c9636de0ee3ced006e958f0acaed164eca50d7b313f80c5235e246eb365c086b84509d1ef0dbd9856be765a83d27b98b1c45a1c1709bf8b2f08931e07e2e548454b12070578d41b4585de23d624c55bceda152371fdbedddaa34a99e7e05cd42ba032d33bcbc22b239ee500b317bdae529132a6904f3b18125a405c220e006c98068beb721105972011c05cfa8d401', 16)
PUB_E = 65537
MIRROR = 'https://cdn.jsdelivr.net/gh/dushixiaozhen/tianji-xiaocheng@main/zz'
SIGF = 'web/game/up.sig'
busy = threading.Lock()
SKIP, MARK = os.path.join(DATA, 'skip.txt'), os.path.join(DATA, 'updated.json')


def signed(path):
    """签名盖在 version.json 上，version.json 里又记着每个文件的指纹，所以一个字节都改不了"""
    try:
        z = zipfile.ZipFile(path)
        m, g = z.read('version.json'), base64.b64decode(z.read(SIGF))
        L = (PUB_N.bit_length() + 7) // 8
        d = b'\x30\x31\x30\x0d\x06\x09\x60\x86\x48\x01\x65\x03\x04\x02\x01\x05\x00\x04\x20' + hashlib.sha256(m).digest()
        want = b'\x00\x01' + b'\xff' * (L - len(d) - 3) + b'\x00' + d
        if len(g) != L or not hmac.compare_digest(pow(int.from_bytes(g, 'big'), PUB_E, PUB_N).to_bytes(L, 'big'), want):
            return None
        meta = json.loads(m.decode())
        names = z.namelist()
        if len(names) != len(set(names)) or set(names) - set(meta['files']) != {'version.json', SIGF}:
            return None
        for n, x in meta['files'].items():
            if hashlib.sha256(z.read(n)).hexdigest() != x:
                return None
        return meta
    except Exception:
        return None


def skipcode():
    try:
        return int(fread(SKIP))
    except Exception:
        return 0


def try_run(path):
    """把新程序放到一边，用数据库的副本跑起来问一声好，能答应才换"""
    z = zipfile.ZipFile(path)
    if 'server.py' not in z.namelist():
        return True
    d = os.path.join(DATA, 'try')
    shutil.rmtree(d, ignore_errors=True)
    os.makedirs(os.path.join(d, 'web'))
    os.makedirs(os.path.join(d, 'data'))
    p = None
    try:
        fwrite(os.path.join(d, 'server.py'), z.read('server.py'))
        fwrite(os.path.join(d, 'web', 'index.html'), z.read('web/index.html'))
        s = sqlite3.connect(DB, timeout=30)
        try:
            if hasattr(s, 'backup'):
                o = sqlite3.connect(os.path.join(d, 'data', 'game.db'))
                s.backup(o)
                o.close()
            else:
                s.execute('pragma wal_checkpoint(truncate)')
                shutil.copyfile(DB, os.path.join(d, 'data', 'game.db'))
        finally:
            s.close()
        shutil.copyfile(os.path.join(DATA, 'key.json'), os.path.join(d, 'data', 'key.json'))
        k = socket.socket()
        k.bind(('127.0.0.1', 0))
        port = k.getsockname()[1]
        k.close()
        e = dict(os.environ, ZZ_DATA=os.path.join(d, 'data'), ZZ_TRY='1')
        p = subprocess.Popen([sys.executable, os.path.join(d, 'server.py'), str(port)], env=e, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        for _ in range(40):
            time.sleep(0.5)
            if p.poll() is not None:
                return False
            try:
                if 'srv' in json.loads(urlopen('http://127.0.0.1:%d/api/hello' % port, timeout=3).read().decode()):
                    return True
            except Exception:
                pass
        return False
    finally:
        if p and p.poll() is None:
            p.kill()
            p.wait()
        shutil.rmtree(d, ignore_errors=True)


def get_apk(base, sha):
    """安装包有 30 MB，断了接着下，不从头来"""
    t, part = os.path.join(DATA, 'new.apk'), os.path.join(DATA, 'apk-%s.part' % sha[:12])
    if os.path.exists(t) and file_sha(t) == sha:
        return
    for f in os.listdir(DATA):
        if f.startswith('apk-') and os.path.join(DATA, f) != part:
            rm(os.path.join(DATA, f))
    n = os.path.getsize(part) if os.path.exists(part) else 0
    try:
        h = urlopen(Request(base + '/app/zhangzhong.apk', headers={'User-Agent': 'zhangzhong', 'Range': 'bytes=%d-' % n}), timeout=25)
    except HTTPError as e:
        if e.code == 416:
            rm(part)
        raise
    if h.status != 206:
        n = 0
    end = time.time() + 900
    with open(part, 'ab' if n else 'wb') as o:
        while time.time() < end:
            x = h.read(65536)
            if not x:
                break
            o.write(x)
    if h.headers.get('Content-Length') and os.path.getsize(part) < n + int(h.headers['Content-Length']):
        raise OSError('安装包还没下完')
    if file_sha(part) != sha:
        rm(part)
        raise OSError('安装包没下好')
    os.replace(part, t)


def pull(auto):
    """去取新版。返回 (更新包, 说明)；没有新版时更新包是 None"""
    u, err = conf('upurl', ''), None
    if not u:
        raise Bad('还没填更新地址')
    cur, t = int(web_ver().get('code') or 0), os.path.join(DATA, 'update.zip')
    for base in (u.rsplit('/', 1)[0], MIRROR):
        try:
            c = int(json.loads(urlopen(Request('%s/game/ver.json?t=%d' % (base, now()), headers={'User-Agent': 'zhangzhong'}), timeout=15).read(MB).decode())['code'])
            if c <= cur:
                return None, '已经是最新的'
            if auto and c == skipcode():
                return None, '网上这一版之前退回过，等下一版'
            fetch(base + '/update.zip', t)
            m = signed(t)
            if not m:
                raise Bad('取回来的更新包签名不对，没有装')
            if int(m.get('code') or 0) <= cur:
                return None, '已经是最新的'
            old = os.path.join(WEB, 'app', 'zhangzhong.apk')
            if m.get('apk_sha') and (not os.path.exists(old) or file_sha(old) != m['apk_sha']):
                get_apk(u.rsplit('/', 1)[0], m['apk_sha'])
            return t, m.get('v', '?')
        except Bad as e:
            err = e
        except Exception as e:
            err = err or e
    if isinstance(err, Bad):
        raise err
    raise Bad('连不上 GitHub。过一会儿再点，或者用下面的「上传更新包」')


def auto_update():
    """返回下次隔多少秒再看"""
    if conf('auto', '1') != '1' or not busy.acquire(False):
        return 600
    try:
        ok, msg = 0, ''
        try:
            t, msg = pull(True)
            ok = 1
            if t:
                m = signed(t)
                if not try_run(t):
                    fwrite(SKIP, str(m['code']).encode())
                    ok, msg = 0, '新版 %s 试跑没成功，没有换，还在用现在这一版' % m.get('v', '?')
                else:
                    install(0, t, '自动更新到 ')
                    msg = '自动更新到 %s' % m.get('v', '?')
        except Bad as e:
            ok, msg = 0, e.msg
        except Exception as e:
            ok, msg = 0, '出错了：' + str(e)[:80]
        setconf('autoinfo', json.dumps({'t': now(), 'ok': ok, 'msg': msg, 'good': now() if ok else json.loads(conf('autoinfo', '{}')).get('good', 0)}, ensure_ascii=False))
        return 3600 if ok else 900
    finally:
        busy.release()


def after_start():
    """刚更新完：连着几次都起不来，就退回上一版"""
    if not os.path.exists(MARK):
        return
    try:
        m = json.loads(fread(MARK).decode())
    except Exception:
        m = {'n': 0}
    m['n'] = m.get('n', 0) + 1
    if m['n'] >= 4:
        rm(MARK)
        fwrite(SKIP, str(m.get('code', 0)).encode())
        rollback()
        os.execv(sys.executable, [sys.executable, os.path.join(ROOT, 'server.py')] + sys.argv[1:])
    fwrite(MARK, json.dumps(m).encode())


def apply_update(path):
    """path 是更新包 zip。先验一遍，备份旧的，再换上。玩家的数据不碰"""
    try:
        z = zipfile.ZipFile(path)
        names = z.namelist()
        meta = json.loads(z.read('version.json').decode())
    except Exception:
        raise Bad('这不是掌中之城的更新包')
    if meta.get('app') != 'zhangzhong':
        raise Bad('这不是掌中之城的更新包')
    for n in names:
        if n.startswith('/') or '..' in n.split('/') or '\\' in n or not (n in ('version.json', 'server.py') or n.startswith('web/')):
            raise Bad('更新包里有不该有的文件：' + n[:60])
    for n, h in meta.get('files', {}).items():
        if hashlib.sha256(z.read(n)).hexdigest() != h:
            raise Bad('更新包坏了，重新下载一次：' + n[:60])
    new = os.path.join(ROOT, 'web.new')
    shutil.rmtree(new, ignore_errors=True)
    for n in names:
        if n.startswith('web/') and not n.endswith('/'):
            p = os.path.join(new, n[4:])
            os.makedirs(os.path.dirname(p), exist_ok=True)
            with open(p, 'wb') as h:
                h.write(z.read(n))
    if not os.path.exists(os.path.join(new, 'index.html')):
        shutil.rmtree(new, ignore_errors=True)
        raise Bad('更新包里没有主页')
    # 安装包很大，没变就不放进更新包，接着用原来的
    apk, oapk = os.path.join(new, 'app', 'zhangzhong.apk'), os.path.join(WEB, 'app', 'zhangzhong.apk')
    if not os.path.exists(apk):
        got = os.path.join(DATA, 'new.apk')
        src = got if os.path.exists(got) else oapk
        if meta.get('apk_sha') and (not os.path.exists(src) or file_sha(src) != meta['apk_sha']):
            shutil.rmtree(new, ignore_errors=True)
            raise Bad('这次换了新的安装包，要用「更新」按钮，或者上传完整的更新包')
        if os.path.exists(src):
            os.makedirs(os.path.dirname(apk), exist_ok=True)
            shutil.copyfile(src, apk)
        rm(got)
    code = z.read('server.py') if 'server.py' in names else None
    if code:
        try:
            compile(code, 'server.py', 'exec')
        except SyntaxError:
            raise Bad('更新包里的程序不对')
    old = os.path.join(ROOT, 'web.old')
    shutil.rmtree(old, ignore_errors=True)
    shutil.copyfile(os.path.join(ROOT, 'server.py'), os.path.join(ROOT, 'server.old.py'))
    os.rename(WEB, old)
    os.rename(new, WEB)
    if code:
        fwrite(os.path.join(ROOT, 'server.py'), code)
    return meta.get('v', '?'), bool(code)


def file_sha(f):
    h = hashlib.sha256()
    with open(f, 'rb') as o:
        for x in iter(lambda: o.read(1 << 20), b''):
            h.update(x)
    return h.hexdigest()


def fetch(u, t, mx=300 * MB):
    h = urlopen(Request(u, headers={'User-Agent': 'zhangzhong', 'Cache-Control': 'no-cache'}), timeout=25)
    n, end = 0, time.time() + 150
    with open(t, 'wb') as o:
        while True:
            x = h.read(65536)
            if not x:
                break
            n += len(x)
            if n > mx:
                raise Bad('更新包太大了')
            if time.time() > end:
                raise Bad('从 GitHub 取得太慢了，过一会儿再点')
            o.write(x)


def rollback():
    old = os.path.join(ROOT, 'web.old')
    if not os.path.isdir(old):
        raise Bad('没有可以退回的旧版')
    t = os.path.join(ROOT, 'web.swap')
    shutil.rmtree(t, ignore_errors=True)
    os.rename(WEB, t)
    os.rename(old, WEB)
    os.rename(t, old)
    a, b = os.path.join(ROOT, 'server.py'), os.path.join(ROOT, 'server.old.py')
    if os.path.exists(b):
        x, y = fread(a), fread(b)
        fwrite(a, y)
        fwrite(b, x)


def restart():
    def go():
        time.sleep(1.2)
        os.execv(sys.executable, [sys.executable, os.path.join(ROOT, 'server.py')] + sys.argv[1:])
    threading.Thread(target=go, daemon=True).start()


def web_ver():
    try:
        with open(os.path.join(WEB, 'game', 'ver.json')) as h:
            return json.load(h)
    except Exception:
        return {}


# ---------------- 接口 ----------------
API = {}


def api(path, login=True, admin=False):
    def deco(f):
        API[path] = (f, login or admin, admin)
        return f
    return deco


@api('hello', login=False)
def a_hello(r, b):
    v = web_ver()
    return {'n': KEY['nx'], 't': now(), 'ads': int(conf('ads', '0')), 'notice': conf('notice', ''), 'reg': int(conf('reg', '1')), 'v': v.get('v'), 'apk': v.get('apk'), 'srv': VER}


def new_sess(uid, k0):
    sid = secrets.token_hex(12)
    q('insert into sess values(?,?,?,?,?)', sid, uid, mac(k0, b'session').hex(), now(), now())
    q('delete from sess where uid=? and id not in (select id from sess where uid=? order by seen desc limit 6)', uid, uid)
    return sid


@api('auth', login=False)
def a_auth(r, b):
    ip = r.ip()
    limit('auth:' + ip, 60, 600)
    k0 = unwrap(str(b.get('box', '')))
    o = unseal(k0, b'q', str(b.get('d', '')))
    if abs(now() - int(o.get('t', 0))) > 600:
        raise Bad('手机的时间不准，校准一下再试', 400, t=now())
    if not fresh_nonce('a' + str(b.get('box'))[:64]):
        raise Bad('请求重复了，再点一次')
    op, name, pw = o.get('op'), str(o.get('u', '')).strip(), str(o.get('p', ''))
    if op == 'reg':
        if conf('reg', '1') != '1':
            raise Bad('现在暂停注册，过几天再来')
        limit('reg:' + ip, 20, 3600, add=False, msg='这里注册的人太多了，一小时后再试')
        if not NAME_RE.match(name):
            raise Bad('用户名要 2 到 16 个字，只能用中文、字母、数字和下划线')
        clean(name, 16, '用户名')
        if not 6 <= len(pw) <= 64:
            raise Bad('密码要 6 到 64 位')
        if pw.lower() == name.lower() or len(set(pw)) < 3 or pw in ('123456', '1234567', '12345678', '123456789', '111222', 'abc123', '123123', '654321', 'password', 'qwerty'):
            raise Bad('这个密码太好猜了，换一个')
        qs, an = clean(o.get('qs'), 40, '找回问题', True), re.sub(r'\s+', '', str(o.get('an', ''))).lower()
        if not 1 <= len(an) <= 40:
            raise Bad('找回问题的答案要填')
        s1, s2 = secrets.token_hex(16), secrets.token_hex(16)
        try:
            uid = q('insert into users(name,salt,hash,qs,qsalt,qhash,created,seen,ip) values(?,?,?,?,?,?,?,?,?)', name, s1, pw_hash(pw, s1), qs, s2, pw_hash(an, s2), now(), now(), ip).lastrowid
        except sqlite3.IntegrityError:
            raise Bad('这个用户名有人用了，换一个', 409)
        miss('reg:' + ip)
        bump('reg')
        return {'d': seal(k0, b'r', {'sid': new_sess(uid, k0), 'name': name, 'uid': uid, 'role': 0})}
    if op == 'ask':
        limit('ask:' + ip, 20, 3600)
        u = one('select qs from users where name=?', name)
        if not u or not u['qs']:
            raise Bad('没有这个用户名，或者没设找回问题')
        return {'d': seal(k0, b'r', {'qs': u['qs']})}
    fk, fi = 'fail:' + name.lower(), 'failip:' + ip
    limit(fk, 8, 900, add=False, msg='错太多次了，15 分钟后再试')
    limit(fi, 30, 900, add=False, msg='错太多次了，15 分钟后再试')
    u = one('select * from users where name=?', name)
    if op == 'reset':
        an = re.sub(r'\s+', '', str(o.get('an', ''))).lower()
        if not u or not u['qhash'] or u['role'] or not hmac.compare_digest(u['qhash'], pw_hash(an, u['qsalt'])):
            miss(fk)
            miss(fi)
            raise Bad('答案不对')
        if not 6 <= len(pw) <= 64:
            raise Bad('新密码要 6 到 64 位')
        s1 = secrets.token_hex(16)
        q('update users set salt=?,hash=? where id=?', s1, pw_hash(pw, s1), u['id'])
        q('delete from sess where uid=?', u['id'])
    elif op == 'login':
        good = u and hmac.compare_digest(u['hash'], pw_hash(pw, u['salt']))
        if not u:
            pw_hash(pw, '00' * 16)
        if not good:
            miss(fk)
            miss(fi)
            raise Bad('用户名或密码不对', 401)
    else:
        raise Bad('不认识的操作')
    if u['ban']:
        raise Bad('这个账号被停用了：' + u['ban'], 403)
    q('update users set seen=?,ip=? where id=?', now(), ip, u['id'])
    return {'d': seal(k0, b'r', {'sid': new_sess(u['id'], k0), 'name': u['name'], 'uid': u['id'], 'role': u['role']})}


@api('me')
def a_me(r, b):
    s = one('select rev,label,pop,size,created from saves where uid=? order by rev desc limit 1', r.u['id'])
    w = q("select id,title,st,why from ws where uid=? and st in (1,2,3) and done>? order by done desc limit 10", r.u['id'], int(b.get('since') or 0)).fetchall()
    m = q("select id,re from msg where uid=? and re<>'' and done=1", r.u['id']).fetchall()
    q('update msg set done=2 where uid=? and done=1', r.u['id'])
    return {'name': r.u['name'], 'uid': r.u['id'], 'role': r.u['role'], 'save': dict(s) if s else None, 'news': [dict(x) for x in w], 're': [x['re'] for x in m], 't': now()}


@api('logout')
def a_logout(r, b):
    q('delete from sess where id=?', r.sid)
    return {}


@api('passwd')
def a_passwd(r, b):
    limit('pw:%d' % r.u['id'], 8, 900)
    k = bytes.fromhex(r.k)
    o = unseal(k, b'p', str(b.get('d', '')))
    if not hmac.compare_digest(r.u['hash'], pw_hash(str(o.get('old', '')), r.u['salt'])):
        raise Bad('原来的密码不对')
    pw = str(o.get('p', ''))
    if not 6 <= len(pw) <= 64:
        raise Bad('新密码要 6 到 64 位')
    s1 = secrets.token_hex(16)
    q('update users set salt=?,hash=? where id=?', s1, pw_hash(pw, s1), r.u['id'])
    q('delete from sess where uid=? and id<>?', r.u['id'], r.sid)
    return {}


@api('delme')
def a_delme(r, b):
    """注销账号：自己的东西全删掉"""
    o = unseal(bytes.fromhex(r.k), b'p', str(b.get('d', '')))
    limit('pw:%d' % r.u['id'], 8, 900)
    if r.u['role']:
        raise Bad('管理员账号不能注销')
    if not hmac.compare_digest(r.u['hash'], pw_hash(str(o.get('old', '')), r.u['salt'])):
        raise Bad('密码不对')
    del_user(r.u['id'])
    return {}


def del_user(uid):
    for x in q('select id from ws where uid=?', uid).fetchall():
        del_ws(x['id'])
    shutil.rmtree(os.path.join(DATA, 'saves', str(uid)), ignore_errors=True)
    for t in ('saves', 'sess', 'wslike', 'report', 'msg', 'active'):
        q('delete from %s where uid=?' % t, uid)
    q('delete from users where id=?', uid)


@api('save')
def a_save(r, b):
    uid = r.u['id']
    limit('save:%d' % uid, 40, 600)
    data = b.get('data')
    if not isinstance(data, str) or not 2 < len(data) <= 5 * MB:
        raise Bad('存档不对，或者太大了')
    try:
        o = json.loads(data)
        assert isinstance(o, dict)
    except Exception:
        raise Bad('存档不对')
    with lock:
        c = one('select rev,label,pop,created from saves where uid=? order by rev desc limit 1', uid)
        cur = c['rev'] if c else 0
        if int(b.get('rev') or 0) != cur and not b.get('force'):
            raise Bad('服务器上有更新的城市', 409, cur=dict(c) if c else None)
        rev = cur + 1
        z = gzip.compress(data.encode(), 5)
        fwrite(fpath('saves', uid, '%d.gz' % rev), z)
        q('insert into saves(uid,rev,label,pop,size,created) values(?,?,?,?,?,?)', uid, rev, clean_soft(b.get('label'), 40), max(0, min(10 ** 8, int(b.get('pop') or 0))), len(z), now())
        for x in q('select id,rev from saves where uid=? order by rev desc limit 100 offset 5', uid).fetchall():
            q('delete from saves where id=?', x['id'])
            rm(fpath('saves', uid, '%d.gz' % x['rev']))
    bump('save')
    return {'rev': rev, 't': now()}


def clean_soft(s, n):
    try:
        return clean(s, n, '')
    except Bad:
        return '我的城市'


@api('load')
def a_load(r, b):
    uid = r.u['id']
    rev = int(b.get('rev') or 0)
    s = one('select * from saves where uid=? and rev=?', uid, rev) if rev else one('select * from saves where uid=? order by rev desc limit 1', uid)
    if not s:
        return {'rev': 0, 'data': None}
    c = one('select max(rev) m from saves where uid=?', uid)['m']
    return {'rev': c, 'data': gzip.decompress(fread(fpath('saves', uid, '%d.gz' % s['rev']))).decode(), 'label': s['label'], 'created': s['created']}


@api('saves')
def a_saves(r, b):
    return {'items': [dict(x) for x in q('select rev,label,pop,size,created from saves where uid=? order by rev desc', r.u['id'])]}


@api('players')
def a_players(r, b):
    return {'players': [dict(x) for x in q("select u.name,s.pop,s.label,s.created updated from saves s join users u on u.id=s.uid where s.rev=(select max(rev) from saves where uid=s.uid) and u.ban='' and u.role=0 and s.pop>0 order by s.pop desc limit 100")]}


@api('ws/put')
def a_wsput(r, b):
    uid = r.u['id']
    kind, data = str(b.get('kind', '')), b.get('data')
    if kind not in KINDS or not isinstance(data, str):
        raise Bad('作品格式不对')
    if len(data.encode()) > KINDS[kind]:
        raise Bad('太大了，这一类最多 %d KB' % (KINDS[kind] // 1024))
    if not b.get('own'):
        raise Bad('要先勾上「这是我自己做的，或者我有权使用」')
    title, descr = clean(b.get('title'), 24, '名字', True), clean(b.get('desc'), 200, '介绍')
    check_ws(kind, data)
    th = durl(b.get('thumb'), 120 * 1024, '封面') if b.get('thumb') else None
    if one('select count(*) n from ws where uid=?', uid)['n'] >= 50:
        raise Bad('每人最多放 50 个作品，先删掉几个')
    limit('up:%d' % uid, 15, 86400, msg='今天上传得够多了，明天再来')
    i = q('insert into ws(uid,kind,title,descr,size,created) values(?,?,?,?,?,?)', uid, kind, title, descr, len(data), now()).lastrowid
    fwrite(fpath('ws', '%d.gz' % i), gzip.compress(data.encode(), 6))
    if th:
        fwrite(fpath('ws', '%d.img' % i), th)
    bump('up')
    return {'id': i}


WSQ = "select w.id,w.kind,w.title,w.descr,w.size,w.likes,w.dl,w.created,u.name,exists(select 1 from wslike l where l.id=w.id and l.uid=%d) liked from ws w join users u on u.id=w.uid where w.st=1"


@api('ws/list')
def a_wslist(r, b):
    s, a = WSQ % r.u['id'], []
    if b.get('kind') in KINDS:
        s += ' and w.kind=?'
        a.append(b['kind'])
    k = clean_soft(b.get('q'), 20) if b.get('q') else ''
    if k:
        s += " and (w.title like ? escape '!' or u.name like ? escape '!')"
        k = '%' + k.replace('!', '!!').replace('%', '!%').replace('_', '!_') + '%'
        a += [k, k]
    s += ' order by ' + ('w.done desc' if b.get('sort') == 'new' else '(w.likes*3+w.dl+5.0)/(1+(%d-w.done)/604800.0) desc' % now()) + ' limit 21 offset ?'
    a.append(max(0, min(200, int(b.get('page') or 0))) * 20)
    L = [dict(x) for x in db().execute(s, a)]
    return {'items': L[:20], 'more': len(L) > 20}


@api('ws/mine')
def a_wsmine(r, b):
    return {'items': [dict(x) for x in q('select id,kind,title,descr,size,st,why,likes,dl,created from ws where uid=? order by id desc', r.u['id'])]}


@api('ws/get')
def a_wsget(r, b):
    i = int(b.get('id') or 0)
    w = one('select uid,st,title,kind from ws where id=?', i)
    if not w or (w['st'] != 1 and w['uid'] != r.u['id'] and not r.u['role']):
        raise Bad('这个作品下架了', 404)
    limit('dl:%d' % r.u['id'], 200, 3600)
    if w['st'] == 1 and w['uid'] != r.u['id'] and not b.get('peek'):
        q('update ws set dl=dl+1 where id=?', i)
        bump('dl')
    return {'data': gzip.decompress(fread(fpath('ws', '%d.gz' % i))).decode(), 'title': w['title'], 'kind': w['kind']}


@api('ws/dead')
def a_wsdead(r, b):
    I = [int(i) for i in (b.get('ids') or [])[:60] if str(i).isdigit()]
    if not I:
        return {'dead': []}
    ok = {x['id'] for x in q('select id from ws where st=1 and id in (%s)' % ','.join('?' * len(I)), *I)}
    return {'dead': [i for i in I if i not in ok]}


@api('ws/like')
def a_wslike(r, b):
    i = int(b.get('id') or 0)
    if not one('select 1 from ws where id=? and st=1', i):
        raise Bad('这个作品下架了', 404)
    on = one('select 1 from wslike where id=? and uid=?', i, r.u['id'])
    if on:
        q('delete from wslike where id=? and uid=?', i, r.u['id'])
    else:
        q('insert or ignore into wslike values(?,?)', i, r.u['id'])
    q('update ws set likes=(select count(*) from wslike where id=?) where id=?', i, i)
    return {'liked': 0 if on else 1, 'likes': one('select likes from ws where id=?', i)['likes']}


@api('ws/report')
def a_wsrep(r, b):
    limit('rep:%d' % r.u['id'], 20, 86400)
    i = int(b.get('id') or 0)
    if not one('select 1 from ws where id=?', i):
        raise Bad('这个作品下架了', 404)
    q('insert or ignore into report(ws,uid,why,created) values(?,?,?,?)', i, r.u['id'], str(b.get('why', ''))[:200], now())
    q('update ws set rep=(select count(*) from report where ws=? and done=0) where id=?', i, i)
    return {}


def del_ws(i):
    q('delete from ws where id=?', i)
    q('delete from wslike where id=?', i)
    q('delete from report where ws=?', i)
    rm(fpath('ws', '%d.gz' % i))
    rm(fpath('ws', '%d.img' % i))


@api('ws/del')
def a_wsdel(r, b):
    i = int(b.get('id') or 0)
    if not one('select 1 from ws where id=? and uid=?', i, r.u['id']):
        raise Bad('不是你的作品')
    del_ws(i)
    return {}


@api('msg')
def a_msg(r, b):
    limit('msg:%d' % r.u['id'], 10, 86400)
    t = str(b.get('txt', '')).strip()[:500]
    if len(t) < 2:
        raise Bad('写点什么再发')
    q('insert into msg(uid,txt,created) values(?,?,?)', r.u['id'], t, now())
    return {}


# ---------------- 管理 ----------------
@api('ad/home', admin=True)
def d_home(r, b):
    n = lambda s, *a: one(s, *a)[0]
    ds = [day(now() - 86400 * i) for i in range(13, -1, -1)]
    S = {(x['d'], x['k']): x['n'] for x in q('select * from stat where d>=?', ds[0])}
    A = {x['d']: x['n'] for x in q('select d,count(*) n from active where d>=? group by d', ds[0])}
    try:
        du = shutil.disk_usage(DATA)
        disk = [du.total, du.free]
    except Exception:
        disk = [0, 0]
    bk = os.path.join(DATA, 'backups')
    L = sorted(os.listdir(bk), reverse=True) if os.path.isdir(bk) else []
    return {'users': n("select count(*) from users where role=0"), 'today': A.get(day(), 0), 'pending': n('select count(*) from ws where st=0'), 'reports': n('select count(distinct ws) from report where done=0'), 'msgs': n('select count(*) from msg where done=0'), 'ws': n('select count(*) from ws where st=1'),
            'days': [{'d': d[5:], 'act': A.get(d, 0), 'reg': S.get((d, 'reg'), 0), 'apk': S.get((d, 'apk'), 0), 'dl': S.get((d, 'dl'), 0)} for d in ds], 'disk': disk, 'traffic': S.get((day(), 'out'), 0),
            'ads': int(conf('ads', '0')), 'reg': int(conf('reg', '1')), 'auto': int(conf('auto', '1')), 'autoinfo': json.loads(conf('autoinfo', '{}')), 'notice': conf('notice', ''), 'ver': web_ver(), 'srv': VER, 'old': os.path.isdir(os.path.join(ROOT, 'web.old')), 'upurl': conf('upurl', ''),
            'backups': [{'f': x, 'n': os.path.getsize(os.path.join(bk, x))} for x in L if x.endswith('.zip')], 'weak': conf('firstpw', '') == '1'}


@api('ad/ws', admin=True)
def d_ws(r, b):
    t = b.get('tab', 'wait')
    w = {'wait': 'w.st=0', 'rep': 'w.rep>0', 'ok': 'w.st=1', 'off': 'w.st>1'}.get(t, 'w.st=0')
    L = [dict(x) for x in q('select w.*,u.name from ws w join users u on u.id=w.uid where %s order by %s limit 60' % (w, 'w.id' if t == 'wait' else 'w.done desc'))]
    if t == 'rep':
        for x in L:
            x['reps'] = [dict(y) for y in q('select r.why,u.name from report r join users u on u.id=r.uid where r.ws=? and r.done=0', x['id'])]
    return {'items': L}


@api('ad/judge', admin=True)
def d_judge(r, b):
    i, st = int(b.get('id') or 0), int(b.get('st') or 0)
    w = one('select title from ws where id=?', i)
    if not w or st not in (1, 2, 3):
        raise Bad('找不到这个作品')
    q('update ws set st=?,why=?,done=?,rep=0 where id=?', st, str(b.get('why', ''))[:100], now(), i)
    q('update report set done=1 where ws=?', i)
    wlog(r.u['id'], '%s 作品 %d「%s」 %s' % ({1: '通过', 2: '不通过', 3: '下架'}[st], i, w['title'], b.get('why', '')))
    return {}


@api('ad/users', admin=True)
def d_users(r, b):
    k = '%' + str(b.get('q', ''))[:16].replace('!', '!!').replace('%', '!%').replace('_', '!_') + '%'
    return {'items': [dict(x) for x in q("select id,name,role,ban,created,seen,ip,(select count(*) from ws where uid=users.id) ws,(select max(pop) from saves where uid=users.id) pop from users where name like ? escape '!' order by seen desc limit 60", k)]}


@api('ad/user', admin=True)
def d_user(r, b):
    i, op = int(b.get('id') or 0), b.get('op')
    u = one('select * from users where id=?', i)
    if not u or u['role']:
        raise Bad('找不到这个玩家')
    out = {}
    if op == 'ban':
        q('update users set ban=? where id=?', (str(b.get('why', '')).strip() or '违反规定')[:60], i)
        q('delete from sess where uid=?', i)
        q('update ws set st=3,why=?,done=? where uid=? and st<2', '账号停用', now(), i)
    elif op == 'unban':
        q("update users set ban='' where id=?", i)
    elif op == 'pw':
        p = ''.join(secrets.choice('abcdefghjkmnpqrstuvwxyz23456789') for _ in range(8))
        s = secrets.token_hex(16)
        q('update users set salt=?,hash=? where id=?', s, pw_hash(p, s), i)
        q('delete from sess where uid=?', i)
        out['d'] = seal(bytes.fromhex(r.k), b'r', {'p': p})
    elif op == 'del':
        del_user(i)
    else:
        raise Bad('不认识的操作')
    wlog(r.u['id'], '%s 玩家「%s」%s' % ({'ban': '停用', 'unban': '恢复', 'pw': '重设密码', 'del': '删除'}[op], u['name'], b.get('why', '')))
    return out


@api('ad/msgs', admin=True)
def d_msgs(r, b):
    return {'items': [dict(x) for x in q('select m.*,u.name from msg m join users u on u.id=m.uid order by m.done>0,m.id desc limit 80')]}


@api('ad/re', admin=True)
def d_re(r, b):
    q('update msg set re=?,done=? where id=?', str(b.get('re', ''))[:300], 1 if b.get('re') else 2, int(b.get('id') or 0))
    return {}


@api('ad/conf', admin=True)
def d_conf(r, b):
    for k in ('ads', 'reg', 'auto'):
        if k in b:
            setconf(k, 1 if b[k] else 0)
    if 'notice' in b:
        setconf('notice', str(b['notice'])[:200])
    if 'upurl' in b:
        u = str(b['upurl']).strip()
        if u and not re.match(r'^https://[\w.\-/]+\.zip$', u):
            raise Bad('更新地址要 https 开头、.zip 结尾')
        setconf('upurl', u)
    wlog(r.u['id'], '改设置 ' + json.dumps(b, ensure_ascii=False)[:200])
    return {}


@api('ad/log', admin=True)
def d_log(r, b):
    return {'items': [dict(x) for x in q('select t,what from log order by id desc limit 100')]}


@api('ad/backup', admin=True)
def d_backup(r, b):
    f = make_backup('hand')
    wlog(r.u['id'], '手动备份')
    return {'f': f}


tickets = {}


@api('ad/ticket', admin=True)
def d_ticket(r, b):
    f = os.path.basename(str(b.get('f', '')))
    if not re.match(r'^backup-[\w\-]+\.zip$', f) or not os.path.exists(os.path.join(DATA, 'backups', f)):
        raise Bad('没有这个备份')
    k = secrets.token_hex(20)
    tickets[k] = (f, time.time() + 120)
    return {'k': k}


@api('ad/pull', admin=True)
def d_pull(r, b):
    if not busy.acquire(False):
        raise Bad('正在更新，等一两分钟再看')
    try:
        t, v = pull(False)
        if not t:
            return {'v': web_ver().get('v', '?'), 'same': 1}
        if not try_run(t):
            raise Bad('新版试跑没成功，没有换，还在用现在这一版')
        return install(r.u['id'], t)
    finally:
        busy.release()


def install(uid, t, what='更新到 '):
    with lock:
        make_backup('before')
        v, code = apply_update(t)
        if code:
            fwrite(MARK, json.dumps({'n': 0, 'code': web_ver().get('code', 0)}).encode())
    rm(t)
    wlog(uid, what + str(v))
    if code:
        restart()
    return {'v': v, 'restart': code}


def finish_update(r, t):
    return install(r.u['id'], t)


@api('ad/rollback', admin=True)
def d_rollback(r, b):
    c = web_ver().get('code', 0)
    with lock:
        rollback()
    fwrite(SKIP, str(c).encode())
    wlog(r.u['id'], '退回上一版')
    restart()
    return {}


class H(http.server.BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    server_version = 'zz'
    sys_version = ''
    timeout = 30

    def log_message(self, *a):
        pass

    def ip(self):
        a = self.client_address[0]
        if a in ('127.0.0.1', '::1'):
            a = (self.headers.get('X-Real-IP') or a)[:45]
        return a

    def head(self, code, ctype, n, extra=()):
        self.send_response(code)
        self.send_header('Content-Type', ctype)
        self.send_header('Content-Length', str(n))
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('X-Frame-Options', 'SAMEORIGIN')
        self.send_header('Referrer-Policy', 'no-referrer')
        for k, v in extra:
            self.send_header(k, v)
        self.end_headers()

    def js(self, code, o):
        b = json.dumps(o, ensure_ascii=False).encode()
        ex = [('Cache-Control', 'no-store')]
        if len(b) > 2000 and 'gzip' in (self.headers.get('Accept-Encoding') or ''):
            b = gzip.compress(b, 5)
            ex.append(('Content-Encoding', 'gzip'))
        self.head(code, 'application/json; charset=utf-8', len(b), ex)
        if self.command != 'HEAD':
            self.wfile.write(b)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Headers', 'X-A,Content-Type,Content-Encoding')
        self.send_header('Access-Control-Allow-Methods', 'GET,POST,OPTIONS')
        self.send_header('Access-Control-Max-Age', '86400')
        self.send_header('Access-Control-Allow-Private-Network', 'true')
        self.send_header('Content-Length', '0')
        self.end_headers()

    def do_HEAD(self):
        self.do_GET()

    def do_GET(self):
        try:
            p = unquote(self.path.split('?')[0])
            m = re.match(r'^/thumb/(\d{1,12})$', p)
            if m:
                return self.thumb(int(m.group(1)))
            if p == '/api/hello':
                return self.js(200, a_hello(self, {}))
            if p.startswith('/dl/'):
                k = tickets.pop(p[4:], None)
                if not k or k[1] < time.time():
                    return self.js(403, {'error': '链接过期了，重新点一次'})
                return self.file(os.path.join(DATA, 'backups', k[0]), name=k[0])
            self.static(p)
        except (BrokenPipeError, ConnectionResetError, socket.timeout):
            self.close_connection = True
        except Bad as e:
            self.js(e.code, {'error': e.msg})
        except Exception as e:
            self.oops(e)

    def oops(self, e):
        import traceback
        print(time.strftime('%m-%d %H:%M:%S'), self.path[:80], traceback.format_exc(), flush=True)
        self.close_connection = True
        try:
            self.js(500, {'error': '服务器出错了，稍后再试'})
        except Exception:
            pass

    def thumb(self, i):
        w = one('select st from ws where id=?', i)
        f = os.path.join(DATA, 'ws', '%d.img' % i)
        if not w or not os.path.exists(f):
            return self.js(404, {'error': '没有封面'})
        b = fread(f)
        # 还没审过的封面不公开：要带管理员或作者的临时签名
        if w['st'] != 1:
            t = parse_qs(self.path.partition('?')[2]).get('k', [''])[0]
            if not hmac.compare_digest(t, mac(bytes.fromhex(KEY['nx'][-64:]) + str(KEY['d']).encode()[:32], str(i).encode()).hex()[:32]):
                return self.js(403, {'error': '还没审核'})
        self.head(200, img_ok(b) or 'image/jpeg', len(b), [('Cache-Control', 'max-age=3600')])
        if self.command != 'HEAD':
            self.wfile.write(b)

    def static(self, p):
        if p.endswith('/'):
            p += 'index.html'
        if p == '/admin':
            p = '/admin.html'
        f = os.path.normpath(os.path.join(WEB, p.lstrip('/')))
        if not f.startswith(WEB + os.sep) or '\x00' in p or '/.' in p or os.path.splitext(f)[1] not in TYPES or not os.path.isfile(f):
            return self.js(404, {'error': '没有这个页面'})
        self.file(f)

    def file(self, f, name=None):
        s = os.stat(f)
        ext = os.path.splitext(f)[1]
        tag = '"%x-%x"' % (int(s.st_mtime), s.st_size)
        ex = [('ETag', tag), ('Accept-Ranges', 'bytes'), ('Cache-Control', 'no-cache' if ext in ('.html', '.json', '.js', '.css', '.apk', '.zip', '.sig') else 'max-age=86400')]
        if ext == '.html':
            ex.append(('Content-Security-Policy', "default-src 'self' data: blob:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' https://dushixiaozhen.github.io"))
        if name:
            ex.append(('Content-Disposition', 'attachment; filename="%s"' % name))
        if self.headers.get('If-None-Match') == tag and not name:
            self.send_response(304)
            self.send_header('ETag', tag)
            self.send_header('Content-Length', '0')
            self.end_headers()
            return
        a, z, code = 0, s.st_size - 1, 200
        m = re.match(r'^bytes=(\d*)-(\d*)$', self.headers.get('Range') or '')
        if m and (m.group(1) or m.group(2)) and s.st_size:
            if m.group(1):
                a = int(m.group(1))
                z = min(z, int(m.group(2))) if m.group(2) else z
            else:
                a = max(0, s.st_size - int(m.group(2)))
            if a > z:
                self.head(416, 'text/plain', 0, [('Content-Range', 'bytes */%d' % s.st_size)])
                return
            code = 206
            ex.append(('Content-Range', 'bytes %d-%d/%d' % (a, z, s.st_size)))
        if ext == '.apk' and a == 0 and self.command == 'GET' and z > 1000000:
            bump('apk')
        if ext in ('.html', '.js', '.css', '.svg', '.json') and code == 200 and s.st_size < 4 * MB and 'gzip' in (self.headers.get('Accept-Encoding') or ''):
            b = gz_file(f, tag)
            ex.append(('Content-Encoding', 'gzip'))
            self.head(200, TYPES.get(ext), len(b), ex)
            if self.command != 'HEAD':
                self.wfile.write(b)
            return
        self.head(code, TYPES.get(ext, 'application/octet-stream'), z - a + 1, ex)
        if self.command == 'HEAD':
            return
        with open(f, 'rb') as h:
            h.seek(a)
            left = z - a + 1
            while left > 0:
                b = h.read(min(131072, left))
                if not b:
                    break
                self.wfile.write(b)
                left -= len(b)
        if z - a > 200000:
            bump('out', (z - a) // 1024)

    def auth(self, path, body):
        """签名：钥匙从不在网上传，偷听到的请求也没法改、没法再用"""
        p = (self.headers.get('X-A') or '').split('.')
        if len(p) != 4:
            raise Bad('请先登录', 401)
        sid, t, n, sg = p
        s = one('select s.*,s.k sk from sess s where id=?', sid)
        if not s:
            raise Bad('登录过期了，重新登录一次', 401)
        if not t.isdigit() or abs(now() - int(t)) > 300:
            raise Bad('手机的时间不准', 400, t=now())
        if not hmac.compare_digest(sg, mac(bytes.fromhex(s['k']), ('%s\n%s\n%s\n' % (path, t, n)).encode() + sha(body).hex().encode()).hex()):
            raise Bad('登录过期了，重新登录一次', 401)
        if not fresh_nonce(sid + n):
            raise Bad('请求重复了')
        u = one('select * from users where id=?', s['uid'])
        if not u:
            raise Bad('账号不在了', 401)
        if u['ban']:
            raise Bad('这个账号被停用了：' + u['ban'], 403)
        if now() - (s['seen'] or 0) > 600:
            q('update sess set seen=? where id=?', now(), sid)
            q('update users set seen=? where id=?', now(), u['id'])
        q('insert or ignore into active values(?,?)', day(), u['id'])
        self.u, self.k, self.sid = u, s['k'], sid

    def do_POST(self):
        try:
            p = self.path.split('?')[0]
            up = p == '/api/ad/upload'
            n = self.headers.get('Content-Length') or ''
            if not n.isdigit():
                self.close_connection = True
                raise Bad('请求不对', 411)
            n = int(n)
            if n > (300 * MB if up else MAX_BODY):
                self.close_connection = True
                raise Bad('太大了', 413)
            if up:
                return self.upload(p, n)
            body = b''
            while len(body) < n:
                x = self.rfile.read(min(65536, n - len(body)))
                if not x:
                    self.close_connection = True
                    return
                body += x
            f = API.get(p[5:]) if p.startswith('/api/') else None
            if not f:
                raise Bad('没有这个地址', 404)
            limit('all:' + self.ip(), 600, 60)
            if f[1]:
                self.auth(p, body)
            if f[2] and not self.u['role']:
                raise Bad('你不是管理员', 403)
            raw = body
            if self.headers.get('Content-Encoding') == 'gzip':
                d = gzip.GzipFile(fileobj=io.BytesIO(body))
                raw = d.read(MAX_BODY + 1)
                if len(raw) > MAX_BODY:
                    raise Bad('太大了', 413)
            try:
                b = json.loads(raw.decode() or '{}')
                assert isinstance(b, dict)
            except Exception:
                raise Bad('请求格式不对')
            try:
                o = f[0](self, b)
            except (ValueError, TypeError, KeyError, AttributeError, OverflowError) as e:
                if isinstance(e, KeyError):
                    raise
                raise Bad('请求内容不对')
            if f[2] and isinstance(o, dict) and 'items' in o and p == '/api/ad/ws':
                for x in o['items']:
                    x['tk'] = mac(bytes.fromhex(KEY['nx'][-64:]) + str(KEY['d']).encode()[:32], str(x['id']).encode()).hex()[:32]
            self.js(200, o)
        except (BrokenPipeError, ConnectionResetError, socket.timeout):
            self.close_connection = True
        except Bad as e:
            try:
                self.js(e.code, dict(e.kw, error=e.msg))
            except Exception:
                self.close_connection = True
        except Exception as e:
            self.oops(e)

    def upload(self, p, n):
        """更新包：先收到文件里，再核对签名"""
        self.close_connection = True
        limit('upl:' + self.ip(), 10, 600)
        t = os.path.join(DATA, 'up-%s.zip' % secrets.token_hex(4))
        try:
            # 先看是不是管理员登录着（签名里带的是文件的指纹，收完再核对）
            sid = (self.headers.get('X-A') or '').split('.')[0]
            s = one('select u.role from sess s join users u on u.id=s.uid where s.id=?', sid)
            if not s or not s['role']:
                raise Bad('你不是管理员', 403)
            self.connection.settimeout(60)
            h, left = hashlib.sha256(), n
            with open(t, 'wb') as o:
                while left > 0:
                    x = self.rfile.read(min(131072, left))
                    if not x:
                        raise Bad('没传完，再试一次')
                    h.update(x)
                    o.write(x)
                    left -= len(x)
            if h.hexdigest() != (self.headers.get('X-H') or h.hexdigest()):
                raise Bad('没传好，再试一次')
            self.auth_hash(p, h.hexdigest())
            self.js(200, finish_update(self, t))
        finally:
            rm(t)

    def auth_hash(self, path, hx):
        sid, t, n, sg = (self.headers.get('X-A') or '...').split('.')
        s = one('select * from sess where id=?', sid)
        if not s or not t.isdigit() or abs(now() - int(t)) > 1800 or not hmac.compare_digest(sg, mac(bytes.fromhex(s['k']), ('%s\n%s\n%s\n' % (path, t, n)).encode() + hx.encode()).hex()):
            raise Bad('登录过期了，重新登录一次', 401)
        self.u = one('select * from users where id=?', s['uid'])
        if not self.u['role']:
            raise Bad('你不是管理员', 403)


gzc = {}


def gz_file(f, tag):
    c = gzc.get(f)
    if not c or c[0] != tag:
        with open(f, 'rb') as h:
            c = (tag, gzip.compress(h.read(), 6))
        if len(gzc) > 40:
            gzc.clear()
        gzc[f] = c
    return c[1]


class Server(ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True
    request_queue_size = 128
    slots = threading.BoundedSemaphore(160)
    per = {}

    def process_request(self, rq, addr):
        # 连接太多就不接，免得把服务器撑爆
        a = addr[0]
        with lock:
            n = self.per.get(a, 0)
        if n > 60 or not self.slots.acquire(blocking=False):
            try:
                rq.close()
            except OSError:
                pass
            return
        with lock:
            self.per[a] = n + 1
        ThreadingMixIn.process_request(self, rq, addr)

    def process_request_thread(self, rq, addr):
        try:
            ThreadingMixIn.process_request_thread(self, rq, addr)
        finally:
            c = getattr(local, 'c', None)
            if c:
                c.close()
                local.c = None
            with lock:
                k = self.per.get(addr[0], 1) - 1
                if k > 0:
                    self.per[addr[0]] = k
                else:
                    self.per.pop(addr[0], None)
            self.slots.release()

    def handle_error(self, rq, addr):
        pass


def init():
    os.makedirs(DATA, exist_ok=True)
    try:
        os.chmod(DATA, 0o700)
    except OSError:
        pass
    db().executescript(SCHEMA)
    load_key()


def set_admin(name=None, pw=None):
    """建管理员，或者忘了密码重设一个"""
    pw = pw or ''.join(secrets.choice('abcdefghjkmnpqrstuvwxyz23456789') for _ in range(12))
    s = secrets.token_hex(16)
    u = one('select id,name from users where role=1 limit 1')
    if u:
        q('update users set salt=?,hash=? where id=?', s, pw_hash(pw, s), u['id'])
        q('delete from sess where uid=?', u['id'])
        name = u['name']
    else:
        name = name or 'guanli'
        q('insert into users(name,salt,hash,role,created) values(?,?,?,1,?)', name, s, pw_hash(pw, s), now())
    return name, pw


def restore(f):
    """从备份恢复：python3 server.py restore 备份.zip"""
    z = zipfile.ZipFile(f)
    assert 'game.db' in z.namelist() and 'key.json' in z.namelist()
    t = DATA + '.before-' + time.strftime('%Y%m%d%H%M%S')
    if os.path.isdir(DATA):
        os.rename(DATA, t)
    os.makedirs(DATA)
    for n in z.namelist():
        if n.startswith('/') or '..' in n:
            continue
        z.extract(n, DATA)
    print('恢复好了。恢复之前的数据留在', t)


if __name__ == '__main__':
    a = sys.argv[1:]
    if a and a[0] == 'restore':
        restore(a[1])
        sys.exit()
    if not os.environ.get('ZZ_TRY') and not (a and a[0] == 'admin'):
        after_start()
    init()
    if a and a[0] == 'admin':
        n, p = set_admin()
        print('管理员账号：', n)
        print('管理员密码：', p)
        sys.exit()
    port = int(a[0]) if a else int(os.environ.get('ZZ_PORT', 8088))
    if not conf('upurl'):
        setconf('upurl', 'https://dushixiaozhen.github.io/tianji-xiaocheng/zz/update.zip')
    if not os.environ.get('ZZ_TRY'):
        threading.Thread(target=chores, daemon=True).start()
    print('掌中之城服务器启动了，端口', port, flush=True)
    srv = Server(('0.0.0.0', port), H)
    ok = threading.Timer(60, lambda: rm(MARK))
    ok.daemon = True
    ok.start()
    srv.serve_forever()
