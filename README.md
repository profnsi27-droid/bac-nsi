# bac-nsi

Cours, exercices et corrigés pour la spécialité **NSI** (Première et Terminale), dans une seule page `index.html` (HTML/CSS/JS, sans build).

## Ce que contient le site

- **Deux espaces de niveau distincts** : l’espace **Première** regroupe les chapitres de Première, les exercices liés et le simulateur d’examen ; l’espace **Terminale** regroupe ses cours, exercices, bac blanc, annales et épreuves longues. L’accueil et le menu permettent d’entrer directement dans chaque parcours.
- **Cours** : **15 chapitres rédigés** (Terminale et rappel de Première) — arbres, graphes, algorithmes sur les graphes, piles et files, POO, récursivité, diviser pour régner et programmation dynamique, SQL, réseaux et routage, processus, sécurité des communications, calculabilité, recherche textuelle, systèmes sur puce, dictionnaires — avec code, encadrés « À retenir », plan, lien d'impression PDF, **sources citées** et renvoi vers les exercices d'entraînement. Le chapitre « Algorithmes sur les graphes » et le chapitre « Sécurisation » embarquent une **carte vers la page interactive DS n°7** (`LIAISON_CHAP` dans `index.html` : entraînement corrigé et animé sur le chapitre). Les cours publiés dans Supabase prennent le pas ; à défaut, `data/cours.js` fournit le repli. Chaque chapitre a un lien partageable : `index.html#cours=c-sql`.
- **Sujets & corrigés** : trois onglets
  - *Exercices corrigés par thème* : sujets de type bac publiés par l'enseignant (et, à défaut, les exercices express) filtrables par thème, niveau et mot-clé ;
  - *Annales officielles* : **82 épreuves écrites de 2021 à 2026, dont 70 avec au moins un corrigé**, filtrables par session, centre, notion et recherche, avec liens vers les PDF officiels et les corrigés ;
  - *Ressources partenaires* : Pixees (corrigés de David Roche), Éduscol, Math93, kxs.fr, ToutMonExam, NSI Meyroneinc, Cours-NSI, e-nsi, Forum NSI — puis le catalogue complet par session (6 tableaux).

- **Entraînement express** : 22 exercices de type bac (SQL, Python, structures, arbres, graphes, réseaux, algorithmique, POO, bases de données, architecture, programmation dynamique, sécurité, calculabilité) corrigés immédiatement, sans inscription, avec score conservé dans le navigateur, et un bouton « s'exercer » sur chaque chapitre de cours.
- **Simulateur d'examen (Première NSI)** : épreuve blanche de **2 h**, **42 questions** à choix unique (6 par module) tirées au hasard dans une banque de **345 questions** couvrant les 7 modules de Première, avec chronomètre, reprise de session après fermeture de l'onglet, note sur 20, détail par module, correction détaillée, export PDF et sujet vierge imprimable ; plus un **entraînement libre** par module avec correction immédiate. La surveillance des sorties de page est optionnelle (case à cocher), le rendu est dans la page `simulateur` et le code dans `simulateur.js`. Banque générée dans `data/qcm.js` par `tools/build-qcm.py` (source `tools/qcm-questions.js`, reprise de l'application QCM fournie par l'enseignant, 7 sujets PDF ; doublons retirés).
- **DS n°7 — Graphes (correction interactive et animée)** : la page autonome [`ds07-graphes.html`](ds07-graphes.html) (moteur dans `ds07-graphes.js`, sans dépendance ni inscription) reprend le devoir surveillé n°7 du 26-03-2021 (graphes, calculabilité, Kid-RSA) sous forme d'**épreuve corrigée automatiquement** : 25 questions notées sur 20 avec crédit partiel, matrices d'adjacence à cliquer case par case (balayage diagonal à la correction), graphe non orienté à reconstituer en cliquant des paires de sommets, **ordres de parcours construits en cliquant le graphe**, saisies de code avec trous, étapes HTTPS à remettre en ordre et calculs Kid-RSA vérifiés. Un **🔬 simulateur à sélecteur** visualise chacun des 6 parcours pas à pas : graphe légendé (en cours, affiché, dans la structure), **pile verticale / file horizontale / pile des appels**, pseudo-code avec **ligne en cours surlignée** et variables en direct, frise d'étapes cliquable, tableau de suivi complet et ordres finaux du corrigé ; l'**option « Mon graphe »** permet de dessiner le sien (ajout ou suppression de sommets et d'arêtes d'un clic, glisser pour déplacer, orientation au choix, départ au choix, modèles G et L rechargeables) et d'y lancer les trois algorithmes — 🌊 **largeur (file)**, 🪜 **profondeur récursif**, 🗂️ **profondeur (pile)** — comparés sur son propre graphe ; un **comparateur** fait tourner côte à côte le récursif et la boucle avec pile pour montrer où leurs ordres divergent. Complété par un **défi bonus** « plus court chemin de A à I » avec la table de tous les chemins, un **logigramme animé** de la preuve du problème de l'arrêt, une **séquence HTTPS animée**, un bilan par exercice, des confettis et une sauvegarde locale automatique, un **bouton « 📥 Dossier (ZIP) »** qui télécharge [`ds07-graphes-dossier.zip`](ds07-graphes-dossier.zip) : sujet PDF original + page interactive en version autonome (moteur incorporé, ouvrable hors ligne en double-cliquant) + LISEZ-MOI, prêts à transmettre aux élèves. Le même contenu existe en **dossier GitHub** [`correction_s-rie_graphe/`](correction_s-rie_graphe/) (index.html autonome + sujet PDF + `.nojekyll`), accompagné de son archive téléchargeable [`correction_s-rie_graphe.zip`](correction_s-rie_graphe.zip) ; à copier tel quel à la racine du dépôt [correction_s-rie_graphe](https://github.com/profnsi27-droid/correction_s-rie_graphe) pour une mise en ligne GitHub Pages. Vérification : `node tests/check-ds7.js` — le simulateur de parcours doit reproduire exactement les six sorties du corrigé officiel, et les correcteurs, le barème (20 points exactement), les calculs Kid-RSA, le contenu du ZIP et du dossier GitHub sont contrôlés.
- **Sujet corrigé — bac blanc (correction automatique)** : le sujet fourni par l'enseignant (3 exercices, **37 questions**, 25 points ramenés sur 20, durée 3 h 30) se compose directement dans le navigateur : réponses libres et blocs de code (Python, SQL), barre de progression, reprise automatique de la saisie. Le bouton « Corriger ma copie » donne la **note sur 20**, l'appréciation, le détail par exercice, puis question par question le score, les **éléments attendus reconnus ou manquants** et un **corrigé rédigé** (avec renvoi vers le chapitre de cours). Sujet et corrigé sont **imprimables**. La correction est entièrement locale (aucun envoi) : elle normalise casse, accents et ponctuation, compare les valeurs numériques à part, utilise des **groupes de synonymes** et un crédit partiel dégressif, ce qui évite les faux positifs d'une correction par mots-clés brute. Code dans `corrige.js`, données dans `data/bacblanc.js`.
- **Espace élèves — sujets importés, épreuve 3 h 30 et correction automatique** : l'enseignant importe n'importe quel sujet (**PDF, TXT, MD, ZIP** ou texte collé) et son corrigé ; les questions sont reconnues par leur numérotation (« 1. », « 2) », « Question 3 — … », barème « (2 points) », en-têtes « Exercice k »), le corrigé est apparié question par question. Le sujet publié apparaît dans l'espace élève : l'élève compose **3 h 30** chronométrées, avec **surveillance anti-triche** (sorties d'onglet, pertes de focus, clic droit, copie, collage — tous horodatés), reprise automatique de la saisie et remise automatique à l'heure. À la remise :
  - si un **corrigé** est fourni, la correction s'appuie dessus (notions attendues, précision de la réponse, crédit partiel, plafond pour les réponses vagues) ;
  - sinon la copie est corrigée par un **agent IA gratuit** (Groq, OpenRouter, Mistral, ou Ollama en local ; clé stockée dans le navigateur de l'enseignant, ou `IA_CLE` côté serveur — elle n'apparaît alors jamais dans la page), avec repli sur une **correction indicative locale** à valider par l'enseignant ;
  - l'élève **télécharge un dossier HTML autonome** : sujet complet, sa copie, la note sur 20 et le barème, le corrigé de chaque question, les commentaires et le rapport de surveillance ; l'enseignant peut **exporter le sujet en `.json`** pour le transférer sur un autre poste. Code dans `evaluateur.js` ; API locale optionnelle dans `serve.py` (`/api/corrige`, `/api/enregistre`).
- **Devoirs et notes** : **8 devoirs avec sujet et corrigé détaillé** (évaluation diagnostique, DM 1 arbres, DS 1 SQL, DM 2 POO, DS 2 graphes, DM 3 réseaux, DS 3 algorithmique, bac blanc 3 h 30), visibles sans compte, chacun relié à son chapitre de cours et à ses sources ; les devoirs déposés et les notes personnelles s'ajoutent pour les élèves connectés (`data/devoirs.js`).

Le catalogue des annales est généré dans `data/annales.js` par `tools/build-annales.py` (sources : Math93 2021-2026, NSI Meyroneinc 2023, Pixees, kxs.fr, Éduscol, Mydatalogger, F. Nativel). Pour l'enrichir, modifier `SUJETS` dans le script puis relancer :

```bash
python3 tools/build-annales.py
```

- **Exercices interactifs** (après connexion), **progression**, **suivi des élèves** et **administration** pour l'enseignant.

## Contenus de cours et devoirs

Les cours et les devoirs sont rédigés pour ce site à partir du programme officiel de Terminale (BO spécial n°8 du 25 juillet 2019) et des ressources de référence citées chapitre par chapitre :

- [Cours de Gilles Lassus (Terminale NSI)](https://glassus.github.io/terminale_nsi/) ;
- [Pixees — informatique au lycée (David Roche)](https://pixees.fr/informatiquelycee/term/) ;
- [e-nsi — ressources collectives en NSI](https://e-nsi.forge.aeif.fr/) ;
- [Math93 — annales NSI corrigées](https://math93.com/index.php/annales-du-bac/annales-spe-nsi/) et [Éduscol](https://eduscol.education.gouv.fr/5199/annales-des-epreuves-du-baccalaureat-des-voies-generale-et-technologique).

Les contenus sont générés depuis deux sources versionnées, à modifier puis à régénérer :

```bash
python3 tools/build-cours.py     # tools/cours-content.py   -> data/cours.js
python3 tools/build-devoirs.py   # tools/devoirs-content.py -> data/devoirs.js
python3 tools/build-qcm.py       # tools/qcm-questions.js   -> data/qcm.js
python3 tools/build-corrige.py   # tools/bacblanc-questions.js + tools/bacblanc-corrige.py -> data/bacblanc.js
python3 tools/build-ds7-dossier.py  # ds07-graphes.html + ds07-graphes.js + data/sujets/DS07-graphes-sujet.pdf -> ds07-graphes-dossier.zip
python3 tools/build-ds7-github.py   # mêmes sources -> correction_s-rie_graphe/ + correction_s-rie_graphe.zip (dossier prêt à pousser dans github.com/profnsi27-droid/correction_s-rie_graphe : index.html autonome + sujet PDF + README + .nojekyll)
```

Vérifications : `node tests/check.js` (15 pages dont le simulateur, le bac blanc et l'espace élèves, 3 onglets, cours, devoirs, filtre de thèmes, score de l'entraînement, déroulé d'une épreuve du simulateur, correction automatique du bac blanc — copie parfaite, copie vide, réponses partielles, reprise —, espace élèves : découpage d'un sujet importé, corrigé fourni, réponse vague, copie vide, correction indicative, dossier téléchargeable, transfert JSON, liens).

## Répertoire de ressources NSI

L'onglet **🧭 Répertoire NSI** (page *Sujets & corrigés*) rassemble **58 ressources** classées par usage — cours de référence, sujets et corrigés, épreuve pratique et Python, fiches de révision, vidéos, outils, assistant IA, formations après le bac — avec une recherche plein texte et un filtre par catégorie.

La sélection vient du document de révision de l'enseignant (*Révision terminale.pdf* : sitographie, ressources de cours, banques de sujets, épreuve pratique, vidéos, assistant IA, orientation) ; chaque lien est décrit en une phrase et rattaché à un usage. Les données sont dans `data/ressources.js` (une entrée = nom, URL, description, tags) : pour ajouter une ressource, il suffit d'une ligne.

```bash
python3 tools/verifier-liens.py             # vérifie les 58 liens (HTTP HEAD/GET)
python3 tools/verifier-liens.py --grep sql  # seulement les ressources concernées
```

Le script signale les liens qui ne répondent pas (un site peut aussi refuser les clients automatiques : à recontrôler à la main).

## Base de données (Supabase)

Le site lit ses contenus (cours, exercices, devoirs, notes, sujets importés, copies) dans un projet Supabase ; sans base joignable, il reste utilisable en mode hors ligne (annales intégrées, entraînement express, simulateur, bac blanc, espace élèves en local).

Pour un **nouveau projet Supabase**, ouvrez le SQL Editor et exécutez [`supabase/schema.sql`](supabase/schema.sql). Pour le projet déjà utilisé par le site, ne relancez pas le schéma complet. Le flux d'autorisation élève a été appliqué au projet existant par la migration `20261217195852_student_access_approval.sql`; le compte enseignant existant reste autorisé. Les cinq premières migrations du projet existaient déjà côté Supabase avant que leurs SQL soient versionnés dans ce dépôt : leurs fichiers locaux sont des marqueurs d'historique, pas des scripts de reconstruction. Utilisez le snapshot `schema.sql` pour initialiser une base neuve.

Le script crée les tables du site (dont `profiles`, `access_requests`, les cours, exercices, devoirs et copies), les règles d'accès (RLS), le profil et la demande d'accès automatiquement créés à l'inscription. La confirmation d'adresse e-mail est désactivée dans le projet actif pour éviter la limite d'envoi de courriels ; cela ne donne pas accès au site. Chaque nouvel élève reste bloqué jusqu'à validation de l'enseignant dans **Administration → Demandes d’accès**. Les comptes enseignant existants sont conservés comme approuvés. Les élèves ne peuvent pas modifier eux-mêmes leur rôle ni leur statut d'autorisation.

**Activer les e-mails de demande d'accès** (à faire une seule fois) : la fonction Supabase `notify-access-request` envoie une notification à `profnsi27@gmail.com` après la première connexion d'un élève en attente. Elle nécessite un compte Resend, un domaine d'expédition vérifié et sa clé API. Avec Supabase CLI installé et lié au projet :

```bash
supabase secrets set RESEND_API_KEY=re_votre_cle ACCESS_EMAIL_FROM='BAC NSI <acces@votre-domaine-verifie.tld>'
supabase functions deploy notify-access-request
```

Remplacez l'expéditeur par une adresse appartenant à votre domaine vérifié dans Resend. La clé reste uniquement dans les secrets Supabase et n'est jamais intégrée au site. Sans cette configuration, la demande est tout de même enregistrée et visible dans l'administration, mais aucun e-mail ne peut être garanti.

**Vérifier l'état de la base** : page **🔧 Outils hors ligne** (compte enseignant) — un encadré indique si la base répond, combien de tables sont accessibles, lesquelles manquent, et le bouton « Tester à nouveau ». Il suffit le plus souvent de relancer le script SQL.

## Sources des sujets et corrigés

Sujets officiels © Ministère de l'Éducation nationale. Le site ne fait que renvoyer vers les sites d'origine :
[ToutMonExam](https://toutmonexam.fr/), [Math93](https://www.math93.com/), [NSI Meyroneinc](https://nsimeyroneinc.github.io/NSITerm/Annales/2023/EE/), [Cours-NSI](https://cours-nsi.forge.apps.education.fr/terminale/6.Bac/epreuves_ecrites/), [kxs.fr](https://kxs.fr/sujets/terminale-ecrit), [e-nsi](https://e-nsi.forge.aeif.fr/). Les corrigés de tiers ne sont pas relus par l'enseignant.

## Utilisation

Ouvrir `index.html` dans un navigateur (ou le publier tel quel, par exemple via GitHub Pages).

Pour un aperçu local (utile pour les exercices Python/SQL qui chargent Pyodide et sql.js en WebAssembly) :

```bash
python3 serve.py            # http://localhost:8000
PORT=8080 python3 serve.py  # autre port
```

Pour l'agent IA qui corrige les sujets **sans corrigé**, la clé peut rester côté serveur (recommandé sur un poste partagé) :

```bash
IA_CLE=gsk_... IA_MODELE=llama-3.3-70b-versatile python3 serve.py
# compatible OpenAI : IA_URL=https://api.groq.com/openai/v1/chat/completions (défaut),
# https://openrouter.ai/api/v1/chat/completions, https://api.mistral.ai/v1/chat/completions,
# ou un Ollama local : IA_URL=http://localhost:11434/v1/chat/completions IA_MODELE=llama3.1
```

`serve.py` accepte aussi `/api/enregistre` : les sujets importés sont déposés dans `data/sujets-importes.json` (fichier local, non versionné) pour être retrouvés par les élèves du même poste.

`serve.py` sert les fichiers de la racine en `application/wasm` pour les `.wasm`, sans cache sur le HTML. Sans connexion à Supabase, le site s'ouvre en mode hors ligne : les annales intégrées et l'entraînement express restent utilisables. La connexion et les données (cours, exercices, annales, résultats) passent par un projet Supabase configuré en tête du script ; sans données publiées, le site reste utilisable grâce aux annales intégrées et à l'entraînement express.
