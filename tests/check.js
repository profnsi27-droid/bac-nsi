/* Vérification du site hors navigateur : charge index.html, simule Supabase
   (requêtes « thenable » sans .catch, comme le vrai client) et parcourt les pages. */
const fs = require("fs");
const vm = require("vm");
const path = require("path");

const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
// data/annales.js est chargé comme script externe : on l'injecte en tête
const annales = fs.readFileSync(path.join(root, "data", "annales.js"), "utf8");
const cours = fs.readFileSync(path.join(root, "data", "cours.js"), "utf8");
const devoirs = fs.readFileSync(path.join(root, "data", "devoirs.js"), "utf8");
const qcm = fs.readFileSync(path.join(root, "data", "qcm.js"), "utf8");
// le simulateur est chargé comme script externe lui aussi
const simulateur = fs.readFileSync(path.join(root, "simulateur.js"), "utf8");
// bac blanc : données + moteur de correction automatique
const bacblanc = fs.readFileSync(path.join(root, "data", "bacblanc.js"), "utf8");
// répertoire de ressources NSI (document de l'enseignant)
const ressources = fs.readFileSync(path.join(root, "data", "ressources.js"), "utf8");
const corrige = fs.readFileSync(path.join(root, "corrige.js"), "utf8");
// espace élèves : sujets importés, épreuve surveillée, correction, dossier téléchargeable
const evaluateur = fs.readFileSync(path.join(root, "evaluateur.js"), "utf8");

const els = {};
const mkEl = (id) =>
  els[id] ||
  (els[id] = {
    id, innerHTML: "", textContent: "", value: "", checked: false, files: [],
    style: {}, classList: { toggle() {}, remove() {}, add() {}, contains: () => false },
    querySelectorAll: () => [], querySelector: () => null, dataset: {}, focus() {},
  });

// Base simulée : tableaux vides, erreurs nulles.
const DB = { profiles: [], courses: [], assignments: [], exercises: [], annales: [], corrections: [], submissions: [], exercise_results: [], classes: [], class_members: [], grades: [], teaching_resources: [] };
const builder = (table) => {
  const p = Promise.resolve({ data: DB[table] || [], error: null });
  for (const m of ["select", "insert", "update", "delete", "upsert", "eq", "neq", "order", "limit", "range", "match", "single", "maybeSingle"]) p[m] = () => builder(table);
  return p; // pas de .catch : reproduit le client réel
};
const client = {
  auth: {
    onAuthStateChange() {}, getSession: async () => ({ data: { session: null } }),
    signInWithPassword: async () => ({ data: null, error: null }), signUp: async () => ({ data: null, error: null }), signOut: async () => ({}),
  },
  from: (t) => builder(t),
  rpc: async () => ({ data: [{ database_bytes: 12000000, storage_bytes: 0, file_count: 0 }], error: null }),
  storage: { from: () => ({ upload: async () => ({ error: null }), remove: async () => ({ error: null }), createSignedUrl: async () => ({ data: { signedUrl: "https://signed.example/file" }, error: null }) }) },
};
const ctx = {
  console, process, URL, setTimeout, clearTimeout, setInterval, clearInterval, Promise, JSON, Math, Date, Intl,
  alert() {}, confirm: () => true, scrollTo() {}, Blob: class { constructor(a) { this.a = a; } }, document_: null, addEventListener() {}, localStorage: { _d: {}, getItem(k) { return this._d[k] || null; }, setItem(k, v) { this._d[k] = v; }, removeItem(k) { delete this._d[k]; } },
  location: { href: "http://localhost/" },
  fetch: async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => "" }),
  URL: { createObjectURL: () => "blob:test", revokeObjectURL() {} },
  document: { body: { appendChild() {} }, getElementById: mkEl, documentElement: { dataset: {} }, write() {}, createElement: () => ({ click() {}, style: {}, setAttribute() {} }), addEventListener() {}, readyState: "complete" },
  supabase: { createClient: () => client },
};
ctx.window = ctx;
ctx.mkEl = mkEl;
vm.createContext(ctx);
vm.runInContext([annales, cours, devoirs, qcm, simulateur, bacblanc, ressources, corrige, evaluateur].join("\n;\n") + "\n;\n" + scripts.join("\n;\n"), ctx, { filename: "app.js" });

const results = [];
const ok = (name, cond, extra = "") => results.push({ name, pass: !!cond, extra });

const code = `
(async () => {
  const parsedAnnale = EVAL.parserQuestionsAnnale("Exercice 1 : SQL\\nPartie A : Base pizzeria\\n1. Écrire une requête SELECT pour compter les commandes.\\n2. Filtrer les pizzas livrées.\\nExercice 2 : Algorithmes\\nPartie B\\n1. Définir la fonction récursive LCS.\\n2. Donner la complexité.");
  __res("annale extraction questions/parties et barème par question", !!parsedAnnale && parsedAnnale.questions.length === 4 && parsedAnnale.questions[0].partie.includes("Partie A") && parsedAnnale.questions[2].ex === 2 && Math.abs(parsedAnnale.questions.filter(q => q.ex === 1).reduce((s,q) => s+q.points,0)-10)<0.02);
  const pdfSeries = segmenterExercicesPDF("Exercice 1 : Arbres\\nPage 1 / 39\\nParcours infixe et hauteur.\\nExercice 2 : SQL\\nÉcrire une requête SELECT.");
  __res("PDF série découpé en exercices sélectionnables", pdfSeries.length === 2 && pdfSeries[0].title.includes("Arbres") && pdfSeries[1].text.includes("SELECT") && !pdfSeries[0].text.includes("Page 1 / 39") && Math.abs(pdfSeries.reduce((s,x)=>s+x.points,0)-20)<0.02);
  const pages = Object.keys(VIEW);
  for (const k of pages) {
    page = k; sjTab = "ex";
    me = { id: "u1", email: "x@y.z" }; prof = { role: "student", approved: true };
    if (k === "progres" || k === "devoirs" || k === "suivi" || k === "admin" || k === "exadmin" || k === "annadmin" || k === "outils" || k === "series") prof = { role: "teacher", approved: true };
    try { await go(); } catch (e) { __res("page " + k, false, "exception : " + e.message); continue; }
    const v = G("v").innerHTML;
    // le bandeau d'erreur global est le seul <p class="ko"> en début de rendu
    const fatal = /^<p class="ko">Erreur/.test(v.trim());
    __res("page " + k, v.length > 40 && !fatal, v.length + " octets" + (fatal ? " — ERREUR : " + (v.match(/class="ko">Erreur : ([^<]*)/) || [])[1] : ""));
  }
  me = { id: "u1", email: "x@y.z" }; prof = { role: "teacher", approved: true }; page = "admin"; await go();
  __res("admin ressources et jauges", /Stockage Supabase/.test(G("v").innerHTML) && /Base PostgreSQL/.test(G("v").innerHTML) && /Fichiers Supabase Storage/.test(G("v").innerHTML) && /Ressources complémentaires/.test(G("v").innerHTML));
  me = null; prof = null;
  page = "terminale"; await go();
  __res("accès bloqué sans compte", /Bienvenue/.test(G("v").innerHTML) && !/Terminale NSI/.test(G("v").innerHTML));
  __res("limite e-mail affichée en français", /temporairement limitée/.test(authErreurFr("The website has reached its email-sending limit for now. Please wait a while and try creating your account again later.",true)));
  me = { id: "u1", email: "x@y.z" }; prof = { role: "student", approved: true };
  page = "premiere"; await go(); const premiereHtml=G("v").innerHTML;
  __res("parcours Première dédié", /Première NSI/.test(premiereHtml) && /simulateur Première/i.test(premiereHtml) && !/Bac blanc corrigé/.test(premiereHtml));
  page = "terminale"; await go(); const terminaleHtml=G("v").innerHTML;
  __res("parcours Terminale dédié", /Terminale NSI/.test(terminaleHtml) && /Bac blanc corrigé/.test(terminaleHtml) && !/Démarrer le simulateur Première/.test(terminaleHtml));
  exLevel="T";page="exercices";await go();
  __res("séries intégrées aux exercices Terminale élève", /Séries d’exercices par module/.test(G("v").innerHTML) && /Aucune série publiée/.test(G("v").innerHTML));
  prof={role:"teacher",approved:true};await go();
  __res("accès création série depuis exercices Terminale enseignant", /Séries d’exercices par module/.test(G("v").innerHTML) && G("v").innerHTML.includes("Créer / gérer mes séries"));
  prof={role:"student",approved:true};
  SERIES_ACTIVE={title:"Série test",module:"Arbres",selected_ids:["ser-ex1"],pdf_signed_url:"https://pdf.example/sujet.pdf"};SERIES_EXERCISES=[{id:"ser-ex1",title:"Arbre binaire",statement:"Énoncé test",points:2,courses:{title:"Arbres"}}];SERIES_ATTEMPT={answers:{}};page="series";await go();
  __res("épreuve série avec PDF à gauche et réponses à droite", /series-exam-layout/.test(G("v").innerHTML) && /series-exam-pdf/.test(G("v").innerHTML) && /data-series-answer/.test(G("v").innerHTML) && /pdf.example/.test(G("v").innerHTML));
  SERIES_ACTIVE=null;SERIES_EXERCISES=[];SERIES_ATTEMPT=null;
  resLevel="T";page="ressources";await go();
  __res("ressources du parcours Terminale", /Ressources complémentaires — Terminale/.test(G("v").innerHTML) && /Aucune ressource/.test(G("v").innerHTML));
  sjLevel="P";lv="P";sjTab="ex";page="sujets";await go();const sujetsP=G("v").innerHTML;
  __res("annales filtrées Première", /PARCOURS PREMIÈRE/.test(sujetsP) && /Exercices corrigés — Première/.test(sujetsP) && !/Annales Terminale/.test(sujetsP));
  sjLevel="T";lv="T";sjTab="an";await go();const sujetsT=G("v").innerHTML;
  __res("annales réservées Terminale", /PARCOURS TERMINALE/.test(sujetsT) && /Annales Terminale/.test(sujetsT) && /Retour à l’accueil/.test(sujetsT));
  // onglets des sujets
  page = "sujets";
  for (const t of ["ex", "an", "res"]) { sjTab = t; await go(); __res("onglet sujets " + t, G("v").innerHTML.length > 500); }
  // annales : filtres
  sjTab = "an"; await go();
  __res("annales compteur", /\\d+ épreuve/.test(G("acnt").textContent), G("acnt").textContent);
  __res("annales cartes", G("al").innerHTML.split('class="card ann"').length - 1 > 0, (G("al").innerHTML.split('class="card ann"').length - 1) + " cartes");
  __res("annales passage chronométré", G("al").innerHTML.includes("Passer ce sujet en 3 h 30") && typeof EVAL.ouvrirAnnale === "function");
  // entraînement : réponse + score
  page = "entrainement"; await go();
  const nEx = G("v").innerHTML.split('class="card exo"').length - 1;
  qcm("st1", 0);
  __res("exercices express", nEx === EXOS.length, nEx + " cartes");
  __res("score express", /1 \\/ \\d+/.test(G("stScore").textContent), G("stScore").textContent);
  // cours : liste, chapitre, lien direct
  page = "cours"; cur = null; await go();
  const nCard = G("v").innerHTML.split('class="card cc course-card"').length - 1;
  __res("cours liste", nCard === COURS_SEED.length, nCard + " chapitres");
  // filtre par thème
  cth = "Bases de données"; await go();
  const nTh = G("v").innerHTML.split('class="card cc"').length - 1;
  __res("cours filtre thème", nTh > 0 && nTh < COURS_SEED.length, nTh + " chapitres");
  cth = "Tous";
  page = "cours"; cur = COURS_SEED[0].id; await go();
  const cv = G("v").innerHTML;
  __res("cours chapitre", /<article>/.test(cv) && cv.split("<h2").length > 3 && /Sources de ce chapitre/.test(cv) && /https:\\/\\//.test(cv), (cv.length) + " octets");
  __res("cours liens sources https", [...cv.matchAll(/href="([^"]*)"/g)].map(m => m[1]).filter(h => h && !/^https:/.test(h) && h !== "#").length === 0);
  // devoirs : contenu bloqué sans compte approuvé
  page = "devoirs"; cur = null; me = null; prof = null; await go();
  __res("site bloqué sans compte", /Bienvenue/.test(G("v").innerHTML) && !/Devoirs et notes/.test(G("v").innerHTML));
  me = { id: "u1", email: "x@y.z" }; prof = { role: "student", approved: true }; page = "devoirs"; await go();
  __res("devoirs espace élève", /Mes notes|Note/.test(G("v").innerHTML) || G("v").innerHTML.length > 500);
  me = { id: "u1", email: "x@y.z" }; prof = { role: "student", approved: true };
  // simulateur : accueil, examen complet, correction et notation
  page = "simulateur"; cur = null; await go();
  const simAcc = G("sim").innerHTML;
  __res("simulateur accueil", simAcc.split('class="chip"').length - 1 >= 8 && /banque de/.test(simAcc), simAcc.length + " octets, " + (simAcc.split('class="chip"').length - 1) + " chips");
  QCM.etat() === null || QCM.rejouer();
  // on démarre une épreuve comme le ferait le formulaire
  const fauxForm = { nom: { value: "Test" }, prenom: { value: "Élève" }, classe: { value: "1re NSI" }, email: { value: "" }, surveille: { checked: false } };
  const bilan = (() => {
    const qs = [];
    // tirage interne : on passe par entrainer() pour vérifier la correction immédiate
    QCM.entrainer(7); const s1 = QCM.etat(); qs.push([s1 && s1.questions.length > 0, "entraînement"]);
    // 12 questions, on répond juste à la première puis on vérifie le feedback
    if (s1) { const bonne = s1.questions[0].c.indexOf(s1.questions[0].a); QCM.repondre(bonne); qs.push([/Bonne réponse/.test(G("sim").innerHTML), "feedback correct"]); }
    if (s1) { QCM.aller(1); const s2 = QCM.etat(); const mauvaise = s2.questions[1].c.findIndex(x => x !== s2.questions[1].a); QCM.repondre(mauvaise); qs.push([/incorrecte/.test(G("sim").innerHTML), "feedback faux"]); }
    QCM.terminer(false);
    const res = G("sim").innerHTML;
    qs.push([res.includes("/20") && res.includes("Détail par module") && res.includes("Correction détaillée"), "résultats"]);
    qs.push([res.includes("1 " + String.fromCharCode(47) + " 10") || res.includes("1 " + String.fromCharCode(47) + " 12"), "score"]);
    return qs;
  })();
  bilan.forEach(([ok, nom]) => __res("simulateur " + nom, ok));
  // bac blanc : sujet, correction automatique, corrigé
  page = "bacblanc"; cur = null; await go();
  const bbSujet = G("bb").innerHTML;
  __res("bac blanc sujet", bbSujet.split('class="card bb-q').length - 1 === BB.questions.length && /Corriger ma copie/.test(bbSujet),
    (bbSujet.split('class="card bb-q').length - 1) + " questions");
  const bq = BB.questions;
  const rep = {};
  bq.forEach(q => { rep[q.id] = q.answer; });            // copie parfaite
  const R1 = BB.evaluer(rep);
  __res("bac blanc copie parfaite", R1.note20 === 20, R1.note20 + "/20 (" + R1.brut + "/" + R1.max + ")");
  __res("bac blanc copie vide", BB.evaluer({}).note20 === 0);
  // une réponse qui ne cite qu'un mot courant ne doit pas être notée juste
  const d2 = BB.evaluer({ ...rep, e1q2: "bloqué" }).details.find(d => d.q.id === "e1q2");
  __res("bac blanc réponse faible", d2.r.score <= 0.5, d2.r.score + "/" + d2.q.points + " pour « bloqué »");
  // casse, accents et exposants : « O(N2) » doit être reconnu
  const d3 = BB.evaluer({ ...rep, e2q4: "le cout est O(N2), quadratique" }).details.find(d => d.q.id === "e2q4");
  __res("bac blanc normalisation", d3.r.statut === "correct", d3.r.trouves.join(" "));
  // réponses courtes : la bonne valeur reste reconnue
  const R4 = BB.evaluer({ ...rep, e3q9: "1000", e3q12: "2" });
  __res("bac blanc réponses courtes", ["e3q9", "e3q12"].every(id => R4.details.find(d => d.q.id === id).r.statut === "correct"));
  // réponses partielles comptées comme telles
  const R5 = BB.evaluer({ ...rep, e1q6: "l'intégration et la consommation" });
  const d6 = R5.details.find(d => d.q.id === "e1q6");
  __res("bac blanc partiel", d6.r.statut === "partiel" && d6.r.score === 0.25 && R5.note20 === 19.75, d6.r.score + "/" + d6.q.points + ", note " + R5.note20);
  // rendu du corrigé question par question
  BB.exemple(); BB.corriger();
  const corr = G("bb").innerHTML;
  __res("bac blanc rendu corrigé", corr.includes("/20") && corr.includes("Corrigé") && corr.includes("Revoir le cours") && corr.split('class="card bb-q').length - 1 === bq.length,
    corr.length + " octets");
  BB.rejouer();
  // espace élèves : import d'un sujet + corrigé, épreuve surveillée, correction, dossier
  page = "eleves"; cur = null; await go();
  __res("espace élèves accueil", /Sujets disponibles/.test(G("ev").innerHTML) && /Comment ça se passe/.test(G("ev").innerHTML));
  __res("épreuve PDF/copie et navigation masquée", __layoutTest);
  EVAL.importLibre();
  __res("espace élèves import libre", /Choisir le fichier du sujet/.test(G("ev").innerHTML) && /Choisir le fichier du corrigé/.test(G("ev").innerHTML) && /Commencer mon examen blanc/.test(G("ev").innerHTML));
  EVAL.import();
  __res("espace enseignant import", G("ev").innerHTML.includes("Code / numéro à communiquer") && G("ev").innerHTML.includes("Publier le sujet + corrigé"));
  // sujet collé et corrigé collé, puis analyse (publication)
  const nl = String.fromCharCode(10);
  const txtSujet = "Exercice 1 — Processus" + nl + "1. (2 points) Décrire les états d'un processus." + nl + "2. (2 points) Expliquer un interblocage." + nl + "Exercice 2 — SQL" + nl + "1. (2 points) Écrire une requête listant les noms des coureurs." + nl + "2. (2 points) Que fait COUNT(*) ?";
  const txtCor = "1. Un processus est prêt, élu ou bloqué : il attend le processeur ou une ressource." + nl + "2. Interblocage : attente circulaire de ressources entre processus." + nl + "1. SELECT nom FROM coureur;" + nl + "2. COUNT(*) compte le nombre de lignes de la table.";
  const S1 = EVAL.genererSujet({ titre: "Sujet test", classe: "Term NSI", texteSujet: txtSujet, texteCorrige: txtCor, dureeMin: 210 });
  __res("espace élèves découpage", S1.questions.length === 4 && S1.bareme_total === 8 && S1.avec_corrige,
    S1.questions.length + " questions, " + S1.bareme_total + " pts, corrigé " + S1.avec_corrige);
  const q1 = S1.questions[0], q3 = S1.questions[2];
  __res("espace élèves corrigé fourni", EVAL.corrigerFourni(q1, q1.answer).score === q1.points && EVAL.corrigerFourni(q1, "aucune idée").score === 0 && EVAL.corrigerFourni(q3, "SELECT nom FROM coureur").statut === "correct",
    "bonne réponse " + EVAL.corrigerFourni(q1, q1.answer).score + "/" + q1.points);
  __res("espace élèves réponse vague", EVAL.corrigerFourni(q1, "processus").score < q1.points, EVAL.corrigerFourni(q1, "processus").score + "/" + q1.points);
  const Sb = EVAL.bilan(S1.questions.map((q) => EVAL.corrigerFourni(q, q.answer)), "corrigé fourni");
  __res("espace élèves copie parfaite", Sb.note === 20 && Sb.brut === 8, Sb.note + "/20");
  const Sv = EVAL.bilan(S1.questions.map((q) => EVAL.corrigerFourni(q, "")), "corrigé fourni");
  __res("espace élèves copie vide", Sv.note === 0);
  // sans corrigé : correction indicative locale
  const S2 = EVAL.genererSujet({ titre: "Sans corrigé", texteSujet: txtSujet, texteCorrige: "" });
  __res("espace élèves sans corrigé", S2.avec_corrige === false && S2.bareme_total === 8 && S2.questions.every((q) => q.keywords.length === 0), S2.bareme_total + " pts (barème du sujet)");
  const S3 = EVAL.genererSujet({ titre: "Sans barème ni corrigé", texteSujet: "Décrire les états d'un processus." + nl + nl + "Expliquer un interblocage.", texteCorrige: "" });
  __res("espace élèves barème réparti", S3.avec_corrige === false && S3.bareme_total === 20 && S3.questions.length === 2, S3.questions.length + " questions, " + S3.bareme_total + " pts");
  __res("espace élèves indicatif", EVAL.corrigerIndicatif(S2.questions[0], "Un processus est prêt, élu ou bloqué : il attend le processeur.").score > 0
    && EVAL.corrigerIndicatif(S2.questions[0], "").score === 0, "réponse rédigée notée, réponse vide à 0");
  // dossier téléchargeable : sujet, copie, note, corrigé, surveillance
  const dossier = EVAL.dossierHTML(S1, { eleve: { nom: "Lovelace", prenom: "Ada", classe: "Term NSI" }, reponses: { [q1.id]: q1.answer }, incidents: [{ heure: "10:02", type: "Copie", desc: "tentative de copie" }], fin: Date.now() }, Sb);
  __res("espace élèves dossier", /Ada Lovelace/.test(dossier) && dossier.indexOf("/20") >= 0 && /SELECT nom FROM coureur/.test(dossier) && /tentative de copie/.test(dossier) && /Surveillance/.test(dossier),
    dossier.length + " octets");
  // export / import d'un sujet (transfert sans base en ligne)
  const json = JSON.stringify(S1);
  const retour = JSON.parse(json);
  __res("espace élèves transfert", retour.questions.length === 4 && retour.questions[0].answer && retour.bareme_total === 8,
    "export/réimport JSON : " + retour.questions.length + " questions, corrigé " + (retour.avec_corrige ? "oui" : "non"));
  // minuteur de 3 h 30 et incidents
  EVAL.etat().sujet = S1;
  __res("espace élèves durée", S1.duree === 210, S1.duree + " min pour 3 h 30");

  // réponses conservées dans le navigateur
  BB.saisir("e1q1", "prêt élu bloqué");
  BB.init();
  __res("bac blanc reprise", BB.etat().reponses.e1q1 === "prêt élu bloqué");
  BB.vider();
  // répertoire NSI : onglet, catégories, recherche
  page = "sujets"; sjTab = "dir"; await go();
  const dir = G("v").innerHTML;
  const totalRes = Object.values(window.RESSOURCES_DATA || {}).reduce((s, l) => s + l.length, 0);
  __res("répertoire NSI", /Répertoire NSI/.test(dir) && (dir.match(/class="card res"/g) || []).length === totalRes && /Ouvrir/.test(dir),
    totalRes + " ressources");
  __res("répertoire catégories", Object.keys(window.RESSOURCES_DATA || {}).length === 8 && /Cours et sites de référence/.test(dir));
  dirSetQ("python");
  __res("répertoire recherche", G("dir-cnt").textContent.includes(String(totalRes)) && G("dir-cnt").textContent.includes("ressource"),
    G("dir-cnt").textContent);
  dirSetQ("zzzz");
  __res("répertoire recherche vide", /Aucune ressource/.test(G("dir-res").innerHTML));
  dirSetQ("");
  __res("répertoire liens https", [...dir.matchAll(/href="([^"]+)"/g)].map((m) => m[1]).filter((h) => !/^https?:/.test(h) && h !== "#").length === 0);
  const resourceUrls = JSON.stringify(window.RESSOURCES_DATA);
  __res("ressources supprimées", !/mooc-forums\.inria\.fr|nsi_term\.html|nb\.anaconda\.cloud|fred\.boissac\.free\.fr|chat\.mistral\.ai|chatgpt\.com/.test(resourceUrls));
  __res("animations PhysAlgo", resourceUrls.includes("https://physalgo.fr/indexNSI.html"));
  // menu mobile : tiroir refermable (Échap, fond, navigation)
  const navEl = { classList: { set: new Set(), toggle(c, v) { v === undefined ? (this.set.has(c) ? this.set.delete(c) : this.set.add(c)) : (v ? this.set.add(c) : this.set.delete(c)); }, contains(c) { return this.set.has(c); } }, querySelector: () => null };
  G("nav").classList = navEl.classList;
  G("scrim").classList = { toggle() {}, add() {}, remove() {}, contains: () => false };
  tg();
  __res("menu mobile ouvert", navEl.classList.contains("open"));
  tg();
  __res("menu mobile refermé", !navEl.classList.contains("open"));
  // diagnostic de la base : la vue outils l'affiche
  page = "outils"; cur = null; await go();
  __res("diagnostic base", /Base de données :/.test(G("v").innerHTML) && /Tester à nouveau/.test(G("v").innerHTML), (G("v").innerHTML.match(/Base de données : ([^<]*)/) || [])[1] || "");
  // liens externes sûrs
  page = "sujets"; sjTab = "an"; await go();
  const bad = [...G("al").innerHTML.matchAll(/href="([^"]*)"/g)].map(m => m[1]).filter(h => h !== "#" && !/^https?:/.test(h));
  __res("liens annales en https", bad.length === 0, bad.slice(0, 3).join(" "));
})();
`;
ctx.G = mkEl;
ctx.__res = (name, pass, extra = "") => results.push({ name, pass: !!pass, extra });
ctx.__layoutTest = /exam-layout/.test(html) && /exam-pdf/.test(evaluateur) && /exam-answers/.test(evaluateur) && /exam-points/.test(evaluateur) && html.includes("body.nav-collapsed aside#nav") && html.includes("body.exam-mode aside#nav") && html.includes("exam-nav-toggle") && html.includes("exam-nav-open") && html.includes("body.nav-collapsed #exam-nav-toggle") && html.includes("top:8px") && evaluateur.includes('classList.toggle("exam-mode"');
try {
  vm.runInContext(code, ctx, { filename: "check.js" });
} catch (e) {
  results.push({ name: "exécution", pass: false, extra: e.message + "\n" + (e.stack || "").split("\n").slice(0, 4).join(" | ") });
}
results.push({ name: "navigation latérale défilante", pass: /overflow-y:auto/.test(html) && html.includes("navEl.scrollTop=oldScroll") && html.includes("getBoundingClientRect") });
results.push({ name: "contenu pleine largeur", pass: /main\{flex:1;min-width:0;width:100%/.test(html) && html.includes("body.nav-collapsed main#v{width:100%;max-width:none") });
const seriesSchema = fs.readFileSync(path.join(root, "supabase", "schema.sql"), "utf8");
results.push({ name: "séries Terminale enseignant/élève", pass: /function vueSeries\(/.test(html) && /series:vueSeries/.test(html) && /function creerSerie\(/.test(html) && /function soumettreSerie\(/.test(html) && /function telechargerSeriePDF\(/.test(html) && /Télécharger la fiche PDF/.test(html) && /exercise_series_attempts/.test(seriesSchema) && /pdf_path text/.test(seriesSchema) && /corrigerSerie/.test(evaluateur) && /series-module-custom/.test(html) && /series-pdf/.test(html) && /function lancerSerieChoisie\(/.test(html) && /function telechargerPdfFourni\(/.test(html) });
results.push({ name: "séries PDF lisibles et choix visible", pass: /\.series-choice\{display:grid/.test(html) && /\.series-student-picks\{display:grid/.test(html) && /data-series-student-pick/.test(html) && /Télécharger le PDF du professeur/.test(html) });
results.push({ name: "menu enseignant accès séries PDF", pass: /if\(T\(\)\)h\+=sec\("Enseignant"\)[^\n]+it\("series","📚 Séries PDF par module"\)/.test(html) });

setTimeout(() => {
  let fail = 0;
  for (const r of results) {
    if (!r.pass) fail++;
    console.log(`${r.pass ? "✔" : "✘"} ${r.name}${r.extra ? " — " + r.extra : ""}`);
  }
  console.log(`\n${results.length - fail}/${results.length} vérifications réussies`);
  process.exit(fail ? 1 : 0);
}, 600);
