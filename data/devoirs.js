/* Devoirs et notes — généré par tools/build-devoirs.py
   (source : tools/devoirs-content.py). Sujets rédigés pour ce site à partir
   du programme officiel et des ressources Glassus, Pixees, e-nsi, Math93 et
   Éduscol. Dernière génération : 11/12/2026. */
window.DEVOIRS_DATA = [
 {
  "id": "d-dm1-arbres",
  "title": "DM 1 — Arbres binaires de recherche",
  "kind": "Devoir maison",
  "level": "T",
  "due": "2026-09-28",
  "chapter": "c-arbres",
  "duration": "1 h",
  "summary": "Construire un ABR, calculer taille et hauteur, parcours infixe, recherche et insertion.",
  "statement": "Le sujet reprend la progression du chapitre « Arbres binaires » : on travaille sur des arbres de nombres entiers représentés par des objets (classe Noeud, feuilles vides).\n\nPartie A — Lecture d'un arbre (4 points)\nOn insère dans cet ordre les clés 40, 20, 60, 10, 30, 50, 70.\n1) Dessinez l'arbre obtenu.\n2) Donnez sa taille, sa hauteur, la liste de ses feuilles.\n3) Donnez le parcours infixe, puis le parcours en largeur.\n\nPartie B — Programmation (10 points)\n1) Écrivez taille(a) et hauteur(a) en récursif.\n2) Écrivez parcours_infixe(a) qui renvoie la liste des valeurs dans l'ordre croissant.\n3) Écrivez rechercher(a, cle) puis inserer(a, cle) en respectant la propriété d'ABR.\n4) Justifiez en une phrase pourquoi le parcours infixe d'un ABR est trié.\n\nPartie C — Question de cours (6 points)\n1) Quelle est la complexité d'une recherche dans un ABR équilibré ? dans le pire cas ?\n2) Qu'obtient-on si l'on insère les clés 10, 20, 30, 40, 50 dans cet ordre ? Comment appelle-t-on cet arbre ?\n3) Citez une situation concrète où l'on utilise un arbre binaire de recherche.",
  "corrige": "Partie A\n1) 40 à la racine ; 20 et 60 en dessous ; 10 et 30 sous 20 ; 50 et 70 sous 60.\n2) Taille = 7, hauteur = 3, feuilles = 10, 30, 50, 70.\n3) Infixe : 10, 20, 30, 40, 50, 60, 70. Largeur : 40, 20, 60, 10, 30, 50, 70.\n\nPartie B\n1) taille(a) = 0 si l'arbre est vide, sinon 1 + taille(gauche) + taille(droit) ; hauteur(a) = 0 si vide, sinon 1 + max(hauteur(gauche), hauteur(droit)).\n2) On parcourt gauche, puis la racine, puis droite, en concaténant les listes.\n3) rechercher descend à gauche si la clé est plus petite, à droite sinon ; inserer renvoie un nouveau nœud quand on atteint une feuille vide, en conservant les sous-arbres existants.\n4) À gauche toutes les clés sont plus petites, à droite plus grandes : le parcours infixe visite donc les clés dans l'ordre croissant.\n\nPartie C\n1) O(log n) si l'arbre est équilibré (coût proportionnel à la hauteur), O(n) dans le pire cas.\n2) Un arbre « fil » (chaque nœud n'a qu'un enfant droit) : c'est le pire cas, la recherche devient linéaire.\n3) Par exemple un dictionnaire ordonné, un index de base de données, ou la recherche dans un annuaire.",
  "sources": [
   [
    "Cours de Gilles Lassus — arbres",
    "https://glassus.github.io/terminale_nsi/T1_Structures_de_donnees/1.3_Arbres/cours/"
   ],
   [
    "Exercices arbres (avec corrigés)",
    "https://glassus.github.io/terminale_nsi/T1_Structures_de_donnees/1.3_Arbres/exercices/"
   ],
   [
    "Exercices écrits e-nsi",
    "https://e-nsi.forge.aeif.fr/ecrit/"
   ]
  ]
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
  "statement": "Base de données d'une médiathèque :\nlivre(id_livre, titre, auteur, annee, id_genre)\ngenre(id_genre, libelle)\nemprunt(id_livre, id_adherent, date_emprunt, date_retour)\nadherent(id_adherent, nom, ville)\n\nPartie A — Modèle relationnel (6 points)\n1) Identifiez les clés primaires et les clés étrangères.\n2) Pourquoi le champ ville est-il dans la table adherent et non dans emprunt ?\n3) Citez deux services rendus par un SGBD.\n\nPartie B — Requêtes (10 points)\n1) Titres des livres parus après 2010.\n2) Nom et ville des adhérents de Tunis.\n3) Nombre de livres par genre, trié du plus grand au plus petit.\n4) Titres des livres empruntés par l'adhérent n° 12 (jointure).\n5) Titre des livres jamais empruntés.\n6) Augmenter de 1 l'année de tous les livres du genre 3.\n\nPartie C — Sécurité (4 points)\n1) Pourquoi utilise-t-on des requêtes paramétrées en Python (sqlite3) ?\n2) Que se passe-t-il si l'on exécute DELETE FROM emprunt ; sans clause WHERE ?",
  "corrige": "Partie A\n1) Clés primaires : livre.id_livre, genre.id_genre, adherent.id_adherent. Clé étrangère : livre.id_genre → genre.id_genre ; les deux colonnes de emprunt forment une clé étrangère vers livre et adherent.\n2) La ville dépend de l'adhérent, pas de l'emprunt : la placer dans emprunt la répéterait à chaque emprunt (redondance, risque d'incohérence).\n3) Persistance des données, gestion des accès concurrents, efficacité des requêtes, sécurisation des accès (deux au choix).\n\nPartie B\n1) SELECT titre FROM livre WHERE annee > 2010;\n2) SELECT nom, ville FROM adherent WHERE ville = 'Tunis';\n3) SELECT id_genre, COUNT(*) AS nb FROM livre GROUP BY id_genre ORDER BY nb DESC;\n4) SELECT l.titre FROM livre l JOIN emprunt e ON l.id_livre = e.id_livre WHERE e.id_adherent = 12;\n5) SELECT titre FROM livre WHERE id_livre NOT IN (SELECT id_livre FROM emprunt);\n6) UPDATE livre SET annee = annee + 1 WHERE id_genre = 3;\n\nPartie C\n1) Pour éviter les injections SQL : la valeur est transmise séparément de la requête, elle ne peut pas en modifier la structure.\n2) Toutes les lignes de la table sont supprimées : c'est irréversible sans sauvegarde.",
  "sources": [
   [
    "Cours de Gilles Lassus — langage SQL",
    "https://glassus.github.io/terminale_nsi/T4_Bases_de_donnees/4.2_Langage_SQL/cours/"
   ],
   [
    "Exercices SQL écrits",
    "https://glassus.github.io/terminale_nsi/T4_Bases_de_donnees/4.2_Langage_SQL/02_exercices_ecrit/"
   ],
   [
    "Annales du bac NSI (sujets SQL corrigés)",
    "https://math93.com/index.php/annales-du-bac/annales-spe-nsi/"
   ]
  ]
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
  "statement": "On modélise une bibliothèque avec deux classes : Livre et Bibliotheque.\n\nPartie A (8 points)\n1) Écrivez la classe Livre avec les attributs titre, auteur, annee et une méthode description() qui renvoie une chaîne du type « titre (auteur, annee) ».\n2) Ajoutez une méthode est_recent() qui renvoie True si l'année est supérieure ou égale à 2020.\n3) Instanciez deux livres et affichez leur description.\n\nPartie B (8 points)\n1) Écrivez la classe Bibliotheque avec un attribut livres, une liste vide à la construction.\n2) Ajoutez ajouter(livre) et rechercher(mot) qui renvoie la liste des livres dont le titre contient mot (insensible à la casse).\n3) Ajoutez la méthode spéciale __len__ pour que len(bibliotheque) renvoie le nombre de livres.\n\nPartie C (4 points)\n1) Quelle est la différence entre un attribut de classe et un attribut d'instance ?\n2) Pourquoi self est-il nécessaire dans les méthodes ?",
  "corrige": "Partie A\n1) class Livre: avec __init__(self, titre, auteur, annee) qui affecte les trois attributs, et description(self) qui renvoie f'{self.titre} ({self.auteur}, {self.annee})'.\n2) return self.annee >= 2020.\n3) l1 = Livre('Dune', 'Herbert', 1965) ; print(l1.description()) affiche « Dune (Herbert, 1965) ».\n\nPartie B\n1) class Bibliotheque: def __init__(self): self.livres = [].\n2) ajouter fait self.livres.append(livre) ; rechercher parcourt self.livres et garde ceux dont mot.lower() est dans livre.titre.lower().\n3) def __len__(self): return len(self.livres).\n\nPartie C\n1) Un attribut de classe est partagé par toutes les instances ; un attribut d'instance (self.x) appartient à un objet précis.\n2) self désigne l'objet sur lequel la méthode est appelée : sans lui, la méthode ne sait pas quels attributs lire ou modifier.",
  "sources": [
   [
    "Cours de Gilles Lassus — POO",
    "https://glassus.github.io/terminale_nsi/T2_Programmation/2.1_Programmation_Orientee_Objet/cours/"
   ],
   [
    "TP d'introduction à la POO",
    "https://glassus.github.io/terminale_nsi/T2_Programmation/2.1_Programmation_Orientee_Objet/TP/"
   ],
   [
    "Pixees — programmation objet",
    "https://pixees.fr/informatiquelycee/term/"
   ]
  ]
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
  "statement": "Un réseau de routes relie six villes : A, B, C, D, E, F. Les routes existantes sont A-B, A-C, B-D, C-D, D-E, E-F (graphe non orienté).\n\nPartie A — Représentation (6 points)\n1) Donnez le dictionnaire d'adjacence du graphe.\n2) Donnez sa matrice d'adjacence.\n3) Le graphe est-il connexe ? Justifiez.\n4) Combien d'arêtes contient-il ? Quel est le maximum possible pour 6 sommets ?\n\nPartie B — Parcours (10 points)\n1) Donnez un parcours en largeur depuis A (avec une file).\n2) Donnez un parcours en profondeur depuis A (avec une pile ou en récursif).\n3) Donnez les distances en nombre d'arêtes depuis A vers chaque ville.\n4) Écrivez en Python la fonction parcours_largeur(g, depart) qui renvoie la liste des sommets visités.\n\nPartie C (4 points)\n1) Pourquoi le parcours en largeur donne-t-il le plus court chemin en nombre d'arêtes ?\n2) Ce graphe contient-il un cycle ? Donnez-en un.",
  "corrige": "Partie A\n1) A: [B, C] ; B: [A, D] ; C: [A, D] ; D: [B, C, E] ; E: [D, F] ; F: [E].\n2) Matrice 6×6 symétrique, avec des 1 en (A,B), (A,C), (B,D), (C,D), (D,E), (E,F).\n3) Oui : depuis A on atteint B, C, puis D, puis E, puis F ; tous les sommets sont atteints.\n4) 6 arêtes ; maximum n(n-1)/2 = 15.\n\nPartie B\n1) A, B, C, D (B et C à distance 1, D à distance 2), puis E, puis F. Un ordre possible : A, B, C, D, E, F.\n2) A, B, D, C, E, F (ou A, C, D, B, E, F selon l'ordre des voisins).\n3) A:0, B:1, C:1, D:2, E:3, F:4.\n4) On initialise vus = [depart] et une file avec depart ; tant que la file n'est pas vide, on défile u et on enfile ses voisins non visités en les ajoutant à vus.\n\nPartie C\n1) Le BFS explore le graphe couche par couche : un sommet est atteint la première fois par un chemin de longueur minimale.\n2) Oui : A-B-D-C-A est un cycle de longueur 4.",
  "sources": [
   [
    "Cours de Gilles Lassus — graphes",
    "https://glassus.github.io/terminale_nsi/T1_Structures_de_donnees/1.4_Graphes/cours/"
   ],
   [
    "TP Labyrinthe (parcours de graphe)",
    "https://glassus.github.io/terminale_nsi/T1_Structures_de_donnees/1.4_Graphes/TP_Labyrinthe/"
   ],
   [
    "Annales du bac NSI — exercices graphes",
    "https://math93.com/index.php/annales-du-bac/annales-spe-nsi/"
   ]
  ]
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
  "statement": "Partie A — Adressage (8 points)\n1) Pour l'adresse 192.168.10.70/26, donnez le masque en notation décimale, l'adresse du réseau et l'adresse de diffusion.\n2) Combien d'adresses utilisables contient ce réseau ?\n3) Deux machines 172.16.0.5/24 et 172.16.1.5/24 peuvent-elles communiquer directement (sans routeur) ? Justifiez.\n4) Que fait un routeur lorsqu'il reçoit un paquet dont la destination n'est dans aucune de ses routes ?\n\nPartie B — Routage (12 points)\nUn réseau comporte 5 routeurs A, B, C, D, E. Liens : A-B (1), A-D (1), B-C (1), C-E (1), D-E (1), B-D (4).\n1) En RIP, quel chemin A utilise-t-il pour joindre E ? Justifiez en nombre de sauts.\n2) En OSPF avec un coût égal au nombre de sauts, même question.\n3) En OSPF avec les coûts 10^8/débit, le lien B-D (100 Mbit/s) a un coût de 1 : quel chemin est choisi ?\n4) Que se passe-t-il dans la table de A si le lien A-B tombe ?",
  "corrige": "Partie A\n1) /26 = 255.255.255.192 ; 70 est dans le bloc 64-127 : réseau 192.168.10.64, diffusion 192.168.10.127.\n2) 2^(32-26) - 2 = 62 adresses utilisables.\n3) Non : 172.16.0.0/24 et 172.16.1.0/24 sont deux réseaux différents, il faut un routeur pour passer de l'un à l'autre.\n4) Il utilise sa route par défaut s'il en a une, sinon il renvoie une erreur de destination inatteignable.\n\nPartie B\n1) RIP minimise le nombre de sauts : A-D-E (2 sauts) plutôt que A-B-C-E (3 sauts).\n2) Même résultat : A-D-E coûte 2, A-B-C-E coûte 3.\n3) A-B-D-E : le lien B-D est rapide (coût faible), il devient intéressant face à un détour ; le chemin retenu est celui de coût total minimal.\n4) A recalculé sa table : la route vers E passe alors par D ; si A n'a plus qu'une sortie, tout son trafic transite par D.",
  "sources": [
   [
    "Cours — protocoles de routage",
    "https://glassus.github.io/terminale_nsi/T5_Architecture_materielle/5.3_Protocoles_de_routage/cours/"
   ],
   [
    "Exercices — routage",
    "https://glassus.github.io/terminale_nsi/T5_Architecture_materielle/5.3_Protocoles_de_routage/exercices/"
   ],
   [
    "Annales du bac NSI — exercices réseaux",
    "https://math93.com/index.php/annales-du-bac/annales-spe-nsi/"
   ]
  ]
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
  "statement": "Partie A — Récursivité (8 points)\n1) Écrivez une fonction récursive somme(t) qui renvoie la somme des éléments d'une liste.\n2) Écrivez une fonction récursive compte(x, t) qui compte les occurrences de x dans t.\n3) Que se passe-t-il si l'on oublie le cas de base ? Nommez l'erreur Python obtenue.\n4) Donnez le nombre d'appels de somme pour une liste de 10 éléments.\n\nPartie B — Diviser pour régner (6 points)\n1) Écrivez la fonction fusion(g, d) qui fusionne deux listes triées.\n2) Écrivez tri_fusion(t) à l'aide de fusion.\n3) Justifiez que tri_fusion est en O(n log n).\n\nPartie C — Programmation dynamique (6 points)\n1) Écrivez fib(n) de façon naïve, puis donnez un ordre de grandeur du nombre d'appels pour n = 30.\n2) Réécrivez fib avec mémoïsation, puis en version itérative.\n3) Quelle est la complexité de la version mémoïsée ? Pourquoi ?",
  "corrige": "Partie A\n1) if t == []: return 0 ; return t[0] + somme(t[1:]).\n2) if t == []: return 0 ; return (1 if t[0] == x else 0) + compte(x, t[1:]).\n3) La fonction s'appelle indéfiniment et Python lève RecursionError (profondeur maximale de récursion dépassée).\n4) 11 appels : un par élément, plus l'appel sur la liste vide.\n\nPartie B\n1) On avance deux indices i et j, on ajoute le plus petit des deux éléments, puis on ajoute le reste de la liste non épuisée.\n2) Si len(t) <= 1 on renvoie t ; sinon on coupe en deux au milieu et on renvoie fusion(tri_fusion(gauche), tri_fusion(droite)).\n3) Il y a log2(n) niveaux de découpage et chaque niveau effectue O(n) comparaisons lors des fusions : O(n log n).\n\nPartie C\n1) fib(n) = fib(n-1) + fib(n-2) : le nombre d'appels est exponentiel, de l'ordre de 2^n ; pour n = 30 cela dépasse le million d'appels.\n2) Mémoïsation : un dictionnaire memo, on ne calcule fib(n) que s'il n'y est pas. Version itérative : a, b = 0, 1 puis boucle n fois a, b = b, a + b.\n3) O(n) : chaque valeur de 0 à n n'est calculée qu'une seule fois.",
  "sources": [
   [
    "Cours — récursivité",
    "https://glassus.github.io/terminale_nsi/T2_Programmation/2.2_Recursivite/cours/"
   ],
   [
    "Cours — diviser pour régner",
    "https://glassus.github.io/terminale_nsi/T3_Algorithmique/3.1_Diviser_pour_regner/cours/"
   ],
   [
    "Cours — programmation dynamique",
    "https://glassus.github.io/terminale_nsi/T3_Algorithmique/3.2_Programmation_dynamique/cours/"
   ]
  ]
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
  "statement": "Épreuve écrite de spécialité NSI, durée 3 h 30, calculatrice interdite. Trois exercices indépendants : 6, 6 et 8 points. Vous devez traiter les trois.\n\nExercice 1 (6 points) — Bases de données\nUne association gère des adhérents et des ateliers : adherent(id_adherent, nom, ville), atelier(id_atelier, intitule, places), inscription(id_adherent, id_atelier, date_inscription).\n1) Identifiez les clés primaires et étrangères.\n2) Écrivez la requête qui liste les intitulés des ateliers de plus de 10 places.\n3) Écrivez la requête qui donne le nombre d'inscrits par atelier, trié décroissant.\n4) Écrivez la requête qui donne les noms des adhérents inscrits à l'atelier « Robotique ».\n5) Pourquoi la table inscription possède-t-elle une clé primaire composée ?\n\nExercice 2 (6 points) — Programmation et POO\nOn modélise une file d'attente avec une classe File.\n1) Recopiez et complétez la classe : __init__, enfiler(x), defiler(), est_vide().\n2) Quelle structure de données Python utilisez-vous pour implémenter la file ? Pourquoi pas une liste avec pop(0) ?\n3) Écrivez une fonction qui, étant donnée une file de nombres, renvoie la moyenne sans détruire la file.\n4) Un client arrive toutes les 2 minutes et le guichet traite un client toutes les 3 minutes : que se passe-t-il ? Justifiez avec la notion de file.\n\nExercice 3 (8 points) — Algorithmique et arbres\nOn dispose d'un arbre binaire de recherche d'entiers.\n1) Écrivez taille(a) et hauteur(a).\n2) Écrivez parcours_infixe(a) et justifiez que le résultat est trié.\n3) Écrivez rechercher(a, cle).\n4) On insère les clés 5, 3, 8, 1, 4, 7, 9 : dessinez l'arbre, donnez sa hauteur et son parcours infixe.\n5) Quelle est la complexité de la recherche dans le pire cas ? Donnez un exemple de clés produisant ce pire cas.",
  "corrige": "Exercice 1\n1) Clés primaires : adherent.id_adherent, atelier.id_atelier ; inscription a une clé primaire composée (id_adherent, id_atelier) et deux clés étrangères.\n2) SELECT intitule FROM atelier WHERE places > 10;\n3) SELECT id_atelier, COUNT(*) AS nb FROM inscription GROUP BY id_atelier ORDER BY nb DESC;\n4) SELECT a.nom FROM adherent a JOIN inscription i ON a.id_adherent = i.id_adherent JOIN atelier t ON t.id_atelier = i.id_atelier WHERE t.intitule = 'Robotique';\n5) Un adhérent peut s'inscrire à plusieurs ateliers et un atelier accueillir plusieurs adhérents : le couple (adhérent, atelier) identifie une inscription.\n\nExercice 2\n1) __init__ crée une deque vide ; enfiler fait append ; defiler fait popleft ; est_vide teste la longueur nulle.\n2) collections.deque : pop(0) sur une liste décale tous les éléments, coût O(n) ; popleft est en O(1).\n3) On défile les éléments dans une liste temporaire, on calcule la somme, puis on réenfile les éléments dans l'ordre initial.\n4) Les arrivées (1 client / 2 min) sont plus rapides que le traitement (1 client / 3 min) : la file grandit sans limite, l'attente augmente indéfiniment.\n\nExercice 3\n1) Taille : 0 si vide, sinon 1 + taille(gauche) + taille(droit). Hauteur : 0 si vide, sinon 1 + max(hauteur(gauche), hauteur(droit)).\n2) Gauche, racine, droite : comme les clés à gauche sont plus petites et celles à droite plus grandes, la liste est croissante.\n3) On compare la clé au nœud, on descend à gauche si elle est plus petite, à droite sinon, et on renvoie False sur une feuille vide.\n4) 5 à la racine, 3 et 8 en dessous, 1 et 4 sous 3, 7 et 9 sous 8 ; hauteur 3 ; infixe 1, 3, 4, 5, 7, 8, 9.\n5) O(n) dans le pire cas : insérer 1, 2, 3, 4, 5 dans cet ordre construit un arbre fil.",
  "sources": [
   [
    "Éduscol — annales des épreuves du bac",
    "https://eduscol.education.gouv.fr/5199/annales-des-epreuves-du-baccalaureat-des-voies-generale-et-technologique"
   ],
   [
    "Math93 — annales NSI corrigées",
    "https://math93.com/index.php/annales-du-bac/annales-spe-nsi/"
   ],
   [
    "Cours de Gilles Lassus (programme de Terminale)",
    "https://glassus.github.io/terminale_nsi/"
   ]
  ]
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
  "statement": "Cette évaluation ne compte pas : elle sert à repérer les notions de Première à revoir.\n\n1) Que vaut len([1, 2, 3]) ? Et [1, 2, 3][1] ?\n2) Écrivez une fonction qui renvoie la moyenne d'une liste de notes.\n3) Qu'est-ce qu'un dictionnaire ? Donnez un exemple associant trois élèves à leurs notes.\n4) Écrivez le code qui compte les occurrences de chaque lettre d'un mot dans un dictionnaire.\n5) Qu'est-ce qu'une boucle bornée ? une boucle non bornée ? Donnez un exemple de chaque.\n6) Classez ces opérations de la plus rapide à la plus lente : accès à t[3], recherche d'une valeur dans une liste non triée, accès à d['cle'].\n7) Lisez un fichier CSV de deux colonnes nom,note et affichez les élèves ayant plus de 15.",
  "corrige": "1) 3 et 2.\n2) somme(notes) / len(notes), avec un test si la liste est vide.\n3) Un dictionnaire associe des clés à des valeurs : {'Ada': 18, 'Alan': 16, 'Grace': 17}.\n4) d = {} ; for c in mot: d[c] = d.get(c, 0) + 1.\n5) Boucle bornée : for k in range(10). Boucle non bornée : while condition, dont on ne connaît pas le nombre d'itérations à l'avance.\n6) t[3] et d['cle'] sont en O(1), la recherche dans une liste non triée est en O(n) : les deux accès sont les plus rapides.\n7) Ouvrir le fichier avec open, parcourir les lignes, séparer les colonnes et tester la note convertie en entier.",
  "sources": [
   [
    "Cours de Gilles Lassus — dictionnaires (Première/Terminale)",
    "https://glassus.github.io/terminale_nsi/T1_Structures_de_donnees/1.2_Dictionnaires/cours/"
   ],
   [
    "Pixees — Première NSI",
    "https://pixees.fr/informatiquelycee/term/"
   ],
   [
    "Programme officiel de NSI, BO spécial n°8 du 25 juillet 2019",
    "https://eduscol.education.gouv.fr/5199/annales-des-epreuves-du-baccalaureat-des-voies-generale-et-technologique"
   ]
  ]
 }
];
