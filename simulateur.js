/* ============================================================
   Simulateur d'examen — Première NSI
   Banque : data/qcm.js (window.QCM_DATA), générée par tools/build-qcm.py à
   partir des 7 sujets de QCM fournis par l'enseignant.
   Rendu dans le conteneur #sim de la page « Simulateur » : aucun style global,
   aucun identifiant en conflit avec le reste du site.
   ============================================================ */
const QCM = (() => {
  const DATA = window.QCM_DATA || { modules: {}, questions: [] };
  const QS = DATA.questions || [], MODS = DATA.modules || {};
  const MODS_N = Object.keys(MODS).map(Number).sort((a, b) => a - b);
  const PAR_MODULE = 6;                       // questions tirées par module
  const TOTAL = MODS_N.length * PAR_MODULE;   // 42
  const DUREE = 2 * 3600;                     // 2 h
  const LETTRES = ["A", "B", "C", "D"];
  const CLE = "bacnsi_sim_state";             // session en cours (reprise)
  const CLE_FIN = "bacnsi_sim_fin";           // dix derniers résultats (local)

  let S = null;        // état de la session
  let tick = null;     // minuterie
  let modal = false;   // alerte de surveillance affichée

  const C = () => document.getElementById("sim");
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const br = (s) => esc(s).replace(/\n/g, "<br>");
  const melange = (t) => { const a = [...t]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const temps = (s) => [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((x) => String(x).padStart(2, "0")).join(":");

  const questions = () => (S ? S.questions : []);
  const note = (n, tot) => (tot ? (20 * n / tot).toFixed(1).replace(".", ",") : "0");
  const repondues = () => (S ? S.reponses.filter((r) => r).length : 0);

  /* ---------- stockage local ---------- */
  const sauver = () => { try { localStorage.setItem(CLE, JSON.stringify({ ...S, ts: Date.now() })); } catch (e) {} };
  function relire() {
    try {
      const r = JSON.parse(localStorage.getItem(CLE) || "null");
      if (!r || !Array.isArray(r.questions) || !r.questions.length || r.fini) return null;
      if (Date.now() - (r.ts || 0) > 6 * 3600 * 1000) { localStorage.removeItem(CLE); return null; }
      return r;
    } catch (e) { return null; }
  }
  const historique = () => { try { return JSON.parse(localStorage.getItem(CLE_FIN) || "[]"); } catch (e) { return []; } };
  function archiver() {
    try {
      const h = historique();
      h.unshift({ nom: S.nom, prenom: S.prenom, classe: S.classe, note: note(S.score, questions().length),
                  score: S.score, total: questions().length, date: new Date().toISOString(), alertes: S.alertes });
      localStorage.setItem(CLE_FIN, JSON.stringify(h.slice(0, 10)));
    } catch (e) {}
  }

  /* ---------- tirage des questions ---------- */
  function tirer(parModule = PAR_MODULE, seulement = null) {
    const out = [];
    MODS_N.forEach((m) => {
      if (seulement && m !== seulement) return;
      out.push(...melange(QS.filter((q) => q.m === m)).slice(0, parModule));
    });
    return out.map((q) => ({ m: q.m, q: q.q, c: melange(q.c), a: q.a }));
  }

  /* ---------- cycle de vie ---------- */
  const champ = (f, nom) => { const e = f.elements && f.elements[nom] ? f.elements[nom] : f[nom]; return e && typeof e.value === "string" ? e : { value: "", checked: false }; };
  function demarrer(f) {
    const nom = champ(f, "nom").value.trim(), prenom = champ(f, "prenom").value.trim(), classe = champ(f, "classe").value.trim();
    if (!nom || !prenom || !classe) { alert("Renseignez votre nom, votre prénom et votre classe (ou utilisez l'entraînement libre, à droite)."); return; }
    const qs = tirer();
    S = { nom, prenom, classe, email: champ(f, "email").value.trim(), questions: qs, reponses: new Array(qs.length).fill(null),
          i: 0, reste: DUREE, score: 0, alertes: 0, fini: false, surveille: !!champ(f, "surveille").checked, debut: Date.now() };
    sauver(); afficher(); scrollTo(0, 0);
  }
  function entrainer(m) {
    /* m = 0 : tous les modules (14 questions au hasard) ; m = 1..7 : ce module (12 questions) */
    S = null;
    const qs = m === 0
      ? melange(QS).slice(0, 14).map((q) => ({ m: q.m, q: q.q, c: melange(q.c), a: q.a }))
      : tirer(12, m);
    S = { nom: "Entraînement", prenom: "", classe: "libre", questions: qs, reponses: new Array(qs.length).fill(null),
          i: 0, reste: 0, score: 0, alertes: 0, fini: false, libre: true, surveille: false };
    afficher(); scrollTo(0, 0);
  }
  function rejouer() { S = null; modal = false; afficher(); scrollTo(0, 0); }
  const quitter = rejouer;
  function terminer(auto) {
    if (!S || S.fini) return;
    clearInterval(tick); tick = null;
    S.score = S.questions.reduce((n, q, k) => n + (S.reponses[k] === q.a ? 1 : 0), 0);
    S.fini = true; S.fin = Date.now(); S.expire = !!auto;
    archiver(); try { localStorage.removeItem(CLE); } catch (e) {}
    afficher(); scrollTo(0, 0);
  }
  function confirmerFin() {
    if (!S || S.fini) return;
    const vides = S.reponses.filter((r) => !r).length;
    if (vides && !confirm(`Il reste ${vides} question(s) sans réponse. Terminer quand même ?`)) return;
    terminer(false);
  }

  /* ---------- minuterie ---------- */
  function battement() {
    if (!S || S.fini) { clearInterval(tick); return; }
    S.reste--; sauver();
    const t = document.getElementById("sim-timer");
    if (t) { t.textContent = temps(S.reste); t.classList.toggle("warn", S.reste <= 600); }
    if (S.reste <= 0) { clearInterval(tick); alert("Temps écoulé : votre copie est remise automatiquement."); terminer(true); }
  }

  /* ---------- vues ---------- */
  function afficher() {
    const box = C();
    if (!box) return;
    clearInterval(tick); tick = null;
    try { box.innerHTML = S ? (S.fini ? vueResultats() : vueEpreuve()) : vueAccueil(); }
    catch (err) { box.innerHTML = `<p class="ko">Erreur du simulateur : ${esc(err.message)}</p>`; return; }
    if (S && !S.fini && !S.libre) tick = setInterval(battement, 1000);
    const m = document.getElementById("sim-modal");
    if (m) m.style.display = modal ? "flex" : "none";
  }

  function vueAccueil() {
    const h = historique();
    const parMod = MODS_N.map((m) => ({ m, n: QS.filter((q) => q.m === m).length }));
    return `
    <p class="mu">Épreuve type de <b>2 h</b> : <b>${TOTAL} questions</b> à choix unique tirées au hasard dans une banque de <b>${QS.length} questions</b> couvrant les ${MODS_N.length} modules du programme de Première. Note sur 20, détail par module, correction détaillée et export PDF. La session est sauvegardée sur l'appareil : on peut fermer l'onglet et reprendre, le chronomètre continuant de courir.</p>
    <div class="kpis simkpi">${parMod.map((p) => `<div class="card kpi"><span class="stat">${p.n}</span><span>module ${p.m}</span><small class="mu">${esc(MODS[p.m])}</small></div>`).join("")}</div>
    <div class="simgrid">
      <div class="card">
        <h3>Examen complet (2 h)</h3>
        <form onsubmit="return QCM.lancer(event)">
          <div class="simrow">
            <label>Nom <span class="req">*</span><input name="nom" autocomplete="family-name" value="${esc(S?.nom || "")}"></label>
            <label>Prénom <span class="req">*</span><input name="prenom" autocomplete="given-name" value="${esc(S?.prenom || "")}"></label>
          </div>
          <div class="simrow">
            <label>Classe <span class="req">*</span><input name="classe" placeholder="1re NSI 2" value="${esc(S?.classe || "")}"></label>
            <label>Email (facultatif)<input name="email" type="email" value="${esc(S?.email || "")}"></label>
          </div>
          <label class="simcheck"><input type="checkbox" name="surveille"> Signaler les sorties de page pendant l'épreuve (facultatif)</label>
          <p class="note">⏱ 2 h · ${TOTAL} questions · ${PAR_MODULE} par module · une seule réponse par question.</p>
          <button type="submit">Commencer l'épreuve</button>
          <button type="button" class="sec" onclick="QCM.imprimerSujet()">🖨 Imprimer un sujet vierge</button>
        </form>
      </div>
      <div class="card">
        <h3>Entraînement libre</h3>
        <p class="mu">Sans chronomètre, avec la correction immédiate après chaque question :</p>
        <div class="chips">
          <button class="chip" onclick="QCM.entrainer(0)">Tous les modules <small>14 questions</small></button>
          ${parMod.map((p) => `<button class="chip" onclick="QCM.entrainer(${p.m})">M${p.m} <small>${p.n}</small></button>`).join("")}
        </div>
        <p class="mu"><small>${parMod.map((p) => `<b>${p.m}</b> · ${esc(MODS[p.m])}`).join(" — ")}</small></p>
        ${h.length ? `<details><summary>Mes derniers résultats sur cet appareil</summary><table class="tb"><tr><th>Date</th><th>Élève</th><th>Note</th><th>Score</th></tr>${h.map((x) => `<tr><td>${new Date(x.date).toLocaleDateString("fr-FR")}</td><td>${esc(x.prenom || "")} ${esc(x.nom)}${x.classe ? " · " + esc(x.classe) : ""}</td><td><b>${x.note}/20</b></td><td>${x.score}/${x.total}</td></tr>`).join("")}</table></details>` : ""}
      </div>
    </div>`;
  }

  function vueEpreuve() {
    const q = S.questions[S.i], rep = S.reponses[S.i], pct = Math.round(100 * (S.i + 1) / S.questions.length);
    const montrer = S.libre && !!rep;
    return `
    <div class="simhead">
      <div><b>${esc(S.prenom)} ${esc(S.nom)}</b> <span class="tag">${esc(S.classe)}</span></div>
      ${S.libre ? `<span class="tag">Entraînement libre</span>` : `<div class="simtimer ${S.reste <= 600 ? "warn" : ""}" id="sim-timer">${temps(S.reste)}</div><button class="sec" onclick="QCM.confirmerFin()">Terminer</button>`}
    </div>
    <div class="simbar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i><span>Question ${S.i + 1} / ${S.questions.length} (${pct} %) · ${repondues()} réponse(s)</span></div>
    <div class="card simq">
      <div class="module-badge">Module ${q.m} · ${esc(MODS[q.m] || "")}</div>
      <h3 class="simq-t">${br(q.q)}</h3>
      <div class="simchoices">${q.c.map((c, k) => {
        const sel = rep === c, bon = montrer && c === q.a, faux = montrer && sel && c !== q.a;
        return `<label class="simchoice${sel ? " sel" : ""}${bon ? " bon" : ""}${faux ? " faux" : ""}"><input type="radio" name="simq" ${sel ? "checked" : ""} ${montrer ? "disabled" : ""} onchange="QCM.repondre(${k})"><span><b>${LETTRES[k]}.</b> ${esc(c)}</span></label>`;
      }).join("")}</div>
      ${montrer ? `<p class="simfb ${rep === q.a ? "ok" : "ko"}">${rep === q.a ? "✔ Bonne réponse." : `✘ Réponse incorrecte — la bonne réponse est <b>${esc(q.a)}</b>.`}</p>` : ""}
    </div>
    <div class="simnav">
      <button class="sec" onclick="QCM.aller(-1)" ${S.i === 0 ? "disabled" : ""}>← Précédent</button>
      <span class="mu">${S.i + 1} / ${S.questions.length}</span>
      ${S.i === S.questions.length - 1
        ? `<button onclick="${S.libre ? "QCM.terminer(false)" : "QCM.confirmerFin()"}">${S.libre ? "Voir mon score" : "Terminer et voir ma note"}</button>`
        : `<button onclick="QCM.aller(1)">Suivant →</button>`}
    </div>`;
  }

  function vueResultats() {
    const tot = S.questions.length, pc = Math.round(100 * S.score / tot);
    const duree = S.libre ? "—" : (S.reste > 0 ? Math.round((DUREE - S.reste) / 60) + " min" : "2 h (temps écoulé)");
    const detail = MODS_N.filter((m) => S.questions.some((q) => q.m === m)).map((m) => {
      const idx = S.questions.map((q, k) => ({ q, k })).filter((x) => x.q.m === m);
      const ok = idx.filter((x) => S.reponses[x.k] === x.q.a).length;
      return `<tr><td><b>M${m}</b> ${esc(MODS[m])}</td><td><b>${ok}/${idx.length}</b></td><td style="width:38%"><div class="simbar mini"><i style="width:${Math.round(100 * ok / idx.length)}%"></i></div></td></tr>`;
    }).join("");
    return `
    <h3>📊 ${S.libre ? "Entraînement terminé" : "Résultats"} — ${esc((S.prenom + " " + S.nom).trim())}</h3>
    <div class="card simscore">
      <div class="simcircle ${S.score / tot >= 0.5 ? "good" : "bad"}"><span>${note(S.score, tot)}</span><small>/20</small></div>
      <div>
        <p><b>${S.score} / ${tot}</b> bonnes réponses (${pc} %)</p>
        <p class="mu">${S.libre ? "Entraînement libre, sans chronomètre." : `Durée utilisée : ${duree} · ${S.alertes ? `<b class="ko">${S.alertes} sortie(s) de page</b>` : "aucune sortie de page"}`}</p>
        <p class="mu"><small>Note = 20 × score / ${tot}. Une seule réponse correcte par question, sans point négatif.</small></p>
      </div>
    </div>
    <div class="card"><h3>Détail par module</h3><table class="tb">${detail}</table></div>
    <details class="card" open><summary><b>Correction détaillée (${tot} questions)</b></summary>
      <ol class="simcorr">${S.questions.map((q, k) => { const r = S.reponses[k], ok = r === q.a;
        return `<li class="${ok ? "ok" : "ko"}"><p>${br(q.q)}</p><p class="mu">Module ${q.m} · votre réponse : ${r ? esc(r) : "<i>aucune</i>"}${ok ? "" : ` · <b class="ok">bonne réponse : ${esc(q.a)}</b>`}</p></li>`; }).join("")}</ol>
    </details>
    <div class="simnav">
      <button onclick="QCM.pdf()">📄 Exporter en PDF</button>
      <button class="sec" onclick="QCM.rejouer()">↻ Recommencer</button>
    </div>`;
  }

  /* ---------- interactions ---------- */
  function repondre(k) {
    if (!S || S.fini) return;
    if (S.libre && S.reponses[S.i]) return;       // entraînement : une seule tentative
    S.reponses[S.i] = S.questions[S.i].c[k];
    if (!S.libre) sauver();
    afficher();
  }
  function aller(d) {
    if (!S || S.fini) return;
    const n = S.i + d;
    if (n < 0 || n >= S.questions.length) return;
    S.i = n; if (!S.libre) sauver(); afficher(); scrollTo(0, 0);
  }

  /* ---------- sujet vierge à imprimer ---------- */
  function imprimerSujet() {
    const qs = tirer();
    const w = window.open("", "_blank");
    if (!w) { alert("Autorisez les fenêtres surgissantes pour imprimer le sujet."); return; }
    const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Sujet QCM — Première NSI</title>
<style>body{font:12px/1.5 system-ui,sans-serif;margin:16mm}h1{font-size:16px}h2{font-size:13px;margin:14px 0 6px;border-bottom:1px solid #999}li{margin:4px 0 10px;page-break-inside:avoid}small{color:#555}</style></head><body>
<h1>Évaluation QCM — spécialité NSI, Première</h1><p><small>Nom : ……………………… Prénom : ……………………… Classe : ………… · Durée 2 h · ${qs.length} questions</small></p>
${MODS_N.map((m) => `<h2>Module ${m} — ${esc(MODS[m])}</h2><ol>${qs.filter((q) => q.m === m).map((q) => `<li>${esc(q.q)}<br><small>${q.c.map((c, k) => `${LETTRES[k]}. ${esc(c)}`).join(" &nbsp;·&nbsp; ")}</small></li>`).join("")}</ol>`).join("")}
<p><small>Corrigé et notation : page « Simulateur » du site BAC NSI.</small></p></body></html>`;
    w.document.write(html); w.document.close(); w.focus(); setTimeout(() => w.print(), 300);
  }

  /* ---------- export PDF ---------- */
  function chargerJsPDF(i = 0) {
    const urls = ["libs/jspdf/jspdf.umd.min.js", "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"];
    if (window.jspdf && window.jspdf.jsPDF) return Promise.resolve();
    if (i >= urls.length) return Promise.reject(new Error("jsPDF indisponible"));
    return new Promise((ok, ko) => { const s = document.createElement("script"); s.src = urls[i]; s.onload = ok; s.onerror = ko; document.head.appendChild(s); })
      .then(() => { if (!window.jspdf || !window.jspdf.jsPDF) throw new Error("x"); })
      .catch(() => chargerJsPDF(i + 1));
  }
  function pdf() {
    if (!S || !S.fini) return;
    chargerJsPDF().then(() => {
      const { jsPDF } = window.jspdf, doc = new jsPDF(), tot = S.questions.length;
      let y = 20;
      const saut = (n) => { if (y + n > 280) { doc.addPage(); y = 20; } };
      const ligne = (txt) => {
        doc.splitTextToSize(txt, 170).forEach((p) => { saut(6); doc.text(p, 20, y); y += 5.5; });
      };
      doc.setFontSize(17); doc.setTextColor(11, 46, 102); doc.text("Simulateur d'examen — Première NSI", 105, y, { align: "center" }); y += 14;
      doc.setFontSize(11); doc.setTextColor(0);
      ligne(`Élève : ${S.prenom} ${S.nom}   ·   Classe : ${S.classe}`);
      ligne(`Date : ${new Date().toLocaleString("fr-FR")}`);
      doc.setFontSize(14); doc.setTextColor(26, 143, 75);
      ligne(`Note : ${note(S.score, tot)} / 20   (${S.score} / ${tot} — ${Math.round(100 * S.score / tot)} %)`);
      doc.setFontSize(11); doc.setTextColor(0);
      ligne(S.libre ? "Entraînement libre, sans chronomètre." : `Durée utilisée : ${Math.round((DUREE - Math.max(0, S.reste)) / 60)} min · sorties de page : ${S.alertes}`);
      y += 3;
      S.questions.forEach((q, k) => {
        const r = S.reponses[k], ok = r === q.a;
        doc.setFont(undefined, "bold"); ligne(`Question ${k + 1} — ${ok ? "correcte" : "fausse"} (module ${q.m})`); doc.setFont(undefined, "normal");
        ligne(q.q);
        doc.setTextColor(ok ? 26 : 201, ok ? 143 : 58, ok ? 75 : 58);
        ligne(`Votre réponse : ${r || "aucune"}`);
        if (!ok) { doc.setTextColor(26, 143, 75); ligne(`Bonne réponse : ${q.a}`); }
        doc.setTextColor(0); y += 3;
      });
      doc.save(`Simulateur_NSI_${(S.nom || "eleve").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\w-]/g, "_")}.pdf`);
    }).catch(() => alert("L'export PDF demande Internet (ou le fichier libs/jspdf/jspdf.umd.min.js). En attendant, utilisez l'impression du navigateur (Ctrl+P)."));
  }

  /* ---------- surveillance facultative ---------- */
  function alerte() {
    if (!S || S.fini || !S.surveille) return;
    S.alertes++; sauver(); modal = true;
    const m = document.getElementById("sim-modal");
    if (m) m.style.display = "flex";
  }
  if (typeof document !== "undefined") document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") alerte(); });

  /* ---------- reprise d'une session ---------- */
  function init() {
    if (S && !S.fini) { afficher(); return; }   // épreuve déjà en mémoire : on réaffiche
    const r = relire();
    afficher();
    if (!r) return;
    if (confirm("Une épreuve est en cours sur cet appareil (le chronomètre continue). La reprendre ?")) {
      S = r; afficher();
      if (S.reste <= 0) terminer(true);
    } else { try { localStorage.removeItem(CLE); } catch (e) {} }
  }

  return {
    init, lancer: (e) => { e.preventDefault(); demarrer(e.target); return false; },
    repondre, aller, confirmerFin, terminer, rejouer, quitter, entrainer, pdf, imprimerSujet,
    fermerModal: () => { modal = false; const m = document.getElementById("sim-modal"); if (m) m.style.display = "none"; },
    etat: () => S,
  };
})();

/* Page « Simulateur » du site */
async function vueSimulateur() {
  return `<h2>🎓 Simulateur d'examen — Première NSI</h2>
  <div id="sim"><p class="mu">Chargement du simulateur…</p></div>
  <div id="sim-modal" class="simmodal" onclick="if(event.target===this)QCM.fermerModal()"><div class="card">
    <p style="font-size:40px;margin:0">⚠️</p><h3>Alerte de surveillance</h3>
    <p>Un changement d'onglet ou de fenêtre a été détecté pendant l'épreuve. Il est comptabilisé sur votre copie et dans l'export PDF.</p>
    <button onclick="QCM.fermerModal()">J'ai compris, reprendre</button>
  </div></div>`;
}
