"""Corrigé attendu et barème détaillé du bac blanc (37 questions, 25 points).

Chaque entrée apporte ce que la correction automatique ne peut pas deviner :
  - answer  : le corrigé rédigé (affiché à l'élève, avec les mots-clés surlignés) ;
  - groups  : pour les réponses à plusieurs parties, la liste des groupes de
              synonymes ; chaque groupe compte pour une partie des points ;
  - see     : renvoi vers le chapitre de cours correspondant (id de data/cours.js) ;
  - note    : conseil ou piège fréquent.
Les mots-clés (keywords) viennent de tools/bacblanc-questions.js : ils servent
à la correction automatique. Ce fichier est fusionné par tools/build-corrige.py.
"""

# Compléments de barème pour les questions où la source ne donne qu'un mot-clé :
# ils précisent ce qui est attendu et évitent une note binaire.
COMPLEMENTS = {
    "e3q9": ["2025"],
    "e3q12": ["sh"],
}

CORRIGE = {
    # ---------------------------------------------------------------- Exercice 1
    "e1q1": {
        "chapter": "c-processus",
        "answer": """Un processus peut être dans trois états :
- **prêt** : il attend que le processeur lui soit attribué ;
- **élu** (ou en cours d'exécution) : il utilise le processeur ;
- **bloqué** : il attend un événement extérieur (entrée-sortie, ressource, message).
Les transitions sont l'élection (prêt → élu), la déposition (élu → prêt, fin de quantum ou préemption), le blocage (élu → bloqué) et le déblocage (bloqué → prêt).""",
        "see": "c-processus",
    },
    "e1q2": {
        "chapter": "c-processus",
        "answer": """- P1 (téléchargement en arrière-plan) : **bloqué** en attente d'entrées-sorties réseau/disque (il alterne en réalité bloqué et prêt) ;
- P2 (attente du Wi-Fi) : **bloqué**, il attend une ressource ;
- P3 (lecture de musique) : **élu**, il utilise le processeur (et les entrées-sorties audio).""",
        "groups": [["p1", "bloqué"], ["p2", "bloqué"], ["p3", "élu"]],
        "keywords_add": ["prêt"],
        "see": "c-processus",
        "note": "Un seul processus est élu à un instant donné sur un cœur : les autres sont prêts ou bloqués.",
    },
    "e1q3": {
        "chapter": "c-processus",
        "answer": """Un interblocage (deadlock) survient lorsque des processus s'attendent **mutuellement** : chacun détient une **ressource** que l'autre attend. Il faut quatre conditions : exclusion mutuelle, attente d'une ressource détenue par un autre, pas de reprise des ressources, et une **attente circulaire** (un cycle dans le graphe des attentes). Aucun processus ne peut alors progresser.""",
        "see": "c-processus",
    },
    "e1q4": {
        "chapter": "c-processus",
        "answer": """La situation forme un **cycle** d'attentes : P1 détient le **micro** et attend le **calculateur**, P2 détient le calculateur et attend un autre périphérique… jusqu'à revenir à P1. Chaque processus détient une ressource et attend celle du suivant : c'est une attente circulaire, donc un interblocage.""",
        "groups": [["cycle", "attente circulaire"], ["p1", "p2"], ["micro", "mic"], ["calculateur", "cal"]],
        "see": "c-processus",
    },
    "e1q5": {
        "chapter": "c-somme",
        "answer": """Plusieurs cœurs permettent le **parallélisme** : exécuter réellement plusieurs traitements en **même temps**, donc augmenter la **performance** globale (débit) et la réactivité. Attention : un programme non parallélisable ne va pas plus vite sur plusieurs cœurs.""",
        "see": "c-somme",
    },
    "e1q6": {
        "chapter": "c-somme",
        "answer": """Avantage : la forte **intégration** sur une seule puce réduit l'encombrement, la **consommation** électrique et le coût (smartphones, objets connectés). Inconvénient : le système est peu **modulable** (composants non remplaçables) et une **panne** d'un élément peut rendre la carte inutilisable.""",
        "groups": [["intégration", "consommation"], ["modulable", "panne"]],
        "see": "c-somme",
    },
    "e1q7": {
        "chapter": "c-processus",
        "answer": """Avec un quantum de 2 ms et quatre processus P1, P2, P3, P4 prêts, le tourniquet exécute P1 (0–2), P2 (2–4), P3 (4–6), P4 (6–8), puis reprend P1 (8–10), etc. Si les quatre processus demandent chacun 5 ms, le dernier achève à **18 ms** (P1 10–12, P2 12–14, P3 14–16, P4 16–18) : c'est le temps de complétion attendu.""",
        "see": "c-processus",
        "note": "On lit le chronogramme de gauche à droite, un quantum par processus, en repartant au début de la file à chaque tour.",
    },
    "e1q8": {
        "chapter": "c-piles-files",
        "answer": """```python
fp = creer_file_vide()
enfiler(fp, P1)
enfiler(fp, P2)
enfiler(fp, P3)
enfiler(fp, P4)
```
L'ordre d'arrivée est conservé : la file est FIFO.""",
        "see": "c-piles-files",
    },
    "e1q9": {
        "chapter": "c-processus",
        "answer": """```python
def execute_un_processus(file_d_attente, t):
    processus = defiler(file_d_attente)
    if processus['temps'] > quantum:
        processus['temps'] = processus['temps'] - quantum
        enfiler(file_d_attente, processus)
        return t + quantum
    else:
        return t + processus['temps']
```
Le processus exécuté repart en fin de file s'il lui reste du travail ; sinon il est terminé.""",
        "see": "c-processus",
    },
    "e1q10": {
        "chapter": "c-processus",
        "answer": """```python
def execute_tous_processus(file_d_attente):
    t = 0
    while not est_vide(file_d_attente):
        t = execute_un_processus(file_d_attente, t)
    return t
```
On boucle tant que la file n'est pas vide : la fonction renvoie le temps total d'exécution.""",
        "see": "c-processus",
    },
    # ---------------------------------------------------------------- Exercice 2
    "e2q1": {
        "chapter": "c-poo",
        "answer": """```python
pegula = Joueuse('Jessica Pegula', 'USA', 29, 6101)
```
L'ordre des arguments est celui du constructeur : nom, pays, âge, points.""",
        "see": "c-poo",
    },
    "e2q2": {
        "chapter": "c-poo",
        "answer": """```python
def ajouter_victoire(self, adversaire):
    self.victoire += 1
    adversaire.defaite += 1
```
Une victoire pour l'une est une défaite pour l'autre : les deux objets sont mis à jour.""",
        "see": "c-poo",
    },
    "e2q3": {
        "chapter": "c-poo",
        "answer": """```python
swiatek.ajouter_victoire(paloni)
```
La gagnante est l'objet sur lequel on appelle la méthode, la perdante est passée en argument.""",
        "see": "c-poo",
    },
    "e2q4": {
        "chapter": "c-dp",
        "answer": """Dans le pire cas (liste triée à l'envers), le tri par insertion effectue environ n²/2 comparaisons et décalages : le coût est **quadratique**, en **O(n²)**.""",
        "groups": [["o(n2)", "n^2", "quadratique"]],
        "see": "c-dp",
    },
    "e2q5": {
        "chapter": "c-dp",
        "answer": """Le tri par insertion insère chaque joueuse à sa place dans la partie déjà triée. Sur la liste Gauff, Paloni, Pegula, Swiatek, Sabalenka, on obtient successivement : Gauff ; Gauff, Paloni ; Gauff, Paloni, Pegula ; Gauff, Paloni, Pegula, Swiatek ; puis Sabalenka s'insère en 4ᵉ position. Chaque étape ne modifie qu'un élément : la partie gauche reste triée.""",
        "see": "c-dp",
    },
    "e2q6": {
        "chapter": "c-poo",
        "answer": """```python
def resultat_match(self, score):
    for un_set in score:
        if un_set[0] > un_set[1]:
            self.gagnante.ajouter_victoire(self.perdante)
        else:
            self.perdante.ajouter_victoire(self.gagnante)
```
On parcourt les sets ; le premier score plus grand désigne la gagnante du match.""",
        "see": "c-poo",
    },
    "e2q7": {
        "chapter": "c-arbres",
        "answer": """Un tournoi à élimination directe se représente par un **arbre binaire** : chaque match oppose **deux** joueuses, représentées par les deux **fils** (sous-arbres gauche et droit) d'un nœud qui porte la gagnante. Les feuilles sont les joueuses engagées, la racine la gagnante du tournoi.""",
        "see": "c-arbres",
    },
    "e2q8": {
        "chapter": "c-arbres",
        "answer": """```python
tournoi = Arbre(arbre_q1, arbre_d1)
```
On construit un nœud dont les deux sous-arbres sont les demi-finales (gauche et droite).""",
        "see": "c-arbres",
    },
    "e2q9": {
        "chapter": "c-arbres",
        "answer": """```python
tournoi.gauche.racine.joueuse1 = gauff
```
On descend dans le sous-arbre gauche, puis dans son nœud racine, pour remplacer la joueuse 1.""",
        "see": "c-arbres",
    },
    "e2q10": {
        "chapter": "c-recursivite",
        "answer": """Un programme **récursif** est un programme qui **s'appelle lui-même** sur un problème plus petit. Il comporte toujours un **cas de base** (condition d'**arrêt**) et un appel récursif sur une donnée réduite, faute de quoi l'exécution ne termine pas.""",
        "see": "c-recursivite",
        "note": "Au bac, on demande souvent d'identifier le cas de base et de compter les appels.",
    },
    "e2q11": {
        "chapter": "c-arbres",
        "answer": """```python
def mise_a_jour(self):
    if self.gauche is not None:
        self.gauche.mise_a_jour()
    if self.droit is not None:
        self.droit.mise_a_jour()
    self.racine.joueuse1 = self.gauche.racine.gagnante
    self.racine.joueuse2 = self.droit.racine.gagnante
    self.racine.resultat()
    return self.racine.gagnante
```
On met à jour les sous-arbres (parcours postfixe), puis le nœud courant connaît les deux gagnantes et peut désigner la sienne.""",
        "see": "c-arbres",
        "note": "L'ordre des appels compte : gauche, droit, puis traitement du nœud (parcours postfixe).",
    },
    # ---------------------------------------------------------------- Exercice 3
    "e3q1": {
        "chapter": "c-sql",
        "answer": """Le numéro de **dossard** est **unique** pour chaque coureur : il permet d'**identifier** une ligne sans ambiguïté et interdit les **doublons**. Le nom, lui, ne conviendrait pas (homonymes).""",
        "see": "c-sql",
    },
    "e3q2": {
        "chapter": "c-sql",
        "answer": """La requête renvoie le **nom** et le **prénom** de tous les coureurs, **triés** par nom par ordre **alphabétique** (**croissant**).""",
        "see": "c-sql",
    },
    "e3q3": {
        "chapter": "c-sql",
        "answer": """```sql
SELECT nom, prenom
FROM coureur
WHERE sexe = 'F';
```""",
        "see": "c-sql",
        "note": "Les chaînes SQL sont entre apostrophes simples ; la casse des valeurs dépend des données ('F' ou 'f').",
    },
    "e3q4": {
        "chapter": "c-sql",
        "answer": """```sql
SELECT COUNT(*) FROM coureur;
```
COUNT(*) compte le nombre de lignes de la table.""",
        "see": "c-sql",
    },
    "e3q5": {
        "chapter": "c-sql",
        "answer": """```sql
INSERT INTO coureur (num_dossard, nom, prenom, sexe, annee_naissance, id_epreuve)
VALUES (300, 'REMY', 'Patrice', 'H', 1973, 1);
```
Il faut fournir une valeur pour chaque colonne, en respectant les types et la clé étrangère id_epreuve.""",
        "see": "c-sql",
    },
    "e3q6": {
        "chapter": "c-sql",
        "answer": """```sql
DELETE FROM coureur
WHERE num_dossard = 137;
```
Sans la clause WHERE, toutes les lignes seraient supprimées.""",
        "see": "c-sql",
    },
    "e3q7": {
        "chapter": "c-sql",
        "answer": """```sql
SELECT distance, horaire
FROM coureur
JOIN epreuve ON coureur.id_epreuve = epreuve.id_epreuve
WHERE num_dossard = 256;
```
La jointure rapproche les deux tables par la clé étrangère id_epreuve.""",
        "see": "c-sql",
    },
    "e3q8": {
        "chapter": "c-sql",
        "answer": """```sql
SELECT nom, prenom, temps
FROM coureur
JOIN epreuve ON coureur.id_epreuve = epreuve.id_epreuve
WHERE sexe = 'F' AND annee_naissance < 1986 AND distance = 10
ORDER BY temps;
```
Trois filtres (sexe, année de naissance, distance) puis un tri par temps croissant.""",
        "see": "c-sql",
        "note": "Vérifier le sens des inégalités : « nées avant 1986 » signifie annee_naissance < 1986.",
    },
    "e3q9": {
        "chapter": "c-dict",
        "answer": """`dict_perf_5km[2025][2]` vaut **1000** : on lit le dictionnaire de l'année 2025, puis la troisième valeur de la liste (indice 2).""",
        "groups": [["1000"]],
        "see": "c-dict",
    },
    "e3q10": {
        "chapter": "c-dict",
        "answer": """```python
dict_perf_5km[2026] = [1004, 1016, 1000, 1140, 1023, 1024]
```
On ajoute une clé 2026 au dictionnaire, associée à la liste des temps.""",
        "see": "c-dict",
    },
    "e3q11": {
        "chapter": "c-dict",
        "answer": """```python
def scratch(dico, annee):
    meilleur = None
    for temps in dico[annee]:
        if meilleur is None or temps < meilleur:
            meilleur = temps
    return meilleur
```
On parcourt les temps de l'année et on garde le plus petit (le meilleur temps).""",
        "see": "c-dict",
    },
    "e3q12": {
        "chapter": "c-dict",
        "answer": """`i_cat` vaut **2** : dans la boucle d'énumération des catégories, c'est l'indice de la catégorie 'SH'.""",
        "groups": [["2"]],
        "see": "c-dict",
    },
    "e3q13": {
        "chapter": "c-dict",
        "answer": """L'appel `mystere(dict_perf_5km, 'SG')` lève une erreur du type `UnboundLocalError: local variable 'i_cat' referenced before assignment` : la catégorie 'SG' n'existe pas, la boucle n'a jamais affecté i_cat.""",
        "see": "c-dict",
        "note": "Une variable affectée dans une fonction est locale : si la boucle ne s'exécute pas, elle n'existe pas encore.",
    },
    "e3q14": {
        "chapter": "c-dict",
        "answer": """```python
assert cat in categories, "catégorie inconnue"
```
L'assertion vérifie la saisie avant la boucle : si la catégorie est absente, le programme s'arrête avec un message explicite.""",
        "see": "c-dict",
    },
    "e3q15": {
        "chapter": "c-dict",
        "answer": """L'appel `mystere(dict_perf_5km, 'SH')` renvoie **1000** (le meilleur temps de la catégorie SH, éventuellement 1000.0).""",
        "groups": [["1000"]],
        "see": "c-dict",
    },
    "e3q16": {
        "chapter": "c-dict",
        "answer": """```python
def records(dico):
    liste_records = []
    for i_cat in range(len(categories)):
        meilleur = None
        for annee in dico:
            temps = dico[annee][i_cat]
            if meilleur is None or temps < meilleur:
                meilleur = temps
        liste_records.append(meilleur)
    return liste_records
```
Pour chaque catégorie, on parcourt toutes les années et on retient le meilleur temps.""",
        "see": "c-dict",
    },
}
