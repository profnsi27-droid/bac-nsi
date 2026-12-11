#!/usr/bin/env python3
"""Génère data/bacblanc.js (window.BACBLANC) : sujet de bac blanc + corrigé.

Fusionne :
  - tools/bacblanc-questions.js : énoncés, barèmes et mots-clés de correction
    (repris de la plateforme d'évaluation de l'enseignant) ;
  - tools/bacblanc-corrige.py   : corrigés rédigés, groupes de synonymes,
    renvois vers les chapitres de cours.

Le fichier produit alimente la page « Sujet corrigé — Bac blanc » du site :
sujet imprimable, correction automatique (corrige.js) et corrigé détaillé.
"""
import importlib.util
import json
import pathlib
import subprocess

here = pathlib.Path(__file__).resolve().parent

# 1. énoncés + mots-clés
src = (here / "bacblanc-questions.js").read_text(encoding="utf-8")
raw = subprocess.run(["node", "-e", src + "\n;process.stdout.write(JSON.stringify(QUESTIONS));"],
                     capture_output=True, text=True, check=True).stdout
questions = json.loads(raw)

# 2. corrigés rédigés
spec = importlib.util.spec_from_file_location("bacblanc_corrige", here / "bacblanc-corrige.py")
cc = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cc)
corrige = cc.CORRIGE

manquants = [q["id"] for q in questions if q["id"] not in corrige]
assert not manquants, f"corrigés manquants : {manquants}"

# 3. fusion + contrôles
total = 0.0
sortie = []
comp = getattr(cc, "COMPLEMENTS", {})
for q in questions:
    c = corrige[q["id"]]
    for k in c.get("keywords_add", []) + comp.get(q["id"], []):
        if k.lower() not in [x.lower() for x in q["keywords"]]:
            q["keywords"].append(k)
    assert q["type"] in ("text", "code"), q
    assert q.get("mode") in (None, "python", "sql"), q
    assert q["points"] > 0 and isinstance(q["keywords"], list) and q["keywords"], q
    if c.get("groups"):
        # un groupe de synonymes ne doit comporter que des mots-clés existants
        for g in c["groups"]:
            assert g, q["id"]
    total += q["points"]
    sortie.append({
        "id": q["id"], "ex": q["ex"], "num": q["num"], "title": q["title"],
        "type": q["type"], "mode": q.get("mode"), "points": q["points"],
        "text": q["text"], "keywords": q["keywords"],
        "answer": c["answer"], "groups": c.get("groups") or [],
        "see": c.get("chapter"), "note": c.get("note", ""),
    })

entete = {
    "titre": "Bac blanc NSI — sujet d'entraînement",
    "duree": "3 h 30",
    "bareme": "3 exercices indépendants — le total est ramené sur 20",
    "total": total,
    "exercices": {
        "1": "Gestion des processus, systèmes sur puce et programmation d'une file",
        "2": "Programmation orientée objet, tri par insertion et arbres binaires",
        "3": "Bases de données, requêtes SQL et dictionnaires en Python",
    },
    "source": "Sujet fourni par l'enseignant (plateforme d'évaluation NSI) ; corrigés rédigés pour ce site.",
}

dest = here.parent / "data" / "bacblanc.js"
dest.write_text(
    "/* Bac blanc NSI — sujet + corrigé. Généré par tools/build-corrige.py\n"
    "   (sources : tools/bacblanc-questions.js et tools/bacblanc-corrige.py).\n"
    "   Utilisé par la page « Sujet corrigé » (corrige.js) : correction automatique\n"
    "   des réponses libres (mots-clés + synonymes) et corrigé détaillé. */\n"
    "window.BACBLANC = {\n"
    f"  meta: {json.dumps(entete, ensure_ascii=False)},\n"
    f"  questions: {json.dumps(sortie, ensure_ascii=False)}\n"
    "};\n",
    encoding="utf-8",
)

print(f"{len(sortie)} questions, {total:g} points -> {dest} ({dest.stat().st_size // 1024} Ko)")
for ex in sorted({q["ex"] for q in sortie}):
    qs = [q for q in sortie if q["ex"] == ex]
    print(f"  exercice {ex} : {len(qs)} questions, {sum(q['points'] for q in qs):g} pts — {entete['exercices'][str(ex)]}")
