#!/usr/bin/env python3
"""Devoirs et notes : sujets de devoirs maisons et surveillés, avec corrigés.

Chaque devoir renvoie à un chapitre de cours du site et à des exercices
d'entraînement, et cite les ressources dont il s'inspire (Glassus, Pixees,
e-nsi, Math93 / Éduscol pour les sujets de bac).
Source : tools/devoirs-content.py -> data/devoirs.js
"""
G = "https://glassus.github.io/terminale_nsi/"
PIX = "https://pixees.fr/informatiquelycee/term/"
ENSI = "https://e-nsi.forge.aeif.fr/"
M93 = "https://math93.com/index.php/annales-du-bac/annales-spe-nsi/"

DEVOIRS = [
    {
        "id": "d-dm1-arbres",
        "title": "DM 1 — Arbres binaires de recherche",
        "kind": "Devoir maison",
        "level": "T",
        "due": "2026-09-28",
        "chapter": "c-arbres",
        "duration": "1 h",
        "summary": "Construire un ABR, calculer taille et hauteur, parcours infixe, recherche et insertion.",
        "statement": """Le sujet reprend la progression du chapitre « Arbres binaires » : on travaille sur des arbres de nombres entiers représentés par des objets (classe Noeud, feuilles vides).

Partie A — Lecture d'un arbre (4 points)
On insère dans cet ordre les clés 40, 20, 60, 10, 30, 50, 70.
1) Dessinez l'arbre obtenu.
2) Donnez sa taille, sa hauteur, la liste de ses feuilles.
3) Donnez le parcours infixe, puis le parcours en largeur.

Partie B — Programmation (10 points)
1) Écrivez taille(a) et hauteur(a) en récursif.
2) Écrivez parcours_infixe(a) qui renvoie la liste des valeurs dans l'ordre croissant.
3) Écrivez rechercher(a, cle) puis inserer(a, cle) en respectant la propriété d'ABR.
4) Justifiez en une phrase pourquoi le parcours infixe d'un ABR est trié.

Partie C — Question de cours (6 points)
1) Quelle est la complexité d'une recherche dans un ABR équilibré ? dans le pire cas ?
2) Qu'obtient-on si l'on insère les clés 10, 20, 30, 40, 50 dans cet ordre ? Comment appelle-t-on cet arbre ?
3) Citez une situation concrète où l'on utilise un arbre binaire de recherche.""",
        "corrige": """Partie A
1) 40 à la racine ; 20 et 60 en dessous ; 10 et 30 sous 20 ; 50 et 70 sous 60.
2) Taille = 7, hauteur = 3, feuilles = 10, 30, 50, 70.
3) Infixe : 10, 20, 30, 40, 50, 60, 70. Largeur : 40, 20, 60, 10, 30, 50, 70.

Partie B
1) taille(a) = 0 si l'arbre est vide, sinon 1 + taille(gauche) + taille(droit) ; hauteur(a) = 0 si vide, sinon 1 + max(hauteur(gauche), hauteur(droit)).
2) On parcourt gauche, puis la racine, puis droite, en concaténant les listes.
3) rechercher descend à gauche si la clé est plus petite, à droite sinon ; inserer renvoie un nouveau nœud quand on atteint une feuille vide, en conservant les sous-arbres existants.
4) À gauche toutes les clés sont plus petites, à droite plus grandes : le parcours infixe visite donc les clés dans l'ordre croissant.

Partie C
1) O(log n) si l'arbre est équilibré (coût proportionnel à la hauteur), O(n) dans le pire cas.
2) Un arbre « fil » (chaque nœud n'a qu'un enfant droit) : c'est le pire cas, la recherche devient linéaire.
3) Par exemple un dictionnaire ordonné, un index de base de données, ou la recherche dans un annuaire.""",
        "sources": [
            ("Cours de Gilles Lassus — arbres", G + "T1_Structures_de_donnees/1.3_Arbres/cours/"),
            ("Exercices arbres (avec corrigés)", G + "T1_Structures_de_donnees/1.3_Arbres/exercices/"),
            ("Exercices écrits e-nsi", ENSI + "ecrit/"),
        ],
    },
    {
        "id": "d-ds1-sql",
        "title": "DS 1 — Bases de données et SQL",
        "kind": "Devoir surveillé",
        "level": "T",
        "due": "2026-10-12",
        "chapter": "c-sql",
        "duration": "1 h 30",
        "summary": "Schéma relationnel, clés, requêtes SELECT, agrégats, jointure et mise à jour.",
        "statement": """Base de données d'une médiathèque :
livre(id_livre, titre, auteur, annee, id_genre)
genre(id_genre, libelle)
emprunt(id_livre, id_adherent, date_emprunt, date_retour)
adherent(id_adherent, nom, ville)

Partie A — Modèle relationnel (6 points)
1) Identifiez les clés primaires et les clés étrangères.
2) Pourquoi le champ ville est-il dans la table adherent et non dans emprunt ?
3) Citez deux services rendus par un SGBD.

Partie B — Requêtes (10 points)
1) Titres des livres parus après 2010.
2) Nom et ville des adhérents de Tunis.
3) Nombre de livres par genre, trié du plus grand au plus petit.
4) Titres des livres empruntés par l'adhérent n° 12 (jointure).
5) Titre des livres jamais empruntés.
6) Augmenter de 1 l'année de tous les livres du genre 3.

Partie C — Sécurité (4 points)
1) Pourquoi utilise-t-on des requêtes paramétrées en Python (sqlite3) ?
2) Que se passe-t-il si l'on exécute DELETE FROM emprunt ; sans clause WHERE ?""",
        "corrige": """Partie A
1) Clés primaires : livre.id_livre, genre.id_genre, adherent.id_adherent. Clé étrangère : livre.id_genre → genre.id_genre ; les deux colonnes de emprunt forment une clé étrangère vers livre et adherent.
2) La ville dépend de l'adhérent, pas de l'emprunt : la placer dans emprunt la répéterait à chaque emprunt (redondance, risque d'incohérence).
3) Persistance des données, gestion des accès concurrents, efficacité des requêtes, sécurisation des accès (deux au choix).

Partie B
1) SELECT titre FROM livre WHERE annee > 2010;
2) SELECT nom, ville FROM adherent WHERE ville = 'Tunis';
3) SELECT id_genre, COUNT(*) AS nb FROM livre GROUP BY id_genre ORDER BY nb DESC;
4) SELECT l.titre FROM livre l JOIN emprunt e ON l.id_livre = e.id_livre WHERE e.id_adherent = 12;
5) SELECT titre FROM livre WHERE id_livre NOT IN (SELECT id_livre FROM emprunt);
6) UPDATE livre SET annee = annee + 1 WHERE id_genre = 3;

Partie C
1) Pour éviter les injections SQL : la valeur est transmise séparément de la requête, elle ne peut pas en modifier la structure.
2) Toutes les lignes de la table sont supprimées : c'est irréversible sans sauvegarde.""",
        "sources": [
            ("Cours de Gilles Lassus — langage SQL", G + "T4_Bases_de_donnees/4.2_Langage_SQL/cours/"),
            ("Exercices SQL écrits", G + "T4_Bases_de_donnees/4.2_Langage_SQL/02_exercices_ecrit/"),
            ("Annales du bac NSI (sujets SQL corrigés)", M93),
        ],
    },
    {
        "id": "d-dm2-poo",
        "title": "DM 2 — Programmation orientée objet",
        "kind": "Devoir maison",
        "level": "T",
        "due": "2026-11-09",
        "chapter": "c-poo",
        "duration": "45 min",
        "summary": "Compléter une classe, constructeur, méthodes, attributs, méthode spéciale.",
        "statement": """On modélise une bibliothèque avec deux classes : Livre et Bibliotheque.

Partie A (8 points)
1) Écrivez la classe Livre avec les attributs titre, auteur, annee et une méthode description() qui renvoie une chaîne du type « titre (auteur, annee) ».
2) Ajoutez une méthode est_recent() qui renvoie True si l'année est supérieure ou égale à 2020.
3) Instanciez deux livres et affichez leur description.

Partie B (8 points)
1) Écrivez la classe Bibliotheque avec un attribut livres, une liste vide à la construction.
2) Ajoutez ajouter(livre) et rechercher(mot) qui renvoie la liste des livres dont le titre contient mot (insensible à la casse).
3) Ajoutez la méthode spéciale __len__ pour que len(bibliotheque) renvoie le nombre de livres.

Partie C (4 points)
1) Quelle est la différence entre un attribut de classe et un attribut d'instance ?
2) Pourquoi self est-il nécessaire dans les méthodes ?""",
        "corrige": """Partie A
1) class Livre: avec __init__(self, titre, auteur, annee) qui affecte les trois attributs, et description(self) qui renvoie f'{self.titre} ({self.auteur}, {self.annee})'.
2) return self.annee >= 2020.
3) l1 = Livre('Dune', 'Herbert', 1965) ; print(l1.description()) affiche « Dune (Herbert, 1965) ».

Partie B
1) class Bibliotheque: def __init__(self): self.livres = [].
2) ajouter fait self.livres.append(livre) ; rechercher parcourt self.livres et garde ceux dont mot.lower() est dans livre.titre.lower().
3) def __len__(self): return len(self.livres).

Partie C
1) Un attribut de classe est partagé par toutes les instances ; un attribut d'instance (self.x) appartient à un objet précis.
2) self désigne l'objet sur lequel la méthode est appelée : sans lui, la méthode ne sait pas quels attributs lire ou modifier.""",
        "sources": [
            ("Cours de Gilles Lassus — POO", G + "T2_Programmation/2.1_Programmation_Orientee_Objet/cours/"),
            ("TP d'introduction à la POO", G + "T2_Programmation/2.1_Programmation_Orientee_Objet/TP/"),
            ("Pixees — programmation objet", PIX),
        ],
    },
    {
        "id": "d-ds2-graphes",
        "title": "DS 2 — Graphes et parcours",
        "kind": "Devoir surveillé",
        "level": "T",
        "due": "2026-11-23",
        "chapter": "c-graphes",
        "duration": "1 h",
        "summary": "Dictionnaire d'adjacence, BFS, DFS, distances et détection de cycle.",
        "statement": """Un réseau de routes relie six villes : A, B, C, D, E, F. Les routes existantes sont A-B, A-C, B-D, C-D, D-E, E-F (graphe non orienté).

Partie A — Représentation (6 points)
1) Donnez le dictionnaire d'adjacence du graphe.
2) Donnez sa matrice d'adjacence.
3) Le graphe est-il connexe ? Justifiez.
4) Combien d'arêtes contient-il ? Quel est le maximum possible pour 6 sommets ?

Partie B — Parcours (10 points)
1) Donnez un parcours en largeur depuis A (avec une file).
2) Donnez un parcours en profondeur depuis A (avec une pile ou en récursif).
3) Donnez les distances en nombre d'arêtes depuis A vers chaque ville.
4) Écrivez en Python la fonction parcours_largeur(g, depart) qui renvoie la liste des sommets visités.

Partie C (4 points)
1) Pourquoi le parcours en largeur donne-t-il le plus court chemin en nombre d'arêtes ?
2) Ce graphe contient-il un cycle ? Donnez-en un.""",
        "corrige": """Partie A
1) A: [B, C] ; B: [A, D] ; C: [A, D] ; D: [B, C, E] ; E: [D, F] ; F: [E].
2) Matrice 6×6 symétrique, avec des 1 en (A,B), (A,C), (B,D), (C,D), (D,E), (E,F).
3) Oui : depuis A on atteint B, C, puis D, puis E, puis F ; tous les sommets sont atteints.
4) 6 arêtes ; maximum n(n-1)/2 = 15.

Partie B
1) A, B, C, D (B et C à distance 1, D à distance 2), puis E, puis F. Un ordre possible : A, B, C, D, E, F.
2) A, B, D, C, E, F (ou A, C, D, B, E, F selon l'ordre des voisins).
3) A:0, B:1, C:1, D:2, E:3, F:4.
4) On initialise vus = [depart] et une file avec depart ; tant que la file n'est pas vide, on défile u et on enfile ses voisins non visités en les ajoutant à vus.

Partie C
1) Le BFS explore le graphe couche par couche : un sommet est atteint la première fois par un chemin de longueur minimale.
2) Oui : A-B-D-C-A est un cycle de longueur 4.""",
        "sources": [
            ("Cours de Gilles Lassus — graphes", G + "T1_Structures_de_donnees/1.4_Graphes/cours/"),
            ("TP Labyrinthe (parcours de graphe)", G + "T1_Structures_de_donnees/1.4_Graphes/TP_Labyrinthe/"),
            ("Annales du bac NSI — exercices graphes", M93),
        ],
    },
    {
        "id": "d-dm3-reseaux",
        "title": "DM 3 — Adresses IP et routage",
        "kind": "Devoir maison",
        "level": "T",
        "due": "2026-12-07",
        "chapter": "c-reseaux",
        "duration": "1 h",
        "summary": "Masques CIDR, adresse de réseau et de diffusion, tables de routage RIP et OSPF.",
        "statement": """Partie A — Adressage (8 points)
1) Pour l'adresse 192.168.10.70/26, donnez le masque en notation décimale, l'adresse du réseau et l'adresse de diffusion.
2) Combien d'adresses utilisables contient ce réseau ?
3) Deux machines 172.16.0.5/24 et 172.16.1.5/24 peuvent-elles communiquer directement (sans routeur) ? Justifiez.
4) Que fait un routeur lorsqu'il reçoit un paquet dont la destination n'est dans aucune de ses routes ?

Partie B — Routage (12 points)
Un réseau comporte 5 routeurs A, B, C, D, E. Liens : A-B (1), A-D (1), B-C (1), C-E (1), D-E (1), B-D (4).
1) En RIP, quel chemin A utilise-t-il pour joindre E ? Justifiez en nombre de sauts.
2) En OSPF avec un coût égal au nombre de sauts, même question.
3) En OSPF avec les coûts 10^8/débit, le lien B-D (100 Mbit/s) a un coût de 1 : quel chemin est choisi ?
4) Que se passe-t-il dans la table de A si le lien A-B tombe ?""",
        "corrige": """Partie A
1) /26 = 255.255.255.192 ; 70 est dans le bloc 64-127 : réseau 192.168.10.64, diffusion 192.168.10.127.
2) 2^(32-26) - 2 = 62 adresses utilisables.
3) Non : 172.16.0.0/24 et 172.16.1.0/24 sont deux réseaux différents, il faut un routeur pour passer de l'un à l'autre.
4) Il utilise sa route par défaut s'il en a une, sinon il renvoie une erreur de destination inatteignable.

Partie B
1) RIP minimise le nombre de sauts : A-D-E (2 sauts) plutôt que A-B-C-E (3 sauts).
2) Même résultat : A-D-E coûte 2, A-B-C-E coûte 3.
3) A-B-D-E : le lien B-D est rapide (coût faible), il devient intéressant face à un détour ; le chemin retenu est celui de coût total minimal.
4) A recalculé sa table : la route vers E passe alors par D ; si A n'a plus qu'une sortie, tout son trafic transite par D.""",
        "sources": [
            ("Cours — protocoles de routage", G + "T5_Architecture_materielle/5.3_Protocoles_de_routage/cours/"),
            ("Exercices — routage", G + "T5_Architecture_materielle/5.3_Protocoles_de_routage/exercices/"),
            ("Annales du bac NSI — exercices réseaux", M93),
        ],
    },
    {
        "id": "d-ds3-algo",
        "title": "DS 3 — Récursivité, diviser pour régner, programmation dynamique",
        "kind": "Devoir surveillé",
        "level": "T",
        "due": "2027-01-18",
        "chapter": "c-dp",
        "duration": "1 h 30",
        "summary": "Écrire des fonctions récursives, justifier les coûts, mémoïser et comparer les approches.",
        "statement": """Partie A — Récursivité (8 points)
1) Écrivez une fonction récursive somme(t) qui renvoie la somme des éléments d'une liste.
2) Écrivez une fonction récursive compte(x, t) qui compte les occurrences de x dans t.
3) Que se passe-t-il si l'on oublie le cas de base ? Nommez l'erreur Python obtenue.
4) Donnez le nombre d'appels de somme pour une liste de 10 éléments.

Partie B — Diviser pour régner (6 points)
1) Écrivez la fonction fusion(g, d) qui fusionne deux listes triées.
2) Écrivez tri_fusion(t) à l'aide de fusion.
3) Justifiez que tri_fusion est en O(n log n).

Partie C — Programmation dynamique (6 points)
1) Écrivez fib(n) de façon naïve, puis donnez un ordre de grandeur du nombre d'appels pour n = 30.
2) Réécrivez fib avec mémoïsation, puis en version itérative.
3) Quelle est la complexité de la version mémoïsée ? Pourquoi ?""",
        "corrige": """Partie A
1) if t == []: return 0 ; return t[0] + somme(t[1:]).
2) if t == []: return 0 ; return (1 if t[0] == x else 0) + compte(x, t[1:]).
3) La fonction s'appelle indéfiniment et Python lève RecursionError (profondeur maximale de récursion dépassée).
4) 11 appels : un par élément, plus l'appel sur la liste vide.

Partie B
1) On avance deux indices i et j, on ajoute le plus petit des deux éléments, puis on ajoute le reste de la liste non épuisée.
2) Si len(t) <= 1 on renvoie t ; sinon on coupe en deux au milieu et on renvoie fusion(tri_fusion(gauche), tri_fusion(droite)).
3) Il y a log2(n) niveaux de découpage et chaque niveau effectue O(n) comparaisons lors des fusions : O(n log n).

Partie C
1) fib(n) = fib(n-1) + fib(n-2) : le nombre d'appels est exponentiel, de l'ordre de 2^n ; pour n = 30 cela dépasse le million d'appels.
2) Mémoïsation : un dictionnaire memo, on ne calcule fib(n) que s'il n'y est pas. Version itérative : a, b = 0, 1 puis boucle n fois a, b = b, a + b.
3) O(n) : chaque valeur de 0 à n n'est calculée qu'une seule fois.""",
        "sources": [
            ("Cours — récursivité", G + "T2_Programmation/2.2_Recursivite/cours/"),
            ("Cours — diviser pour régner", G + "T3_Algorithmique/3.1_Diviser_pour_regner/cours/"),
            ("Cours — programmation dynamique", G + "T3_Algorithmique/3.2_Programmation_dynamique/cours/"),
        ],
    },
    {
        "id": "d-bacblanc-2027",
        "title": "Bac blanc — épreuve écrite (3 h 30)",
        "kind": "Bac blanc",
        "level": "T",
        "due": "2027-03-08",
        "chapter": "c-arbres",
        "duration": "3 h 30",
        "summary": "Trois exercices indépendants (6 + 6 + 8 points) sur le modèle de l'épreuve depuis 2024.",
        "statement": """Épreuve écrite de spécialité NSI, durée 3 h 30, calculatrice interdite. Trois exercices indépendants : 6, 6 et 8 points. Vous devez traiter les trois.

Exercice 1 (6 points) — Bases de données
Une association gère des adhérents et des ateliers : adherent(id_adherent, nom, ville), atelier(id_atelier, intitule, places), inscription(id_adherent, id_atelier, date_inscription).
1) Identifiez les clés primaires et étrangères.
2) Écrivez la requête qui liste les intitulés des ateliers de plus de 10 places.
3) Écrivez la requête qui donne le nombre d'inscrits par atelier, trié décroissant.
4) Écrivez la requête qui donne les noms des adhérents inscrits à l'atelier « Robotique ».
5) Pourquoi la table inscription possède-t-elle une clé primaire composée ?

Exercice 2 (6 points) — Programmation et POO
On modélise une file d'attente avec une classe File.
1) Recopiez et complétez la classe : __init__, enfiler(x), defiler(), est_vide().
2) Quelle structure de données Python utilisez-vous pour implémenter la file ? Pourquoi pas une liste avec pop(0) ?
3) Écrivez une fonction qui, étant donnée une file de nombres, renvoie la moyenne sans détruire la file.
4) Un client arrive toutes les 2 minutes et le guichet traite un client toutes les 3 minutes : que se passe-t-il ? Justifiez avec la notion de file.

Exercice 3 (8 points) — Algorithmique et arbres
On dispose d'un arbre binaire de recherche d'entiers.
1) Écrivez taille(a) et hauteur(a).
2) Écrivez parcours_infixe(a) et justifiez que le résultat est trié.
3) Écrivez rechercher(a, cle).
4) On insère les clés 5, 3, 8, 1, 4, 7, 9 : dessinez l'arbre, donnez sa hauteur et son parcours infixe.
5) Quelle est la complexité de la recherche dans le pire cas ? Donnez un exemple de clés produisant ce pire cas.""",
        "corrige": """Exercice 1
1) Clés primaires : adherent.id_adherent, atelier.id_atelier ; inscription a une clé primaire composée (id_adherent, id_atelier) et deux clés étrangères.
2) SELECT intitule FROM atelier WHERE places > 10;
3) SELECT id_atelier, COUNT(*) AS nb FROM inscription GROUP BY id_atelier ORDER BY nb DESC;
4) SELECT a.nom FROM adherent a JOIN inscription i ON a.id_adherent = i.id_adherent JOIN atelier t ON t.id_atelier = i.id_atelier WHERE t.intitule = 'Robotique';
5) Un adhérent peut s'inscrire à plusieurs ateliers et un atelier accueillir plusieurs adhérents : le couple (adhérent, atelier) identifie une inscription.

Exercice 2
1) __init__ crée une deque vide ; enfiler fait append ; defiler fait popleft ; est_vide teste la longueur nulle.
2) collections.deque : pop(0) sur une liste décale tous les éléments, coût O(n) ; popleft est en O(1).
3) On défile les éléments dans une liste temporaire, on calcule la somme, puis on réenfile les éléments dans l'ordre initial.
4) Les arrivées (1 client / 2 min) sont plus rapides que le traitement (1 client / 3 min) : la file grandit sans limite, l'attente augmente indéfiniment.

Exercice 3
1) Taille : 0 si vide, sinon 1 + taille(gauche) + taille(droit). Hauteur : 0 si vide, sinon 1 + max(hauteur(gauche), hauteur(droit)).
2) Gauche, racine, droite : comme les clés à gauche sont plus petites et celles à droite plus grandes, la liste est croissante.
3) On compare la clé au nœud, on descend à gauche si elle est plus petite, à droite sinon, et on renvoie False sur une feuille vide.
4) 5 à la racine, 3 et 8 en dessous, 1 et 4 sous 3, 7 et 9 sous 8 ; hauteur 3 ; infixe 1, 3, 4, 5, 7, 8, 9.
5) O(n) dans le pire cas : insérer 1, 2, 3, 4, 5 dans cet ordre construit un arbre fil.""",
        "sources": [
            ("Éduscol — annales des épreuves du bac", "https://eduscol.education.gouv.fr/5199/annales-des-epreuves-du-baccalaureat-des-voies-generale-et-technologique"),
            ("Math93 — annales NSI corrigées", M93),
            ("Cours de Gilles Lassus (programme de Terminale)", G),
        ],
    },
    {
        "id": "d-eval-diagnostic",
        "title": "Évaluation diagnostique de rentrée",
        "kind": "Évaluation",
        "level": "T",
        "due": "2026-09-14",
        "chapter": "c-dict",
        "duration": "30 min",
        "summary": "Prérequis de Première : listes, dictionnaires, fonctions, complexité intuitive.",
        "statement": """Cette évaluation ne compte pas : elle sert à repérer les notions de Première à revoir.

1) Que vaut len([1, 2, 3]) ? Et [1, 2, 3][1] ?
2) Écrivez une fonction qui renvoie la moyenne d'une liste de notes.
3) Qu'est-ce qu'un dictionnaire ? Donnez un exemple associant trois élèves à leurs notes.
4) Écrivez le code qui compte les occurrences de chaque lettre d'un mot dans un dictionnaire.
5) Qu'est-ce qu'une boucle bornée ? une boucle non bornée ? Donnez un exemple de chaque.
6) Classez ces opérations de la plus rapide à la plus lente : accès à t[3], recherche d'une valeur dans une liste non triée, accès à d['cle'].
7) Lisez un fichier CSV de deux colonnes nom,note et affichez les élèves ayant plus de 15.""",
        "corrige": """1) 3 et 2.
2) somme(notes) / len(notes), avec un test si la liste est vide.
3) Un dictionnaire associe des clés à des valeurs : {'Ada': 18, 'Alan': 16, 'Grace': 17}.
4) d = {} ; for c in mot: d[c] = d.get(c, 0) + 1.
5) Boucle bornée : for k in range(10). Boucle non bornée : while condition, dont on ne connaît pas le nombre d'itérations à l'avance.
6) t[3] et d['cle'] sont en O(1), la recherche dans une liste non triée est en O(n) : les deux accès sont les plus rapides.
7) Ouvrir le fichier avec open, parcourir les lignes, séparer les colonnes et tester la note convertie en entier.""",
        "sources": [
            ("Cours de Gilles Lassus — dictionnaires (Première/Terminale)", G + "T1_Structures_de_donnees/1.2_Dictionnaires/cours/"),
            ("Pixees — Première NSI", PIX),
            ("Programme officiel de NSI, BO spécial n°8 du 25 juillet 2019", "https://eduscol.education.gouv.fr/5199/annales-des-epreuves-du-baccalaureat-des-voies-generale-et-technologique"),
        ],
    },
]
