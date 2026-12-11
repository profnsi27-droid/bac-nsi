/* Sujet « Bac blanc NSI » — 3 exercices (25 points), 37 questions.
   Repris de la plateforme d'évaluation fournie par l'enseignant
   (index (33).html) : mêmes énoncés, mêmes barèmes, mêmes mots-clés de
   correction. La correction automatique est assurée par corrige.js.
   Format : { id, ex, num, title, type: text|code, mode?: python|sql,
              points, text, keywords: [...] }. */
const QUESTIONS = [
            // --- EXERCICE 1 (10 Questions) ---
            { id: "e1q1", ex: 1, num: 1, title: "États d'un processus", type: "text", points: 1, text: "Compléter le schéma des états d'un processus (prêt, élu, bloqué).", keywords: ["prêt", "élu", "bloqué", "élection", "blocage", "déblocage"] },
            { id: "e1q2", ex: 1, num: 2, title: "État de P1, P2, P3", type: "text", points: 1, text: "Indiquer l'état de chacun des processus P1 (arrière-plan), P2 (attente WiFi) et P3 (musique).", keywords: ["bloqué", "bloqué", "élu"] },
            { id: "e1q3", ex: 1, num: 3, title: "Interblocage", type: "text", points: 1, text: "Expliquer, de façon générale, quand un interblocage de processus peut survenir.", keywords: ["cycle", "attente", "ressource", "bloquant"] },
            { id: "e1q4", ex: 1, num: 4, title: "Justification interblocage", type: "text", points: 1, text: "Justifier qu'une situation d'interblocage peut se produire avec P1, P2, P3, P4.", keywords: ["cycle", "p1", "p2", "mic", "cal"] },
            { id: "e1q5", ex: 1, num: 5, title: "Multi-processeurs", type: "text", points: 0.5, text: "Expliquer l'intérêt d'une machine équipée de plusieurs processeurs plutôt que d'un seul.", keywords: ["parallélisme", "même temps", "performance", "coeur"] },
            { id: "e1q6", ex: 1, num: 6, title: "Systèmes sur puce", type: "text", points: 0.5, text: "Décrire un avantage et un inconvénient des systèmes sur puces (SoC).", keywords: ["intégration", "consommation", "modulable", "panne"] },
            { id: "e1q7", ex: 1, num: 7, title: "Chronogramme Round-Robin", type: "text", points: 1, text: "Compléter le chronogramme du tourniquet (quantum = 2 ms).", keywords: ["P1", "P2", "P3", "P4", "18 ms", "18ms"] },
            { id: "e1q8", ex: 1, num: 8, title: "Création file fp", type: "code", mode: "python", points: 0.5, text: "Créer la file fp contenant P1, P2, P3, P4 classés par ordre d'arrivée.", keywords: ["creer_file_vide", "enfiler", "p1", "p2", "p3", "p4"] },
            { id: "e1q9", ex: 1, num: 9, title: "Code execute_un_processus", type: "code", mode: "python", points: 1, text: "Compléter le code de la fonction execute_un_processus(file_d_attente, t).", keywords: ["defiler", "processus['temps'] > quantum", "processus['temps']", "enfiler", "return t + quantum"] },
            { id: "e1q10", ex: 1, num: 10, title: "Code execute_tous_processus", type: "code", mode: "python", points: 0.5, text: "Compléter le code de la fonction execute_tous_processus(file_d_attente).", keywords: ["est_vide", "execute_un_processus", "return t"] },

            // --- EXERCICE 2 (11 Questions) ---
            { id: "e2q1", ex: 2, num: 1, title: "Instanciation pegula", type: "code", mode: "python", points: 0.5, text: "Instancier l'objet pegula (Jessica Pegula, USA, 29 ans, 6101 pts WTA).", keywords: ["joueuse", "pegula", "jessica", "usa", "29", "6101"] },
            { id: "e2q2", ex: 2, num: 2, title: "Méthode ajouter_victoire", type: "code", mode: "python", points: 0.5, text: "Compléter la méthode def ajouter_victoire(self, adversaire).", keywords: ["self.victoire", "+= 1", "adversaire.defaite"] },
            { id: "e2q3", ex: 2, num: 3, title: "Finale Swiatek/Paloni", type: "code", mode: "python", points: 0.5, text: "Écrire l'instruction pour prendre en compte la finale (Paloni battue par Swiatek).", keywords: ["swiatek.ajouter_victoire", "paloni"] },
            { id: "e2q4", ex: 2, num: 4, title: "Coût tri par insertion", type: "text", points: 0.5, text: "Préciser le coût temporel du tri par insertion dans le pire des cas.", keywords: ["o(n²)", "quadratique", "n^2"] },
            { id: "e2q5", ex: 2, num: 5, title: "Étapes tri par insertion", type: "text", points: 1, text: "Compléter le tableau des étapes du tri par insertion sur liste_joueuses.", keywords: ["gauff", "paloni", "pegula", "swiatek", "sabalenka"] },
            { id: "e2q6", ex: 2, num: 6, title: "Méthode resultat_match", type: "code", mode: "python", points: 1, text: "Compléter la méthode resultat_match(self, score).", keywords: ["for un_set in score", "un_set[0]", "un_set[1]", "self.gagnante", "self.perdante", "ajouter_victoire"] },
            { id: "e2q7", ex: 2, num: 7, title: "Arbre binaire tournoi", type: "text", points: 0.5, text: "Justifier qu'un tournoi de tennis peut être modélisé à l'aide d'un arbre binaire.", keywords: ["deux", "fils", "match", "binaire", "joueuses"] },
            { id: "e2q8", ex: 2, num: 8, title: "Instanciation tournoi", type: "code", mode: "python", points: 0.5, text: "Instancier la variable tournoi de la classe Arbre représentant le tournoi.", keywords: ["arbre", "none", "arbre_q1", "arbre_d1"] },
            { id: "e2q9", ex: 2, num: 9, title: "Mise à jour D1", type: "code", mode: "python", points: 0.5, text: "Compléter l'instruction pour mettre à jour la joueuse1 de D1 avec gauff.", keywords: ["gauche", "racine", "joueuse1", "gauff"] },
            { id: "e2q10", ex: 2, num: 10, title: "Programme récursif", type: "text", points: 0.5, text: "Rappeler ce qu'est un programme récursif.", keywords: ["appelle", "lui-même", "arrêt", "base"] },
            { id: "e2q11", ex: 2, num: 11, title: "Méthode mise_a_jour", type: "code", mode: "python", points: 1, text: "Compléter les lignes 6, 7, 13, 14 et 16 de la méthode mise_a_jour(self).", keywords: ["gauche.racine.gagnante", "self.racine.joueuse1", "droit.mise_a_jour"] },

            // --- EXERCICE 3 (16 Questions) ---
            { id: "e3q1", ex: 3, num: 1, title: "Clé primaire num_dossard", type: "text", points: 0.5, text: "Expliquer le choix de num_dossard comme clé primaire pour la relation coureur.", keywords: ["unique", "doublon", "identification"] },
            { id: "e3q2", ex: 3, num: 2, title: "Requête SELECT ORDER BY", type: "text", points: 0.5, text: "Décrire ce que renvoie la requête SELECT nom, prenom FROM coureur ORDER BY nom.", keywords: ["nom", "prénom", "triés", "alphabétique", "croissant"] },
            { id: "e3q3", ex: 3, num: 3, title: "Requête SQL Femmes", type: "code", mode: "sql", points: 0.5, text: "Écrire la requête SQL renvoyant le nom et prénom des femmes inscrites.", keywords: ["select", "from coureur", "where sexe = 'f'"] },
            { id: "e3q4", ex: 3, num: 4, title: "Requête SQL COUNT", type: "code", mode: "sql", points: 0.5, text: "Écrire une requête SQL renvoyant le nombre total d'inscrits.", keywords: ["select count", "from coureur"] },
            { id: "e3q5", ex: 3, num: 5, title: "Requête INSERT", type: "code", mode: "sql", points: 1, text: "Écrire une requête SQL pour insérer Patrice REMY (homme, 1973, course 5km id=1).", keywords: ["insert into", "values", "remy", "patrice", "1973", "'h'"] },
            { id: "e3q6", ex: 3, num: 6, title: "Requête DELETE", type: "code", mode: "sql", points: 0.5, text: "Écrire une requête SQL pour supprimer le coureur n°137 (blessé).", keywords: ["delete from", "where num_dossard = 137"] },
            { id: "e3q7", ex: 3, num: 7, title: "Requête JOIN", type: "code", mode: "sql", points: 1, text: "Écrire une requête SQL fournissant la distance et l'horaire du coureur n°256.", keywords: ["select", "from coureur", "join epreuve", "on coureur.id_epreuve = epreuve.id_epreuve", "where num_dossard = 256"] },
            { id: "e3q8", ex: 3, num: 8, title: "Requête Master Femme", type: "code", mode: "sql", points: 1, text: "Requête SQL pour les participantes Master Femme (10 km, nées avant 1986) classées par temps.", keywords: ["select", "join", "sexe = 'f'", "annee < 1986", "distance = 10", "order by temps"] },
            { id: "e3q9", ex: 3, num: 9, title: "Valeur dictionnaire", type: "text", points: 0.5, text: "Donner la valeur de l'expression dict_perf_5km[2025][2].", keywords: ["1000"] },
            { id: "e3q10", ex: 3, num: 10, title: "Ajout résultats 2026", type: "code", mode: "python", points: 0.5, text: "Écrire l'instruction pour ajouter les résultats 2026 dans dict_perf_5km.", keywords: ["dict_perf_5km[2026]", "1004", "1016", "1000", "1140", "1023", "1024"] },
            { id: "e3q11", ex: 3, num: 11, title: "Fonction scratch", type: "code", mode: "python", points: 0.5, text: "Écrire le code de la fonction scratch(dico, annee) (meilleur temps toutes catégories).", keywords: ["dico[annee]", "meilleur", "< meilleur", "return meilleur"] },
            { id: "e3q12", ex: 3, num: 12, title: "Valeur i_cat", type: "text", points: 0.5, text: "Indiquer la valeur de i_cat lors de l'appel mystere(dict_perf_5km, 'SH').", keywords: ["2"] },
            { id: "e3q13", ex: 3, num: 13, title: "Message d'erreur 'SG'", type: "text", points: 0.5, text: "Indiquer le message d'erreur renvoyé par mystere(dict_perf_5km, 'SG').", keywords: ["referenced before assignment", "i_cat"] },
            { id: "e3q14", ex: 3, num: 14, title: "Assertion catégorie", type: "code", mode: "python", points: 0.5, text: "Proposer une assertion entre la ligne 2 et la ligne 3 pour signaler une faute de saisie.", keywords: ["assert", "cat in", "categories"] },
            { id: "e3q15", ex: 3, num: 15, title: "Résultat mystere 'SH'", type: "text", points: 0.5, text: "Indiquer le résultat de l'appel mystere(dict_perf_5km, 'SH').", keywords: ["1000", "1000.0"] },
            { id: "e3q16", ex: 3, num: 16, title: "Fonction records", type: "code", mode: "python", points: 1, text: "Écrire le code de la fonction records(dico) renvoyant la liste des records par catégorie.", keywords: ["for i_cat", "for annee in dico", "meilleur = none", "temps < meilleur", "records_list.append"] }
        ];

if (typeof module !== 'undefined') module.exports = QUESTIONS;
