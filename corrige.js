/* ============================================================
   Sujet corrigé — Bac blanc NSI (correction automatique)
   Données : data/bacblanc.js (window.BACBLANC), générée par
   tools/build-corrige.py — 37 questions, 25 points, 3 exercices.

   La correction est locale (aucun envoi) et s'appuie sur :
     1. une normalisation stricte (minuscules, accents, ponctuation,
        pluriels et racines) pour que « O(N²) » = « o(n2) » ;
     2. des groupes de synonymes (tools/bacblanc-corrige.py) : chaque groupe
        vaut une partie des points, ce qui évite qu'une réponse contenant un
        seul mot courant soit notée juste — défaut de la correction par
        mots-clés d'origine, où « bloqué » suffisait à valider trois états ;
     3. les valeurs numériques comparées séparément, et jamais avec un nombre
        déjà présent dans l'énoncé ;
     4. un crédit partiel dégressif, plafonné pour une réponse de deux mots ;
     5. un corrigé rédigé et un renvoi vers le chapitre de cours.
   ============================================================ */
/* Moteur exposé sous le nom BB (les données du sujet restent dans
   window.BACBLANC, chargées par data/bacblanc.js avant ce fichier). */
const BB = (() => {
  const D = window.BACBLANC || { meta: {}, questions: [] };
  const VERSION = "bac blanc 2026 — correction automatique v1";
  const QS = D.questions || [], META = D.meta || {};
  const CLE = "bacnsi_bacblanc_v1";
  const S = { reponses: {}, fini: false, resultat: null };

  const C = () => document.getElementById("bb");
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- normalisation ---------- */
  function norm(s) {
    return " " + String(s || "")
      .toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")   // accents
      .replace(/[’'`´]/g, " ")                            // apostrophes
      .replace(/[^a-z0-9]+/g, " ")                        // ponctuation -> espace
      .replace(/\s+/g, " ")
      .trim() + " ";
  }
  const NEUTRES = new Set("le la les un une des de du a au aux et ou est sont il elle on nous vous ils elles ce cet cette ces pour par dans avec sans que qui quoi dont en y ne pas plus tres il y a d l s qu c j n".split(" "));

  /* un mot-clé est trouvé s'il apparaît comme mot entier, ou comme préfixe
     (« quadratique » reconnaît « quadratique », « o(n2) » reconnaît « o(n2) ») */
  function trouve(motCle, texteNorm) {
    const k = norm(motCle).trim();
    if (!k) return false;
    if (k.includes(" ")) return texteNorm.includes(" " + k + " ");
    if (texteNorm.includes(" " + k + " ")) return true;
    if (new RegExp("(^| )" + k + "[a-z]").test(texteNorm)) return true;   // pluriel / conjugaison
    // racine commune : « identification » reconnaît « identifier »
    if (k.length >= 5 && !/[0-9]/.test(k)) {
      const racine = k.slice(0, 5);
      return texteNorm.split(" ").some((m) => m.length >= 5 && m.slice(0, 5) === racine);
    }
    return false;
  }

  /* les valeurs numériques (1000, 2, 18 ms…) sont comparées séparément :
     elles sont souvent la seule chose attendue dans une réponse courte */
  const estNombre = (k) => /^[0-9][0-9 .,]*$/.test(String(k).trim());
  const nombres = (s) => (norm(s).match(/(^| )[0-9]+/g) || []).map((x) => x.trim());

  /* ---------- évaluation d'une réponse ---------- */
  function corrigerReponse(q, reponse) {
    if (!q) return { score: 0, statut: "vide", trouves: [], attendus: [], part: 0 };
    const txt = norm(reponse), brut = String(reponse || "").trim();
    if (!brut) return { score: 0, statut: "vide", trouves: [], attendus: [], part: 0 };
    const trouves = q.keywords.filter((k) => trouve(k, txt));
    const attendus = q.keywords;

    // 1) groupes de synonymes : un groupe est satisfait si l'un de ses mots est présent ;
    //    un groupe n'est jamais satisfait par un mot déjà utilisé par un autre groupe
    let part = 0;
    const nums = nombres(reponse);
    if (q.groups && q.groups.length) {
      const pris = new Set();
      const ok = q.groups.filter((g) => {
        const k = g.find((x) => !pris.has(norm(x).trim()) && trouve(x, txt));
        if (k) { pris.add(norm(k).trim()); return true; }
        return false;
      }).length;
      part = ok / q.groups.length;
    } else {
      // 2) mots-clés seuls : les mots vides sont ignorés, les nombres comparés à part
      const disc = attendus.filter((k) => !NEUTRES.has(norm(k).trim()));
      const base = disc.length ? disc : attendus;
      const numK = base.filter(estNombre);
      const motK = base.filter((k) => !estNombre(k));
      let faits = motK.filter((k) => trouve(k, txt)).length + numK.filter((k) => nums.includes(norm(k).trim())).length;
      // une valeur numérique aussi présente dans l'énoncé n'est pas une preuve de réponse
      const dsEnonce = nombres(q.text || "");
      const utiles = numK.filter((k) => dsEnonce.includes(norm(k).trim())).length;
      part = base.length ? faits / base.length : 0;
      if (utiles === numK.length && numK.length && !motK.length) part = Math.min(part, 0.5);
    }

    // 3) longueur : une réponse de deux mots ne vaut pas une réponse rédigée
    if (brut.length < 12 && part > 0 && part < 1) part = Math.min(part, 0.5);
    //    un programme (Python ou SQL) n'est jamais juste avec un seul élément
    if (q.type === "code" && part < 0.4) part = 0;

    // 4) seuils : tout ou rien pour les réponses courtes, dégressif au-delà
    let score, statut;
    if (part >= 0.75) { score = q.points; statut = "correct"; }
    else {
      if (part >= 0.5) score = q.points * 0.75;
      else if (part >= 0.3) score = q.points * 0.5;
      else if (part >= 0.15) score = q.points * 0.25;
      else score = 0;
      score = Math.floor(score * 4) / 4;                      // quarts de point, jamais le maximum
      statut = score > 0 ? "partiel" : "incorrect";
    }
    return { score, statut, trouves, attendus, part };
  }

  function evaluer(reponses) {
    const rep = reponses || S.reponses;
    const details = QS.map((q) => ({ q, r: corrigerReponse(q, rep[q.id]) }));
    const brut = details.reduce((n, d) => n + d.r.score, 0);
    const max = QS.reduce((n, q) => n + q.points, 0);
    const note20 = Math.round((20 * brut / max) * 4) / 4;
    const parEx = {};
    details.forEach((d) => {
      const e = d.q.ex;
      parEx[e] = parEx[e] || { ok: 0, pts: 0, max: 0, n: 0 };
      parEx[e].pts += d.r.score; parEx[e].max += d.q.points; parEx[e].n++;
      if (d.r.statut === "correct") parEx[e].ok++;
    });
    const remplis = QS.filter((q) => String(rep[q.id] || "").trim()).length;
    return { details, brut, max, note20, parEx, remplis, appreciation: apprec(note20) };
  }
  const apprec = (n) => (n >= 16 ? "Excellent" : n >= 14 ? "Très bien" : n >= 12 ? "Bien" : n >= 10 ? "Passable" : "Insuffisant");

  /* ---------- persistance ---------- */
  function sauver() {
    try { localStorage.setItem(CLE, JSON.stringify({ reponses: S.reponses, modifie: Date.now() })); } catch (e) {}
  }
  function relire() {
    try {
      const r = JSON.parse(localStorage.getItem(CLE) || "null");
      if (r && r.reponses && Date.now() - (r.modifie || 0) < 12 * 3600 * 1000) S.reponses = r.reponses;
    } catch (e) {}
  }

  /* ---------- rendu ---------- */
  function afficher() {
    const box = C(); if (!box) return;
    box.innerHTML = S.fini ? vueResultat() : vueSujet();
    if (!S.fini) {
      // textarea auto-dimensionnées
      box.querySelectorAll("textarea.bb-a").forEach((t) => { t.style.height = "auto"; t.style.height = Math.max(64, t.scrollHeight) + "px"; });
      const n = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.bb : null;
      if (n) { const el = box.querySelector(`[data-bbid="${n}"]`); if (el) el.focus(); }
      majBarre();
    }
  }

  function majBarre() {
    const faits = QS.filter((q) => String(S.reponses[q.id] || "").trim()).length;
    const b = document.getElementById("bb-barre");
    if (b) b.style.width = Math.round(100 * faits / QS.length) + "%";
    const t = document.getElementById("bb-compte");
    if (t) t.textContent = `${faits} / ${QS.length} réponses`;
  }

  function vueSujet() {
    const exs = [...new Set(QS.map((q) => q.ex))].sort();
    const entete = `<div class="bb-head">
      <div>
        <span class="tag">${esc(META.duree || "")}</span>
        <span class="tag">${QS.length} questions</span>
        <span class="tag">${META.total} points ramenés sur 20</span>
      </div>
      <div class="bb-actions">
        <button class="sec" onclick="BB.imprimer()">🖨 Sujet papier</button>
        <button class="sec" onclick="BB.vider()">↺ Tout effacer</button>
      </div>
    </div>
    <div class="bb-prog"><div class="bb-track"><i id="bb-barre" style="width:0%"></i></div><small id="bb-compte">0 / ${QS.length} réponses</small></div>
    <p class="mu"><small>Rédigez vos réponses puis cliquez sur « Corriger ma copie » : la correction est immédiate, locale (aucun envoi), avec le corrigé rédigé pour chaque question. Vos réponses sont conservées dans ce navigateur.</small></p>
    ${exs.map((e) => `<section class="bb-ex">
      <h3 class="bb-ex-h"><span>Exercice ${e}</span><small>${esc((META.exercices || {})[String(e)] || "")} · ${QS.filter((q) => q.ex === e).reduce((n, q) => n + q.points, 0)} pts</small></h3>
      ${QS.filter((q) => q.ex === e).map((q) => `<div class="card bb-q">
        <div class="bb-qh"><b>Question ${q.num} — ${esc(q.title)}</b><span class="tag">${q.points} pt${q.points > 1 ? "s" : ""}${q.mode ? " · " + q.mode.toUpperCase() : ""}</span></div>
        <p class="bb-et">${esc(q.text)}</p>
        <textarea class="bb-a ${q.type === "code" ? "code" : ""}" data-bbid="${q.id}" spellcheck="false" rows="${q.type === "code" ? 6 : 3}"
          placeholder="${q.type === "code" ? (q.mode === "sql" ? "SELECT …" : "# votre code Python") : "Votre réponse…"}"
          oninput="BB.saisir('${q.id}', this.value)">${esc(S.reponses[q.id] || "")}</textarea>
      </div>`).join("")}
    </section>`).join("")}
    <div class="bb-foot">
      <button onclick="BB.corriger()">✔ Corriger ma copie</button>
      <button class="sec" onclick="BB.imprimer()">🖨 Imprimer le sujet</button>
    </div>`;
    return entete;
  }

  function vueResultat() {
    const R = S.resultat, exs = [...new Set(QS.map((q) => q.ex))].sort();
    return `<div class="bb-head">
      <div><span class="tag">Correction automatique</span><span class="tag">${R.remplis} / ${QS.length} réponses rédigées</span></div>
      <div class="bb-actions"><button class="sec" onclick="BB.rejouer()">✎ Modifier mes réponses</button><button class="sec" onclick="BB.imprimer(null,true)">🖨 Corrigé</button></div>
    </div>
    <div class="card bb-score">
      <div class="bb-circle ${R.note20 >= 10 ? "good" : "bad"}"><span>${String(R.note20).replace(".", ",")}</span><small>/20</small></div>
      <div>
        <p><b>${R.appreciation}</b> — ${R.brut} / ${R.max} points obtenus</p>
        <p class="mu">Détail : ${exs.map((e) => `exercice ${e} ${R.parEx[e].pts}/${R.parEx[e].max}`).join(" · ")}</p>
        <p class="mu"><small>La note est calculée sur 20 à partir du barème du sujet (${R.max} points). La correction automatique lit des mots-clés et des synonymes : elle peut sous-évaluer une réponse correctement formulée autrement — le corrigé rédigé est affiché sous chaque question.</small></p>
      </div>
    </div>
    <div class="card"><h3>Détail par exercice</h3><table class="tb bb-tb"><tr><th>Exercice</th><th>Thème</th><th>Points</th><th>Questions justes</th><th></th></tr>
      ${exs.map((e) => `<tr><td><b>${e}</b></td><td>${esc((META.exercices || {})[String(e)] || "")}</td><td><b>${R.parEx[e].pts} / ${R.parEx[e].max}</b></td><td>${R.parEx[e].ok} / ${R.parEx[e].n}</td><td style="width:22%"><div class="bb-track mini"><i style="width:${Math.round(100 * R.parEx[e].pts / R.parEx[e].max)}%"></i></div></td></tr>`).join("")}
    </table></div>
    ${exs.map((e) => `<section class="bb-ex">
      <h3 class="bb-ex-h"><span>Exercice ${e}</span><small>${esc((META.exercices || {})[String(e)] || "")}</small></h3>
      ${R.details.filter((d) => d.q.ex === e).map((d) => `<div class="card bb-q ${d.r.statut}">
        <div class="bb-qh"><b>Question ${d.q.num} — ${esc(d.q.title)}</b><span class="bb-badge ${d.r.statut}">${d.r.statut === "correct" ? `✔ ${fmt(d.r.score)}/${d.q.points}` : d.r.statut === "partiel" ? `◑ ${fmt(d.r.score)}/${d.q.points}` : d.r.statut === "vide" ? "— sans réponse" : `✘ 0/${d.q.points}`}</span></div>
        <p class="bb-et">${esc(d.q.text)}</p>
        <div class="bb-rep"><b>Votre réponse :</b> ${d.r.statut === "vide" ? "<i class='mu'>aucune</i>" : `<pre class="bb-pre">${esc(S.reponses[d.q.id])}</pre>`}</div>
        ${d.r.trouves.length ? `<p class="mu"><small>Éléments attendus reconnus : ${d.r.trouves.map((k) => `<span class="bb-kw">${esc(k)}</span>`).join(" ")}</small></p>` : ""}
        ${d.r.statut !== "correct" ? `<p class="mu"><small>Éléments attendus : ${d.r.attendus.filter((k) => !d.r.trouves.includes(k)).map((k) => `<span class="bb-kw off">${esc(k)}</span>`).join(" ")}</small></p>` : ""}
        <div class="bb-cor"><b>Corrigé</b>${md(d.q.answer)}${d.q.note ? `<p class="bb-note">💡 ${esc(d.q.note)}</p>` : ""}
          ${d.q.see ? `<p><button class="sec" onclick="openCourse('${d.q.see}')">📚 Revoir le cours</button></p>` : ""}</div>
      </div>`).join("")}
    </section>`).join("")}
    <div class="bb-foot"><button onclick="BB.rejouer()">✎ Modifier mes réponses</button><button class="sec" onclick="BB.imprimer(null,true)">🖨 Imprimer le corrigé</button></div>`;
  }
  const fmt = (n) => String(Math.round(n * 100) / 100).replace(".", ",");

  /* mini-markdown pour les corrigés : **gras**, `code`, ```blocs```, listes */
  function md(txt) {
    const esc2 = (s) => esc(s);
    const blocs = String(txt || "").split(/```/);
    return blocs.map((b, i) => {
      if (i % 2) return `<pre class="bb-code">${esc(b.replace(/^\w*\n/, ""))}</pre>`;
      const lignes = b.split("\n").map((l) => {
        let s = esc2(l).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
        if (/^\s*[-•]\s+/.test(l)) return `<li>${s.replace(/^\s*[-•]\s+/, "")}</li>`;
        return s.trim() ? `<p>${s}</p>` : "";
      }).join("");
      return lignes.replace(/(<li>[\s\S]*?<\/li>)+/g, (m) => `<ul>${m}</ul>`);
    }).join("");
  }

  /* ---------- interactions ---------- */
  function saisir(id, v) { S.reponses[id] = v; sauver(); majBarre(); }
  function corrigerCopie() {
    const vides = QS.filter((q) => !String(S.reponses[q.id] || "").trim()).length;
    if (vides === QS.length) { alert("Rédigez au moins une réponse avant de lancer la correction."); return; }
    if (vides && !confirm(`Il reste ${vides} question(s) sans réponse. Corriger quand même ?`)) return;
    S.resultat = evaluer(); S.fini = true; afficher(); scrollTo(0, 0);
  }
  function rejouer() { S.fini = false; afficher(); scrollTo(0, 0); }
  function vider() {
    if (!confirm("Effacer toutes vos réponses ?")) return;
    S.reponses = {}; S.fini = false; S.resultat = null;
    try { localStorage.removeItem(CLE); } catch (e) {}
    afficher();
  }
  function exemple() {   // remplit une copie d'exemple, utile en démonstration
    QS.forEach((q) => { S.reponses[q.id] = q.answer; });
    sauver(); afficher();
  }

  /* ---------- impression ---------- */
  function imprimer(_e, avecCorrige) {
    const corrige = !!avecCorrige;
    const w = window.open("", "_blank");
    if (!w) { alert("Autorisez les fenêtres surgissantes pour imprimer."); return; }
    const exs = [...new Set(QS.map((q) => q.ex))].sort();
    const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${esc(META.titre || "Bac blanc NSI")}</title>
<style>body{font:11.5px/1.5 system-ui,sans-serif;margin:14mm;color:#111}h1{font-size:17px;margin:0 0 4px}h2{font-size:13px;margin:16px 0 6px;border-bottom:1.5px solid #0b2e66;padding-bottom:3px;color:#0b2e66}
.q{margin:0 0 10px;page-break-inside:avoid}.qh{font-weight:700}.pts{color:#555;font-weight:400}pre{background:#f4f6fa;border:1px solid #dde3ec;padding:6px 8px;white-space:pre-wrap;font:11px/1.45 ui-monospace,monospace}
.cor{border-left:3px solid #1a8f4b;padding-left:8px;margin-top:4px;color:#123}small{color:#555}</style></head><body>
<h1>${esc(META.titre || "Bac blanc NSI")} — ${corrige ? "corrigé" : "sujet"}</h1>
<p><small>Nom : ………………………………… Prénom : ………………………………… Classe : ………… · Durée : ${esc(META.duree || "")} · ${QS.length} questions · ${META.total} points ramenés sur 20.</small></p>
${exs.map((e) => `<h2>Exercice ${e} — ${esc((META.exercices || {})[String(e)] || "")}</h2>
${QS.filter((q) => q.ex === e).map((q) => `<div class="q"><div class="qh">Question ${q.num} — ${esc(q.title)} <span class="pts">(${q.points} pt)</span></div>
<div>${esc(q.text)}</div>
${corrige ? "" : `<div style="border-bottom:1px dotted #999;height:34px"></div>`}
${corrige ? `<div class="cor">${md(q.answer)}${q.note ? `<div><small>💡 ${esc(q.note)}</small></div>` : ""}</div>` : ""}</div>`).join("")}`).join("")}
<p><small>Plateforme BAC NSI — ${VERSION}${corrige ? " — note de la copie : " + String(S.resultat ? S.resultat.note20 : "").replace(".", ",") + "/20" : ""}.</small></p>
</body></html>`;
    w.document.write(html); w.document.close(); w.focus(); setTimeout(() => w.print(), 300);
  }

  function init() {
    relire();
    S.fini = false;
    afficher();
  }

  return {
    init, saisir, corriger: corrigerCopie, rejouer, vider, imprimer, exemple, evaluer,
    etat: () => S, questions: QS, meta: META, corrigerReponse,
  };
})();

async function vueBacblanc() {
  return `<h2>✅ Sujet corrigé — Bac blanc NSI</h2>
  <p class="mu">Sujet complet fourni par l'enseignant (3 exercices, ${((window.BACBLANC || {}).questions || []).length} questions, ${((window.BACBLANC || {}).meta || {}).total} points) avec <b>correction automatique</b> de vos réponses libres et corrigé rédigé. Idéal pour s'entraîner avant l'épreuve écrite.</p>
  <div id="bb"><p class="mu">Chargement du sujet…</p></div>`;
}

// accessible depuis les gestionnaires onclick/oninput du HTML
if (typeof window !== "undefined") window.BB = BB;
