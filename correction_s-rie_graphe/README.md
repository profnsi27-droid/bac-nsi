# Correction interactive — DS n°7 · Graphes (Terminale NSI)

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
