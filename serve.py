#!/usr/bin/env python3
"""Petit serveur statique pour le site BAC NSI (aperçu).

- écoute sur 0.0.0.0:8000 pour être accessible via le proxy de prévisualisation
- types MIME explicites pour .wasm / .json / .zip (Pyodide et sql.js)
- Cache-Control: no-store sur le HTML pour voir les modifications immédiatement
- journal minimal (une ligne par requête, sans bruit)
"""
import http.server
import os
import socketserver
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
PORT = int(os.environ.get("PORT", "8000"))


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".wasm": "application/wasm",
        ".json": "application/json",
        ".zip": "application/zip",
        ".js": "text/javascript",
        ".svg": "image/svg+xml",
    }

    def end_headers(self):
        path = self.path.split("?")[0]
        if path in ("", "/") or path.endswith((".html", ".htm")):
            self.send_header("Cache-Control", "no-store, must-revalidate")
        else:
            self.send_header("Cache-Control", "public, max-age=600")
        self.send_header("X-Content-Type-Options", "nosniff")
        super().end_headers()

    def log_message(self, fmt, *args):
        sys.stderr.write("%s %s\n" % (self.address_string(), fmt % args))


class Server(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True


if __name__ == "__main__":
    handler = lambda *a, **kw: Handler(*a, directory=ROOT, **kw)  # noqa: E731
    with Server(("0.0.0.0", PORT), handler) as httpd:
        print(f"Serveur BAC NSI : http://0.0.0.0:{PORT} (racine {ROOT})", flush=True)
        httpd.serve_forever()
