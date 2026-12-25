"use strict";
/* ============================================================
   DS n°7 — Graphes (Terminale NSI, 26/03/2021)
   Correction automatique, claire, pédagogique et animée.
   Page autonome (aucune dépendance) : données, simulateur de
   parcours, correcteurs, rendu SVG animé.
   En Node (sans DOM), seules les parties pures sont utilisées :
   tests/check-ds7.js les vérifie contre le corrigé officiel.
   ============================================================ */

/* ---------------- 1. DONNÉES ---------------- */

/* Graphe G (orienté) : successeurs = corrigé officiel (voisins par ordre alphabétique). */
const ADJ = {
  G: { a:["b","c","e"], b:["d","e","f"], c:["d"], d:["e"], e:["a"], f:["e"] },
  /* Graphe L — constellation du Lupus (non orienté). */
  L: { a:["z"], b:["d"], d:["b","g"], e:["g","n","z"], f:["k","n"],
       g:["d","e","n"], k:["f","n"], n:["e","f","g","k","z"], z:["a","e","n"] },
};
/* Tableau des successeurs de la question A.3 (graphe orienté). */
const ADJ3 = { a:["b","c"], b:["a","d"], c:["a","e","f"], d:["a"], e:["b","c","f"], f:["d"] };
/* Réseau routier pondéré (exercice 2) : dictionnaire de dictionnaires, comme l'énoncé. */
const RESEAU = {
  A:{B:180,C:140,D:110}, B:{A:180,C:80,E:160,F:210}, C:{A:140,B:80,E:230},
  D:{A:110,F:300}, E:{B:160,C:230,F:220,G:240,H:220}, F:{B:210,D:300,E:220,G:200},
  G:{E:240,F:200,H:180,I:100}, H:{E:220,G:180,I:140}, I:{G:100,H:140},
};
const ORD6 = ["a","b","c","d","e","f"];

function matFromAdj(adj, ordre){ const n=ordre.length, m=[];
  for(let i=0;i<n;i++){ m.push([]); for(let j=0;j<n;j++) m[i].push(adj[ordre[i]].includes(ordre[j])?1:0); }
  return m; }
const MAT_G  = matFromAdj(ADJ.G,  ORD6);   /* question A.1 (matrice de G)      */
const MAT_Q3 = matFromAdj(ADJ3,   ORD6);   /* question A.3 (matrice du tableau) */

/* Arêtes attendues à la question A.2 (matrice M non orientée 5×5). */
const M_Q2 = [[0,1,1,0,1],[1,0,0,1,0],[1,0,0,0,1],[0,1,0,0,0],[1,0,1,0,0]];
const SOM5 = ["a","b","c","d","e"];
const EDGES_Q2 = (()=>{ const e=[]; for(let i=0;i<5;i++) for(let j=i+1;j<5;j++) if(M_Q2[i][j]) e.push(SOM5[i]+SOM5[j]); return e; })(); // ab, ac, ae, bd, ce

/* Réponses attendues (issues des éléments de correction officiels). */
const EXPECT = {
  succ: { a:["b","c","e"], b:["d","e","f"], c:["d"], d:["e"], e:["a"], f:["e"] },
  pred: { a:["e"], b:["a"], c:["a"], d:["b","c"], e:["a","b","d","f"], f:["b"] },
  edgesQ2: EDGES_Q2,
  chemEx2: ["A","D","F","E","H","I"],          /* longueur 990 */
  kid: { M:191, e:1349, d:3836, n:27093, C:12061, P:9724 },
  https: [
    "Le client contacte le serveur et demande une connexion sécurisée.",
    "Le serveur répond avec son certificat : sa clé publique, signée par une autorité de certification (CA).",
    "Le client vérifie le certificat (avec la clé publique de la CA), puis envoie une clé symétrique (secret) chiffrée avec la clé publique du serveur.",
    "Le serveur déchiffre cette clé symétrique avec sa clé privée.",
    "Tous les échanges suivants sont chiffrés avec cette clé symétrique.",
  ],
};

/* Les 6 parcours demandés en partie B. */
const PARCOURS_CFG = [
  { key:"p1", label:"parcours_1(G, b, {})", graph:"G", kind:1, depart:"b" },
  { key:"p2", label:"parcours_1(G, e, {})", graph:"G", kind:1, depart:"e" },
  { key:"p3", label:"parcours_2(G, b)",     graph:"G", kind:2, depart:"b" },
  { key:"p4", label:"parcours_3(G, b)",     graph:"G", kind:3, depart:"b" },
  { key:"p5", label:"parcours_2(L, a)",     graph:"L", kind:2, depart:"a" },
  { key:"p6", label:"parcours_3(L, d)",     graph:"L", kind:3, depart:"d" },
];

/* ---------------- 2. SIMULATEUR DE PARCOURS ---------------- */
/* Chaque étape porte un instantané complet (visités, pile/file, sortie)
   pour permettre un rendu animé pas à pas sans recalcul.            */

/* Chaque étape porte, en plus de l'instantané complet :
   - line  : la ligne du pseudo-code en cours d'exécution (L1…),
   - vars  : les variables visibles à cet instant,
   - calls : la pile des appels récursifs (parcours_1 uniquement). */
function traceP1(adj, depart){                 /* DFS récursif : marque à l'entrée */
  const vis = new Set(), out = [], steps = [], calls = [];
  function rec(s){
    vis.add(s); out.push(s); calls.push(s);
    steps.push({ t:"affiche", s, vis:[...vis], out:[...out], calls:[...calls], line:"L2",
      vars:{ s, "profondeur d'appels": calls.length },
      note:`Ligne 2 : on entre dans parcours_1(${s}) → ${s} est ajouté à « visités » et affiché (ligne 3).` });
    for(const v of adj[s]){
      if(!vis.has(v)){
        steps.push({ t:"descend", from:s, v, vis:[...vis], out:[...out], calls:[...calls], line:"L6",
          vars:{ s, v },
          note:`Ligne 5 : ${v} n'est pas visité → ligne 6 : appel récursif parcours_1(${v}) — on DESCEND au plus profond avant de continuer.` });
        rec(v);
      } else {
        steps.push({ t:"skip", from:s, v, vis:[...vis], out:[...out], calls:[...calls], line:"L5",
          vars:{ s, v },
          note:`Ligne 5 : ${v} est déjà dans visités → la condition est fausse, on ne redescend pas.` });
      }
    }
    calls.pop();
    steps.push({ t:"retour", s, vis:[...vis], out:[...out], calls:[...calls], line:"L1",
      vars:{ s },
      note:`Tous les voisins de ${s} sont traités → l'appel parcours_1(${s}) se TERMINE et l'exécution REMONTE dans l'appel parent.` });
  }
  rec(depart);
  return steps;
}

function traceP2(adj, depart){                 /* BFS : file, marque à l'enfilement */
  const file = [depart], dec = new Set([depart]), out = [], steps = [];
  steps.push({ t:"init", s:depart, file:[...file], vis:[...dec], out:[...out], line:"L1",
    vars:{ s: depart },
    note:`Ligne 1 : on enfile ${depart} et on le marque « découvert » dès l'enfilement.` });
  while(file.length){
    const s = file.shift(); out.push(s);
    steps.push({ t:"affiche", s, file:[...file], vis:[...dec], out:[...out], line:"L4",
      vars:{ s },
      note:`Lignes 3-4 : la tête de file ${s} est défilée puis affichée. Les voisins sont enfilés dans l'ordre alphabétique.` });
    for(const v of adj[s]){
      if(!dec.has(v)){
        dec.add(v); file.push(v);
        steps.push({ t:"enfile", from:s, v, file:[...file], vis:[...dec], out:[...out], line:"L7",
          vars:{ s, v },
          note:`Ligne 6 : ${v} pas encore découvert → ligne 7 : on le découvre et on l'enfile À DROITE de la file.` });
      } else {
        steps.push({ t:"skip", from:s, v, file:[...file], vis:[...dec], out:[...out], line:"L6",
          vars:{ s, v },
          note:`Ligne 6 : ${v} est déjà découvert → on ne l'enfile pas (une seule fois dans la file !).` });
      }
    }
  }
  steps.push({ t:"fin", vis:[...dec], out:[...out], line:"L2", vars:{},
    note:"Ligne 2 : la file est vide → la boucle s'arrête, tous les sommets accessibles ont été affichés." });
  return steps;
}

function traceP3(adj, depart){                 /* DFS itératif : pile, marque au dépilement */
  const pile = [depart], vis = new Set(), out = [], steps = [];
  steps.push({ t:"init", s:depart, pile:[...pile], vis:[...vis], out:[...out], line:"L1",
    vars:{ s: depart },
    note:`Ligne 1 : on empile ${depart} seul. La pile est au-dessus de la boucle.` });
  while(pile.length){
    const s = pile.pop();
    if(vis.has(s)){
      steps.push({ t:"depileVu", s, pile:[...pile], vis:[...vis], out:[...out], line:"L4",
        vars:{ s },
        note:`Ligne 4 : on dépile ${s}… mais il est DÉJÀ visité → on ne fait rien (le code empile parfois un doublon).` });
      continue;
    }
    vis.add(s); out.push(s);
    steps.push({ t:"affiche", s, pile:[...pile], vis:[...vis], out:[...out], line:"L5",
      vars:{ s },
      note:`Ligne 5 : ${s} sort de la pile : pas encore visité → on l'affiche et on le marque MAINTENANT (au dépilement !).` });
    for(const v of adj[s]){
      if(!vis.has(v)){
        pile.push(v);
        steps.push({ t:"empile", from:s, v, pile:[...pile], vis:[...vis], out:[...out], line:"L7",
          vars:{ s, v },
          note:`Ligne 7 : ${v} non visité → on l'empile AU SOMMET. Comme la boucle ne marque pas tout de suite, les voisins ressortiront en ordre INVERSE.` });
      } else {
        steps.push({ t:"skip", from:s, v, pile:[...pile], vis:[...vis], out:[...out], line:"L7",
          vars:{ s, v },
          note:`Ligne 7 : ${v} déjà visité → on ne l'empile pas.` });
      }
    }
  }
  steps.push({ t:"fin", vis:[...vis], out:[...out], line:"L2", vars:{},
    note:"Ligne 2 : la pile est vide → parcours terminé." });
  return steps;
}

const traceParcours = (kind, adj, depart) => kind===1 ? traceP1(adj,depart) : kind===2 ? traceP2(adj,depart) : traceP3(adj,depart);
const sortieDe = (steps) => steps.filter(s => s.t==="affiche").map(s => s.s);

/* ---------------- 3. OUTILS RÉSEAU ROUTIER ---------------- */

function longueurChemin(reseau, chemin){
  let tot = 0;
  for(let i=1;i<chemin.length;i++) tot += reseau[chemin[i-1]][chemin[i]];
  return tot;
}
function tousChemins(reseau, dep, arr){        /* énumère les chemins simples (brève force brute, comme la question 5) */
  const res = [];
  (function rec(s, path){
    if(s === arr){ res.push([...path]); return; }
    for(const v of Object.keys(reseau[s])) if(!path.includes(v)){ path.push(v); rec(v, path); path.pop(); }
  })(dep, [dep]);
  return res;
}
function cheminsTries(reseau, dep, arr){
  return tousChemins(reseau, dep, arr)
    .map(c => ({ chemin:c, longueur:longueurChemin(reseau, c) }))
    .sort((x,y) => x.longueur - y.longueur || x.chemin.join("").localeCompare(y.chemin.join("")));
}

/* ---------------- 4. NORMALISATION & CORRECTEURS ---------------- */

function normTxt(s){
  return " " + String(s ?? "")
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g,"")
    .replace(/[’'`´]/g," ")
    .replace(/[^a-z0-9]+/g," ")
    .replace(/\s+/g," ").trim() + " ";
}
/* mot trouvé s'il est présent entier, ou avec une terminaison (pluriel, conjugaison) */
function trouveMot(cle, txtNorm){
  const k = normTxt(cle).trim();
  if(!k) return false;
  if(txtNorm.includes(" " + k + " ")) return true;
  if(new RegExp("(^| )" + k + "[a-z]").test(txtNorm)) return true;
  if(k.length >= 5 && !/[0-9]/.test(k)){
    const r = k.slice(0,5);
    return txtNorm.trim().split(" ").some(m => m.length >= 5 && m.slice(0,5) === r);
  }
  return false;
}
/* un groupe de synonymes est satisfait si l'un de ses mots apparaît */
function groupesScore(txt, groupes){
  const t = normTxt(txt);
  const ok = groupes.map(g => g.some(k => trouveMot(k, t)));
  return { ok, ratio: groupes.length ? ok.filter(Boolean).length / groupes.length : 0 };
}
const codeNorm = (s) => String(s ?? "").toLowerCase().replace(/\s+/g,"").replace(/[’'`´]/g,"'");
function groupesCode(txt, groupes){            /* groupes de motifs de code (espaces ignorés) */
  const c = codeNorm(txt);
  const ok = groupes.map(g => g.some(k => c.includes(codeNorm(k))));
  return { ok, ratio: groupes.length ? ok.filter(Boolean).length / groupes.length : 0 };
}
function parseNum(s){
  if(s === null || s === undefined) return null;
  const t = String(s).replace(/[\s\u00a0\u202f,.]/g,"");
  return /^-?\d+$/.test(t) ? parseInt(t,10) : null;
}
function parseLettres(s, universe){
  const t = String(s ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  return universe.filter(c => t.includes(c));
}

/* ---------------- 5. REGISTRE DES QUESTIONS & BARÈME ---------------- */

const PTS = { "1a":.5, "1b":.5, "1c":1, "1d":1, "1e":1,
              p1:1/3, p2:1/3, p3:1/3, p4:1/3, p5:1/3, p6:1/3,
              "2a":1, "2b":1, "2c":1, "2d":1.5, "2e":1.5,
              "3a":1, "3b":1, "3c":1, "3d":1,
              "4a":1, "4b":1, "4c":1, "4d":.5, "4e":.5 };
const EXO_DE = { "1a":1,"1b":1,"1c":1,"1d":1,"1e":1,p1:1,p2:1,p3:1,p4:1,p5:1,p6:1,
                 "2a":2,"2b":2,"2c":2,"2d":2,"2e":2,"3a":3,"3b":3,"3c":3,"3d":3,
                 "4a":4,"4b":4,"4c":4,"4d":4,"4e":4 };
const EXO_TITRE = { 1:"Exercice 1 — Graphes : tableaux, matrices, parcours",
                    2:"Exercice 2 — Réseau routier pondéré",
                    3:"Exercice 3 — Calculabilité et problème de l’arrêt",
                    4:"Exercice 4 — Chiffrement et Kid-RSA" };

const GROUPES = {
  "2d": [ ["lst_chemins.append","append(("],
          ["depart == arrive","depart==arrive","if depart == arrive"],
          ["longueur_chemin("],
          ["chemin + [sommet]","parcours(g, sommet, arrive, lst_chemins"] ],
  "2e": [ ["lst_chemins = []","lst_chemins.append","parcours("],
          ["min("],
          ["return min","return"] ],
  "3a": [ ["fini","finie","finit","nombre fini","finite","comptable","denombrable"],
          ["chemin"],
          ["factorielle","n!","n !","permutation","combinatoire"],
          ["longueur","maximale","maximum","max"] ],
  "3b": [ ["decision"],
          ["algorithme","programme","procedure","machine"],
          ["oui","non"],
          ["toute entree","chaque entree","quel que soit","pour tout","toutes les entrees"] ],
  "3c": [ ["programme","code","fonction"],
          ["entree","argument","parametre","donnee"],
          ["s'arrete","sarrete","arrete","termine","stoppe","s'interrompt","boucle infinie","halte"],
          ["indecidable","turing","1936"] ],
  "3d": [ ["halt"],
          ["contradiction"],
          ["boucle","infini","while"],
          ["s'arrete","arrete","termine","print","affiche"],
          ["absurde","contradiction","impossible","contraire"],
          ["les deux","dans les deux","deux cas","les 2"] ],
};

/* Correcteurs purs : rep = réponses enregistrées pour la question.
   Retour : { pts, max, klass:"ok|mid|ko|vide", msg, info }         */
function corriger(qid, rep){
  const max = PTS[qid] ?? 0;
  rep = rep || {};
  const vide = { pts:0, max, klass:"vide", msg:"Pas encore vérifié." };
  const R = (pts, msg, info, klass) => ({ pts, max, msg, info, klass: klass ?? (pts>=max-.001 ? "ok" : pts>0 ? "mid" : "ko") });

  switch(qid){
    case "1a": {
      const cur = rep.succ || {};
      const fait = ORD6.filter(s => { const u = parseLettres(cur[s], ORD6); const e = EXPECT.succ[s];
        return u.length===e.length && e.every(x=>u.includes(x)); }).length;
      if(!ORD6.some(s => (cur[s]||"").trim())) return vide;
      return R(fait/6*max, `${fait}/6 lignes correctes — ordre indifférent, mais aucune lettre en trop ni manquante.`,
        { details: ORD6.map(s=>({ s, ok: (()=>{const u=parseLettres(cur[s],ORD6),e=EXPECT.succ[s];return u.length===e.length&&e.every(x=>u.includes(x));})(),
          exp:EXPECT.succ[s].join(", ") })) });
    }
    case "1b": {
      const cur = rep.pred || {};
      const fait = ORD6.filter(s => { const u = parseLettres(cur[s], ORD6); const e = EXPECT.pred[s];
        return u.length===e.length && e.every(x=>u.includes(x)); }).length;
      if(!ORD6.some(s => (cur[s]||"").trim())) return vide;
      return R(fait/6*max, `${fait}/6 lignes correctes.`,
        { details: ORD6.map(s=>({ s, ok: (()=>{const u=parseLettres(cur[s],ORD6),e=EXPECT.pred[s];return u.length===e.length&&e.every(x=>u.includes(x));})(),
          exp:EXPECT.pred[s].join(", ") || "—" })) });
    }
    case "1c": case "1e": {
      const m = rep.m, exp = qid==="1c" ? MAT_G : MAT_Q3;
      if(!m) return vide;
      if(!m.some(r => r.some(v => v === 1))) return vide;   /* matrice jamais remplie */
      let err = 0; const cells = [];
      for(let i=0;i<6;i++) for(let j=0;j<6;j++){ const bad = m[i][j] !== exp[i][j]; if(bad) err++; cells.push({i,j,bad}); }
      const pts = Math.max(0, (36 - err*1.5)/36) * max;
      return R(pts, err===0 ? "Matrice parfaitement exacte !"
        : `${err} case${err>1?"s":""} erronée${err>1?"s":""} — rappelle-toi : ligne = origine de la flèche, colonne = extrémité.`,
        { err, cells });
    }
    case "1d": {
      const u = rep.edges || [];
      if(!u.length) return vide;
      const bon = u.filter(e => EXPECT.edgesQ2.includes(e)).length;
      const extra = u.length - bon;
      const pts = Math.max(0, (bon - extra*0.5) / EXPECT.edgesQ2.length) * max;
      return R(Math.min(pts, max), `Arêtes attendues : ${EXPECT.edgesQ2.join(" · ")}. ${bon} trouvée${bon>1?"s":""}${extra?`, ${extra} en trop`:``}.`,
        { bon, extra });
    }
    case "p1": case "p2": case "p3": case "p4": case "p5": case "p6": {
      const cfg = PARCOURS_CFG.find(c => c.key === qid);
      const u = rep.order || [];
      if(!u.length) return vide;
      const exp = sortieDe(traceParcours(cfg.kind, ADJ[cfg.graph], cfg.depart));
      const ok = u.length===exp.length && exp.every((s,i) => u[i]===s);
      let msg, info;
      if(ok){ msg = "Ordre exact ! (Tu peux le voir s’animer pas à pas avec ▶ Animation.)"; }
      else {
        const i0 = exp.findIndex((s,i) => u[i] !== s);
        msg = i0===0 ? `Le premier sommet affiché doit être ${exp[0]}.`
          : i0<0 ? `Longueur différente : l’algorithme affiche ${exp.length} sommets.`
          : `Correct jusqu’à ${exp.slice(0,i0).join(" · ")} ; ensuite l’algorithme affiche ${exp[i0]}, pas ${u[i0]??"rien"}.`;
        info = { exp, i0 };
      }
      return R(ok ? max : 0, msg, info);
    }
    case "2a": {
      const v = parseNum(rep.v);
      if(v === null) return vide;
      const ok = v === longueurChemin(RESEAU, EXPECT.chemEx2);
      return R(ok ? max : 0, ok ? "990 — exact ! 110+300+220+220+140 = 990." : `990 attendu (110+300+220+220+140). Relis les poids sur le chemin.`);
    }
    case "2b": {
      const v = rep.v;
      if(!v) return vide;
      const ok = v==="m1" || v==="m2";
      const msg = ok ? (v==="m1" ? "Oui : matrice d’adjacence pondérée (0 si pas d’arête)." : "Oui : liste (tableau) d’arêtes avec les poids.")
        : "Non. On attend une matrice d’adjacence pondérée (0 si pas d’arête) ou une liste d’arêtes (sommet, sommet, poids).";
      return R(ok ? max : 0, msg);
    }
    case "2c": {
      const b = rep.b || ["","",""];
      const acc = [ ["chemin[0]"], ["reseau[precedent][chemin[i]]","reseau[chemin[i-1]][chemin[i]]"], ["chemin[i]"] ];
      const okB = b.map((x,i) => acc[i].some(a => codeNorm(a) === codeNorm(x)));
      if(b.every(x => !String(x||"").trim())) return vide;
      return R(okB.filter(Boolean).length/3*max,
        `${okB.filter(Boolean).length}/3 trous corrects.`,
        { okB, exp:["chemin[0]","reseau[precedent][chemin[i]]","chemin[i]"] });
    }
    case "2d": case "2e": {
      const v = rep.v || "";
      if(!v.trim()) return vide;
      const g = groupesCode(v, GROUPES[qid]);
      return R(g.ratio * max,
        `Notions de code retrouvées : ${g.ok.filter(Boolean).length}/${g.ok.length}.` + (g.ratio<1 ? " Compare ton code au corrigé ci-dessous." : " Structure correcte !"),
        { ok:g.ok });
    }
    case "3a": {
      if(!rep.c && !(rep.j||"").trim()) return vide;
      const choixOk = rep.c === "oui";
      const ptsChoix = rep.c ? (choixOk ? .4 : 0) : 0;
      const g = groupesScore(rep.j||"", GROUPES["3a"]);
      const ptsTxt = g.ratio * .6;
      return R(ptsChoix + ptsTxt,
        (choixOk ? "Oui, calculable : " : "Non : la fonction EST calculable — ") +
        `il y a un nombre fini de chemins (au plus n! dans un graphe à n sommets), on peut calculer leurs longueurs et prendre le maximum. Justification : ${g.ok.filter(Boolean).length}/4 idées reconnues.`,
        { ok:g.ok });
    }
    case "3b": case "3c": case "3d": {
      const v = rep.v || "";
      if(!v.trim()) return vide;
      const g = groupesScore(v, GROUPES[qid]);
      const ideaux = { "3b":"problème de décision · algorithme · répondre oui/non · pour toute entrée",
                       "3c":"programme · entrée · s’arrêter (ou non) · indécidable (Turing)",
                       "3d":"halt · contradiction · boucle infinie / s’arrête · les deux cas → absurde" };
      return R(g.ratio * max,
        `Notions reconnues : ${g.ok.filter(Boolean).length}/${g.ok.length}. Attendu : ${ideaux[qid]}.`,
        { ok:g.ok });
    }
    case "4a": {
      const r = rep;
      const c1 = r.sp ? (["meme","seule","identique","partagee","partager","la meme","une seule"].some(k=>trouveMot(k,normTxt(r.sp))) ? .25 : 0) : 0;
      const c2 = r.sa ? (/aes|des|3des|chacha|blowfish|twofish/i.test(r.sa) ? .25 : 0) : 0;
      const pub = r.ap ? trouveMot("publique", normTxt(r.ap)) : false;
      const pri = r.ap ? trouveMot("privee", normTxt(r.ap)) || trouveMot("prive", normTxt(r.ap)) : false;
      const c3 = r.ap ? (pub&&pri ? .25 : (pub||pri ? .125 : 0)) : 0;
      const c4 = r.aa ? /rsa|elgamal|ecc|courbes|elliptique/i.test(r.aa) ? .25 : 0 : 0;
      const done = [r.sp,r.sa,r.ap,r.aa].some(x => (x||"").trim());
      if(!done) return vide;
      return R(c1+c2+c3+c4, "Attendu : même clé des deux côtés (AES, DES…) VS clé publique pour chiffrer / clé privée pour déchiffrer (RSA).",
        { pub, pri });
    }
    case "4b": {
      const o = rep.order || [];
      if(!o.length) return vide;
      const ok = o.filter((x,i) => x === i).length;   /* l'étape i doit être à la position i */
      return R(ok/5*max, `${ok}/5 étapes à la bonne place. Fais ▶ Animer pour voir l’échange se dérouler.`,
        { ok });
    }
    case "4c": {
      const r = rep, exp = EXPECT.kid;
      const ok = [ ["M",exp.M], ["e",exp.e], ["d",exp.d], ["n",exp.n] ].map(([k,v]) => ({ k, ok: parseNum(r[k])===v, exp:v }));
      if(ok.every(x => !String(r[x.k]||"").trim())) return vide;
      const n = ok.filter(x=>x.ok).length;
      return R(n/4*max, `${n}/4 valeurs correctes.`,
        { ok });
    }
    case "4d": {
      const v = parseNum(rep.v);
      if(v === null) return vide;
      return R(v===EXPECT.kid.C ? max : 0, v===EXPECT.kid.C ? "C = 12 061 — exact !" : "Attendu : 12 061 = reste de 1349 × 18 245 divisé par 27 093.");
    }
    case "4e": {
      const v = parseNum(rep.v);
      if(v === null) return vide;
      return R(v===EXPECT.kid.P ? max : 0, v===EXPECT.kid.P ? "P = 9 724 — exact !" : "Attendu : 9 724 = reste de 4 664 × 3 836 divisé par 27 093.");
    }
  }
  return vide;
}
const NB_QUESTIONS = Object.keys(PTS).length;

/* ---------- graphe personnalisé (option 7 du simulateur) ----------
   Modèle éditable : sommets positionnés + arêtes (avec coudes q) +
   orientation + sommet de départ ; l'adjacence est dérivée du modèle
   (miroir automatique si non orienté) et les voisins restent triés
   alphabétiquement, comme la convention du corrigé. */
function cgEdgeKey(e, oriented){ return oriented ? e.a+">"+e.b : [e.a,e.b].sort().join(""); }
function cgModelFrom(nodes, edges, oriented, depart){
  return {
    nodes: nodes.map(n => ({ id:n.id, x:n.x, y:n.y })),
    edges: edges.map(e => e.q ? { a:e.a, b:e.b, q:[...e.q] } : { a:e.a, b:e.b }),
    oriented: !!oriented,
    depart: depart || (nodes[0] && nodes[0].id) || null,
  };
}
function cgAdj(model){
  const adj = {};
  for(const n of model.nodes) adj[n.id] = [];
  for(const e of model.edges){
    if(adj[e.a] && !adj[e.a].includes(e.b)) adj[e.a].push(e.b);
    if(!model.oriented && adj[e.b] && !adj[e.b].includes(e.a)) adj[e.b].push(e.a);
  }
  for(const k in adj) adj[k].sort();
  return adj;
}
const CG_ALPHABET = "abcdefghijklmnopqrstuvwxyz";
function cgNextName(model){
  const pris = new Set(model.nodes.map(n => n.id));
  for(const c of CG_ALPHABET) if(!pris.has(c)) return c;
  for(let i=1;i<=99;i++){ const c = "w"+i; if(!pris.has(c)) return c; }
  return null;
}
function cgModelFromSpec(name){
  const sp = SPECS[name];   /* SPECS est déclaré plus bas (même portée) */
  return cgModelFrom(sp.nodes, sp.edges, sp.oriented, sp.nodes[0] && sp.nodes[0].id);
}
/* ---------------- spécifications des graphes ---------------- */
const SPECS = {
  G: { oriented:true, w:470, h:340, vb:"0 -34 470 374", r:17,
    nodes:[ {id:"a",x:48,y:165},{id:"c",x:150,y:60},{id:"d",x:305,y:70},{id:"b",x:75,y:262},{id:"f",x:205,y:258},{id:"e",x:378,y:225} ],
    edges:[
      {a:"a",b:"c",q:[98,88]}, {a:"a",b:"e",q:[205,180]},
      {a:"a",b:"b"}, {a:"c",b:"d"}, {a:"b",b:"f"},
      {a:"b",b:"d",q:[185,130]}, {a:"b",b:"e",q:[148,338]},
      {a:"d",b:"e"}, {a:"f",b:"e"}, {a:"e",b:"a",q:[455,110]},
    ] },
  L: { oriented:false, w:360, h:330, r:17,
    nodes:[ {id:"k",x:72,y:45},{id:"f",x:222,y:62},{id:"n",x:30,y:135},{id:"g",x:118,y:165},
            {id:"d",x:190,y:135},{id:"b",x:262,y:190},{id:"e",x:140,y:210},{id:"z",x:132,y:292},{id:"a",x:232,y:278} ],
    edges:[ {a:"k",b:"f"},{a:"k",b:"n"},{a:"f",b:"n"},{a:"n",b:"g"},{a:"n",b:"z"},
            {a:"g",b:"d"},{a:"g",b:"e"},{a:"d",b:"b"},{a:"e",b:"z"},{a:"z",b:"a"},
            {a:"n",b:"e",q:[58,222]} ] },
  R: { oriented:false, w:520, h:330, r:16, weighted:true,
    nodes:[ {id:"A",x:48,y:145},{id:"D",x:68,y:262},{id:"B",x:162,y:42},{id:"C",x:150,y:210},
            {id:"E",x:268,y:128},{id:"F",x:252,y:255},{id:"G",x:372,y:55},{id:"H",x:472,y:155},{id:"I",x:438,y:268} ],
    edges:[
      {a:"A",b:"B",w:180,q:[128,82]}, {a:"A",b:"C",w:140,q:[88,188]}, {a:"A",b:"D",w:110},
      {a:"B",b:"C",w:80,q:[172,130]}, {a:"B",b:"E",w:160,q:[226,72]}, {a:"B",b:"F",w:210,q:[238,150]},
      {a:"C",b:"E",w:230,q:[222,178]}, {a:"D",b:"F",w:300,q:[180,285]}, {a:"E",b:"F",w:220,q:[268,196]},
      {a:"E",b:"G",w:240,q:[330,80]}, {a:"E",b:"H",w:220,q:[382,150]}, {a:"F",b:"G",w:200,q:[318,165]},
      {a:"G",b:"H",w:180,q:[432,95]}, {a:"G",b:"I",w:100,q:[415,180]}, {a:"H",b:"I",w:140,q:[466,222]},
    ] },
  E2: { oriented:false, w:290, h:300, r:15,
    nodes:[ {id:"a",x:58,y:150},{id:"b",x:148,y:42},{id:"c",x:238,y:128},{id:"d",x:196,y:246},{id:"e",x:92,y:248} ],
    edges: [] },
};


/* Export des parties pures pour les tests hors navigateur. */
if(typeof document === "undefined"){
  globalThis.DS7 = { ADJ, ADJ3, RESEAU, MAT_G, MAT_Q3, EDGES_Q2, EXPECT, PARCOURS_CFG,
    traceP1, traceP2, traceP3, traceParcours, sortieDe,
    longueurChemin, tousChemins, cheminsTries,
    normTxt, trouveMot, groupesScore, groupesCode, codeNorm, parseNum, parseLettres,
    cgEdgeKey, cgModelFrom, cgAdj, cgNextName, cgModelFromSpec,
    PTS, corriger, NB_QUESTIONS };
}

/* ============================================================
   PARTIE RENDU — uniquement dans le navigateur
   ============================================================ */
if(typeof document !== "undefined"){ (function(){

/* ---------------- outils ---------------- */
const $  = (s,r=document) => r.querySelector(s);
const $$ = (s,r=document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
const fmtPts = (x) => (Math.round(x*100)/100).toLocaleString("fr-FR",{maximumFractionDigits:2});
const NS = "http://www.w3.org/2000/svg";
function svgEl(tag, attrs){
  const e = document.createElementNS(NS, tag);
  for(const k in (attrs||{})) e.setAttribute(k, attrs[k]);
  return e;
}
const html = (s) => { const t = document.createElement("template"); t.innerHTML = s.trim(); return t.content.firstElementChild; };

/* ---------------- état persistant ---------------- */
const CLE = "bacnsi_ds7_graphes_v1";
const S = { rep:{}, score:{} };
function save(){ try{ localStorage.setItem(CLE, JSON.stringify(S)); }catch(e){} }
function load(){
  try{ const d = JSON.parse(localStorage.getItem(CLE) || "null");
       if(d && typeof d === "object"){ S.rep = d.rep || {}; S.score = d.score || {}; } }catch(e){}
}

/* ---------------- rendu SVG d'un graphe ---------------- */
function bez(p0,q,p1,t){
  const mt = 1-t;
  return [ mt*mt*p0[0] + 2*mt*t*q[0] + t*t*p1[0], mt*mt*p0[1] + 2*mt*t*q[1] + t*t*p1[1] ];
}
function edgeGeom(spec, e, r){
  const p0 = [spec.nodes.find(n=>n.id===e.a).x, spec.nodes.find(n=>n.id===e.a).y];
  const p1 = [spec.nodes.find(n=>n.id===e.b).x, spec.nodes.find(n=>n.id===e.b).y];
  const q = e.q || [(p0[0]+p1[0])/2,(p0[1]+p1[1])/2];
  const d0 = [q[0]-p0[0], q[1]-p0[1]], l0 = Math.hypot(d0[0],d0[1]) || 1;
  const d1 = [p1[0]-q[0], p1[1]-q[1]], l1 = Math.hypot(d1[0],d1[1]) || 1;
  const rr = r + (spec.oriented ? 6 : 4);
  const s0 = [p0[0]+d0[0]/l0*rr, p0[1]+d0[1]/l0*rr];
  const e1 = [p1[0]-d1[0]/l1*rr, p1[1]-d1[1]/l1*rr];
  return { p0, p1, q, s0, e1, mid: bez(p0,q,p1,0.5) };
}
/* dessine le graphe ; options : { clickNode, weights:true } → {svg, nodes, edges} */
function drawGraph(spec, opts={}){
  const r = spec.r || 17;
  const svg = svgEl("svg", { viewBox: spec.vb || `0 0 ${spec.w} ${spec.h}`, width:"100%",
    style:`max-width:${opts.maxWidth||spec.w}px`, role:"img", "aria-label":"graphe" });
  const defs = svgEl("defs");
  const mk = svgEl("marker", { id:"arw"+Math.random().toString(36).slice(2,7), viewBox:"0 0 10 10",
    refX:"9", refY:"5", markerWidth:"7", markerHeight:"7", orient:"auto-start-reverse" });
  mk.appendChild(svgEl("path",{ d:"M 0 1 L 9 5 L 0 9 z", fill:"context-stroke" }));
  defs.appendChild(mk); svg.appendChild(defs);
  const gE = svgEl("g"), gL = svgEl("g"), gN = svgEl("g");
  svg.appendChild(gE); svg.appendChild(gL); svg.appendChild(gN);
  const nodes = {}, edges = {};
  for(const e of spec.edges){
    const g = edgeGeom(spec, e, r);
    const p = svgEl("path", { class:"e", fill:"none",
      d:`M ${g.s0[0].toFixed(1)} ${g.s0[1].toFixed(1)} Q ${g.q[0].toFixed(1)} ${g.q[1].toFixed(1)} ${g.e1[0].toFixed(1)} ${g.e1[1].toFixed(1)}` });
    if(spec.oriented) p.setAttribute("marker-end", `url(#${mk.id})`);
    gE.appendChild(p);
    const key = spec.oriented ? e.a+">"+e.b : [e.a,e.b].sort().join("");
    edges[key] = p;
    if(spec.weighted){
      const bg = svgEl("rect", { class:"elabbg", rx:7, height:17 });
      const t = svgEl("text", { class:"elab", "text-anchor":"middle", y:g.mid[1]+4 });
      t.textContent = e.w;
      const wd = e.w >= 100 ? 26 : 20;
      bg.setAttribute("x", g.mid[0]-wd/2); bg.setAttribute("width", wd);
      t.setAttribute("x", g.mid[0]);
      gL.appendChild(bg); gL.appendChild(t);
    }
  }
  for(const n of spec.nodes){
    const g = svgEl("g", { class:"nd", "data-id":n.id, transform:`translate(${n.x},${n.y})` });
    const halo = svgEl("circle", { class:"halo", r:20 });
    const c = svgEl("circle", { r });
    const t = svgEl("text", { "text-anchor":"middle", y:5 });
    t.textContent = n.id;
    g.appendChild(halo); g.appendChild(c); g.appendChild(t);
    if(opts.clickNode) g.addEventListener("click", () => opts.clickNode(n.id, g));
    gN.appendChild(g);
    nodes[n.id] = g;
  }
  return { svg, nodes, edges, edgeKeys: Object.keys(edges) };
}
function nodeState(api, vis, cur){
  for(const id in api.nodes) api.nodes[id].classList.remove("vis","cur","sel");
  for(const id of (vis||[])) api.nodes[id] && api.nodes[id].classList.add("vis");
  if(cur && api.nodes[cur]) api.nodes[cur].classList.add("cur");
}

/* ---------------- score global ---------------- */
const PAINTERS = {};
function badgeTxt(res){
  if(res.klass==="vide") return "⏳ à faire";
  if(res.klass==="ok")   return `✅ +${fmtPts(res.pts)} pt`;
  if(res.klass==="mid")  return `🟡 ${fmtPts(res.pts)} / ${fmtPts(res.max)} pt`;
  return "❌ 0 pt";
}
function gradeAndPaint(qid, via){
  const res = corriger(qid, S.rep[qid]);
  if(via) res.via = via;
  S.score[qid] = { pts:res.pts, max:res.max, klass:res.klass };
  const q = document.getElementById("q-"+qid);
  if(q){
    const st = $(".st", q);
    st.className = "st " + (res.klass==="vide" ? "att" : res.klass);
    st.textContent = badgeTxt(res);
    st.classList.remove("pop"); void st.offsetWidth; st.classList.add("pop");
    const fb = $(".fb", q); if(fb){ fb.textContent = res.msg || ""; fb.className = "fb " + res.klass; }
    if(res.klass==="ko"){ const b = $(".q-b", q); b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); }
    (PAINTERS[qid] || (()=>{}))(res);
  }
  /* récompense : un exercice à 80 % ou plus fait tomber quelques confettis */
  const ex = EXO_DE[qid];
  if(ex){
    const [somme, plafond] = Object.keys(S.score).reduce((acc,q) => {
      if(EXO_DE[q] === ex){ acc[0] += S.score[q].pts; acc[1] += S.score[q].max; } return acc;
    }, [0,0]);
    if(plafond && somme/plafond >= .8) confetti(45);
  }
  updateTotals(); save();
  return res;
}
function updateTotals(){
  let tot = 0, faites = 0;
  const exoSum = {1:0,2:0,3:0,4:0};
  for(const qid in S.score){
    const sc = S.score[qid]; if(!sc) continue;
    tot += sc.pts; exoSum[EXO_DE[qid]] += sc.pts;
    if(sc.klass !== "vide") faites++;
  }
  const pill = $("#scorePill");
  $("#scoreVal").textContent = fmtPts(tot);
  pill.classList.remove("pop"); void pill.offsetWidth; pill.classList.add("pop");
  $("#progIn").style.width = (faites / NB_QUESTIONS * 100).toFixed(1) + "%";
  for(let ex=1; ex<=4; ex++){
    const el = document.getElementById("exoScore"+ex);
    if(el) el.textContent = fmtPts(exoSum[ex]) + " / " + fmtPts(TOTALS[ex]) + " pt";
  }
  paintRecap(tot, exoSum, faites);
  return tot;
}
const TOTALS = {1:6, 2:6, 3:4, 4:4};

/* ---------------- confettis & toast ---------------- */
function confetti(n=120){
  const c = $("#confetti"); c.innerHTML = "";
  const cols = ["#4f46e5","#7c3aed","#059669","#f59e0b","#ec4899","#0ea5e9"];
  for(let i=0;i<n;i++){
    const p = document.createElement("i");
    p.style.left = Math.random()*100 + "vw";
    p.style.background = cols[i%cols.length];
    p.style.animationDuration = (1.6+Math.random()*1.6) + "s";
    p.style.animationDelay = (Math.random()*0.5) + "s";
    p.style.transform = `rotate(${Math.random()*360}deg)`;
    c.appendChild(p);
  }
  setTimeout(()=>{ c.innerHTML=""; }, 3600);
}
let toastT = null;
function toast(msg){
  const t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toastT); toastT = setTimeout(()=>t.classList.remove("show"), 2600);
}

/* ---------------- widget : matrice d'adjacence ---------------- */
function mountMatrix(container, qid, exp, note){
  const key = qid;
  if(!S.rep[key] || !S.rep[key].m) S.rep[key] = { m: Array.from({length:6},()=>Array(6).fill(0)) };
  const g = html(`<div class="mat" role="group" aria-label="matrice d'adjacence"></div>`);
  /* la grille a 1 colonne d'en-têtes + 1 colonne par sommet : défini ici
     pour rester correct quel que soit le nombre de sommets */
  g.style.gridTemplateColumns = "auto repeat(" + ORD6.length + ",auto)";
  const corner = html(`<div class="h"></div>`); g.appendChild(corner);
  for(const c of ORD6){ const h = html(`<div class="h hc">${c}</div>`); g.appendChild(h); }
  const cellBtns = [];
  ORD6.forEach((rl, i) => {
    const rh = html(`<div class="h hc">${rl}</div>`); g.appendChild(rh);
    ORD6.forEach((cl, j) => {
      const b = document.createElement("button");
      b.type = "button"; b.dataset.i = i; b.dataset.j = j;
      if(i===j){ b.classList.add("dis"); b.disabled = true; b.title = "pas de boucle ici"; }
      b.textContent = "0";
      b.addEventListener("click", () => {
        if(i===j) return;
        const m = S.rep[key].m;
        m[i][j] = m[i][j] ? 0 : 1;
        b.classList.toggle("on", !!m[i][j]);
        b.textContent = m[i][j] ? "1" : "0";
        b.classList.remove("pop","good","bad"); void b.offsetWidth; b.classList.add("pop");
        const r = document.createElement("span");
        r.className = "rip";
        r.style.width = r.style.height = b.offsetWidth + "px";
        r.style.left = "0"; r.style.top = "0";
        b.appendChild(r);
        setTimeout(() => r.remove(), 600);
        save();
      });
      g.appendChild(b); cellBtns.push(b);
    });
  });
  container.appendChild(g);
  if(note){ const n = html(`<p class="mat-hint">💡 ${note}</p>`); container.appendChild(n); }
  /* restauration */
  S.rep[key].m.forEach((row,i) => row.forEach((v,j) => {
    const b = cellBtns[i*6+j];
    b.classList.toggle("on", !!v); b.textContent = v ? "1" : "0";
  }));
  /* correction : état persistant vert/rouge par case + balayage diagonal
     (la case (i,j) s'allume avec un délai proportionnel à i+j) */
  PAINTERS[qid] = () => {
    const m = S.rep[key].m;
    cellBtns.forEach(b => {
      const i = +b.dataset.i, j = +b.dataset.j;
      if(i===j) return;
      const okCell = m[i][j] === exp[i][j];
      b.classList.remove("flash-ok","flash-ko","good","bad"); void b.offsetWidth;
      b.classList.add(okCell ? "good" : "bad");
      setTimeout(() => {
        b.classList.add(okCell ? "flash-ok" : "flash-ko");
        setTimeout(() => b.classList.remove("flash-ok","flash-ko"), 950);
      }, (i+j)*35);
    });
  };
}

/* ---------------- widget : constructeur d'arêtes (question 1d) ---------------- */
function mountEdges(container){
  if(!S.rep["1d"]) S.rep["1d"] = { edges: [] };
  const wrap = html(`<div class="gwrap"></div>`);
  container.appendChild(wrap);
  let sel = null;
  const PAIRS = ["ab","ac","ad","ae","bc","bd","be","cd","ce","de"];
  const api = drawGraph(SPECS.E2, { clickNode: (id) => {
    if(!sel){ sel = id; api.nodes[id].classList.add("sel"); return; }
    if(sel === id){ api.nodes[sel].classList.remove("sel"); sel = null; return; }
    const key = [sel,id].sort().join("");
    toggleEdge(key);
    api.nodes[sel].classList.remove("sel"); sel = null;
  }});
  wrap.appendChild(api.svg);
  const cap = html(`<p class="gcap">Clique deux sommets pour ajouter / retirer une arête — ou utilise les paires ci-dessous.</p>`);
  container.appendChild(cap);
  const chips = html(`<div class="pairs"></div>`);
  container.appendChild(chips);
  function redraw(){
    api.edgeKeys.forEach(k => api.edges[k] && api.edges[k].remove());
    for(const k of S.rep["1d"].edges){
      const a = k[0], b = k[1];
      const p0 = SPECS.E2.nodes.find(n=>n.id===a), p1 = SPECS.E2.nodes.find(n=>n.id===b);
      const rr = SPECS.E2.r + 4;
      const d = [p1.x-p0.x, p1.y-p0.y], l = Math.hypot(d[0],d[1]) || 1;
      const x1 = p0.x + d[0]/l*rr, y1 = p0.y + d[1]/l*rr, x2 = p1.x - d[0]/l*rr, y2 = p1.y - d[1]/l*rr;
      const p = svgEl("path", { class:"e", d:`M ${x1} ${y1} L ${x2} ${y2}`, fill:"none" });
      api.svg.querySelector("g").appendChild(p);
      api.edges[k] = p;
    }
    chips.innerHTML = "";
    for(const pr of PAIRS){
      const on = S.rep["1d"].edges.includes(pr);
      const c = html(`<span class="chip tog ${on?"on":""}">${pr}</span>`);
      c.addEventListener("click", () => toggleEdge(pr));
      chips.appendChild(c);
    }
  }
  function toggleEdge(k){
    const arr = S.rep["1d"].edges;
    const i = arr.indexOf(k);
    if(i>=0){ arr.splice(i,1); if(api.edges[k]){ api.edges[k].remove(); delete api.edges[k]; } }
    else arr.push(k);
    redraw(); save();
  }
  redraw();
  PAINTERS["1d"] = (res) => {
    for(const pr of PAIRS){
      const c = $$('.chip', chips).find(x => x.textContent === pr);
      const attendu = EXPECT.edgesQ2.includes(pr), choisi = S.rep["1d"].edges.includes(pr);
      c.classList.remove("ok","ko");
      if(choisi && attendu) c.classList.add("ok");
      if(choisi && !attendu) c.classList.add("ko");
    }
  };
}

/* ---------------- lecteur d'animation d'un parcours ---------------- */
const ICONES = { affiche:"🔊", descend:"↘️", skip:"✋", enfile:"➡️", empile:"⬆️", depileVu:"♻️", retour:"↩️", init:"▶️", fin:"🏁" };

/* pseudo-code affiché ligne par ligne (identifiants L… = st.line des traces) */
const PSEUDO = {
  1: [ ["L1","parcours_1(G, s, visités) :"],
       ["L2","  ajouter s à visités"],
       ["L3","  afficher_sommet(s)"],
       ["L4","  pour v dans voisins(s) :"],
       ["L5","    si v n'est pas dans visités :"],
       ["L6","      parcours_1(G, v, visités)"] ],
  2: [ ["L1","f = file_vide() ; enfiler(f, s) ; découverts = {s}"],
       ["L2","tant que f n'est pas vide :"],
       ["L3","  s = défiler(f)"],
       ["L4","  afficher_sommet(s)"],
       ["L5","  pour v dans voisins(s) :"],
       ["L6","    si v n'est pas dans découverts :"],
       ["L7","      ajouter v à découverts ; enfiler(f, v)"] ],
  3: [ ["L1","p = pile_vide() ; empiler(p, s) ; visités = {}"],
       ["L2","tant que p n'est pas vide :"],
       ["L3","  s = depiler(p)"],
       ["L4","  si s n'est pas déjà visité :"],
       ["L5","    afficher_sommet(s) ; ajouter s à visités"],
       ["L6","    pour v dans voisins(s) :"],
       ["L7","      si v n'est pas dans visités : empiler(p, v)"] ],
};
const STRUCT_LIB = {
  1: { titre:"PILE DES APPELS (récursivité)", rappel:"l’appel le plus récent est au sommet — c’est lui qui continue" },
  2: { titre:"FILE (FIFO)", rappel:"le premier enfilé sort en premier — exploration couche par couche" },
  3: { titre:"PILE (LIFO)", rappel:"le dernier empilé sort en premier — les voisins ressortent inversés" },
};
const structArray = (st) => st.calls !== undefined ? st.calls : st.pile !== undefined ? st.pile : st.file !== undefined ? st.file : null;

/* coloration des sommets pour la légende : rouge = en cours, vert = affiché,
   jaune = dans la pile/file mais PAS ENCORE visité (la file seule produit ça) */
function nodeStateSim(api, st){
  const vis = st.vis || [], arr = structArray(st) || [];
  for(const id in api.nodes) api.nodes[id].classList.remove("vis","cur","pend","sel");
  for(const id of vis) if(api.nodes[id]) api.nodes[id].classList.add("vis");
  for(const id of arr) if(!vis.includes(id) && api.nodes[id]) api.nodes[id].classList.add("pend");
  const cur = st.s || st.v || null;
  if(cur && api.nodes[cur]) api.nodes[cur].classList.add("cur");
}

/* dessine une étape : ligne de code surlignée, variables en direct,
   structure (pile verticale / file horizontale), zones « visités »
   (acc = marqué mais pas encore affiché) et « affichés » (le résultat) */
function paintStep(api, ui, steps, i, kind, prev){
  const st = steps[i];
  nodeStateSim(api, st);
  /* l'arête utilisée par l'étape s'allume (descend, enfile, empile, skip…) */
  api.edgeKeys.forEach(k => api.edges[k] && api.edges[k].classList.remove("hl"));
  if(st.from && st.v){
    const p = api.edges[st.from + ">" + st.v] || api.edges[[st.from, st.v].sort().join("")];
    if(p) p.classList.add("hl");
  }
  ui.narr.innerHTML = `<span class="ic">${ICONES[st.t]||"•"}</span><span>${st.note}</span>`;
  if(ui.stepn) ui.stepn.textContent = `étape ${i+1} / ${steps.length}`;
  /* ligne du pseudo-code en cours d'exécution */
  if(ui.codep){
    $$(".cl", ui.codep).forEach(l => l.classList.remove("cur"));
    const cl = $(`.cl[data-l="${st.line||""}"]`, ui.codep);
    if(cl){ cl.classList.add("cur"); if(ui.codep.scrollTo) ui.codep.scrollTo({ top: cl.offsetTop - 8, behavior:"smooth" }); }
  }
  /* variables en direct */
  if(ui.vars){
    ui.vars.innerHTML = "";
    const ent = Object.entries(st.vars || {});
    ent.forEach(([k,v]) => ui.vars.appendChild(html(`<span class="vchip"><b>${esc(k)}</b> = ${esc(v)}</span>`)));
    if(!ent.length) ui.vars.appendChild(html(`<span class="mu">—</span>`));
  }
  /* structure : pile verticale, file horizontale, ou pile des appels */
  const lib = STRUCT_LIB[kind] || { titre:"STRUCTURE", rappel:"" };
  const arr = structArray(st);
  const prevArr = prev ? structArray(prev) : null;
  const isFile = arr !== null && st.pile === undefined && st.calls === undefined;
  const wrap = html(`<div class="structwrap"><b class="zlabel">${lib.titre}</b><small class="zrappel">${lib.rappel}</small></div>`);
  const box = html(`<div class="${isFile ? "que" : "stk"}"></div>`);
  if(isFile) box.appendChild(html(`<span class="headmark">tête →</span>`));
  const list = isFile ? arr : (arr || []).slice().reverse();
  list.forEach((x, k) => {
    const isNew = isFile ? (prevArr && !prevArr.includes(x)) : (prevArr && k >= prevArr.length);
    box.appendChild(html(`<span class="${isFile ? "qcell" : "scell"} ${k===0 ? "head" : ""} ${isNew ? "new" : ""}">${x}</span>`));
  });
  if(!list.length) box.appendChild(html(`<span class="mu">vide</span>`));
  wrap.appendChild(box);
  ui.struct.innerHTML = ""; ui.struct.appendChild(wrap);
  /* visités / découverts : en violet = marqué mais PAS ENCORE affiché,
     en vert = déjà affiché (la différence n'existe que pour la file !) */
  if(ui.visrow){
    ui.visrow.innerHTML = "";
    const outSet = new Set(st.out || []);
    (st.vis || []).forEach(x => ui.visrow.appendChild(
      html(`<span class="sbox ${outSet.has(x) ? "ok" : "acc"}" title="${outSet.has(x) ? "affiché" : "marqué, pas encore affiché"}">${x}</span>`)));
    if(!(st.vis||[]).length) ui.visrow.appendChild(html(`<span class="mu">∅</span>`));
  }
  /* affichés : le résultat pas à pas */
  ui.out.innerHTML = "";
  (st.out || []).forEach((x, k) => {
    const last = k === (st.out.length-1);
    ui.out.appendChild(html(`<span class="chip ${st.t==="affiche"&&last?"done":""}">${x}</span>`));
    if(st.t==="affiche" && last) ui.out.appendChild(html(`<span class="mu">← affiché</span>`));
  });
  if(st.t === "fin"){
    ui.out.appendChild(html(`<span class="chip ok">✔ ordre final : ${sortieDe(steps).join(" · ")}</span>`));
    api.edgeKeys.forEach(k => api.edges[k] && api.edges[k].classList.remove("hl"));
  }
}


/* ---------------- widget : question de parcours (ordre + animation) ---------------- */
function mountParcours(cfg, idx, shell){
  const qid = cfg.key;
  if(!S.rep[qid]) S.rep[qid] = { order: [] };
  const q = shell || document.getElementById("q-"+qid);
  const holder = $(".pw-holder", q);
  const left = html(`<div class="pw-l"></div>`), right = html(`<div class="pw-r"></div>`);
  holder.appendChild(left); holder.appendChild(right);
  const steps = traceParcours(cfg.kind, ADJ[cfg.graph], cfg.depart);
  const expected = sortieDe(steps);
  const gw = html(`<div class="gwrap"></div>`);
  const api = drawGraph(SPECS[cfg.graph], { clickNode: (id) => {
    if(S.rep[qid].order.length >= 12) return;
    S.rep[qid].order.push(id);
    refreshOrder(); save();
  }});
  gw.appendChild(api.svg);
  left.appendChild(gw);
  left.appendChild(html(`<p class="gcap">Clique les sommets dans l'ordre d'affichage — ou ouvre le 🔬 simulateur en haut de la partie B.</p>`));
  const order = html(`<div class="order"></div>`);
  right.appendChild(order);
  const acts = html(`<div class="acts">
      <button class="ghost" data-a="undo">↩ Annuler</button>
      <button class="ghost" data-a="clear">🗑 Effacer</button>
      <button class="btn" data-a="check">Vérifier</button>
      <button class="sec2" data-a="anim">🔬 Simulateur</button>
    </div>`);
  right.appendChild(acts);
  right.appendChild(html(`<p class="pw-note">Réponse attendue : l'ordre d'affichage des sommets (${expected.length} sommets).</p>`));
  function refreshOrder(){
    order.innerHTML = "";
    S.rep[qid].order.forEach((s, k) => order.appendChild(html(`<span class="chip idx acc"><i>${k+1}</i>${s}</span>`)));
    nodeState(api, S.rep[qid].order, null);
  }
  $('[data-a="undo"]', acts).addEventListener("click", () => { S.rep[qid].order.pop(); refreshOrder(); save(); });
  $('[data-a="clear"]', acts).addEventListener("click", () => { S.rep[qid].order = []; refreshOrder(); save(); });
  $('[data-a="check"]', acts).addEventListener("click", () => gradeAndPaint(qid));
  $('[data-a="anim"]', acts).addEventListener("click", () => openSim(idx, true, true));
  PAINTERS[qid] = (res) => {
    if(res.klass === "ok" && res.via !== "all"){ setTimeout(() => openSim(idx, false, true), 600); }   /* récompense */
    else if(res.klass !== "ok" && res.info && res.info.exp){
      const ord = $(".order", q);
      ord.querySelectorAll(".chip").forEach((c,k) => {
        const okPos = res.info.exp[k] === S.rep[qid].order[k];
        c.classList.remove("acc"); c.classList.add(okPos ? "ok" : "ko");
      });
    }
  };
  refreshOrder();
}

/* ---------------- graphe personnalisé (« Mon graphe », option 7) ---------------- */
const CG = { model: null, kind: 1 };
const CG_CLE = "bacnsi_ds7_cg_v1";
function cgSave(){ try{ localStorage.setItem(CG_CLE, JSON.stringify({ model: CG.model, kind: CG.kind })); }catch(e){} }
function cgLoad(){
  try{
    const d = JSON.parse(localStorage.getItem(CG_CLE) || "null");
    if(d && d.model && Array.isArray(d.model.nodes) && Array.isArray(d.model.edges)){
      const ids = new Set(d.model.nodes.map(n => n.id));
      d.model.edges = d.model.edges.filter(e => e && ids.has(e.a) && ids.has(e.b));
      CG.model = d.model; CG.kind = [1,2,3].includes(d.kind) ? d.kind : 1;
    }
  }catch(e){}
}

/* ---------------- simulateur : sélecteur des parcours + éditeur ---------------- */
let SIMREF = null;
const openSim = (idx, scroll, autoplay) => { if(SIMREF) SIMREF.open(idx, scroll, autoplay); };

function mountSimulateur(holder){
  const KINDLIB = {1:"DFS récursif", 2:"BFS (File)", 3:"DFS itératif (Pile)"};
  const NFIX = PARCOURS_CFG.length;                      /* les 6 parcours officiels */
  const isCG   = (idx) => idx >= NFIX;
  const kindOf = (idx) => isCG(idx) ? CG.kind : PARCOURS_CFG[idx].kind;
  const labelOf = (idx) => isCG(idx)
    ? `Mon graphe (${CG.model.nodes.length} sommets) — ${KINDLIB[CG.kind]}`
    : PARCOURS_CFG[idx].label;
  /* graphe personnalisé : restauration de la dernière édition, sinon copie du sujet G */
  cgLoad();
  if(!CG.model) CG.model = cgModelFromSpec("G");
  const RCG = 16;
  let specCG = null, apiCG = null, selNode = null, delMode = false, justDragged = false;
  const STEPS = PARCOURS_CFG.map(c => traceParcours(c.kind, ADJ[c.graph], c.depart));
  const stepsFor = (idx) => {
    if(!isCG(idx)) return STEPS[idx];
    const d = CG.model.depart;
    if(!d || !cgAdj(CG.model)[d]) return [];
    return traceParcours(CG.kind, cgAdj(CG.model), d);
  };
  const sec = html(`<div class="sim">
      <h3>🔬 Simulateur — les 6 parcours… et ton graphe, pas à pas</h3>
      <p class="mu">Choisis un parcours puis avance : le graphe s'allume (rouge <b>en cours</b>, vert <b>affiché</b>, jaune <b>dans la structure</b>), la pile verticale ou la file horizontale se remplit, la ligne de code exécutée est surlignée et le résultat se construit sommet par sommet. <b>Option ${NFIX+1} — « Mon graphe »</b> : dessine le tien, choisis le départ et l'algorithme (🌊 largeur / 🪜 profondeur récursif / 🗂️ profondeur pile).</p>
      <div class="simbar">
        <label>Choisir le parcours :
          <select id="simSel"></select>
        </label>
        <button class="sec2" data-s="prev" disabled title="étape précédente">⏮ Précédent</button>
        <button class="btn" data-s="next">Suivant ⏭</button>
        <button class="sec2" data-s="play">▶ Lancer</button>
        <button class="ghost" data-s="reset">🔄 Réinitialiser</button>
        <select data-s="speed" aria-label="vitesse"><option value="1">normale</option><option value="2">lente</option><option value="3">rapide</option></select>
        <span class="stepn"></span>
      </div>
      <div class="simgrid">
        <div class="sim-l">
          <div class="sim-graphs"></div>
          <div class="edbar" hidden>
            <span class="edhint">✏️ <b>clic sur le fond</b> = nouveau sommet · <b>clic sur un sommet puis un autre</b> = créer/retirer l'arête · <b>glisser</b> un sommet = le déplacer · clic sur une arête ou une étiquette = la supprimer</span>
            <button class="ghost" data-e="del">🗑 Supprimer les sommets : OFF</button>
            <label class="edorient"><input type="checkbox" data-e="orient"> arêtes orientées</label>
            <label>Départ : <select data-e="depart"></select></label>
            <span class="edkind">
              <button class="sec2" data-k="2" title="parcours en largeur, avec une file">🌊 Largeur (file)</button>
              <button class="sec2" data-k="1" title="parcours en profondeur, récursif">🪜 Profondeur — récursif</button>
              <button class="sec2" data-k="3" title="parcours en profondeur, avec une pile">🗂️ Profondeur — pile</button>
            </span>
            <button class="ghost" data-e="gG" title="recharger le graphe orienté G du sujet">↺ G du sujet</button>
            <button class="ghost" data-e="gL" title="recharger le graphe non orienté L du sujet">↺ L du sujet</button>
            <button class="ghost" data-e="wipe">🧹 Tout effacer</button>
          </div>
          <div class="edchips" hidden></div>
          <div class="legend"><span class="lg"><i class="lgdot"></i>Non visité</span><span class="lg"><i class="lgdot cur"></i>En cours</span><span class="lg"><i class="lgdot ok"></i>Affiché</span><span class="lg"><i class="lgdot pend"></i>Dans la structure</span></div>
          <div class="codep" aria-label="pseudo-code de l'algorithme"></div>
          <div class="tl" aria-label="frise des étapes"></div>
        </div>
        <div class="sim-r">
          <div class="zone"><b class="zl">💡 Explication pédagogique</b><div class="narr"></div><div class="vars"></div></div>
          <div class="struct"></div>
          <div class="zrow">
            <div class="zone"><b class="zl">🔊 Affichés — le résultat</b><div class="pout" data-out></div></div>
            <div class="zone"><b class="zl">🏷️ Visités / découverts</b><div class="pout" data-vis></div></div>
          </div>
          <details class="ttable"><summary>📋 Tableau de suivi — toutes les étapes</summary><div class="tbody"></div></details>
        </div>
      </div>
      <div class="simfinal"></div>
    </div>`);
  holder.appendChild(sec);
  /* graphes pré-dessinés (G et L) + toile du graphe personnalisé */
  const graphs = {};
  for(const g of ["G","L"]){
    const wrap = html(`<div class="gwrap" ${g==="L"?"hidden":""}></div>`);
    const api = drawGraph(SPECS[g], { maxWidth: 560 });
    wrap.appendChild(api.svg);
    $(".sim-graphs", sec).appendChild(wrap);
    graphs[g] = { wrap, api };
  }
  const cgWrap = html(`<div class="gwrap" hidden></div>`);
  $(".sim-graphs", sec).appendChild(cgWrap);
  const el = {
    sel: $("#simSel", sec), prev: $('[data-s="prev"]', sec), next: $('[data-s="next"]', sec),
    play: $('[data-s="play"]', sec), reset: $('[data-s="reset"]', sec),
    speed: $('[data-s="speed"]', sec), stepn: $(".stepn", sec),
    codep: $(".codep", sec), tl: $(".tl", sec), narr: $(".narr", sec),
    vars: $(".vars", sec), struct: $(".struct", sec), out: $("[data-out]", sec),
    visrow: $("[data-vis]", sec), tbody: $(".ttable .tbody", sec), tdetails: $(".ttable", sec),
    final: $(".simfinal", sec),
    ebar: $(".edbar", sec), echips: $(".edchips", sec), edel: $('[data-e="del"]', sec),
    eorient: $('[data-e="orient"]', sec), edepart: $('[data-e="depart"]', sec),
    ekinds: $$(".edkind .sec2", sec),
  };
  /* ---------- édition du graphe personnalisé ---------- */
  function cgPoint(evt){
    const rct = apiCG.svg.getBoundingClientRect();
    const x = Math.round(Math.max(24, Math.min(496, (evt.clientX - rct.left) * (rct.width ? 520 / rct.width : 1))));
    const y = Math.round(Math.max(24, Math.min(296, (evt.clientY - rct.top) * (rct.height ? 320 / rct.height : 1))));
    return [x || 24, y || 24];
  }
  function paintDepart(){
    el.edepart.innerHTML = CG.model.nodes.map(n => `<option value="${n.id}" ${n.id===CG.model.depart?"selected":""}>${n.id}</option>`).join("")
      || `<option value="">—</option>`;
  }
  function paintKind(){
    el.ekinds.forEach(b => b.classList.toggle("on", +b.dataset.k === CG.kind));
    el.eorient.checked = !!CG.model.oriented;
  }
  function paintEdgeChips(){
    el.echips.innerHTML = "";
    if(!CG.model.edges.length){
      el.echips.appendChild(html(`<span class="mu">aucune arête — clique un sommet puis un autre pour en créer une</span>`));
      return;
    }
    for(const e of CG.model.edges){
      const k = cgEdgeKey(e, CG.model.oriented);
      const lab = CG.model.oriented ? `${e.a}→${e.b}` : [e.a,e.b].sort().join("·");
      const c = html(`<span class="chip tog on" title="cliquer pour supprimer cette arête">${lab}</span>`);
      c.addEventListener("click", () => removeEdgeCG(k));
      el.echips.appendChild(c);
    }
  }
  function cgRedrawEdges(){
    const gE = apiCG.svg.querySelector("g");
    while(gE.firstChild) gE.removeChild(gE.firstChild);
    const mk = apiCG.svg.querySelector("marker");
    apiCG.edges = {}; apiCG.edgeKeys = [];
    for(const e of CG.model.edges){
      const g = edgeGeom(specCG, e, RCG);
      const p = svgEl("path", { class:"e", fill:"none",
        d:`M ${g.s0[0].toFixed(1)} ${g.s0[1].toFixed(1)} Q ${g.q[0].toFixed(1)} ${g.q[1].toFixed(1)} ${g.e1[0].toFixed(1)} ${g.e1[1].toFixed(1)}` });
      if(CG.model.oriented && mk) p.setAttribute("marker-end", `url(#${mk.id})`);
      p.addEventListener("click", (evt) => { evt.stopPropagation(); removeEdgeCG(cgEdgeKey(e, CG.model.oriented)); });
      gE.appendChild(p);
      const k = cgEdgeKey(e, CG.model.oriented);
      apiCG.edges[k] = p; apiCG.edgeKeys.push(k);
    }
    paintEdgeChips();
  }
  function wireDrag(){
    let drag = null;
    for(const id in apiCG.nodes){
      const g = apiCG.nodes[id];
      g.addEventListener("mousedown", (evt) => {
        const n = CG.model.nodes.find(x => x.id === id);
        if(!n) return;
        drag = { id, n, sx: evt.clientX, sy: evt.clientY, ox: n.x, oy: n.y, moved: false };
        evt.preventDefault();
      });
    }
    apiCG.svg.addEventListener("mousemove", (evt) => {
      if(!drag) return;
      const dx = evt.clientX - drag.sx, dy = evt.clientY - drag.sy;
      if(Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
      if(!drag.moved) return;
      drag.n.x = Math.max(24, Math.min(496, drag.ox + dx));
      drag.n.y = Math.max(24, Math.min(296, drag.oy + dy));
      apiCG.nodes[drag.id].setAttribute("transform", `translate(${drag.n.x},${drag.n.y})`);
      cgRedrawEdges();
    });
    const fin = () => {
      if(drag && drag.moved){ justDragged = true; cgSave(); setTimeout(() => { justDragged = false; }, 0); }
      drag = null;
    };
    apiCG.svg.addEventListener("mouseup", fin);
    apiCG.svg.addEventListener("mouseleave", fin);
  }
  function removeEdgeCG(key){
    const avant = CG.model.edges.length;
    CG.model.edges = CG.model.edges.filter(e => cgEdgeKey(e, CG.model.oriented) !== key);
    if(CG.model.edges.length !== avant){ changed(); toast("Arête supprimée."); }
  }
  function removeNodeCG(id){
    CG.model.nodes = CG.model.nodes.filter(n => n.id !== id);
    CG.model.edges = CG.model.edges.filter(e => e.a !== id && e.b !== id);
    if(CG.model.depart === id) CG.model.depart = CG.model.nodes[0] ? CG.model.nodes[0].id : null;
    selNode = null; changed(); toast(`Sommet ${id} supprimé avec ses arêtes.`);
  }
  function clickNodeCG(id){
    if(justDragged) return;
    if(delMode){ removeNodeCG(id); return; }
    if(selNode === id){ apiCG.nodes[id].classList.remove("sel"); selNode = null; return; }
    if(selNode){
      const from = selNode;                      /* capturé avant remise à zéro ! */
      const k = cgEdgeKey({ a:from, b:id }, CG.model.oriented);
      const lab = CG.model.oriented ? `${from}→${id}` : [from,id].sort().join("·");
      const deja = CG.model.edges.some(e => cgEdgeKey(e, CG.model.oriented) === k);
      apiCG.nodes[from].classList.remove("sel"); selNode = null;
      if(deja) removeEdgeCG(k);
      else { CG.model.edges.push({ a:from, b:id }); changed(); toast(`Arête ${lab} créée.`); }
      return;
    }
    selNode = id; apiCG.nodes[id].classList.add("sel");
  }
  function renderCG(){
    cgWrap.innerHTML = "";
    specCG = { oriented: !!CG.model.oriented, r: RCG, w: 520, h: 320,
      nodes: CG.model.nodes.map(n => ({ id:n.id, x:n.x, y:n.y })),
      edges: CG.model.edges.map(e => e.q ? { a:e.a, b:e.b, q:[...e.q] } : { a:e.a, b:e.b }) };
    apiCG = drawGraph(specCG, { maxWidth: 560, clickNode: (id) => clickNodeCG(id) });
    cgWrap.appendChild(apiCG.svg);
    cgRedrawEdges();
    wireDrag();
    apiCG.svg.addEventListener("click", (evt) => {
      if(evt.target.closest(".nd") || evt.target.closest(".e")) return;
      if(delMode || justDragged) return;
      const nom = cgNextName(CG.model);
      if(!nom){ toast("Maximum de sommets atteint !"); return; }
      const [x,y] = cgPoint(evt);
      CG.model.nodes.push({ id: nom, x, y });
      changed();
      toast(`Sommet ${nom} ajouté — clique-le puis un autre pour les relier.`);
    });
    paintDepart(); paintKind();
  }
  function changed(){
    /* aucune arête orpheline (les deux extrémités doivent exister) */
    CG.model.edges = CG.model.edges.filter(e =>
      CG.model.nodes.some(n => n.id === e.a) && CG.model.nodes.some(n => n.id === e.b));
    cgSave(); renderCG(); refreshSel();
    if(isCG(cur)){ rebuild(); reset(); }
  }
  $('[data-e="gG"]', sec).addEventListener("click", () => { CG.model = cgModelFromSpec("G"); changed(); toast("Graphe orienté G du sujet rechargé."); });
  $('[data-e="gL"]', sec).addEventListener("click", () => { CG.model = cgModelFromSpec("L"); changed(); toast("Graphe non orienté L du sujet rechargé."); });
  $('[data-e="wipe"]', sec).addEventListener("click", () => {
    if(confirm("Effacer tout le graphe personnalisé ?")){
      CG.model = cgModelFrom([], [], false, null); changed();
      toast("Graphe vide — clique sur le fond pour ajouter des sommets.");
    }
  });
  el.edel.addEventListener("click", () => {
    delMode = !delMode;
    el.edel.textContent = `🗑 Supprimer les sommets : ${delMode ? "ON" : "OFF"}`;
    el.edel.classList.toggle("on", delMode);
    toast(delMode ? "Mode suppression : clique un sommet pour le retirer (avec ses arêtes)." : "Mode suppression désactivé.");
  });
  el.eorient.addEventListener("change", () => {
    CG.model.oriented = el.eorient.checked; changed();
    toast(CG.model.oriented ? "Arêtes orientées : chaque arête pointe du 1er sommet (ordre alphabétique) vers le 2ᵉ." : "Arêtes non orientées : parcours des deux côtés.");
  });
  el.edepart.addEventListener("change", () => {
    CG.model.depart = el.edepart.value || null; cgSave();
    if(isCG(cur)){ rebuild(); reset(); }
  });
  el.ekinds.forEach(b => b.addEventListener("click", () => {
    CG.kind = +b.dataset.k; cgSave(); paintKind(); refreshSel();
    if(isCG(cur)){ rebuild(); reset(); }
    toast(`Algorithme : ${KINDLIB[CG.kind]}`);
  }));
  /* ---------- lecteur d'étapes (généralisé aux 7 options) ---------- */
  let cur = 0, i = -1, timer = null, playing = false;
  const base = { 1:1050, 2:1000, 3:1000 };
  const delay = () => base[kindOf(cur)] / ({ "1":1, "2":0.55, "3":2 }[el.speed.value] || 1);
  const apiFor = (idx) => isCG(idx) ? apiCG : graphs[PARCOURS_CFG[idx].graph].api;
  function refreshSel(){
    const v = el.sel.value;
    el.sel.innerHTML = PARCOURS_CFG.map((c,k) => `<option value="${k}">${k+1}. ${c.label} — ${KINDLIB[c.kind]}</option>`).join("")
      + `<option value="${NFIX}">${NFIX+1}. Mon graphe (${CG.model.nodes.length} sommets) — ${KINDLIB[CG.kind]}</option>`;
    el.sel.value = v;
  }
  function stop(){ playing = false; clearTimeout(timer); timer = null; el.play.textContent = "▶ Lancer"; }
  function finalHTML(){
    if(!isCG(cur)){
      return `<b>🏁 Ordres finaux (corrigé officiel) :</b>
      <div class="finrow"><span>Récursif — parcours_1(G, b)</span><code>${sortieDe(STEPS[0]).join(" · ")}</code></div>
      <div class="finrow"><span>File — parcours_2(${PARCOURS_CFG[cur].graph==="G"?"G, b":"L, a"})</span><code>${(PARCOURS_CFG[cur].graph==="G" ? sortieDe(STEPS[2]) : sortieDe(STEPS[4])).join(" · ")}</code></div>
      <div class="finrow"><span>Pile — parcours_3(${PARCOURS_CFG[cur].graph==="G"?"G, b":"L, d"})</span><code>${(PARCOURS_CFG[cur].graph==="G" ? sortieDe(STEPS[3]) : sortieDe(STEPS[5])).join(" · ")}</code></div>
      <p class="mu">Compare : le récursif descend à fond, la pile ressort les voisins inversés, la file explore couche par couche — trois ordres différents pour le même graphe.</p>`;
    }
    const d = CG.model.depart;
    if(!d || !stepsFor(cur).length){
      return `<b>🏁 À toi de jouer :</b><p class="mu">Ajoute des sommets (clic sur le fond), relie-les (clic sur un sommet puis un autre), choisis le <b>départ</b> et l'<b>algorithme</b> 🌊 / 🪜 / 🗂️, puis avance avec « Suivant ⏭ ».</p>`;
    }
    const adj = cgAdj(CG.model);
    const rows = [[1,"Récursif (parcours_1)"],[2,"Largeur — file (parcours_2)"],[3,"Profondeur — pile (parcours_3)"]].map(([k,t]) =>
      `<div class="finrow"><span>${t} — départ ${d}</span><code>${sortieDe(traceParcours(k, adj, d)).join(" · ")}</code></div>`).join("");
    return `<b>🏁 Mon graphe — les trois algorithmes comparés depuis ${d} :</b>${rows}<p class="mu">Change d'algorithme avec les boutons 🌊 🪜 🗂️ et compare : sur ton propre graphe, les trois ordres diffèrent !</p>`;
  }
  function rebuild(){
    const gname = isCG(cur) ? "CG" : PARCOURS_CFG[cur].graph;
    graphs.G.wrap.hidden = gname !== "G";
    graphs.L.wrap.hidden = gname !== "L";
    cgWrap.hidden = gname !== "CG";
    el.ebar.hidden = !isCG(cur);
    el.echips.hidden = !isCG(cur);
    const kind = kindOf(cur), steps = stepsFor(cur);
    el.codep.innerHTML = PSEUDO[kind].map(([l,txt]) => `<div class="cl" data-l="${l}"><span class="cnum">${l.slice(1)}</span><code>${esc(txt)}</code></div>`).join("");
    el.tl.innerHTML = steps.length ? steps.map((s,k) => `<button class="tlb" data-k="${k}" title="${esc(s.note)}">${k+1}</button>`).join("")
      : `<p class="mu">Ajoute des sommets (clic sur le fond) et choisis un départ pour lancer la simulation.</p>`;
    $$(".tlb", el.tl).forEach(bt => bt.addEventListener("click", () => { stop(); goto(+bt.dataset.k); }));
    const nomStruct = kind === 2 ? "File après" : kind === 3 ? "Pile après" : "Appels après";
    el.tbody.innerHTML = steps.length ? `<table class="fill-table"><thead><tr><th>#</th><th>Action</th><th>${nomStruct}</th><th>Affichés après</th></tr></thead><tbody>
      ${steps.map((s,k)=>`<tr data-k="${k}"><td>${k+1}</td><td>${ICONES[s.t]||"•"} ${esc(s.note.replace(/^Lignes? [0-9-]+ : /,""))}</td><td class="mono">${(structArray(s)||[]).join(" ")||"—"}</td><td class="mono">${(s.out||[]).join(" ")||"—"}</td></tr>`).join("")}
    </tbody></table>` : `<p class="mu">Le tableau de suivi apparaîtra dès que le graphe aura un sommet de départ.</p>`;
    $$("tr[data-k]", el.tbody).forEach(tr => tr.addEventListener("click", () => { stop(); goto(+tr.dataset.k); }));
    el.final.innerHTML = finalHTML();
  }
  function paint(){
    const steps = stepsFor(cur);
    if(i < 0 || !steps.length || !apiFor(cur)) return;
    paintStep(apiFor(cur), el, steps, i, kindOf(cur), i > 0 ? steps[i-1] : null);
    el.stepn.textContent = `Étape ${i+1} / ${steps.length} — ${labelOf(cur)}`;
    el.prev.disabled = i <= 0;
    $$(".tlb", el.tl).forEach(bt => bt.classList.toggle("cur", +bt.dataset.k === i));
    $$("tr[data-k]", el.tbody).forEach(tr => tr.classList.toggle("cur", +tr.dataset.k === i));
  }
  function goto(k){ i = k; paint(); }
  function step(){
    const steps = stepsFor(cur);
    if(i >= steps.length-1){ stop(); return; }
    i++; paint();
    if(playing){
      const st = steps[i];
      const rapide = st.t==="skip" || st.t==="retour" || st.t==="depileVu" || st.t==="init";
      clearTimeout(timer); timer = setTimeout(() => { if(playing) step(); }, rapide ? delay()*0.35 : delay());
    }
  }
  function play(){
    if(playing){ stop(); return; }
    if(!stepsFor(cur).length){ toast("Ajoute au moins un sommet de départ à ton graphe !"); return; }
    if(i >= stepsFor(cur).length-1) i = -1;
    playing = true; el.play.textContent = "⏸ Pause";
    step();
  }
  function reset(){
    stop(); i = -1;
    const api = apiFor(cur);
    if(api){
      nodeState(api, [], null);
      api.edgeKeys.forEach(k => api.edges[k] && api.edges[k].classList.remove("hl"));
    }
    selNode = null; delMode = false;
    el.edel.textContent = "🗑 Supprimer les sommets : OFF"; el.edel.classList.remove("on");
    el.narr.textContent = "Avance avec « Suivant ⏭ » ou lance l'animation : chaque étape surligne la ligne de code exécutée.";
    el.out.innerHTML = ""; el.visrow.innerHTML = ""; el.vars.innerHTML = "";
    el.struct.innerHTML = ""; el.stepn.textContent = ""; el.prev.disabled = true;
    $$(".tlb", el.tl).forEach(bt => bt.classList.remove("cur"));
    $$("tr[data-k]", el.tbody).forEach(tr => tr.classList.remove("cur"));
    $$(".cl", el.codep).forEach(l => l.classList.remove("cur"));
  }
  function open(idx, scroll, autoplay){
    cur = Math.max(0, Math.min(idx, NFIX));
    el.sel.value = String(cur);
    if(isCG(cur)) renderCG();
    rebuild(); reset();
    if(scroll) sec.scrollIntoView({ behavior:"smooth", block:"start" });
    if(autoplay) play();
  }
  el.sel.addEventListener("change", () => open(+el.sel.value, false, false));
  el.prev.addEventListener("click", () => { stop(); if(i > 0){ i--; paint(); } });
  el.next.addEventListener("click", () => { stop(); step(); });
  el.play.addEventListener("click", play);
  el.reset.addEventListener("click", reset);
  el.speed.addEventListener("change", () => { if(playing){ clearTimeout(timer); timer = setTimeout(() => { if(playing) step(); }, delay()); } });
  renderCG();
  refreshSel();
  rebuild(); reset();
  return { open };
}

/* ---------------- comparateur : récursif ↔ boucle avec pile ---------------- */
/* Deux exécutions du même graphe (G depuis b) avancent côte à côte :
   à gauche parcours_1 avec sa pile d'appels implicite, à droite parcours_3
   avec sa pile explicite. La divergence des ordres devient visible. */
function mountCompare(holder){
  const steps1 = traceP1(ADJ.G, "b"), steps3 = traceP3(ADJ.G, "b");
  const sec = html(`<div class="cmp">
      <h3>⚖️ Récursif ↔ boucle : la même exploration, deux exécutions</h3>
      <p class="mu">Les deux algorithmes parcourent <b>le même graphe G depuis b</b>. Avance pas à pas :
      à gauche le récursif (sa <b>pile d'appels est implicite</b>, créée par les appels de fonctions),
      à droite la boucle avec sa <b>pile explicite</b>. Regarde où leurs ordres divergent — et pourquoi.</p>
      <div class="cmp-grid"></div>
      <div class="ctr cmpctr">
        <button class="ghost" data-c="reset">⏮</button>
        <button class="btn" data-c="play">▶ Lancer les deux</button>
        <button class="sec2" data-c="step">⏭ Pas à pas</button>
        <span class="stepn"></span>
      </div>
      <div class="cmp-note"></div>
      <div class="synth" hidden></div>
    </div>`);
  holder.appendChild(sec);
  const grid = $(".cmp-grid", sec);
  const sides = [1, 3].map(kind => {
    const side = html(`<div class="cmp-side">
        <b class="ct">${kind===1 ? "parcours_1 — RÉCURSIF" : "parcours_3 — BOUCLE + PILE"}</b>
        <div class="gwrap"></div>
        <div class="narr"></div>
        <div class="vars"></div>
        <div class="struct"></div>
        <div class="pout"></div>
      </div>`);
    const api = drawGraph(SPECS.G);
    $(".gwrap", side).appendChild(api.svg);
    grid.appendChild(side);
    return { api, ui: { narr: $(".narr", side), vars: $(".vars", side), struct: $(".struct", side), out: $(".pout", side) },
             steps: kind===1 ? steps1 : steps3, kind };
  });
  const stepn = $(".stepn", sec), note = $(".cmp-note", sec), synth = $(".synth", sec);
  const btnPlay = $('[data-c="play"]', sec);
  let i1 = -1, i3 = -1, timer = null, playing = false;
  const maxSteps = Math.max(steps1.length, steps3.length);
  function stop2(){ playing = false; clearTimeout(timer); timer = null; btnPlay.textContent = "▶ Lancer les deux"; }
  function done(){ return i1 >= sides[0].steps.length-1 && i3 >= sides[1].steps.length-1; }
  function paintSynth(){
    synth.hidden = false;
    const o1 = sortieDe(steps1).join(" · "), o3 = sortieDe(steps3).join(" · ");
    synth.innerHTML = `<b>🏁 Bilan — comprendre la différence</b>
      <table class="fill-table"><thead><tr><th>Algorithme</th><th>Structure</th><th>Moment du marquage</th><th>Ordre affiché</th></tr></thead><tbody>
      <tr><td><b>parcours_1</b> (récursif)</td><td>pile d’appels <i>implicite</i></td><td><b>à l’entrée</b> dans la fonction</td><td class="mono">${o1}</td></tr>
      <tr><td><b>parcours_3</b> (boucle)</td><td>pile <i>explicite</i></td><td><b>au dépilement</b></td><td class="mono">${o3}</td></tr></tbody></table>
      <p>Même ensemble de sommets visités, <b>ordres différents</b> : le récursif marque dès l’entrée et poursuit à fond (d avant f) ; la boucle empile les voisins dans l’ordre alphabétique, donc ils ressortent <b>inversés</b> (f avant d). Et parcours_2 (file) explore lui en <b>largeur</b> — c’est la question p3 !</p>`;
  }
  function stepAll(){
    if(i1 < sides[0].steps.length-1) i1++;
    if(i3 < sides[1].steps.length-1) i3++;
    sides.forEach((s, k) => {
      const i = k===0 ? i1 : i3;
      paintStep(s.api, s.ui, s.steps, i, s.kind, i > 0 ? s.steps[i-1] : null);
    });
    stepn.textContent = `étape ${Math.max(i1+1, i3+1)} / ${maxSteps}`;
    const o1 = i1 >= 0 ? sides[0].steps[i1].out : [], o3 = i3 >= 0 ? sides[1].steps[i3].out : [];
    if(o1.length > 1 && o3.length > 1 && o1[1] !== o3[1]){
      note.innerHTML = `⚡ <b>Divergence</b> : après le départ (${o1[0]}), le récursif descend vers <b>${o1[1]}</b> (marquage à l’entrée → on continue en profondeur) alors que la pile fait sortir <b>${o3[1]}</b> (dernier empilé = premier dépilé !).`;
    } else if(done()){
      note.innerHTML = `✅ Les deux parcours visitent <b>exactement les mêmes sommets</b>… mais dans un ordre différent.`;
    } else note.innerHTML = "";
    if(done()) paintSynth();
  }
  function resetAll(){
    stop2(); i1 = i3 = -1; synth.hidden = true; note.innerHTML = ""; stepn.textContent = "";
    sides.forEach(s => {
      nodeState(s.api, [], null);
      s.ui.narr.textContent = "En attente… appuie sur ⏭.";
      s.ui.struct.innerHTML = ""; s.ui.out.innerHTML = ""; s.ui.vars.innerHTML = "";
      s.api.edgeKeys.forEach(k => s.api.edges[k] && s.api.edges[k].classList.remove("hl"));
    });
  }
  btnPlay.addEventListener("click", () => {
    if(playing){ stop2(); return; }
    if(done()) resetAll();
    playing = true; btnPlay.textContent = "⏸";
    stepAll();
    clearTimeout(timer);
    timer = setInterval(() => { if(done()){ stop2(); } else stepAll(); }, 1000);
  });
  $('[data-c="step"]', sec).addEventListener("click", () => { stop2(); stepAll(); });
  $('[data-c="reset"]', sec).addEventListener("click", resetAll);
  resetAll();
}
/* ---------------- animation : chemin sur le réseau ---------------- */
function walkPath(api, chemin, ui){
  let i = 0, tot = 0;
  api.edgeKeys.forEach(k => api.edges[k] && api.edges[k].classList.remove("walk","hl"));
  nodeState(api, [], null);
  ui.out.innerHTML = ""; ui.narr.innerHTML = "";
  nodeState(api, [chemin[0]], chemin[0]);
  function next(){
    if(i >= chemin.length-1){
      ui.narr.innerHTML = `🏁 Chemin complet : <b class="total">${tot}</b> km au total.`;
      ui.out.appendChild(html(`<span class="chip ok">total ${tot}</span>`));
      return;
    }
    const a = chemin[i], b = chemin[i+1];
    const key = [a,b].sort().join("");
    const p = api.edges[key];
    if(p){ p.classList.add("walk"); }
    const w = RESEAU[a][b];
    tot += w;
    nodeState(api, chemin.slice(0,i+2), b);
    ui.narr.innerHTML = `🚗 ${a} → ${b} : <b>+${w}</b> km — cumul <b class="total">${tot}</b> km`;
    ui.out.appendChild(html(`<span class="chip acc">${a}→${b} <b>+${w}</b></span>`));
    i++; setTimeout(next, 1100);
  }
  setTimeout(next, 200);
}

/* ---------------- widget : ordre des étapes HTTPS ---------------- */
function mountHttps(container){
  if(!S.rep["4b"]) S.rep["4b"] = { order: [] };
  const MELANGE = [2,0,4,1,3];                       /* ordre d'affichage fixe (mêlé) */
  const cards = html(`<div class="cards"></div>`);
  MELANGE.forEach(idx => {
    const c = html(`<div class="stcard" data-idx="${idx}" tabindex="0">${EXPECT.https[idx]}</div>`);
    const pick = () => {
      if(S.rep["4b"].order.includes(idx)) return;
      if(S.rep["4b"].order.length >= 5) return;
      S.rep["4b"].order.push(idx);
      refresh(); save();
    };
    c.addEventListener("click", pick);
    c.addEventListener("keydown", e => { if(e.key==="Enter"||e.key===" "){ e.preventDefault(); pick(); } });
    cards.appendChild(c);
  });
  container.appendChild(html(`<p class="mat-hint">① Clique les étapes dans l’ordre logique de l’échange…</p>`));
  container.appendChild(cards);
  container.appendChild(html(`<p class="mat-hint">② …elles arrivent ici. Clique une ✕ pour la renvoyer dans la liste.</p>`));
  const slots = html(`<div class="slotrow"></div>`);
  for(let k=0;k<5;k++){
    const s = html(`<div class="slot" data-k="${k}"><span class="no">${k+1}</span><span class="txt">—</span><span class="x" title="retirer">✕</span></div>`);
    $(".x", s).addEventListener("click", () => { S.rep["4b"].order.splice(k,1); refresh(); save(); });
    slots.appendChild(s);
  }
  container.appendChild(slots);
  function refresh(){
    $$(".stcard", cards).forEach(c => {
      const i = +c.dataset.idx;
      const used = S.rep["4b"].order.includes(i);
      c.style.opacity = used ? .35 : 1;
      c.classList.toggle("sel", false);
    });
    $$(".slot", slots).forEach((s,k) => {
      const i = S.rep["4b"].order[k];
      s.classList.toggle("filled", i !== undefined);
      $(".txt", s).textContent = i === undefined ? "—" : EXPECT.https[i];
    });
  }
  refresh();
  PAINTERS["4b"] = (res) => {
    $$(".slot", slots).forEach((s,k) => {
      const i = S.rep["4b"].order[k];
      s.classList.remove("ok","ko");
      if(i !== undefined) s.classList.add(i === k ? "ok" : "ko");
    });
  };
  /* animation de l'échange */
  const seq = buildSeqSvg();
  const anBtn = html(`<button class="sec2" style="margin-top:10px">▶ Animer l’échange HTTPS</button>`);
  container.appendChild(anBtn);
  container.appendChild(seq.svg);
  anBtn.addEventListener("click", () => playSeq(seq));
}
function buildSeqSvg(){
  const svg = svgEl("svg", { viewBox:"0 0 560 330", width:"100%", style:"max-width:560px", class:"seq" });
  const box = (x,y,w,h,label) => {
    const g = svgEl("g");
    const r = svgEl("rect",{x,y,width:w,height:h,rx:12});
    r.style.fill = "var(--card)"; r.style.stroke = "var(--ac)"; r.style.strokeWidth = "2";
    g.appendChild(r);
    const t = svgEl("text",{x:x+w/2,y:y+h/2+5,"text-anchor":"middle"});
    t.style.fontWeight = "800";
    t.textContent = label; g.appendChild(t);
    svg.appendChild(g);
  };
  box(20,16,150,44,"👤 CLIENT"); box(390,16,150,44,"🖥 SERVEUR");
  box(205,16,150,44,"🏛 CA");
  const line = svgEl("line",{x1:95,y1:60,x2:95,y2:300}); line.style.stroke = "var(--line)";
  const line2 = svgEl("line",{x1:465,y1:60,x2:465,y2:300}); line2.style.stroke = "var(--line)";
  svg.appendChild(line); svg.appendChild(line2);
  const steps = [];
  const add = (idx, x1,y1,x2,y2, label, color) => {
    const g = svgEl("g",{opacity:0});
    const ln = svgEl("line",{x1,y1,x2,y2,"stroke-width":3,"marker-end":"url(#seqArw)"});
    ln.style.stroke = color || "var(--ac)";
    g.appendChild(ln);
    const t = svgEl("text",{x:(x1+x2)/2,y:(y1+y2)/2-8,"text-anchor":"middle"});
    t.style.fontSize = "11.5px"; t.style.fontWeight = "700";
    const mots = label.split(" ");
    let l1 = "", l2 = "", line1 = true;
    for(const m of mots){ if((line1?l1:l2).length + m.length > 30 && line1){ line1 = false; } if(line1) l1 += (l1?" ":"")+m; else l2 += (l2?" ":"")+m; }
    const t1 = svgEl("tspan",{x:(x1+x2)/2,dy:0}); t1.textContent = l1;
    const t2 = svgEl("tspan",{x:(x1+x2)/2,dy:13}); t2.textContent = l2;
    t.appendChild(t1); if(l2) t.appendChild(t2);
    g.appendChild(t);
    svg.appendChild(g); steps[idx] = g;
  };
  const defs = svgEl("defs");
  const mk = svgEl("marker",{id:"seqArw",viewBox:"0 0 10 10",refX:"9",refY:"5",markerWidth:"7",markerHeight:"7",orient:"auto-start-reverse"});
  const mkp = svgEl("path",{d:"M 0 1 L 9 5 L 0 9 z"});
  mkp.style.fill = "var(--ac)";
  mk.appendChild(mkp);
  defs.appendChild(mk); svg.appendChild(defs);
  add(0, 95,80, 465,80, "① demande de connexion sécurisée (HTTPS)");
  add(1, 465,130, 95,130, "② certificat : clé publique + signature de la CA");
  add(2, 95,185, 465,185, "③ clé symétrique secrète, chiffrée avec la clé publique du serveur");
  add(3, 465,240, 95,240, "④ serveur déchiffre avec sa clé privée");
  add(4, 95,285, 465,285, "⑤ échanges chiffrés avec la clé symétrique 🔒", "var(--ok)");
  return { svg, steps };
}
function playSeq(seq){
  let i = 0;
  seq.steps.forEach(g => g.setAttribute("opacity",0));
  (function next(){
    if(i >= seq.steps.length){ toast("🔒 Échange sécurisé : asymétrique pour l’authentification, symétrique pour la suite."); return; }
    seq.steps[i].setAttribute("opacity",1);
    seq.steps[i].style.transition = "opacity .5s";
    i++; setTimeout(next, 1500);
  })();
}

/* ---------------- widget : révélation pas à pas (calculs Kid-RSA) ---------------- */
function mountReveal(container, items, label="▶ Voir le calcul pas à pas"){
  const btn = html(`<button class="sec2">${label}</button>`);
  const ol = html(`<ol class="reveal" style="display:none;margin:8px 0 0;padding-left:22px"></ol>`);
  items.forEach(t => ol.appendChild(html(`<li class="mono">${t}</li>`)));
  btn.addEventListener("click", () => {
    ol.style.display = "block";
    [...ol.children].forEach((li,k) => setTimeout(() => li.classList.add("show"), 120*k));
    btn.disabled = true;
  });
  container.appendChild(btn); container.appendChild(ol);
}

/* ---------------- widget : logigramme de la contradiction (ex 3) ---------------- */
function mountFlow(container){
  const style = html(`<style>
    .flowg rect{fill:var(--card);stroke:var(--line);stroke-width:2;transition:all .3s}
    .flowg text{fill:var(--mu);font-weight:700;font-size:12px}
    .flowg.hl rect{stroke:var(--ac2);stroke-width:3.5;fill:var(--acsoft)}
    .flowg.hl text{fill:var(--ink)}
    .flowlab{fill:var(--ac);font-weight:900;font-size:12px}
    .reveal li{opacity:0;transform:translateX(-8px);transition:all .4s}
    .reveal li.show{opacity:1;transform:none}
    .blank{font-family:ui-monospace,Consolas,monospace;font-size:.9rem}
    .seq g{transition:opacity .5s}
  </style>`);
  document.head.appendChild(style);
  const BOX = [
    { id:"b1", x:120, y:8,  w:400, h:52, l:"On suppose (par l’absurde) : halt(P, x) existe" },
    { id:"b2", x:120, y:84, w:400, h:52, l:"On appelle contradiction(contradiction)" },
    { id:"b3", x:120, y:160,w:400, h:52, l:"halt(contradiction, contradiction) renvoie quoi ?" },
    { id:"b4", x:8,   y:250,w:250, h:70, l:"True → while True → boucle infinie : ne s’arrête pas" },
    { id:"b5", x:382, y:250,w:250, h:70, l:"False → print → la fonction s’arrête" },
    { id:"b6", x:120, y:352,w:400, h:46, l:"Dans les deux cas, halt se trompe : absurde !" },
    { id:"b7", x:90,  y:424,w:460, h:52, l:"Conclusion : halt ne peut pas exister → arrêt indécidable" },
  ];
  const svg = svgEl("svg", { viewBox:"0 0 640 490", width:"100%", style:"max-width:640px" });
  const defs = svgEl("defs");
  const mk = svgEl("marker",{id:"flowArw",viewBox:"0 0 10 10",refX:"9",refY:"5",markerWidth:"7",markerHeight:"7",orient:"auto-start-reverse"});
  const mkp = svgEl("path",{d:"M 0 1 L 9 5 L 0 9 z"});
  mkp.style.fill = "var(--mu)";
  mk.appendChild(mkp);
  defs.appendChild(mk); svg.appendChild(defs);
  const gs = {};
  for(const b of BOX){
    const g = svgEl("g",{class:"flowg","data-b":b.id});
    g.appendChild(svgEl("rect",{x:b.x,y:b.y,width:b.w,height:b.h,rx:12}));
    const t = svgEl("text",{x:b.x+b.w/2,y:b.y+b.h/2+4,"text-anchor":"middle"});
    const mots = b.l.split(" ");
    const lines = []; let cur = "";
    for(const m of mots){ if((cur+" "+m).trim().length > 38){ lines.push(cur.trim()); cur = m; } else cur += " "+m; }
    lines.push(cur.trim());
    lines.forEach((ln,k) => { const sp = svgEl("tspan",{x:b.x+b.w/2, dy:k===0?0:14}); sp.textContent = ln; t.appendChild(sp); });
    const dyTot = (lines.length-1)*7; t.setAttribute("y", b.y+b.h/2+4-dyTot);
    g.appendChild(t); svg.appendChild(g); gs[b.id] = g;
  }
  const ar = (x1,y1,x2,y2) => { const l = svgEl("line",{x1,y1,x2,y2,"stroke-width":2,"marker-end":"url(#flowArw)"}); l.style.stroke = "var(--mu)"; svg.appendChild(l); };
  ar(320,60,320,84); ar(320,136,320,160);
  ar(245,212,150,250); ar(395,212,490,250);
  ar(133,320,220,352); ar(507,320,420,352); ar(320,398,320,424);
  const lab = (x,y,txt) => { const t = svgEl("text",{x,y,class:"flowlab","text-anchor":"middle"}); t.textContent = txt; svg.appendChild(t); };
  lab(160,236,"OUI"); lab(480,236,"NON");
  container.appendChild(svg);
  const narr = html(`<p class="pw-note">Appuie sur ▶ pour dérouler le raisonnement de Turing, cas par cas.</p>`);
  container.appendChild(narr);
  const btn = html(`<button class="btn">▶ Étape suivante</button>`);
  const rst = html(`<button class="ghost">🔁</button>`);
  const bar = html(`<div class="vrow"></div>`); bar.appendChild(btn); bar.appendChild(rst);
  container.appendChild(bar);
  const STEPS = [
    { hl:["b1"], n:"On suppose qu’il existe halt(P, x) : une fonction qui renvoie True si le programme P s’arrête sur l’entrée x, False sinon. Rien n’indique qu’elle existe — c’est justement ce qu’on va tester." },
    { hl:["b2"], n:"On prend P = contradiction : la fonction contradiction est appelée sur son propre code. C’est une entrée comme une autre, halt doit donc répondre." },
    { hl:["b3"], n:"Que répond halt(contradiction, contradiction) ? Deux cas possibles…" },
    { hl:["b4"], n:"Cas 1 : halt renvoie True → contradiction entre dans « while True » → elle boucle à l’infini et ne s’arrête jamais." },
    { hl:["b4","b1"], n:"Pourtant halt venait de PRÉDIRE qu’elle s’arrêtait (True)… halt s’est trompée !" },
    { hl:["b5"], n:"Cas 2 : halt renvoie False → contradiction exécute « print » puis se termine : elle s’arrête." },
    { hl:["b5","b1"], n:"Pourtant halt venait de PRÉDIRE qu’elle bouclait (False)… halt s’est encore trompée !" },
    { hl:["b6"], n:"Dans les deux cas, halt donne une réponse fausse : une telle fonction ne peut pas exister — c’est absurde." },
    { hl:["b7"], n:"Donc halt n’existe pas : aucun algorithme ne décide si un programme quelconque s’arrête. Le problème de l’arrêt est indécidable (Turing, 1936)." },
  ];
  let k = -1;
  function reset(){ k = -1; Object.values(gs).forEach(g => g.classList.remove("hl")); narr.innerHTML = "Appuie sur ▶ pour dérouler le raisonnement de Turing, cas par cas."; }
  btn.addEventListener("click", () => {
    if(k >= STEPS.length-1){ toast("🏁 Raisonnement complet : c’est exactement ce qu’on attend dans ta rédaction !"); return; }
    k++;
    Object.values(gs).forEach(g => g.classList.remove("hl"));
    STEPS[k].hl.forEach(id => gs[id].classList.add("hl"));
    narr.innerHTML = `<b>${k+1}/${STEPS.length}.</b> ${STEPS[k].n}`;
  });
  rst.addEventListener("click", reset);
}

/* ---------------- widget : défi bonus (plus court chemin A → I) ---------------- */
function mountDefi(container){
  const d = html(`<div class="defi">
      <h4>🎮 Défi bonus (non noté) — trouve le chemin le plus court de A à I</h4>
      <p style="margin:4px 0;font-size:.9rem">Clique les sommets l’un après l’autre : la longueur se calcule en direct. Commence par A, finis par I.</p>
    </div>`);
  container.appendChild(d);
  const gw = html(`<div class="gwrap"></div>`);
  d.appendChild(gw);
  const chemin = [];
  const api = drawGraph(SPECS.R, { clickNode: (id) => {
    if(!chemin.length){
      if(id !== "A"){ toast("Commence par cliquer sur A !"); return; }
      chemin.push(id);
    } else {
      const last = chemin[chemin.length-1];
      if(id === last){ return; }
      if(!RESEAU[last][id]){ toast(`${last} et ${id} ne sont pas voisins !`); return; }
      if(chemin.includes(id)){ toast(`${id} est déjà dans le chemin (un chemin ne repasse pas par un sommet).`); return; }
      chemin.push(id);
    }
    refresh();
  }});
  gw.appendChild(api.svg);
  const live = html(`<p class="livel">Longueur : —</p>`);
  d.appendChild(live);
  const rail = html(`<div class="rail"><i></i></div>`); d.appendChild(rail);
  const acts = html(`<div class="acts" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
      <button class="ghost" data-a="undo">↩ Annuler</button>
      <button class="ghost" data-a="clear">🗑 Effacer</button>
      <button class="btn" data-a="check">C’est le plus court ?</button>
      <button class="sec2" data-a="all">Voir toutes les longueurs</button>
    </div>`);
  d.appendChild(acts);
  const verdict = html(`<p class="fb mu" style="margin-top:8px"></p>`);
  d.appendChild(verdict);
  const tableHolder = html(`<div style="display:none"></div>`);
  d.appendChild(tableHolder);
  const best = cheminsTries(RESEAU, "A", "I")[0];
  function curLen(){ return chemin.length>1 ? longueurChemin(RESEAU, chemin) : null; }
  function refresh(){
    nodeState(api, chemin, chemin[chemin.length-1] || null);
    api.edgeKeys.forEach(k => api.edges[k] && api.edges[k].classList.remove("hl"));
    for(let i=1;i<chemin.length;i++){
      const key = [chemin[i-1],chemin[i]].sort().join("");
      api.edges[key] && api.edges[key].classList.add("hl");
    }
    const L = curLen();
    live.innerHTML = L === null
      ? `Chemin : ${chemin.join(" → ") || "—"}`
      : `Chemin ${chemin.join(" → ")} — longueur <b class="total">${L}</b> km`;
    $("i", rail).style.width = L ? Math.min(100, L/1000*100) + "%" : "0%";
  }
  $('[data-a="undo"]', acts).addEventListener("click", () => { chemin.pop(); refresh(); });
  $('[data-a="clear"]', acts).addEventListener("click", () => { chemin.length = 0; refresh(); verdict.textContent = ""; });
  $('[data-a="check"]', acts).addEventListener("click", () => {
    if(chemin[chemin.length-1] !== "I"){ verdict.className = "fb ko"; verdict.textContent = "Ton chemin doit finir par I !"; return; }
    const L = curLen();
    if(L === best.longueur){ verdict.className = "fb ok"; verdict.textContent = `🏆 Bravo ! ${L} km est bien la longueur minimale (${best.chemin.join(" → ")}).`; confetti(); }
    else { verdict.className = "fb mid"; verdict.textContent = `Pas encore : ${L} km, mais le minimum est ${best.longueur} km par ${best.chemin.join(" → ")}. Essaie encore ou compare les chemins.`; }
  });
  $('[data-a="all"]', acts).addEventListener("click", () => {
    const all = cheminsTries(RESEAU, "A", "I");
    tableHolder.style.display = "block";
    tableHolder.innerHTML = `<p class="mat-hint">Tous les chemins simples de A à I, du plus court au plus long — c’est exactement ce que fait la question 5 par force brute :</p>
      <table class="paths"><thead><tr><th>#</th><th>Chemin</th><th>Longueur</th></tr></thead><tbody>
      ${all.map((c,i)=>`<tr class="${i===0?"best":""}"><td>${i+1}</td><td class="mono">${c.chemin.join(" → ")}</td><td><b>${c.longueur}</b></td></tr>`).join("")}
      </tbody></table>`;
  });
  refresh();
}

/* ---------------- coquilles de question & corrigés ---------------- */
function qShell(qid, num, txt, ptsLabel){
  return html(`<div class="q" id="q-${qid}">
    <div class="q-h"><span class="q-num">${num}</span><div class="q-txt">${txt}</div>
      <div class="q-side"><span class="pts-mini">${ptsLabel}</span><span class="st att">⏳ à faire</span></div></div>
    <div class="q-b"></div></div>`);
}
function vrow(qid){
  return html(`<div class="vrow"><button class="btn" data-v="${qid}">Vérifier</button><span class="fb mu"></span></div>`);
}
function corr(inner){
  return html(`<details class="corr"><summary>💡 Corrigé détaillé</summary><div class="cb">${inner}</div></details>`);
}
function fillTable(qid, field, rows, wide){
  const t = html(`<table class="fill-table ans"><thead><tr><th>Sommet</th><th>Ta réponse</th><th class="mu">attendu ?</th></tr></thead><tbody></tbody></table>`);
  const tb = $("tbody", t);
  if(!S.rep[qid]) S.rep[qid] = {};
  if(!S.rep[qid][field]) S.rep[qid][field] = {};
  for(const s of ORD6){
    const tr = html(`<tr><td><b>${s}</b></td><td><input type="text" class="${wide?"wide":""}" data-s="${s}" placeholder="ex. : a, c" spellcheck="false"></td><td class="ver mu"></td></tr>`);
    $("input", tr).value = (S.rep[qid][field][s] || "");
    $("input", tr).addEventListener("input", e => { S.rep[qid][field][s] = e.target.value; save(); });
    tb.appendChild(tr);
  }
  return t;
}
function mountTexte(qid, num, txt, corrHtml, extra, mono){
  const sh = qShell(qid, num, txt, fmtPts(PTS[qid]) + " pt");
  const b = $(".q-b", sh);
  if(extra) b.appendChild(extra);
  const ta = html(`<textarea class="${mono?"mono":""}" id="ta-${qid}" spellcheck="false" placeholder="Écris ta réponse ici (phrase rédigée ou code Python)…"></textarea>`);
  ta.value = (S.rep[qid] && S.rep[qid].v) || "";
  ta.addEventListener("input", () => { (S.rep[qid] = S.rep[qid]||{}).v = ta.value; save(); });
  b.appendChild(ta);
  b.appendChild(vrow(qid));
  b.appendChild(corr(corrHtml));
  return sh;
}
function statTable(pairs, head1, head2){
  return `<table class="fill-table"><thead><tr><th>${head1}</th><th>${head2}</th></tr></thead><tbody>
    ${pairs.map(([k,v]) => `<tr><td><b>${k}</b></td><td class="mono">${v}</td></tr>`).join("")}</tbody></table>`;
}
function statMatrix(m, ord, title){
  return `<div>${title||""}<table class="fill-table"><thead><tr><th></th>${ord.map(c=>`<th>${c}</th>`).join("")}</tr></thead><tbody>
    ${m.map((r,i)=>`<tr><td><b>${ord[i]}</b></td>${r.map(v=>`<td>${v}</td>`).join("")}</tr>`).join("")}
  </tbody></table></div>`;
}

/* ---------------- assemblage des exercices ---------------- */
const CORR_P = {
  p1:`<p><b>Parcours en profondeur récursif</b> : on marque et on affiche un sommet <b>dès l’entrée</b> dedans, puis on part récursivement vers son premier voisin non visité (ordre alphabétique). Depuis <b>b</b> : premier voisin d → son voisin e → son voisin a → ses voisins b (visité) puis c → on remonte, et enfin f depuis b. Ordre : <b>b, d, e, a, c, f</b>.</p>`,
  p2:`<p>Même algorithme depuis <b>e</b> : e → a → b → d (d n’a que e comme voisin, déjà visité → on remonte) → f (voisin de b restant) → puis retour vers a : c. Ordre : <b>e, a, b, d, f, c</b>.</p>`,
  p3:`<p><b>Parcours en largeur (FILE)</b> : on marque <b>dès l’enfilement</b>. On défile b (affiché) et on enfile d, e, f. Puis on défile d (rien de nouveau), puis e → on enfile a, puis f, puis a → on enfile c. La file explore « couche par couche ». Ordre : <b>b, d, e, f, a, c</b>.</p>`,
  p4:`<p><b>DFS avec une PILE</b> : on empile tous les voisins non visités dans l’ordre alphabétique… donc ils ressortent en ordre <b>inverse</b> ! b affiché → pile [d,e,f] → on dépile f (affiché) → on empile e → on dépile e (affiché) → on empile a → a (affiché) → c … Ordre : <b>b, f, e, a, c, d</b>.</p>`,
  p5:`<p>FILE depuis a : on défile a, on enfile z ; on défile z → on enfile e, n ; on défile e → on enfile g ; on défile n → on enfile f, k (g déjà découvert) ; on défile g → on enfile d ; puis f, k, d → b. Ordre : <b>a, z, e, n, g, f, k, d, b</b>.</p>`,
  p6:`<p>PILE depuis d : d affiché, on empile b, g ; on dépile g (affiché) → on empile e, n ; on dépile n (affiché) → on empile e, f, k, z ; on dépile z (affiché) → on empile a, e ; on dépile e (affiché) ; e déjà visité (rejeté) ; a, k, f affichés ; e, f rejetés ; b affiché. Ordre : <b>d, g, n, z, e, a, k, f, b</b>.</p>`,
};
const RETENIR_B = `<div class="retenir">🧠 <b>À retenir — trois structures, trois comportements :</b><br>
  • <b>parcours_1</b> (récursif) marque <i>à l’entrée</i> → il descend à fond avant de revenir (profondeur) ;<br>
  • <b>parcours_2</b> (file, FIFO) explore <i>couche par couche</i> → parcours en largeur ;<br>
  • <b>parcours_3</b> (pile, LIFO) marque <i>au dépilement</i> → comme le récursif, mais les voisins ressortent en ordre inverse.<br>
  L’ordre d’affichage dépend donc du <b>moment du marquage</b> et de la <b>structure utilisée</b>.</div>`;

function exoHead(n, titre, mu){
  return `<div class="exo-h"><div class="exo-n">${n}</div><div><h2>${titre}</h2><div class="mu">${mu}</div></div>
    <div class="exo-pts"><span class="badge-pts">${TOTALS[n]} points</span><span class="exo-score" id="exoScore${n}">0 / ${TOTALS[n]} pt</span></div></div>`;
}

function buildExo1(){
  const sec = html(`<section class="exo" id="ex1">${exoHead(1,"Graphes : tableaux, matrices et parcours","Partie A · structures de graphes — Partie B · les trois parcours")}<div class="exo-body"></div></section>`);
  const b = $(".exo-body", sec);
  b.appendChild(html(`<div class="partie">Partie A</div><p>On considère le <b>graphe orienté G</b> ci-dessous.</p>`));
  const g1 = html(`<div class="gwrap"></div>`);
  g1.appendChild(drawGraph(SPECS.G).svg);
  g1.appendChild(html(`<p class="gcap">Graphe G (orienté) — le même que celui de l’énoncé du devoir.</p>`));
  b.appendChild(g1);

  /* 1a — successeurs */
  const shA = qShell("1a","1a.",`Donner le tableau des <b>successeurs</b> de chaque sommet de G.<br><small class="mu">Lettres séparées par des virgules — l’ordre n’a pas d’importance.</small>`,"0,5 pt");
  $(".q-b", shA).appendChild(fillTable("1a","succ"));
  $(".q-b", shA).appendChild(vrow("1a"));
  $(".q-b", shA).appendChild(corr(`<h4>Tableau des successeurs</h4>
    ${statTable(ORD6.map(s=>[s, EXPECT.succ[s].join(", ")||"—"]),"Sommet","Successeurs")}
    <p>Un <b>successeur</b> est un sommet atteint par une flèche qui <b>sort</b> du sommet : les flèches partant de <b>a</b> vont vers b, c et e.</p>
    <div class="retenir">🧠 <b>Astuce :</b> la i<sup>e</sup> ligne de la matrice d’adjacence contient exactement les successeurs du i<sup>e</sup> sommet.</div>`));
  PAINTERS["1a"] = () => paintFill("1a","succ", EXPECT.succ);
  b.appendChild(shA);

  /* 1b — prédécesseurs */
  const shB = qShell("1b","1b.",`Donner le tableau des <b>prédécesseurs</b> de chaque sommet de G.`,"0,5 pt");
  $(".q-b", shB).appendChild(fillTable("1b","pred"));
  $(".q-b", shB).appendChild(vrow("1b"));
  $(".q-b", shB).appendChild(corr(`<h4>Tableau des prédécesseurs</h4>
    ${statTable(ORD6.map(s=>[s, EXPECT.pred[s].join(", ")||"—"]),"Sommet","Prédécesseurs")}
    <p>Un <b>prédécesseur</b> est un sommet d’où part une flèche qui <b>entre</b> : par exemple, une seule flèche entre dans <b>a</b>, celle qui vient de <b>e</b>.</p>`));
  PAINTERS["1b"] = () => paintFill("1b","pred", EXPECT.pred);
  b.appendChild(shB);

  /* 1c — matrice de G */
  const shC = qShell("1c","1c.",`Donner la <b>matrice d’adjacence</b> de G (sommets ordonnés alphabétiquement).<br><small class="mu">💡 Ligne = origine de la flèche, colonne = extrémité. Clique une case pour basculer 0 ↔ 1.</small>`,"1 pt");
  const bC = $(".q-b", shC);
  mountMatrix(bC, "1c", MAT_G, "La diagonale reste à 0 : le graphe G n’a pas de boucle.");
  bC.appendChild(vrow("1c"));
  bC.appendChild(corr(`<h4>Matrice d’adjacence de G</h4>${statMatrix(MAT_G, ORD6)}
    <p>Ligne <b>a</b> : b, c et e sont successeurs → 1 en colonnes b, c, e. Ligne <b>e</b> : un seul successeur, a.</p>
    <div class="retenir">🧠 <b>Auto-vérification :</b> la somme des 1 de la matrice doit être égale au nombre d’arêtes de G, ici <b>10</b>.</div>`));
  b.appendChild(shC);

  /* 1d — graphe non orienté de la matrice M */
  const shD = qShell("1d","2.",`Représenter le graphe <b>non orienté</b> de sommets {a, b, c, d, e} (ordonnés alphabétiquement) défini par la matrice d’adjacence M ci-dessous.`,"1 pt");
  const bD = $(".q-b", shD);
  bD.appendChild(html(`<p>M =</p>${statMatrix(M_Q2, SOM5)}`));
  mountEdges(bD);
  bD.appendChild(vrow("1d"));
  bD.appendChild(corr(`<h4>Les arêtes attendues</h4>
    <p>M est <b>symétrique</b> (M[i][j] = M[j][i]) → le graphe est bien non orienté. On lit les 1 : a–b, a–c, a–e, b–d, c–e (5 arêtes).</p>
    <p class="mono">a–b · a–c · a–e · b–d · c–e</p>
    <div class="retenir">🧠 Dans une matrice <b>non orientée</b>, chaque arête donne deux 1 symétriques ; ici 10 cases à 1 pour 5 arêtes.</div>`));
  b.appendChild(shD);

  /* 1e — matrice du tableau des successeurs */
  const shE = qShell("1e","3.",`Donner la <b>matrice d’adjacence</b> du graphe orienté défini par le tableau des successeurs ci-dessous.`,"1 pt");
  const bE = $(".q-b", shE);
  bE.appendChild(html(statTable(ORD6.map(s=>[s, ADJ3[s].join(", ")]),"Sommets","Successeurs")));
  mountMatrix(bE, "1e", MAT_Q3, "Même méthode que la question 1c — attention, ce n’est pas le même graphe que G !");
  bE.appendChild(vrow("1e"));
  bE.appendChild(corr(`<h4>Matrice attendue</h4>${statMatrix(MAT_Q3, ORD6)}
    <p>Exemple : la ligne du sommet <b>c</b> contient 1 en a, e et f car ses successeurs sont a, e, f.</p>`));
  b.appendChild(shE);

  /* Partie B */
  b.appendChild(html(`<div class="partie">Partie B — les trois parcours</div>
    <p><b>G</b> désigne le graphe de la question 1. Le graphe <b>L</b> est défini par la représentation ci-dessous.</p>`));
  const g2 = html(`<div class="gwrap"></div>`);
  g2.appendChild(drawGraph(SPECS.L).svg);
  g2.appendChild(html(`<p class="gcap">Graphe L (non orienté) — la constellation du Lupus.</p>`));
  b.appendChild(g2);
  b.appendChild(html(`<p class="mu" style="font-style:italic">Les étoiles de la constellation du Lupus sont habituellement désignées avec des lettres grecques, mais on va éviter les erreurs liées à l’ordre alphabétique sur les lettres grecques&nbsp;!</p>`));
  b.appendChild(html(`<details class="corr" open><summary>📖 Les trois algorithmes de l’énoncé</summary><div class="cb">
    <pre class="code"><b>k</b> parcours_1(G, s, visités):
    ajouter s à visités            <b class="c"># marque à l’entrée</b>
    afficher_sommet(s)
    pour v dans voisins(s):        <b class="c"># voisins par ordre alphabétique</b>
        si v n’est pas dans visités :
            parcours_1(G, v, visités)</pre>
    <pre class="code"><b>k</b> parcours_2(G, s):
    f = file_vide() ; enfiler(f, s) ; découverts = {s}   <b class="c"># marque à l’enfilement</b>
    tant que f n’est pas vide :
        s = défiler(f) ; afficher_sommet(s)
        pour v dans voisins(s):
            si v n’est pas dans découverts :
                ajouter v à découverts ; enfiler(f, v)</pre>
    <pre class="code"><b>k</b> parcours_3(G, s):
    p = pile_vide() ; empiler(p, s) ; visités = {}
    tant que p n’est pas vide :
        s = depiler(p)
        si s n’est pas déjà visité :   <b class="c"># marque au dépilement</b>
            afficher_sommet(s) ; ajouter s à visités
            pour v dans voisins(s):
                si v n’est pas dans visités : empiler(p, v)</pre>
    <p class="mu">La boucle « pour v dans voisins(s) » parcourt les voisins dans l’ordre alphabétique.</p>
  </div></details>`));
  const simHolder = html(`<div></div>`);
  b.appendChild(simHolder);
  SIMREF = mountSimulateur(simHolder);
  PARCOURS_CFG.forEach((cfg, idx) => {
    const sh = qShell(cfg.key, "•", `<code class="mono"><b>${cfg.label}</b></code> — dans quel ordre s’affichent les sommets&nbsp;?`,"⅓ pt");
    $(".q-b", sh).appendChild(html(`<div class="pw-holder pw"></div>`));
    $(".q-b", sh).appendChild(corr(CORR_P[cfg.key]));
    b.appendChild(sh);
    mountParcours(cfg, idx, sh);
  });
  const cmpHolder = html(`<div></div>`);
  b.appendChild(cmpHolder);
  mountCompare(cmpHolder);
  b.appendChild(html(RETENIR_B));
  return sec;
}

function paintFill(qid, field, expect){
  const q = document.getElementById("q-"+qid);
  $$(".fill-table.ans tbody tr", q).forEach(tr => {
    const s = $("input", tr).dataset.s;
    const u = parseLettres(S.rep[qid][field][s], ORD6);
    const e = expect[s];
    const ok = u.length===e.length && e.every(x=>u.includes(x));
    $("input", tr).classList.toggle("ok", ok);
    $("input", tr).classList.toggle("ko", !ok);
    $(".ver", tr).textContent = ok ? "✓" : `attendu : ${e.join(", ")||"—"}`;
    $(".ver", tr).className = "ver " + (ok ? "ok" : "ko");
  });
}

const CORR_EX2 = {
  a:`<h4>Le détail du calcul</h4><table class="fill-table"><thead><tr><th>Tronçon</th><th>Poids</th><th>Cumul</th></tr></thead><tbody>
     <tr><td class="mono">A → D</td><td>110</td><td>110</td></tr>
     <tr><td class="mono">D → F</td><td>300</td><td>410</td></tr>
     <tr><td class="mono">F → E</td><td>220</td><td>630</td></tr>
     <tr><td class="mono">E → H</td><td>220</td><td>850</td></tr>
     <tr><td class="mono">H → I</td><td>140</td><td><b>990</b></td></tr></tbody></table>
     <p>La longueur d’un chemin = <b>somme des poids</b> de ses arêtes : 110+300+220+220+140 = <b>990</b>.</p>`,
  b:`<h4>Deux implémentations acceptées</h4>
     <p><b>1. Matrice d’adjacence pondérée</b> — coefficient ligne i, colonne j = distance entre i et j s’ils sont voisins, 0 sinon (sommets ordonnés alphabétiquement) :</p>
     ${statMatrix([[0,180,140,110,0,0,0,0,0],[180,0,80,0,160,210,0,0,0],[140,80,0,0,230,0,0,0,0]].map((r,i)=>r), ["A","B","C"].map(c=>c), "extrait (3 premières lignes) :")}
     <p><b>2. Liste d’arêtes</b> — chaque arête est un triplet (sommet1, sommet2, poids) : (A, B, 180), (A, C, 140), (A, D, 110)…</p>
     <div class="retenir">🧠 Pour un graphe <b>peu dense</b> (peu d’arêtes), la liste d’arêtes ou le dictionnaire de dictionnaires économisent de la mémoire ; la matrice coûte n² cases quoi qu’il arrive.</div>`,
  c:`<h4>Le code complété</h4><pre class="code">def longueur_chemin(reseau, chemin):
    precedent = <b class="s">chemin[0]</b>
    longueur = 0
    for i in range(1, len(chemin)):
        longueur += <b class="s">reseau[precedent][chemin[i]]</b>
        precedent = <b class="s">chemin[i]</b>
    return longueur</pre>
    <p>Chaque étape ajoute le poids de l’arête entre le sommet <i>précédent</i> et le sommet courant, puis on avance.</p>`,
  d:`<h4>Une version correcte</h4><pre class="code">def parcours(G, depart, arrive, lst_chemins, chemin=None):
    if chemin == None:
        chemin = [depart]
    <b class="s">if depart == arrive:</b>
        <b class="s">lst_chemins.append((longueur_chemin(reseau, chemin), chemin))</b>
    for sommet in voisins(G, depart):
        if sommet not in chemin:
            parcours(G, sommet, arrive, lst_chemins, chemin + [sommet])</pre>
    <p>Avant d’explorer les voisins : si on est arrivé, on <b>ajoute le couple (longueur, chemin)</b> à la liste. On explore ensuite récursivement avec <code>chemin + [sommet]</code> (une <b>nouvelle liste</b> à chaque appel — c’est ce qui permet le retour arrière).</p>`,
  e:`<h4>Une version correcte</h4><pre class="code">def chemin_plus_court(G, depart, arrive):
    lst_chemins = []
    parcours(G, depart, arrive, lst_chemins)
    return <b class="s">min(lst_chemins)</b></pre>
    <p><code>min</code> compare d’abord le premier élément des couples, donc la <b>longueur</b> : elle renvoie le chemin le plus court avec sa longueur. Pour aller de A à I, elle renvoie <code>(680, ['A','B','E','G','I'])</code>.</p>
    <div class="retenir">🧠 Cette méthode énumère <b>tous</b> les chemins simples (force brute) : correcte mais coûteuse. Il existe des algorithmes plus efficaces (Dijkstra), hors programme.</div>`,
};

function buildExo2(){
  const sec = html(`<section class="exo" id="ex2">${exoHead(2,"Réseau routier pondéré","Chemins, longueurs, plus court chemin")}<div class="exo-body"></div></section>`);
  const b = $(".exo-body", sec);
  b.appendChild(html(`<p>Le graphe ci-dessous représente un <b>réseau routier</b> : les poids sont des distances.</p>`));
  const g = html(`<div class="gwrap"></div>`);
  g.appendChild(drawGraph(SPECS.R).svg);
  g.appendChild(html(`<p class="gcap">Réseau routier pondéré (9 villes, 15 routes).</p>`));
  b.appendChild(g);

  /* 2a */
  const shA = qShell("2a","1.",`Quelle est la <b>longueur du chemin</b> A-D-F-E-H-I ?<br><small class="mu">Regarde les poids sur le dessin, puis vérifie avec l’animation.</small>`,"1 pt");
  const bA = $(".q-b", shA);
  bA.appendChild(html(`<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
      <input type="text" inputmode="numeric" id="in-2a" placeholder="ex. : 990" style="width:130px"> <span class="mu">km</span>
      <button class="sec2" id="demo2a">▶ Animer ce chemin</button></div>`));
  const demoWrap = html(`<div class="gwrap" style="margin-top:8px"></div>`);
  const apiD = drawGraph(SPECS.R);
  demoWrap.appendChild(apiD.svg);
  const narrD = html(`<p class="pw-note">Appuie sur ▶ : chaque arête s’allume et le compteur s’incrémente.</p>`);
  const outD = html(`<div class="pout"></div>`);
  demoWrap.appendChild(narrD); demoWrap.appendChild(outD);
  bA.appendChild(demoWrap);
  $("#in-2a", bA).value = (S.rep["2a"] && S.rep["2a"].v) || "";
  $("#in-2a", bA).addEventListener("input", e => { (S.rep["2a"] = S.rep["2a"]||{}).v = e.target.value; save(); });
  $("#demo2a", bA).addEventListener("click", () => walkPath(apiD, EXPECT.chemEx2, { narr:narrD, out:outD }));
  bA.appendChild(vrow("2a"));
  bA.appendChild(corr(CORR_EX2.a));
  b.appendChild(shA);

  /* 2b */
  const shB = qShell("2b","2.",`Décrire <b>une autre implémentation possible</b> de ce graphe pondéré.`,"1 pt");
  const bB = $(".q-b", shB);
  const opts = [
    ["m1",`Une <b>matrice d’adjacence pondérée</b> : coefficient ligne i, colonne j = distance si i et j sont voisins, 0 sinon (sommets ordonnés alphabétiquement).`],
    ["m2",`Une <b>liste (tableau) d’arêtes</b> : chaque arête = couple de sommets + poids, ex. (A, B, 180).`],
    ["m3",`Une <b>file de priorité</b> triée par distance depuis A.`],
    ["m4",`Un <b>dictionnaire des prédécesseurs</b> de chaque sommet.`],
  ];
  (S.rep["2b"] = S.rep["2b"] || { v:"" });
  for(const [val, lab] of opts){
    const row = html(`<label style="display:flex;gap:9px;align-items:flex-start;margin:7px 0;cursor:pointer">
      <input type="radio" name="r2b" value="${val}" style="margin-top:4px"> <span>${lab}</span></label>`);
    $("input", row).checked = S.rep["2b"].v === val;
    $("input", row).addEventListener("change", () => { S.rep["2b"].v = val; save(); });
    bB.appendChild(row);
  }
  bB.appendChild(vrow("2b"));
  bB.appendChild(corr(CORR_EX2.b));
  b.appendChild(shB);

  /* 2c — trous */
  const shC = qShell("2c","3.",`Compléter la fonction <code class="mono">longueur_chemin</code> qui calcule la longueur d’un chemin donné sous forme de liste de sommets, par exemple <code class="mono">chemin = ['A', 'D', 'F', 'E', 'H', 'I']</code>.`,"1 pt");
  const bC = $(".q-b", shC);
  (S.rep["2c"] = S.rep["2c"] || { b:["","",""] });
  const pre = html(`<pre class="code">def longueur_chemin(reseau, chemin):
    precedent = <input class="blank" id="cb0" style="width:150px" spellcheck="false" autocomplete="off">
    longueur = 0
    for i in range(1, len(chemin)):
        longueur += <input class="blank" id="cb1" style="width:300px" spellcheck="false" autocomplete="off">
        precedent = <input class="blank" id="cb2" style="width:130px" spellcheck="false" autocomplete="off">
    return longueur</pre>`);
  [0,1,2].forEach(i => {
    const inp = $("#cb"+i, pre);
    inp.value = (S.rep["2c"].b[i] || "");
    inp.addEventListener("input", () => { S.rep["2c"].b[i] = inp.value; save(); });
  });
  bC.appendChild(pre);
  bC.appendChild(vrow("2c"));
  bC.appendChild(corr(CORR_EX2.c));
  PAINTERS["2c"] = (res) => { (res.info ? res.info.okB : [false,false,false]).forEach((ok,i) => {
    const inp = $("#cb"+i); if(!inp) return;
    inp.classList.toggle("ok", ok); inp.classList.toggle("ko", !ok);
  }); };
  b.appendChild(shC);

  /* 2d */
  const extraD = html(`<div><pre class="code">def voisins(G, s):
    return list(G[s].keys())

def parcours(G, depart, arrive, chemin=None):
    if chemin==None:
        chemin = [depart]
    for sommet in voisins(G, depart):
        if sommet not in chemin:
            parcours(G, sommet, arrive, chemin + [sommet])</pre>
    <p style="margin:6px 0 4px">Écris ta <b>nouvelle version</b> de <code class="mono">parcours</code> :</p></div>`);
  b.appendChild(mountTexte("2d","4.",`Écrire une autre version de cette fonction d’entête <code class="mono">def parcours(G, depart, arrive, lst_chemins, chemin=None)</code> qui rajoute dans la liste <code class="mono">lst_chemins</code> tous les <b>couples (longueur, chemin)</b> des chemins allant de <code class="mono">depart</code> à <code class="mono">arrive</code>.`, CORR_EX2.d, extraD, true));

  /* 2e */
  b.appendChild(mountTexte("2e","5.",`Écrire une fonction d’entête <code class="mono">def chemin_plus_court(G, depart, arrive)</code> renvoyant le <b>chemin le plus court</b> du départ à l’arrivée ainsi que sa longueur. On pourra utiliser les fonctions intégrées à Python.`, CORR_EX2.e, null, true));

  /* défi bonus */
  mountDefi(b);
  return sec;
}

function buildExo3(){
  const sec = html(`<section class="exo" id="ex3">${exoHead(3,"Calculabilité et problème de l’arrêt","Ce qu’aucun ordinateur ne pourra jamais faire")}<div class="exo-body"></div></section>`);
  const b = $(".exo-body", sec);

  /* 3a */
  const shA = qShell("3a","1.",`On considère la fonction qui, à tout <b>graphe pondéré fini</b>, associe la <b>longueur maximale</b> d’un chemin du graphe passant au plus une fois par chaque sommet. Cette fonction est-elle <b>calculable</b> ? Justifier.`,"1 pt");
  const bA = $(".q-b", shA);
  (S.rep["3a"] = S.rep["3a"] || { c:"", j:"" });
  const rg = html(`<div style="display:flex;gap:14px;flex-wrap:wrap;margin:4px 0 8px">
     <label style="cursor:pointer"><input type="radio" name="r3a" value="oui"> ✅ Calculable</label>
     <label style="cursor:pointer"><input type="radio" name="r3a" value="non"> ❌ Non calculable</label></div>`);
  $$("input", rg).forEach(r => { r.checked = S.rep["3a"].c === r.value; r.addEventListener("change", () => { S.rep["3a"].c = r.value; save(); }); });
  bA.appendChild(rg);
  const ta = html(`<textarea spellcheck="false" placeholder="Ta justification (une à deux phrases suffisent)…"></textarea>`);
  ta.value = S.rep["3a"].j || "";
  ta.addEventListener("input", () => { S.rep["3a"].j = ta.value; save(); });
  bA.appendChild(ta);
  bA.appendChild(vrow("3a"));
  bA.appendChild(corr(`<p><b>Oui, elle est calculable.</b> Un chemin passant au plus une fois par chaque sommet est un <b>chemin simple</b> : il y a un <b>nombre fini</b> de tels chemins (au plus n! pour un graphe à n sommets). On peut donc les énumérer, calculer la longueur de chacun, et prendre le maximum : l’algorithme se termine toujours.</p>
    <div class="retenir">🧠 <b>Calculable</b> = il existe un algorithme qui donne la réponse en un temps fini pour toute entrée. « Fini mais énorme » reste calculable !</div>`));
  b.appendChild(shA);

  /* 3b */
  b.appendChild(mountTexte("3b","2.",`Qu’est-ce qu’un <b>problème indécidable</b>&nbsp;?`,`<p>C’est un <b>problème de décision</b> pour lequel il n’existe <b>aucun algorithme</b> qui, pour <b>toute entrée</b>, réponde par <b>oui ou par non</b> à la question posée en un temps fini.</p>
   <div class="retenir">🧠 Bien distinguer : <b>problème de décision</b> (réponse oui/non) · <b>décidable</b> (un algorithme répond toujours) · <b>indécidable</b> (aucun algorithme ne répond toujours). Attention : « on n’a pas encore trouvé l’algorithme » ≠ indécidable ; on démontre que <i>aucun</i> n’existe.</div>`));

  /* 3c */
  b.appendChild(mountTexte("3c","3.",`Qu’est-ce que le <b>problème de l’arrêt</b>&nbsp;?`,`<p>Étant donné un <b>programme P</b> et une <b>entrée x</b>, décider si P <b>s’arrête</b> sur x (ou si le programme boucle indéfiniment). Alan Turing a démontré en <b>1936</b> que ce problème est <b>indécidable</b> : aucun algorithme ne le résout pour tout couple (P, x).</p>`));

  /* 3d */
  const flowHolder = html(`<div style="margin:6px 0 10px"></div>`);
  mountFlow(flowHolder);
  b.appendChild(mountTexte("3d","4.",`En s’appuyant sur la fonction <code class="mono">contradiction</code> ci-dessous, <b>montrer que le problème de l’arrêt est indécidable</b>. On expliquera en quoi consiste la fonction <code class="mono">halt</code>.<br><small class="mu">Simulation du raisonnement ci-dessus, puis rédige ta démonstration.</small>
    <pre class="code" style="margin-top:8px">def contradiction(P: str):
    if halt(P, P):
        while True:
            print("Le code boucle")
    else:
        print("Le code s’arrête")</pre>`,
    `<h4>Démonstration attendue</h4>
     <p>On <b>suppose</b> qu’il existe <code>halt(P, x)</code> qui renvoie True si le programme P s’arrête sur l’entrée x, False sinon.</p>
     <p>On appelle <code>contradiction</code> <b>sur son propre code</b> : <code>contradiction(contradiction)</code>.</p>
     <p>• Si cet appel <b>s’arrête</b>, alors <code>halt(P, P)</code> renvoyait True → on entre dans <code>while True</code> : boucle infinie. Contradiction.</p>
     <p>• Si cet appel <b>ne s’arrête pas</b>, alors <code>halt(P, P)</code> renvoyait False → le code exécute print et s’arrête. Contradiction.</p>
     <p>Dans les deux cas halt se trompe : elle ne peut pas exister → <b>le problème de l’arrêt est indécidable</b>.</p>
     <div class="retenir">🧠 Ce raisonnement « par l’absurde » s’appelle l’<b>argument diagonal</b> — c’est le même esprit que la preuve de Gödel et le théorème de Rice.</div>`,
    flowHolder));
  return sec;
}

function buildExo4(){
  const sec = html(`<section class="exo" id="ex4">${exoHead(4,"Chiffrement et Kid-RSA","Symétrique, asymétrique, HTTPS")}<div class="exo-body"></div></section>`);
  const b = $(".exo-body", sec);

  /* 4a */
  const shA = qShell("4a","1a.",`Expliquer les différences entre <b>chiffrement symétrique</b> et <b>chiffrement asymétrique</b>, et citer un algorithme de chaque sorte.`,"1 pt");
  const bA = $(".q-b", shA);
  (S.rep["4a"] = S.rep["4a"] || { sp:"", sa:"", ap:"", aa:"" });
  bA.appendChild(html(`<table class="fill-table"><thead><tr><th></th><th>Principe (une phrase)</th><th>Exemple d’algorithme</th></tr></thead><tbody>
      <tr><td><b>Symétrique</b></td><td><input type="text" data-f="sp" class="wide" placeholder="ex. : …"></td><td><input type="text" data-f="sa" placeholder="ex. : …"></td></tr>
      <tr><td><b>Asymétrique</b></td><td><input type="text" data-f="ap" class="wide" placeholder="ex. : …"></td><td><input type="text" data-f="aa" placeholder="ex. : …"></td></tr>
    </tbody></table>`));
  $$("input", bA).forEach(inp => { inp.value = S.rep["4a"][inp.dataset.f] || "";
    inp.addEventListener("input", () => { S.rep["4a"][inp.dataset.f] = inp.value; save(); }); });
  bA.appendChild(vrow("4a"));
  bA.appendChild(corr(`<h4>Corrigé</h4>
    <p><b>Symétrique</b> : Alice et Bob utilisent la <b>même clé</b> pour chiffrer et déchiffrer — il faut la partager secrètement au préalable. Exemples : <b>AES</b>, <b>DES</b>.</p>
    <p><b>Asymétrique</b> : une <b>clé publique</b> (tout le monde peut chiffrer) et une <b>clé privée</b> (seul le détenteur déchiffre). Exemple : <b>RSA</b> (ou courbes elliptiques).</p>
    <div class="retenir">🧠 L’asymétrique résout le problème de la <b>distribution des clés</b>, mais il est plus lent : en pratique, on combine les deux — c’est exactement HTTPS (question suivante).</div>`));
  b.appendChild(shA);

  /* 4b */
  const shB = qShell("4b","1b.",`Décrire les échanges permettant de <b>sécuriser une communication HTTPS</b> — remets les 5 étapes dans l’ordre.`,"1 pt");
  mountHttps($(".q-b", shB));
  $(".q-b", shB).appendChild(vrow("4b"));
  $(".q-b", shB).appendChild(corr(`<h4>Les échanges HTTPS</h4><ol class="flowsteps" style="margin:4px 0 0;padding-left:22px">
    ${EXPECT.https.map(s=>`<li>${s}</li>`).join("")}</ol>
    <div class="retenir">🧠 Schéma d’or : <b>asymétrique pour échanger un secret</b>, <b>symétrique pour la suite</b> (rapide). La CA garantit que la clé publique appartient bien au serveur.</div>`));
  b.appendChild(shB);

  /* 4c */
  const shC = qShell("4c","2a.",`Kid-RSA (algorithme pédagogique de Neal Koblitz). On prend a = 12, b = 16, a₁ = 7, b₁ = 20. Déterminer la <b>clé publique</b> et la <b>clé privée</b>.<br><small class="mu">Rappels : M = a × b⁻¹ ; e = a₁ × M + a ; d = b₁ × M + b ; n = (e × d − 1) / M.</small>`,"1 pt");
  const bC = $(".q-b", shC);
  (S.rep["4c"] = S.rep["4c"] || { M:"", e:"", d:"", n:"" });
  bC.appendChild(html(`<div style="display:flex;gap:12px;flex-wrap:wrap">
    ${["M","e","d","n"].map(k=>`<label><b class="mono">${k}</b> = <input type="text" inputmode="numeric" data-k="${k}" style="width:110px" autocomplete="off"></label>`).join("")}</div>`));
  $$("input", bC).forEach(inp => { inp.value = S.rep["4c"][inp.dataset.k] || "";
    inp.addEventListener("input", () => { S.rep["4c"][inp.dataset.k] = inp.value; save(); }); });
  bC.appendChild(html(`<div class="reveal-holder"></div>`));
  mountReveal($(".reveal-holder", bC), [
    "M = a × b⁻¹ = 12 × 16⁻¹ = 191",
    "e = a₁ × M + a = 7 × 191 + 12 = 1349",
    "d = b₁ × M + b = 20 × 191 + 16 = 3836",
    "n = (e × d − 1) / M = (1349 × 3836 − 1) / 191 = 27 093",
    "🔑 clé publique = (n, e) = (27 093, 1349) · clé privée = d = 3836",
  ]);
  bC.appendChild(vrow("4c"));
  bC.appendChild(corr(`<p><b>M = 191</b>, <b>e = 1349</b>, <b>d = 3836</b>, <b>n = 27 093</b>.</p>
    <p>La <b>clé publique</b> d’Alice est <code>(n, e) = (27 093, 1349)</code> et sa <b>clé privée</b> est <code>d = 3836</code>.</p>`));
  PAINTERS["4c"] = (res) => { (res.info ? res.info.ok : []).forEach(x => {
    const inp = $(`input[data-k="${x.k}"]`, bC); if(!inp) return;
    inp.classList.toggle("ok", x.ok); inp.classList.toggle("ko", !x.ok);
  }); };
  b.appendChild(shC);

  /* 4d */
  const shD = qShell("4d","2b.",`Coder le message <b>P = 18 245</b>.<br><small class="mu">Rappel : C est le reste de la division euclidienne de e × P par n.</small>`,"0,5 pt");
  const bD = $(".q-b", shD);
  bD.appendChild(html(`<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><label><b class="mono">C</b> = <input type="text" inputmode="numeric" id="in-4d" style="width:130px" autocomplete="off"></label></div>`));
  $("#in-4d", bD).value = (S.rep["4d"] && S.rep["4d"].v) || "";
  $("#in-4d", bD).addEventListener("input", e => { (S.rep["4d"] = S.rep["4d"]||{}).v = e.target.value; save(); });
  bD.appendChild(html(`<div class="reveal-holder"></div>`));
  mountReveal($(".reveal-holder", bD), [
    "e × P = 1349 × 18 245 = 24 612 505",
    "24 612 505 = 27 093 × 908 + 12 061",
    "🔒 message codé : C = 12 061",
  ]);
  bD.appendChild(vrow("4d"));
  bD.appendChild(corr(`<p><code>e × P = 1349 × 18 245 = 24 612 505</code> et <code>24 612 505 = 27 093 × 908 + 12 061</code> → <b>C = 12 061</b>.</p>`));
  PAINTERS["4d"] = () => { const i = $("#in-4d");
    i.classList.toggle("ok", parseNum(i.value)===EXPECT.kid.C); i.classList.toggle("ko", parseNum(i.value)!==EXPECT.kid.C); };
  b.appendChild(shD);

  /* 4e */
  const shE = qShell("4e","2c.",`Décoder le message <b>C = 4 664</b>.<br><small class="mu">Rappel : P est le reste de la division euclidienne de C × d par n.</small>`,"0,5 pt");
  const bE = $(".q-b", shE);
  bE.appendChild(html(`<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><label><b class="mono">P</b> = <input type="text" inputmode="numeric" id="in-4e" style="width:130px" autocomplete="off"></label></div>`));
  $("#in-4e", bE).value = (S.rep["4e"] && S.rep["4e"].v) || "";
  $("#in-4e", bE).addEventListener("input", e => { (S.rep["4e"] = S.rep["4e"]||{}).v = e.target.value; save(); });
  bE.appendChild(html(`<div class="reveal-holder"></div>`));
  mountReveal($(".reveal-holder", bE), [
    "C × d = 4 664 × 3 836 = 17 891 104",
    "17 891 104 = 27 093 × 660 + 9 724",
    "🔓 message décodé : P = 9 724",
  ]);
  bE.appendChild(vrow("4e"));
  bE.appendChild(corr(`<p><code>C × d = 4 664 × 3 836 = 17 891 104</code> et <code>17 891 104 = 27 093 × 660 + 9 724</code> → <b>P = 9 724</b>.</p>
    <div class="retenir">🧠 Alice chiffre avec la clé publique (e, n), Bob déchiffre avec la privée d. Ici les calculs sont exacts car e × d ≡ 1 (mod M) par construction.</div>`));
  PAINTERS["4e"] = () => { const i = $("#in-4e");
    i.classList.toggle("ok", parseNum(i.value)===EXPECT.kid.P); i.classList.toggle("ko", parseNum(i.value)!==EXPECT.kid.P); };
  b.appendChild(shE);
  return sec;
}

/* ---------------- bilan ---------------- */
function buildRecap(){
  const sec = html(`<section id="recap"><div class="rh">
      <div class="big" id="recapTot">0<i style="font-size:1rem;color:var(--mu);font-style:normal">/20</i></div>
      <div><h2 style="margin:0">Bilan</h2><p class="mu" id="recapMsg" style="margin:2px 0">Réponds aux questions puis « ✅ Tout vérifier ».</p></div>
      <div style="margin-left:auto;display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn" id="btnErr">🔍 Revoir mes erreurs</button>
        <button class="sec2" id="btnPrint">🖨 Imprimer</button>
      </div></div>
    <div class="rb"><div class="rebars" id="rebars"></div>
      <p class="mu" id="recapInfo"></p></div></section>`);
  return sec;
}
const NB_TOT = 20;
function paintRecap(tot, exoSum, faites){
  const el = $("#recapTot"); if(!el) return;
  el.innerHTML = `${fmtPts(tot)}<i style="font-size:1rem;color:var(--mu);font-style:normal">/20</i>`;
  const msg = tot >= 16 ? "🏆 Excellente maîtrise — prêt pour le bac !"
    : tot >= 12 ? "👍 Solide ! Revois les points marqués 🟡 pour verrouiller."
    : tot >= 8 ? "📈 En bonne route : ouvre les corrigés des questions rouges et relance les animations."
    : faites ? "💪 Persévère : les corrigés détaillés et les animations pas à pas sont là pour ça."
    : "Réponds aux questions puis appuie sur « ✅ Tout vérifier ».";
  $("#recapMsg").textContent = msg;
  $("#rebars").innerHTML = [1,2,3,4].map(ex => {
    const ratio = exoSum[ex] / TOTALS[ex];
    const col = ratio >= .8 ? "var(--ok)" : ratio >= .4 ? "var(--warn)" : "var(--bad)";
    return `<div class="rebar"><b><span>${EXO_TITRE[ex].replace(/^Exercice [0-9] — /,"")}</span><span>${fmtPts(exoSum[ex])}/${TOTALS[ex]}</span></b>
      <div class="rail2"><i style="width:${(ratio*100).toFixed(0)}%;background:${col}"></i></div></div>`;
  }).join("");
  $("#recapInfo").textContent = `${faites} / ${NB_QUESTIONS} réponses vérifiées · sauvegarde automatique dans ce navigateur`;
}

/* ---------------- démarrage ---------------- */
function paintBadge(qid){
  const res = corriger(qid, S.rep[qid]);
  const q = document.getElementById("q-"+qid);
  if(q){
    const st = $(".st", q);
    st.className = "st " + (res.klass==="vide" ? "att" : res.klass);
    st.textContent = badgeTxt(res);
    const fb = $(".fb", q); if(fb && res.msg){ fb.textContent = res.msg; fb.className = "fb " + res.klass; }
  }
  return res;
}
function boot(){
  load();
  const main = $("#main");
  main.appendChild(buildExo1());
  main.appendChild(buildExo2());
  main.appendChild(buildExo3());
  main.appendChild(buildExo4());
  main.appendChild(buildRecap());
  /* boutons globaux */
  $("#btnAll").addEventListener("click", () => {
    let tot = 0;
    for(const qid of Object.keys(PTS)) tot += gradeAndPaint(qid, "all").pts;
    document.getElementById("recap").scrollIntoView({ behavior:"smooth", block:"start" });
    if(tot >= 14) confetti();
    toast(`Bilan : ${fmtPts(tot)} / 20 ${tot>=14?"🏆":"— ouvre les corrigés pour progresser"}`);
  });
  $("#btnReveal").addEventListener("click", () => {
    $$("details.corr").forEach(d => d.open = true);
    toast("👁 Tous les corrigés sont affichés — le score ne compte plus comme une épreuve !"); 
  });
  $("#btnReset").addEventListener("click", () => {
    if(confirm("Effacer toutes tes réponses et ton score ?")){ localStorage.removeItem(CLE); location.reload(); }
  });
  $("#btnPrint").addEventListener("click", () => window.print());
  const btnZip = $("#btnZip");
  if(btnZip && window.DS7_STANDALONE){
    /* dans la version hors ligne du dossier, la page EST le téléchargement */
    btnZip.addEventListener("click", e => {
      e.preventDefault();
      toast("💾 Cette page EST le dossier : garde-la (Ctrl+S / ⌘S) — tout fonctionne hors ligne.");
    });
  }
  $("#btnErr").addEventListener("click", () => {
    const bad = Object.keys(PTS).find(qid => S.score[qid] && (S.score[qid].klass==="ko" || S.score[qid].klass==="mid"));
    const el = bad ? document.getElementById("q-"+bad) : null;
    if(el) el.scrollIntoView({ behavior:"smooth", block:"center" }); else toast("Aucune erreur détectée — fais d’abord « Tout vérifier » !");
  });
  /* boutons "Vérifier" délégués */
  document.addEventListener("click", e => {
    const t = e.target.closest("[data-v]");
    if(t) gradeAndPaint(t.dataset.v);
  });
  /* restauration des badges (sans rejouer les animations) */
  for(const qid of Object.keys(PTS)){ if(S.score[qid]) paintBadge(qid); }
  updateTotals();
  /* apparition des sections */
  if(typeof IntersectionObserver !== "undefined"){
    const io = new IntersectionObserver(es => es.forEach(x => { if(x.isIntersecting){ x.target.classList.add("in"); io.unobserve(x.target); } }), { threshold:.05 });
    $$(".exo").forEach(el => io.observe(el));
  } else {
    $$(".exo").forEach(el => el.classList.add("in"));
  }
  /* décor du héros */
  const hb = $("#heroBg");
  hb.setAttribute("viewBox", "0 0 1000 320");
  hb.setAttribute("width", "100%"); hb.setAttribute("height", "100%");
  for(let i=0;i<16;i++){
    const c = svgEl("circle",{ r: 6+Math.random()*16, cx: Math.random()*1000, cy: Math.random()*320 });
    c.style.animationDelay = (-Math.random()*9)+"s";
    hb.appendChild(c);
  }
  for(let i=0;i<14;i++){
    const a = hb.children[Math.floor(Math.random()*16)], b2 = hb.children[Math.floor(Math.random()*16)];
    hb.appendChild(svgEl("line",{ x1:a.getAttribute("cx"), y1:a.getAttribute("cy"), x2:b2.getAttribute("cx"), y2:b2.getAttribute("cy") }));
  }
}
boot();
})(); }
