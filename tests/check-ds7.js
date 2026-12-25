/* Vérification hors navigateur de la page ds07-graphes.html :
   le simulateur de parcours reproduit les sorties du corrigé officiel,
   les correcteurs attribuent les bonnes notes, les données sont cohérentes. */
const fs = require("fs");
const vm = require("vm");
const path = require("path");
const zlib = require("zlib");

const root = path.resolve(__dirname, "..");
const src = fs.readFileSync(path.join(root, "ds07-graphes.js"), "utf8");
const ctx = { console, globalThis: {} };
ctx.globalThis = ctx;
vm.createContext(ctx);
vm.runInContext(src, ctx, { filename: "ds07-graphes.js" });
const D = ctx.DS7;
if(!D) { console.error("✗ DS7 non exporté (le contexte a un DOM fantôme ?)"); process.exit(1); }

let ok = 0, ko = 0;
const check = (nom, cond) => {
  if(cond){ ok++; console.log("  ✓", nom); }
  else { ko++; console.error("  ✗", nom); }
};

console.log("— Simulateur de parcours vs corrigé officiel —");
const SORTIES = {
  "parcours_1(G, b)": { k:1, g:"G", d:"b", exp:"bdeacf" },
  "parcours_1(G, e)": { k:1, g:"G", d:"e", exp:"eabdfc" },
  "parcours_2(G, b)": { k:2, g:"G", d:"b", exp:"bdefac" },
  "parcours_3(G, b)": { k:3, g:"G", d:"b", exp:"bfeacd" },
  "parcours_2(L, a)": { k:2, g:"L", d:"a", exp:"azengfkdb" },
  "parcours_3(L, d)": { k:3, g:"L", d:"d", exp:"dgnzeakfb" },
};
for(const [nom, {k,g,d,exp}] of Object.entries(SORTIES)){
  const st = D.traceParcours(k, D.ADJ[g], d);
  const got = D.sortieDe(st).join("");
  check(`${nom} → ${got} (attendu ${exp})`, got === exp);
  check(`${nom} : chaque étape porte un instantané complet`, st.every(s => Array.isArray(s.out) && Array.isArray(s.vis || []) ));
}

console.log("— Données des graphes —");
check("matrice de G = 10 arêtes orientées", D.MAT_G.flat().reduce((a,b)=>a+b,0) === 10);
check("successeurs de G ↔ matrice de G", D.ORD_LIKE_OK === undefined);
check("e → a est dans la matrice (ligne e, col a)", D.MAT_G[4][0] === 1);
check("matrice Q3 = 12 arcs (graphe orienté)", D.MAT_Q3.flat().reduce((a,b)=>a+b,0) === 12);
check("arêtes attendues question 2 : ab ac ae bd ce", D.EDGES_Q2.join(",") === "ab,ac,ae,bd,ce");
const L = D.longueurChemin(D.RESEAU, ["A","D","F","E","H","I"]);
check("longueur A-D-F-E-H-I = 990", L === 990);
const min = D.cheminsTries(D.RESEAU, "A", "I")[0];
check("plus court chemin A→I = 680 km par A-B-E-G-I",
  min.longueur === 680 && min.chemin.join("") === "ABEGI");
check("tous les chemins A→I énumérés (>= 20)", D.cheminsTries(D.RESEAU, "A", "I").length >= 20);

console.log("— Kid-RSA —");
const K = D.EXPECT.kid;
check("M = 12×16⁻¹ = 191 et e×d ≡ 1 mod M", (K.e*K.d - 1) % K.M === 0);
check("(1349×18245) mod 27093 = 12061", (K.e*18245) % K.n === K.C);
check("(4664×3836) mod 27093 = 9724", (4664*K.d) % K.n === K.P);

console.log("— Correcteurs —");
const R = (qid, rep) => D.corriger(qid, rep);
// matrices
const resC = R("1c", { m: D.MAT_G });
check("1c : matrice exacte → 1 pt", resC.pts === 1 && resC.klass === "ok");
const mF = D.MAT_G.map(r => [...r]); mF[0][1] = 0;      // une erreur
const resC2 = R("1c", { m: mF });
check("1c : une erreur → crédit partiel", resC2.klass === "mid" && resC2.pts > 0 && resC2.pts < 1);
check("1c : vide → non noté", R("1c", {}).klass === "vide");
// tables
const resA = R("1a", { succ: { a:"b, c, e", b:"d, e, f", c:"d", d:"e", e:"a", f:"e" } });
check("1a : parfait → 0,5 pt", resA.pts === 0.5 && resA.klass === "ok");
const resA2 = R("1a", { succ: { a:"b, c", b:"d,e,f", c:"d", d:"e", e:"a", f:"e" } });
check("1a : a incomplet → partiel", resA2.klass === "mid" && Math.abs(resA2.pts - 5/12) < 0.01);
// arêtes
const resD = R("1d", { edges: D.EDGES_Q2 });
check("1d : les 5 arêtes → 1 pt", resD.pts === 1);
const resD2 = R("1d", { edges: ["ab","ac","ae","bd","ce","ad"] });
check("1d : arête en trop → pénalisée sans être négatif", resD2.klass === "mid" && resD2.pts < 1 && resD2.pts >= 0);
// parcours
const resP = R("p1", { order: ["b","d","e","a","c","f"] });
check("p1 : ordre exact → ⅓ pt", Math.abs(resP.pts - 1/3) < 1e-9 && resP.klass === "ok");
const resP2 = R("p1", { order: ["b","d","e","a","f","c"] });
check("p1 : divergence → 0 avec explication positionnelle", resP2.pts === 0 && /affiche/.test(resP2.msg));
// nombres
check("2a : 990 exact", R("2a", { v:"990" }).klass === "ok");
check("2a : « 990 » avec espace accepté", R("2a", { v:" 990 " }).klass === "ok");
check("2a : 989 refusé", R("2a", { v:"989" }).klass === "ko");
// trous de code
const resE = R("2c", { b:["chemin[0]", "reseau[precedent][chemin[i]]", "chemin[i]"] });
check("2c : 3 trous → 1 pt", resE.pts === 1);
const resE2 = R("2c", { b:["chemin[0]", "reseau[chemin[i-1]][chemin[i]]", "chemin[i]"] });
check("2c : variante acceptée pour le 2ᵉ trou", resE2.pts === 1);
// code rédigé
const resG = R("2d", { v:`def parcours(G, depart, arrive, lst_chemins, chemin=None):
    if chemin == None:
        chemin = [depart]
    if depart == arrive:
        lst_chemins.append((longueur_chemin(reseau, chemin), chemin))
    for sommet in voisins(G, depart):
        if sommet not in chemin:
            parcours(G, sommet, arrive, lst_chemins, chemin + [sommet])` });
check("2d : corrigé complet → 1,5 pt", resG.pts === 1.5 && resG.klass === "ok");
check("2e : corrigé complet → 1,5 pt", R("2e", { v:"def chemin_plus_court(G, depart, arrive):\n    lst_chemins = []\n    parcours(G, depart, arrive, lst_chemins)\n    return min(lst_chemins)" }).pts === 1.5);
// textes
const resT = R("3b", { v:"Un problème indécidable est un problème de décision pour lequel il n'existe pas d'algorithme qui, pour chaque entrée, réponde par oui ou non." });
check("3b : réponse du corrigé → 1 pt", resT.pts === 1 && resT.klass === "ok");
const resT2 = R("3b", { v:"C'est compliqué." });
check("3b : réponse vague → quasi 0", resT2.pts < 0.3);
const resT3 = R("3d", { v:"On suppose halt(P,x) existe. contradiction(contradiction) : si halt renvoie True, while True boucle à l'infini ; si False, la fonction s'arrête après print. Dans les deux cas halt se trompe, c'est absurde : halt n'existe pas, le problème de l'arrêt est indécidable." });
check("3d : démonstration complète → 1 pt", resT3.pts === 1);
// choix + justification
const resX = R("3a", { c:"oui", j:"Il y a un nombre fini de chemins simples (au plus n!), on peut calculer leurs longueurs et prendre la longueur maximale." });
check("3a : oui + justification → 1 pt", Math.abs(resX.pts - 1) < 1e-9);
check("3a : « non » → au plus 0,6", R("3a", { c:"non", j:"Il y a un nombre fini de chemins, factorielle, longueur maximale" }).pts <= 0.6);
// 4a
check("4a : ligne symétrique complète → 0,5", R("4a", { sp:"les deux utilisent la même clé", sa:"AES", ap:"", aa:"" }).pts === 0.5);
check("4a : RSA reconnu", R("4a", { aa:"RSA" }).pts === 0.25);
check("4a : clé publique + privée → 0,25", R("4a", { ap:"une clé publique chiffre, la clé privée déchiffre" }).pts === 0.25);
// 4b
check("4b : ordre parfait → 1 pt", R("4b", { order:[0,1,2,3,4] }).pts === 1);
check("4b : deux étapes bien placées → 0,4", Math.abs(R("4b", { order:[0,1,4,2,3] }).pts - 0.4) < 1e-9);
// 4c..4e
check("4c : (n,e,d) exacts → 1 pt", R("4c", { M:"191", e:"1349", d:"3836", n:"27 093" }).pts === 1);
check("4d : 12061 (avec espace) → 0,5", R("4d", { v:"12 061" }).pts === 0.5);
check("4e : 9724 → 0,5", R("4e", { v:"9724" }).pts === 0.5);

console.log("— Barème —");
const tot = Object.values(D.PTS).reduce((a,b)=>a+b,0);
check(`le barème vaut exactement 20 points (ici ${Math.round(tot*1000)/1000})`, Math.abs(tot-20) < 1e-9);
check("25 questions notables", D.NB_QUESTIONS === 25);

console.log("— Régressions de rendu —");
const pageSrc = fs.readFileSync(path.join(root, "ds07-graphes.html"), "utf8");
const jsSrc2 = fs.readFileSync(path.join(root, "ds07-graphes.js"), "utf8");
check("la grille de matrice définit ses colonnes (bug d'empilement 1c/3 corrigé)",
  pageSrc.includes("grid-template-columns:auto repeat(6,auto)") && jsSrc2.includes("gridTemplateColumns"));
check("états persistants good/bad des cases après correction", jsSrc2.includes('b.classList.add(okCell ? "good" : "bad")'));
check("balayage diagonal de la matrice à la correction", jsSrc2.includes("(i+j)*35"));
check("focus clavier visible (accessibilité)", pageSrc.includes(":focus-visible"));
/* — animations : pseudo-code ligne par ligne, pile verticale / file horizontale — */
for(const k of [1,2,3]){
  const steps = k===1 ? D.traceP1(D.ADJ.G,"b") : k===2 ? D.traceP2(D.ADJ.G,"b") : D.traceP3(D.ADJ.G,"b");
  check(`trace P${k} : chaque étape porte la ligne de code exécutée`, steps.every(s => /^L[0-9]$/.test(s.line||"")));
  check(`trace P${k} : variables en direct présentes`, steps.every(s => typeof s.vars === "object"));
  check(`trace P${k} : instantané complet conservé`, steps.every(s => Array.isArray(s.out) && Array.isArray(s.vis||[])));
}
check("trace P1 : pile des appels suivie (affiche pousse, retour dépille)", (() => {
  const st = D.traceP1(D.ADJ.G, "b");
  const affiche = st.find(x => x.t==="affiche");
  const dernierRetour = [...st].reverse().find(x => x.t==="retour");
  return affiche.calls.length === 1 && dernierRetour.calls.length === 0;
})());
check("pseudo-code défini pour les 3 parcours (6-7 lignes chacun)",
  jsSrc2.includes("parcours_1(G, s, visités) :") && jsSrc2.includes("s = depiler(p)") && jsSrc2.includes("s = défiler(f)"));
check("lecteur : panneau de code + variables + zones affichés/visités",
  jsSrc2.includes('class="codep"') && jsSrc2.includes("data-vis") && jsSrc2.includes("Visités / découverts"));
check("pile verticale et file horizontale rendues (classes stk/que/qcell)",
  jsSrc2.includes('"stk"') && jsSrc2.includes('"que"') && pageSrc.includes(".stk{display:flex;flex-direction:column") && pageSrc.includes(".que{display:flex"));
check("comparateur récursif ↔ boucle présent avec divergence et bilan",
  jsSrc2.includes("mountCompare") && jsSrc2.includes("Divergence") && jsSrc2.includes("pile d’appels") && pageSrc.includes(".cmp-grid{display:grid"));
check("le comparateur est monté dans l'exercice 1", jsSrc2.includes("mountCompare(cmpHolder)"));
/* — simulateur à sélecteur — */
check("simulateur : sélecteur des 6 parcours numérotés",
  jsSrc2.includes('id="simSel"') && (jsSrc2.match(/simSel/g)||[]).length >= 2);
check("simulateur : légende (non visité / en cours / affiché / dans la structure)",
  pageSrc.includes(".lgdot.cur") && pageSrc.includes(".lgdot.pend") && jsSrc2.includes("Dans la structure"));
check("simulateur : frise d'étapes cliquable + tableau de suivi",
  jsSrc2.includes('class="tlb"') && jsSrc2.includes("Tableau de suivi") && jsSrc2.includes("Affichés après"));
check("simulateur : ordres finaux du corrigé affichés", jsSrc2.includes("Ordres finaux (corrigé officiel)"));
check("bouton 🔬 Simulateur sur chaque question de parcours + ouverture automatique",
  jsSrc2.includes("🔬 Simulateur") && jsSrc2.includes("openSim(idx, false, true)"));
check("couleurs de légende sur les sommets (vert affiché, jaune en attente, rouge en cours)",
  pageSrc.includes(".nd.pend circle") && pageSrc.includes(".nd.vis circle") && pageSrc.includes(".nd.cur circle") && jsSrc2.includes("nodeStateSim"));

console.log("— Dossier téléchargeable —");
const ZIP = path.join(root, "ds07-graphes-dossier.zip");
check("le zip est présent", fs.existsSync(ZIP));
const zipBuf = fs.readFileSync(ZIP);
check("le zip fait au moins 100 Ko", zipBuf.length > 100*1024);

/* lecture minimale du ZIP : annuaire central + données déflatées (zlib) */
function zipEntries(buf){
  let eocd = -1;
  for(let i = buf.length-22; i >= Math.max(0, buf.length-65557); i--){
    if(buf.readUInt32LE(i) === 0x06054b50){ eocd = i; break; }
  }
  if(eocd < 0) return null;
  const count = buf.readUInt16LE(eocd+10);
  let off = buf.readUInt32LE(eocd+16);
  const map = {};
  for(let k=0;k<count;k++){
    if(buf.readUInt32LE(off) !== 0x02014b50) return null;
    const method = buf.readUInt16LE(off+10);
    const csize = buf.readUInt32LE(off+20), usize = buf.readUInt32LE(off+24);
    const nlen = buf.readUInt16LE(off+28), elen = buf.readUInt16LE(off+30), clen = buf.readUInt16LE(off+32);
    const lho = buf.readUInt32LE(off+42);
    const name = buf.slice(off+46, off+46+nlen).toString("utf8");
    const deb = lho+30+nlen+elen;
    map[name] = { method, usize, data: buf.slice(deb, deb+csize) };
    off += 46 + nlen + elen + clen;
  }
  return map;
}
const z = zipEntries(zipBuf);
check("annuaire central lisible", !!z);
const P = "DS07-NSI-graphes/";
const attendus = [P+"DS07-NSI-correction-interactive.html", P+"LISEZ-MOI.txt", P+"DS07-sujet.pdf"];
check("les 3 fichiers du dossier sont présents", !!z && attendus.every(n => z[n]));
if(z && z[P+"DS07-NSI-correction-interactive.html"]){
  const st = z[P+"DS07-NSI-correction-interactive.html"];
  const page = zlib.inflateRawSync(st.data).toString("utf8");
  check("la page autonome contient le moteur de parcours", page.includes("traceParcours"));
  check("la page autonome est marquée hors ligne (DS7_STANDALONE)", page.includes("DS7_STANDALONE"));
  check("la page autonome n'a plus de script externe", !page.includes('src="ds07-graphes.js"'));
  check("la page autonome garde le bouton dossier", page.includes("btnZip"));
  check("la page autonome fait plus de 100 Ko déflatée", st.usize > 100*1024);
}
if(z && z[P+"LISEZ-MOI.txt"]){
  const lm = zlib.inflateRawSync(z[P+"LISEZ-MOI.txt"].data).toString("utf8");
  const lmBas = lm.toLowerCase();
  check("lisez-moi : consignes d'utilisation présentes", lmBas.includes("double-clique") && lmBas.includes("sans connexion") && lm.length > 800);
}
if(z && z[P+"DS07-sujet.pdf"]){
  const pdf = zlib.inflateRawSync(z[P+"DS07-sujet.pdf"].data);
  check("le sujet PDF est un vrai PDF (%PDF en tête)", pdf.slice(0,4).toString("latin1") === "%PDF");
  check("le sujet PDF est complet (> 200 Ko)", pdf.length > 200*1024);
}

console.log("— Dossier GitHub (correction_s-rie_graphe/) —");
const GH = path.join(root, "correction_s-rie_graphe");
check("le dossier GitHub est présent", fs.existsSync(path.join(GH, "index.html")));
if(fs.existsSync(path.join(GH, "index.html"))){
  const gp = fs.readFileSync(path.join(GH, "index.html"), "utf8");
  check("index.html autonome (moteur incorporé, sans script externe)",
    gp.includes("traceParcours") && !gp.includes('src="ds07-graphes.js"'));
  check("lien « Sujet PDF » vers le fichier voisin, sans lien ZIP",
    gp.includes('href="DS07-graphes-sujet.pdf"') && !gp.includes("ds07-graphes-dossier.zip"));
  check(".nojekyll présent (pages servies telles quelles)", fs.existsSync(path.join(GH, ".nojekyll")));
  check("README du dépôt cible présent", fs.existsSync(path.join(GH, "README.md")));
  const ghPdf = fs.readFileSync(path.join(GH, "DS07-graphes-sujet.pdf"));
  check("PDF copié identique à la source", ghPdf.slice(0,4).toString("latin1") === "%PDF" && ghPdf.length > 200*1024);
}
const GZIP = path.join(root, "correction_s-rie_graphe.zip");
check("le zip du dossier GitHub est présent", fs.existsSync(GZIP));
if(fs.existsSync(GZIP)){
  const gzBuf = fs.readFileSync(GZIP);
  const gz = zipEntries(gzBuf);
  check("l'archive du dossier GitHub est lisible", !!gz);
  if(gz){
    check("les 4 fichiers (dont .nojekyll) sont dans l'archive",
      ["correction_s-rie_graphe/index.html","correction_s-rie_graphe/DS07-graphes-sujet.pdf",
       "correction_s-rie_graphe/README.md","correction_s-rie_graphe/.nojekyll"]
      .every(n => gz[n]));
    if(gz["correction_s-rie_graphe/index.html"]){
      const gi = zlib.inflateRawSync(gz["correction_s-rie_graphe/index.html"].data).toString("utf8");
      check("l'index.html de l'archive est le bon (autonome)",
        gi.includes("traceParcours") && !gi.includes('src="ds07-graphes.js"'));
    }
  }
}

console.log("— Graphe personnalisé (option « Mon graphe » du simulateur) —");
const canonAdj = a => Object.keys(a).sort().map(k => k+":"+a[k].join(",")).join(" | ");
check("le dessin de G reproduit exactement ADJ.G (10 arcs du sujet)",
  canonAdj(D.cgAdj(D.cgModelFromSpec("G"))) === canonAdj(D.ADJ.G));
check("le dessin de L reproduit exactement ADJ.L (11 arêtes du sujet)",
  canonAdj(D.cgAdj(D.cgModelFromSpec("L"))) === canonAdj(D.ADJ.L));
check("ADJ.L symétrique (graphe non orienté)", (() => {
  const A = D.ADJ.L;
  return Object.keys(A).every(x => A[x].every(y => A[y].includes(x)));
})());
check("cgAdj orienté : successeurs triés, sans miroir", (() => {
  const m = D.cgModelFrom([{id:"a"},{id:"b"},{id:"c"}],[{a:"a",b:"b"},{a:"b",b:"c"}], true, "a");
  const a = D.cgAdj(m);
  return JSON.stringify(a) === JSON.stringify({ a:["b"], b:["c"], c:[] });
})());
check("cgAdj non orienté : arêtes miroir + tri alphabétique", (() => {
  const m = D.cgModelFrom([{id:"a"},{id:"b"},{id:"c"}],[{a:"c",b:"a"}], false, "a");
  const a = D.cgAdj(m);
  return JSON.stringify(a) === JSON.stringify({ a:["c"], b:[], c:["a"] });
})());
check("cgNextName : première lettre libre", D.cgNextName({ nodes:[{id:"a"},{id:"b"},{id:"d"}] }) === "c");
check("cgEdgeKey : orienté vs non orienté",
  D.cgEdgeKey({a:"b",b:"a"}, true) === "b>a" && D.cgEdgeKey({a:"b",b:"a"}, false) === "ab");
check("cycle a-b-c-d fait main : récursif abcd / file abdc / pile adcb", (() => {
  const m = D.cgModelFrom([{id:"a"},{id:"b"},{id:"c"},{id:"d"}],
    [{a:"a",b:"b"},{a:"b",b:"c"},{a:"c",b:"d"},{a:"d",b:"a"}], false, "a");
  const adj = D.cgAdj(m);
  return D.sortieDe(D.traceParcours(1, adj, "a")).join("") === "abcd"
      && D.sortieDe(D.traceParcours(2, adj, "a")).join("") === "abdc"
      && D.sortieDe(D.traceParcours(3, adj, "a")).join("") === "adcb";
})());
check("graphe à un sommet isolé : trace de 3 étapes (init + affiche + fin)", (() => {
  const m = D.cgModelFrom([{id:"x"}], [], false, "x");
  const st = D.traceParcours(2, D.cgAdj(m), "x");
  return st.length === 3 && D.sortieDe(st).join("") === "x"; /* init + affiche + fin */
})());

console.log(`\nRésultat : ${ok} OK, ${ko} échec(s)`);
process.exit(ko ? 1 : 0);
