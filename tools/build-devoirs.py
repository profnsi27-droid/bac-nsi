#!/usr/bin/env python3
"""Génère data/devoirs.js (window.DEVOIRS_DATA) à partir de tools/devoirs-content.py."""
import importlib.util
import json
import pathlib

here = pathlib.Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("devoirs_content", here / "devoirs-content.py")
dc = importlib.util.module_from_spec(spec)
spec.loader.exec_module(dc)

devoirs = dc.DEVOIRS
ids = [d["id"] for d in devoirs]
assert len(ids) == len(set(ids)), "identifiants de devoirs en double"
for d in devoirs:
    for champ in ("title", "kind", "level", "due", "chapter", "statement", "corrige", "sources"):
        assert d.get(champ), (d["id"], champ)
    assert d["level"] in ("P", "T"), d["id"]

dest = here.parent / "data" / "devoirs.js"
dest.write_text(
    "/* Devoirs et notes — généré par tools/build-devoirs.py\n"
    "   (source : tools/devoirs-content.py). Sujets rédigés pour ce site à partir\n"
    "   du programme officiel et des ressources Glassus, Pixees, e-nsi, Math93 et\n"
    "   Éduscol. Dernière génération : 11/12/2026. */\n"
    "window.DEVOIRS_DATA = " + json.dumps(devoirs, ensure_ascii=False, indent=1) + ";\n",
    encoding="utf-8",
)
print(f"{len(devoirs)} devoirs -> {dest} ({dest.stat().st_size // 1024} Ko)")
for d in devoirs:
    print(f"  {d['level']} · {d['kind']:<18} {d['due']}  {d['title']}")
