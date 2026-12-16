#!/usr/bin/env python3
# 天际小城 · 服务器：网页文件 + 账号 + 云存档 + 好友城市 + 排行榜
# 只用 Python 自带的库，不需要安装别的东西。数据存在同目录的 data.db。
import hashlib, hmac, http.server, json, os, re, secrets, sqlite3, sys, threading, time
from socketserver import ThreadingMixIn

ROOT = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.join(ROOT, 'web')
DB = os.path.join(ROOT, 'data.db')
PORT = int(os.environ.get('TIANJI_PORT', sys.argv[1] if len(sys.argv) > 1 else 8080))
MAX_SAVE = 8 * 1024 * 1024
STATIC = {'/': 'index.html', '/index.html': 'index.html', '/sim.js': 'sim.js', '/three.min.js': 'three.min.js', '/manifest.json': 'manifest.json', '/sw.js': 'sw.js', '/icon-192.png': 'icon-192.png', '/icon-512.png': 'icon-512.png', '/GLTFLoader.js': 'GLTFLoader.js'}
TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.json': 'application/manifest+json; charset=utf-8', '.png': 'image/png', '.glb': 'model/gltf-binary'}
NAME_RE = re.compile(r'^[\w一-鿿]{2,16}$')
lock = threading.Lock()
fails = {}


def db():
    c = sqlite3.connect(DB, timeout=10)
    c.row_factory = sqlite3.Row
    return c


def init():
    with db() as c:
        c.executescript('''
        create table if not exists users(id integer primary key, name text unique collate nocase, salt text, hash text, created real);
        create table if not exists tokens(token text primary key, uid integer, created real);
        create table if not exists saves(uid integer primary key, data text, pop integer, ach integer, achs text, label text, updated real);
        create table if not exists ws(id integer primary key, uid integer, kind text, title text, descr text, data text, likes integer default 0, dl integer default 0, created real);
        create table if not exists wslike(id integer, uid integer, primary key(id,uid));
        ''')


def pw_hash(pw, salt):
    return hashlib.pbkdf2_hmac('sha256', pw.encode(), bytes.fromhex(salt), 120000).hex()


class H(http.server.BaseHTTPRequestHandler):
    server_version = 'tianji'

    def log_message(self, fmt, *a):
        pass

    def send(self, code, obj=None, body=None, ctype='application/json; charset=utf-8'):
        b = body if body is not None else json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header('Content-Type', ctype)
        self.send_header('Content-Length', str(len(b)))
        self.send_header('Cache-Control', 'no-cache')
        self.end_headers()
        self.wfile.write(b)

    def err(self, code, msg):
        self.send(code, {'error': msg})

    def body(self):
        n = int(self.headers.get('Content-Length') or 0)
        if n > MAX_SAVE:
            raise ValueError('存档太大')
        return json.loads(self.rfile.read(n) or b'{}')

    def uid(self):
        t = (self.headers.get('Authorization') or '').replace('Bearer ', '').strip()
        if not t:
            return None
        with db() as c:
            r = c.execute('select uid from tokens where token=?', (t,)).fetchone()
        return r['uid'] if r else None

    def do_GET(self):
        path = self.path.split('?')[0]
        q = dict(p.split('=', 1) for p in self.path.split('?', 1)[1].split('&') if '=' in p) if '?' in self.path else {}
        if re.match(r'^/models/((com|sub|ind|car|road|nat|nat2|ppl|train)/)?(Textures/)?[\w\-]+\.(glb|png)$', path):
            f = os.path.join(WEB, path.lstrip('/'))
            if not os.path.exists(f):
                return self.err(404, '没有这个文件')
            with open(f, 'rb') as fh:
                return self.send(200, body=fh.read(), ctype=TYPES[os.path.splitext(f)[1]])
        if path in STATIC:
            f = os.path.join(WEB, STATIC[path])
            if not os.path.exists(f):
                return self.err(404, '没有这个文件')
            with open(f, 'rb') as fh:
                return self.send(200, body=fh.read(), ctype=TYPES[os.path.splitext(f)[1]])
        if path == '/api/ping':
            return self.send(200, {'ok': 1})
        if path == '/api/me':
            u = self.uid()
            if not u:
                return self.err(401, '请先登录')
            with db() as c:
                r = c.execute('select name from users where id=?', (u,)).fetchone()
                s = c.execute('select label,updated from saves where uid=?', (u,)).fetchone()
            return self.send(200, {'name': r['name'], 'save': dict(s) if s else None})
        if path == '/api/load':
            u = self.uid()
            if not u:
                return self.err(401, '请先登录')
            with db() as c:
                s = c.execute('select data,updated from saves where uid=?', (u,)).fetchone()
            return self.send(200, {'data': s['data'] if s else None, 'updated': s['updated'] if s else 0})
        if path == '/api/players':
            with db() as c:
                rows = c.execute('select u.name,s.pop,s.ach,s.achs,s.label,s.updated from saves s join users u on u.id=s.uid order by s.pop desc limit 100').fetchall()
            return self.send(200, {'players': [dict(r) for r in rows]})
        if path == '/api/ws/list':
            kind = q.get('kind', 'map')
            with db() as c:
                rows = c.execute('select w.id,w.kind,w.title,w.descr,w.likes,w.dl,w.created,u.name from ws w join users u on u.id=w.uid where w.kind=? order by w.likes*3+w.dl desc, w.created desc limit 60', (kind,)).fetchall()
            return self.send(200, {'items': [dict(r) for r in rows]})
        if path == '/api/ws/get':
            try:
                wid = int(q.get('id', '0'))
            except ValueError:
                return self.err(400, '编号不对')
            with db() as c:
                r = c.execute('select data from ws where id=?', (wid,)).fetchone()
                if r:
                    c.execute('update ws set dl=dl+1 where id=?', (wid,))
            if not r:
                return self.err(404, '找不到这个作品')
            return self.send(200, {'data': r['data']})
        if path == '/api/city':
            name = q.get('name', '')
            from urllib.parse import unquote
            name = unquote(name)
            with db() as c:
                r = c.execute('select s.data from saves s join users u on u.id=s.uid where u.name=?', (name,)).fetchone()
            if not r:
                return self.err(404, '这个玩家还没有上传城市')
            return self.send(200, {'data': r['data']})
        self.err(404, '没有这个地址')

    def do_POST(self):
        path = self.path.split('?')[0]
        try:
            b = self.body()
        except Exception as e:
            return self.err(400, str(e) or '请求格式不对')
        if path in ('/api/register', '/api/login'):
            name, pw = str(b.get('name', '')).strip(), str(b.get('pass', ''))
            ip = self.client_address[0]
            now = time.time()
            with lock:
                f = [t for t in fails.get(ip, []) if now - t < 600]
                fails[ip] = f
                if len(f) >= 10:
                    return self.err(429, '尝试太多次了，10 分钟后再试')
            if not NAME_RE.match(name):
                return self.err(400, '名字要 2～16 个字，只能用中文、字母、数字和下划线')
            if len(pw) < 4:
                return self.err(400, '密码至少 4 位')
            with db() as c:
                r = c.execute('select * from users where name=?', (name,)).fetchone()
                if path == '/api/register':
                    if r:
                        return self.err(409, '这个名字已经有人用了')
                    salt = secrets.token_hex(16)
                    cur = c.execute('insert into users(name,salt,hash,created) values(?,?,?,?)', (name, salt, pw_hash(pw, salt), now))
                    uid = cur.lastrowid
                else:
                    if not r or not hmac.compare_digest(r['hash'], pw_hash(pw, r['salt'])):
                        with lock:
                            fails.setdefault(ip, []).append(now)
                        return self.err(401, '名字或密码不对')
                    uid, name = r['id'], r['name']
                tok = secrets.token_hex(24)
                c.execute('insert into tokens values(?,?,?)', (tok, uid, now))
            return self.send(200, {'token': tok, 'name': name})
        if path == '/api/logout':
            t = (self.headers.get('Authorization') or '').replace('Bearer ', '').strip()
            with db() as c:
                c.execute('delete from tokens where token=?', (t,))
            return self.send(200, {'ok': 1})
        if path == '/api/save':
            u = self.uid()
            if not u:
                return self.err(401, '请先登录')
            data = b.get('data')
            if not isinstance(data, str) or len(data) > MAX_SAVE:
                return self.err(400, '存档格式不对')
            achs = b.get('achs') if isinstance(b.get('achs'), list) else []
            with db() as c:
                c.execute('insert or replace into saves values(?,?,?,?,?,?,?)',
                          (u, data, int(b.get('pop') or 0), len(achs), json.dumps(achs[:50], ensure_ascii=False), str(b.get('label', ''))[:60], time.time()))
            return self.send(200, {'ok': 1, 'updated': time.time()})
        if path in ('/api/ws/put', '/api/ws/like', '/api/ws/del'):
            u = self.uid()
            if not u:
                return self.err(401, '请先登录')
            with db() as c:
                if path == '/api/ws/put':
                    kind, data = str(b.get('kind', '')), b.get('data')
                    if kind not in ('map', 'mod', 'city', 'asset') or not isinstance(data, str) or len(data) > MAX_SAVE:
                        return self.err(400, '作品格式不对或太大')
                    n = c.execute('select count(*) from ws where uid=?', (u,)).fetchone()[0]
                    if n >= 30:
                        return self.err(400, '每人最多分享 30 个作品，先删掉一些')
                    c.execute('insert into ws(uid,kind,title,descr,data,created) values(?,?,?,?,?,?)', (u, kind, str(b.get('title', ''))[:40] or '没起名', str(b.get('desc', ''))[:200], data, time.time()))
                    return self.send(200, {'ok': 1})
                try:
                    wid = int(b.get('id', 0))
                except (TypeError, ValueError):
                    return self.err(400, '编号不对')
                if path == '/api/ws/like':
                    if c.execute('select 1 from wslike where id=? and uid=?', (wid, u)).fetchone():
                        return self.err(400, '已经点过赞了')
                    c.execute('insert into wslike values(?,?)', (wid, u))
                    c.execute('update ws set likes=likes+1 where id=?', (wid,))
                    return self.send(200, {'ok': 1})
                c.execute('delete from ws where id=? and uid=?', (wid, u))
                return self.send(200, {'ok': 1})
        self.err(404, '没有这个地址')


class Server(ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


if __name__ == '__main__':
    init()
    print('天际小城服务器已启动，端口', PORT, flush=True)
    Server(('0.0.0.0', PORT), H).serve_forever()
