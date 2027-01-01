"""خادم الموقع + حفظ البيانات في PostgreSQL.

    pip install "psycopg[binary]"
    DATABASE_URL=postgresql://postgres:PASSWORD@localhost:5432/trip_planner_final python server.py

للتجربة المحلية فقط: لا توجد مصادقة على /api/state.
"""
<<<<<<< HEAD
import base64
import hmac
=======
>>>>>>> 1ffc490cb162fd1d06152cfe49f0488473c76d24
import json
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

import psycopg
from psycopg.types.json import Jsonb

<<<<<<< HEAD
import mailer
import reset

ROOT = Path(__file__).resolve().parent


def load_env():
    env = ROOT / ".env"
    if env.exists():
        for line in env.read_text(encoding="utf-8-sig").splitlines():
            key, sep, value = line.partition("=")
            if sep and not key.strip().startswith("#"):
                os.environ.setdefault(key.strip(), value.strip().strip("\"'"))


load_env()
if os.environ.get("RENDER_EXTERNAL_URL"):
    os.environ.setdefault("SITE_URL", os.environ["RENDER_EXTERNAL_URL"])
=======
ROOT = Path(__file__).resolve().parent
>>>>>>> 1ffc490cb162fd1d06152cfe49f0488473c76d24
DSN = os.environ.get("DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/trip_planner_final")
PORT = int(os.environ.get("PORT", 8000))
PRIVATE = {".py", ".sql"}
MAX_BODY = 20 * 1024 * 1024


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

<<<<<<< HEAD
    def parse_request(self):
        """كلمة مرور واحدة تحمي الموقع كله عند ضبط SITE_PASSWORD."""
        if not super().parse_request():
            return False
        password = os.environ.get("SITE_PASSWORD")
        if not password:
            return True
        try:
            kind, value = self.headers.get("Authorization", "").split(" ", 1)
            given = base64.b64decode(value).split(b":", 1)[1]
            if kind == "Basic" and hmac.compare_digest(given, password.encode()):
                return True
        except (ValueError, IndexError):
            pass
        self.send_response(401)
        self.send_header("WWW-Authenticate", 'Basic realm="Safariyat", charset="UTF-8"')
        self.send_header("Content-Length", "0")
        self.end_headers()
        return False

=======
>>>>>>> 1ffc490cb162fd1d06152cfe49f0488473c76d24
    def reply(self, code, body):
        raw = json.dumps(body, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(raw)

    def send_head(self):
        path = Path(unquote(urlsplit(self.path).path))
        if path.suffix.lower() in PRIVATE or any(p.startswith(".") for p in path.parts):
            self.send_error(404)
            return None
        return super().send_head()

    def do_GET(self):
        if urlsplit(self.path).path != "/api/state":
            return super().do_GET()
        with psycopg.connect(DSN) as db:
            rev, data = db.execute("SELECT rev, data FROM App_State WHERE id = 1").fetchone()
        self.reply(200, {"rev": rev, "data": data})

<<<<<<< HEAD
    def do_POST(self):
        origin = self.headers.get("Origin")
        if (self.headers.get("Content-Type") != "application/json"
                or (origin and urlsplit(origin).netloc != self.headers.get("Host"))):
            return self.reply(403, {"error": "forbidden"})
        try:
            size = int(self.headers.get("Content-Length", 0))
            if not 0 < size <= 4096:
                return self.reply(413, {"error": "size"})
            body = json.loads(self.rfile.read(size))
            assert isinstance(body, dict)
        except (ValueError, AssertionError):
            return self.reply(400, {"error": "bad request"})
        if self.path == "/api/password-reset":
            with psycopg.connect(DSN) as db:
                data = db.execute("SELECT data FROM App_State WHERE id = 1").fetchone()[0]
            reset.request(data, body.get("email", ""))
            # نفس الرد دائماً حتى لا يُعرف هل البريد مسجّل
            return self.reply(200, {"ok": True})
        if self.path == "/api/password-reset/confirm":
            with psycopg.connect(DSN) as db:
                data = db.execute("SELECT data FROM App_State WHERE id = 1 FOR UPDATE").fetchone()[0]
                ok = reset.apply(data, body.get("token"), body.get("password"))
                if ok:
                    db.execute("UPDATE App_State SET data = %s, rev = rev + 1, updated_at = now() "
                               "WHERE id = 1", (Jsonb(data),))
            return self.reply(200 if ok else 400, {"ok": ok})
        self.reply(404, {"error": "not found"})

=======
>>>>>>> 1ffc490cb162fd1d06152cfe49f0488473c76d24
    def do_PUT(self):
        # اشتراط JSON ونفس المصدر يمنع المواقع الأخرى من الكتابة
        origin = self.headers.get("Origin")
        if (self.path != "/api/state"
                or self.headers.get("Content-Type") != "application/json"
                or (origin and urlsplit(origin).netloc != self.headers.get("Host"))):
            return self.reply(403, {"error": "forbidden"})
        try:
            size = int(self.headers.get("Content-Length", 0))
            if not 0 < size <= MAX_BODY:
                return self.reply(413, {"error": "size"})
            body = json.loads(self.rfile.read(size))
            rev, data = int(body["rev"]), body["data"]
        except (ValueError, KeyError, TypeError):
            return self.reply(400, {"error": "bad request"})
        with psycopg.connect(DSN) as db:
<<<<<<< HEAD
            old = db.execute("SELECT data FROM App_State WHERE id = 1 FOR UPDATE").fetchone()[0]
=======
>>>>>>> 1ffc490cb162fd1d06152cfe49f0488473c76d24
            row = db.execute(
                "UPDATE App_State SET data = %s, rev = rev + 1, updated_at = now() "
                "WHERE id = 1 AND rev = %s RETURNING rev",
                (Jsonb(data), rev),
            ).fetchone()
        if row is None:
            return self.reply(409, {"error": "conflict"})
<<<<<<< HEAD
        mailer.from_changes(old, data)
=======
>>>>>>> 1ffc490cb162fd1d06152cfe49f0488473c76d24
        self.reply(200, {"rev": row[0]})


if __name__ == "__main__":
    print(f"http://localhost:{PORT}/index.html")
<<<<<<< HEAD
    # لا يُفتح الموقع للإنترنت إلا إذا كان محمياً بكلمة مرور
    host = "0.0.0.0" if os.environ.get("SITE_PASSWORD") else "127.0.0.1"
    ThreadingHTTPServer((host, PORT), Handler).serve_forever()
=======
    ThreadingHTTPServer(("0.0.0.0", PORT), Handler).serve_forever()
>>>>>>> 1ffc490cb162fd1d06152cfe49f0488473c76d24
