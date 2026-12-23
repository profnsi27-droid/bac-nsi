/* ============================================================
   Correcteur automatique — sujets importés par l'enseignant
   ------------------------------------------------------------
   Rôle :
     · côté enseignant : importer un sujet (PDF ou texte collé) + son
       corrigé (PDF, texte, archive ZIP), puis publier le sujet corrigé
       pour que les élèves le retrouvent dans leur espace et le composent
       en 3 h 30 avec surveillance anti-triche ;
     · côté élève : retrouver les sujets de sa classe, composer, être
       corrigé (corrigé fourni, sinon agent IA), télécharger un dossier
       HTML autonome (sujet, copie, note, corrigé, rapport de surveillance).

   Découpage des questions : texte `Question 1 — …` / `1.` / `1)`, ou
   barème `1. (2 points)`. Corrigé : mêmes numéros ; pour les PDF, le
   texte est extrait par pdf.js quand il est disponible.

   Correction :
     1. corrigé fourni → même moteur que le bac blanc (mots-clés,
        synonymes, valeurs numériques, crédit partiel) ;
     2. pas de corrigé → clé d'agent IA compatible OpenAI configurée par
        l'élève (Groq, OpenRouter, Mistral, Ollama), appelée directement ;
        côté serveur (serve.py /api/corrige) la clé reste côté serveur ;
        sans clé : correction indicative locale + corrigé à valider.
   ============================================================ */

/* ---------- extraits de PDF lus par pdf.js (script classique) ---------- */
var EV_PDFTXT = window.EV_PDFTXT || [];
var EV_PDFRES = window.EV_PDFRES || [];

const EVAL = (() => {
  const CLE_SUJETS = "bacnsi_sujets_importes";
  const CLE_SESSION = "bacnsi_epreuve_v1";
  const CLE_CLE_IA = "bacnsi_ia_cle";
  const CLE_MODELE = "bacnsi_ia_modele";
  const CLE_ENDPOINT = "bacnsi_ia_endpoint";
  const DUREE = 3 * 3600 + 30 * 60;                       // 3 h 30
  const MODELES_GRATUITS = [
    { id: "llama-3.3-70b-versatile", nom: "Groq — Llama 3.3 70B (gratuit)", endpoint: "https://api.groq.com/openai/v1/chat/completions" },
    { id: "llama-3.1-8b-instant", nom: "Groq — Llama 3.1 8B instant (gratuit)", endpoint: "https://api.groq.com/openai/v1/chat/completions" },
    { id: "meta-llama/llama-3.3-70b-instruct:free", nom: "OpenRouter — Llama 3.3 70B free", endpoint: "https://openrouter.ai/api/v1/chat/completions" },
    { id: "mistral-small-latest", nom: "Mistral — Small", endpoint: "https://api.mistral.ai/v1/chat/completions" },
    { id: "llama3.1", nom: "Ollama local — llama3.1", endpoint: "http://localhost:11434/v1/chat/completions" },
  ];
  const S = {
    vue: "eleve", modeImport: "libre", sujets: [], sujet: null, copie: null,
    reponses: {}, incidents: [], minuteur: null, selection: null,
    rapport: null, chargement: "", message: "", fichiers: {},
  };

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const A = (s) => document.getElementById(s);
  const $ = (s, r) => { try { return (r || document).querySelector(s); } catch (e) { return null; } };
  /* valeur actuelle d'un champ (pour ne pas perdre la saisie pendant un re-rendu) */
  const val = (id, def) => { const el = A(id); return el && el.value != null && el.value !== "" ? el.value : def; };
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const uid = () => "s" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const nb = (n) => String(Math.round(n * 100) / 100).replace(".", ",");
  const lienFiable = (u) => /^(https?:|data:|blob:)/i.test(String(u || ""));

  /* ---------------- stockage ---------------- */
  function lire(cle, def) {
    try { const v = JSON.parse(localStorage.getItem(cle)); return v == null ? def : v; } catch (e) { return def; }
  }
  function ecrire(cle, v) { try { localStorage.setItem(cle, JSON.stringify(v)); } catch (e) {} }

  function chargerSujets() {
    let locaux = lire(CLE_SUJETS, []);
    if (!Array.isArray(locaux)) locaux = [];
    S.sujets = locaux;
    // synchronisation avec la base du site (si l'enseignant a publié en ligne)
    try {
      const enseignant = typeof T === "function" && T();
      Promise.resolve(enseignant ? sb.from("sujets_examens").select("*").eq("publie", true) : { data: [] }).then((r) => {
        const distants = (r && r.data) || [];
        if (!distants.length) return;
        const fusion = [...locaux];
        distants.forEach((d) => {
          const i = fusion.findIndex((x) => x.id === d.id);
          let contenu = d.contenu || {};
          if (typeof contenu === "string") { try { contenu = JSON.parse(contenu); } catch (_) { contenu = {}; } }
          // Le contenu distant est la version publique nettoyée, prioritaire sur
          // toute copie locale pouvant contenir l'ancien corrigé.
          const objet = { ...(i >= 0 ? fusion[i] : {}), ...d, ...contenu, id: d.id, avec_corrige: false, source_base: true };
          if (i >= 0) fusion[i] = objet; else fusion.push(objet);
        });
        S.sujets = fusion;
        afficher();
      }, () => {});
    } catch (e) {}
  }

  /* ---------------- découpage d'un sujet ---------------- */
  const RX_ENTETE = /^\s*(?:exercice|partie)\s*(?:n\s*[°º]?\s*)?(\d{1,2})\b\s*(?:[-–—:.)]\s*)?(.*)$/i;
  const RX_Q = /^\s*(?:question\s*)?(?:n\s*[°º]\s*)?(\d{1,2})\s*[.)\-–—:]\s+(.*)$/i;
  const RX_QLIBRE = /^\s*question\s+(\d{1,2})\b\s*[-–—:.)]?\s*(.*)$/i;
  const RX_PTS = /(?:\()?\s*(\d+(?:[.,]\d+)?)\s*(?:pts?|points?)\s*(?:\))?/i;

  function pointsDe(txt) {
    const m = String(txt || "").match(RX_PTS);
    return m ? parseFloat(m[1].replace(",", ".")) || 0 : 0;
  }

  /* Découpe un sujet en questions. Trois écritures reconnues :
       « Question 1 — … », « 1. … », « 1) … », avec le barème (« (2 points) »)
       où l'on veut ; les en-têtes « Exercice 2 — … » ouvrent une nouvelle partie.
     Si aucun numéro n'est trouvé, chaque paragraphe séparé par une ligne vide
     devient une question (sujet sans numérotation). */
  function decouper(texte) {
    const lignes = String(texte || "").replace(/\r/g, "").split("\n");
    const qs = [];
    let ex = 1, courant = null;
    const pousser = () => {
      if (!courant) return;
      courant.text = courant.text.replace(/\n{2,}/g, "\n").trim();
      if (courant.text.replace(/\s/g, "").length > 2) qs.push(courant);
      courant = null;
    };
    lignes.forEach((l) => {
      const tr = l.trim();
      if (!tr) { if (courant) courant.text += "\n"; return; }
      const ent = tr.match(RX_ENTETE);
      if (ent && !RX_Q.test(tr)) {
        pousser(); ex = parseInt(ent[1], 10) || ex;
        return;
      }
      const m = tr.match(RX_Q) || tr.match(RX_QLIBRE);
      if (m && parseInt(m[1], 10) > 0 && String(m[2] || "").trim()) {
        pousser();
        const num = parseInt(m[1], 10);
        const reste = String(m[2] || "");
        courant = { id: "q" + (qs.length + 1), ex, num, titre: reste.replace(RX_PTS, "").replace(/\s+/g, " ").trim().slice(0, 120), text: reste.trim(), points: pointsDe(tr) };
        return;
      }
      if (courant) courant.text += (courant.text ? "\n" : "") + tr;
    });
    pousser();
    if (!qs.length) {
      String(texte || "").split(/\n\s*\n/).map((b) => b.trim()).filter((b) => b.length > 10).forEach((bloc, i) => {
        qs.push({ id: "q" + (i + 1), ex: 1, num: i + 1, titre: bloc.replace(/\s+/g, " ").slice(0, 120), text: bloc, points: pointsDe(bloc) });
      });
    }
    return qs;
  }

  /* Corrigé : blocs ordonnés « 1. … », « 2. … », « Question 3 : … », avec
     éventuellement des en-têtes « Exercice k ». */
  function decouperCorrige(texte) {
    const lignes = String(texte || "").replace(/\r/g, "").split("\n");
    const blocs = [];
    let ex = 1, courant = null;
    const pousser = () => {
      if (courant && courant.texte.trim()) { courant.texte = courant.texte.trim(); blocs.push(courant); }
      courant = null;
    };
    lignes.forEach((l) => {
      const tr = l.trim();
      const ent = tr && tr.match(RX_ENTETE);
      if (ent && !RX_Q.test(tr)) { pousser(); ex = parseInt(ent[1], 10) || ex; return; }
      const m = tr && (tr.match(/^\s*(?:corrig[ée]\s*)?(?:question\s*)?(?:n\s*[°º]\s*)?(\d{1,2})\s*[.)\-–—:]\s*(.*)$/i) || tr.match(RX_QLIBRE));
      if (m) { pousser(); courant = { ex, num: parseInt(m[1], 10), texte: String(m[2] || "") }; return; }
      if (courant) courant.texte += (courant.texte ? "\n" : "") + l;
    });
    pousser();
    return blocs;
  }

  /* Appariement corrigé → questions : par numéro quand ils sont uniques, sinon
     par ordre, sinon en suivant l'ordre du corrigé. */
  function apparier(qs, blocs) {
    const map = {};
    if (!blocs.length || !qs.length) return map;
    const numsQ = qs.map((q) => q.num), numsB = blocs.map((b) => b.num);
    const uniqueQ = new Set(numsQ).size === numsQ.length;
    const uniqueB = new Set(numsB).size === numsB.length;
    if (uniqueQ && uniqueB && blocs.every((b) => numsQ.includes(b.num))) {
      qs.forEach((q) => { const b = blocs.find((x) => x.num === q.num); if (b) map[q.id] = b.texte; });
      return map;
    }
    if (blocs.length === qs.length) { qs.forEach((q, i) => { map[q.id] = blocs[i].texte; }); return map; }
    let j = 0;
    qs.forEach((q) => { while (j < blocs.length && blocs[j].num !== q.num) j++; if (j < blocs.length) { map[q.id] = blocs[j].texte; j++; } });
    return map;
  }

  function motsCles(reponse) {
    const vus = new Set();
    const net = String(reponse || "")
      .replace(/```[\s\S]*?```/g, (bloc) => bloc.replace(/```\w*/g, " "))
      .replace(/[#*_`>]/g, " ")
      .toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const mots = net.match(/[a-z0-9_]{4,}/g) || [];
    const stop = new Set("avec dans pour plus sans sous entre elle nous vous leur meme aussi donc alors ainsi cela cette leur peut sont etre avoir fait faire tous tout mais comme dont quel quoi quand tres bien deux trois partie question reponse corrige exercice point points".split(" "));
    const out = [];
    mots.forEach((m) => { if (!stop.has(m) && !vus.has(m)) { vus.add(m); out.push(m); } });
    // expressions techniques (appels de fonction, noms à underscore, nombres)
    const tech = (String(reponse || "").match(/[A-Za-z_][A-Za-z0-9_]*\([^)]{0,40}\)|[a-z_]+_[a-z_]+|\b\d{2,}\b/g) || [])
      .map((x) => x.toLowerCase().replace(/\s+/g, " "));
    tech.forEach((x) => { if (!vus.has(x)) { vus.add(x); out.push(x); } });
    return out.slice(0, 10);
  }

  function genererSujet({ titre, matiere, classe, duree, texteSujet, texteCorrige, source, pdfSujet, pdfCorrige, dureeMin }) {
    const qs = decouper(texteSujet);
    if (!qs.length) throw new Error("Aucune question reconnue : numérotez les questions (« 1. », « 2) », « Question 3 — … ») ou collez le sujet avec une question par paragraphe.");
    const blocs = decouperCorrige(texteCorrige);
    const apparies = apparier(qs, blocs);
    let total = qs.reduce((n, q) => n + q.points, 0);
    const baremeFourni = total > 0;
    if (!baremeFourni) { total = 20; qs.forEach((q) => { q.points = Math.round((20 / qs.length) * 4) / 4; }); }
    qs.forEach((q, i) => {
      q.ex_num = q.ex;
      q.id = "q" + (i + 1);
      const rep = String(apparies[q.id] || "").trim();
      q.answer = rep;
      q.keywords = rep ? motsCles(rep) : [];
      q.groups = [];
      q.type = /```|def |select |from |print\(/i.test(rep + " " + q.text) ? "code" : "text";
      q.mode = /select |from |where |join /i.test(rep + " " + q.text) ? "sql" : /def |print\(|return /i.test(rep + " " + q.text) ? "python" : null;
    });
    return {
      id: uid(), titre: titre || "Sujet importé", matiere: matiere || "NSI",
      classe: classe || "", duree: dureeMin ? parseInt(dureeMin, 10) : 210,
      duree_label: duree || "3 h 30", source: source || "Sujet de l'enseignant",
      pdfSujet: pdfSujet || "", pdfCorrige: pdfCorrige || "",
      questions: qs, bareme_total: Math.round(total * 100) / 100,
      avec_corrige: qs.some((q) => q.answer), cree: new Date().toISOString(),
      corrige_texte: texteCorrige || "", mode_questions: baremeFourni ? "barème fourni" : "total réparti sur 20",
    };
  }

  /* ---------------- publication ---------------- */
  async function publier(sujet) {
    const locaux = lire(CLE_SUJETS, []).filter((s) => s.id !== sujet.id);
    locaux.push({ ...sujet, publie: true });
    ecrire(CLE_SUJETS, locaux);
    // dépôt local (serve.py) : les élèves du même poste/réseau le voient
    let depot = "";
    try {
      const r = await fetch("api/enregistre", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sujet }) });
      if (r.ok) { const j = await r.json(); depot = j.fichier || ""; }
    } catch (e) {}
    // base du site (Supabase) : pour retrouver le sujet sur GitHub Pages
    let enLigne = false, erreurBase = "";
    try {
      const sujetPublic = JSON.parse(JSON.stringify(sujet));
      // Le corrigé ne doit jamais être inclus dans la ligne lisible par les élèves.
      sujetPublic.questions = (sujetPublic.questions || []).map((q) => {
        const copie = { ...q };
        delete copie.answer;
        delete copie.keywords;
        delete copie.groups;
        return copie;
      });
      sujetPublic.avec_corrige = false;
      sujetPublic.corrige_texte = "";
      if (sujet.pdf_path) sujetPublic.pdf_path = sujet.pdf_path;
      const ligne = {
        id: sujet.id, titre: sujet.titre, matiere: sujet.matiere, classe: sujet.classe || null,
        duree: sujet.duree, code_acces: sujet.code_acces || null, contenu: sujetPublic, publie: true,
        avec_corrige: sujet.avec_corrige, cree: sujet.cree,
      };
      const r = await sb.from("sujets_examens").upsert(ligne, { onConflict: "id" });
      if (r.error) throw r.error;
      if (sujet.avec_corrige) {
        const secret = await sb.from("sujets_examens_corriges").upsert({
          sujet_id: sujet.id,
          contenu: { corrige_texte: sujet.corrige_texte || "", questions: (sujet.questions || []).map((q) => ({ id: q.id, answer: q.answer || "", keywords: q.keywords || [], groups: q.groups || [] })) },
        }, { onConflict: "sujet_id" });
        if (secret.error) throw secret.error;
      } else {
        const secret = await sb.from("sujets_examens_corriges").delete().eq("sujet_id", sujet.id);
        if (secret.error) throw secret.error;
      }
      enLigne = true;
    } catch (e) { erreurBase = e.message || String(e); }
    chargerSujets();
    S.vue = "eleve";
    const tableAbsente = /relation|does not exist|schema cache|not found|permission/i.test(erreurBase || "");
    S.message = `Sujet publié : ${sujet.titre} (${sujet.questions.length} questions). ` +
      (enLigne ? "Il est visible en ligne pour les élèves. "
        : tableAbsente ? "La base en ligne n'a pas encore de table pour les sujets importés : le sujet est disponible sur ce poste (et via le fichier .json exporté). "
        : `Publication en ligne indisponible${erreurBase ? " (" + erreurBase + ")" : ""}. `) +
      (depot ? `Enregistré dans ${depot}.` : "Conservé dans ce navigateur.");
    return { enLigne, depot, erreurBase };
  }

  function supprimer(id) {
    ecrire(CLE_SUJETS, lire(CLE_SUJETS, []).filter((s) => s.id !== id));
    chargerSujets();
  }

  /* ---------------- import de fichiers ---------------- */
  async function lireFichier(f, cible) {
    const nom = (f.name || "").toLowerCase();
    const txt = (t) => { S.fichiers[cible] = { nom: f.name, texte: String(t || "") }; afficher(); };
    if (/\.(txt|md|py|sql|csv|html?)$/.test(nom)) return txt(await f.text());
    if (/\.(zip)$/.test(nom)) {
      const zip = await importJSZip();
      if (!zip) throw new Error("Lecture des archives ZIP indisponible : décompressez le fichier et importez le texte.");
      const z = await zip.loadAsync(f);
      let tout = "";
      for (const n of Object.keys(z.files)) { if (!z.files[n].dir && /\.(txt|md|py|sql)$/i.test(n)) tout += "\n" + (await z.files[n].async("string")); }
      if (!tout.trim()) throw new Error("Aucun fichier texte dans l'archive (les formats .docx ne sont pas lus).");
      return txt(tout);
    }
    if (/\.pdf$/.test(nom)) {
      const brut = await f.arrayBuffer();
      const pages = await extrairePdf(brut, f.name);     // pdf.js si disponible
      const tout = (pages || []).map((p) => p.texte).join("\n");
      if (tout.trim()) { S.fichiers[cible] = { nom: f.name, texte: tout, binaire: brut }; afficher(); return; }
      S.fichiers[cible] = { nom: f.name, texte: "", binaire: brut };
      S.message = "PDF sans couche texte (scan) : le texte n'a pas pu être extrait. Copiez-collez le sujet, ou utilisez un PDF exporté depuis un traitement de texte.";
      afficher();
      return;
    }
    if (/\.docx?$/.test(nom)) throw new Error("Format Word non lu directement : exportez en PDF, ou copiez-collez le texte du sujet.");
    throw new Error("Format non reconnu : utilisez PDF, TXT, MD, PY, SQL ou ZIP.");
  }

  /* Charge pdf.js à la demande, y compris depuis l'espace élèves : l'import
     PDF ne dépend pas d'une visionneuse déjà ouverte. Le fichier reste local. */
  async function chargerPdfJs() {
    if (window.pdfjsLib && window.pdfjsLib.getDocument) return window.pdfjsLib;
    if (!window.EV_PDFJS_PROMISE) {
      window.EV_PDFJS_PROMISE = new Promise((resolve) => {
        const urls = [
          "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js",
          "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js",
        ];
        let i = 0;
        const essai = () => {
          if (window.pdfjsLib && window.pdfjsLib.getDocument) return resolve(window.pdfjsLib);
          if (i >= urls.length) return resolve(null);
          const sc = document.createElement("script");
          sc.src = urls[i++];
          sc.onload = () => {
            if (window.pdfjsLib && window.pdfjsLib.getDocument) {
              window.EV_PDFJS_WORKER = sc.src.replace("pdf.min.js", "pdf.worker.min.js");
              resolve(window.pdfjsLib);
            } else essai();
          };
          sc.onerror = essai;
          document.head.appendChild(sc);
        };
        essai();
        setTimeout(() => resolve(window.pdfjsLib || null), 12000);
      });
    }
    return window.EV_PDFJS_PROMISE;
  }
  async function extrairePdf(donnees, nom) {
    const res = (window.EV_PDFRES || []).find((r) => r && r.fichier === nom);
    if (res && res.pages) return res.pages;
    const pdfjs = await chargerPdfJs();
    if (!pdfjs || !pdfjs.getDocument) return [];
    try {
      if (pdfjs.GlobalWorkerOptions && window.EV_PDFJS_WORKER) pdfjs.GlobalWorkerOptions.workerSrc = window.EV_PDFJS_WORKER;
      const doc = await pdfjs.getDocument({ data: new Uint8Array(donnees) }).promise;
      const pages = [];
      for (let i = 1; i <= Math.min(doc.numPages, 40); i++) {
        const page = await doc.getPage(i);
        const contenu = await page.getTextContent();
        let texte = "", y = null;
        contenu.items.forEach((it) => {
          const yy = it.transform && it.transform[5];
          if (y !== null && Math.abs(yy - y) > 3) texte += "\n"; else if (texte && !/\s$/.test(texte)) texte += " ";
          texte += it.str; y = yy;
        });
        pages.push({ page: i, texte });
      }
      (window.EV_PDFTXT = window.EV_PDFTXT || []).push({ fichier: nom, pages });
      return pages;
    } catch (e) { return []; }
  }

  function importJSZip() {
    return new Promise((res) => {
      if (window.JSZip) return res(window.JSZip);
      const sc = document.createElement("script");
      sc.src = "https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js";
      sc.onload = () => res(window.JSZip || null);
      sc.onerror = () => res(null);
      document.head.appendChild(sc);
      setTimeout(() => res(window.JSZip || null), 4000);
    });
  }

  /* ---------------- dépôt et correction d'une copie ---------------- */
  function nouvelleCopie(sujet, eleve) {
    S.copie = {
      id: "c" + Date.now().toString(36), sujet: sujet.id, sujet_titre: sujet.titre,
      eleve: { nom: (eleve && eleve.nom) || "", prenom: (eleve && eleve.prenom) || "", classe: (eleve && eleve.classe) || sujet.classe || "" },
      debut: Date.now(), fin: null, restant: (sujet.duree || 210) * 60,
      reponses: {}, incidents: [], terminee: false, correction: null,
    };
    S.reponses = S.copie.reponses;
    S.incidents = S.copie.incidents;
    ecrire(CLE_SESSION, S.copie);
    return S.copie;
  }

  function reprendreCopie() {
    const c = lire(CLE_SESSION, null);
    if (!c || !c.sujet || c.terminee) return null;
    const sujet = S.sujets.find((s) => s.id === c.sujet);
    if (!sujet) return null;
    S.copie = c; S.reponses = c.reponses || {}; S.incidents = c.incidents || []; S.sujet = sujet;
    return c;
  }

  function incident(type, desc) {
    if (!S.copie || S.copie.terminee) return;
    S.incidents.push({ type, desc, heure: new Date().toLocaleTimeString("fr-FR") });
    S.copie.incidents = S.incidents;
    ecrire(CLE_SESSION, S.copie);
    const badge = A("ev-incidents");
    if (badge) { badge.textContent = S.incidents.length; badge.classList.add("on"); }
    alerte(`Surveillance : ${type}`);
  }

  let antiTriche = false;
  function brancherSurveillance(on) {
    if (antiTriche === on) return;
    antiTriche = on;
    if (on) {
      document.addEventListener("visibilitychange", evVis);
      window.addEventListener("blur", evBlur);
      document.addEventListener("contextmenu", evMenu);
      document.addEventListener("copy", evCopie);
      document.addEventListener("paste", evColle);
    } else {
      document.removeEventListener("visibilitychange", evVis);
      window.removeEventListener("blur", evBlur);
      document.removeEventListener("contextmenu", evMenu);
      document.removeEventListener("copy", evCopie);
      document.removeEventListener("paste", evColle);
    }
  }
  const evVis = () => { if (document.hidden) incident("Changement d'onglet", "L'élève a quitté la page d'examen"); };
  const evBlur = () => incident("Perte de focus", "Fenêtre inactive ou clic à l'extérieur");
  const evMenu = (e) => { e.preventDefault(); incident("Clic droit", "Menu contextuel bloqué pendant l'épreuve"); };
  const evCopie = (e) => { e.preventDefault(); incident("Copie", "Tentative de copie du sujet"); };
  const evColle = (e) => { e.preventDefault(); incident("Collage", "Tentative de collage dans la copie"); };

  function alerte(txt) {
    const z = A("ev-alerte");
    if (!z) return;
    z.innerHTML = `<b>⚠ ${esc(txt)}</b>`;
    z.classList.add("show");
    setTimeout(() => z.classList.remove("show"), 2600);
  }

  /* ---------------- moteur de correction ---------------- */
  function norme(s) {
    return " " + String(s || "")
      .toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[’'`´]/g, " ").replace(/[^a-z0-9]+/g, " ").replace(/\s+/g, " ").trim() + " ";
  }
  function trouveMot(cle, txt) {
    const k = norme(cle).trim();
    if (!k) return false;
    if (txt.includes(" " + k + " ")) return true;
    if (k.length >= 5 && !/[0-9]/.test(k)) {
      const r = k.slice(0, 5);
      return txt.split(" ").some((m) => m.length >= 5 && m.slice(0, 5) === r);
    }
    return false;
  }

  const VIDES = new Set("avec dans pour plus sans sous entre elle nous vous leur meme aussi donc alors ainsi cela cette leur peut sont etre avoir fait faire tous tout mais comme dont quel quoi quand tres bien deux trois partie question reponse corrige exercice point points cette etait sera donc".split(" "));

  /* corrigé fourni : couverture des notions attendues + précision de la réponse
     (fraction des mots de l'élève réellement présents dans le corrigé : une
     réponse vague ou hors sujet est ainsi pénalisée, une réponse courte mais
     juste reste valorisée). */
  function corrigerFourni(q, rep) {
    const brut = String(rep || "").trim();
    if (!brut) return { id: q.id, score: 0, max: q.points, statut: "vide", trouves: [], manquants: (q.keywords || []).slice(0, 8), part: 0, methode: "corrigé fourni", commentaire: "" };
    const txt = norme(brut);
    const cles = q.keywords || [];
    const trouves = cles.filter((k) => /[0-9]/.test(k) ? txt.includes(" " + norme(k).trim() + " ") : trouveMot(k, txt));
    const couverture = cles.length ? trouves.length / cles.length : 0;
    // précision : les mots porteurs de la réponse se retrouvent-ils dans le corrigé ?
    const reference = norme((q.answer || "") + " " + cles.join(" "));
    const mots = [...new Set(txt.trim().split(" ").filter((m) => m.length >= 4 && !VIDES.has(m)))];
    const justes = mots.filter((m) => reference.includes(" " + m.slice(0, Math.min(6, m.length))));
    const precision = mots.length ? justes.length / mots.length : 0;
    let part = mots.length >= 3 ? 0.65 * couverture + 0.35 * precision : couverture;
    if (brut.length < 12 && part > 0 && part < 1) part = Math.min(part, 0.5);
    if (q.type === "code" && part < 0.4) part = 0;
    let score, statut;
    if (part >= 0.75) { score = q.points; statut = "correct"; }
    else {
      score = part >= 0.5 ? q.points * 0.75 : part >= 0.3 ? q.points * 0.5 : part >= 0.15 ? q.points * 0.25 : 0;
      score = Math.floor(score * 4) / 4;
      statut = score > 0 ? "partiel" : "incorrect";
    }
    return { id: q.id, score, max: q.points, statut, trouves, manquants: cles.filter((k) => !trouves.includes(k)).slice(0, 8), part, methode: "corrigé fourni", commentaire: "" };
  }

  function bilan(details, methode) {
    details = details.map((d) => ({ ...d }));
    const brut = details.reduce((n, d) => n + d.score, 0);
    const max = details.reduce((n, d) => n + d.max, 0) || 20;
    const note = Math.round((20 * brut / max) * 4) / 4;
    return {
      details, brut: Math.round(brut * 100) / 100, max, note,
      appreciation: note >= 16 ? "Excellent" : note >= 14 ? "Très bien" : note >= 12 ? "Bien" : note >= 10 ? "Passable" : "Insuffisant",
      methode, incidents: S.incidents.slice(),
    };
  }

  /* Sans corrigé : la justesse ne peut pas être vérifiée. La correction
     indicative mesure donc la consistance de la copie (réponse rédigée, code
     fourni, valeurs numériques, démarche explicitée) et le signale clairement :
     l'enseignant reste seul juge. */
  function corrigerIndicatif(q, rep) {
    const brut = String(rep || "").trim();
    const res = { id: q.id, score: 0, max: q.points, statut: "vide", trouves: [], manquants: [], part: 0, methode: "indicatif", commentaire: "" };
    if (!brut) return res;
    const txt = norme(brut);
    const motifs = [];
    const codeAttendu = q.type === "code" || /\b(def|select|return|print\()/i.test((q.answer || "") + " " + (q.text || ""));
    const codeDonne = /\b(def|select|from|where|return|print|for|if|while|assert|insert into|delete from|join)\b/i.test(brut);
    const nombres = (brut.match(/\d+/g) || []).length;
    const demarche = /(donc|car|parce|alors|ainsi|on en deduit|conclusion|lorsque|puisque)/.test(txt) || brut.length > 80;
    let part = 0;
    if (q.answer) {
      const attendus = norme(q.answer);
      const mots = [...new Set(txt.trim().split(" ").filter((m) => m.length >= 4 && !VIDES.has(m)))];
      const justes = mots.filter((m) => attendus.includes(" " + m.slice(0, 6)));
      const clesCorrige = [...new Set(attendus.split(" ").filter((m) => m.length >= 5 && !VIDES.has(m)))];
      const couv = clesCorrige.filter((m) => trouveMot(m, txt));
      part = 0.6 * (mots.length ? justes.length / mots.length : 0) + 0.4 * (clesCorrige.length ? couv.length / clesCorrige.length : 0);
      res.trouves = couv.slice(0, 6);
      res.manquants = clesCorrige.filter((m) => !couv.includes(m)).slice(0, 6);
      motifs.push("proximité avec le corrigé fourni");
    } else {
      if (brut.length >= 20) { part += 0.35; motifs.push("réponse rédigée"); }
      else if (brut.length >= 8) { part += 0.2; motifs.push("réponse courte"); }
      if (codeDonne && codeAttendu) { part += 0.25; motifs.push("code présent"); }
      if (nombres && codeAttendu) { part += 0.1; motifs.push("valeurs numériques"); }
      if (demarche) { part += 0.2; motifs.push("démarche explicitée"); }
      part = Math.min(part, 0.75);
      res.trouves = motifs;
    }
    res.part = part;
    res.score = Math.min(q.points, Math.round(q.points * part * 2) / 2);
    res.statut = res.score >= q.points ? "correct" : res.score > 0 ? "partiel" : "incorrect";
    res.commentaire = "Correction indicative : " + (q.answer ? "proximité avec le corrigé fourni," : "aucun corrigé fourni pour cette question,") +
      " la copie est jugée sur sa consistance (" + (motifs.join(", ") || "réponse à préciser") + "). La justesse du raisonnement reste à valider par l'enseignant.";
    return res;
  }

  /* appels vers un agent IA compatible OpenAI */
  function configIA() {
    return {
      cle: (() => { const v = lire(CLE_CLE_IA, ""); return typeof v === "string" ? v : ""; })(),
      modele: lire(CLE_MODELE, MODELES_GRATUITS[0].id),
      endpoint: lire(CLE_ENDPOINT, MODELES_GRATUITS[0].endpoint),
    };
  }

  async function appelIA(messages, maxTokens) {
    const cfg = configIA();
    // 1. relais du serveur local (clé côté serveur, jamais exposée)
    try {
      const r = await fetch("api/corrige", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages, max_tokens: maxTokens }) });
      if (r.ok) {
        const j = await r.json();
        return { contenu: j.contenu, modele: j.modele || "serveur", source: "serveur" };
      }
      if (r.status !== 404) {                       // 503 = pas de clé côté serveur : on continue
        const j = await r.json().catch(() => ({}));
        if (j.erreur) throw new Error(j.erreur);
      }
    } catch (e) { /* serveur absent : on tente directement */ }
    // 2. appel direct avec la clé de l'utilisateur
    const cle = cfg.cle || lire("groq_api_key", "");
    if (!cle) throw new Error("Aucune clé d'agent IA configurée. Ouvrez « Agent IA » et collez une clé gratuite (Groq, OpenRouter, Mistral) ou lancez Ollama en local.");
    const r = await fetch(cfg.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + cle },
      body: JSON.stringify({
        model: cfg.modele, temperature: 0,
        response_format: { type: "json_object" },
        max_tokens: maxTokens || 2400,
        messages,
      }),
    });
    if (!r.ok) throw new Error("Agent IA : HTTP " + r.status + " — " + (await r.text()).slice(0, 200));
    const j = await r.json();
    const contenu = (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || "";
    return { contenu, modele: (j.model || cfg.modele), source: "direct" };
  }

  function demandeIA(sujet, question) {
    const systeme = [
      "Tu es professeur de NSI (spécialité informatique du baccalauréat français, Python, SQL, bases de données, architectures, réseaux, algorithmique).",
      "Tu corriges la copie d'un élève à partir du corrigé officiel fourni par l'enseignant.",
      "Réponds UNIQUEMENT en JSON valide, sans texte autour, au format :",
      '{"scores":[{"id":"question","score":0.0,"commentaire":"1 à 3 phrases","attendus":["..."],"conseil":"..."}],"appreciation":"1 phrase"}',
      "Le score doit respecter le barème de chaque question. Sois exigeant mais juste : valorise une réponse correctement formulée même si elle diffère du corrigé.",
      "Rédige les commentaires en français, en tutoyant l'élève.",
    ].join(" ");
    const blocs = question.map((q) => `### ${q.id} — Question ${q.num} (${q.points} point(s))\nÉnoncé : ${q.text}\nCorrigé officiel : ${q.answer || "(non fourni)"}\nRéponse de l'élève : ${reponseQuestion(q.id).slice(0, 1800) || "(aucune réponse)"}`).join("\n\n");
    const utilisateur = `Sujet : ${sujet.titre} (${sujet.matiere}), barème total ${sujet.bareme_total} points.\n\n${blocs}`;
    return [{ role: "system", content: systeme }, { role: "user", content: utilisateur }];
  }

  async function corrigerAvecIA(sujet) {
    const qs = sujet.questions.filter((q) => reponseQuestion(q.id).trim());
    if (!qs.length) throw new Error("Aucune réponse à corriger.");
    const { contenu, modele, source } = await appelIA(demandeIA(sujet, qs), 2600);
    let data;
    try { data = JSON.parse(contenu.replace(/^```(?:json)?|```$/g, "").trim()); }
    catch (e) { throw new Error("Réponse de l'agent IA illisible : " + String(contenu).slice(0, 160)); }
    const scores = Array.isArray(data) ? data : Array.isArray(data.scores) ? data.scores : [];
    const details = sujet.questions.map((q) => {
      const brut = reponseQuestion(q.id).trim();
      if (!brut) return { ...corrigerFourni(q, ""), methode: "agent IA" };
      // l'agent peut renvoyer l'identifiant technique (q1) ou le numéro de la question (1)
      const s = scores.find((x) => String(x.id) === String(q.id)) ||
        scores.find((x) => String(x.id).replace(/^q/i, "") === String(q.num)) || {};
      const sc = Math.max(0, Math.min(q.points, Number(s.score) || 0));
      return {
        id: q.id, score: Math.round(sc * 4) / 4, max: q.points,
        statut: sc >= q.points ? "correct" : sc > 0 ? "partiel" : "incorrect",
        trouves: (s.attendus || []).slice(0, 6), manquants: [], part: q.points ? sc / q.points : 0,
        methode: "agent IA", commentaire: s.commentaire || "", conseil: s.conseil || "",
      };
    });
    const b = bilan(details, "Agent IA (" + modele + (source === "serveur" ? ", serveur" : "") + ")");
    b.reponses = { ...S.reponses };            // copie figée au moment de la correction
    b.scores_ia = scores;
    b.appreciation_ia = data.appreciation || "";
    return b;
  }

  async function corrigerCopie() {
    const sujet = S.sujet;
    if (!sujet) return;
    const repondues = sujet.questions.filter((q) => reponseQuestion(q.id).trim());
    if (!repondues.length) { alert("Rédigez au moins une réponse avant de remettre la copie."); return; }
    if (!confirm(`Remettre la copie ? ${sujet.questions.length - repondues.length} question(s) sans réponse.\nLa correction est définitive.`)) return;
    let copieDistanteDeposee = false;
    if (sujet.source_base) {
      S.chargement = "Remise définitive et vérification du corrigé…"; afficher();
      try {
        const depot = await sb.rpc("soumettre_copie_exam", {
          p_id: S.copie.id, p_sujet: sujet.id, p_code_acces: sujet.code_acces || "",
          p_sujet_titre: sujet.titre, p_eleve: S.copie.eleve, p_reponses: S.reponses,
          p_incidents: S.incidents, p_duree: Math.round((Date.now() - S.copie.debut) / 1000),
        });
        if (depot.error) throw depot.error;
        const cle = depot.data || {};
        (cle.questions || []).forEach((q) => {
          const cible = sujet.questions.find((x) => String(x.id) === String(q.id));
          if (cible) { cible.answer = q.answer || ""; cible.keywords = q.keywords || []; cible.groups = q.groups || []; }
        });
        sujet.avec_corrige = sujet.questions.some((q) => q.answer);
        copieDistanteDeposee = true;
      } catch (e) {
        S.chargement = "";
        S.message = "Remise non confirmée par le serveur : " + (e.message || String(e)) + ". Votre copie reste dans ce navigateur ; réessayez ou contactez l’enseignant.";
        afficher(); return;
      }
    }
    const avecCorrige = sujet.avec_corrige && sujet.questions.some((q) => q.answer);
    S.chargement = "Correction en cours…";
    afficher();
    let rapport = null, note = "";
    try {
      if (avecCorrige) {
        rapport = bilan(sujet.questions.map((q) => corrigerFourni(q, reponseQuestion(q.id))), "Corrigé fourni par l'enseignant");
      } else {
        // tentative par agent IA, sinon correction indicative locale
        try {
          rapport = await corrigerAvecIA(sujet);
          note = "Corrigé produit par l'agent IA à partir des réponses (aucun corrigé fourni).";
        } catch (e) {
          rapport = bilan(sujet.questions.map((q) => corrigerIndicatif(q, reponseQuestion(q.id))), "Correction indicative locale");
          note = "Aucun corrigé fourni et agent IA indisponible (" + e.message + ") : la note est indicative, à valider par l'enseignant.";
        }
      }
    } catch (e) {
      rapport = bilan(sujet.questions.map((q) => corrigerIndicatif(q, reponseQuestion(q.id))), "Correction indicative locale");
      note = "Erreur pendant la correction : " + e.message;
    }
    if (sujet.annale) note = "Annale officielle : la note automatique est seulement indicative (pas de barème machine de correction). L’enseignant reste juge de la note finale.";
    S.rapport = rapport;
    S.copie.terminee = true; S.copie.fin = Date.now();
    S.copie.correction = { note: rapport.note, methode: rapport.methode, appreciation: rapport.appreciation, details: rapport.details.map((d) => ({ id: d.statut, score: d.score, max: d.max, commentaire: d.commentaire || "" })) };
    S.copie.note_corrige = note;
    ecrire(CLE_SESSION, S.copie);
    try {
      if (copieDistanteDeposee) {
        const maj = await sb.rpc("terminer_copie_exam", { p_id: S.copie.id, p_note: rapport.note, p_methode: rapport.methode });
        if (maj.error) throw maj.error;
      }
      // Les examens libres restent uniquement dans le navigateur ; les copies
      // d'un sujet publié sont persistées par les RPC ci-dessus.
    } catch (e) {
      S.copie.erreur_depot = e && e.message ? e.message : "Base indisponible";
      S.copie.note_corrige = [S.copie.note_corrige, "Attention : la note n'a pas pu être confirmée dans la base élèves. Téléchargez le dossier et contactez votre enseignant. " + S.copie.erreur_depot].filter(Boolean).join(" ");
      ecrire(CLE_SESSION, S.copie);
    }
    S.chargement = "";
    S.vue = "resultat";
    afficher();
  }

  /* ---------------- minuteur ---------------- */
  function lancerMinuteur() {
    arreterMinuteur();
    S.minuteur = setInterval(() => {
      if (!S.copie || S.copie.terminee) return arreterMinuteur();
      const ecoule = Math.floor((Date.now() - S.copie.debut) / 1000);
      const t = Math.max(0, S.copie.restant - ecoule);
      const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
      const el = A("ev-timer");
      if (el) {
        el.textContent = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
        el.className = "ev-timer" + (t < 300 ? " critique" : t < 900 ? " attention" : "");
      }
      const bar = A("ev-barre");
      if (bar) bar.style.width = Math.min(100, Math.round(100 * ecoule / (S.copie.restant || DUREE))) + "%";
      if (t <= 0) { arreterMinuteur(); S.copie.restant = 0; corrigerCopieAuto(); }
      if (ecoule % 20 === 0) { ecrire(CLE_SESSION, S.copie); }
    }, 1000);
  }
  function arreterMinuteur() { if (S.minuteur) { clearInterval(S.minuteur); S.minuteur = null; } }
  function corrigerCopieAuto() { alert("Temps écoulé : la copie est remise automatiquement."); corrigerCopie(); }

  /* ---------------- téléchargement ---------------- */
  function dossierHTML(sujet, copie, rapport) {
    const lignes = sujet.questions.map((q, i) => {
      const d = (rapport.details || []).find((x) => x.id === q.id) || { score: 0, max: q.points, statut: "vide" };
      const rep = [String((copie.reponses || {})[q.id] || ""), (copie.reponses || {})[q.id + "__python"] ? "Code Python :\n" + (copie.reponses || {})[q.id + "__python"] : ""].filter(Boolean).join("\\n\\n");
      return `<section class="q ${d.statut}">
        <h3>Question ${q.num} — ${esc(q.titre || "")} <span class="pts">${nb(d.score)} / ${nb(d.max)}</span></h3>
        <p class="en">${esc(q.text)}</p>
        <h4>Copie de l'élève</h4><pre>${esc(rep || "(aucune réponse)")}</pre>
        ${q.answer ? `<h4>Corrigé</h4><pre>${esc(q.answer)}</pre>` : ""}
        ${d.commentaire ? `<h4>Commentaire</h4><p>${esc(d.commentaire)}</p>` : ""}
        ${d.trouves && d.trouves.length ? `<p class="mu">Éléments reconnus : ${d.trouves.map((k) => esc(k)).join(", ")}</p>` : ""}
      </section>`;
    }).join("");
    const inc = (copie.incidents || []).length
      ? `<ul>${copie.incidents.map((x) => `<li><b>${esc(x.heure)}</b> — ${esc(x.type)} : ${esc(x.desc)}</li>`).join("")}</ul>`
      : "<p>Aucun incident de surveillance enregistré.</p>";
    const date = new Date(copie.fin || Date.now()).toLocaleString("fr-FR");
    return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${esc(sujet.titre)} — copie corrigée</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>body{font:15px/1.55 system-ui,Segoe UI,Roboto,sans-serif;max-width:900px;margin:24px auto;padding:0 16px;color:#101828}
h1{font-size:24px;margin:0 0 4px}h2{font-size:18px;color:#0b2e66;border-bottom:2px solid #0b2e66;padding-bottom:4px;margin:26px 0 10px}
.note{font-size:40px;font-weight:800;color:#0b2e66}.head{display:flex;gap:24px;align-items:center;flex-wrap:wrap;background:#f2f6fc;border:1px solid #dbe4f0;border-radius:12px;padding:16px}
.q{border:1px solid #e3e8ef;border-radius:10px;padding:12px 16px;margin:12px 0;page-break-inside:avoid}
.q .pts{float:right;font-size:13px;font-weight:600;color:#0b2e66}.q.correct{border-left:5px solid #1a8f4b}.q.partiel{border-left:5px solid #d99a00}.q.incorrect,.q.vide{border-left:5px solid #c33}
pre{background:#f6f8fb;border:1px solid #e3e8ef;border-radius:8px;padding:8px 10px;white-space:pre-wrap;font:13px/1.5 ui-monospace,Consolas,monospace}
.mu{color:#5b6b84;font-size:13px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #e3e8ef;padding:6px 8px;text-align:left;font-size:14px}
@media print{body{margin:0}.q{break-inside:avoid}}</style></head><body>
<h1>${esc(sujet.titre)}</h1>
<p class="mu">${esc(sujet.matiere)}${sujet.classe ? " · " + esc(sujet.classe) : ""} · épreuve de ${esc(sujet.duree_label || "3 h 30")} · corrigée le ${esc(date)}${sujet.source ? " · " + esc(sujet.source) : ""}</p>
<div class="head"><div><div class="note">${nb((copie.note != null ? copie.note : rapport.note))}/20</div><div>${esc(rapport.appreciation || "")}</div></div>
<div class="mu">Élève : <b>${esc(copie.eleve.prenom + " " + copie.eleve.nom)}</b><br>Classe : ${esc(copie.eleve.classe || "—")}<br>
Barème : ${nb(rapport.brut)} / ${nb(rapport.max)} points<br>Méthode : ${esc(rapport.methode)}</div></div>
<h2>Synthèse</h2>
<table><tr><th>Question</th><th>Barème</th><th>Note</th><th>Statut</th></tr>
${sujet.questions.map((q) => { const d = rapport.details.find((x) => x.id === q.id) || {}; return `<tr><td>${q.num} — ${esc(q.titre || "")}</td><td>${nb(q.points)}</td><td>${nb(d.score || 0)}</td><td>${d.statut === "correct" ? "Juste" : d.statut === "partiel" ? "Partiel" : d.statut === "vide" ? "Sans réponse" : "Faux"}</td></tr>`; }).join("")}
</table>
${copie.note_corrige ? `<p class="mu">${esc(copie.note_corrige)}</p>` : ""}
<h2>Détail des questions</h2>${lignes}
<h2>Surveillance de l'épreuve</h2>${inc}
<p class="mu">Document généré par la plateforme BAC NSI — ${esc(new Date().toLocaleString("fr-FR"))}. La note et les commentaires sont ceux de la correction automatique ; l'enseignant reste seul juge de la note finale.</p>
</body></html>`;
  }

  function telecharger(nom, contenu, type) {
    const blob = new Blob([contenu], { type: type || "text/html;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = nom;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  /* transfert d'un sujet d'un poste à l'autre sans base en ligne : le fichier
     .json contient l'énoncé, le barème et le corrigé */
  function exporterSujet() {
    const s = S.sujet && S.sujet.publie !== undefined ? S.sujet : (S.sujets.length ? S.sujets[S.sujets.length - 1] : null);
    if (!s) { S.message = "Aucun sujet à exporter : importez d'abord un sujet."; afficher(); return; }
    telecharger("sujet_" + String(s.titre || "importe").replace(/[^a-zA-Z0-9_-]+/g, "_").slice(0, 40) + ".json",
      JSON.stringify(s, null, 1), "application/json;charset=utf-8");
    S.message = "Sujet exporté : le fichier .json peut être importé sur un autre poste (bouton « Importer un sujet »).";
    afficher();
  }

  async function importerSujetJson(f) {
    if (!f) return;
    try {
      const s = JSON.parse(await f.text());
      if (!s || !Array.isArray(s.questions) || !s.questions.length) throw new Error("Fichier invalide : ce n'est pas un sujet exporté par la plateforme.");
      s.id = s.id || uid();
      s.publie = true;
      const locaux = lire(CLE_SUJETS, []).filter((x) => x.id !== s.id);
      locaux.push(s);
      ecrire(CLE_SUJETS, locaux);
      S.sujet = s;
      S.vue = "eleve";
      S.message = `Sujet importé : ${s.titre} (${s.questions.length} questions, ${nb(s.bareme_total)} points).`;
    } catch (e) { S.message = "Import impossible : " + e.message; }
    chargerSujets();
    afficher();
  }

  function nomFichier(sujet, copie) {
    const n = ((copie.eleve.nom || "eleve") + "_" + (copie.eleve.prenom || "")).replace(/[^a-zA-Z0-9_-]+/g, "_");
    return `copie_${sujet.titre.replace(/[^a-zA-Z0-9_-]+/g, "_").slice(0, 40)}_${n}.html`;
  }

  function telechargerDossier() {
    if (!S.sujet || !S.copie || !S.rapport) return;
    telecharger(nomFichier(S.sujet, S.copie), dossierHTML(S.sujet, S.copie, S.rapport));
  }

  function relancer() {
    if (!confirm("Nouvelle épreuve ? La copie corrigée reste dans le navigateur (fichier à télécharger auparavant).")) return;
    const sujet = S.sujet;
    const eleve = S.copie ? S.copie.eleve : {};
    nouvelleCopie(sujet, eleve);
    S.rapport = null; S.vue = "epreuve";
    brancherSurveillance(true);
    lancerMinuteur();
    afficher();
  }

  /* ---------------- rendus ---------------- */
  function afficher() {
    if (document.body && document.body.classList) {
      const enEpreuve = S.vue === "epreuve";
      document.body.classList.toggle("exam-mode", enEpreuve);
      if (!enEpreuve) {
        document.body.classList.remove("exam-nav-open");
        if (document.body.style) document.body.style.overflow = "";
      }
    }
    const box = A("ev");
    if (!box) return;
    if (S.chargement) { box.innerHTML = `<div class="card ev-load"><span class="spin"></span><b>${esc(S.chargement)}</b><p class="mu">La copie est conservée : ne fermez pas l'onglet.</p></div>`; return; }
    box.innerHTML = S.vue === "import" ? vueImport() : S.vue === "epreuve" ? vueEpreuve() : S.vue === "resultat" ? vueResultat() : vueEleve();
    const sel = S.selection;
    if (sel) { const t = box.querySelector(`[data-qid="${sel}"]`); if (t) { t.focus(); t.style.height = Math.max(70, t.scrollHeight) + "px"; } }
  }

  function vueEleve() {
    const sujets = S.sujets.filter((s) => s.publie !== false);
    const enCours = reprendreCopie();
    const mesClasses = [...new Set(sujets.map((s) => s.classe).filter(Boolean))];
    return `<div class="ev-entete">
      <div><span class="tag">Espace élève</span><span class="tag">Épreuve de ${esc("3 h 30")}</span><span class="tag">Correction automatique</span></div>
      <div class="ev-actions"><button onclick="EVAL.importLibre()">📄 Importer sujet + corrigé (entraînement libre)</button>
      ${typeof T === "function" && T() ? `<button class="sec" onclick="EVAL.importProf()">🧑‍🏫 Publier un sujet (enseignant)</button>` : ""}
      <button class="sec" onclick="A('ev-fjson').click()">📥 Importer un sujet (.json)</button></div></div>
    <input id="ev-fjson" type="file" accept=".json,application/json" hidden onchange="EVAL.importerJson(this.files[0])">
    <div class="card" style="margin:12px 0"><b>Accès à une épreuve de l’enseignant</b><div class="ev-actions"><input id="ev-code-sujet" inputmode="numeric" maxlength="8" placeholder="Code / numéro du sujet" style="max-width:220px"><button class="sec" onclick="EVAL.ouvrirParCode()">Rechercher le sujet</button></div><small class="mu">Le code est fourni par l’enseignant. Il sert à retrouver le sujet, pas à remplacer les règles de confidentialité de la plateforme.</small></div>
    ${S.message ? `<div class="card ev-message">${esc(S.message)}</div>` : ""}
    ${enCours ? `<div class="card ev-reprise"><b>⏱ Une épreuve est en cours : ${esc(enCours.sujet_titre)}</b>
      <p class="mu">Reprise au temps restant. Quitter la page est enregistré comme incident de surveillance.</p>
      <button onclick="EVAL.reprendre()">Reprendre l'épreuve</button> <button class="sec" onclick="EVAL.abandonner()">Abandonner</button></div>` : ""}
    <div class="ev-grille">
      <div class="card ev-sujets"><h3>Sujets disponibles</h3>
        ${sujets.length ? sujets.map((s) => `<div class="ev-sujet">
          <div><b>${esc(s.titre)}</b><br><small class="mu">${esc(s.matiere)}${s.classe ? " · " + esc(s.classe) : ""} · ${s.questions.length} questions · ${nb(s.bareme_total)} pts · ${esc(s.duree_label || "")}</small></div>
          <div class="ev-sujet-b"><span class="ev-etat ${s.avec_corrige ? "ok" : "warn"}">${s.avec_corrige ? "corrigé fourni" : "sans corrigé"}</span>
            <button onclick="EVAL.ouvrir('${s.id}')">Composer</button></div></div>`).join("")
          : `<p class="mu">Les sujets de l’enseignant ne sont pas affichés en liste. Entrez le code / numéro communiqué par votre enseignant pour ouvrir l’épreuve. Pour un entraînement personnel, importez votre propre sujet et son corrigé.</p>`}
      </div>
      <div class="card ev-regles"><h3>Comment ça se passe</h3>
        <ol>
          <li>Votre sujet s'ouvre dans le site : <b>3 h 30</b> chronométrées, une réponse par question (texte ou code).</li>
          <li>La <b>surveillance</b> enregistre les sorties de page, pertes de focus, clics droits, copies et collages ; le rapport est joint à la copie.</li>
          <li>À la remise, la correction utilise le <b>corrigé de l'enseignant</b> ; sans corrigé, un <b>agent IA</b> corrige (ou une correction indicative locale) et l'enseignant valide.</li>
          <li>Vous téléchargez un <b>dossier complet</b> : sujet, vos réponses, note, corrigé, commentaires et rapport de surveillance.</li>
        </ol>
        <p class="mu">Les sujets${mesClasses.length ? " de " + mesClasses.map(esc).join(", ") : ""} sont préparés par l'enseignant ; la saisie est conservée si vous rechargez la page.</p>
      </div>
    </div>`;
  }

  function vueImport() {
    const f = S.fichiers;
    const modeProf = S.modeImport === "prof";
    return `<div class="ev-entete"><div><span class="tag">${modeProf ? "Enseignant" : "Entraînement libre"}</span><span class="tag">Import d'un sujet + corrigé</span></div>
      <div class="ev-actions"><button class="sec" onclick="EVAL.retour()">← Retour</button></div></div>
    ${S.message ? `<div class="card ev-message">${esc(S.message)}</div>` : ""}
    <div class="card"><h3>1. Le sujet</h3>
      <div class="ev-form">
        <label>Titre<input id="ev-titre" placeholder="Bac blanc 2026 — sujet 2" value="${esc(val("ev-titre", ""))}"></label>
        <label>Matière / niveau<input id="ev-matiere" placeholder="NSI Terminale" value="${esc(val("ev-matiere", "NSI Terminale"))}"></label>
        <label>Classe<input id="ev-classe" placeholder="Term NSI 1 (vide = toutes)" value="${esc(val("ev-classe", ""))}"></label>
        <label>Durée (minutes)<input id="ev-duree" type="number" value="${esc(val("ev-duree", "210"))}"></label>
        ${modeProf ? `<label>Code / numéro à communiquer<input id="ev-code-admin" inputmode="numeric" maxlength="8" placeholder="Automatique si vide" value="${esc(val("ev-code-admin", ""))}"></label>` : ""}
      </div>
      <p class="mu"><b>Question par question :</b> numérotez les questions (« 1. », « 2) », « Question 3 — … ») et indiquez le barème entre parenthèses (« (2 points) »), sinon le total sur 20 est réparti également. Un cadre par question dans Word n'est pas nécessaire.</p>
      <button type="button" class="ev-depot" onclick="document.getElementById('ev-fsujet').click()">📄 Choisir le fichier du sujet (PDF, TXT, MD)</button>
      <input id="ev-fsujet" type="file" accept=".pdf,.txt,.md,.py,.sql,.zip" hidden onchange="EVAL.fichier(this.files[0],'sujet')">
      <textarea id="ev-tsujet" rows="8" placeholder="Collez ici le sujet si vous n'avez pas de fichier…">${esc(f.sujet ? f.sujet.texte : "")}</textarea>
      ${f.sujet ? `<p class="mu">Fichier chargé : <b>${esc(f.sujet.nom)}</b>${f.sujet.texte ? " (" + f.sujet.texte.length + " caractères reconnus)" : " — aucun texte reconnu : collez le texte ci-dessus."}</p>` : ""}
      <div class="ev-actions"><button class="sec" onclick="EVAL.analyser()">Analyser les questions</button></div>
      <div id="ev-analyse"></div>
    </div>
    <div class="card"><h3>2. Le corrigé (facultatif mais recommandé)</h3>
      <p class="mu">Une réponse par numéro de question (« 1. … », « 2. … ») : elle sert de corrigé, de mots-clés et de référence pour l'agent IA.</p>
      <button type="button" class="ev-depot" onclick="document.getElementById('ev-fcor').click()">📄 Choisir le fichier du corrigé (PDF, TXT, MD, ZIP)</button>
      <input id="ev-fcor" type="file" accept=".pdf,.txt,.md,.py,.sql,.zip" hidden onchange="EVAL.fichier(this.files[0],'corrige')">
      <textarea id="ev-tcor" rows="8" placeholder="1. corrigé de la question 1…&#10;2. corrigé de la question 2…">${esc(f.corrige ? f.corrige.texte : "")}</textarea>
      ${f.corrige ? `<p class="mu">Fichier chargé : <b>${esc(f.corrige.nom)}</b>${f.corrige.texte ? " (" + f.corrige.texte.length + " caractères reconnus)" : " — aucun texte reconnu : collez le texte ci-dessus."}</p>` : ""}
    </div>
    <div class="card ev-agent"><h3>3. Correction sans corrigé : agent IA gratuit</h3>
      <p class="mu">Si un corrigé est fourni, il fait foi. Sinon la copie est corrigée par un agent IA configuré ici (clé gratuite Groq/OpenRouter/Mistral, ou Ollama en local) ; sans clé, une correction indicative locale est proposée et l'enseignant valide.</p>
      ${vueConfigIA()}
    </div>
    <div class="ev-actions">${modeProf
      ? `<button onclick="EVAL.publier()">✅ Publier le sujet + corrigé en espace enseignant</button>`
      : `<button onclick="EVAL.lancerLibre()">▶ Commencer mon examen blanc</button>`}
      <button class="sec" onclick="EVAL.exporter()">⬇ Exporter le sujet (.json)</button>
      <span class="mu">${modeProf ? "Communiquez le code affiché après publication. Le corrigé reste séparé du sujet public." : "Import privé dans ce navigateur : le sujet et son corrigé ne sont pas publiés ni envoyés dans la base élèves."}</span></div>`;
  }

  function vueConfigIA() {
    const cfg = configIA();
    return `<div class="ev-form">
      <label>Agent<select id="ev-agent">${MODELES_GRATUITS.map((m) => `<option value="${esc(m.id)}|${esc(m.endpoint)}" ${m.id === cfg.modele ? "selected" : ""}>${esc(m.nom)}</option>`).join("")}</select></label>
      <label>Clé API (stockée dans ce navigateur)<input id="ev-cle" type="password" value="${esc(cfg.cle)}" placeholder="gsk_… / sk-or-…"></label>
    </div>
    <p class="mu">Clés gratuites : <a href="https://console.groq.com/keys" target="_blank" rel="noopener">Groq</a> · <a href="https://openrouter.ai/keys" target="_blank" rel="noopener">OpenRouter</a> · <a href="https://console.mistral.ai/" target="_blank" rel="noopener">Mistral</a>. Sur un poste partagé, préférez la clé côté serveur (<code>IA_CLE=… python3 serve.py</code>) : elle n'apparaît alors jamais dans la page.</p>
    <div class="ev-actions"><button class="sec" onclick="EVAL.enregistrerAgent()">Enregistrer l'agent</button><button class="sec" onclick="EVAL.testerAgent()">Tester</button><span id="ev-agent-etat" class="mu"></span></div>`;
  }

  function vueEpreuve() {
    const sujet = S.sujet, copie = S.copie;
    if (!sujet || !copie) return vueEleve();
    const exs = [...new Set(sujet.questions.map((q) => q.ex))];
    const pdfSrc = sujet.pdfSujetUrl || sujet.sujet_url || "";
    const answers = exs.map((e) => {
      const questions = sujet.questions.filter((q) => q.ex === e);
      const total = questions.reduce((sum, q) => sum + (Number(q.points) || 0), 0);
      return `<section class="ev-ex"><h3><span>Exercice ${e}${sujet.annale ? ` <button type="button" class="sec exam-add-question" onclick="EVAL.ajouterQuestion(${e})">＋ Ajouter une question</button>` : ""}</span><span class="exam-points">${nb(total)} / ${nb(sujet.bareme_total || 20)} pts${sujet.bareme_suggere ? " · suggéré" : ""}</span></h3>
        ${questions.map((q, i) => `${q.partie && (i === 0 || questions[i - 1].partie !== q.partie) ? `<h4 class="ev-part">${esc(q.partie.startsWith("Partie ") ? q.partie : "Partie " + q.partie)}</h4>` : ""}<div class="card ev-q">
          <div class="ev-qh"><b>Question ${q.num} — ${q.editable ? `<input data-qtitle="${q.id}" aria-label="Titre de la question" value="${esc(q.titre || "")}" oninput="EVAL.modifierQuestion('${q.id}','titre',this.value)">` : esc(q.titre || "")}</b><span class="tag">${q.editable ? `<input data-qpoints="${q.id}" type="number" min="0" max="20" step="0.25" aria-label="Barème de la question" value="${esc(q.points)}" oninput="EVAL.modifierQuestion('${q.id}','points',this.value)">` : `${nb(q.points)} pt${q.points > 1 ? "s" : ""}`}</span></div>
          ${q.editable ? `<textarea data-qtext="${q.id}" class="ev-enonce-edit" rows="3" placeholder="Saisissez l’énoncé de cette question…" oninput="EVAL.modifierQuestion('${q.id}','text',this.value)">${esc(q.text || "")}</textarea>` : `<p class="ev-enonce">${esc(q.text)}</p>`}
          <textarea class="ev-rep ${q.type === "code" ? "code" : ""}" data-qid="${q.id}" rows="${q.type === "code" ? 8 : 5}" spellcheck="false"
            placeholder="Rédigez votre réponse…"
            oninput="EVAL.saisir('${q.id}', this.value)">${esc(S.reponses[q.id] || "")}</textarea>
          ${sujet.annale || q.type === "code" || q.mode === "python" ? `<details class="exam-python" open><summary>🐍 Cellule Python (facultative)</summary><textarea class="ev-rep code" data-qid-code="${q.id}" rows="8" spellcheck="false" placeholder="# Votre code Python — ajoutez print(...) pour vérifier un résultat" oninput="EVAL.saisirCode('${q.id}',this.value)">${esc(S.reponses[q.id + "__python"] || "")}</textarea><button type="button" class="sec" onclick="EVAL.runExamPython('${q.id}')">▶ Tester le code</button><div class="exam-python-result" id="exam-python-result-${q.id}" aria-live="polite"></div></details>` : ""}
        </div>`).join("")}</section>`;
    }).join("");
    return `<div class="ev-barre">
      <div class="ev-barre-l"><b id="ev-timer" class="ev-timer">--:--:--</b>
        <span class="ev-titre">${esc(sujet.titre)} — ${esc(copie.eleve.prenom + " " + copie.eleve.nom)}</span></div>
      <div class="ev-barre-r"><span class="ev-inc">⚠ <b id="ev-incidents">${S.incidents.length}</b> incident(s)</span>
        <button onclick="EVAL.soumettre()">Remettre la copie</button></div>
      <div class="ev-prog"><i id="ev-barre" style="width:0%"></i></div>
    </div>
    <div id="ev-alerte" class="ev-alerte"></div>
    <p class="mu">${esc(sujet.mode_questions || "Barème du sujet")} · réponses sauvegardées automatiquement. La surveillance détecte certaines sorties de page et actions dans le navigateur; elle ne constitue pas un dispositif anti-triche inviolable.</p>
    <div class="exam-layout">
      <section class="card exam-pdf"><h3>📄 Sujet PDF</h3>
        ${pdfSrc && lienFiable(pdfSrc) ? `<iframe src="${esc(pdfSrc)}#toolbar=1&navpanes=1" title="Sujet ${esc(sujet.titre)} en PDF" loading="eager"></iframe><div class="ev-actions"><a class="lk" href="${esc(pdfSrc)}" target="_blank" rel="noopener noreferrer">Ouvrir le PDF dans un nouvel onglet ↗</a></div>` : `<div class="exam-pdf-empty"><div><b>Aucun PDF joint</b><p class="mu">${sujet.pdfSujetUrl ? "Le fichier PDF n’est pas disponible." : "Le sujet est affiché dans les questions à droite."}</p></div></div>`}
      </section>
      <div class="exam-answers"><div class="ev-message"><b>Copie d’examen</b> — ${exs.length} exercice(s), ${sujet.questions.length} question(s). Barème total : ${nb(sujet.bareme_total || 20)} points.${sujet.annale && !sujet.pdfQuestionsReelles ? `<p class="mu">Le site ne peut pas lire automatiquement ce PDF distant (restriction CORS). Sélectionnez le même PDF depuis votre appareil pour extraire les exercices, parties et questions. Les réponses déjà saisies seront conservées.</p><label class="exam-pdf-import">📥 Importer le PDF depuis l’appareil <input type="file" accept="application/pdf,.pdf" onchange="EVAL.importerPdfAnnale(this)"></label>` : ""}</div>
        ${answers}
        <div class="ev-actions"><button onclick="EVAL.soumettre()">Remettre la copie</button></div>
      </div>
    </div>`;
  }

  function vueResultat() {
    const sujet = S.sujet, copie = S.copie, R = S.rapport;
    if (!R) return vueEleve();
    return `<div class="ev-entete"><div><span class="tag">Copie corrigée</span><span class="tag">${esc(R.methode)}</span></div>
      <div class="ev-actions"><button onclick="EVAL.telecharger()">⬇ Télécharger le dossier</button><button class="sec" onclick="EVAL.retourAccueil()">Espace élève</button></div></div>
    <div class="card ev-score">
      <div class="ev-note ${R.note >= 10 ? "good" : "bad"}"><span>${nb(R.note)}</span><small>/20</small></div>
      <div><p><b>${esc(R.appreciation)}</b> — ${nb(R.brut)} / ${nb(R.max)} points</p>
        <p class="mu">Élève : ${esc(copie.eleve.prenom + " " + copie.eleve.nom)} · ${esc(copie.eleve.classe || "")} · ${esc(R.methode)}</p>
        ${copie.note_corrige ? `<p class="mu">${esc(copie.note_corrige)}</p>` : ""}
        <p class="mu">Le dossier téléchargé contient le sujet, vos réponses, la note, le corrigé de chaque question, les commentaires et le rapport de surveillance.</p></div>
    </div>
    ${sujet.annale && (sujet.corrections || []).length ? `<div class="card"><h3>Corrigés officiels (consultables après remise)</h3><div class="links">${sujet.corrections.map((c) => lienFiable(c.u) ? `<a class="lk cor" href="${esc(c.u)}" target="_blank" rel="noopener noreferrer">✅ ${esc(c.l || "Correction")}</a>` : "").join("")}</div></div>` : ""}
    ${(copie.incidents || []).length ? `<div class="card"><h3>Surveillance de l'épreuve</h3><ul>${copie.incidents.map((x) => `<li><b>${esc(x.heure)}</b> — ${esc(x.type)} : ${esc(x.desc)}</li>`).join("")}</ul></div>` : `<div class="card"><h3>Surveillance de l'épreuve</h3><p class="mu">Aucun incident enregistré.</p></div>`}
    <div class="card"><h3>Détail par question</h3>
      ${sujet.questions.map((q) => { const d = R.details.find((x) => x.id === q.id) || { score: 0, max: q.points, statut: "vide" };
        return `<div class="ev-cor ${d.statut}"><div class="ev-qh"><b>Question ${q.num} — ${esc(q.titre || "")}</b>
          <span class="ev-badge ${d.statut}">${nb(d.score)} / ${nb(d.max)} · ${d.statut === "correct" ? "juste" : d.statut === "partiel" ? "partiel" : d.statut === "vide" ? "sans réponse" : "faux"}</span></div>
          <p class="mu">Votre réponse : ${reponseQuestion(q.id).trim() ? `<code>${esc(reponseQuestion(q.id).slice(0, 1200))}</code>` : "<i>aucune</i>"}</p>
          ${q.answer ? `<details><summary>Corrigé attendu</summary><pre>${esc(q.answer)}</pre></details>` : ""}
          ${d.commentaire ? `<p class="ev-comm">${esc(d.commentaire)}</p>` : ""}
          ${d.trouves && d.trouves.length ? `<p class="mu">Éléments reconnus : ${d.trouves.map((k) => `<span class="ev-kw">${esc(k)}</span>`).join(" ")}</p>` : ""}
          ${d.manquants && d.manquants.length ? `<p class="mu">Éléments attendus non retrouvés : ${d.manquants.map((k) => `<span class="ev-kw off">${esc(k)}</span>`).join(" ")}</p>` : ""}
        </div>`; }).join("")}
    </div>
    <div class="ev-actions"><button onclick="EVAL.telecharger()">⬇ Télécharger le dossier (HTML)</button><button class="sec" onclick="EVAL.relancer()">↻ Recommencer l'épreuve</button></div>`;
  }


  let EXAM_PY_WORKER = null;
  async function runExamPython(id) {
    const box = A("exam-python-result-" + id), input = document.querySelector(`[data-qid-code="${id}"]`);
    if (!box || !input) return;
    box.innerHTML = "<p>⏳ Chargement du moteur Python…</p>";
    try {
      if (!EXAM_PY_WORKER) {
        const localPy = new URL("libs/pyodide/", location.href).href;
        const cdnPy = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/";
        const src = `const LOC=${JSON.stringify(localPy)},CDN=${JSON.stringify(cdnPy)};let BASE=LOC;try{importScripts(LOC+"pyodide.js")}catch(e){BASE=CDN;importScripts(CDN+"pyodide.js")}const boot=()=>loadPyodide({indexURL:BASE}).catch(e=>{if(BASE===LOC){BASE=CDN;return loadPyodide({indexURL:CDN})}throw e});boot().then(py=>{onmessage=e=>{let out=[];py.setStdout({batched:s=>out.push(s)});try{const value=py.runPython(e.data.code);postMessage({out:out.join("\\n"),value:value==null?"":String(value)})}catch(err){postMessage({error:String(err)})}};postMessage({ready:true})}).catch(e=>postMessage({fatal:String(e)}));`;
        const worker = new Worker(URL.createObjectURL(new Blob([src], { type: "text/javascript" })));
        EXAM_PY_WORKER = await new Promise((resolve, reject) => {
          const timer = setTimeout(() => { worker.terminate(); reject(new Error("Chargement Python trop long.")); }, 90000);
          worker.onmessage = (e) => { if (e.data.ready) { clearTimeout(timer); resolve(worker); } else if (e.data.fatal) { clearTimeout(timer); worker.terminate(); reject(new Error(e.data.fatal)); } };
          worker.onerror = () => { clearTimeout(timer); worker.terminate(); reject(new Error("Impossible de charger Python.")); };
        });
      }
      box.textContent = "⏳ Exécution…";
      const worker = EXAM_PY_WORKER;
      const result = await new Promise((resolve) => {
        const timer = setTimeout(() => { worker.terminate(); EXAM_PY_WORKER = null; resolve({ error: "Temps dépassé (8 secondes)." }); }, 8000);
        worker.onmessage = (e) => { clearTimeout(timer); resolve(e.data); };
        worker.postMessage({ code: input.value });
      });
      const affichage = [result.out, result.value ? "Résultat : " + result.value : ""].filter(Boolean).join("\n");
      box.innerHTML = `<pre>${esc(result.error || affichage || "(aucun affichage — utilisez print() ou laissez une expression à la dernière ligne)")}</pre>`;
      if (!result.error) saisirCode(id, input.value);
    } catch (e) { box.textContent = e.message || String(e); }
  }

  /* ---------------- actions liées à l'interface ---------------- */
  function importVue() { S.modeImport = "prof"; S.vue = "import"; S.message = ""; S.fichiers = {}; afficher(); }
  function importLibre() { S.modeImport = "libre"; S.vue = "import"; S.message = ""; S.fichiers = {}; afficher(); }
  function importProf() { if (!(typeof T === "function" && T())) { S.message = "Cette action est réservée au compte enseignant."; afficher(); return; } importVue(); }
  function lancerLibre() {
    try {
      if (S.modeImport !== "libre") throw new Error("Utilisez l’espace enseignant pour publier un sujet.");
      const s = sujetDepuisFormulaire();
      if (!s.avec_corrige) throw new Error("Pour l’entraînement libre, importez aussi le corrigé. Sans corrigé, demandez un sujet publié par l’enseignant.");
      s.publie = false; s.source = "Entraînement personnel"; s.source_base = false;
      if (S.fichiers.sujet && S.fichiers.sujet.binaire) s.pdfSujetUrl = URL.createObjectURL(new Blob([S.fichiers.sujet.binaire], { type: "application/pdf" }));
      const locaux = lire(CLE_SUJETS, []).filter((x) => x.id !== s.id);
      const localPersistant = { ...s }; delete localPersistant.pdfSujetUrl; locaux.push(localPersistant); ecrire(CLE_SUJETS, locaux);
      S.sujet = s;
      const nom = prompt("Prénom et nom (pour le rapport local) :", "");
      if (nom === null) return;
      const [prenom, ...reste] = String(nom).trim().split(/\s+/);
      nouvelleCopie(s, { prenom: prenom || "", nom: reste.join(" "), classe: s.classe || "" });
      S.vue = "epreuve"; S.fichiers = {}; brancherSurveillance(true); lancerMinuteur(); afficher();
    } catch (e) { S.message = e.message || String(e); afficher(); }
  }
  async function ouvrirParCode() {
    const code = String((A("ev-code-sujet") || {}).value || "").trim();
    if (!code) { alert("Entrez le code / numéro communiqué par l’enseignant."); return; }
    let sujet = S.sujets.find((x) => x.publie !== false && String(x.code_acces || "") === code);
    if (!sujet) {
      S.chargement = "Recherche du sujet…"; afficher();
      try {
        const { data, error } = await sb.rpc("sujet_exam_par_code", { p_code: code });
        if (error) throw error;
        if (data) {
          let contenu = data.contenu || {};
          if (typeof contenu === "string") { try { contenu = JSON.parse(contenu); } catch (_) { contenu = {}; } }
          sujet = { ...data, ...contenu, id: data.id, code_acces: code, source_base: true, avec_corrige: false };
          if (sujet.pdf_path) {
            const fichier = await sb.storage.from("teaching-resources").createSignedUrl(sujet.pdf_path, 4 * 60 * 60);
            if (fichier.error) throw fichier.error;
            sujet.sujet_url = fichier.data.signedUrl;
          }
          S.sujets.push(sujet);
        }
      } catch (e) { S.chargement = ""; S.message = "Recherche impossible : " + (e.message || String(e)); afficher(); return; }
      S.chargement = "";
    }
    if (!sujet) { S.message = "Aucun sujet trouvé pour ce code. Vérifiez le numéro auprès de l’enseignant."; afficher(); return; }
    ouvrir(sujet.id);
  }
  function retour() { S.vue = S.copie && !S.copie.terminee ? "epreuve" : "eleve"; afficher(); }
  function retourAccueil() { S.vue = "eleve"; S.rapport = null; S.copie = null; S.sujet = null; chargerSujets(); afficher(); }

  async function fichier(f, cible) {
    if (!f) return;
    try { S.message = ""; await lireFichier(f, cible); } catch (e) { S.message = e.message; afficher(); }
  }

  function sujetDepuisFormulaire() {
    const v = (id) => { const el = A(id); return el ? el.value.trim() : ""; };
    const texteSujet = (S.fichiers.sujet && S.fichiers.sujet.texte) || v("ev-tsujet");
    const texteCorrige = (S.fichiers.corrige && S.fichiers.corrige.texte) || v("ev-tcor");
    return genererSujet({
      titre: v("ev-titre") || "Sujet importé", matiere: v("ev-matiere") || "NSI",
      classe: v("ev-classe"), duree: (v("ev-duree") || "210") + " min", dureeMin: v("ev-duree"),
      texteSujet, texteCorrige,
      pdfSujet: S.fichiers.sujet && S.fichiers.sujet.texte ? "" : "",
    });
  }

  function analyser() {
    try {
      const s = sujetDepuisFormulaire();
      const z = A("ev-analyse");
      if (z) z.innerHTML = `<div class="ev-message">${s.questions.length} questions reconnues · barème ${nb(s.bareme_total)} points · corrigé ${s.avec_corrige ? "détecté pour " + s.questions.filter((q) => q.answer).length + " question(s)" : "non fourni (agent IA ou correction indicative)"}</div>
        <table class="tb ev-tb"><tr><th>Q</th><th>Énoncé</th><th>Points</th><th>Corrigé</th></tr>
        ${s.questions.map((q) => `<tr><td>${q.num}</td><td>${esc(q.text.slice(0, 140))}${q.text.length > 140 ? "…" : ""}</td><td>${nb(q.points)}</td><td>${q.answer ? "✔" : "—"}</td></tr>`).join("")}</table>`;
      S.sujet = s;
    } catch (e) { S.message = e.message; afficher(); }
  }

  async function publierSujet() {
    try {
      if (!(typeof T === "function" && T())) throw new Error("Seul le compte enseignant peut publier un sujet.");
      const s = sujetDepuisFormulaire();
      if (!s.avec_corrige) throw new Error("Ajoutez le corrigé de l’enseignant avant la publication de l’épreuve.");
      const demandeCode = String((A("ev-code-admin") || {}).value || "").trim();
      if (demandeCode && !/^\d{8}$/.test(demandeCode)) throw new Error("Le code personnalisé doit contenir exactement 8 chiffres.");
      s.code_acces = demandeCode || String(Math.floor(10000000 + Math.random() * 90000000));
      if (S.fichiers.sujet && S.fichiers.sujet.binaire) {
        const blob = new Blob([S.fichiers.sujet.binaire], { type: "application/pdf" });
        if (blob.size > 20 * 1024 * 1024) throw new Error("Le PDF du sujet dépasse la limite de 20 Mo.");
        const chemin = `exam-papers/${s.id}.pdf`;
        const depotPDF = await sb.storage.from("teaching-resources").upload(chemin, blob, { upsert: true, contentType: "application/pdf" });
        if (depotPDF.error) throw new Error("Dépôt du PDF impossible : " + depotPDF.error.message);
        s.pdf_path = chemin;
      }
      s.publie = true;
      S.sujet = s;
      const resultat = await publier(s);
      if (!resultat.enLigne) throw new Error("Publication en ligne échouée : " + (resultat.erreurBase || "base indisponible") + ". Le sujet n'est pas accessible par code.");
      S.message = `Sujet publié. Code / numéro à communiquer aux élèves : ${s.code_acces}.`;
    } catch (e) { S.message = e.message || String(e); }
    afficher();
  }

  function enregistrerAgent() {
    const sel = A("ev-agent"), cle = A("ev-cle");
    if (sel) { const [id, url] = sel.value.split("|"); ecrire(CLE_MODELE, id); ecrire(CLE_ENDPOINT, url); }
    if (cle) ecrire(CLE_CLE_IA, cle.value.trim());
    const e = A("ev-agent-etat"); if (e) e.textContent = "Agent enregistré pour ce navigateur.";
  }

  async function testerAgent() {
    const e = A("ev-agent-etat");
    if (e) e.textContent = "Test en cours…";
    try {
      const r = await appelIA([{ role: "user", content: "Réponds uniquement par ce JSON : {\"ok\":true}" }], 20);
      if (e) e.textContent = "Agent disponible (" + (r.modele || "?") + ", " + r.source + ").";
    } catch (err) { if (e) e.textContent = "Échec : " + err.message; }
  }

  function saisir(id, v) {
    S.reponses[id] = v;
    if (S.copie) { S.copie.reponses = S.reponses; ecrire(CLE_SESSION, S.copie); }
  }
  function saisirCode(id, v) {
    S.reponses[id + "__python"] = v;
    if (S.copie) { S.copie.reponses = S.reponses; ecrire(CLE_SESSION, S.copie); }
  }
  function reponseQuestion(id) {
    const texte = String(S.reponses[id] || "").trim();
    const code = String(S.reponses[id + "__python"] || "").trim();
    return [texte, code ? "Code Python :\n" + code : ""].filter(Boolean).join("\n\n");
  }
  function modifierQuestion(id, champ, valeur) {
    if (!S.sujet) return;
    const q = S.sujet.questions.find((x) => x.id === id);
    if (!q || !q.editable || !["titre", "text", "points"].includes(champ)) return;
    q[champ] = champ === "points" ? Math.max(0, Math.min(20, Number(valeur) || 0)) : String(valeur || "");
    const persistent = lire(CLE_SUJETS, []);
    const index = persistent.findIndex((x) => x.id === S.sujet.id);
    if (index >= 0) persistent[index] = S.sujet; else persistent.push(S.sujet);
    ecrire(CLE_SUJETS, persistent);
  }
  function ajouterQuestion(ex) {
    if (!S.sujet) return;
    const qs = S.sujet.questions.filter((q) => q.ex === ex);
    const id = "anncustom_" + Date.now().toString(36);
    S.sujet.questions.push({ id, num: qs.length + 1, ex, titre: "Question à compléter", text: "", points: 0, type: "text", editable: true });
    const persistent = lire(CLE_SUJETS, []); const index = persistent.findIndex((x) => x.id === S.sujet.id);
    if (index >= 0) persistent[index] = S.sujet; else persistent.push(S.sujet); ecrire(CLE_SUJETS, persistent);
    afficher();
    const title = document.querySelector && document.querySelector(`[data-qtitle="${id}"]`);
    if (title) title.focus();
  }

  function parserQuestionsAnnale(texte) {
    const lignes = String(texte || "").replace(/\r/g, "").split("\n");
    const qs = []; let exercice = 1, partie = "", courant = null, numero = 0;
    const pousser = () => {
      if (!courant) return;
      const corps = String(courant.text || "").replace(/\n{2,}/g, "\n").trim();
      if (corps.length > 12) {
        numero++;
        const extrait = corps.split("\n").find((x) => x.trim()) || "";
        qs.push({ id: `annq${qs.length + 1}`, ex: exercice, ex_num: exercice, num: numero, partie,
          titre: extrait.replace(/^\d{1,2}[.)]?\s*/, "").slice(0, 95),
          text: corps, points: pointsDe(corps), editable: true,
          type: /\bdef\s+|\bSELECT\b|\bPython\b|\bSQL\b/i.test(corps) ? "code" : "text",
          mode: /\bSELECT\b|\bSQL\b/i.test(corps) ? "sql" : /\bdef\s+|\bPython\b/i.test(corps) ? "python" : null });
      }
      courant = null;
    };
    for (const raw of lignes) {
      const line = raw.trim(); if (!line) { if (courant) courant.text += "\n"; continue; }
      const ex = line.match(/^exercice\s*(?:n[°º]?\s*)?(\d{1,2})\b\s*[:.)—–-]?\s*(.*)$/i);
      if (ex) { pousser(); exercice = parseInt(ex[1], 10) || exercice; numero = 0; partie = ""; continue; }
      const p = line.match(/^partie\s+([A-Z0-9]+)\b\s*[:.)—–-]?\s*(.*)$/i);
      if (p) { pousser(); partie = "Partie " + p[1].toUpperCase() + (p[2] ? " — " + p[2].slice(0, 90) : ""); continue; }
      const q = line.match(/^(?:question\s*)?(\d{1,2})\s*[.) :]\s+(.+)$/i);
      if (q && line.length < 360) { pousser(); courant = { text: q[2] }; continue; }
      if (courant) courant.text += (courant.text ? "\n" : "") + line;
    }
    pousser();
    if (qs.length < 3) return null;
    const total = qs.reduce((sum, q) => sum + (Number(q.points) || 0), 0);
    const suggere = total === 0 || Math.abs(total - 20) > 0.5;
    if (total > 0 && !suggere) qs.forEach((q) => { q.points = Number(q.points) || 0; });
    else {
      const exercices = [...new Set(qs.map((q) => q.ex))];
      const enveloppe = 20 / exercices.length;
      exercices.forEach((ex) => {
        const groupe = qs.filter((q) => q.ex === ex);
        groupe.forEach((q, i) => { q.points = i === groupe.length - 1
          ? Math.round((enveloppe - groupe.slice(0, -1).reduce((s, z) => s + z.points, 0)) * 100) / 100
          : Math.round(enveloppe / groupe.length * 100) / 100; });
      });
    }
    return { questions: qs, bareme_total: 20, bareme_suggere: suggere };
  }

  async function importerPdfAnnale(input) {
    const fichier = input && input.files && input.files[0];
    if (!fichier || !S.sujet || !S.sujet.annale) return;
    if (fichier.size > 20 * 1024 * 1024) { alert("Le PDF dépasse la limite de 20 Mo."); input.value = ""; return; }
    S.chargement = "Lecture du PDF local et extraction des questions…"; afficher();
    try {
      const donnees = await fichier.arrayBuffer();
      const pages = await extrairePdf(donnees, "annale-upload-" + Date.now() + ".pdf");
      const resultat = parserQuestionsAnnale((pages || []).map((p) => p.texte).join("\n"));
      if (!resultat || !resultat.questions.length) throw new Error("Aucune question numérotée n’a été reconnue. Le document est peut-être un scan image.");
      S.sujet.questions = resultat.questions;
      S.sujet.pdfQuestionsReelles = true;
      S.sujet.bareme_suggere = resultat.bareme_suggere;
      S.sujet.mode_questions = resultat.bareme_suggere
        ? "Questions extraites du PDF local · barème indicatif réparti par exercice et question (modifiable)"
        : "Questions et barème extraits du PDF";
      const sujets = lire(CLE_SUJETS, []), i = sujets.findIndex((x) => x.id === S.sujet.id);
      if (i >= 0) sujets[i] = S.sujet; else sujets.push(S.sujet);
      ecrire(CLE_SUJETS, sujets);
      if (S.copie) { S.copie.reponses = S.reponses; ecrire(CLE_SESSION, S.copie); }
      S.chargement = ""; afficher();
    } catch (e) {
      S.chargement = ""; afficher(); alert("Extraction impossible : " + (e.message || e));
    }
  }

  async function questionsDepuisPdf(url) {
    try {
      const ctrl = new AbortController(); const timeout = setTimeout(() => ctrl.abort(), 12000);
      let response;
      try { response = await fetch(url, { mode: "cors", signal: ctrl.signal }); } finally { clearTimeout(timeout); }
      if (!response.ok) return null;
      const taille = Number(response.headers && response.headers.get("content-length") || 0);
      if (taille > 20 * 1024 * 1024) return null;
      const donnees = await response.arrayBuffer();
      if (donnees.byteLength > 20 * 1024 * 1024) return null;
      const pages = await extrairePdf(donnees, "annale-" + Date.now() + ".pdf");
      return parserQuestionsAnnale((pages || []).map((p) => p.texte).join("\n"));
    } catch (_) { return null; }
  }

  async function ouvrirAnnale(encodedKey) {
    if (!A("ev")) {
      if (typeof go === "function" && typeof page !== "undefined") {
        page = "eleves";
        await go();
      }
      if (!A("ev")) { alert("Impossible d’ouvrir l’espace d’épreuve. Vérifiez votre connexion élève."); return; }
    }
    try {
      const key = decodeURIComponent(encodedKey);
      const parts = key.split("|");
      const ann = (typeof ANN !== "undefined" ? ANN : []).find((x) => String(x.annee_bac) === parts[0] && x.centre === parts[1] && String(x.variante || "") === parts.slice(2).join("|"));
      if (!ann || !ann.sujet_url) throw new Error("Cette annale n’a pas de PDF disponible.");
      S.chargement = "Lecture du PDF et repérage des exercices et questions…"; afficher();
      const extraitPdf = await questionsDepuisPdf(ann.sujet_url);
      S.chargement = "";
      const themes = String(ann.contenu || "").split(/\s*\|\s*/).map((x) => x.trim()).filter(Boolean);
      const prompts = themes.length ? themes : ["Sujet complet — répondez à l’ensemble des exercices du PDF ouvert ci-dessus."];
      const questions = extraitPdf ? extraitPdf.questions : prompts.map((txt, i) => ({
        id: "annq" + (i + 1), num: i + 1, ex: i + 1, titre: txt.replace(/^Ex\s*\d+\s*:\s*/i, "").slice(0, 100),
        text: txt, points: Math.round((20 / prompts.length) * 100) / 100,
        type: /SQL|Python|programmation|code/i.test(txt) ? "code" : "text", mode: /SQL/i.test(txt) ? "sql" : /Python|programmation/i.test(txt) ? "python" : null, editable: true,
      }));
      const sujet = {
        id: "annale_" + Date.now().toString(36), titre: `Bac NSI ${ann.annee_bac} — ${ann.centre}${ann.variante ? " — " + ann.variante : ""}`,
        matiere: "NSI Terminale", classe: "Terminale", duree: 210, duree_label: "3 h 30", bareme_total: 20,
        questions, avec_corrige: false, publie: false, annale: true, pdfQuestionsReelles: !!extraitPdf,
        bareme_suggere: extraitPdf ? extraitPdf.bareme_suggere : true,
        mode_questions: extraitPdf ? (extraitPdf.bareme_suggere ? "Questions extraites du PDF · barème indicatif réparti sur 20" : "Questions et barème extraits du PDF") : "Structure de secours à partir des thèmes catalogue · ajoutez les sous-questions du PDF et ajustez le barème",
        sujet_url: ann.sujet_url, corrections: ann.corrections || [], source: ann.src || "Annale du baccalauréat", cree: new Date().toISOString(),
      };
      S.sujets.push(sujet); ecrire(CLE_SUJETS, S.sujets);
      const nom = prompt("Prénom et nom (pour le rapport de cette annale) :", "");
      if (nom === null) return;
      const [prenom, ...reste] = String(nom).trim().split(/\s+/);
      S.sujet = sujet;
      nouvelleCopie(sujet, { prenom: prenom || "", nom: reste.join(" "), classe: "Terminale" });
      S.vue = "epreuve"; brancherSurveillance(true); lancerMinuteur(); afficher();
    } catch (e) { S.message = e.message || String(e); S.vue = "eleve"; afficher(); }
  }

  function ouvrir(id) {
    const sujet = S.sujets.find((s) => s.id === id);
    if (!sujet) return;
    const eleve = { nom: "", prenom: "", classe: sujet.classe || "" };
    const c = reprendreCopie();
    if (c && c.sujet === id) { S.sujet = sujet; S.vue = "epreuve"; brancherSurveillance(true); lancerMinuteur(); afficher(); return; }
    const nom = prompt("Prénom et nom de l'élève (pour le dossier téléchargé) :", "");
    if (nom === null) return;
    const [prenom, ...reste] = String(nom).trim().split(/\s+/);
    eleve.prenom = prenom || ""; eleve.nom = reste.join(" ");
    S.sujet = sujet;
    nouvelleCopie(sujet, eleve);
    S.vue = "epreuve";
    brancherSurveillance(true);
    lancerMinuteur();
    afficher();
  }

  function reprendre() {
    if (!reprendreCopie()) { S.message = "Épreuve introuvable ou déjà remise."; S.vue = "eleve"; afficher(); return; }
    S.vue = "epreuve"; brancherSurveillance(true); lancerMinuteur(); afficher();
  }

  function abandonner() {
    if (!confirm("Abandonner l'épreuve ? La copie sera supprimée.")) return;
    try { localStorage.removeItem(CLE_SESSION); } catch (e) {}
    S.copie = null; S.sujet = null; S.rapport = null; brancherSurveillance(false); arreterMinuteur();
    S.vue = "eleve"; afficher();
  }

  function soumettre() { corrigerCopie(); }

  function init() {
    chargerSujets();
    S.vue = "eleve"; S.message = "";
    afficher();
  }

  return {
    init, import: importVue, importLibre, importProf, lancerLibre, ouvrirParCode, retour, retourAccueil, fichier, analyser, publier: publierSujet,
    enregistrerAgent, testerAgent, saisir, saisirCode, modifierQuestion, ajouterQuestion, runExamPython, importerPdfAnnale, parserQuestionsAnnale, extraireTextePdf: async (bytes, nom) => extrairePdf(bytes, nom), ouvrir, ouvrirAnnale, reprendre, abandonner, soumettre,
    telecharger: telechargerDossier, relancer, supprimer, exporter: exporterSujet, importerJson: importerSujetJson,
    // API de test / d'intégration
    decouper, decouperCorrige, genererSujet, corrigerFourni, corrigerIndicatif, bilan,
    dossierHTML, etat: () => S, sujet: () => sujetDepuisFormulaire, configIA, modeles: MODELES_GRATUITS,
    corrigerSerie: async (paquet) => {
      const messages = [
        { role: "system", content: "Tu es un professeur de NSI Terminale. Corrige chaque exercice avec bienveillance et rigueur selon son barème. Réponds uniquement en JSON : {\"score\": nombre, \"appreciation\": texte, \"details\":[{\"id\":texte,\"score\":nombre,\"commentaire\":texte,\"correction\":texte}]}. Pour chaque exercice attribue un score entre 0 et son maximum, explique les erreurs et donne la correction." },
        { role: "user", content: JSON.stringify(paquet).slice(0, 24000) },
      ];
      const r = await appelIA(messages, 3500);
      return JSON.parse(String(r.contenu).replace(/^```(?:json)?|```$/g, "").trim());
    },
  };
})();

if (typeof window !== "undefined") window.EVAL = EVAL;

async function vueEleves() {
  return `<h2>🧑‍🎓 Espace élèves — sujets importés et surveillés</h2>
  <p class="mu">Votre enseignant importe un sujet (PDF ou texte) et son corrigé : vous le composez ici pendant <b>3 h 30</b>, avec surveillance anti-triche. À la remise, la copie est corrigée avec le corrigé fourni — ou par un agent IA gratuit s'il n'y en a pas — et vous téléchargez un dossier complet : sujet, réponses, note, corrigé, commentaires et rapport de surveillance.</p>
  <div id="ev"><p class="mu">Chargement…</p></div>`;
}
