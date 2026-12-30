"""خادم الموقع + حفظ البيانات في PostgreSQL.

    pip install "psycopg[binary]"
    DATABASE_URL=postgresql://postgres:PASSWORD@localhost:5432/trip_planner_final python server.py

للتجربة المحلية فقط: لا توجد مصادقة على /api/state.
"""
import json
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

import psycopg
from psycopg.types.json import Jsonb

ROOT = Path(__file__).resolve().parent
DSN = os.environ.get("DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/trip_planner_final")
PORT = int(os.environ.get("PORT", 8000))
PRIVATE = {".py", ".sql"}
MAX_BODY = 20 * 1024 * 1024


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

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
            row = db.execute(
                "UPDATE App_State SET data = %s, rev = rev + 1, updated_at = now() "
                "WHERE id = 1 AND rev = %s RETURNING rev",
                (Jsonb(data), rev),
            ).fetchone()
        if row is None:
            return self.reply(409, {"error": "conflict"})
        self.reply(200, {"rev": row[0]})


if __name__ == "__main__":
    print(f"http://localhost:{PORT}/index.html")
    ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
