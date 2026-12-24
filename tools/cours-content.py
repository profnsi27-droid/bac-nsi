#!/usr/bin/env python3
"""Contenus de cours NSI (Terminale + rappels de Première) pour le site.

Ce fichier est la source de vérité : il est importé par tools/build-cours.py
qui produit data/cours.js (window.COURS_DATA).

Format d'un chapitre :
  id, title, level (T|P), theme, summary,
  content : texte au format compris par renderCours() du site
      - "PARTIE 1. TITRE"            -> titre de partie
      - "1. TITRE EN MAJUSCULES"     -> sous-titre (bloc RETENIR = encadré)
      - "- point"                    -> liste
      - "1) point"                   -> liste numérotée
      - code (indentation 2 espaces, mots-clés Python/SQL…) -> bloc de code
      - "[[schema:nom]]"             -> schéma SVG prédéfini du site
  sources : [{t, u}] pour la section « Pour aller plus loin ».
"""

# Sources transversales
G = "https://glassus.github.io/terminale_nsi/"
PIX = "https://pixees.fr/informatiquelycee/term/"
M93 = "https://math93.com/index.php/annales-du-bac/annales-spe-nsi/"
ENSI = "https://e-nsi.forge.aeif.fr/"

COURS = [
    # =====================================================================
    {
        "id": "c-arbres",
        "title": "Arbres binaires et arbres binaires de recherche",
        "level": "T",
        "theme": "Structures de données",
        "summary": "Vocabulaire, taille et hauteur, parcours préfixe/infixe/suffixe/largeur, ABR : recherche et insertion.",
        "sources": [
            ("Cours de Gilles Lassus — Arbres", G + "T1_Structures_de_donnees/1.3_Arbres/cours/"),
            ("Exercices — Arbres", G + "T1_Structures_de_donnees/1.3_Arbres/exercices/"),
            ("Pixees — arbres binaires", PIX + "arbres/"),
        ],
        "content": """Arbres binaires et arbres binaires de recherche
Un arbre est une structure hiérarchique : chaque élément (nœud) peut avoir des sous-arbres. Un arbre binaire a au plus deux enfants, appelés sous-arbre gauche et sous-arbre droit. C'est la structure qui tombe le plus souvent au bac, souvent mêlée à la POO et à la récursivité.

PARTIE 1. VOCABULAIRE ET MESURES
1. LE VOCABULAIRE À CONNAÎTRE
- racine : le nœud de départ, sans parent ;
- feuille : un nœud sans enfant ;
- nœud interne : un nœud qui a au moins un enfant ;
- taille : le nombre de nœuds de l'arbre ;
- hauteur : le nombre maximal de nœuds entre la racine et une feuille (un arbre vide a pour hauteur 0) ;
- profondeur d'un nœud : la distance entre la racine et ce nœud, la racine étant à la profondeur 0 ;
- sous-arbre : l'arbre formé par un nœud et tous ses descendants.
1. RETENIR
- Taille et hauteur se calculent récursivement : taille = 1 + taille(gauche) + taille(droit).
- Pour un arbre binaire quelconque, la hauteur est au plus égale à la taille.
- Un arbre binaire est « complet » quand tous les niveaux sont remplis sauf éventuellement le dernier, rempli de gauche à droite. Pour un arbre de hauteur h (en nombre de nœuds), la taille maximale est 2^h - 1.
2. REPRÉSENTATION EN PYTHON (POO)
C'est la représentation demandée au bac : deux classes, l'une pour les nœuds, l'autre pour les feuilles vides (ou un attribut None). Le schéma ci-dessous montre un ABR construit en insérant 40, 20, 60, 10, 30, 50, 70.
[[schema:arbre]]
class Noeud:
  def __init__(self, valeur, gauche, droit):
      self.valeur = valeur
      self.gauche = gauche
      self.droit = droit

class Vide:
  def __init__(self):
      pass

arbre = Noeud(5, Noeud(3, Vide(), Vide()), Noeud(8, Vide(), Vide()))
3. TAILLE ET HAUTEUR
def taille(a):
  if isinstance(a, Vide):
      return 0
  return 1 + taille(a.gauche) + taille(a.droit)

def hauteur(a):
  if isinstance(a, Vide):
      return 0
  return 1 + max(hauteur(a.gauche), hauteur(a.droit))
PARTIE 2. PARCOURS D'UN ARBRE
1. LES QUATRE PARCOURS
- préfixe : nœud, puis sous-arbre gauche, puis sous-arbre droit ;
- infixe : sous-arbre gauche, puis nœud, puis sous-arbre droit ;
- suffixe : sous-arbre gauche, puis sous-arbre droit, puis nœud ;
- en largeur (BFS) : niveau par niveau, avec une file.
def parcours_prefixe(a):
  if isinstance(a, Vide):
      return []
  return [a.valeur] + parcours_prefixe(a.gauche) + parcours_prefixe(a.droit)
2. RETENIR
- Le parcours infixe d'un arbre binaire de recherche donne les valeurs dans l'ordre croissant : c'est le test classique du bac.
- Les parcours en profondeur sont naturels de façon récursive ; le parcours en largeur utilise une file (FIFO), pas une pile.
3. PARCOURS EN LARGEUR AVEC UNE FILE
from collections import deque

def parcours_largeur(a):
  valeurs, file = [], deque([a])
  while file:
      n = file.popleft()
      if not isinstance(n, Vide):
          valeurs.append(n.valeur)
          file.append(n.gauche)
          file.append(n.droit)
  return valeurs
PARTIE 3. ARBRES BINAIRES DE RECHERCHE
1. LA PROPRIÉTÉ
Dans un arbre binaire de recherche (ABR), toutes les valeurs du sous-arbre gauche sont inférieures à la valeur du nœud, et toutes celles du sous-arbre droit sont supérieures. On peut alors chercher en descendant, sans visiter tout l'arbre.
2. RECHERCHER UNE CLÉ
def rechercher(a, cle):
  if isinstance(a, Vide):
      return False
  if cle == a.valeur:
      return True
  if cle < a.valeur:
      return rechercher(a.gauche, cle)
  return rechercher(a.droit, cle)
3. INSÉRER UNE CLÉ
def inserer(a, cle):
  if isinstance(a, Vide):
      return Noeud(cle, Vide(), Vide())
  if cle < a.valeur:
      return Noeud(a.valeur, inserer(a.gauche, cle), a.droit)
  if cle > a.valeur:
      return Noeud(a.valeur, a.gauche, inserer(a.droit, cle))
  return a   # clé déjà présente : on ne fait rien
4. RETENIR
- Le coût d'une recherche dans un ABR est proportionnel à sa hauteur : de l'ordre de log(n) si l'arbre est équilibré, mais n dans le pire cas (arbre « fil »).
- Insérer des valeurs déjà triées construit un arbre fil, le pire cas : c'est une question fréquente.
- Supprimer une clé est plus délicat : si le nœud a deux enfants, on le remplace par le maximum du sous-arbre gauche (ou le minimum du sous-arbre droit).
5. MINIMUM ET MAXIMUM
def minimum(a):
  if isinstance(a.gauche, Vide):
      return a.valeur
  return minimum(a.gauche)
Pour vous entraîner : écrivez taille(), hauteur(), les trois parcours en profondeur et une fonction qui vérifie qu'un arbre est bien un ABR. Puis faites les exercices du site et les annales dont l'exercice porte sur les arbres.""",
    },
    # =====================================================================
    {
        "id": "c-graphes",
        "title": "Graphes : représentation et parcours",
        "level": "T",
        "theme": "Structures de données",
        "summary": "Sommets, arêtes, orientation, dictionnaire d'adjacence, parcours en largeur et en profondeur, chemins.",
        "sources": [
            ("Cours de Gilles Lassus — Graphes", G + "T1_Structures_de_donnees/1.4_Graphes/cours/"),
            ("TP Labyrinthe (graphes)", G + "T1_Structures_de_donnees/1.4_Graphes/TP_Labyrinthe/"),
            ("Pixees — graphes", PIX + "graphes/"),
        ],
        "content": """Graphes : représentation et parcours
Un graphe modélise des relations entre objets : un réseau social, un réseau routier, les coups possibles dans un jeu. Savoir le représenter et le parcourir est indispensable : c'est l'exercice le plus fréquent des sujets récents.

PARTIE 1. VOCABULAIRE ET REPRÉSENTATIONS
1. LE VOCABULAIRE
- sommet : un objet du graphe (une ville, une personne, une case) ;
- arête : un lien entre deux sommets, éventuellement valuée par une distance ou un coût ;
- graphe orienté : les liens ont un sens (arcs) ; non orienté : les liens sont symétriques ;
- voisins d'un sommet : les sommets reliés à lui par une arête ;
- chemin : une suite de sommets reliés ; sa longueur est le nombre d'arêtes ;
- cycle : un chemin qui revient à son point de départ.
1. RETENIR
- Dans un graphe non orienté à n sommets, il y a au plus n(n-1)/2 arêtes.
- Un graphe est connexe si on peut aller de tout sommet à tout autre sommet.
2. LE DICTIONNAIRE D'ADJACENCE
C'est la représentation à connaître par cœur : chaque clé est un sommet, chaque valeur la liste de ses voisins.
[[schema:graphe4]]
g = {
  'A': ['B', 'C'],
  'B': ['A', 'D'],
  'C': ['A', 'D'],
  'D': ['B', 'C']
}
3. AUTRES REPRÉSENTATIONS
- matrice d'adjacence : un tableau n × n de 0 et de 1. Rapide pour tester l'existence d'une arête, coûteux en mémoire ;
- liste d'arêtes : une liste de couples (u, v). Compacte mais lente pour trouver les voisins.
PARTIE 2. PARCOURS
1. PARCOURS EN LARGEUR (BFS)
On explore le graphe par couches de distance croissante : tous les sommets à distance 1, puis 2, etc. On utilise une file.
from collections import deque

def parcours_largeur(g, depart):
  vus = [depart]
  file = deque([depart])
  while file:
      u = file.popleft()
      for v in g[u]:
          if v not in vus:
              vus.append(v)
              file.append(v)
  return vus
2. PARCOURS EN PROFONDEUR (DFS)
On explore le plus loin possible avant de revenir en arrière : c'est une pile (ou la récursivité).
def parcours_profondeur(g, depart, vus=None):
  if vus is None:
      vus = []
  vus.append(depart)
  for v in g[depart]:
      if v not in vus:
          parcours_profondeur(g, v, vus)
  return vus
3. RETENIR
- Le BFS donne les distances en nombre d'arêtes : c'est lui qui sert à trouver le plus court chemin dans un graphe non pondéré.
- Le DFS sert à tester la connexité et à détecter les cycles.
- Les deux parcours sont en O(n + m) : n sommets, m arêtes. Utiliser une liste « vus » évite de tourner en rond.
4. PLUS COURT CHEMIN EN NOMBRE D'ARÊTES
def distances(g, depart):
  dist = {depart: 0}
  file = deque([depart])
  while file:
      u = file.popleft()
      for v in g[u]:
          if v not in dist:
              dist[v] = dist[u] + 1
              file.append(v)
  return dist
5. DÉTECTER UN CYCLE (idée)
Un cycle existe si, pendant un parcours en profondeur, on rencontre un sommet déjà visité qui n'est pas le sommet d'où l'on vient. Sur un graphe orienté, il faut en plus distinguer « en cours d'exploration » et « terminé ».
Pour vous entraîner : construisez un dictionnaire d'adjacence à partir d'une liste d'arêtes, écrivez BFS et DFS, puis cherchez un chemin entre deux sommets. Les exercices du site et les sujets de bac « graphes » sont la suite logique.""",
    },
    # =====================================================================
    {
        "id": "c-algo-graphes",
        "title": "Algorithmes sur les graphes",
        "level": "T",
        "theme": "Algorithmique",
        "summary": "Les trois parcours (récursif, file, pile), recherche de chemin, énumération de tous les chemins, plus court chemin pondéré, connexité et cycles.",
        "sources": [
            ("Cours de Gilles Lassus — Graphes", G + "T1_Structures_de_donnees/1.4_Graphes/cours/"),
            ("TP Labyrinthe (graphes)", G + "T1_Structures_de_donnees/1.4_Graphes/TP_Labyrinthe/"),
            ("Pixees — graphes", PIX + "graphes/"),
            ("e-nsi — exercices de type bac", ENSI),
        ],
        "content": """Algorithmes sur les graphes
Le chapitre « Graphes » a posé le vocabulaire et les deux grands parcours. Ici on programme ce que le bac attend : les trois parcours à connaître par cœur (récursif, file, pile), la recherche de chemin, l'énumération de tous les chemins d'un graphe pondéré et le plus court chemin. Tout se joue sur le dictionnaire d'adjacence.

PARTIE 1. LES TROIS PARCOURS À CONNAÎTRE PAR CŒUR
1. RÉCURSIF, FILE, PILE
Le même graphe peut être visité dans des ordres différents selon la structure utilisée et le moment du marquage. Les trois versions ci-dessous sont celles d'un devoir surveillé de Terminale : elles doivent être sues par cœur.
- le parcours récursif marque le sommet dès l'entrée et descend à fond : c'est un parcours en profondeur ;
- le parcours avec une file marque dès l'enfilement et explore couche par couche : c'est le parcours en largeur ;
- le parcours avec une pile marque au dépilement : les voisins ressortent en ordre inverse.
2. LE CODE DES TROIS VERSIONS
Les fonctions utilisent la file du module collections : pensez à « from collections import deque ».
  def parcours_recursif(g, depart, visites=None):
      if visites is None:
          visites = []
      visites.append(depart)
      for v in g[depart]:
          if v not in visites:
              parcours_recursif(g, v, visites)
      return visites
  def parcours_largeur(g, depart):
      file = deque([depart])
      decouverts = {depart}
      affiche = []
      while file:
          s = file.popleft()
          affiche.append(s)
          for v in g[s]:
              if v not in decouverts:
                  decouverts.add(v)
                  file.append(v)
      return affiche
  def parcours_pile(g, depart):
      pile = [depart]
      visites = set()
      affiche = []
      while pile:
          s = pile.pop()
          if s not in visites:
              visites.add(s)
              affiche.append(s)
              for v in g[s]:
                  if v not in visites:
                      pile.append(v)
      return affiche
3. RETENIR
- l'ordre d'affichage dépend du moment du marquage (entrée, enfilement, dépilement) et de la structure : la file explore en largeur, la pile explore en profondeur avec les voisins inversés ;
- les trois parcours visitent exactement les sommets accessibles depuis le départ : même ensemble obtenu, ordres différents ;
- les voisins sont pris dans l'ordre du dictionnaire (ou alphabétique) : c'est ce qui rend l'exercice prévisible et vérifiable.

PARTIE 2. EXISTE-T-IL UN CHEMIN ?
1. UNE FONCTION DE RECHERCHE DE CHEMIN
Une variation du parcours récursif répond à la question « peut-on aller de A à B ? » :
  def existe_chemin(g, depart, arrive, visites=None):
      if depart == arrive:
          return True
      if visites is None:
          visites = set()
      visites.add(depart)
      for v in g[depart]:
          if v not in visites and existe_chemin(g, v, arrive, visites):
              return True
      return False
2. RETENIR
- « existe-t-il un chemin… » est un problème de décision : la fonction renvoie True ou False ;
- l'ensemble des sommets déjà visités est indispensable : sans lui, la fonction tournerait en rond dès que le graphe contient un cycle.

PARTIE 3. TOUS LES CHEMINS ET LE PLUS COURT
1. ÉNUMÉRER TOUS LES CHEMINS SIMPLES
Un chemin simple ne repasse jamais par un sommet déjà visité. La récursion construit le chemin courant avec chemin + [v], qui crée une nouvelle liste à chaque appel : c'est ce qui permet le retour arrière.
  def tous_chemins(g, depart, arrive):
      def aux(s, chemin):
          if s == arrive:
              return [chemin]
          res = []
          for v in g[s]:
              if v not in chemin:
                  res.extend(aux(v, chemin + [v]))
          return res
      return aux(depart, [depart])
2. LE PLUS COURT CHEMIN DANS UN GRAPHE PONDÉRÉ
Dans un réseau routier, les arêtes portent des distances : le graphe devient un dictionnaire de dictionnaires (sommet, voisin, poids). On additionne les poids le long du chemin, puis on prend le minimum :
  def longueur_chemin(reseau, chemin):
      total = 0
      for i in range(1, len(chemin)):
          total += reseau[chemin[i - 1]][chemin[i]]
      return total
  def chemin_plus_court(reseau, depart, arrive):
      candidats = [(longueur_chemin(reseau, c), c) for c in tous_chemins(reseau, depart, arrive)]
      return min(candidats)
Le min compare d'abord le premier élément des couples, donc la longueur : il renvoie le couple (longueur, chemin) gagnant.
3. RETENIR
- un graphe à n sommets possède au plus n! chemins simples : le nombre est fini, donc l'énumération est calculable, mais le coût explose dès que n grandit ;
- min sur des couples (longueur, chemin) trie par longueur d'abord : une astuce de comparaison à connaître ;
- sur de grands graphes pondérés, on remplace la force brute par l'algorithme de Dijkstra (hors programme de NSI).

PARTIE 4. APPLICATIONS CLASSIQUES
1. CONNEXITÉ
Un graphe non orienté est connexe si un parcours depuis un sommet quelconque atteint tous les autres :
  def est_connexe(g):
      for s in g:
          if len(parcours_largeur(g, s)) != len(g):
              return False
      return True
2. DÉTECTER UN CYCLE (GRAPHE NON ORIENTÉ)
Pendant un parcours en profondeur, recontrer un sommet déjà visité autre que le sommet d'où l'on vient signale un cycle :
  def contient_cycle(g):
      visites = set()
      for s in g:
          if s not in visites and cherche_cycle(g, s, visites, None):
              return True
      return False
  def cherche_cycle(g, s, visites, parent):
      visites.add(s)
      for v in g[s]:
          if v == parent:
              continue
          if v in visites or cherche_cycle(g, v, visites, s):
              return True
      return False
3. COMPLEXITÉ
- un parcours, largeur ou profondeur, est en O(n + m) : chaque sommet et chaque arête sont traités au plus une fois ;
- la connexité et la détection de cycle sont de simples parcours : même complexité O(n + m) ;
- l'énumération de tous les chemins est en O(n!) au pire cas : réservée aux petits graphes.
Pour vous entraîner : refaites le devoir surveillé n°7 en version interactive (bouton ci-dessous, ou menu Terminale) : matrices d'adjacence à compléter, ordres de parcours à reconstruire en cliquant sur le graphe, plus court chemin animé pas à pas. Puis écrivez une fonction voisins_tries(g, s) et vérifiez que vos trois parcours donnent les ordres annoncés sur un graphe à six sommets.""",
    },
    # =====================================================================
    {
        "id": "c-piles-files",
        "title": "Listes, piles et files",
        "level": "T",
        "theme": "Structures de données",
        "summary": "Structures linéaires, LIFO et FIFO, opérations, implémentation avec une liste ou deux indices.",
        "sources": [
            ("Cours de Gilles Lassus — listes, piles, files", G + "T1_Structures_de_donnees/1.1_Listes_Piles_Files/cours/"),
            ("Exercices", G + "T1_Structures_de_donnees/1.1_Listes_Piles_Files/exercices/"),
        ],
        "content": """Listes, piles et files
Les piles et les files sont les deux structures linéaires du programme. La question de cours la plus fréquente : savoir laquelle choisir et justifier par LIFO ou FIFO.

PARTIE 1. LES DEUX STRUCTURES
1. LA PILE (LIFO)
Une pile fonctionne comme une pile d'assiettes : on ajoute et on retire toujours au même endroit, le sommet. Le dernier élément empilé est le premier sorti : Last In, First Out.
- empiler(x) : ajouter x au sommet ;
- dépiler() : retirer l'élément du sommet ;
- sommet() / est_vide().
1. LA FILE (FIFO)
Une file fonctionne comme une file d'attente : on ajoute à l'arrière, on retire à l'avant. Le premier entré est le premier sorti : First In, First Out.
- enfiler(x) : ajouter x à l'arrière ;
- défiler() : retirer l'élément de l'avant.
1. RETENIR
- Pile = LIFO : parcours en profondeur, annulation (Ctrl+Z), calcul d'une expression en notation polonaise inversée.
- File = FIFO : parcours en largeur, ordonnancement de processus, file d'impression.
- En Python, on utilise une liste pour une pile (append / pop) et collections.deque pour une file (append / popleft), car retirer le premier élément d'une liste coûte O(n).
2. EN PYTHON
pile = []
pile.append(1)      # empiler
pile.append(2)
pile.pop()          # -> 2  (dépiler)

from collections import deque
file = deque()
file.append('a')    # enfiler
file.append('b')
file.popleft()      # -> 'a' (défiler)
3. IMPLÉMENTATION « MAISON » D'UNE FILE
On utilise une liste et deux indices pour ne pas décaler les éléments.
class File:
  def __init__(self):
      self.contenu = []
      self.debut = 0
  def enfiler(self, x):
      self.contenu.append(x)
  def defiler(self):
      x = self.contenu[self.debut]
      self.debut += 1
      return x
  def est_vide(self):
      return self.debut == len(self.contenu)
PARTIE 2. APPLICATIONS CLASSIQUES
1. VÉRIFIER UN PARENTHÉSAGE
def bien_parenthese(texte):
  pile = []
  for c in texte:
      if c == '(':
          pile.append(c)
      elif c == ')':
          if not pile:
              return False
          pile.pop()
  return not pile
2. RETENIR
- Ce test se fait avec une pile : chaque fermante doit correspondre à la dernière ouvrante rencontrée.
- Avec une file, on obtiendrait un autre comportement : c'est un piège classique de QCM.
Pour vous entraîner : implémentez une pile et une file avec les opérations du programme, puis refaites l'exercice de parenthésage avec plusieurs types de parenthèses.""",
    },
    # =====================================================================
    {
        "id": "c-poo",
        "title": "Programmation orientée objet",
        "level": "T",
        "theme": "Langages et programmation",
        "summary": "Classes, objets, attributs, méthodes, constructeur, méthodes spéciales, encapsulation.",
        "sources": [
            ("Cours de Gilles Lassus — POO", G + "T2_Programmation/2.1_Programmation_Orientee_Objet/cours/"),
            ("TP d'introduction à la POO", G + "T2_Programmation/2.1_Programmation_Orientee_Objet/TP/"),
            ("Exercices POO", G + "T2_Programmation/2.1_Programmation_Orientee_Objet/exercices/"),
        ],
        "content": """Programmation orientée objet
Un objet regroupe des données (attributs) et des fonctions qui les manipulent (méthodes). La POO structure tous les exercices de bac récents : un exercice sur trois environ définit une classe à compléter.

PARTIE 1. CLASSES ET OBJETS
1. LE VOCABULAIRE
- classe : le modèle, le moule (par exemple Compte) ;
- objet (ou instance) : un exemplaire créé à partir de la classe (le compte d'Alice) ;
- attribut : une donnée de l'objet (self.solde) ;
- méthode : une fonction de l'objet, qui reçoit self en premier paramètre ;
- constructeur : la méthode __init__, appelée à la création.
[[schema:classe]]
1. RETENIR
- Une classe est un type, un objet est une valeur de ce type.
- self désigne l'objet sur lequel la méthode est appelée : c'est ce qui permet à chaque objet d'avoir ses propres attributs.
2. DÉFINIR UNE CLASSE
class Compte:
  def __init__(self, titulaire, solde=0):
      self.titulaire = titulaire
      self.solde = solde

  def deposer(self, montant):
      self.solde += montant

  def retirer(self, montant):
      if montant > self.solde:
          raise ValueError('solde insuffisant')
      self.solde -= montant

  def __repr__(self):
      return f'Compte de {self.titulaire} : {self.solde} euros'

c = Compte('Alice', 100)
c.deposer(50)      # appel de méthode
print(c.solde)     # 150
PARTIE 2. CE QU'ON DEMANDE AU BAC
1. LES MÉTHODES SPÉCIALES
- __init__ : constructeur ;
- __repr__ : affichage lisible d'un objet (utilisé par print) ;
- __eq__ : égalité entre deux objets ;
- __lt__ : comparaison, utile pour trier des objets.
def __eq__(self, autre):
  return self.titulaire == autre.titulaire and self.solde == autre.solde
2. COMPLÉTER UNE CLASSE
La consigne type : « recopiez et complétez la méthode … ». Les points sont presque toujours sur :
- l'accès aux attributs avec self. ;
- la boucle sur une liste ou un dictionnaire d'attributs ;
- l'appel d'une méthode d'un autre objet (self.gauche.taille() dans un arbre).
3. RETENIR
- Un attribut de classe est partagé, un attribut d'instance est propre à l'objet (self.x = …).
- Une méthode qui ne modifie rien renvoie une valeur ; une méthode qui modifie l'objet ne renvoie souvent rien.
- En Python, tout attribut est public : la convention est de préfixer par _ un attribut que l'on considère interne.
PARTIE 3. ERREURS FRÉQUENTES
1. OUBLIER SELF
- def deposer(montant) sans self échoue à l'appel c.deposer(10).
- Appeler self.deposer() dans une méthode sans parenthèses ne fait rien.
1. CRÉER UN ATTRIBUT DANS UNE MÉTHODE
Un attribut créé dans une méthode n'existe qu'après l'appel de cette méthode : c'est une source de bugs fréquente, mieux vaut tout initialiser dans __init__.
Pour vous entraîner : écrivez une classe File, une classe Noeud d'arbre, puis une classe dont une méthode utilise la récursivité. Ce sont exactement les trois formes demandées au bac.""",
    },
    # =====================================================================
    {
        "id": "c-recursivite",
        "title": "Récursivité",
        "level": "T",
        "theme": "Langages et programmation",
        "summary": "Cas de base, appel récursif, pile d'appels, arbre des appels, méfiance sur le coût.",
        "sources": [
            ("Cours de Gilles Lassus — récursivité", G + "T2_Programmation/2.2_Recursivite/cours/"),
            ("Exercices sur la récursivité", G + "T2_Programmation/2.2_Recursivite/exercices/"),
            ("e-nsi — exercices corrigés", ENSI + "ecrit/"),
        ],
        "content": """Récursivité
Une fonction récursive s'appelle elle-même sur un problème plus petit. C'est la technique demandée au bac pour les arbres, les graphes et de nombreux exercices d'algorithmique.

PARTIE 1. LA STRUCTURE D'UNE FONCTION RÉCURSIVE
1. LES DEUX INGRÉDIENTS
- un cas de base : la situation où l'on répond sans rappeler la fonction ;
- un appel récursif : sur une donnée strictement plus petite, qui doit finir par atteindre le cas de base.
def factorielle(n):
  if n <= 1:                  # cas de base
      return 1
  return n * factorielle(n-1) # appel récursif
1. RETENIR
- Sans cas de base, l'appel s'appelle indéfiniment : RecursionError (profondeur maximale de récursion atteinte).
- La condition d'arrêt est la première question posée quand un exercice donne une fonction à trous.
2. COMMENT ÇA MARCHE : LA PILE D'APPELS
- Chaque appel crée un nouveau cadre avec ses paramètres et ses variables locales.
- Les appels s'empilent, puis se dépilent en renvoyant leurs valeurs : c'est une pile d'appels (LIFO).
def somme(liste):
  if liste == []:
      return 0
  return liste[0] + somme(liste[1:])
PARTIE 2. EXEMPLES À CONNAÎTRE
1. PARCOURIR UNE STRUCTURE
La récursivité est naturelle sur une structure définie récursivement : liste (tête et queue), arbre (nœud et sous-arbres), chaîne de caractères. Ci-dessous, somme([1, 2, 3]) se calcule en 1 + (2 + (3 + 0)) = 6.
def compte(car, mot):
  if mot == '':
      return 0
  return (1 if mot[0] == car else 0) + compte(car, mot[1:])
2. DIVISER POUR RÉGNER
def recherche_dichotomique(t, x, debut=0, fin=None):
  if fin is None:
      fin = len(t) - 1
  if debut > fin:
      return None
  milieu = (debut + fin) // 2
  if t[milieu] == x:
      return milieu
  if x < t[milieu]:
      return recherche_dichotomique(t, x, debut, milieu - 1)
  return recherche_dichotomique(t, x, milieu + 1, fin)
3. RETENIR
- Le coût d'un appel récursif se lit sur l'arbre des appels : nombre d'appels × coût d'un appel.
- La dichotomie sur n éléments fait environ log2(n) appels : c'est un O(log n) quand le découpage est gratuit.
- Une récursion naïve (Fibonacci, somme(liste[1:])) peut refaire le même travail de nombreuses fois : la programmation dynamique corrige cela.
4. RÉÉCRIRE EN ITÉRATIF
Toute fonction récursive peut s'écrire avec une boucle et éventuellement une pile explicite : c'est parfois demandé en seconde question.
def factorielle_iterative(n):
  resultat = 1
  for k in range(2, n + 1):
      resultat = resultat * k
  return resultat
Pour vous entraîner : écrivez compte, puis puissance(x, n) en récursif, puis la version itérative, et comparez le nombre d'appels pour n = 10.""",
    },
    # =====================================================================
    {
        "id": "c-dp",
        "title": "Diviser pour régner et programmation dynamique",
        "level": "T",
        "theme": "Algorithmique",
        "summary": "Décomposer un problème, tri fusion, mémoïsation, rendu de monnaie, coûts et limites.",
        "sources": [
            ("Cours — diviser pour régner", G + "T3_Algorithmique/3.1_Diviser_pour_regner/cours/"),
            ("Cours — programmation dynamique", G + "T3_Algorithmique/3.2_Programmation_dynamique/cours/"),
            ("TP rendu de monnaie", G + "T3_Algorithmique/3.2_Programmation_dynamique/TP_rendu_monnaie/"),
        ],
        "content": """Diviser pour régner et programmation dynamique
Deux méthodes d'algorithmique qui reviennent chaque année au bac, souvent sous la forme « quel est le coût de cet algorithme ? » ou « complétez la fonction récursive ».

PARTIE 1. DIVISER POUR RÉGNER
1. LE PRINCIPE EN TROIS TEMPS
- diviser : découper le problème en sous-problèmes de même nature, plus petits ;
- régner : résoudre récursivement chaque sous-problème ;
- combiner : reconstruire la solution à partir des solutions des sous-problèmes.
1. EXEMPLE : LE TRI FUSION
def fusion(g, d):
  resultat, i, j = [], 0, 0
  while i < len(g) and j < len(d):
      if g[i] <= d[j]:
          resultat.append(g[i]); i += 1
      else:
          resultat.append(d[j]); j += 1
  return resultat + g[i:] + d[j:]

def tri_fusion(t):
  if len(t) <= 1:
      return t
  milieu = len(t) // 2
  return fusion(tri_fusion(t[:milieu]), tri_fusion(t[milieu:]))
1. RETENIR
- Le tri fusion est en O(n log n) dans tous les cas : log n niveaux de découpage, O(n) opérations par niveau.
- La dichotomie est le cas le plus simple de « diviser pour régner » : un seul sous-problème est traité, d'où un coût en O(log n).
PARTIE 2. PROGRAMMATION DYNAMIQUE
1. LE PRINCIPE
On découpe aussi le problème en sous-problèmes, mais les sous-problèmes se recoupent : on mémorise les résultats déjà calculés pour ne pas les recalculer. C'est la mémoïsation (approche « top-down ») ou le remplissage d'un tableau (approche « bottom-up »).
1. EXEMPLE NAÏF : FIBONACCI
def fib(n):
  if n < 2:
      return n
  return fib(n-1) + fib(n-2)
Ce calcul fait un nombre d'appels exponentiel : fib(30) dépasse le million d'appels. Le même fib(20) est recalculé de nombreuses fois.
2. VERSION MÉMOÏSÉE
memo = {}
def fib(n):
  if n < 2:
      return n
  if n not in memo:
      memo[n] = fib(n-1) + fib(n-2)
  return memo[n]
Chaque fib(n) n'est calculé qu'une fois : le coût passe de O(2^n) à O(n).
3. VERSION ITÉRATIVE (BOTTOM-UP)
def fib(n):
  a, b = 0, 1
  for _ in range(n):
      a, b = b, a + b
  return a
4. RENDU DE MONNAIE
def rendu(somme, pieces):
  # nombre minimal de pièces pour atteindre la somme
  INF = float('inf')
  best = [0] + [INF] * somme
  for s in range(1, somme + 1):
      for p in pieces:
          if p <= s:
              best[s] = min(best[s], 1 + best[s - p])
  return best[somme]
5. RETENIR
- Diviser pour régner : sous-problèmes indépendants, pas de mémoire.
- Programmation dynamique : sous-problèmes qui se répètent, on mémorise (dictionnaire ou tableau).
- Un algorithme glouton choisit le meilleur localement sans revenir en arrière : il est rapide mais pas toujours optimal (rendu de monnaie avec 1, 3, 4 pour 6).
Pour vous entraîner : codez tri_fusion, fibonacci mémoïsé et le rendu de monnaie, puis comptez les appels avec un compteur global.""",
    },
    # =====================================================================
    {
        "id": "c-sql",
        "title": "Bases de données relationnelles et langage SQL",
        "level": "T",
        "theme": "Bases de données",
        "summary": "Modèle relationnel, clés, schéma, SELECT/WHERE/ORDER BY/JOIN, INSERT, UPDATE, DELETE.",
        "sources": [
            ("Cours de Gilles Lassus — modèle relationnel", G + "T4_Bases_de_donnees/4.1_Modele_relationnel/cours/"),
            ("Cours de Gilles Lassus — langage SQL", G + "T4_Bases_de_donnees/4.2_Langage_SQL/cours/"),
            ("Exercices SQL (écrit)", G + "T4_Bases_de_donnees/4.2_Langage_SQL/02_exercices_ecrit/"),
        ],
        "content": """Bases de données relationnelles et langage SQL
Un exercice sur trois au bac porte sur les bases de données : schéma relationnel, requêtes SQL, parfois Python et SQL mélangés. C'est l'exercice le plus rentable à travailler.

PARTIE 1. LE MODÈLE RELATIONNEL
1. LE VOCABULAIRE
- relation (table) : un ensemble de lignes (nuplets) décrites par des attributs (colonnes) ;
- domaine : le type des valeurs d'un attribut (INT, TEXT, DATE…) ;
- clé primaire : un attribut (ou un groupe) qui identifie chaque ligne de façon unique ;
- clé étrangère : un attribut qui fait référence à la clé primaire d'une autre table ;
- schéma relationnel : la description des tables et des clés, par exemple eleve(id INT, nom TEXT, #id_classe) où # signale une clé étrangère.
[[schema:relationnel]]
1. RETENIR
- Une clé primaire ne peut pas être nulle et identifie une ligne ; une clé étrangère garantit l'intégrité référentielle.
- Une anomalie classique : une donnée répétée dans plusieurs lignes doit être extraite dans une table à part.
- Le SGBD assure la persistance, les accès concurrents, l'efficacité des requêtes et la sécurité des accès.
PARTIE 2. LES REQUÊTES D'INTERROGATION
1. SELECT, FROM, WHERE
SELECT titre, annee
FROM livre
WHERE annee >= 1990
ORDER BY annee DESC;
- SELECT liste les colonnes (ou * pour toutes) ;
- FROM indique la table ;
- WHERE filtre les lignes (opérateurs =, <>, <, >, <=, >=, IN, LIKE, BETWEEN, IS NULL) ;
- ORDER BY trie (ASC par défaut, DESC pour décroissant).
1. RETENIR
- L'ordre d'écriture est SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY, mais l'ordre d'évaluation commence par FROM.
- LIKE '%Astérix%' : % remplace une chaîne quelconque, _ un caractère.
- Les chaînes sont entre apostrophes simples en SQL.
2. AGRÉGATS ET GROUP BY
SELECT editeur, COUNT(*) AS nb, AVG(annee) AS moyenne
FROM livre
GROUP BY editeur
HAVING COUNT(*) > 2
ORDER BY nb DESC;
- fonctions d'agrégation : COUNT, SUM, AVG, MIN, MAX ;
- GROUP BY regroupe les lignes ; HAVING filtre les groupes (alors que WHERE filtre les lignes).
3. JOINTURES
SELECT e.nom, c.libelle
FROM eleve e
JOIN classe c ON e.id_classe = c.id
WHERE c.niveau = 'T';
Une jointure rapproche deux tables par une clé étrangère. Sans condition de jointure, on obtient un produit cartésien, presque toujours faux.
PARTIE 3. MODIFIER LES DONNÉES
1. INSERT, UPDATE, DELETE
INSERT INTO eleve (id, nom, id_classe)
VALUES (42, 'Ada', 3);

UPDATE eleve
SET nom = 'Lovelace'
WHERE id = 42;

DELETE FROM eleve
WHERE id = 42;
1. RETENIR
- Un UPDATE ou un DELETE sans WHERE s'applique à toutes les lignes : c'est l'erreur classique et elle est irréversible.
- L'ordre des opérations compte quand des clés étrangères sont en jeu : on insère d'abord la ligne référencée, on supprime d'abord les lignes qui la référencent.
PARTIE 4. SQL ET PYTHON
1. LE MODULE sqlite3
import sqlite3
connexion = sqlite3.connect('base.db')
curseur = connexion.cursor()
curseur.execute('SELECT titre FROM livre WHERE annee > ?', (1990,))
for ligne in curseur.fetchall():
  print(ligne)
connexion.close()
Le paramètre ? (requête paramétrée) évite les injections SQL : c'est une question de sécurité fréquente au bac.
Pour vous entraîner : écrivez le schéma d'une base de livres, puis les requêtes de sélection, d'agrégation et de mise à jour. Refaites ensuite les exercices SQL des annales.""",
    },
    # =====================================================================
    {
        "id": "c-reseaux",
        "title": "Réseaux, protocoles et routage",
        "level": "T",
        "theme": "Architecture et réseaux",
        "summary": "Adresses IP et masques, CIDR, routeurs, protocoles RIP et OSPF, calcul de chemins.",
        "sources": [
            ("Cours — protocoles de routage", G + "T5_Architecture_materielle/5.3_Protocoles_de_routage/cours/"),
            ("Exercices — routage", G + "T5_Architecture_materielle/5.3_Protocoles_de_routage/exercices/"),
            ("Pixees — réseaux", PIX + "reseaux/"),
        ],
        "content": """Réseaux, protocoles et routage
L'exercice réseau demande de lire un schéma, de calculer des adresses de sous-réseaux et d'appliquer RIP ou OSPF à la main. Ce sont des points faciles quand la méthode est sue.

PARTIE 1. ADRESSES IP ET MASQUES
1. ADRESSE ET MASQUE
- une adresse IPv4 s'écrit en 4 octets décimaux (192.168.1.10) ; chaque octet vaut entre 0 et 255 ;
- le masque indique la partie réseau et la partie hôte : 255.255.255.0 = /24, soit 24 bits de réseau et 8 bits d'hôtes ;
- notation CIDR : 192.168.1.0/24 désigne le réseau, 192.168.1.10/24 l'adresse d'une machine de ce réseau.
1. RETENIR
- Un réseau /n contient 2^(32-n) adresses au total, dont 2^(32-n) - 2 adresses utilisables (on retire l'adresse de réseau et l'adresse de diffusion).
- Pour trouver l'adresse du réseau, on met à 0 les bits de la partie hôte ; pour la diffusion, on les met à 1.
- La passerelle est le routeur qui permet de sortir du réseau local.
2. EXEMPLE DE CALCUL
192.168.1.130 avec le masque 255.255.255.192 (/26) :
- 130 = 10000010 en binaire ; le masque /26 garde les 26 premiers bits ;
- le bloc de 64 adresses contenant 130 va de 128 à 191 ;
- adresse de réseau : 192.168.1.128 ; diffusion : 192.168.1.191.
PARTIE 2. ROUTAGE
1. LE RÔLE DU ROUTEUR
Un routeur relie des réseaux. Il consulte sa table de routage pour choisir l'interface de sortie. Une table contient des lignes destination / masque / passerelle / interface, plus éventuellement une métrique.
1. LE PROTOCOLE RIP
- chaque routeur échange avec ses voisins la distance (en nombre de sauts) vers les réseaux connus ;
- on retient le chemin de plus petit nombre de sauts, avec un maximum de 15 ;
- algorithme de type Bellman-Ford : à chaque tour, on compare les routes connues et on garde la meilleure.
[[schema:rip]]
2. LE PROTOCOLE OSPF
- chaque routeur connaît la carte complète du réseau et calcule les plus courts chemins (algorithme de Dijkstra) ;
- la métrique est un coût, souvent 10^8 / débit, donc un lien rapide a un coût faible ;
- OSPF choisit le chemin de coût total minimal, pas forcément le plus court en nombre de sauts.
3. RETENIR
- RIP compte les sauts, OSPF additionne des coûts : deux algorithmes peuvent donner deux chemins différents, c'est la question classique du bac.
- Lorsqu'un lien tombe, il faut recalculer la table : RIP converge lentement (comptage à l'infini), OSPF plus vite.
Pour vous entraîner : calculez le réseau et la diffusion de plusieurs adresses avec des masques /24 à /30, puis appliquez RIP et OSPF sur le schéma d'un exercice d'annale.""",
    },
    # =====================================================================
    {
        "id": "c-processus",
        "title": "Gestion des processus et des ressources",
        "level": "T",
        "theme": "Architecture et réseaux",
        "summary": "États d'un processus, ordonnancement, tourniquet, interblocage, synchronisation.",
        "sources": [
            ("Cours — gestion des processus", G + "T5_Architecture_materielle/5.2_Gestion_des_processus/cours/"),
            ("Exercices — processus", G + "T5_Architecture_materielle/5.2_Gestion_des_processus/exercices/"),
        ],
        "content": """Gestion des processus et des ressources
Le système d'exploitation partage le processeur entre plusieurs processus. Les questions portent sur les états, l'ordonnancement (souvent le tourniquet) et l'interblocage.

PARTIE 1. PROCESSUS ET ÉTATS
1. LES TROIS ÉTATS
- élu (en cours d'exécution) : il utilise le processeur ;
- prêt : il ne demande qu'à s'exécuter, il attend son tour ;
- bloqué : il attend un événement (fin d'entrée-sortie, ressource, autre processus).
1. RETENIR
- Un seul processus est élu sur un cœur à un instant donné : c'est l'ordonnanceur qui choisit, selon une politique (tourniquet, priorité, premier arrivé).
- La préemption : le système peut retirer le processeur à un processus (par exemple à la fin de son quantum) pour en élire un autre.
PARTIE 2. ORDONNANCEMENT
1. LE TOURNIQUET (ROUND-ROBIN)
- les processus prêts forment une file ;
- l'élu dispose d'un quantum (un temps maximal) ;
- à la fin du quantum, il retourne en fin de file s'il n'a pas terminé.
[[schema:tourniquet]]
1. CALCULER UN ORDONNANCEMENT
Sur une frise, on avance de quantum en quantum : à chaque étape, on traite le premier de la file, on le fait avancer de la durée demandée ou du quantum, puis on le replace en fin de file. C'est exactement ce que demande le bac, à la main et parfois en Python.
1. RETENIR
- Le temps d'attente d'un processus est le temps total passé dans la file avant sa fin.
- Le tourniquet garantit que chaque processus avance : aucun n'est affamé, mais le temps moyen d'attente dépend du quantum.
PARTIE 3. RESSOURCES PARTAGÉES
1. INTERBLOCAGE (DEADLOCK)
Deux processus s'attendent mutuellement : P1 détient la ressource A et attend B, P2 détient B et attend A. Aucun ne peut avancer.
- conditions d'un interblocage : exclusion mutuelle, attente d'une ressource détenue par un autre, pas de reprise des ressources, attente circulaire ;
- on le prévient en imposant un ordre de prise des ressources ou en allouant toutes les ressources à la fois.
1. RETENIR
- Un interblocage n'est pas une boucle infinie de calcul : les processus sont bloqués, ils n'utilisent même pas le processeur.
- La synchronisation (verrous, sémaphores) protège les données partagées mais peut créer un interblocage si l'on ne respecte pas un ordre global.
Pour vous entraîner : construisez la frise d'un ordonnancement tourniquet avec 3 processus et un quantum de 2, puis calculez le temps d'attente de chacun.""",
    },
    # =====================================================================
    {
        "id": "c-securite",
        "title": "Sécurisation des communications et cryptographie",
        "level": "T",
        "theme": "Architecture et réseaux",
        "summary": "Chiffrement symétrique et asymétrique, HTTPS, signature, hachage, clés publiques.",
        "sources": [
            ("Cours — cryptographie", G + "T5_Architecture_materielle/5.4_Cryptographie/cours/"),
            ("Exercices — cryptographie", G + "T5_Architecture_materielle/5.4_Cryptographie/exercices/"),
        ],
        "content": """Sécurisation des communications et cryptographie
Depuis 2024, la sécurisation des communications est une entrée prépondérante du programme : on la rencontre dans un exercice réseau ou POO.

PARTIE 1. CHIFFREMENT
1. SYMÉTRIQUE
Une même clé sert à chiffrer et à déchiffrer (César, XOR, AES). C'est rapide, mais il faut transmettre la clé de façon sûre : c'est le problème du partage de clé.
1. ASYMÉTRIQUE
Deux clés liées : une clé publique pour chiffrer, une clé privée pour déchiffrer (RSA). On peut publier sa clé publique sans risque. C'est plus lent que le symétrique.
1. RETENIR
- Le chiffrement asymétrique résout le partage de clé mais ne remplace pas le symétrique : on l'utilise pour échanger une clé de session.
- HTTPS combine les deux : l'asymétrique sert à négocier une clé, puis les données circulent chiffrées en symétrique.
[[schema:handshake]]
2. EXEMPLE : CHIFFREMENT DE CÉSAR
def cesar(texte, decalage):
  resultat = ''
  for c in texte:
      if c.isalpha():
          base = ord('A') if c.isupper() else ord('a')
          resultat += chr((ord(c) - base + decalage) % 26 + base)
      else:
          resultat += c
  return resultat
PARTIE 2. AUTHENTIFICATION ET INTÉGRITÉ
1. HACHAGE
Une fonction de hachage transforme un message en une empreinte de taille fixe, non réversible (SHA-256). Deux fichiers différents ont des empreintes différentes : on s'en sert pour vérifier l'intégrité d'un téléchargement.
1. SIGNATURE
On chiffre l'empreinte du message avec la clé privée de l'émetteur : tout le monde peut vérifier avec la clé publique que le message vient bien de lui et n'a pas été modifié.
1. RETENIR
- Chiffrer protège la confidentialité, signer garantit l'authenticité et l'intégrité : ce sont deux objectifs différents.
- Un mot de passe n'est jamais stocké en clair mais sous forme d'empreinte (avec un sel).
Pour vous entraîner : codez César et XOR, puis expliquez dans un paragraphe pourquoi HTTPS utilise les deux types de chiffrement.""",
    },
    # =====================================================================
    {
        "id": "c-calculabilite",
        "title": "Calculabilité et décidabilité",
        "level": "T",
        "theme": "Langages et programmation",
        "summary": "Programme en tant que donnée, machine de Turing, problème de l'arrêt, indécidabilité.",
        "sources": [
            ("Cours — calculabilité et décidabilité", G + "T2_Programmation/2.3_Calculabilite_Decidabilite/cours/"),
            ("Exercices", G + "T2_Programmation/2.3_Calculabilite_Decidabilite/exercices/"),
        ],
        "content": """Calculabilité et décidabilité
Ce chapitre est théorique mais vaut souvent quelques points faciles : il s'agit de comprendre qu'un programme est une donnée et que certains problèmes n'ont pas de solution algorithmique.

PARTIE 1. UN PROGRAMME EST UNE DONNÉE
1. LE PRINCIPE
Un programme peut être lu, écrit, copié, transmis comme n'importe quel fichier texte. On peut donc écrire un programme qui prend un programme en entrée : un interpréteur, un débogueur, un antivirus.
1. RETENIR
- Un programme et sa représentation (code source, fichier exécutable) sont deux choses différentes.
- Un interlblocage ou une boucle infinie ne se détectent pas toujours à l'avance : c'est précisément le problème de l'arrêt.
PARTIE 2. CALCULABILITÉ ET DÉCIDABILITÉ
1. MACHINE DE TURING
Un modèle abstrait de calcul : un ruban infini, une tête de lecture, un ensemble d'états et de règles. Tout ce qui est calculable l'est par une machine de Turing ; c'est la thèse de Church-Turing.
1. DÉCIDER UN PROBLÈME
Un problème est décidable s'il existe un algorithme qui répond oui ou non en un temps fini pour toute entrée. Un problème est indécidable si aucun algorithme ne peut le faire dans tous les cas.
1. LE PROBLÈME DE L'ARRÊT
Peut-on écrire un programme arret(programme, entree) qui dit si programme s'arrête sur entree ? La réponse est non : la démonstration se fait par l'absurde, en construisant un programme qui s'arrête si et seulement s'il ne s'arrête pas.
1. RETENIR
- Indécidable ne veut pas dire « on ne sait pas encore » : cela veut dire qu'aucun algorithme ne peut exister.
- Un problème indécidable en général peut rester décidable sur des cas particuliers (par exemple sur des programmes sans boucle).
Pour vous entraîner : expliquez avec vos mots pourquoi un antivirus ne peut pas détecter tous les programmes malveillants à l'avance.""",
    },
    # =====================================================================
    {
        "id": "c-recherche",
        "title": "Recherche textuelle",
        "level": "T",
        "theme": "Algorithmique",
        "summary": "Recherche naïve, algorithme de Boyer-Moore-Horspool, coût et comparaison.",
        "sources": [
            ("Cours — recherche textuelle", G + "T3_Algorithmique/3.3_Recherche_textuelle/cours/"),
            ("Introduction à BMH", G + "T3_Algorithmique/3.3_Recherche_textuelle/intro_BMH/"),
        ],
        "content": """Recherche textuelle
Chercher un motif dans un texte est un problème quotidien (Ctrl+F, moteurs de recherche, détection de motifs en biologie). Deux algorithmes sont au programme.

PARTIE 1. RECHERCHE NAÏVE
1. LE PRINCIPE
On place le motif sous chaque position possible du texte et on compare caractère par caractère.
def recherche_naive(texte, motif):
  n, m = len(texte), len(motif)
  for i in range(n - m + 1):
      j = 0
      while j < m and texte[i + j] == motif[j]:
          j += 1
      if j == m:
          return i
  return -1
1. RETENIR
- Coût au pire : O(n × m), par exemple avec un texte de aaaaa et un motif aaab.
- Coût au mieux : O(n) quand la première comparaison échoue toujours.
PARTIE 2. BOYER-MOORE-HORSPOOL
1. L'IDÉE : DÉCALAGE VERS LA DROITE
On compare le motif de la droite vers la gauche, et on décale le motif de plusieurs cases d'un coup grâce à une table de décalage calculée à partir du motif : pour chaque caractère, la distance entre sa dernière occurrence et la fin du motif.
def table_decalage(motif):
  m = len(motif)
  table = {}
  for i in range(m - 1):
      table[motif[i]] = m - i - 1
  return table
1. RETENIR
- BMH est en moyenne bien plus rapide que la recherche naïve : on saute plusieurs positions à chaque échec.
- Le pire cas reste en O(n × m), mais il est rare en pratique.
- La recherche textuelle illustre la notion de coût algorithmique : même résultat, deux programmes de vitesse très différente.
2. EXEMPLE DE DÉCALAGE
motif = 'ABCAB', m = 5 : la table donne A -> 3, B -> 1, C -> 2. Si le texte contient X sous la dernière position comparée, on décale de 5 (caractère absent du motif).
Pour vous entraîner : comparez le nombre de comparaisons de la recherche naïve et de BMH sur un texte construit pour piéger la recherche naïve.""",
    },
    # =====================================================================
    {
        "id": "c-somme",
        "title": "Systèmes sur puce et architecture matérielle",
        "level": "T",
        "theme": "Architecture et réseaux",
        "summary": "Modèle de von Neumann, composants d'un SoC, mémoire, registres, assembleur.",
        "sources": [
            ("Cours — systèmes sur puce", G + "T5_Architecture_materielle/5.1_Systemes_sur_puce/cours/"),
            ("Cours — autour de GNU/Linux", G + "T5_Architecture_materielle/5.0_Autour_de_GNU_Linux/cours/"),
        ],
        "content": """Systèmes sur puce et architecture matérielle
Le programme demande de connaître l'architecture d'un ordinateur et le fonctionnement d'un système sur puce. Les questions de bac sont souvent des lectures de schéma.

PARTIE 1. LE MODÈLE DE VON NEUMANN
1. LES QUATRE PARTIES
[[schema:vonneumann]]
- le processeur (CPU) : unité de commande, unité arithmétique et logique (UAL), registres ;
- la mémoire : contient à la fois les programmes et les données ;
- les entrées-sorties : clavier, écran, disque, réseau ;
- les bus : transportent les données, les adresses et les commandes.
1. RETENIR
- Le cycle de base : chercher l'instruction, la décoder, l'exécuter.
- Dans le modèle de von Neumann, programmes et données partagent la même mémoire : c'est ce qui permet à un programme d'être une donnée.
- La mémoire est hiérarchisée : registres (très rapides, minuscules), caches, mémoire vive, puis stockage (lent, volumineux).
PARTIE 2. SYSTÈMES SUR PUCE
1. DÉFINITION
Un système sur puce (SoC, System on Chip) intègre sur une seule puce un processeur, de la mémoire, des contrôleurs d'entrées-sorties et parfois un processeur graphique ou un modem : c'est le cas des smartphones.
1. RETENIR
- Un SoC réduit la consommation et la taille, mais les composants sont difficilement remplaçables.
- Les périphériques communiquent par des bus et des contrôleurs ; le système d'exploitation les pilote.
2. ASSEMBLEUR ET REGISTRES
Un programme en langage machine est une suite d'instructions codées en binaire ; l'assembleur en est la version lisible (MOV, ADD, CMP, BEQ, JMP). Les registres sont de petites mémoires internes au processeur.
MOV R1, 5      # R1 <- 5
ADD R1, R2     # R1 <- R1 + R2
CMP R1, 10     # compare
BEQ fin        # saute si égal
Pour vous entraîner : décrivez le trajet d'un octet depuis le disque jusqu'au registre, puis expliquez pourquoi un SoC consomme moins qu'une carte mère classique.""",
    },
    # =====================================================================
    {
        "id": "c-dict",
        "title": "Dictionnaires et tables de données (Première)",
        "level": "P",
        "theme": "Structures de données",
        "summary": "Dictionnaires, clés et valeurs, parcours, fichiers CSV, recherche en O(1).",
        "sources": [
            ("Cours de Gilles Lassus — dictionnaires", G + "T1_Structures_de_donnees/1.2_Dictionnaires/cours/"),
            ("Exercices", G + "T1_Structures_de_donnees/1.2_Dictionnaires/exercices/"),
            ("Pixees — Première", PIX),
        ],
        "content": """Dictionnaires et tables de données
Les dictionnaires et le traitement de fichiers CSV sont des notions de Première, très souvent réutilisées au bac de Terminale dans les exercices mélangeant Python et bases de données.

PARTIE 1. LE DICTIONNAIRE
1. PRINCIPE
Un dictionnaire associe des clés à des valeurs. On accède à une valeur par sa clé, sans parcourir les autres éléments : c'est ce qui rend la recherche très rapide.
notes = {'Ada': 18, 'Alan': 16, 'Grace': 17}
print(notes['Ada'])       # 18
notes['Linus'] = 15       # ajout
'Ada' in notes            # True
1. RETENIR
- Les clés sont uniques et non modifiables (nombres, chaînes, tuples) ; les valeurs sont quelconques.
- Accéder à une clé absente provoque une KeyError : on teste avec in ou on utilise get.
- Un dictionnaire n'est pas ordonné au sens d'un indice : on le parcourt par ses clés.
2. PARCOURS
for cle in notes:
  print(cle, notes[cle])

for cle, valeur in notes.items():
  print(cle, valeur)

for valeur in notes.values():
  print(valeur)
3. COMPTER AVEC UN DICTIONNAIRE
def compte_lettres(mot):
  d = {}
  for c in mot:
      d[c] = d.get(c, 0) + 1
  return d
PARTIE 2. TABLES ET FICHIERS CSV
1. LIRE UN CSV
import csv
with open('eleves.csv', newline='', encoding='utf-8') as f:
  lignes = list(csv.DictReader(f))
print(lignes[0]['nom'])
1. RETENIR
- Un fichier CSV est un texte : chaque ligne est un enregistrement, séparé par des virgules (ou des points-virgules).
- DictReader renvoie une liste de dictionnaires dont les clés sont les en-têtes : c'est la structure attendue dans la plupart des exercices.
- Rechercher une valeur dans une liste est en O(n) ; avec un dictionnaire indexé par cette valeur, on passe en O(1) en moyenne.
Pour vous entraîner : lisez un CSV de notes, calculez la moyenne par élève, puis triez les élèves par moyenne décroissante.""",
    },
]
