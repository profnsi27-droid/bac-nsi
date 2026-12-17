/* Répertoire de ressources NSI — Terminale.
   Repris des liens de référence fournis par l'enseignant (document « Révision
   terminale.pdf »), classés par usage : cours, sujets, épreuve pratique,
   révisions, vidéos, outils, assistant IA, orientation.

   Chaque entrée : { nom, url, desc, tags[], origine }.
   `origine` : "enseignant" (lien du document) ou "site" (déjà présent dans le
   site) — permet de signaler ce qui vient du document.
   Généré/vérifié par tools/verifier-liens.py (requête HTTP sur chaque adresse).
*/
window.RESSOURCES_DATA = {
  "cours": [
    { "nom": "Pixees — Terminale NSI (David Roche)", "url": "https://pixees.fr/informatiquelycee/n_site/nsi_term.html", "desc": "Le cours complet de Terminale, très illustré, avec exercices et corrigés : la référence la plus utilisée en classe.", "tags": ["Cours", "Exercices", "Terminale"], "origine": "enseignant" },
    { "nom": "Math93 — Terminale spécialité NSI", "url": "https://www.math93.com/index.php/lycee/tle-spe-nsi", "desc": "Cours structurés et progressions, avec les annales corrigées de la même session.", "tags": ["Cours", "Annales"], "origine": "enseignant" },
    { "nom": "NSI-LJM", "url": "http://nsi-ljm.fr", "desc": "Cours, TP et fiches de révision d'un lycée, notamment pour l'algorithmique et les structures de données.", "tags": ["Cours", "Révisions"], "origine": "enseignant" },
    { "nom": "TNSI — tnsi.free.fr", "url": "http://tnsi.free.fr/", "desc": "Ressources de Terminale NSI : cours, exercices et sujets, avec de nombreux schémas.", "tags": ["Cours", "Exercices"], "origine": "enseignant" },
    { "nom": "Info-Mounier — Terminale NSI", "url": "https://info-mounier.fr/terminale_nsi/", "desc": "Cours détaillés et exercices interactifs, chapitre par chapitre, avec des fiches de révision.", "tags": ["Cours", "Interactif"], "origine": "enseignant" },
    { "nom": "Sites animés NSI (F. Boissac)", "url": "http://fred.boissac.free.fr/AnimsJS/Dariush_Anims/indexNSI.html", "desc": "Animations qui montrent le fonctionnement des algorithmes (parcours, tris, files, arbres) : très utile pour comprendre avant de rédiger.", "tags": ["Animations", "Algorithmique"], "origine": "enseignant" },
    { "nom": "Mon Lycée Numérique — NSI", "url": "https://monlyceenumerique.fr/index_nsi.html#terminale", "desc": "Cours et activités en ligne, avec des chapitres projetables et des exercices auto-corrigés.", "tags": ["Cours", "Interactif"], "origine": "enseignant" },
    { "nom": "Outils NSI (Lycée Stanislas)", "url": "http://lycee.stanislas.info.free.fr/index.html", "desc": "Outils, animations et documents complémentaires pour le cours de NSI.", "tags": ["Outils", "Animations"], "origine": "enseignant" },
    { "nom": "Cours de Gilles Lassus", "url": "https://glassus.github.io/terminale_nsi/", "desc": "Cours de référence, concis et rigoureux, avec les annales et la préparation de l'épreuve pratique.", "tags": ["Cours", "Révisions"], "origine": "enseignant" },
    { "nom": "qkzk — cours NSI Terminale", "url": "https://qkzk.xyz/docs/nsi/cours_terminale/", "desc": "Cours très lisibles, avec des rappels de Python et des exercices corrigés.", "tags": ["Cours", "Python"], "origine": "enseignant" },
    { "nom": "Info Blaise Pascal", "url": "https://info.blaisepascal.fr/nsi-pile-file/", "desc": "Fiches synthétiques par structure (piles, files, arbres, graphes) : format court, pratique la veille de l'épreuve.", "tags": ["Fiches", "Structures"], "origine": "enseignant" },
    { "nom": "Zonensi", "url": "https://www.zonensi.fr/", "desc": "Banque d'exercices et de QCM classés par notion, avec correction immédiate.", "tags": ["Exercices", "QCM"], "origine": "enseignant" },
    { "nom": "H. Malherbe — Gest’Class NSI", "url": "https://hmalherbe.fr/thalesm/gestclasse/index.php?page=page&id_page=114&id_page_sous_titre=116", "desc": "Cours et sujets mis à disposition par un enseignant, avec une progression complète de Terminale.", "tags": ["Cours", "Sujets"], "origine": "enseignant" },
    { "nom": "Apprendre en ligne — informatique", "url": "https://www.apprendre-en-ligne.net/info/", "desc": "Cours généraux d'informatique (algorithmique, bases de données, réseaux) utiles pour consolider.", "tags": ["Cours"], "origine": "enseignant" },
    { "nom": "NSI Terminale — nsi-ljm", "url": "https://www.nsi-ljm.fr/NSI-TLE/co/siteWeb_TNSI.html", "desc": "Version navigable du cours de Terminale, chapitre par chapitre.", "tags": ["Cours"], "origine": "enseignant" },
    { "nom": "Maths-Info Lycée", "url": "https://www.maths-info-lycee.fr/", "desc": "Exercices et corrigés de NSI, nombreux QCM et problèmes de type bac.", "tags": ["Exercices", "QCM"], "origine": "enseignant" },
    { "nom": "NSI — Lycée Levavasseur", "url": "https://www.levavasseur.xyz/NSI/NSI.html", "desc": "Cours et TP, avec une partie consacrée aux projets et à l'épreuve pratique.", "tags": ["Cours", "Projets"], "origine": "enseignant" },
    { "nom": "Spe-Lavoisier — NSI", "url": "https://spe-lavoisier.fr/", "desc": "Ressources de cours et exercices, orientées entraînement à l'écrit.", "tags": ["Cours", "Exercices"], "origine": "enseignant" },
    { "nom": "TNSI — F. Lallemand", "url": "https://tnsi.flallemand.fr/", "desc": "Cours, TP et sujets d'entraînement, avec des notebooks Python.", "tags": ["Cours", "Python"], "origine": "enseignant" },
    { "nom": "Fabricenativel — NSI", "url": "https://fabricenativel.github.io/", "desc": "Cours et notebooks, avec des exercices corrigés en Python et en SQL.", "tags": ["Cours", "Python", "SQL"], "origine": "enseignant" },
    { "nom": "Académie de Lille — NSI en Terminale", "url": "https://pedagogie.ac-lille.fr/numerique-et-sciences-informatiques/nsi-en-terminale/", "desc": "Ressources institutionnelles, sujets et pistes pédagogiques pour la Terminale.", "tags": ["Institutionnel", "Sujets"], "origine": "enseignant" },
    { "nom": "Lumni — Terminale NSI", "url": "https://www.lumni.fr/lycee/terminale/nsi", "desc": "Vidéos courtes par notion, utiles pour réviser autrement.", "tags": ["Vidéos", "Révisions"], "origine": "enseignant" },
    { "nom": "Programme officiel de NSI (BO spécial n°8)", "url": "https://cache.media.education.gouv.fr/file/SPE8_MENJ_25_7_2019/93/3/spe247_annexe_1158933.pdf", "desc": "Le programme de Terminale : à connaître pour cibler les révisions et lire un énoncé.", "tags": ["Officiel", "Programme"], "origine": "enseignant" },
    { "nom": "Éduscol — programmes et ressources NSI", "url": "https://eduscol.education.fr/2068/programmes-et-ressources-en-numerique-et-sciences-informatiques-voie-g", "desc": "Page officielle des programmes et des ressources d'accompagnement.", "tags": ["Officiel"], "origine": "enseignant" }
  ],
  "sujets": [
    { "nom": "Éduscol — annales officielles", "url": "https://eduscol.education.gouv.fr/5199/annales-des-epreuves-du-baccalaureat-des-voies-generale-et-technologique", "desc": "Les sujets et corrigés publiés par le ministère : la source officielle à citer.", "tags": ["Officiel", "Annales"], "origine": "enseignant" },
    { "nom": "kxs — banque de sujets", "url": "https://kxs.fr/sujets/", "desc": "Bibliothèque de sujets et corrigés au format PDF, classée par session.", "tags": ["Annales", "Corrigés"], "origine": "enseignant" },
    { "nom": "Sujets corrigés — sujetdebac.fr", "url": "https://www.sujetdebac.fr/annales/specialites/spe-numerique-informatique/", "desc": "Annales de la spécialité NSI, avec les corrigés proposés par le site.", "tags": ["Annales", "Corrigés"], "origine": "enseignant" },
    { "nom": "Pixees — sujets de bac et corrigés de D. Roche", "url": "https://pixees.fr/informatiquelycee/term/suj_bac/", "desc": "Les corrigés détaillés de presque toutes les épreuves depuis 2021 : la référence pour la rédaction attendue.", "tags": ["Corrigés", "Écrit"], "origine": "enseignant" },
    { "nom": "Allophysique — sujets NSI", "url": "https://allophysique.com/docs/nsi/nsi_sujets/", "desc": "Sujets classés par année, avec des corrigés et des rappels de méthode.", "tags": ["Annales"], "origine": "enseignant" },
    { "nom": "CCBAC — sujets par liste", "url": "https://ccbac.fr/list.php", "desc": "Liste de sujets d'entraînement classés par thème et par difficulté.", "tags": ["Entraînement"], "origine": "enseignant" },
    { "nom": "Sujets corrigés bac NSI", "url": "https://sujets-corriges-bac.fr/2025/07/29/sujets-corriges-nsi-bac/", "desc": "Corrigés rédigés des sessions récentes, avec des conseils de méthode.", "tags": ["Corrigés"], "origine": "enseignant" },
    { "nom": "L'Étudiant — sujets et corrigés NSI", "url": "https://www.letudiant.fr/bac/corriges-du-bac/article/bac-nsi-2026-sujets-et-corriges-de-l-epreuve-ecrite.html", "desc": "Sujets et corrigés commentés, publiés au fil des sessions.", "tags": ["Corrigés", "Actualité"], "origine": "enseignant" },
    { "nom": "Math93 — annales corrigées", "url": "https://www.math93.com/index.php?option=com_content&view=category&id=149&Itemid=1362", "desc": "Toutes les sessions depuis 2021, avec le détail des notions de chaque exercice.", "tags": ["Annales", "Thèmes"], "origine": "enseignant" },
    { "nom": "NSI Meyroneinc — l'épreuve expliquée", "url": "https://nsimeyroneinc.github.io/NSITerm/BAC/bac_explication/#epreuve-ecrite", "desc": "Comment se déroule l'écrit et l'épreuve pratique, et comment s'y préparer.", "tags": ["Méthode"], "origine": "enseignant" },
    { "nom": "ToutMonExam — sujets par session", "url": "https://toutmonexam.fr/annee.php?m=04&y=2024&fid=12&xid=1&sid=2", "desc": "Sujets et corrigés classés par centre et par date : le plus pratique pour retrouver un sujet précis.", "tags": ["Annales", "Corrigés"], "origine": "enseignant" },
    { "nom": "Lycée Stanislas — annales", "url": "http://lycee.stanislas.info.free.fr/Annale/Annales.html", "desc": "Sélection d'annales avec des corrigés rédigés par des enseignants.", "tags": ["Annales"], "origine": "enseignant" }
  ],
  "pratique": [
    { "nom": "Épreuve pratique — banque BNS 2026 (Gilles Lassus)", "url": "https://glassus.github.io/terminale_nsi/T6_6_Epreuve_pratique/BNS_2026/", "desc": "Les sujets de l'épreuve pratique (coefficient 0,5), classés par thème, avec les corrigés et les conseils pour l'oral.", "tags": ["Pratique", "Corrigés"], "origine": "enseignant" },
    { "nom": "Codex — éditeur Python en ligne", "url": "https://codex.forge.apps.education.fr/", "desc": "Éditeur Python de la forge de l'Éducation nationale : aucune installation, idéal pour tester un programme en classe.", "tags": ["Python", "Outil"], "origine": "enseignant" },
    { "nom": "Jupyter (Anaconda Cloud)", "url": "https://nb.anaconda.cloud/", "desc": "Notebooks Python en ligne pour les TP et les projets (compte gratuit).", "tags": ["Python", "Notebook"], "origine": "enseignant" }
  ],
  "revisions": [
    { "nom": "Fiche de révision — annales et méthode", "url": "https://www.lannonciation.com/wp-content/uploads/2024/07/REVISIONS-NSI_T%C2%B0_2024-2025.pdf", "desc": "Fiche de révision de Terminale NSI (PDF) : notions essentielles, pièges et méthode de rédaction.", "tags": ["Fiche", "PDF"], "origine": "enseignant" },
    { "nom": "Info-Mounier — préparer le bac", "url": "https://info-mounier.fr/terminale_nsi/revisions/index.php", "desc": "Programme de révision et exercices de synthèse pour préparer l'écrit.", "tags": ["Révisions"], "origine": "enseignant" },
    { "nom": "D. Latreyte — fiches de révision", "url": "https://dlatreyte.github.io/terminales-nsi/", "desc": "Fiches de cours condensées et exercices corrigés, par chapitre.", "tags": ["Fiches", "Exercices"], "origine": "enseignant" },
    { "nom": "NSI-LJM — révisions", "url": "https://www.nsi-ljm.fr/revisions/index.html", "desc": "Révisions guidées avec QCM et exercices type bac corrigés.", "tags": ["Révisions", "QCM"], "origine": "enseignant" }
  ],
  "videos": [
    { "nom": "MOOC NSI — chaîne YouTube", "url": "https://www.youtube.com/@moocnsi", "desc": "Vidéos du MOOC NSI : notions de cours expliquées pas à pas.", "tags": ["Vidéos", "Cours"], "origine": "enseignant" },
    { "nom": "F. Boissac — chaîne YouTube", "url": "https://www.youtube.com/channel/UCY84E27tcYNBQU2x-OHcROA/videos", "desc": "Corrections de sujets et explications d'algorithmes en vidéo.", "tags": ["Vidéos", "Corrigés"], "origine": "enseignant" },
    { "nom": "Corrections de sujets 2021 (playlist)", "url": "https://youtube.com/playlist?list=PLuHBTK4KU7yTDxKjzsMih4czEZCVbnY9f&feature=shared", "desc": "Sujets 2021 corrigés et commentés en vidéo, exercice par exercice.", "tags": ["Vidéos", "Annales"], "origine": "enseignant" },
    { "nom": "Lucienprof — corrections 2023/2024", "url": "https://www.youtube.com/@lucienprof", "desc": "Corrections vidéo des sessions récentes, avec la méthode de rédaction.", "tags": ["Vidéos", "Corrigés"], "origine": "enseignant" },
    { "nom": "Lumni — Terminale NSI", "url": "https://www.lumni.fr/lycee/terminale/nsi", "desc": "Vidéos courtes par notion, pour réviser rapidement.", "tags": ["Vidéos"], "origine": "enseignant" }
  ],
  "outils": [
    { "nom": "Livre numérique NSI (Hachette)", "url": "https://mesmanuels.fr/acces-libre/9782017189992", "desc": "Manuel de NSI en accès libre : cours, exercices et corrigés au format numérique.", "tags": ["Manuel", "Cours"], "origine": "enseignant" },
    { "nom": "Codex — Python en ligne", "url": "https://codex.forge.apps.education.fr/", "desc": "Éditeur Python de l'Éducation nationale, utilisable sans compte.", "tags": ["Python", "Outil"], "origine": "enseignant" },
    { "nom": "Sites animés NSI", "url": "http://fred.boissac.free.fr/AnimsJS/Dariush_Anims/indexNSI.html", "desc": "Animations d'algorithmes (tris, parcours, files) à projeter ou à consulter.", "tags": ["Animations"], "origine": "enseignant" }
  ],
  "assistant": [
    { "nom": "Mistral Vibe — assistant conversationnel", "url": "https://chat.mistral.ai/", "desc": "Assistant IA généraliste avec accès gratuit limité. Pour un tutorat NSI, précisez votre niveau et demandez des indices avant la solution ; vérifiez les réponses.", "tags": ["Assistant", "NSI"], "origine": "enseignant" },
    { "nom": "ChatGPT — assistant conversationnel", "url": "https://chatgpt.com/", "desc": "Assistant IA généraliste. Indiquez Première ou Terminale NSI et demandez une explication progressive ; ses réponses doivent être vérifiées.", "tags": ["Assistant", "NSI"], "origine": "enseignant" }
  ],
  "orientation": [
    { "nom": "FUN MOOC", "url": "https://www.fun-mooc.fr/fr/", "desc": "Cours en ligne gratuits (informatique, algorithmique, données) avec attestation.", "tags": ["Formation", "Certificat"], "origine": "enseignant" },
    { "nom": "OpenClassrooms", "url": "https://openclassrooms.com/fr/", "desc": "Cours et parcours en informatique, dont Python et bases de données.", "tags": ["Formation"], "origine": "enseignant" },
    { "nom": "Emploi.nat.tn — formations en ligne", "url": "https://www.emploi.nat.tn/formations/Formation_en_ligne.html", "desc": "Formations en ligne recensées par le portail national de l'emploi (Tunisie).", "tags": ["Formation", "Orientation"], "origine": "enseignant" },
    { "nom": "Alison — cours Python", "url": "https://alison.com/courses?query=python", "desc": "Cours Python gratuits avec certificat, pour aller plus loin après le bac.", "tags": ["Formation", "Python"], "origine": "enseignant" },
    { "nom": "LinkedIn — préparer son profil", "url": "https://fr.linkedin.com/", "desc": "Pour valoriser projets et compétences NSI dans un profil ou un CV.", "tags": ["Orientation"], "origine": "enseignant" }
  ]
};

if (typeof module !== "undefined") module.exports = window.RESSOURCES_DATA;
