#!/usr/bin/env python3
"""Génère data/qcm.js (window.QCM_DATA) : banque de questions du simulateur
d'examen de Première NSI.

Source : tools/qcm-questions.js (repris de l'application « QCM Première NSI »
fournie par l'enseignant, construite à partir de 7 sujets PDF). On nettoie ici :

  * suppression des questions strictement en double ;
  * contrôle du format (4 propositions, bonne réponse présente, module 1..7) ;
  * regroupement par module avec un compteur, pour la page « Simulateur ».
"""
import importlib.util
import json
import pathlib
import re
import subprocess

here = pathlib.Path(__file__).resolve().parent

MODULES = {
    1: "Représentation des données : types et valeurs de base",
    2: "Représentation des données : types construits",
    3: "Traitement des données en tables",
    4: "Interactions homme-machine sur le Web",
    5: "Architectures matérielles et systèmes d'exploitation",
    6: "Langages et programmation",
    7: "Algorithmique",
}

src = (here / "qcm-questions.js").read_text(encoding="utf-8")
# on évalue le tableau dans Node pour éviter d'écrire un parseur JS en Python
script = src + "\n;process.stdout.write(JSON.stringify(QUESTIONS));"
raw = subprocess.run(["node", "-e", script], capture_output=True, text=True, check=True).stdout
questions = json.loads(raw)

vus, propres = set(), []
for q in questions:
    cle = re.sub(r"\s+", " ", q.get("question", "")).strip()
    if not cle or cle in vus:
        continue
    assert q.get("module") in MODULES, q
    assert isinstance(q.get("choices"), list) and len(q["choices"]) == 4, q
    assert q["answer"] in q["choices"], q
    assert len(set(q["choices"])) == 4, q
    vus.add(cle)
    propres.append({
        "m": q["module"],
        "q": re.sub(r"[ \t]+", " ", q["question"]).strip(),
        "c": q["choices"],
        "a": q["answer"],
    })

par_module = {m: sum(1 for q in propres if q["m"] == m) for m in MODULES}
assert min(par_module.values()) >= 6, par_module  # au moins 6 questions par module

dest = here.parent / "data" / "qcm.js"
dest.write_text(
    "/* Simulateur d'examen — banque de questions de Première NSI.\n"
    "   Généré par tools/build-qcm.py (source : tools/qcm-questions.js).\n"
    "   7 modules du programme de Première, questions reprises de l'application\n"
    "   QCM fournie par l'enseignant (7 sujets PDF, doublons retirés).\n"
    "   Format : { m: module 1-7, q: énoncé, c: [4 choix], a: bonne réponse }. */\n"
    "window.QCM_DATA = {\n"
    " modules: " + json.dumps(MODULES, ensure_ascii=False) + ",\n"
    " questions: " + json.dumps(propres, ensure_ascii=False) + "\n"
    "};\n",
    encoding="utf-8",
)

print(f"{len(propres)} questions ({len(questions) - len(propres)} doublons retirés) -> {dest} ({dest.stat().st_size // 1024} Ko)")
for m, n in par_module.items():
    print(f"  module {m} : {n:>3} questions — {MODULES[m]}")
