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
        if path.startswith("/api/"):
            # API locale de correction des sujets importés (poste de l'enseignant)
            self.send_header("Access-Control-Allow-Origin", "*")
            self.send_header("Access-Control-Allow-Headers", "*")
            self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
            self.send_header("Cache-Control", "no-store")
        elif path in ("", "/") or path.endswith((".html", ".htm")):
            self.send_header("Cache-Control", "no-store, must-revalidate")
        else:
            self.send_header("Cache-Control", "public, max-age=600")
        self.send_header("X-Content-Type-Options", "nosniff")
        super().end_headers()

    def do_OPTIONS(self):
        if self.path.startswith("/api/"):
            self.send_response(204)
            self.end_headers()
            return
        super().do_OPTIONS()

    def do_POST(self):
        """Deux points d'entrée :
        - /api/corrige : relais vers un agent IA compatible OpenAI (la clé reste
          dans la variable d'environnement du serveur, jamais dans la page) ;
        - /api/enregistre : publie un sujet corrigé dans data/sujets-importes.json
          pour que les élèves le retrouvent dans l'espace élève (mode local).
        """
        import json as _json
        from urllib.request import Request, urlopen
        from urllib.error import HTTPError, URLError

        length = int(self.headers.get("Content-Length") or 0)
        if length <= 0 or length > 8 * 1024 * 1024:
            self.send_error(413, "Corps de requête vide ou trop volumineux")
            return
        try:
            body = _json.loads(self.rfile.read(length).decode("utf-8"))
        except Exception:
            self.send_error(400, "JSON invalide")
            return

        def repond(code, obj):
            data = _json.dumps(obj, ensure_ascii=False).encode("utf-8")
            self.send_response(code)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)

        if self.path.startswith("/api/corrige"):
            url = os.environ.get("IA_URL", "https://api.groq.com/openai/v1/chat/completions")
            cle = os.environ.get("IA_CLE", "")
            modele = os.environ.get("IA_MODELE", "llama-3.3-70b-versatile")
            if not cle:
                repond(503, {"erreur": "Aucune clé d'agent IA configurée sur le serveur "
                                       "(variable IA_CLE). La correction reste possible sur le poste de l'enseignant."})
                return
            charge = {
                "model": modele,
                "temperature": 0,
                "messages": body.get("messages") or [],
                "response_format": {"type": "json_object"},
            }
            if body.get("max_tokens"):
                charge["max_tokens"] = int(body["max_tokens"])
            req = Request(url, data=_json.dumps(charge).encode("utf-8"),
                          headers={"Content-Type": "application/json",
                                   "Authorization": "Bearer " + cle})
            try:
                with urlopen(req, timeout=90) as r:
                    data = _json.loads(r.read().decode("utf-8"))
                contenu = (data.get("choices") or [{}])[0].get("message", {}).get("content", "")
                repond(200, {"contenu": contenu, "modele": data.get("model") or modele})
            except HTTPError as e:
                repond(502, {"erreur": "Agent IA : HTTP %s — %s" % (e.code, e.read()[:300].decode("utf-8", "ignore"))})
            except (URLError, TimeoutError, OSError) as e:
                repond(502, {"erreur": "Agent IA injoignable : %s" % e})
            return

        if self.path.startswith("/api/enregistre"):
            # dépôt local des sujets importés (complète Supabase quand il est absent)
            dossier = os.path.join(ROOT, "data")
            fichier = os.path.join(dossier, "sujets-importes.json")
            sujets = []
            if os.path.exists(fichier):
                try:
                    with open(fichier, encoding="utf-8") as f:
                        sujets = _json.load(f)
                except Exception:
                    sujets = []
            sujet = body.get("sujet") or {}
            if not sujet.get("id"):
                repond(400, {"erreur": "Sujet sans identifiant"})
                return
            sujets = [s for s in sujets if s.get("id") != sujet["id"]] + [sujet]
            os.makedirs(dossier, exist_ok=True)
            with open(fichier, "w", encoding="utf-8") as f:
                _json.dump(sujets, f, ensure_ascii=False, indent=1)
            repond(200, {"ok": True, "sujets": len(sujets), "fichier": "data/sujets-importes.json"})
            return

        self.send_error(404)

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
