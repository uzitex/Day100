"""Loopback-only development server. Private data stays outside dist."""
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from contextlib import closing
import hashlib, hmac, json, os, secrets, sqlite3, time, webbrowser

ROOT = Path(__file__).resolve().parent
DATABASE = Path(os.getenv("DAY100_DB", ROOT / "day100.sqlite3"))
PORT = int(os.getenv("DAY100_PORT", "8765"))
ORIGIN = f"http://127.0.0.1:{PORT}"


def init():
    with closing(sqlite3.connect(DATABASE)) as db:
        db.executescript("""
        CREATE TABLE IF NOT EXISTS accounts(
          email TEXT PRIMARY KEY, salt BLOB NOT NULL, digest BLOB NOT NULL,
          revision INTEGER DEFAULT 0, payload TEXT NOT NULL DEFAULT '{}');
        CREATE TABLE IF NOT EXISTS sessions(
          token BLOB PRIMARY KEY, email TEXT NOT NULL, expires INTEGER NOT NULL);
        """)


def digest(value):
    return hashlib.sha256(value.encode()).digest()


def api(db, action, args, token):
    now = int(time.time())
    if action in ('login', 'signup'):
        email = args['email'].strip().lower()
        password = args['password']
        if '@' not in email or len(email) > 254 or not 10 <= len(password) <= 128:
            return 400, '请填写邮箱，密码长度为 10 至 128 位。'
        row = db.execute('SELECT salt,digest FROM accounts WHERE email=?', (email,)).fetchone()
        salt = row[0] if row else secrets.token_bytes(16)
        key = hashlib.pbkdf2_hmac('sha256', password.encode(), salt, 600000)
        if action == 'signup':
            if row:
                return 409, '该邮箱已注册，请登录。'
            db.execute('INSERT INTO accounts(email,salt,digest) VALUES(?,?,?)', (email,salt,key))
        elif not row or not hmac.compare_digest(row[1], key):
            return 401, '邮箱或密码错误。'
        session = secrets.token_urlsafe(32)
        db.execute('DELETE FROM sessions WHERE expires<=?', (now,))
        db.execute('INSERT INTO sessions VALUES(?,?,?)', (digest(session),email,now+86400))
        return 200, dict(token=session,email=email)
    row = db.execute('SELECT email FROM sessions WHERE token=? AND expires>?',(digest(token),now)).fetchone()
    if not row:
        return 401, '请重新登录。'
    email = row[0]
    if action == 'logout':
        db.execute('DELETE FROM sessions WHERE token=?',(digest(token),))
        return 200, {}
    if action == 'save':
        if not isinstance(args['payload'],dict):
            return 400, '数据格式错误'
        result = db.execute('UPDATE accounts SET revision=revision+1,payload=? WHERE email=? AND revision=?',
                            (json.dumps(args['payload'],ensure_ascii=False),email,args['revision']))
        if not result.rowcount:
            return 409, '其他页面已更新，请先下载本页备份，再读取账户记录。'
    elif action != 'load':
        return 404, '未知操作'
    rev, data = db.execute('SELECT revision,payload FROM accounts WHERE email=?',(email,)).fetchone()
    return 200, dict(revision=rev,payload=json.loads(data))


class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=str(ROOT/'dist'),**kwargs)

    def do_POST(self):
        if (not self.path.startswith('/api/') or self.headers.get('Origin') != ORIGIN
                or self.headers.get('Host') != ORIGIN[7:] or self.headers.get_content_type() != 'application/json'):
            return self.send_error(403)
        try:
            n = int(self.headers.get('Content-Length',0))
            if not 0 < n <= 5000000:
                return self.send_error(413)
            args=json.loads(self.rfile.read(n))
            with closing(sqlite3.connect(DATABASE)) as db, db:
                status,data=api(db,self.path[5:],args,self.headers.get('Authorization','').removeprefix('Bearer '))
        except (ValueError,KeyError,AttributeError,TypeError,sqlite3.Error):
            status,data=400,'请求错误，请检查账户和数据。'
        body=json.dumps(data,ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header('Content-Type','application/json; charset=utf-8')
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Length',str(len(body)))
        self.end_headers()
        self.wfile.write(body)


if __name__=='__main__':
    init()
    with ThreadingHTTPServer(('127.0.0.1',PORT),Handler) as http:
        print(ORIGIN,flush=True)
        if not os.getenv('DAY100_HEADLESS'):
            webbrowser.open(ORIGIN+'/')
        http.serve_forever()
