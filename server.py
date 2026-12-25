#!/usr/bin/env python3
"""
VyaparAI — Python API & SQLite persistence server (Slide 11 architecture).
Serves the static web app and exposes /api/state (GET/POST) backed by SQLite3
with zero third-party dependencies.
Run with:
    python3 server.py --port 8080
"""

import argparse
import json
import mimetypes
import os
import sqlite3
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "vyaparai.db")


def init_db():
    conn = sqlite3.connect(DB_PATH)
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS app_state (
            id INTEGER PRIMARY KEY CHECK (id = 1),
            payload TEXT NOT NULL,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
        """
    )
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS audit_log (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            event TEXT NOT NULL,
            product_count INTEGER,
            sales_count INTEGER,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
        """
    )
    conn.commit()
    conn.close()


def read_state():
    conn = sqlite3.connect(DB_PATH)
    row = conn.execute("SELECT payload FROM app_state WHERE id = 1").fetchone()
    conn.close()
    if row:
        return json.loads(row[0])
    return None


def write_state(data):
    conn = sqlite3.connect(DB_PATH)
    payload = json.dumps(data, ensure_ascii=False)
    conn.execute(
        """
        INSERT INTO app_state (id, payload, updated_at)
        VALUES (1, ?, CURRENT_TIMESTAMP)
        ON CONFLICT(id) DO UPDATE SET payload = excluded.payload, updated_at = CURRENT_TIMESTAMP
        """,
        (payload,),
    )
    conn.execute(
        "INSERT INTO audit_log (event, product_count, sales_count) VALUES (?, ?, ?)",
        ("state_sync", len(data.get("products", [])), len(data.get("sales", []))),
    )
    conn.commit()
    conn.close()


class VyaparHandler(BaseHTTPRequestHandler):
    def _send_json(self, code, obj):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/health":
            self._send_json(200, {"status": "ok", "db": os.path.basename(DB_PATH)})
            return
        if parsed.path == "/api/state":
            state = read_state()
            if state is None:
                self._send_json(204, {})
            else:
                self._send_json(200, state)
            return

        rel = parsed.path.lstrip("/") or "index.html"
        target = os.path.normpath(os.path.join(BASE_DIR, rel))
        if not target.startswith(BASE_DIR) or not os.path.isfile(target):
            self.send_error(404, "Not found")
            return

        mime, _ = mimetypes.guess_type(target)
        with open(target, "rb") as f:
            content = f.read()
        self.send_response(200)
        self.send_header("Content-Type", mime or "application/octet-stream")
        self.send_header("Content-Length", str(len(content)))
        self.end_headers()
        self.wfile.write(content)

    def do_POST(self):
        parsed = urlparse(self.path)
        if parsed.path != "/api/state":
            self._send_json(404, {"error": "Unknown endpoint"})
            return
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0 or length > 5_000_000:
            self._send_json(400, {"error": "Invalid payload size"})
            return
        try:
            raw = self.rfile.read(length)
            data = json.loads(raw.decode("utf-8"))
            if not isinstance(data, dict) or "products" not in data:
                raise ValueError("Missing products")
            write_state(data)
            self._send_json(200, {"saved": True})
        except Exception as exc:
            self._send_json(400, {"error": str(exc)})

    def log_message(self, format, *args):
        # Keep console logs quiet and clean
        pass


def main():
    parser = argparse.ArgumentParser(description="VyaparAI local server")
    parser.add_argument("--port", type=int, default=8080)
    parser.add_argument("--host", default="127.0.0.1")
    args = parser.parse_args()
    init_db()
    server = ThreadingHTTPServer((args.host, args.port), VyaparHandler)
    print(f"VyaparAI server running at http://{args.host}:{args.port} (SQLite: {DB_PATH})")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping VyaparAI server.")


if __name__ == "__main__":
    main()
