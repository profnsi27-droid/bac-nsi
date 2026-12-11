# bac-nsi

Cours, exercices et corrigés pour la spécialité **NSI** (Première et Terminale), dans une seule page `index.html` (HTML/CSS/JS, sans build).

## Ce que contient le site

- **Cours** : chapitres publiés depuis Supabase, avec code, schémas SVG et fiches de révision.
- **Sujets & corrigés** : trois onglets
  - *Exercices corrigés par thème* : sujets de type bac publiés par l'enseignant (et, à défaut, les exercices express) filtrables par thème, niveau et mot-clé ;
  - *Annales officielles* : **82 épreuves écrites de 2021 à 2026, dont 70 avec au moins un corrigé**, filtrables par session, centre, notion et recherche, avec liens vers les PDF officiels et les corrigés ;
  - *Ressources partenaires* : Pixees (corrigés de David Roche), Éduscol, Math93, kxs.fr, ToutMonExam, NSI Meyroneinc, Cours-NSI, e-nsi, Forum NSI — puis le catalogue complet par session (6 tableaux).

Le catalogue est généré dans `data/annales.js` par `tools/build-annales.py` (sources : Math93 2021-2026, NSI Meyroneinc 2023, Pixees, kxs.fr, Éduscol, Mydatalogger, F. Nativel). Pour l'enrichir, modifier `SUJETS` dans le script puis relancer :

```bash
python3 tools/build-annales.py
```

Vérifications : `node tests/check.js` (13 pages, 3 onglets, filtres, score de l'entraînement, liens).
- **Entraînement express** : 16 exercices de type bac (SQL, Python, structures, arbres, graphes, réseaux, algorithmique, POO, bases de données, architecture) corrigés immédiatement, sans inscription, avec score conservé dans le navigateur.
- **Exercices interactifs** (après connexion), **progression**, **devoirs et notes**, **suivi des élèves** et **administration** pour l'enseignant.

## Sources des sujets et corrigés

Sujets officiels © Ministère de l'Éducation nationale. Le site ne fait que renvoyer vers les sites d'origine :
[ToutMonExam](https://toutmonexam.fr/), [Math93](https://www.math93.com/), [NSI Meyroneinc](https://nsimeyroneinc.github.io/NSITerm/Annales/2023/EE/), [Cours-NSI](https://cours-nsi.forge.apps.education.fr/terminale/6.Bac/epreuves_ecrites/), [kxs.fr](https://kxs.fr/sujets/terminale-ecrit), [e-nsi](https://e-nsi.forge.aeif.fr/ecrit/) et le [Forum NSI](https://mooc-forums.inria.fr/moocnsi/). Les corrigés de tiers ne sont pas relus par l'enseignant.

## Utilisation

Ouvrir `index.html` dans un navigateur (ou le publier tel quel, par exemple via GitHub Pages).

Pour un aperçu local (utile pour les exercices Python/SQL qui chargent Pyodide et sql.js en WebAssembly) :

```bash
python3 serve.py            # http://localhost:8000
PORT=8080 python3 serve.py  # autre port
```

`serve.py` sert les fichiers de la racine en `application/wasm` pour les `.wasm`, sans cache sur le HTML. Sans connexion à Supabase, le site s'ouvre en mode hors ligne : les annales intégrées et l'entraînement express restent utilisables. La connexion et les données (cours, exercices, annales, résultats) passent par un projet Supabase configuré en tête du script ; sans données publiées, le site reste utilisable grâce aux annales intégrées et à l'entraînement express.
