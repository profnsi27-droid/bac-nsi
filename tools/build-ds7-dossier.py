#!/usr/bin/env python3
"""Construit le dossier téléchargeable du DS n°7 — Graphes.

ds07-graphes.html + ds07-graphes.js + data/sujets/DS07-graphes-sujet.pdf
  -> ds07-graphes-dossier.zip

Le ZIP contient un dossier DS07-NSI-graphes/ prêt à distribuer aux élèves :
  - DS07-NSI-correction-interactive.html : la page interactive avec le moteur
    JS incorporé (fonctionne hors ligne, en double-cliquant le fichier) ;
  - DS07-sujet.pdf : l'énoncé original du devoir (26/03/2021) ;
  - LISEZ-MOI.txt : mode d'emploi.

Vérifications intégrées : la page autonome ne doit plus référencer de script
externe, le moteur doit y être présent, l'archive doit se relire sans erreur.
"""
import pathlib
import sys
import zipfile
from datetime import date

ROOT = pathlib.Path(__file__).resolve().parent.parent
HTML = ROOT / "ds07-graphes.html"
JS = ROOT / "ds07-graphes.js"
PDF = ROOT / "data" / "sujets" / "DS07-graphes-sujet.pdf"
OUT = ROOT / "ds07-graphes-dossier.zip"
PREFIXE = "DS07-NSI-graphes/"

html = HTML.read_text(encoding="utf-8")
js = JS.read_text(encoding="utf-8")

BALISE = '<script src="ds07-graphes.js"></script>'
if BALISE not in html:
    sys.exit("✗ balise <script src=\"ds07-graphes.js\"> introuvable dans ds07-graphes.html")
if "</script" in js:
    sys.exit("✗ ds07-graphes.js contient '</script>' : incorporation impossible telle quelle")

standalone = html.replace(
    BALISE,
    '<script>window.DS7_STANDALONE=true</script>\n<script>\n'
    '/* ds07-graphes.js incorporé par tools/build-ds7-dossier.py :\n'
    '   la page fonctionne hors ligne, sans serveur ni connexion. */\n'
    + js + "\n</script>",
)
standalone = standalone.replace(
    "<title>DS n°7 — Graphes · Terminale NSI · Correction interactive</title>",
    "<title>DS n°7 — Graphes · Terminale NSI · Correction interactive (hors ligne)</title>",
)
# garde-fous avant écriture
for attendu in ("traceParcours", "DS7_STANDALONE", "corriger(qid"):
    if attendu not in standalone:
        sys.exit(f"✗ la page autonome ne contient pas « {attendu} »")
if 'src="ds07-graphes.js"' in standalone or "src=\"ds07-graphes.js\"" in standalone:
    sys.exit("✗ la page autonome référence encore le script externe")

lisezmoi = f"""DS n°7 — GRAPHES · Terminale NSI · Correction interactive
Devoir surveillé du 26/03/2021 (2 h) — sujet + correction automatique animée
Dossier construit le {date.today().strftime("%d/%m/%Y")}.

CONTENU DU DOSSIER
  1. DS07-NSI-correction-interactive.html
     La correction interactive complète : 25 questions notées sur 20,
     matrices d'adjacence cliquables, ordres de parcours construits au clic,
     animations pas à pas (DFS récursif, file, pile), corrigés rédigés,
     défi « plus court chemin », bilan par exercice.
  2. DS07-sujet.pdf
     L'énoncé original du devoir (4 exercices : graphes, réseau routier,
     calculabilité, chiffrement Kid-RSA), fourni par l'enseignant.
  3. LISEZ-MOI.txt  (ce fichier)

UTILISATION
  - Double-clique sur DS07-NSI-correction-interactive.html : la page s'ouvre
    dans n'importe quel navigateur, SANS connexion Internet, sans compte.
  - Le sujet PDF s'ouvre à côté (lecteur PDF) : l'élève répond dans la page,
    qui corrige automatiquement et explique chaque question.
  - Les réponses et le score sont enregistrés dans le navigateur de l'élève
    (bouton ↺ pour tout effacer). Aucune donnée n'est envoyée sur Internet.
  - Bouton « 👁 Corrigé complet » : ouvre tous les corrigés rédigés
    (désactive l'aspect épreuve) ; « 🖨 Imprimer » : version papier propre.
  - Pour une distribution via un ENT / Moodle / clef USB : transmets ce
    dossier entier (les 3 fichiers restent ensemble).

REMARQUES
  - Les liens « Cours liés » du pied de page renvoient au site BAC NSI
    complet : ils ne fonctionnent que si le site est accessible.
  - Version en ligne interactive : page ds07-graphes.html du site.

Sources : sujet et éléments de correction de l'enseignant ; Kid-RSA de
Neal Koblitz (cs.uri.edu/cryptography/publickeykidkrypto.htm).
"""

entrees = [
    (PREFIXE + "DS07-NSI-correction-interactive.html", standalone.encode("utf-8")),
    (PREFIXE + "LISEZ-MOI.txt", lisezmoi.encode("utf-8")),
]
if PDF.exists():
    entrees.append((PREFIXE + "DS07-sujet.pdf", PDF.read_bytes()))
else:
    print("! PDF du sujet absent (data/sujets/DS07-graphes-sujet.pdf) : dossier construit sans le sujet.")

with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for nom, data in entrees:
        z.writestr(nom, data)

# relecture de contrôle
with zipfile.ZipFile(OUT) as z:
    if z.testzip() is not None:
        sys.exit("✗ archive corrompue après écriture")
    noms = z.namelist()
    page = z.read(PREFIXE + "DS07-NSI-correction-interactive.html").decode("utf-8")
    if "traceParcours" not in page or 'src="ds07-graphes.js"' in page:
        sys.exit("✗ contenu de la page autonome invalide dans l'archive")

taille = OUT.stat().st_size
print(f"✓ {OUT.name} ({taille/1024:.0f} Ko) :")
for nom, _ in entrees:
    print(f"   · {nom}")
