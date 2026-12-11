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

const els = {};
const mkEl = (id) =>
  els[id] ||
  (els[id] = {
    id, innerHTML: "", textContent: "", value: "", checked: false, files: [],
    style: {}, classList: { toggle() {}, remove() {}, add() {}, contains: () => false },
  });

// Base simulée : tableaux vides, erreurs nulles.
const DB = { profiles: [], courses: [], assignments: [], exercises: [], annales: [], corrections: [], submissions: [], exercise_results: [], classes: [], class_members: [], grades: [] };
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
  storage: { from: () => ({ upload: async () => ({ error: null }), createSignedUrl: async () => ({ data: { signedUrl: "" }, error: null }) }) },
};
const ctx = {
  console, process, URL, setTimeout, clearTimeout, setInterval, clearInterval, Promise, JSON, Math, Date, Intl,
  alert() {}, scrollTo() {}, addEventListener() {}, localStorage: { _d: {}, getItem(k) { return this._d[k] || null; }, setItem(k, v) { this._d[k] = v; }, removeItem(k) { delete this._d[k]; } },
  location: { href: "http://localhost/" },
  document: { getElementById: mkEl, documentElement: { dataset: {} }, write() {}, createElement: () => ({ click() {}, style: {}, setAttribute() {} }), addEventListener() {}, readyState: "complete" },
  supabase: { createClient: () => client },
};
ctx.window = ctx;
ctx.mkEl = mkEl;
vm.createContext(ctx);
vm.runInContext([annales, cours, devoirs, qcm, simulateur].join("\n;\n") + "\n;\n" + scripts.join("\n;\n"), ctx, { filename: "app.js" });

const results = [];
const ok = (name, cond, extra = "") => results.push({ name, pass: !!cond, extra });

const code = `
(async () => {
  const pages = Object.keys(VIEW);
  for (const k of pages) {
    page = k; sjTab = "ex";
    if (k === "progres" || k === "devoirs" || k === "suivi" || k === "admin" || k === "exadmin" || k === "annadmin" || k === "outils") { me = { id: "u1", email: "x@y.z" }; prof = { role: "teacher" }; }
    try { await go(); } catch (e) { __res("page " + k, false, "exception : " + e.message); continue; }
    const v = G("v").innerHTML;
    // le bandeau d'erreur global est le seul <p class="ko"> en début de rendu
    const fatal = /^<p class="ko">Erreur/.test(v.trim());
    __res("page " + k, v.length > 40 && !fatal, v.length + " octets" + (fatal ? " — ERREUR : " + (v.match(/class="ko">Erreur : ([^<]*)/) || [])[1] : ""));
  }
  me = null; prof = null;
  // onglets des sujets
  page = "sujets";
  for (const t of ["ex", "an", "res"]) { sjTab = t; await go(); __res("onglet sujets " + t, G("v").innerHTML.length > 500); }
  // annales : filtres
  sjTab = "an"; await go();
  __res("annales compteur", /\\d+ épreuve/.test(G("acnt").textContent), G("acnt").textContent);
  __res("annales cartes", G("al").innerHTML.split('class="card ann"').length - 1 > 0, (G("al").innerHTML.split('class="card ann"').length - 1) + " cartes");
  // entraînement : réponse + score
  page = "entrainement"; await go();
  const nEx = G("v").innerHTML.split('class="card exo"').length - 1;
  qcm("st1", 0);
  __res("exercices express", nEx === EXOS.length, nEx + " cartes");
  __res("score express", /1 \\/ \\d+/.test(G("stScore").textContent), G("stScore").textContent);
  // cours : liste, chapitre, lien direct
  page = "cours"; cur = null; await go();
  const nCard = G("v").innerHTML.split('class="card cc"').length - 1;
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
  // devoirs : exercices d?entraînement (sans compte) puis espace élève
  page = "devoirs"; cur = null; me = null; await go();
  const nDev = G("v").innerHTML.split('class="card dev"').length - 1;
  __res("devoirs publics", /Devoirs et notes/.test(G("v").innerHTML) && nDev === DEVOIRS.length, nDev + " devoirs");
  me = { id: "u1", email: "x@y.z" }; prof = { role: "student" }; page = "devoirs"; await go();
  __res("devoirs espace élève", /Mes notes|Note/.test(G("v").innerHTML) || G("v").innerHTML.length > 500);
  me = null; prof = null;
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
  // liens externes sûrs
  page = "sujets"; sjTab = "an"; await go();
  const bad = [...G("al").innerHTML.matchAll(/href="([^"]*)"/g)].map(m => m[1]).filter(h => h !== "#" && !/^https?:/.test(h));
  __res("liens annales en https", bad.length === 0, bad.slice(0, 3).join(" "));
})();
`;
ctx.G = mkEl;
ctx.__res = (name, pass, extra = "") => results.push({ name, pass: !!pass, extra });
try {
  vm.runInContext(code, ctx, { filename: "check.js" });
} catch (e) {
  results.push({ name: "exécution", pass: false, extra: e.message + "\n" + (e.stack || "").split("\n").slice(0, 4).join(" | ") });
}

setTimeout(() => {
  let fail = 0;
  for (const r of results) {
    if (!r.pass) fail++;
    console.log(`${r.pass ? "✔" : "✘"} ${r.name}${r.extra ? " — " + r.extra : ""}`);
  }
  console.log(`\n${results.length - fail}/${results.length} vérifications réussies`);
  process.exit(fail ? 1 : 0);
}, 600);
