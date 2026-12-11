#!/usr/bin/env python3
"""Génère data/cours.js (window.COURS_DATA) à partir de tools/cours-content.py."""
import importlib.util
import json
import pathlib

here = pathlib.Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("cours_content", here / "cours-content.py")
cc = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cc)

cours = cc.COURS
ids = [c["id"] for c in cours]
assert len(ids) == len(set(ids)), "identifiants de cours en double"
for c in cours:
    assert c["level"] in ("P", "T"), c["id"]
    assert len(c["content"]) > 800, c["id"]
    assert c.get("sources"), c["id"]

dest = here.parent / "data" / "cours.js"
dest.parent.mkdir(exist_ok=True)
dest.write_text(
    "/* Cours NSI — généré par tools/build-cours.py (source : tools/cours-content.py).\n"
    "   Rédigé d'après le programme officiel et les ressources Glassus, Pixees,\n"
    "   e-nsi et Math93. Dernière génération : 11/12/2026. */\n"
    "window.COURS_DATA = " + json.dumps(cours, ensure_ascii=False, indent=1) + ";\n",
    encoding="utf-8",
)
print(f"{len(cours)} chapitres -> {dest} ({dest.stat().st_size // 1024} Ko)")
for c in cours:
    print(f"  {c['level']} · {c['theme']:<28} {c['title']} ({len(c['content']) // 1024} Ko)")
