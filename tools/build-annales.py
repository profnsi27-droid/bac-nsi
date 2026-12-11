#!/usr/bin/env python3
"""Génère data/annales.js : catalogue des épreuves écrites de NSI (2021 → 2026).

Sources (relevées le 11/12/2026) :
- Math93, pages « Annales du Bac NSI : épreuve écrite 20xx » (2021 à 2026)
- NSI Meyroneinc, annales 2023
- Cours-NSI (forge Éducation nationale) pour la liste officielle

Chaque épreuve : annee_bac, centre, date_epreuve, variante, sujet_url,
corrections [{l, u}], contenu (thèmes « Ex 1 : … | Ex 2 : … | Ex 3 : … »),
source_url, src, published.

Les liens sont repris des pages de référence ; ils ne sont pas vérifiés
automatiquement ici (voir la page « Outils hors ligne » du site, et
tests/check-links.js pour un contrôle ponctuel).
"""

M93 = "https://math93.com/index.php/annales-du-bac/annales-spe-nsi/"
PIX = "https://pixees.fr/informatiquelycee/term/suj_bac/"
KXS = "https://kxs.fr/sujets/terminale-ecrit"

# Corrigés transversaux (pages de synthèse)
PAGE = {
    "2021": M93 + "annales-du-bac-nsi-epreuve-ecrite-2021",
    "2022": M93 + "annales-du-bac-nsi-epreuve-ecrite-2022",
    "2023": M93 + "annales-du-bac-nsi-epreuve-ecrite-2023",
    "2024": M93 + "annales-du-bac-nsi-epreuve-ecrite-2024",
    "2025": M93 + "annales-du-bac-nsi-epreuve-ecrite-2025",
    "2026": M93 + "bac-nsi-2026-ecrit",
}

PDF = {
    2021: "https://math93.com/images/pdf/annales_bac/Bac_NSI/bac_NSI_2021/",
    2022: "https://math93.com/images/pdf/annales_bac/Bac_NSI/bac_NSI_2022/NSI-2022-EpreuveEcrite/",
    2023: "https://math93.com/images/pdf/annales_bac/Bac_NSI/bac_NSI_2023/NSI-2023-EpreuveEcrite/",
    2024: "https://math93.com/images/pdf/annales_bac/Bac_NSI/bac_NSI_2024/",
    2025: "https://math93.com/images/pdf/annales_bac/Bac_NSI/bac_NSI_2025/",
    2026: "https://www.math93.com/images/pdf/annales_bac/Bac_NSI/bac_NSI_2026/NSI_Epreuve_Ecrite-2026/",
}
MEY = "https://nsimeyroneinc.github.io/NSITerm/officiels/Annales/EE/2023/"

# (annee, centre, date, variante, fichier sujet, [corrigés], contenu)
SUJETS = [
    # ---------- 2021 (5 exercices, sujets de 4 h) ----------
    (2021, "Sujet zéro", None, "Sujet 0", "terminale-2021-sujet-0.pdf",
     [("Pixees", PIX + "2021/correction_sujet_01.pdf")],
     "Ex 1 : Piles, Python | Ex 2 : Récursivité, Python | Ex 3 : Arbres binaires, ABR | Ex 4 : Bases de données | Ex 5 : Réseaux, RIP, OSPF"),
    (2021, "Amérique du Nord", "2021-06-01", "Jour 1 (21-NSIJ1AN1)", "terminale-2021-amerique-nord-sujet-1.pdf",
     [("Pixees", PIX + "2021/correction_sujet_08.pdf")],
     "Ex 1 : Bases de données (parc informatique) | Ex 2 : Routage, processus | Ex 3 : Tableaux, Python | Ex 4 : Arbres binaires | Ex 5 : Piles, files, Python"),
    (2021, "Centres étrangers", "2021-06-02", "Jour 1 (21-NSIJ1G11)", "terminale-2021-centres-etrangers-sujet-1.pdf",
     [("Pixees", PIX + "2021/correction_sujet_06.pdf")],
     "Ex 1 : POO (codage César) | Ex 2 : Dictionnaires, Python | Ex 3 : Arbres binaires de recherche | Ex 4 : Réseaux, masque, binaire | Ex 5 : Piles, Python"),
    (2021, "Centres étrangers", "2021-06-03", "Jour 2 (21-NSIJ2G11)", "terminale-2021-centres-etrangers-sujet-2.pdf",
     [("kxs.fr", KXS)],
     "Ex 1 : Piles, Python | Ex 2 : Tuples, listes, labyrinthe | Ex 3 : Binaire, table de vérité, XOR | Ex 4 : Bases de données | Ex 5 : POO (bandeau à LED)"),
    (2021, "Métropole", "2021-06-08", "Candidat libre · sujet 1 (21-NSIJ1ME2)", "terminale-2021-metropole-candidat-libre-sujet-1.pdf",
     [("kxs.fr", KXS)],
     "Ex 1 : Bases de données (théâtre) | Ex 2 : Piles, POO, Python | Ex 3 : Processus, RIP, OSPF | Ex 4 : Tableaux, labyrinthe | Ex 5 : Diviser pour régner"),
    (2021, "Métropole", "2021-06-09", "Candidat libre · sujet 2 (21-NSIJ2ME2)", "terminale-2021-metropole-candidat-libre-sujet-2.pdf",
     [("kxs.fr", KXS)],
     "Ex 1 : Bases de données (bibliothèque) | Ex 2 : Processus | Ex 3 : ABR, POO | Ex 4 : Récursivité, mélange d'une liste | Ex 5 : Tableaux, Python"),
    (2021, "Métropole", "2021-06-15", "Jour 1 (21-NSIJ1ME1)", "terminale-2021-metropole-sujet-1.pdf",
     [("kxs.fr", KXS)],
     "Ex 1 : ABR, POO | Ex 2 : Processus, booléens | Ex 3 : Bases de données (trains) | Ex 4 : Tri fusion, diviser pour régner | Ex 5 : Réseaux, routage"),
    (2021, "Métropole", "2021-06-16", "Jour 2 (21-NSIJ2ME1)", "terminale-2021-metropole-sujet-2.pdf",
     [("Pixees", PIX + "2021/")],
     "Ex 1 : Arbres, POO | Ex 2 : Bases de données (restaurant) | Ex 3 : Réseaux, routage | Ex 4 : Systèmes d'exploitation, processus | Ex 5 : Files, Python"),
    (2021, "Polynésie française", "2021-06-17", "Sujet 2", "terminale-2021-polynesie-sujet-2.pdf",
     [("kxs.fr", KXS)],
     "Ex 1 : Algorithmes de tri, Python | Ex 2 : Bases de données | Ex 3 : ABR, POO | Ex 4 : Architecture, SE, routage | Ex 5 : Bases de données"),
    (2021, "Métropole", "2021-09-14", "Septembre · sujet 1", None,
     [("kxs.fr", KXS)],
     "Ex 1 : Protocoles, architecture réseau, routage | Ex 2 : Dichotomie, récursivité | Ex 3 : Bases de données (AirOne) | Ex 4 : POO, spécification | Ex 5 : Arbres, piles"),
    (2021, "Métropole", "2021-09-15", "Septembre · sujet 2", None,
     [("kxs.fr", KXS)],
     "Ex 1 : Protocoles, routage | Ex 2 : Tableaux, dictionnaires | Ex 3 : Bases de données (tableau périodique) | Ex 4 : Piles, POO | Ex 5 : Tables, Python"),

    # ---------- 2022 ----------
    (2022, "Amérique du Nord", "2022-05-18", "Jour 1 (22-NSIJ1AN1)", "2022%20Amerique%20du%20nord%20jour1.pdf",
     [("Pixees", PIX + "2022/correction_sujet_04.pdf")],
     "Ex 1 : Bases de données | Ex 2 : Réseaux, routage | Ex 3 : ABR, algorithmique | Ex 4 : Chaînes, tableaux, récursivité | Ex 5 : Files, algorithmique"),
    (2022, "Amérique du Nord", "2022-05-19", "Jour 2 (22-NSIJ2AN1)", "terminale-2022-amerique-nord-jour-2.pdf",
     [("Pixees", PIX + "2022/correction_sujet_05.pdf")],
     "Ex 1 : Listes, ABR, POO | Ex 2 : Systèmes d'exploitation, processus | Ex 3 : Bases de données (cinéma) | Ex 4 : Arbres binaires | Ex 5 : Files, tableaux"),
    (2022, "Amérique du Sud", "2022-09-12", "Jour 1 (22-NSIJ1AS1)", "terminale-2022-amerique-sud-jour-1.pdf",
     [("Pixees", PIX + "2022/correction_sujet_13.pdf")],
     "Ex 1 : Bases de données (maternité) | Ex 2 : Algorithmes de tri | Ex 3 : Arbres binaires | Ex 4 : Processus | Ex 5 : Réseaux, routage"),
    (2022, "Amérique du Sud", "2022-09-13", "Jour 2 (22-NSIJ2AS1)", "terminale-2022-amerique-sud-jour-2.pdf",
     [("Pixees", PIX + "2022/correction_sujet_12.pdf")],
     "Ex 1 : Algorithmique, complexité, plus proche voisin | Ex 2 : Réseaux | Ex 3 : Bases de données (vélos électriques) | Ex 4 : Récursivité, diviser pour régner | Ex 5 : Arbres, POO"),
    (2022, "Asie Pacifique", "2022-05-17", "Jour 1 (22-NSIJ1JA1)", "terminale-2022-asie-jour-1.pdf",
     [("Pixees", PIX + "2022/correction_sujet_08.pdf")],
     "Ex 1 : Chaînes, complexité, invariant | Ex 2 : Bases de données (restaurant) | Ex 3 : SE Linux | Ex 4 : POO | Ex 5 : Python"),
    (2022, "Asie Pacifique", "2022-05-18", "Jour 2 (22-NSIJ2JA1)", "terminale-2022-asie-jour-2.pdf",
     [("kxs.fr", KXS)],
     "Ex 1 : SE Linux | Ex 2 : ABR | Ex 3 : Jeu de la vie | Ex 4 : Bases de données (tennis) | Ex 5 : Récursivité, correction de bugs"),
    (2022, "Centres étrangers", "2022-05-11", "Jour 1 (22-NSIJ1G11)", "terminale-2022-centres-etrangers-jour-1.pdf",
     [("Pixees", PIX + "2022/correction_sujet_06.pdf")],
     "Ex 1 : Listes, tuples, dictionnaires | Ex 2 : Files, POO | Ex 3 : Dictionnaires | Ex 4 : Bases de données (météo) | Ex 5 : Réseaux, routage"),
    (2022, "Centres étrangers", "2022-05-12", "Jour 2 (22-NSIJ2G11)", "terminale-2022-centres-etrangers-jour-2.pdf",
     [("Pixees", PIX + "2022/correction_sujet_07.pdf")],
     "Ex 1 : Récursivité | Ex 2 : Dictionnaires | Ex 3 : Bases de données (évaluations) | Ex 4 : POO | Ex 5 : Architecture, SE, réseaux"),
    (2022, "Liban", "2022-05-18", "Jour 1 (22-NSIJ1LR1)", "terminale-2022-mayotte-jour-1.pdf",
     [("F. Nativel", "https://fabricenativel.github.io/Terminale/Annales/Corriges/22-NSIJ1LR1/")],
     "Ex 1 : Listes, piles, files | Ex 2 : POO | Ex 3 : Bases de données (QCM NSI) | Ex 4 : Arbres binaires | Ex 5 : Réseaux, routage"),
    (2022, "Liban", "2022-05-19", "Jour 2 (22-NSIJ2LR1)", "terminale-2022-mayotte-jour-2.pdf",
     [("F. Nativel", "https://fabricenativel.github.io/Terminale/Annales/Corriges/22-NSIJ2LR1/")],
     "Ex 1 : Piles | Ex 2 : Bases de données (hôtel) | Ex 3 : Binaire, SE | Ex 4 : ABR | Ex 5 : Algorithmique, Python"),
    (2022, "Métropole", "2022-05-11", "Jour 1 (22-NSIJ1ME1)", "SUJET_NSI_Metropole-sujet1.pdf",
     [("Pixees", PIX + "2022/correction_sujet_02.pdf"), ("kxs.fr", KXS)],
     "Ex 1 : HTML, piles, files | Ex 2 : Bases de données (cinéma) | Ex 3 : Binaire, routage | Ex 4 : Arbres, diviser pour régner | Ex 5 : POO"),
    (2022, "Métropole", "2022-05-12", "Jour 2 (22-NSIJ2ME1)", "terminale-2022-metropole-sujet-2.pdf",
     [("Pixees", PIX + "2022/correction_sujet_03.pdf"), ("kxs.fr", KXS)],
     "Ex 1 : ABR, POO, récursivité | Ex 2 : Piles | Ex 3 : Réseaux, routage | Ex 4 : Bases de données (musique) | Ex 5 : POO, diviser pour régner"),
    (2022, "Métropole", "2022-09-13", "Septembre (22-NSIJ1ME3)", "22-NSIJ1ME3.pdf",
     [("F. Nativel", "https://fabricenativel.github.io/Terminale/Annales/Corriges/22-NSIJ1ME3/")],
     "Ex 1 : Arbres binaires de recherche | Ex 2 : POO, récursivité | Ex 3 : Bases de données (satellite GAIA) | Ex 4 : Processus, réseaux | Ex 5 : Files, Python"),
    (2022, "Nouvelle-Calédonie", "2022-10-26", "Jour 1 (22-NSIJ1NC1)", "spe-numerique-informatique-2022-nouv-caledonie-1-sujet-officiel.pdf",
     [("Math93", PAGE["2022"])],
     "Ex 1 : Bases de données, SQL | Ex 2 : Architecture, réseaux | Ex 3 : Algorithmique, CSV | Ex 4 : Arbres binaires | Ex 5 : POO"),
    (2022, "Nouvelle-Calédonie", "2022-10-27", "Jour 2 (22-NSIJ2NC1)", "22-NSIJ2NC1.pdf",
     [("Math93", PAGE["2022"])],
     "Ex 1 : POO | Ex 2 : Arbres binaires | Ex 3 : Bases de données, SQL | Ex 4 : Architecture, réseaux | Ex 5 : Routage"),
    (2022, "Polynésie française", "2022-05-04", "Jour 1 (22-NSIJ1PO1)", "terminale-2022-polynesie-jour-1.pdf",
     [("kxs.fr", KXS), ("F. Nativel", "https://fabricenativel.github.io/Terminale/Annales/Corriges/22-NSIJ1PO1/")],
     "Ex 1 : Récursivité, Python | Ex 2 : Architecture, ordonnancement, booléens | Ex 3 : Bases de données | Ex 4 : Piles | Ex 5 : Arbres binaires"),

    # ---------- 2023 (3 exercices) ----------
    (2023, "Sujet zéro", None, "Sujet zéro A (23-NSIZERO-A)", None,
     [("Pixees", PIX + "2023/correction_sujet_01.pdf"), ("F. Nativel", "https://fabricenativel.github.io/Terminale/Annales/Corriges/23-NSIZERO-A/")],
     "Ex 1 : Bases de données, types construits | Ex 2 : Architecture, réseaux, SE | Ex 3 : ABR et POO"),
    (2023, "Sujet zéro", None, "Sujet zéro B (23-NSIZERO-B)", None,
     [("Pixees", PIX + "2023/correction_sujet_02.pdf"), ("F. Nativel", "https://fabricenativel.github.io/Terminale/Annales/Corriges/23-NSIZERO-B/")],
     "Ex 1 : Ligne de commande Linux, bases de données | Ex 2 : Programmes récursifs | Ex 3 : ABR et POO"),
    (2023, "Centres étrangers", "2023-03-13", "Jour 1 (23-NSIJ1G11)", MEY + "23-NSIJ1G11.pdf",
     [("Pixees", PDF[2023] + "bacNSI-2023_J1G11-pixees.pdf")],
     "Ex 1 : Bases de données, SQL | Ex 2 : Réseaux et protocoles de routage | Ex 3 : Structures de files"),
    (2023, "Centres étrangers", "2023-03-14", "Jour 2 (23-NSIJ2G11)", "spe_numerique_informatique_2023_centres_etranger_2_sujet_officiel.pdf",
     [("Pixees", PDF[2023] + "bacNSI-2023_J2G11-pixees.pdf.pdf")],
     "Ex 1 : Adressage IP et routage | Ex 2 : Bases de données, SQL | Ex 3 : Architecture, processus, Python"),
    (2023, "Polynésie française", "2023-03-13", "Jour 1 (23-NSIJ1PO1)", "NSI-2023-polynesie-1-sujet-officiel.pdf",
     [("Pixees", PDF[2023] + "bacNSI-2023_J1PO1-pixees.pdf")],
     "Ex 1 : Données relationnelles, SQL | Ex 2 : Processus et POO | Ex 3 : POO et diviser pour régner"),
    (2023, "Polynésie française", "2023-03-14", "Jour 2 (23-NSIJ2PO1)", "Polynesie_Bac_2023_NSI_Jour_2.pdf",
     [("Pixees", PDF[2023] + "bacNSI-2023_J2PO1-pixees.pdf")],
     "Ex 1 : Arbres binaires, ABR, POO, récursivité | Ex 2 : Bases de données, SQL | Ex 3 : Architecture, ordonnancement"),
    (2023, "Métropole", "2023-03-20", "Jour 1 (23-NSIJ1ME1)", "Metropole_Bac_2023_NSI_Jour_1.pdf",
     [("Pixees", PDF[2023] + "bacNSI-2023_J1ME1-pixees.pdf"),
      ("Math93", M93 + "annales-du-bac-nsi-epreuve-ecrite-2023")],
     "Ex 1 : Bases de données, SQL | Ex 2 : Réseaux et protocoles de routage | Ex 3 : POO et algorithmique"),
    (2023, "Métropole", "2023-03-21", "Jour 2 (23-NSIJ2ME1)", "spe_numerique_informatique_2023_metropole_2_sujet_officiel.pdf",
     [("Pixees", PDF[2023] + "bacNSI-2023_J2ME1-pixees.pdf")],
     "Ex 1 : Protocoles réseau | Ex 2 : Bases de données, SQL | Ex 3 : Arbres binaires, files et POO"),
    (2023, "Liban", "2023-03-21", "Jour 1 (23-NSIJ1LI1)", "spe_numerique_informatique_2023_liban_1_sujet_officiel.pdf",
     [("Pixees", PDF[2023] + "bacNSI-2023_J1LI1-pixees.pdf")],
     "Ex 1 : Algorithmique et programmation (récursif) | Ex 2 : Bases de données, réseaux | Ex 3 : Piles, arbres et algorithmique"),
    (2023, "Liban", "2023-03-22", "Jour 2 (23-NSIJ2LI1)", "spe_numerique_informatique_2023_liban_2_sujet_officiel.pdf",
     [("Pixees", PDF[2023] + "bacNSI-2023_J1LI2-pixees.pdf")],
     "Ex 1 : Bases de données | Ex 2 : Réseaux, tri fusion | Ex 3 : Arbres et algorithmique"),
    (2023, "Amérique du Nord", "2023-03-27", "Jour 1 (23-NSIJ1AN1)", "bacNSI-2023_ADN_jour1.pdf",
     [("Math93", PAGE["2023"])],
     "Ex 1 : Traitement de données en table, bases de données | Ex 2 : Processus, ordonnancement, booléens | Ex 3 : POO et arbres"),
    (2023, "Amérique du Nord", "2023-03-28", "Jour 2 (23-NSIJ2AN1)", "bacNSI-2023_ADN_jour2.pdf",
     [("Math93", PAGE["2023"])],
     "Ex 1 : Bases de données, SQL et routage | Ex 2 : Arbres binaires de recherche | Ex 3 : SE, programmation, dictionnaires"),
    (2023, "La Réunion", "2023-03-28", "Jour 1 (23-NSIJ1LR1)", "bacNSI-2023_Reunion_jour1.pdf",
     [("Pixees", PDF[2023] + "bacNSI-2023_J1LR1-pixees.pdf")],
     "Ex 1 : Réseaux, CIDR, RIP, OSPF | Ex 2 : POO et dictionnaires | Ex 3 : Bases de données, SQL"),
    (2023, "La Réunion", "2023-03-29", "Jour 2 (23-NSIJ2LR1)", "NSI_Reunion_J2_29_mars_2023.pdf",
     [("Pixees", PDF[2023] + "bacNSI-2023_J1LR2-pixees.pdf")],
     "Ex 1 : ABR, POO, récursivité | Ex 2 : Réseaux, CIDR, RIP, OSPF | Ex 3 : Bases de données, SQL"),
    (2023, "Amérique du Sud", "2023-09-11", "Jour 1 (23-NSIJ1AS1)", "sujet_13-23-NSIJ1AS1_AmSud.pdf",
     [],
     "Ex 1 : POO, routage, SQL | Ex 2 : Arbres et files | Ex 3 : Programmation (recadrage d'image)"),
    (2023, "Amérique du Sud", "2023-09-12", "Jour 2 (23-NSIJ2AS1)", "sujet_14-23-NSIJ2AS1_AmSud.pdf",
     [],
     "Ex 1 : POO, piles, arbres, notation polonaise inversée | Ex 2 : Routage et SQL | Ex 3 : Programmation (jeu de Goban)"),

    # ---------- 2024 ----------
    (2024, "Sujet zéro", None, "Sujet zéro A (24-NSIZERO-A)", "bac_nsi_2024_sujet0a.pdf",
     [("Math93", PDF[2024] + "BACNSI2024_Sujet0_A.pdf")],
     "Ex 1 : Architecture, réseaux, routage | Ex 2 : Listes, dictionnaires, Python | Ex 3 : Graphes, bases de données, SQL"),
    (2024, "Sujet zéro", None, "Sujet zéro B (24-NSIZERO-B)", "bac_nsi_2024_sujet0b.pdf",
     [("Math93", PDF[2024] + "BACNSI2024_Sujet0_B__CORR.pdf")],
     "Ex 1 : Listes, récursivité, programmation dynamique | Ex 2 : SE, commandes UNIX, piles et files | Ex 3 : Dictionnaires, POO, SQL"),
    (2024, "Amérique du Nord", "2024-05-22", "Jour 1 (24-NSIJ1AN1)", "spe-numerique-informatique-2024-amerique-nord-1-sujet-officiel.pdf",
     [("Math93", PDF[2024] + "BACNSI2024_AmeriqueNord_Sujet1_corr.pdf"),
      ("Pixees", PIX + "2024/correction_sujet_03.pdf")],
     "Ex 1 : POO, file, ordonnancement, interblocage | Ex 2 : Graphes | Ex 3 : Python, bases de données, SQL"),
    (2024, "Amérique du Nord", "2024-05-23", "Jour 2 (24-NSIJ2AN1)", "24-NSIJ2AN1.pdf",
     [("Math93", PDF[2024] + "BACNSI2024_AmeriqueNord_Sujet2_corr.pdf"),
      ("Pixees", PIX + "2024/correction_sujet_04.pdf")],
     "Ex 1 : Tris, programmation, récursivité | Ex 2 : SQL, bases de données | Ex 3 : POO, structures, réseaux"),
    (2024, "Centres étrangers", "2024-05-05", "Groupe 1 · Jour 1 (24-NSIJ1G11)", "5-2024-05-05-CentreEtranger1.pdf",
     [("Pixees", PIX + "2024/correction_sujet_05.pdf")],
     "Ex 1 : Programmation dynamique, graphes, réseaux | Ex 2 : Réseaux et protocoles de routage | Ex 3 : POO, bases de données, SQL"),
    (2024, "Centres étrangers", "2024-05-06", "Groupe 1 · Jour 2 (24-NSIJ2G11)", "6-2024-05-06-CentreEtranger2.pdf",
     [("Pixees", PIX + "2024/correction_sujet_06.pdf")],
     "Ex 1 : Python, POO, récursivité | Ex 2 : POO, récursivité, arbres, SE | Ex 3 : Codage binaire, SQL"),
    (2024, "Asie Pacifique", "2024-06-10", "Jour 1 (24-NSIJ1JA1)", "24_NSIJ1JA1.pdf",
     [("Mydatalogger", PDF[2024] + "NSI-2024-asie-1-sujet-officiel-corr.pdf")],
     "Ex 1 : Python, POO, algorithmique | Ex 2 : Graphes, pile | Ex 3 : Python, POO, bases de données, SQL"),
    (2024, "Asie Pacifique", "2024-06-11", "Jour 2 (24-NSIJ2JA1)", "24_NSIJ2JA1.pdf",
     [("Mydatalogger", PDF[2024] + "NSI-2024-asie-2-sujet-officiel-corr.pdf")],
     "Ex 1 : Listes, dictionnaires, diviser pour régner | Ex 2 : POO, structures linéaires | Ex 3 : Bases de données, SQL, Python"),
    (2024, "Métropole", "2024-06-19", "Jour 1 (24-NSIJ1ME1)", "24_NSIJ1ME_1.pdf",
     [("Math93", PAGE["2024"]),
      ("Mydatalogger", "https://projet.eu.org/pedago/sin/NSI/sujets/NSI-2024-metropole-1-sujet-officiel_corr.pdf")],
     "Ex 1 : POO et graphes | Ex 2 : Routage, sécurité, bases de données | Ex 3 : POO, ABR, récursivité"),
    (2024, "Métropole", "2024-06-20", "Jour 2 (24-NSIJ2ME1)", "24_NSIJ2ME.pdf",
     [("Math93", PAGE["2024"]), ("L'Étudiant", "https://fr.scribd.com/document/743846239/Correction-Bac-NSI-Jour2")],
     "Ex 1 : Bases de données, SQL, protocoles de sécurisation | Ex 2 : POO, tris, gloutons, récursivité | Ex 3 : POO, graphes, dictionnaires"),
    (2024, "Polynésie française", "2024-06-12", "Jour 1 (24-NSIJ1PO1)", "24-NSIJ1PO1.pdf",
     [("Mydatalogger", "https://projet.eu.org/pedago/sin/NSI/sujets/NSI-2024-polynesie-1-sujet-officiel_corr.pdf")],
     "Ex 1 : Graphes et protocoles réseau | Ex 2 : Récursivité | Ex 3 : Python, bases de données, SQL"),
    (2024, "Polynésie française", "2024-06-13", "Jour 2 (24-NSIJ2PO1)", "24-NSIJ2PO1.pdf",
     [],
     "Ex 1 : Files et piles, graphes, parcours | Ex 2 : ABR, POO, récursivité | Ex 3 : Réseaux, SQL, Python"),
    (2024, "Métropole", "2024-09-10", "Septembre · sujet 1 (24-NSIJ1ME3)", "24-NSIJ1ME3.pdf",
     [("Math93", PAGE["2024"])],
     "Ex 1 : Python, bases de données, SQL | Ex 2 : Réseaux, routage, graphes | Ex 3 : Numération, pile, POO"),
    (2024, "Métropole", "2024-09-11", "Septembre · sujet 2 (24-NSIJ2ME3)", "24-NSIJ2ME3.pdf",
     [("Math93", PAGE["2024"])],
     "Ex 1 : Exécution d'un programme, décidabilité | Ex 2 : Python, POO, tests, pile | Ex 3 : Réseaux, bases de données, SQL"),

    # ---------- 2025 ----------
    (2025, "Amérique du Nord", "2025-05-20", "Jour 1 (25-NSIJ1AN1)", "25-NSIJ1AN1.pdf",
     [("Math93", PDF[2025] + "BACNSI2025_AmeriqueNord_Sujet1_corr.pdf"),
      ("Pixees", PIX + "2025/correction_sujet_01.pdf")],
     "Ex 1 : Arbres binaires, récursivité, POO | Ex 2 : POO, récursivité, algorithmes | Ex 3 : Bases de données, graphes, tris, gloutons"),
    (2025, "Amérique du Nord", "2025-05-21", "Jour 2 · sujet 2A (25-NSIJ2AN1)", "25-NSIJ2AN1.pdf",
     [("Math93", PDF[2025] + "BACNSI2025_AmeriqueNord_Sujet2A_corr.pdf"),
      ("Pixees", PIX + "2025/correction_sujet_02.pdf")],
     "Ex 1 : Tableaux, dictionnaires, arbres, récursivité | Ex 2 : Gestion de bugs, POO | Ex 3 : Bases de données, parcours de graphes"),
    (2025, "Amérique du Nord", "2025-05-21", "Jour 2 · sujet de secours (25-NSIPE2)", "25-NSIPE2.pdf",
     [("Math93", PDF[2025] + "BACNSI2025_AmeriqueNord_Sujet2B_corr.pdf"),
      ("Pixees", PIX + "2025/correction_sujet_03.pdf")],
     "Ex 1 : Python, programmation dynamique | Ex 2 : Arbres binaires, codage de Huffman | Ex 3 : POO, graphes, bases de données"),
    (2025, "Asie Pacifique", "2025-06-11", "Jour 1 (25-NSIJ1JA1)", "25-NSIJ1JA1.pdf",
     [("Pixees", PIX + "2025/correction_sujet_04.pdf"), ("kxs.fr", KXS)],
     "Ex 1 : Décidabilité, algorithmique, Python | Ex 2 : Arbres, compression Huffman | Ex 3 : Dictionnaires, tables, sécurisation"),
    (2025, "Asie Pacifique", "2025-06-12", "Jour 2 (25-NSIJ2JA1)", "25-NSIJ2JA1.pdf",
     [("Pixees", PIX + "2025/correction_sujet_05.pdf")],
     "Ex 1 : POO et algorithmique | Ex 2 : Python, gestion de processus | Ex 3 : Python, POO, SQL, arbres binaires"),
    (2025, "Centres étrangers", "2025-06-12", "Groupe 1 · Jour 1 (25-NSIJ1G11)", "25_NSIJ1G11.pdf",
     [("Math93", PAGE["2025"])],
     "Ex 1 : Graphes et POO | Ex 2 : Algorithmique, récursivité, files | Ex 3 : Listes, dictionnaires, ABR, bases de données"),
    (2025, "Centres étrangers", "2025-06-13", "Groupe 1 · Jour 2 (25-NSIJ2G11)",
     "https://math93.com/images/pdf/annales_bac/Bac_Specialite_Maths/bac-2025/25_NSIJ2G11.pdf",
     [("Math93", PAGE["2025"])],
     "Ex 1 : Bases de données, SQL | Ex 2 : Listes, dictionnaires, récursivité | Ex 3 : Graphes, POO, récursivité"),
    (2025, "Métropole", "2025-06-17", "Jour 1 (25-NSIJ1ME1)", "spe_numerique_informatique_2025_metropole_1_sujet_officiel_1_.pdf",
     [("Math93", PAGE["2025"])],
     "Ex 1 : Bases de données, SQL | Ex 2 : Algorithmique, structures, processus | Ex 3 : Architecture réseau, ABR, Python"),
    (2025, "Métropole", "2025-06-18", "Jour 2 (25-NSIJ2ME1)", "spe_numerique_informatique_2025_metropole_2_sujet_officiel_1_.pdf",
     [("Math93", PAGE["2025"])],
     "Ex 1 : Arbres binaires, Python | Ex 2 : Bases de données, SQL | Ex 3 : Python, sécurisation, réseaux"),
    (2025, "Polynésie française", "2025-06-10", "Jour 1 (25-NSIJ1PO1)", "Polynesie1.pdf",
     [("Éduscol", PDF[2025] + "nsi-polynesie2025-j1.pdf")],
     "Ex 1 : Protocoles réseaux, algorithmique, POO | Ex 2 : Python, récursivité | Ex 3 : Python, SQL, SE, sécurisation"),
    (2025, "Polynésie française", "2025-06-11", "Jour 2 (25-NSIJ2PO1)", "Polynesie2.pdf",
     [("Éduscol", PDF[2025] + "18218-25-nsij2po1c.pdf")],
     "Ex 1 : POO, algorithmique, Python | Ex 2 : Python, POO, bases de données, SQL | Ex 3 : Tableaux, dictionnaires, graphes, piles, files"),
    (2025, "Métropole", "2025-09-09", "Septembre · sujet 1 (25-NSIJ1ME3)", "25-NSIJ1ME3.pdf",
     [("Éduscol", PDF[2025] + "18403-25-nsij1me3c-v1_1.pdf")],
     "Ex 1 : Programmation, réseaux, routage | Ex 2 : Algorithmique, listes, programmation dynamique | Ex 3 : SQL, Python, recherche textuelle"),
    (2025, "Métropole", "2025-09-10", "Septembre · sujet 2 (25-NSIJ2ME3)", "25-NSIJ2ME3.pdf",
     [("Math93", PAGE["2025"])],
     "Ex 1 : Python, cryptographie | Ex 2 : SE, programmation, POO | Ex 3 : Bases de données, graphes, Python"),
    (2025, "Asie Pacifique", "2025-09-05", "Sujet de secours (25-NSIPE4)", "25-NSIPE4.pdf",
     [("Math93", PAGE["2025"])],
     "Ex 1 : Bases de données, SQL | Ex 2 : Réseaux, routage, graphes | Ex 3 : Tableaux, gestion de bugs, piles, POO"),
    (2025, "Amérique du Sud", "2025-11-13", "Jour 1 (25-NSIJ1AS1)", "25-NSIJ1AN1.pdf",
     [("Math93", PAGE["2025"])],
     "Ex 1 : Bases de données, SQL, arbres binaires | Ex 2 : SE, processus, structures linéaires, POO | Ex 3 : SE, réseaux, Python"),
    (2025, "Amérique du Sud", "2025-11-14", "Jour 2 (25-NSIJ2AS1)", "25-NSIJ2AS1.pdf",
     [],
     "Ex 1 : Bases de données, SQL, listes | Ex 2 : Pile, POO, algorithmique | Ex 3 : Python, graphes, réseaux"),

    # ---------- 2026 ----------
    (2026, "Amérique du Nord", None, "Jour 1 (26-NSIJ1AN1)", "NSI2026-AmNord-J1.pdf",
     [("Math93", PDF[2026] + "BACNSI2026_AmeriqueNord_Sujet1_corr.pdf")],
     "Ex 1 : POO et récursivité (Puissance 4, min-max) | Ex 2 : Réseaux, CIDR, RIP, OSPF, TCP | Ex 3 : SQL et programmation dynamique"),
    (2026, "Amérique du Nord", None, "Jour 2 (26-NSIJ2AN1)", "NSI2026-AmNord-J2.pdf",
     [],
     "Ex 1 : Processus et ordonnancement (tourniquet) | Ex 2 : POO, tri par insertion, arbres | Ex 3 : SQL et dictionnaires Python"),
    (2026, "Asie Pacifique", "2026-06-11", "Jour 1 (26-NSIJ1JA1)", "spe_numerique_informatique_2026_asie_1_sujet_officiel.pdf",
     [],
     "Ex 1 : SQL et algorithme glouton | Ex 2 : Perceptron et POO | Ex 3 : Réseaux, RIP et files"),
    (2026, "Asie Pacifique", "2026-06-12", "Jour 2 (26-NSIJ2JA1)", "spe_numerique_informatique_2026_asie_2_sujet_officiel.pdf",
     [],
     "Ex 1 : Jeu du taquin, POO et pile | Ex 2 : SQL et graphes (tri topologique) | Ex 3 : Robots, récursivité et RIP"),
    (2026, "Centres étrangers", "2026-06-12", "Groupe 1 · Jour 1 (26-NSIJ1G11)", "26_NSIJ1G11.pdf",
     [],
     "Ex 1 : Dictionnaires, tri et ABR | Ex 2 : Chiffrement de Polybe | Ex 3 : Démineur, POO, récursivité et SQL"),
    (2026, "Centres étrangers", "2026-06-13", "Groupe 1 · Jour 2 (26-NSIJ2G11)",
     "spe_numerique_informatique_2026_centres_etranger_2_sujet_officiel_1_.pdf",
     [],
     "Ex 1 : POO et chiffrement | Ex 2 : SQL, réseaux, RIP et OSPF | Ex 3 : Architecture, assembleur et file circulaire"),
    (2026, "Métropole", "2026-06-16", "Jour 1 (26-NSIJ1ME1)", "26_NSIJ1ME1.pdf",
     [],
     "Ex 1 : Réseaux, CIDR, RIP, OSPF, HTTPS | Ex 2 : Binaire, graphes et récursivité | Ex 3 : Arbres, POO et SQL"),
    (2026, "Antilles-Guyane", "2026-06-16", "Jour 1 (26-NSIJ1AG1)", "26_NSIJ1AG1.pdf",
     [],
     "Ex 1 : SQL (base pizzeria) | Ex 2 : LCS, récursivité et programmation dynamique | Ex 3 : Réseaux, sécurité et POO"),
    (2026, "Métropole", "2026-06-17", "Jour 2 (26-NSIJ2ME1)", "26_NSIJ2ME1.pdf",
     [],
     "Ex 1 : Réseaux, RIP/OSPF et POO | Ex 2 : Taquin, listes et graphes | Ex 3 : SQL, files et graphes"),
]


def url(annee, fichier):
    if fichier is None:
        return None
    if fichier.startswith("http"):
        return fichier
    return PDF[annee] + fichier


def main():
    import json

    out = []
    for annee, centre, date, variante, fichier, corr, contenu in SUJETS:
        src = "Meyroneinc" if annee == 2023 and (fichier or "").startswith("https://nsimeyroneinc") else "Math93"
        out.append({
            "annee_bac": annee,
            "centre": centre,
            "date_epreuve": date,
            "variante": variante,
            "sujet_url": url(annee, fichier),
            "corrections": [{"l": label, "u": u} for label, u in corr],
            "source_url": PAGE[str(annee)] if annee >= 2021 else M93,
            "contenu": contenu,
            "published": True,
            "src": src,
        })

    out.sort(key=lambda x: (-x["annee_bac"], x["centre"], x["variante"] or ""))
    body = json.dumps(out, ensure_ascii=False, indent=1)
    js = (
        "/* Catalogue des épreuves écrites de NSI — généré par tools/build-annales.py\n"
        "   Sources : Math93 (2021 → 2026), NSI Meyroneinc (2023), Pixees, kxs.fr,\n"
        "   Éduscol, Mydatalogger, F. Nativel. Dernière génération : 11/12/2026. */\n"
        "window.ANNALES_DATA = " + body + ";\n"
    )
    import pathlib
    dest = pathlib.Path(__file__).resolve().parent.parent / "data" / "annales.js"
    dest.parent.mkdir(exist_ok=True)
    dest.write_text(js, encoding="utf-8")
    print(f"{len(out)} épreuves écrites -> {dest} ({dest.stat().st_size // 1024} Ko)")
    withcorr = sum(1 for x in out if x["corrections"])
    print(f"dont {withcorr} avec au moins un corrigé, {len(out) - withcorr} sans corrigé")


if __name__ == "__main__":
    main()
