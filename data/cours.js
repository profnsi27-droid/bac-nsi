/* Cours NSI — généré par tools/build-cours.py (source : tools/cours-content.py).
   Rédigé d'après le programme officiel et les ressources Glassus, Pixees,
   e-nsi et Math93. Dernière génération : 11/12/2026. */
window.COURS_DATA = [
 {
  "id": "c-arbres",
  "title": "Arbres binaires et arbres binaires de recherche",
  "level": "T",
  "theme": "Structures de données",
  "summary": "Vocabulaire, taille et hauteur, parcours préfixe/infixe/suffixe/largeur, ABR : recherche et insertion.",
  "sources": [
   [
    "Cours de Gilles Lassus — Arbres",
    "https://glassus.github.io/terminale_nsi/T1_Structures_de_donnees/1.3_Arbres/cours/"
   ],
   [
    "Exercices — Arbres",
    "https://glassus.github.io/terminale_nsi/T1_Structures_de_donnees/1.3_Arbres/exercices/"
   ],
   [
    "Pixees — arbres binaires",
    "https://pixees.fr/informatiquelycee/term/arbres/"
   ]
  ],
  "content": "Arbres binaires et arbres binaires de recherche\nUn arbre est une structure hiérarchique : chaque élément (nœud) peut avoir des sous-arbres. Un arbre binaire a au plus deux enfants, appelés sous-arbre gauche et sous-arbre droit. C'est la structure qui tombe le plus souvent au bac, souvent mêlée à la POO et à la récursivité.\n\nPARTIE 1. VOCABULAIRE ET MESURES\n1. LE VOCABULAIRE À CONNAÎTRE\n- racine : le nœud de départ, sans parent ;\n- feuille : un nœud sans enfant ;\n- nœud interne : un nœud qui a au moins un enfant ;\n- taille : le nombre de nœuds de l'arbre ;\n- hauteur : le nombre maximal de nœuds entre la racine et une feuille (un arbre vide a pour hauteur 0) ;\n- profondeur d'un nœud : la distance entre la racine et ce nœud, la racine étant à la profondeur 0 ;\n- sous-arbre : l'arbre formé par un nœud et tous ses descendants.\n1. RETENIR\n- Taille et hauteur se calculent récursivement : taille = 1 + taille(gauche) + taille(droit).\n- Pour un arbre binaire quelconque, la hauteur est au plus égale à la taille.\n- Un arbre binaire est « complet » quand tous les niveaux sont remplis sauf éventuellement le dernier, rempli de gauche à droite. Pour un arbre de hauteur h (en nombre de nœuds), la taille maximale est 2^h - 1.\n2. REPRÉSENTATION EN PYTHON (POO)\nC'est la représentation demandée au bac : deux classes, l'une pour les nœuds, l'autre pour les feuilles vides (ou un attribut None). Le schéma ci-dessous montre un ABR construit en insérant 40, 20, 60, 10, 30, 50, 70.\n[[schema:arbre]]\nclass Noeud:\n  def __init__(self, valeur, gauche, droit):\n      self.valeur = valeur\n      self.gauche = gauche\n      self.droit = droit\n\nclass Vide:\n  def __init__(self):\n      pass\n\narbre = Noeud(5, Noeud(3, Vide(), Vide()), Noeud(8, Vide(), Vide()))\n3. TAILLE ET HAUTEUR\ndef taille(a):\n  if isinstance(a, Vide):\n      return 0\n  return 1 + taille(a.gauche) + taille(a.droit)\n\ndef hauteur(a):\n  if isinstance(a, Vide):\n      return 0\n  return 1 + max(hauteur(a.gauche), hauteur(a.droit))\nPARTIE 2. PARCOURS D'UN ARBRE\n1. LES QUATRE PARCOURS\n- préfixe : nœud, puis sous-arbre gauche, puis sous-arbre droit ;\n- infixe : sous-arbre gauche, puis nœud, puis sous-arbre droit ;\n- suffixe : sous-arbre gauche, puis sous-arbre droit, puis nœud ;\n- en largeur (BFS) : niveau par niveau, avec une file.\ndef parcours_prefixe(a):\n  if isinstance(a, Vide):\n      return []\n  return [a.valeur] + parcours_prefixe(a.gauche) + parcours_prefixe(a.droit)\n2. RETENIR\n- Le parcours infixe d'un arbre binaire de recherche donne les valeurs dans l'ordre croissant : c'est le test classique du bac.\n- Les parcours en profondeur sont naturels de façon récursive ; le parcours en largeur utilise une file (FIFO), pas une pile.\n3. PARCOURS EN LARGEUR AVEC UNE FILE\nfrom collections import deque\n\ndef parcours_largeur(a):\n  valeurs, file = [], deque([a])\n  while file:\n      n = file.popleft()\n      if not isinstance(n, Vide):\n          valeurs.append(n.valeur)\n          file.append(n.gauche)\n          file.append(n.droit)\n  return valeurs\nPARTIE 3. ARBRES BINAIRES DE RECHERCHE\n1. LA PROPRIÉTÉ\nDans un arbre binaire de recherche (ABR), toutes les valeurs du sous-arbre gauche sont inférieures à la valeur du nœud, et toutes celles du sous-arbre droit sont supérieures. On peut alors chercher en descendant, sans visiter tout l'arbre.\n2. RECHERCHER UNE CLÉ\ndef rechercher(a, cle):\n  if isinstance(a, Vide):\n      return False\n  if cle == a.valeur:\n      return True\n  if cle < a.valeur:\n      return rechercher(a.gauche, cle)\n  return rechercher(a.droit, cle)\n3. INSÉRER UNE CLÉ\ndef inserer(a, cle):\n  if isinstance(a, Vide):\n      return Noeud(cle, Vide(), Vide())\n  if cle < a.valeur:\n      return Noeud(a.valeur, inserer(a.gauche, cle), a.droit)\n  if cle > a.valeur:\n      return Noeud(a.valeur, a.gauche, inserer(a.droit, cle))\n  return a   # clé déjà présente : on ne fait rien\n4. RETENIR\n- Le coût d'une recherche dans un ABR est proportionnel à sa hauteur : de l'ordre de log(n) si l'arbre est équilibré, mais n dans le pire cas (arbre « fil »).\n- Insérer des valeurs déjà triées construit un arbre fil, le pire cas : c'est une question fréquente.\n- Supprimer une clé est plus délicat : si le nœud a deux enfants, on le remplace par le maximum du sous-arbre gauche (ou le minimum du sous-arbre droit).\n5. MINIMUM ET MAXIMUM\ndef minimum(a):\n  if isinstance(a.gauche, Vide):\n      return a.valeur\n  return minimum(a.gauche)\nPour vous entraîner : écrivez taille(), hauteur(), les trois parcours en profondeur et une fonction qui vérifie qu'un arbre est bien un ABR. Puis faites les exercices du site et les annales dont l'exercice porte sur les arbres."
 },
 {
  "id": "c-graphes",
  "title": "Graphes : représentation et parcours",
  "level": "T",
  "theme": "Structures de données",
  "summary": "Sommets, arêtes, orientation, dictionnaire d'adjacence, parcours en largeur et en profondeur, chemins.",
  "sources": [
   [
    "Cours de Gilles Lassus — Graphes",
    "https://glassus.github.io/terminale_nsi/T1_Structures_de_donnees/1.4_Graphes/cours/"
   ],
   [
    "TP Labyrinthe (graphes)",
    "https://glassus.github.io/terminale_nsi/T1_Structures_de_donnees/1.4_Graphes/TP_Labyrinthe/"
   ],
   [
    "Pixees — graphes",
    "https://pixees.fr/informatiquelycee/term/graphes/"
   ]
  ],
  "content": "Graphes : représentation et parcours\nUn graphe modélise des relations entre objets : un réseau social, un réseau routier, les coups possibles dans un jeu. Savoir le représenter et le parcourir est indispensable : c'est l'exercice le plus fréquent des sujets récents.\n\nPARTIE 1. VOCABULAIRE ET REPRÉSENTATIONS\n1. LE VOCABULAIRE\n- sommet : un objet du graphe (une ville, une personne, une case) ;\n- arête : un lien entre deux sommets, éventuellement valuée par une distance ou un coût ;\n- graphe orienté : les liens ont un sens (arcs) ; non orienté : les liens sont symétriques ;\n- voisins d'un sommet : les sommets reliés à lui par une arête ;\n- chemin : une suite de sommets reliés ; sa longueur est le nombre d'arêtes ;\n- cycle : un chemin qui revient à son point de départ.\n1. RETENIR\n- Dans un graphe non orienté à n sommets, il y a au plus n(n-1)/2 arêtes.\n- Un graphe est connexe si on peut aller de tout sommet à tout autre sommet.\n2. LE DICTIONNAIRE D'ADJACENCE\nC'est la représentation à connaître par cœur : chaque clé est un sommet, chaque valeur la liste de ses voisins.\n[[schema:graphe4]]\ng = {\n  'A': ['B', 'C'],\n  'B': ['A', 'D'],\n  'C': ['A', 'D'],\n  'D': ['B', 'C']\n}\n3. AUTRES REPRÉSENTATIONS\n- matrice d'adjacence : un tableau n × n de 0 et de 1. Rapide pour tester l'existence d'une arête, coûteux en mémoire ;\n- liste d'arêtes : une liste de couples (u, v). Compacte mais lente pour trouver les voisins.\nPARTIE 2. PARCOURS\n1. PARCOURS EN LARGEUR (BFS)\nOn explore le graphe par couches de distance croissante : tous les sommets à distance 1, puis 2, etc. On utilise une file.\nfrom collections import deque\n\ndef parcours_largeur(g, depart):\n  vus = [depart]\n  file = deque([depart])\n  while file:\n      u = file.popleft()\n      for v in g[u]:\n          if v not in vus:\n              vus.append(v)\n              file.append(v)\n  return vus\n2. PARCOURS EN PROFONDEUR (DFS)\nOn explore le plus loin possible avant de revenir en arrière : c'est une pile (ou la récursivité).\ndef parcours_profondeur(g, depart, vus=None):\n  if vus is None:\n      vus = []\n  vus.append(depart)\n  for v in g[depart]:\n      if v not in vus:\n          parcours_profondeur(g, v, vus)\n  return vus\n3. RETENIR\n- Le BFS donne les distances en nombre d'arêtes : c'est lui qui sert à trouver le plus court chemin dans un graphe non pondéré.\n- Le DFS sert à tester la connexité et à détecter les cycles.\n- Les deux parcours sont en O(n + m) : n sommets, m arêtes. Utiliser une liste « vus » évite de tourner en rond.\n4. PLUS COURT CHEMIN EN NOMBRE D'ARÊTES\ndef distances(g, depart):\n  dist = {depart: 0}\n  file = deque([depart])\n  while file:\n      u = file.popleft()\n      for v in g[u]:\n          if v not in dist:\n              dist[v] = dist[u] + 1\n              file.append(v)\n  return dist\n5. DÉTECTER UN CYCLE (idée)\nUn cycle existe si, pendant un parcours en profondeur, on rencontre un sommet déjà visité qui n'est pas le sommet d'où l'on vient. Sur un graphe orienté, il faut en plus distinguer « en cours d'exploration » et « terminé ».\nPour vous entraîner : construisez un dictionnaire d'adjacence à partir d'une liste d'arêtes, écrivez BFS et DFS, puis cherchez un chemin entre deux sommets. Les exercices du site et les sujets de bac « graphes » sont la suite logique."
 },
 {
  "id": "c-algo-graphes",
  "title": "Algorithmes sur les graphes",
  "level": "T",
  "theme": "Algorithmique",
  "summary": "Les trois parcours (récursif, file, pile), recherche de chemin, énumération de tous les chemins, plus court chemin pondéré, connexité et cycles.",
  "sources": [
   [
    "Cours de Gilles Lassus — Graphes",
    "https://glassus.github.io/terminale_nsi/T1_Structures_de_donnees/1.4_Graphes/cours/"
   ],
   [
    "TP Labyrinthe (graphes)",
    "https://glassus.github.io/terminale_nsi/T1_Structures_de_donnees/1.4_Graphes/TP_Labyrinthe/"
   ],
   [
    "Pixees — graphes",
    "https://pixees.fr/informatiquelycee/term/graphes/"
   ],
   [
    "e-nsi — exercices de type bac",
    "https://e-nsi.forge.aeif.fr/"
   ]
  ],
  "content": "Algorithmes sur les graphes\nLe chapitre « Graphes » a posé le vocabulaire et les deux grands parcours. Ici on programme ce que le bac attend : les trois parcours à connaître par cœur (récursif, file, pile), la recherche de chemin, l'énumération de tous les chemins d'un graphe pondéré et le plus court chemin. Tout se joue sur le dictionnaire d'adjacence.\n\nPARTIE 1. LES TROIS PARCOURS À CONNAÎTRE PAR CŒUR\n1. RÉCURSIF, FILE, PILE\nLe même graphe peut être visité dans des ordres différents selon la structure utilisée et le moment du marquage. Les trois versions ci-dessous sont celles d'un devoir surveillé de Terminale : elles doivent être sues par cœur.\n- le parcours récursif marque le sommet dès l'entrée et descend à fond : c'est un parcours en profondeur ;\n- le parcours avec une file marque dès l'enfilement et explore couche par couche : c'est le parcours en largeur ;\n- le parcours avec une pile marque au dépilement : les voisins ressortent en ordre inverse.\n2. LE CODE DES TROIS VERSIONS\nLes fonctions utilisent la file du module collections : pensez à « from collections import deque ».\n  def parcours_recursif(g, depart, visites=None):\n      if visites is None:\n          visites = []\n      visites.append(depart)\n      for v in g[depart]:\n          if v not in visites:\n              parcours_recursif(g, v, visites)\n      return visites\n  def parcours_largeur(g, depart):\n      file = deque([depart])\n      decouverts = {depart}\n      affiche = []\n      while file:\n          s = file.popleft()\n          affiche.append(s)\n          for v in g[s]:\n              if v not in decouverts:\n                  decouverts.add(v)\n                  file.append(v)\n      return affiche\n  def parcours_pile(g, depart):\n      pile = [depart]\n      visites = set()\n      affiche = []\n      while pile:\n          s = pile.pop()\n          if s not in visites:\n              visites.add(s)\n              affiche.append(s)\n              for v in g[s]:\n                  if v not in visites:\n                      pile.append(v)\n      return affiche\n3. RETENIR\n- l'ordre d'affichage dépend du moment du marquage (entrée, enfilement, dépilement) et de la structure : la file explore en largeur, la pile explore en profondeur avec les voisins inversés ;\n- les trois parcours visitent exactement les sommets accessibles depuis le départ : même ensemble obtenu, ordres différents ;\n- les voisins sont pris dans l'ordre du dictionnaire (ou alphabétique) : c'est ce qui rend l'exercice prévisible et vérifiable.\n\nPARTIE 2. EXISTE-T-IL UN CHEMIN ?\n1. UNE FONCTION DE RECHERCHE DE CHEMIN\nUne variation du parcours récursif répond à la question « peut-on aller de A à B ? » :\n  def existe_chemin(g, depart, arrive, visites=None):\n      if depart == arrive:\n          return True\n      if visites is None:\n          visites = set()\n      visites.add(depart)\n      for v in g[depart]:\n          if v not in visites and existe_chemin(g, v, arrive, visites):\n              return True\n      return False\n2. RETENIR\n- « existe-t-il un chemin… » est un problème de décision : la fonction renvoie True ou False ;\n- l'ensemble des sommets déjà visités est indispensable : sans lui, la fonction tournerait en rond dès que le graphe contient un cycle.\n\nPARTIE 3. TOUS LES CHEMINS ET LE PLUS COURT\n1. ÉNUMÉRER TOUS LES CHEMINS SIMPLES\nUn chemin simple ne repasse jamais par un sommet déjà visité. La récursion construit le chemin courant avec chemin + [v], qui crée une nouvelle liste à chaque appel : c'est ce qui permet le retour arrière.\n  def tous_chemins(g, depart, arrive):\n      def aux(s, chemin):\n          if s == arrive:\n              return [chemin]\n          res = []\n          for v in g[s]:\n              if v not in chemin:\n                  res.extend(aux(v, chemin + [v]))\n          return res\n      return aux(depart, [depart])\n2. LE PLUS COURT CHEMIN DANS UN GRAPHE PONDÉRÉ\nDans un réseau routier, les arêtes portent des distances : le graphe devient un dictionnaire de dictionnaires (sommet, voisin, poids). On additionne les poids le long du chemin, puis on prend le minimum :\n  def longueur_chemin(reseau, chemin):\n      total = 0\n      for i in range(1, len(chemin)):\n          total += reseau[chemin[i - 1]][chemin[i]]\n      return total\n  def chemin_plus_court(reseau, depart, arrive):\n      candidats = [(longueur_chemin(reseau, c), c) for c in tous_chemins(reseau, depart, arrive)]\n      return min(candidats)\nLe min compare d'abord le premier élément des couples, donc la longueur : il renvoie le couple (longueur, chemin) gagnant.\n3. RETENIR\n- un graphe à n sommets possède au plus n! chemins simples : le nombre est fini, donc l'énumération est calculable, mais le coût explose dès que n grandit ;\n- min sur des couples (longueur, chemin) trie par longueur d'abord : une astuce de comparaison à connaître ;\n- sur de grands graphes pondérés, on remplace la force brute par l'algorithme de Dijkstra (hors programme de NSI).\n\nPARTIE 4. APPLICATIONS CLASSIQUES\n1. CONNEXITÉ\nUn graphe non orienté est connexe si un parcours depuis un sommet quelconque atteint tous les autres :\n  def est_connexe(g):\n      for s in g:\n          if len(parcours_largeur(g, s)) != len(g):\n              return False\n      return True\n2. DÉTECTER UN CYCLE (GRAPHE NON ORIENTÉ)\nPendant un parcours en profondeur, recontrer un sommet déjà visité autre que le sommet d'où l'on vient signale un cycle :\n  def contient_cycle(g):\n      visites = set()\n      for s in g:\n          if s not in visites and cherche_cycle(g, s, visites, None):\n              return True\n      return False\n  def cherche_cycle(g, s, visites, parent):\n      visites.add(s)\n      for v in g[s]:\n          if v == parent:\n              continue\n          if v in visites or cherche_cycle(g, v, visites, s):\n              return True\n      return False\n3. COMPLEXITÉ\n- un parcours, largeur ou profondeur, est en O(n + m) : chaque sommet et chaque arête sont traités au plus une fois ;\n- la connexité et la détection de cycle sont de simples parcours : même complexité O(n + m) ;\n- l'énumération de tous les chemins est en O(n!) au pire cas : réservée aux petits graphes.\nPour vous entraîner : refaites le devoir surveillé n°7 en version interactive (bouton ci-dessous, ou menu Terminale) : matrices d'adjacence à compléter, ordres de parcours à reconstruire en cliquant sur le graphe, plus court chemin animé pas à pas. Puis écrivez une fonction voisins_tries(g, s) et vérifiez que vos trois parcours donnent les ordres annoncés sur un graphe à six sommets."
 },
 {
  "id": "c-piles-files",
  "title": "Listes, piles et files",
  "level": "T",
  "theme": "Structures de données",
  "summary": "Structures linéaires, LIFO et FIFO, opérations, implémentation avec une liste ou deux indices.",
  "sources": [
   [
    "Cours de Gilles Lassus — listes, piles, files",
    "https://glassus.github.io/terminale_nsi/T1_Structures_de_donnees/1.1_Listes_Piles_Files/cours/"
   ],
   [
    "Exercices",
    "https://glassus.github.io/terminale_nsi/T1_Structures_de_donnees/1.1_Listes_Piles_Files/exercices/"
   ]
  ],
  "content": "Listes, piles et files\nLes piles et les files sont les deux structures linéaires du programme. La question de cours la plus fréquente : savoir laquelle choisir et justifier par LIFO ou FIFO.\n\nPARTIE 1. LES DEUX STRUCTURES\n1. LA PILE (LIFO)\nUne pile fonctionne comme une pile d'assiettes : on ajoute et on retire toujours au même endroit, le sommet. Le dernier élément empilé est le premier sorti : Last In, First Out.\n- empiler(x) : ajouter x au sommet ;\n- dépiler() : retirer l'élément du sommet ;\n- sommet() / est_vide().\n1. LA FILE (FIFO)\nUne file fonctionne comme une file d'attente : on ajoute à l'arrière, on retire à l'avant. Le premier entré est le premier sorti : First In, First Out.\n- enfiler(x) : ajouter x à l'arrière ;\n- défiler() : retirer l'élément de l'avant.\n1. RETENIR\n- Pile = LIFO : parcours en profondeur, annulation (Ctrl+Z), calcul d'une expression en notation polonaise inversée.\n- File = FIFO : parcours en largeur, ordonnancement de processus, file d'impression.\n- En Python, on utilise une liste pour une pile (append / pop) et collections.deque pour une file (append / popleft), car retirer le premier élément d'une liste coûte O(n).\n2. EN PYTHON\npile = []\npile.append(1)      # empiler\npile.append(2)\npile.pop()          # -> 2  (dépiler)\n\nfrom collections import deque\nfile = deque()\nfile.append('a')    # enfiler\nfile.append('b')\nfile.popleft()      # -> 'a' (défiler)\n3. IMPLÉMENTATION « MAISON » D'UNE FILE\nOn utilise une liste et deux indices pour ne pas décaler les éléments.\nclass File:\n  def __init__(self):\n      self.contenu = []\n      self.debut = 0\n  def enfiler(self, x):\n      self.contenu.append(x)\n  def defiler(self):\n      x = self.contenu[self.debut]\n      self.debut += 1\n      return x\n  def est_vide(self):\n      return self.debut == len(self.contenu)\nPARTIE 2. APPLICATIONS CLASSIQUES\n1. VÉRIFIER UN PARENTHÉSAGE\ndef bien_parenthese(texte):\n  pile = []\n  for c in texte:\n      if c == '(':\n          pile.append(c)\n      elif c == ')':\n          if not pile:\n              return False\n          pile.pop()\n  return not pile\n2. RETENIR\n- Ce test se fait avec une pile : chaque fermante doit correspondre à la dernière ouvrante rencontrée.\n- Avec une file, on obtiendrait un autre comportement : c'est un piège classique de QCM.\nPour vous entraîner : implémentez une pile et une file avec les opérations du programme, puis refaites l'exercice de parenthésage avec plusieurs types de parenthèses."
 },
 {
  "id": "c-poo",
  "title": "Programmation orientée objet",
  "level": "T",
  "theme": "Langages et programmation",
  "summary": "Classes, objets, attributs, méthodes, constructeur, méthodes spéciales, encapsulation.",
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
    "Exercices POO",
    "https://glassus.github.io/terminale_nsi/T2_Programmation/2.1_Programmation_Orientee_Objet/exercices/"
   ]
  ],
  "content": "Programmation orientée objet\nUn objet regroupe des données (attributs) et des fonctions qui les manipulent (méthodes). La POO structure tous les exercices de bac récents : un exercice sur trois environ définit une classe à compléter.\n\nPARTIE 1. CLASSES ET OBJETS\n1. LE VOCABULAIRE\n- classe : le modèle, le moule (par exemple Compte) ;\n- objet (ou instance) : un exemplaire créé à partir de la classe (le compte d'Alice) ;\n- attribut : une donnée de l'objet (self.solde) ;\n- méthode : une fonction de l'objet, qui reçoit self en premier paramètre ;\n- constructeur : la méthode __init__, appelée à la création.\n[[schema:classe]]\n1. RETENIR\n- Une classe est un type, un objet est une valeur de ce type.\n- self désigne l'objet sur lequel la méthode est appelée : c'est ce qui permet à chaque objet d'avoir ses propres attributs.\n2. DÉFINIR UNE CLASSE\nclass Compte:\n  def __init__(self, titulaire, solde=0):\n      self.titulaire = titulaire\n      self.solde = solde\n\n  def deposer(self, montant):\n      self.solde += montant\n\n  def retirer(self, montant):\n      if montant > self.solde:\n          raise ValueError('solde insuffisant')\n      self.solde -= montant\n\n  def __repr__(self):\n      return f'Compte de {self.titulaire} : {self.solde} euros'\n\nc = Compte('Alice', 100)\nc.deposer(50)      # appel de méthode\nprint(c.solde)     # 150\nPARTIE 2. CE QU'ON DEMANDE AU BAC\n1. LES MÉTHODES SPÉCIALES\n- __init__ : constructeur ;\n- __repr__ : affichage lisible d'un objet (utilisé par print) ;\n- __eq__ : égalité entre deux objets ;\n- __lt__ : comparaison, utile pour trier des objets.\ndef __eq__(self, autre):\n  return self.titulaire == autre.titulaire and self.solde == autre.solde\n2. COMPLÉTER UNE CLASSE\nLa consigne type : « recopiez et complétez la méthode … ». Les points sont presque toujours sur :\n- l'accès aux attributs avec self. ;\n- la boucle sur une liste ou un dictionnaire d'attributs ;\n- l'appel d'une méthode d'un autre objet (self.gauche.taille() dans un arbre).\n3. RETENIR\n- Un attribut de classe est partagé, un attribut d'instance est propre à l'objet (self.x = …).\n- Une méthode qui ne modifie rien renvoie une valeur ; une méthode qui modifie l'objet ne renvoie souvent rien.\n- En Python, tout attribut est public : la convention est de préfixer par _ un attribut que l'on considère interne.\nPARTIE 3. ERREURS FRÉQUENTES\n1. OUBLIER SELF\n- def deposer(montant) sans self échoue à l'appel c.deposer(10).\n- Appeler self.deposer() dans une méthode sans parenthèses ne fait rien.\n1. CRÉER UN ATTRIBUT DANS UNE MÉTHODE\nUn attribut créé dans une méthode n'existe qu'après l'appel de cette méthode : c'est une source de bugs fréquente, mieux vaut tout initialiser dans __init__.\nPour vous entraîner : écrivez une classe File, une classe Noeud d'arbre, puis une classe dont une méthode utilise la récursivité. Ce sont exactement les trois formes demandées au bac."
 },
 {
  "id": "c-recursivite",
  "title": "Récursivité",
  "level": "T",
  "theme": "Langages et programmation",
  "summary": "Cas de base, appel récursif, pile d'appels, arbre des appels, méfiance sur le coût.",
  "sources": [
   [
    "Cours de Gilles Lassus — récursivité",
    "https://glassus.github.io/terminale_nsi/T2_Programmation/2.2_Recursivite/cours/"
   ],
   [
    "Exercices sur la récursivité",
    "https://glassus.github.io/terminale_nsi/T2_Programmation/2.2_Recursivite/exercices/"
   ],
   [
    "e-nsi — exercices corrigés",
    "https://e-nsi.forge.aeif.fr/ecrit/"
   ]
  ],
  "content": "Récursivité\nUne fonction récursive s'appelle elle-même sur un problème plus petit. C'est la technique demandée au bac pour les arbres, les graphes et de nombreux exercices d'algorithmique.\n\nPARTIE 1. LA STRUCTURE D'UNE FONCTION RÉCURSIVE\n1. LES DEUX INGRÉDIENTS\n- un cas de base : la situation où l'on répond sans rappeler la fonction ;\n- un appel récursif : sur une donnée strictement plus petite, qui doit finir par atteindre le cas de base.\ndef factorielle(n):\n  if n <= 1:                  # cas de base\n      return 1\n  return n * factorielle(n-1) # appel récursif\n1. RETENIR\n- Sans cas de base, l'appel s'appelle indéfiniment : RecursionError (profondeur maximale de récursion atteinte).\n- La condition d'arrêt est la première question posée quand un exercice donne une fonction à trous.\n2. COMMENT ÇA MARCHE : LA PILE D'APPELS\n- Chaque appel crée un nouveau cadre avec ses paramètres et ses variables locales.\n- Les appels s'empilent, puis se dépilent en renvoyant leurs valeurs : c'est une pile d'appels (LIFO).\ndef somme(liste):\n  if liste == []:\n      return 0\n  return liste[0] + somme(liste[1:])\nPARTIE 2. EXEMPLES À CONNAÎTRE\n1. PARCOURIR UNE STRUCTURE\nLa récursivité est naturelle sur une structure définie récursivement : liste (tête et queue), arbre (nœud et sous-arbres), chaîne de caractères. Ci-dessous, somme([1, 2, 3]) se calcule en 1 + (2 + (3 + 0)) = 6.\ndef compte(car, mot):\n  if mot == '':\n      return 0\n  return (1 if mot[0] == car else 0) + compte(car, mot[1:])\n2. DIVISER POUR RÉGNER\ndef recherche_dichotomique(t, x, debut=0, fin=None):\n  if fin is None:\n      fin = len(t) - 1\n  if debut > fin:\n      return None\n  milieu = (debut + fin) // 2\n  if t[milieu] == x:\n      return milieu\n  if x < t[milieu]:\n      return recherche_dichotomique(t, x, debut, milieu - 1)\n  return recherche_dichotomique(t, x, milieu + 1, fin)\n3. RETENIR\n- Le coût d'un appel récursif se lit sur l'arbre des appels : nombre d'appels × coût d'un appel.\n- La dichotomie sur n éléments fait environ log2(n) appels : c'est un O(log n) quand le découpage est gratuit.\n- Une récursion naïve (Fibonacci, somme(liste[1:])) peut refaire le même travail de nombreuses fois : la programmation dynamique corrige cela.\n4. RÉÉCRIRE EN ITÉRATIF\nToute fonction récursive peut s'écrire avec une boucle et éventuellement une pile explicite : c'est parfois demandé en seconde question.\ndef factorielle_iterative(n):\n  resultat = 1\n  for k in range(2, n + 1):\n      resultat = resultat * k\n  return resultat\nPour vous entraîner : écrivez compte, puis puissance(x, n) en récursif, puis la version itérative, et comparez le nombre d'appels pour n = 10."
 },
 {
  "id": "c-dp",
  "title": "Diviser pour régner et programmation dynamique",
  "level": "T",
  "theme": "Algorithmique",
  "summary": "Décomposer un problème, tri fusion, mémoïsation, rendu de monnaie, coûts et limites.",
  "sources": [
   [
    "Cours — diviser pour régner",
    "https://glassus.github.io/terminale_nsi/T3_Algorithmique/3.1_Diviser_pour_regner/cours/"
   ],
   [
    "Cours — programmation dynamique",
    "https://glassus.github.io/terminale_nsi/T3_Algorithmique/3.2_Programmation_dynamique/cours/"
   ],
   [
    "TP rendu de monnaie",
    "https://glassus.github.io/terminale_nsi/T3_Algorithmique/3.2_Programmation_dynamique/TP_rendu_monnaie/"
   ]
  ],
  "content": "Diviser pour régner et programmation dynamique\nDeux méthodes d'algorithmique qui reviennent chaque année au bac, souvent sous la forme « quel est le coût de cet algorithme ? » ou « complétez la fonction récursive ».\n\nPARTIE 1. DIVISER POUR RÉGNER\n1. LE PRINCIPE EN TROIS TEMPS\n- diviser : découper le problème en sous-problèmes de même nature, plus petits ;\n- régner : résoudre récursivement chaque sous-problème ;\n- combiner : reconstruire la solution à partir des solutions des sous-problèmes.\n1. EXEMPLE : LE TRI FUSION\ndef fusion(g, d):\n  resultat, i, j = [], 0, 0\n  while i < len(g) and j < len(d):\n      if g[i] <= d[j]:\n          resultat.append(g[i]); i += 1\n      else:\n          resultat.append(d[j]); j += 1\n  return resultat + g[i:] + d[j:]\n\ndef tri_fusion(t):\n  if len(t) <= 1:\n      return t\n  milieu = len(t) // 2\n  return fusion(tri_fusion(t[:milieu]), tri_fusion(t[milieu:]))\n1. RETENIR\n- Le tri fusion est en O(n log n) dans tous les cas : log n niveaux de découpage, O(n) opérations par niveau.\n- La dichotomie est le cas le plus simple de « diviser pour régner » : un seul sous-problème est traité, d'où un coût en O(log n).\nPARTIE 2. PROGRAMMATION DYNAMIQUE\n1. LE PRINCIPE\nOn découpe aussi le problème en sous-problèmes, mais les sous-problèmes se recoupent : on mémorise les résultats déjà calculés pour ne pas les recalculer. C'est la mémoïsation (approche « top-down ») ou le remplissage d'un tableau (approche « bottom-up »).\n1. EXEMPLE NAÏF : FIBONACCI\ndef fib(n):\n  if n < 2:\n      return n\n  return fib(n-1) + fib(n-2)\nCe calcul fait un nombre d'appels exponentiel : fib(30) dépasse le million d'appels. Le même fib(20) est recalculé de nombreuses fois.\n2. VERSION MÉMOÏSÉE\nmemo = {}\ndef fib(n):\n  if n < 2:\n      return n\n  if n not in memo:\n      memo[n] = fib(n-1) + fib(n-2)\n  return memo[n]\nChaque fib(n) n'est calculé qu'une fois : le coût passe de O(2^n) à O(n).\n3. VERSION ITÉRATIVE (BOTTOM-UP)\ndef fib(n):\n  a, b = 0, 1\n  for _ in range(n):\n      a, b = b, a + b\n  return a\n4. RENDU DE MONNAIE\ndef rendu(somme, pieces):\n  # nombre minimal de pièces pour atteindre la somme\n  INF = float('inf')\n  best = [0] + [INF] * somme\n  for s in range(1, somme + 1):\n      for p in pieces:\n          if p <= s:\n              best[s] = min(best[s], 1 + best[s - p])\n  return best[somme]\n5. RETENIR\n- Diviser pour régner : sous-problèmes indépendants, pas de mémoire.\n- Programmation dynamique : sous-problèmes qui se répètent, on mémorise (dictionnaire ou tableau).\n- Un algorithme glouton choisit le meilleur localement sans revenir en arrière : il est rapide mais pas toujours optimal (rendu de monnaie avec 1, 3, 4 pour 6).\nPour vous entraîner : codez tri_fusion, fibonacci mémoïsé et le rendu de monnaie, puis comptez les appels avec un compteur global."
 },
 {
  "id": "c-sql",
  "title": "Bases de données relationnelles et langage SQL",
  "level": "T",
  "theme": "Bases de données",
  "summary": "Modèle relationnel, clés, schéma, SELECT/WHERE/ORDER BY/JOIN, INSERT, UPDATE, DELETE.",
  "sources": [
   [
    "Cours de Gilles Lassus — modèle relationnel",
    "https://glassus.github.io/terminale_nsi/T4_Bases_de_donnees/4.1_Modele_relationnel/cours/"
   ],
   [
    "Cours de Gilles Lassus — langage SQL",
    "https://glassus.github.io/terminale_nsi/T4_Bases_de_donnees/4.2_Langage_SQL/cours/"
   ],
   [
    "Exercices SQL (écrit)",
    "https://glassus.github.io/terminale_nsi/T4_Bases_de_donnees/4.2_Langage_SQL/02_exercices_ecrit/"
   ]
  ],
  "content": "Bases de données relationnelles et langage SQL\nUn exercice sur trois au bac porte sur les bases de données : schéma relationnel, requêtes SQL, parfois Python et SQL mélangés. C'est l'exercice le plus rentable à travailler.\n\nPARTIE 1. LE MODÈLE RELATIONNEL\n1. LE VOCABULAIRE\n- relation (table) : un ensemble de lignes (nuplets) décrites par des attributs (colonnes) ;\n- domaine : le type des valeurs d'un attribut (INT, TEXT, DATE…) ;\n- clé primaire : un attribut (ou un groupe) qui identifie chaque ligne de façon unique ;\n- clé étrangère : un attribut qui fait référence à la clé primaire d'une autre table ;\n- schéma relationnel : la description des tables et des clés, par exemple eleve(id INT, nom TEXT, #id_classe) où # signale une clé étrangère.\n[[schema:relationnel]]\n1. RETENIR\n- Une clé primaire ne peut pas être nulle et identifie une ligne ; une clé étrangère garantit l'intégrité référentielle.\n- Une anomalie classique : une donnée répétée dans plusieurs lignes doit être extraite dans une table à part.\n- Le SGBD assure la persistance, les accès concurrents, l'efficacité des requêtes et la sécurité des accès.\nPARTIE 2. LES REQUÊTES D'INTERROGATION\n1. SELECT, FROM, WHERE\nSELECT titre, annee\nFROM livre\nWHERE annee >= 1990\nORDER BY annee DESC;\n- SELECT liste les colonnes (ou * pour toutes) ;\n- FROM indique la table ;\n- WHERE filtre les lignes (opérateurs =, <>, <, >, <=, >=, IN, LIKE, BETWEEN, IS NULL) ;\n- ORDER BY trie (ASC par défaut, DESC pour décroissant).\n1. RETENIR\n- L'ordre d'écriture est SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY, mais l'ordre d'évaluation commence par FROM.\n- LIKE '%Astérix%' : % remplace une chaîne quelconque, _ un caractère.\n- Les chaînes sont entre apostrophes simples en SQL.\n2. AGRÉGATS ET GROUP BY\nSELECT editeur, COUNT(*) AS nb, AVG(annee) AS moyenne\nFROM livre\nGROUP BY editeur\nHAVING COUNT(*) > 2\nORDER BY nb DESC;\n- fonctions d'agrégation : COUNT, SUM, AVG, MIN, MAX ;\n- GROUP BY regroupe les lignes ; HAVING filtre les groupes (alors que WHERE filtre les lignes).\n3. JOINTURES\nSELECT e.nom, c.libelle\nFROM eleve e\nJOIN classe c ON e.id_classe = c.id\nWHERE c.niveau = 'T';\nUne jointure rapproche deux tables par une clé étrangère. Sans condition de jointure, on obtient un produit cartésien, presque toujours faux.\nPARTIE 3. MODIFIER LES DONNÉES\n1. INSERT, UPDATE, DELETE\nINSERT INTO eleve (id, nom, id_classe)\nVALUES (42, 'Ada', 3);\n\nUPDATE eleve\nSET nom = 'Lovelace'\nWHERE id = 42;\n\nDELETE FROM eleve\nWHERE id = 42;\n1. RETENIR\n- Un UPDATE ou un DELETE sans WHERE s'applique à toutes les lignes : c'est l'erreur classique et elle est irréversible.\n- L'ordre des opérations compte quand des clés étrangères sont en jeu : on insère d'abord la ligne référencée, on supprime d'abord les lignes qui la référencent.\nPARTIE 4. SQL ET PYTHON\n1. LE MODULE sqlite3\nimport sqlite3\nconnexion = sqlite3.connect('base.db')\ncurseur = connexion.cursor()\ncurseur.execute('SELECT titre FROM livre WHERE annee > ?', (1990,))\nfor ligne in curseur.fetchall():\n  print(ligne)\nconnexion.close()\nLe paramètre ? (requête paramétrée) évite les injections SQL : c'est une question de sécurité fréquente au bac.\nPour vous entraîner : écrivez le schéma d'une base de livres, puis les requêtes de sélection, d'agrégation et de mise à jour. Refaites ensuite les exercices SQL des annales."
 },
 {
  "id": "c-reseaux",
  "title": "Réseaux, protocoles et routage",
  "level": "T",
  "theme": "Architecture et réseaux",
  "summary": "Adresses IP et masques, CIDR, routeurs, protocoles RIP et OSPF, calcul de chemins.",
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
    "Pixees — réseaux",
    "https://pixees.fr/informatiquelycee/term/reseaux/"
   ]
  ],
  "content": "Réseaux, protocoles et routage\nL'exercice réseau demande de lire un schéma, de calculer des adresses de sous-réseaux et d'appliquer RIP ou OSPF à la main. Ce sont des points faciles quand la méthode est sue.\n\nPARTIE 1. ADRESSES IP ET MASQUES\n1. ADRESSE ET MASQUE\n- une adresse IPv4 s'écrit en 4 octets décimaux (192.168.1.10) ; chaque octet vaut entre 0 et 255 ;\n- le masque indique la partie réseau et la partie hôte : 255.255.255.0 = /24, soit 24 bits de réseau et 8 bits d'hôtes ;\n- notation CIDR : 192.168.1.0/24 désigne le réseau, 192.168.1.10/24 l'adresse d'une machine de ce réseau.\n1. RETENIR\n- Un réseau /n contient 2^(32-n) adresses au total, dont 2^(32-n) - 2 adresses utilisables (on retire l'adresse de réseau et l'adresse de diffusion).\n- Pour trouver l'adresse du réseau, on met à 0 les bits de la partie hôte ; pour la diffusion, on les met à 1.\n- La passerelle est le routeur qui permet de sortir du réseau local.\n2. EXEMPLE DE CALCUL\n192.168.1.130 avec le masque 255.255.255.192 (/26) :\n- 130 = 10000010 en binaire ; le masque /26 garde les 26 premiers bits ;\n- le bloc de 64 adresses contenant 130 va de 128 à 191 ;\n- adresse de réseau : 192.168.1.128 ; diffusion : 192.168.1.191.\nPARTIE 2. ROUTAGE\n1. LE RÔLE DU ROUTEUR\nUn routeur relie des réseaux. Il consulte sa table de routage pour choisir l'interface de sortie. Une table contient des lignes destination / masque / passerelle / interface, plus éventuellement une métrique.\n1. LE PROTOCOLE RIP\n- chaque routeur échange avec ses voisins la distance (en nombre de sauts) vers les réseaux connus ;\n- on retient le chemin de plus petit nombre de sauts, avec un maximum de 15 ;\n- algorithme de type Bellman-Ford : à chaque tour, on compare les routes connues et on garde la meilleure.\n[[schema:rip]]\n2. LE PROTOCOLE OSPF\n- chaque routeur connaît la carte complète du réseau et calcule les plus courts chemins (algorithme de Dijkstra) ;\n- la métrique est un coût, souvent 10^8 / débit, donc un lien rapide a un coût faible ;\n- OSPF choisit le chemin de coût total minimal, pas forcément le plus court en nombre de sauts.\n3. RETENIR\n- RIP compte les sauts, OSPF additionne des coûts : deux algorithmes peuvent donner deux chemins différents, c'est la question classique du bac.\n- Lorsqu'un lien tombe, il faut recalculer la table : RIP converge lentement (comptage à l'infini), OSPF plus vite.\nPour vous entraîner : calculez le réseau et la diffusion de plusieurs adresses avec des masques /24 à /30, puis appliquez RIP et OSPF sur le schéma d'un exercice d'annale."
 },
 {
  "id": "c-processus",
  "title": "Gestion des processus et des ressources",
  "level": "T",
  "theme": "Architecture et réseaux",
  "summary": "États d'un processus, ordonnancement, tourniquet, interblocage, synchronisation.",
  "sources": [
   [
    "Cours — gestion des processus",
    "https://glassus.github.io/terminale_nsi/T5_Architecture_materielle/5.2_Gestion_des_processus/cours/"
   ],
   [
    "Exercices — processus",
    "https://glassus.github.io/terminale_nsi/T5_Architecture_materielle/5.2_Gestion_des_processus/exercices/"
   ]
  ],
  "content": "Gestion des processus et des ressources\nLe système d'exploitation partage le processeur entre plusieurs processus. Les questions portent sur les états, l'ordonnancement (souvent le tourniquet) et l'interblocage.\n\nPARTIE 1. PROCESSUS ET ÉTATS\n1. LES TROIS ÉTATS\n- élu (en cours d'exécution) : il utilise le processeur ;\n- prêt : il ne demande qu'à s'exécuter, il attend son tour ;\n- bloqué : il attend un événement (fin d'entrée-sortie, ressource, autre processus).\n1. RETENIR\n- Un seul processus est élu sur un cœur à un instant donné : c'est l'ordonnanceur qui choisit, selon une politique (tourniquet, priorité, premier arrivé).\n- La préemption : le système peut retirer le processeur à un processus (par exemple à la fin de son quantum) pour en élire un autre.\nPARTIE 2. ORDONNANCEMENT\n1. LE TOURNIQUET (ROUND-ROBIN)\n- les processus prêts forment une file ;\n- l'élu dispose d'un quantum (un temps maximal) ;\n- à la fin du quantum, il retourne en fin de file s'il n'a pas terminé.\n[[schema:tourniquet]]\n1. CALCULER UN ORDONNANCEMENT\nSur une frise, on avance de quantum en quantum : à chaque étape, on traite le premier de la file, on le fait avancer de la durée demandée ou du quantum, puis on le replace en fin de file. C'est exactement ce que demande le bac, à la main et parfois en Python.\n1. RETENIR\n- Le temps d'attente d'un processus est le temps total passé dans la file avant sa fin.\n- Le tourniquet garantit que chaque processus avance : aucun n'est affamé, mais le temps moyen d'attente dépend du quantum.\nPARTIE 3. RESSOURCES PARTAGÉES\n1. INTERBLOCAGE (DEADLOCK)\nDeux processus s'attendent mutuellement : P1 détient la ressource A et attend B, P2 détient B et attend A. Aucun ne peut avancer.\n- conditions d'un interblocage : exclusion mutuelle, attente d'une ressource détenue par un autre, pas de reprise des ressources, attente circulaire ;\n- on le prévient en imposant un ordre de prise des ressources ou en allouant toutes les ressources à la fois.\n1. RETENIR\n- Un interblocage n'est pas une boucle infinie de calcul : les processus sont bloqués, ils n'utilisent même pas le processeur.\n- La synchronisation (verrous, sémaphores) protège les données partagées mais peut créer un interblocage si l'on ne respecte pas un ordre global.\nPour vous entraîner : construisez la frise d'un ordonnancement tourniquet avec 3 processus et un quantum de 2, puis calculez le temps d'attente de chacun."
 },
 {
  "id": "c-securite",
  "title": "Sécurisation des communications et cryptographie",
  "level": "T",
  "theme": "Architecture et réseaux",
  "summary": "Chiffrement symétrique et asymétrique, HTTPS, signature, hachage, clés publiques.",
  "sources": [
   [
    "Cours — cryptographie",
    "https://glassus.github.io/terminale_nsi/T5_Architecture_materielle/5.4_Cryptographie/cours/"
   ],
   [
    "Exercices — cryptographie",
    "https://glassus.github.io/terminale_nsi/T5_Architecture_materielle/5.4_Cryptographie/exercices/"
   ]
  ],
  "content": "Sécurisation des communications et cryptographie\nDepuis 2024, la sécurisation des communications est une entrée prépondérante du programme : on la rencontre dans un exercice réseau ou POO.\n\nPARTIE 1. CHIFFREMENT\n1. SYMÉTRIQUE\nUne même clé sert à chiffrer et à déchiffrer (César, XOR, AES). C'est rapide, mais il faut transmettre la clé de façon sûre : c'est le problème du partage de clé.\n1. ASYMÉTRIQUE\nDeux clés liées : une clé publique pour chiffrer, une clé privée pour déchiffrer (RSA). On peut publier sa clé publique sans risque. C'est plus lent que le symétrique.\n1. RETENIR\n- Le chiffrement asymétrique résout le partage de clé mais ne remplace pas le symétrique : on l'utilise pour échanger une clé de session.\n- HTTPS combine les deux : l'asymétrique sert à négocier une clé, puis les données circulent chiffrées en symétrique.\n[[schema:handshake]]\n2. EXEMPLE : CHIFFREMENT DE CÉSAR\ndef cesar(texte, decalage):\n  resultat = ''\n  for c in texte:\n      if c.isalpha():\n          base = ord('A') if c.isupper() else ord('a')\n          resultat += chr((ord(c) - base + decalage) % 26 + base)\n      else:\n          resultat += c\n  return resultat\nPARTIE 2. AUTHENTIFICATION ET INTÉGRITÉ\n1. HACHAGE\nUne fonction de hachage transforme un message en une empreinte de taille fixe, non réversible (SHA-256). Deux fichiers différents ont des empreintes différentes : on s'en sert pour vérifier l'intégrité d'un téléchargement.\n1. SIGNATURE\nOn chiffre l'empreinte du message avec la clé privée de l'émetteur : tout le monde peut vérifier avec la clé publique que le message vient bien de lui et n'a pas été modifié.\n1. RETENIR\n- Chiffrer protège la confidentialité, signer garantit l'authenticité et l'intégrité : ce sont deux objectifs différents.\n- Un mot de passe n'est jamais stocké en clair mais sous forme d'empreinte (avec un sel).\nPour vous entraîner : codez César et XOR, puis expliquez dans un paragraphe pourquoi HTTPS utilise les deux types de chiffrement."
 },
 {
  "id": "c-calculabilite",
  "title": "Calculabilité et décidabilité",
  "level": "T",
  "theme": "Langages et programmation",
  "summary": "Programme en tant que donnée, machine de Turing, problème de l'arrêt, indécidabilité.",
  "sources": [
   [
    "Cours — calculabilité et décidabilité",
    "https://glassus.github.io/terminale_nsi/T2_Programmation/2.3_Calculabilite_Decidabilite/cours/"
   ],
   [
    "Exercices",
    "https://glassus.github.io/terminale_nsi/T2_Programmation/2.3_Calculabilite_Decidabilite/exercices/"
   ]
  ],
  "content": "Calculabilité et décidabilité\nCe chapitre est théorique mais vaut souvent quelques points faciles : il s'agit de comprendre qu'un programme est une donnée et que certains problèmes n'ont pas de solution algorithmique.\n\nPARTIE 1. UN PROGRAMME EST UNE DONNÉE\n1. LE PRINCIPE\nUn programme peut être lu, écrit, copié, transmis comme n'importe quel fichier texte. On peut donc écrire un programme qui prend un programme en entrée : un interpréteur, un débogueur, un antivirus.\n1. RETENIR\n- Un programme et sa représentation (code source, fichier exécutable) sont deux choses différentes.\n- Un interlblocage ou une boucle infinie ne se détectent pas toujours à l'avance : c'est précisément le problème de l'arrêt.\nPARTIE 2. CALCULABILITÉ ET DÉCIDABILITÉ\n1. MACHINE DE TURING\nUn modèle abstrait de calcul : un ruban infini, une tête de lecture, un ensemble d'états et de règles. Tout ce qui est calculable l'est par une machine de Turing ; c'est la thèse de Church-Turing.\n1. DÉCIDER UN PROBLÈME\nUn problème est décidable s'il existe un algorithme qui répond oui ou non en un temps fini pour toute entrée. Un problème est indécidable si aucun algorithme ne peut le faire dans tous les cas.\n1. LE PROBLÈME DE L'ARRÊT\nPeut-on écrire un programme arret(programme, entree) qui dit si programme s'arrête sur entree ? La réponse est non : la démonstration se fait par l'absurde, en construisant un programme qui s'arrête si et seulement s'il ne s'arrête pas.\n1. RETENIR\n- Indécidable ne veut pas dire « on ne sait pas encore » : cela veut dire qu'aucun algorithme ne peut exister.\n- Un problème indécidable en général peut rester décidable sur des cas particuliers (par exemple sur des programmes sans boucle).\nPour vous entraîner : expliquez avec vos mots pourquoi un antivirus ne peut pas détecter tous les programmes malveillants à l'avance."
 },
 {
  "id": "c-recherche",
  "title": "Recherche textuelle",
  "level": "T",
  "theme": "Algorithmique",
  "summary": "Recherche naïve, algorithme de Boyer-Moore-Horspool, coût et comparaison.",
  "sources": [
   [
    "Cours — recherche textuelle",
    "https://glassus.github.io/terminale_nsi/T3_Algorithmique/3.3_Recherche_textuelle/cours/"
   ],
   [
    "Introduction à BMH",
    "https://glassus.github.io/terminale_nsi/T3_Algorithmique/3.3_Recherche_textuelle/intro_BMH/"
   ]
  ],
  "content": "Recherche textuelle\nChercher un motif dans un texte est un problème quotidien (Ctrl+F, moteurs de recherche, détection de motifs en biologie). Deux algorithmes sont au programme.\n\nPARTIE 1. RECHERCHE NAÏVE\n1. LE PRINCIPE\nOn place le motif sous chaque position possible du texte et on compare caractère par caractère.\ndef recherche_naive(texte, motif):\n  n, m = len(texte), len(motif)\n  for i in range(n - m + 1):\n      j = 0\n      while j < m and texte[i + j] == motif[j]:\n          j += 1\n      if j == m:\n          return i\n  return -1\n1. RETENIR\n- Coût au pire : O(n × m), par exemple avec un texte de aaaaa et un motif aaab.\n- Coût au mieux : O(n) quand la première comparaison échoue toujours.\nPARTIE 2. BOYER-MOORE-HORSPOOL\n1. L'IDÉE : DÉCALAGE VERS LA DROITE\nOn compare le motif de la droite vers la gauche, et on décale le motif de plusieurs cases d'un coup grâce à une table de décalage calculée à partir du motif : pour chaque caractère, la distance entre sa dernière occurrence et la fin du motif.\ndef table_decalage(motif):\n  m = len(motif)\n  table = {}\n  for i in range(m - 1):\n      table[motif[i]] = m - i - 1\n  return table\n1. RETENIR\n- BMH est en moyenne bien plus rapide que la recherche naïve : on saute plusieurs positions à chaque échec.\n- Le pire cas reste en O(n × m), mais il est rare en pratique.\n- La recherche textuelle illustre la notion de coût algorithmique : même résultat, deux programmes de vitesse très différente.\n2. EXEMPLE DE DÉCALAGE\nmotif = 'ABCAB', m = 5 : la table donne A -> 3, B -> 1, C -> 2. Si le texte contient X sous la dernière position comparée, on décale de 5 (caractère absent du motif).\nPour vous entraîner : comparez le nombre de comparaisons de la recherche naïve et de BMH sur un texte construit pour piéger la recherche naïve."
 },
 {
  "id": "c-somme",
  "title": "Systèmes sur puce et architecture matérielle",
  "level": "T",
  "theme": "Architecture et réseaux",
  "summary": "Modèle de von Neumann, composants d'un SoC, mémoire, registres, assembleur.",
  "sources": [
   [
    "Cours — systèmes sur puce",
    "https://glassus.github.io/terminale_nsi/T5_Architecture_materielle/5.1_Systemes_sur_puce/cours/"
   ],
   [
    "Cours — autour de GNU/Linux",
    "https://glassus.github.io/terminale_nsi/T5_Architecture_materielle/5.0_Autour_de_GNU_Linux/cours/"
   ]
  ],
  "content": "Systèmes sur puce et architecture matérielle\nLe programme demande de connaître l'architecture d'un ordinateur et le fonctionnement d'un système sur puce. Les questions de bac sont souvent des lectures de schéma.\n\nPARTIE 1. LE MODÈLE DE VON NEUMANN\n1. LES QUATRE PARTIES\n[[schema:vonneumann]]\n- le processeur (CPU) : unité de commande, unité arithmétique et logique (UAL), registres ;\n- la mémoire : contient à la fois les programmes et les données ;\n- les entrées-sorties : clavier, écran, disque, réseau ;\n- les bus : transportent les données, les adresses et les commandes.\n1. RETENIR\n- Le cycle de base : chercher l'instruction, la décoder, l'exécuter.\n- Dans le modèle de von Neumann, programmes et données partagent la même mémoire : c'est ce qui permet à un programme d'être une donnée.\n- La mémoire est hiérarchisée : registres (très rapides, minuscules), caches, mémoire vive, puis stockage (lent, volumineux).\nPARTIE 2. SYSTÈMES SUR PUCE\n1. DÉFINITION\nUn système sur puce (SoC, System on Chip) intègre sur une seule puce un processeur, de la mémoire, des contrôleurs d'entrées-sorties et parfois un processeur graphique ou un modem : c'est le cas des smartphones.\n1. RETENIR\n- Un SoC réduit la consommation et la taille, mais les composants sont difficilement remplaçables.\n- Les périphériques communiquent par des bus et des contrôleurs ; le système d'exploitation les pilote.\n2. ASSEMBLEUR ET REGISTRES\nUn programme en langage machine est une suite d'instructions codées en binaire ; l'assembleur en est la version lisible (MOV, ADD, CMP, BEQ, JMP). Les registres sont de petites mémoires internes au processeur.\nMOV R1, 5      # R1 <- 5\nADD R1, R2     # R1 <- R1 + R2\nCMP R1, 10     # compare\nBEQ fin        # saute si égal\nPour vous entraîner : décrivez le trajet d'un octet depuis le disque jusqu'au registre, puis expliquez pourquoi un SoC consomme moins qu'une carte mère classique."
 },
 {
  "id": "c-dict",
  "title": "Dictionnaires et tables de données (Première)",
  "level": "P",
  "theme": "Structures de données",
  "summary": "Dictionnaires, clés et valeurs, parcours, fichiers CSV, recherche en O(1).",
  "sources": [
   [
    "Cours de Gilles Lassus — dictionnaires",
    "https://glassus.github.io/terminale_nsi/T1_Structures_de_donnees/1.2_Dictionnaires/cours/"
   ],
   [
    "Exercices",
    "https://glassus.github.io/terminale_nsi/T1_Structures_de_donnees/1.2_Dictionnaires/exercices/"
   ],
   [
    "Pixees — Première",
    "https://pixees.fr/informatiquelycee/term/"
   ]
  ],
  "content": "Dictionnaires et tables de données\nLes dictionnaires et le traitement de fichiers CSV sont des notions de Première, très souvent réutilisées au bac de Terminale dans les exercices mélangeant Python et bases de données.\n\nPARTIE 1. LE DICTIONNAIRE\n1. PRINCIPE\nUn dictionnaire associe des clés à des valeurs. On accède à une valeur par sa clé, sans parcourir les autres éléments : c'est ce qui rend la recherche très rapide.\nnotes = {'Ada': 18, 'Alan': 16, 'Grace': 17}\nprint(notes['Ada'])       # 18\nnotes['Linus'] = 15       # ajout\n'Ada' in notes            # True\n1. RETENIR\n- Les clés sont uniques et non modifiables (nombres, chaînes, tuples) ; les valeurs sont quelconques.\n- Accéder à une clé absente provoque une KeyError : on teste avec in ou on utilise get.\n- Un dictionnaire n'est pas ordonné au sens d'un indice : on le parcourt par ses clés.\n2. PARCOURS\nfor cle in notes:\n  print(cle, notes[cle])\n\nfor cle, valeur in notes.items():\n  print(cle, valeur)\n\nfor valeur in notes.values():\n  print(valeur)\n3. COMPTER AVEC UN DICTIONNAIRE\ndef compte_lettres(mot):\n  d = {}\n  for c in mot:\n      d[c] = d.get(c, 0) + 1\n  return d\nPARTIE 2. TABLES ET FICHIERS CSV\n1. LIRE UN CSV\nimport csv\nwith open('eleves.csv', newline='', encoding='utf-8') as f:\n  lignes = list(csv.DictReader(f))\nprint(lignes[0]['nom'])\n1. RETENIR\n- Un fichier CSV est un texte : chaque ligne est un enregistrement, séparé par des virgules (ou des points-virgules).\n- DictReader renvoie une liste de dictionnaires dont les clés sont les en-têtes : c'est la structure attendue dans la plupart des exercices.\n- Rechercher une valeur dans une liste est en O(n) ; avec un dictionnaire indexé par cette valeur, on passe en O(1) en moyenne.\nPour vous entraîner : lisez un CSV de notes, calculez la moyenne par élève, puis triez les élèves par moyenne décroissante."
 }
];
