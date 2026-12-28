"""
DAR Design Studio — Zero-Dependency Local Server + SQLite Sync
Serves the Android-ready PWA over localhost & local Wi-Fi LAN,
and stores apartment projects reliably in dar_projects.db.
"""

import json
import mimetypes
import os
import socket
import sqlite3
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
WWW_DIR = BASE_DIR / "www"
DB_PATH = BASE_DIR / "dar_projects.db"
PORT = int(os.environ.get("DAR_PORT", "8080"))

mimetypes.add_type("application/manifest+json", ".webmanifest")
mimetypes.add_type("image/svg+xml", ".svg")
mimetypes.add_type("application/javascript", ".js")


def init_db():
    conn = sqlite3.connect(DB_PATH)
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS projects (
            id TEXT PRIMARY KEY,
            name TEXT,
            payload TEXT NOT NULL,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        """
    )
    conn.commit()
    conn.close()


def get_lan_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "127.0.0.1"


class DarHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(WWW_DIR), **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        self.send_header("Access-Control-Allow-Origin", "*")
        super().end_headers()

    def _send_json(self, data, status=200):
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self):
        if self.path == "/api/health":
            return self._send_json({"ok": True, "app": "DAR Design Studio", "lan_ip": get_lan_ip()})
        if self.path == "/api/project":
            conn = sqlite3.connect(DB_PATH)
            row = conn.execute(
                "SELECT payload FROM projects ORDER BY updated_at DESC LIMIT 1"
            ).fetchone()
            conn.close()
            if row:
                return self._send_json(json.loads(row[0]))
            return self._send_json({"empty": True})
        if self.path == "/":
            self.path = "/index.html"
        return super().do_GET()

    def do_POST(self):
        if self.path == "/api/project":
            length = int(self.headers.get("Content-Length", "0"))
            raw = self.rfile.read(length)
            try:
                data = json.loads(raw.decode("utf-8"))
                pid = str(data.get("id") or "default")
                name = str(data.get("name") or "DAR Project")
                conn = sqlite3.connect(DB_PATH)
                conn.execute(
                    """
                    INSERT INTO projects (id, name, payload, updated_at)
                    VALUES (?, ?, ?, CURRENT_TIMESTAMP)
                    ON CONFLICT(id) DO UPDATE SET
                        name = excluded.name,
                        payload = excluded.payload,
                        updated_at = CURRENT_TIMESTAMP
                    """,
                    (pid, name, json.dumps(data, ensure_ascii=False)),
                )
                conn.commit()
                conn.close()
                return self._send_json({"ok": True, "id": pid})
            except Exception as exc:
                return self._send_json({"ok": False, "error": str(exc)}, status=400)
        return self._send_json({"error": "Not found"}, status=404)

    def log_message(self, fmt, *args):
        sys.stderr.write("[DAR] " + (fmt % args) + "\n")


def main():
    init_db()
    lan_ip = get_lan_ip()
    server = ThreadingHTTPServer(("0.0.0.0", PORT), DarHandler)
    print("=" * 60)
    print("  DAR Design Studio Server is running!")
    print(f"  PC Browser:     http://localhost:{PORT}")
    print(f"  Android Phone:  http://{lan_ip}:{PORT}  (same Wi-Fi)")
    print("  Press Ctrl+C to stop.")
    print("=" * 60)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down...")
        server.server_close()


if __name__ == "__main__":
    main()
