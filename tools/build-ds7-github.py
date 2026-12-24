#!/usr/bin/env python3
"""Construit le dossier « correction_s-rie_graphe/ » prêt à pousser dans le
dépôt GitHub https://github.com/profnsi27-droid/correction_s-rie_graphe

Contenu produit (à la racine du dépôt cible) :
  - index.html             : la correction interactive avec le moteur incorporé
                             (fonctionne hors ligne ; s'affiche directement
                             avec GitHub Pages) + lien vers le sujet PDF ;
  - DS07-graphes-sujet.pdf : l'énoncé original du devoir (26/03/2021) ;
  - README.md              : présentation du dépôt ;
  - .nojekyll              : servi tel quel par GitHub Pages.

Sources : ds07-graphes.html + ds07-graphes.js + data/sujets/DS07-graphes-sujet.pdf
du dépôt bac-nsi. Modifier ces fichiers puis relancer :
    python3 tools/build-ds7-github.py
et copier le contenu de correction_s-rie_graphe/ à la racine du dépôt cible.
"""
import pathlib
import shutil
import sys
import zipfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
HTML = ROOT / "ds07-graphes.html"
JS = ROOT / "ds07-graphes.js"
PDF = ROOT / "data" / "sujets" / "DS07-graphes-sujet.pdf"
OUT = ROOT / "correction_s-rie_graphe"
OUT_ZIP = ROOT / "correction_s-rie_graphe.zip"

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
    '/* ds07-graphes.js incorporé par tools/build-ds7-github.py :\n'
    '   la page fonctionne hors ligne, sans serveur ni connexion. */\n'
    + js + "\n</script>",
)
# dans la version dépôt GitHub, le bouton ZIP n'a pas de sens (le dépôt EST le
# dossier) : remplacé par un lien vers l'énoncé PDF voisin.
ZIP_ANCRE = '<a class="sec2" id="btnZip"'
if ZIP_ANCRE not in standalone:
    sys.exit("✗ bouton ZIP introuvable dans la page")
debut = standalone.index(ZIP_ANCRE)
fin = standalone.index("</a>", debut) + 4
standalone = standalone[:debut] \
    + '<a class="sec2" id="btnPdf" href="DS07-graphes-sujet.pdf" target="_blank" rel="noopener" title="Ouvrir l’énoncé original du devoir (PDF)">📄 Sujet PDF</a>' \
    + standalone[fin:]
standalone = standalone.replace(
    "<title>DS n°7 — Graphes · Terminale NSI · Correction interactive</title>",
    "<title>DS n°7 — Graphes · Terminale NSI · Correction interactive (hors ligne)</title>",
)
standalone = "<!-- Généré par tools/build-ds7-github.py — ne pas modifier à la main : source = dépôt bac-nsi (ds07-graphes.html + ds07-graphes.js). -->\n" + standalone

readme = """# Correction interactive — DS n°7 · Graphes (Terminale NSI)

Correction automatisée, claire, pédagogique et **animée** du devoir surveillé
n°7 du 26/03/2021 (2 h) : graphes, parcours, calculabilité, chiffrement Kid-RSA.

**👉 Ouvrir la correction : [`index.html`](index.html)**
(en ligne : `https://profnsi27-droid.github.io/correction_s-rie_graphe/`
après activation de GitHub Pages — Settings → Pages → branche `main` ;
hors ligne : double-clic sur le fichier téléchargé, aucune connexion requise).

L'énoncé original du devoir est à côté : [`DS07-graphes-sujet.pdf`](DS07-graphes-sujet.pdf)
(ou bouton « 📄 Sujet PDF » dans la page).

## Ce que corrige la page

- **25 questions notées sur 20**, crédit partiel partout : matrices d'adjacence
  à cliquer case par case, graphe non orienté à reconstituer en cliquant des
  paires de sommets, **ordres des 6 parcours construits en cliquant le graphe**,
  trous de code Python, étapes HTTPS à remettre en ordre, calculs Kid-RSA ;
- **animations pas à pas** des trois parcours (DFS récursif, file/BFS, pile)
  avec pile/file, ensemble « visités » et sortie affichés, vitesse réglable —
  une bonne réponse s'anime d'elle-même ;
- **corrigés rédigés** et encadrés « À retenir » pour chaque question ;
- **défi bonus** « plus court chemin de A à I » avec la table de tous les chemins ;
- bilan par exercice, barre de progression, thème clair/sombre, impression.

## Confidentialité

Tout est **local** : les réponses et le score restent dans le navigateur de
l'élève, rien n'est envoyé sur Internet, aucun compte n'est nécessaire.

## Mettre à jour la page

La page est **générée** depuis le dépôt [bac-nsi](https://github.com/profnsi27-droid/bac-nsi)
(fichiers `ds07-graphes.html` + `ds07-graphes.js`) — ne pas modifier `index.html`
à la main :

```bash
# dans le dépôt bac-nsi :
python3 tools/build-ds7-github.py
# puis copier le contenu de correction_s-rie_graphe/ à la racine de ce dépôt
# et pousser sur main.
```

Vérifications : `node tests/check-ds7.js` dans le dépôt bac-nsi (simulateur de
parcours comparé aux sorties du corrigé officiel, correcteurs, barème 20 pts).

Source Kid-RSA : Neal Koblitz, page pédagogique cs.uri.edu/cryptography/publickeykidkrypto.htm.
"""

if not PDF.exists():
    sys.exit("✗ PDF du sujet absent : data/sujets/DS07-graphes-sujet.pdf")

# garde-fous avant écriture
for attendu in ("traceParcours", "DS7_STANDALONE", "btnPdf", "DS07-graphes-sujet.pdf"):
    if attendu not in standalone:
        sys.exit(f"✗ la page autonome GitHub ne contient pas « {attendu} »")
if 'ds07-graphes-dossier.zip' in standalone or 'src="ds07-graphes.js"' in standalone:
    sys.exit("✗ la page autonome GitHub garde un lien inadapté (ZIP ou script externe)")

if OUT.exists():
    shutil.rmtree(OUT)
OUT.mkdir()
(OUT / "index.html").write_text(standalone, encoding="utf-8")
shutil.copyfile(PDF, OUT / "DS07-graphes-sujet.pdf")
(OUT / "README.md").write_text(readme, encoding="utf-8")
(OUT / ".nojekyll").write_text("", encoding="utf-8")

# relecture de contrôle
page = (OUT / "index.html").read_text(encoding="utf-8")
if "traceParcours" not in page or 'src="ds07-graphes.js"' in page or 'ds07-graphes-dossier.zip' in page:
    sys.exit("✗ index.html invalide après écriture")
pdf = (OUT / "DS07-graphes-sujet.pdf").read_bytes()
if pdf[:4].decode("latin1") != "%PDF" or len(pdf) < 200*1024:
    sys.exit("✗ PDF copié invalide")

# archive téléchargeable du dossier (un dossier n'est pas téléchargeable
# dans une vue de dépôt ; le ZIP, oui) — .nojekyll inclus explicitement.
with zipfile.ZipFile(OUT_ZIP, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
    for f in sorted(OUT.rglob("*")):
        if f.is_file():
            zf.writestr("correction_s-rie_graphe/" + f.relative_to(OUT).as_posix(), f.read_bytes())

with zipfile.ZipFile(OUT_ZIP) as zf:
    if zf.testzip() is not None:
        sys.exit("✗ archive corrompue après écriture")
    noms = set(zf.namelist())
    for attendu in ("correction_s-rie_graphe/index.html",
                    "correction_s-rie_graphe/DS07-graphes-sujet.pdf",
                    "correction_s-rie_graphe/README.md",
                    "correction_s-rie_graphe/.nojekyll"):
        if attendu not in noms:
            sys.exit(f"✗ {attendu} absent de l'archive")

tot = sum(f.stat().st_size for f in OUT.rglob("*") if f.is_file())
print(f"✓ {OUT.name}/ ({tot/1024:.0f} Ko) :")
for f in sorted(OUT.rglob("*")):
    if f.is_file():
        print(f"   · {f.relative_to(OUT)}")
print(f"✓ {OUT_ZIP.name} ({OUT_ZIP.stat().st_size/1024:.0f} Ko) : le dossier prêt à télécharger et pousser.")
