#!/usr/bin/env python3
"""Vérifie les liens du répertoire NSI (data/ressources.js).

Pour chaque ressource : requête HTTP HEAD (repli GET), suivi des redirections,
délai court, et en-tête User-Agent de navigateur (beaucoup de sites refusent les
clients automatiques). Affiche un tableau et sort en erreur si un lien ne
répond pas.

Usage :
    python3 tools/verifier-liens.py             # tout vérifier
    python3 tools/verifier-liens.py --grep sql  # filtrer par nom/description/tag
    python3 tools/verifier-liens.py --court     # délai plus long (réseaux lents)

Sur certains postes (filtrage d'établissement, pas de réseau sortant), beaucoup
de liens apparaissent en échec : c'est le réseau local qui bloque, pas le site.
"""
import json
import pathlib
import ssl
import subprocess
import sys
import urllib.error
import urllib.request

RACINE = pathlib.Path(__file__).resolve().parent.parent
SOURCE = RACINE / "data" / "ressources.js"
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/124.0 Safari/537.36")


def ressources() -> list[dict]:
    """Convertit le fichier JS en JSON via node (une seule source de vérité)."""
    script = (
        "const vm=require('vm'),fs=require('fs');const c={window:{}};vm.createContext(c);"
        "vm.runInContext(fs.readFileSync(process.argv[1],'utf8'),c);"
        "process.stdout.write(JSON.stringify(c.window.RESSOURCES_DATA));"
    )
    out = subprocess.run(["node", "-e", script, str(SOURCE)], capture_output=True, text=True, check=True)
    data = json.loads(out.stdout)
    return [{**r, "categorie": cat} for cat, items in data.items() for r in items]


def tester(url: str, delai: int) -> tuple[bool, str]:
    contexte = ssl.create_default_context()
    for methode in ("HEAD", "GET"):
        try:
            req = urllib.request.Request(url, method=methode,
                                         headers={"User-Agent": UA, "Accept": "text/html,*/*"})
            with urllib.request.urlopen(req, timeout=delai, context=contexte) as r:
                return True, str(r.status)
        except urllib.error.HTTPError as e:
            # 403 / 405 : le site existe mais refuse la méthode ou les robots
            if e.code in (401, 403, 405, 429) and methode == "HEAD":
                continue
            if e.code in (401, 403, 405, 429):
                return True, f"HTTP {e.code} (protégé, existe)"
            return False, f"HTTP {e.code}"
        except ssl.SSLError as e:
            if methode == "GET":
                return False, f"TLS : {e}"[:70]
        except (urllib.error.URLError, TimeoutError, OSError) as e:
            if methode == "GET":
                return False, str(getattr(e, "reason", e))[:70]
    return False, "injoignable"


def main() -> int:
    motif = ""
    if "--grep" in sys.argv:
        motif = sys.argv[sys.argv.index("--grep") + 1].lower()
    delai = 25 if "--court" not in sys.argv else 40
    liens = ressources()
    if motif:
        liens = [r for r in liens if motif in (r["nom"] + " " + r["desc"] + " " + " ".join(r["tags"])).lower()]
    echecs = []
    for r in liens:
        ok, info = tester(r["url"], delai)
        print(f"{'OK ' if ok else 'KO '} {r['categorie']:<11} {r['nom'][:50]:<50} {info}", flush=True)
        if not ok:
            echecs.append(r)
    print(f"\n{len(liens) - len(echecs)}/{len(liens)} liens répondent.")
    if echecs:
        print("À vérifier à la main :")
        for r in echecs:
            print("  -", r["nom"], "→", r["url"])
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
