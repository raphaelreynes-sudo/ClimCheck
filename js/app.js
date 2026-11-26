/* ClimCheck · l'appli
   Lit la check-list (checklist.js), le lexique (lexique.js), la marque (brand.js) et la plateforme (platform.js).
   Organisation : état du contrôle → analyse (mesures, synthèse, ce qui manque) → affichage → actions. */
(function () {
  "use strict";
  const P = window.CC_PLATFORM, CL = window.CC_CHECKLIST, L = window.CC_LEXIQUE || { termes: [], mots: [], quiz: {}, sections: {}, astuces: {} };
  const BRAND = window.CC_BRAND, CFG = window.CC_CONFIG || {};
  const $ = s => document.querySelector(s);
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const num = v => { if (v === "" || v == null) return null; const n = parseFloat(String(v).replace(",", ".")); return isFinite(n) ? n : null; };
  const fmt = (n, d = 1) => n == null ? "–" : n.toFixed(d).replace(".", ",");
  const frDate = d => { if (!d) return "–"; const [y, m, j] = d.split("-"); return j + "/" + m + "/" + y; };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const today = () => new Date().toISOString().slice(0, 10);
  const lsGetJ = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? d : v; } catch (e) { return d; } };
  const lsSetJ = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* stockage plein ou bloqué */ } };
  function toast(t) { const e = $("#toast"); e.textContent = t; e.classList.add("show"); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove("show"), 2600); }
  function getPath(o, p) { return p.split(".").reduce((a, k) => a?.[k], o); }
  function setPath(o, p, v) { const ks = p.split("."); const last = ks.pop(); ks.reduce((a, k) => a[k], o)[last] = v; }

  /* ---------- Check-list ---------- */
  const ITEMS = {}; CL.groups.forEach(g => g.items.forEach(it => ITEMS[it.id] = Object.assign({ g: g.name }, it)));
  const MAJOR_IA = /fuite|charge|terre|électri|disjonct|longueur|dénivel/i;
  function applies(it, s) {
    if (it.retire) return !!(s.points[it.id] && s.points[it.id].s);
    if (!it.si) return true;
    const a = s.appareil;
    if (it.si.type) { const t = (a.type || "").toLowerCase(); if (!it.si.type.some(x => t.includes(x))) return false; }
    if (it.si.fluide) { const f = (a.fluide || "").toUpperCase().replace(/\s/g, ""); if (!it.si.fluide.some(x => f.includes(x))) return false; }
    return true;
  }
  const visibleGroups = s => CL.groups.map(g => ({ id: g.id, name: g.name, items: g.items.filter(it => applies(it, s)) })).filter(g => g.items.length);
  function pointList(s) {
    const out = [];
    visibleGroups(s).forEach(g => g.items.forEach(it => out.push({ key: "p:" + it.id, t: it.t, d: it.d, maj: !!it.maj, g: g.name, cond: !!it.si })));
    s.specifiques.forEach((sp, i) => out.push({ key: "s:" + i, t: sp.titre, d: sp.detail, maj: MAJOR_IA.test(sp.titre + " " + sp.detail), g: "Spécifique au modèle", spec: true }));
    return out;
  }
  const ptOf = (s, key) => { const [k, i] = key.split(":"); return k === "p" ? s.points[i] : s.specifiques[+i]; };
  const ptMut = key => { const [k, i] = key.split(":"); return k === "p" ? (S.points[i] || (S.points[i] = { s: "", note: "", photos: [] })) : S.specifiques[+i]; };
  const domId = key => { const [k, i] = key.split(":"); return k === "p" ? "it_" + i : "sp_" + i; };

  /* ---------- État ---------- */
  function blank() {
    return { id: uid(), createdAt: Date.now(), updatedAt: Date.now(), checklistVersion: CL.version,
      chantier: { client: "", adresse: "", date: today(), installateur: "", datePose: "", technicien: lsGetJ("cc-tech", "") },
      appareil: { marque: "", gamme: "", refInt: "", refExt: "", pFroid: "", pChaud: "", fluide: "", charge: "", serie: "", annee: "", type: "", bruitFicheInt: "", bruitFicheExt: "", source: "", confiance: "", remarques: "" },
      plate: null, plate2: null, specifiques: [],
      mesures: { mode: "froid", periode: "jour", tExt: "", tReprise: "", tSouffl: "", dbInt: "", dbExt: "", dbAvec: "", dbSans: "", puissW: "" },
      points: {}, conclusion: "" };
  }
  let S, dirty = false, saveTimer = null, view = "ctrl";
  const LS = "climcheck-draft-v1";
  function stripPhotos(s) { // version sans photos lourdes (brouillon local, base claude.ai)
    const c = JSON.parse(JSON.stringify(s));
    Object.values(c.points).forEach(p => p.photos = (p.photos || []).filter(ph => ph.url).map(({ id, url, w, h }) => ({ id, url, w, h })));
    ["plate", "plate2"].forEach(k => { if (c[k] && !c[k].url) c[k] = null; else if (c[k]) { const { id, url, w, h } = c[k]; c[k] = { id, url, w, h }; } });
    return c;
  }
  function lsSet() { try { localStorage.setItem(LS, JSON.stringify(stripPhotos(S))); } catch (e) { /* plein */ } }

  /* ---------- Photos ---------- */
  const blobToDataURL = b => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); });
  async function downscale(file, max = 1600, q = .85) {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
      const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k);
      const c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(img, 0, 0, w, h);
      let blob = await new Promise(r => c.toBlob(r, "image/jpeg", q));
      if (P.ai && P.ai.maxBytes && blob.size > P.ai.maxBytes) blob = await new Promise(r => c.toBlob(r, "image/jpeg", .6));
      return { blob, w, h, data: await blobToDataURL(blob) };
    } finally { URL.revokeObjectURL(url); }
  }
  const phSrc = ph => ph.data || ph.url;

  /* ---------- Lexique : repérer les mots dans les textes ---------- */
  const LX = {}; L.termes.forEach(t => LX[t.code] = t);
  let LXRE = null;
  try { LXRE = { re: new RegExp("(?<![\\p{L}\\d])(?:" + L.mots.map(m => "(" + m[0] + ")").join("|") + ")(?![\\p{L}\\d])", "giu"), codes: L.mots.map(m => m[1]) }; }
  catch (e) { LXRE = null; } // vieux navigateur : les textes restent simples
  function lexify(t, used) {
    const s = String(t ?? ""); if (!LXRE || !s) return esc(s);
    used = used || new Set(); let out = "", last = 0, m; LXRE.re.lastIndex = 0;
    while ((m = LXRE.re.exec(s))) {
      let gi = 1; while (gi < m.length && m[gi] === undefined) gi++;
      const code = LXRE.codes[gi - 1];
      out += esc(s.slice(last, m.index));
      if (code && LX[code] && !used.has(code)) { used.add(code); out += `<button type="button" class="lx" data-lx="${esc(code)}">${esc(m[0])}</button>`; }
      else out += esc(m[0]);
      last = m.index + m[0].length;
      if (m[0].length === 0) LXRE.re.lastIndex++;
    }
    return out + esc(s.slice(last));
  }
  const cap = t => { const x = String(t || ""); return x.charAt(0).toUpperCase() + x.slice(1); };
  const seenTerms = new Set(lsGetJ("cc-lex-vus", []));
  function openTerm(code, opener) {
    const t = LX[code]; if (!t) return;
    seenTerms.add(code); lsSetJ("cc-lex-vus", [...seenTerms]);
    const sc = document.createElement("div"); sc.className = "scrim";
    sc.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="shT"><div class="grab"></div>
      <div class="hd"><span class="code">${esc(t.code)}</span><div><h3 id="shT">${esc(t.terme)}</h3><span class="sub">${"●".repeat(t.niveau) + "○".repeat(3 - t.niveau)} · ${esc(L.sections[t.section] || "")}${t.alias ? " · " + esc(t.alias) : ""}</span></div></div>
      <p>${esc(t.def)}</p>
      ${t.chantier ? `<div class="box"><b>Sur le chantier, on dit</b>${esc(cap(t.chantier))}</div>` : ""}
      ${t.climcheck ? `<div class="box"><b>Pour ton contrôle</b>${esc(cap(t.climcheck))}</div>` : ""}
      <button class="btn big primary close" type="button" data-close>J'ai compris</button></div>`;
    document.body.appendChild(sc);
    const close = () => { sc.classList.remove("show"); setTimeout(() => sc.remove(), 200); document.removeEventListener("keydown", onKey); if (opener && opener.isConnected) opener.focus({ preventScroll: true }); };
    const onKey = e => { if (e.key === "Escape") close(); };
    sc.addEventListener("click", e => { if (e.target === sc || e.target.closest("[data-close]")) close(); });
    document.addEventListener("keydown", onKey);
    requestAnimationFrame(() => { sc.classList.add("show"); sc.querySelector("[data-close]").focus({ preventScroll: true }); });
  }

  /* ---------- Analyse des mesures ---------- */
  function evalMesures(s) {
    const m = s.mesures, a = s.appareil, out = [];
    const tr = num(m.tReprise), ts = num(m.tSouffl);
    if (tr != null && ts != null) {
      if (m.mode === "froid") { const dt = tr - ts; const st = dt >= 8 ? "ok" : dt >= 6 ? "warn" : "bad";
        out.push({ k: "dt", label: "ΔT : écart de température (froid)", v: fmt(dt) + " °C", st, ref: "Repère terrain : 8 à 15 °C entre reprise et soufflage", msg: st === "ok" ? "Froid produit correct." : st === "warn" ? "Un peu faible : vérifier filtres, vitesse et conditions." : "Trop faible : possible manque de fluide ou défaut, à faire vérifier par un frigoriste." }); }
      else { const dt = ts - tr; const st = dt >= 15 ? "ok" : dt >= 10 ? "warn" : "bad";
        out.push({ k: "dt", label: "ΔT : écart de température (chaud)", v: fmt(dt) + " °C", st, ref: "Repère terrain : 15 °C ou plus en chauffage", msg: st === "ok" ? "Chaleur produite correcte." : st === "warn" ? "Un peu faible : vérifier filtres et conditions extérieures." : "Trop faible : à faire vérifier par un frigoriste." }); }
    }
    const di = num(m.dbInt), fi = num(a.bruitFicheInt);
    if (di != null) { let st, ref; if (fi != null) { const d = di - fi; st = d <= 3 ? "ok" : d <= 6 ? "warn" : "bad"; ref = "Fiche technique : " + fmt(fi, 0) + " dB(A), écart " + (d >= 0 ? "+" : "") + fmt(d) + " dB"; }
      else { st = di <= 35 ? "ok" : di <= 42 ? "warn" : "bad"; ref = "Sans fiche : repère 35 dB(A) max en chambre"; }
      out.push({ k: "dbi", label: "Bruit unité intérieure", v: fmt(di, 0) + " dB(A)", st, ref, msg: st === "ok" ? "Conforme à l'attendu." : st === "warn" ? "Légèrement au-dessus de l'attendu." : "Nettement trop bruyante : fixation, vibration ou réglage à revoir." }); }
    const de = num(m.dbExt), fe = num(a.bruitFicheExt);
    if (de != null) { let st, ref; if (fe != null) { const d = de - fe; st = d <= 3 ? "ok" : d <= 6 ? "warn" : "bad"; ref = "Fiche technique : " + fmt(fe, 0) + " dB(A), écart " + (d >= 0 ? "+" : "") + fmt(d) + " dB"; }
      else { st = de <= 50 ? "ok" : de <= 55 ? "warn" : "bad"; ref = "Sans fiche : repère 50 dB(A) à 1 m"; }
      out.push({ k: "dbe", label: "Bruit unité extérieure (1 m)", v: fmt(de, 0) + " dB(A)", st, ref, msg: st === "ok" ? "Conforme à l'attendu." : st === "warn" ? "Légèrement au-dessus de l'attendu." : "Trop bruyante : plots, support ou ventilateur à vérifier." }); }
    const av = num(m.dbAvec), sa = num(m.dbSans);
    if (av != null && sa != null) { const e = av - sa, lim = m.periode === "nuit" ? 3 : 5; const st = e <= lim ? "ok" : "bad";
      out.push({ k: "em", label: "Émergence chez le voisin (" + m.periode + ")", v: (e >= 0 ? "+" : "") + fmt(e) + " dB", st, ref: "Limite réglementaire : +" + lim + " dB(A) " + (m.periode === "nuit" ? "de 22 h à 7 h" : "de 7 h à 22 h") + " (hors terme correctif de durée)", msg: st === "ok" ? "Pas de nuisance au sens de la réglementation." : "Dépassement : risque de plainte du voisinage, déplacer ou insonoriser l'unité." }); }
    const p = num(m.puissW), pf = num(a.pFroid);
    if (p != null) out.push({ k: "pw", label: "Puissance électrique absorbée", v: fmt(p, 0) + " W", st: "na", ref: pf != null ? "Pour " + fmt(pf) + " kW de froid, compter environ " + Math.round(pf * 1000 / 4.5 / 10) * 10 + " à " + Math.round(pf * 1000 / 3 / 10) * 10 + " W à plein régime" : "Comparer à la puissance absorbée de la fiche technique", msg: "Valeur relevée pour le rapport." });
    return out;
  }

  /* ---------- Synthèse et ce qui manque ---------- */
  function synth(s) {
    const pts = pointList(s); const total = pts.length; let done = 0, ok = 0; const defs = [];
    pts.forEach(p => { const v = ptOf(s, p.key); if (v && v.s) { done++; if (v.s === "ok") ok++; if (v.s === "def") defs.push({ t: p.t, g: p.g, maj: p.maj, note: v.note, photos: v.photos || [] }); } });
    const ms = evalMesures(s); const mBad = ms.filter(x => x.st === "bad"), mWarn = ms.filter(x => x.st === "warn");
    const major = defs.some(d => d.maj) || mBad.length > 0; let v;
    if (done === 0 && ms.length === 0) v = { st: "na", t: "Contrôle à faire", d: "Commence par identifier l'appareil, puis réponds à chaque point." };
    else if (major) v = { st: "bad", t: "Non conforme", d: "Au moins un défaut important. Le rapport sert de preuve pour demander la reprise à l'installateur." };
    else if (defs.length || mWarn.length) v = { st: "warn", t: "Conforme avec réserves", d: "Défauts mineurs à corriger par l'installateur, sans danger immédiat." };
    else v = { st: "ok", t: "Conforme", d: "Aucun défaut relevé sur les points contrôlés." };
    return { total, done, ok, defs, ms, mBad, mWarn, v, pct: total ? Math.round(done / total * 100) : 0 };
  }
  function missingList(s) {
    const out = [], c = s.chantier, a = s.appareil, m = s.mesures;
    if (!c.client.trim()) out.push({ t: "Nom du client", go: "f_chantier_client" });
    if (!c.datePose) out.push({ t: "Date de pose (pour la garantie)", go: "f_chantier_datePose" });
    if (!a.marque.trim()) out.push({ t: "Marque de l'appareil", go: "f_appareil_marque" });
    if (!a.refInt.trim() && !a.refExt.trim()) out.push({ t: "Référence de l'appareil", go: "f_appareil_refInt" });
    if (num(m.tReprise) == null || num(m.tSouffl) == null) out.push({ t: "Températures de reprise et de soufflage (ΔT)", go: num(m.tReprise) == null ? "f_mesures_tReprise" : "f_mesures_tSouffl" });
    pointList(s).forEach(p => { const v = ptOf(s, p.key);
      if (!v || !v.s) out.push({ t: p.t, go: domId(p.key), key: p.key });
      else if (v.s === "def" && !(v.note || "").trim()) out.push({ t: "Décrire le défaut : " + p.t, go: domId(p.key), key: p.key }); });
    return out;
  }

  /* ---------- Affichage : contrôle ---------- */
  const REQ = new Set(["chantier.client", "chantier.datePose", "appareil.marque", "appareil.refInt", "mesures.tReprise", "mesures.tSouffl"]);
  function field(path, label, opt = {}) {
    const v = esc(getPath(S, path)); const id = "f_" + path.replace(/\./g, "_");
    const type = opt.type || "text"; const im = opt.num ? ' inputmode="decimal"' : '';
    const inp = opt.area ? `<textarea class="i" id="${id}" data-bind="${path}" placeholder="${esc(opt.ph || "")}">${v}</textarea>`
      : `<input class="i" id="${id}" data-bind="${path}" type="${type}" value="${v}" placeholder="${esc(opt.ph || "")}"${im} autocomplete="off">`;
    return `<label class="f${opt.full ? " full" : ""}${REQ.has(path) ? " req" : ""}" for="${id}"><span>${label}</span>${opt.unit ? `<div class="unit">${inp}<em>${opt.unit}</em></div>` : inp}</label>`;
  }
  const triHTML = (key, st) => `<div class="tri" role="group" aria-label="Résultat">${[["ok", "OK"], ["def", "Défaut"], ["na", "N/A"]].map(([k, l]) => `<button type="button" class="${k}${st === k ? " on" : ""}" data-tri="${key}" data-v="${k}" aria-pressed="${st === k}">${l}</button>`).join("")}</div>`;
  function pointHTML(p) {
    const v = ptOf(S, p.key) || {}; const st = v.s || ""; const used = new Set(); const pid = p.key.split(":")[1];
    return `<div class="item s-${st}" id="${domId(p.key)}"><div class="item-top"><p>${lexify(p.t, used)}${p.d ? `<small>${lexify(p.d, used)}</small>` : ""}</p>${p.maj ? '<span class="tag maj" title="Point important">MAJEUR</span>' : ""}${p.spec ? `<span class="tag ia">${S.appareil.source === "base" ? "BASE" : "MODÈLE"}</span>` : ""}${p.cond ? '<span class="tag cond" title="Affiché pour ce type d\'appareil">CE MODÈLE</span>' : ""}</div>
    ${triHTML(p.key, st)}
    ${st === "def" ? `<div class="defect">${(v.note || "").trim() ? "" : '<span class="needs">Décris le défaut : il ira tel quel dans le rapport.</span>'}<textarea class="i" data-note="${p.key}" placeholder="Ce que tu as constaté, où, et ce qu'il faut refaire">${esc(v.note)}</textarea>
     ${p.spec ? "" : `<div class="thumbs">${(v.photos || []).map((ph, i) => `<div class="thumb"><img src="${esc(phSrc(ph))}" alt="Photo du défaut"><button type="button" data-delph="${pid}:${i}" aria-label="Retirer la photo">×</button></div>`).join("")}<button type="button" class="addph" data-addph="${pid}">+ Photo</button></div>`}</div>` : ""}</div>`;
  }
  function gauge(pct, st) { const r = 34, c = 2 * Math.PI * r; const col = { ok: "var(--ok)", warn: "var(--warn)", bad: "var(--bad)", na: "var(--frost)" }[st];
    return `<div class="gauge"><svg viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="${r}" fill="none" stroke="var(--line)" stroke-width="7"/><circle cx="42" cy="42" r="${r}" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${c * pct / 100} ${c}"/></svg><div class="num"><div>${pct}%<small>FAIT</small></div></div></div>`; }
  function summaryHTML() { const y = synth(S); const a = S.appareil;
    const model = [a.marque, a.refInt || a.refExt].filter(Boolean).join(" ") || "Appareil non identifié";
    return `<div class="summary" id="summary">${gauge(y.pct, y.v.st)}<div class="sum-txt"><h2>${esc(S.chantier.client || "Nouveau contrôle")}</h2><p>${esc(model)} · ${y.done}/${y.total} points · ${y.defs.length} défaut${y.defs.length > 1 ? "s" : ""}</p><span class="pill ${y.v.st}">${y.v.t}</span></div></div>`; }
  function measuresHTML() { const ms = evalMesures(S);
    if (!ms.length) return "";
    return ms.map(x => { const u = new Set(); return `<div class="ro ${x.st}"><b>${lexify(x.label, u)}</b><span class="v">${esc(x.v)}</span><small>${lexify(x.ref, u)}. ${esc(x.msg)}</small></div>`; }).join(""); }
  function verdictHTML() { const y = synth(S);
    const list = [...y.defs.map(d => `${d.maj ? "<b>Majeur</b> · " : ""}${esc(d.t)}${d.note ? ` : ${esc(d.note)}` : ""}`), ...y.mBad.map(m => `<b>Mesure</b> · ${esc(m.label)} : ${esc(m.v)}`), ...y.mWarn.map(m => `Mesure à surveiller · ${esc(m.label)} : ${esc(m.v)}`)];
    return `<div class="verdict ${y.v.st === "na" ? "warn" : y.v.st}" id="verdict"><h4>${y.v.t}</h4><p>${y.v.d}</p>${list.length ? `<ul>${list.map(l => `<li>${l}</li>`).join("")}</ul>` : ""}</div>`; }
  function missingHTML() { const miss = missingList(S);
    if (!miss.length) return `<div id="missing"></div>`;
    const pts = miss.filter(x => x.key).length;
    return `<div class="missing" id="missing"><h4>Encore ${miss.length} élément${miss.length > 1 ? "s" : ""} avant le rapport</h4><ul>${miss.slice(0, 8).map(x => `<li><span>${esc(x.t)}</span><button class="btn small" type="button" data-go="${esc(x.go)}">Aller</button></li>`).join("")}</ul>${miss.length > 8 ? `<p class="hint" style="margin:0">… et ${miss.length - 8} autre${miss.length - 8 > 1 ? "s" : ""}.</p>` : ""}${pts ? `<button class="btn primary" type="button" data-act="field">Finir les ${pts} point${pts > 1 ? "s" : ""} au pouce, un par un</button>` : ""}</div>`; }
  function progHTML() { const miss = missingList(S); const n = miss.length;
    return `<button class="prog${n ? "" : " done"}" id="prog" type="button" aria-label="${n ? n + " éléments restants : aller au suivant" : "Contrôle complet : aller au rapport"}">${n ? `<i></i><b>${n}</b><span class="pl"> restant${n > 1 ? "s" : ""}</span>` : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--ok)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg><span class="pl">Complet</span>`}</button>`; }
  function garantieTxt(s = S) { const d = s.chantier.datePose; if (!d) return ""; const pose = new Date(d + "T12:00:00"); const fin = new Date(pose); fin.setFullYear(fin.getFullYear() + 1);
    const jours = Math.round((fin - new Date()) / 864e5);
    return jours > 0 ? `Garantie de parfait achèvement : encore ${jours} jours (jusqu'au ${fin.toLocaleDateString("fr-FR")}). Les défauts signalés avant cette date doivent être repris par l'installateur.`
      : `Garantie de parfait achèvement terminée depuis le ${fin.toLocaleDateString("fr-FR")} : restent la garantie de bon fonctionnement (2 ans) et la garantie constructeur.`; }
  function fluideNote() { const f = (S.appareil.fluide || "").toUpperCase().replace(/\s/g, ""); const u = new Set();
    if (f.includes("R32")) return `<p class="hint">${lexify("R32 : fluide légèrement inflammable (classe A2L). Vérifie que la pièce respecte la surface minimale de la notice pour cette charge. Interdit dans les splits neufs de 12 kW ou moins à partir du 1er janvier 2029 (règlement F-gas 2024/573), mais l'appareil installé reste utilisable et réparable.", u)}</p>`;
    if (f.includes("R410")) return `<p class="hint">${lexify("R410A : fluide ancien à fort impact climat, appareil probablement d'occasion ou de stock ancien. À signaler au client.", u)}</p>`;
    if (f.includes("R290")) return `<p class="hint">R290 (propane) : fluide inflammable, vérifie que l'emplacement respecte la notice (volume de la pièce, pas de source d'étincelle).</p>`;
    return ""; }
  function savedLine() {
    if (!P.store) return "Brouillon gardé sur cet appareil";
    const where = P.store.kind === "local" ? "sur ce téléphone" : "";
    return dirty ? "Enregistrement…" : S.savedAt ? `Enregistré ${where} à ${new Date(S.savedAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}` : "Pas encore enregistré";
  }

  function renderCtrl() {
    const a = S.appareil, m = S.mesures; const ai = P.ai; const canImg = !!(ai && ai.img);
    const pts = pointList(S); const groups = visibleGroups(S);
    const groupsHTML = groups.map(g => { const ps = pts.filter(p => p.g === g.name); const st = ps.map(p => (ptOf(S, p.key) || {}).s);
      const n = st.filter(Boolean).length; const pc = k => st.filter(x => x === k).length / ps.length * 100;
      return `<div class="group"><div class="group-h">${esc(g.name)}<span class="bar"><i style="width:${pc("ok")}%;background:var(--ok)"></i><i style="width:${pc("def")}%;background:var(--bad)"></i><i style="width:${pc("na")}%;background:var(--mute)"></i></span><span class="cnt">${n}/${ps.length}</span></div>${ps.map(pointHTML).join("")}</div>`; }).join("");
    const specs = pts.filter(p => p.spec);
    const answered = pts.filter(p => (ptOf(S, p.key) || {}).s).length;
    const saveName = P.mode === "site" && matchMedia("(pointer: coarse)").matches ? "Envoyer le rapport Word" : "Télécharger le rapport Word";
    const miss = missingList(S);
    $("#viewCtrl").innerHTML = `
    ${summaryHTML()}

    <div class="step" id="st1"><div class="step-h"><span class="n">1</span><h3>Chantier</h3></div>
     <div class="card grid2">${field("chantier.client", "Client", { full: true, ph: "Nom du client" })}
     ${field("chantier.adresse", "Adresse", { full: true, ph: "Adresse du logement" })}
     ${field("chantier.installateur", "Installateur", { full: true, ph: "Entreprise qui a posé" })}
     ${field("chantier.datePose", "Date de pose", { type: "date" })}${field("chantier.date", "Date du contrôle", { type: "date" })}
     ${field("chantier.technicien", "Contrôlé par", { full: true, ph: "Ton nom" })}
     <p class="hint full" id="garantie">${S.chantier.datePose ? lexify(garantieTxt()) : ""}</p></div></div>

    <div class="step" id="st2"><div class="step-h"><span class="n">2</span><h3>Identifier l'appareil</h3>${a.confiance ? `<span class="aside">lecture ${esc(a.confiance)}</span>` : ""}</div>
     <div class="card">
      <div class="scan" id="scan">${S.plate ? `<img src="${esc(phSrc(S.plate))}" alt="Plaque signalétique">` : `<div class="empty"><b>Photo de la plaque signalétique</b>Étiquette argentée sur le côté de l'unité extérieure ou sous le capot de l'unité intérieure.</div>`}<div class="corners"><i></i><i></i><i></i><i></i></div><div class="beam"></div></div>
      <div class="row" style="margin-top:12px">
       <button class="btn primary" type="button" data-act="shoot"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M3 8a2 2 0 0 1 2-2h2l2-2h6l2 2h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3.5"/></svg>${S.plate ? "Reprendre la photo" : "Photographier la plaque"}</button><button class="btn" type="button" data-act="pick">Choisir une photo</button>
      </div>
      ${S.plate ? `<div class="plate2">${S.plate2 ? `<img src="${esc(phSrc(S.plate2))}" alt="Plaque de l'autre unité">` : ""}<div><b>${S.plate2 ? "Deuxième plaque" + (canImg ? " lue" : " gardée") : "Et l'autre unité ?"}</b><span>${S.plate2 ? (canImg ? "Les champs vides ont été complétés avec cette plaque. Vérifie surtout la charge de fluide." : "Photo gardée pour le rapport.") : lexify("La charge de fluide est souvent sur la plaque de l'unité extérieure. Photographie-la aussi" + (canImg ? " : l'appli complète les champs vides." : "."))}</span><div class="row"><button class="btn small" type="button" data-act="shoot2">${S.plate2 ? "Reprendre" : "Photographier l'autre plaque"}</button><button class="btn small ghost" type="button" data-act="pick2">Choisir</button></div></div></div>` : ""}
      <div class="ai-msg" id="aiMsg"></div>
      <div class="or">${canImg ? "ou saisis la référence" : "référence de l'appareil"}</div>
      <div class="grid2">${field("appareil.marque", "Marque", { ph: "Daikin, Hitachi…" })}${field("appareil.gamme", "Gamme", { ph: "Emura, Perfera…" })}
       ${field("appareil.refInt", "Réf. unité intérieure", { ph: "FTXJ25AW" })}${field("appareil.refExt", "Réf. unité extérieure", { ph: "RXJ25A" })}
       ${field("appareil.type", "Type d'unité", { ph: "Murale, cassette…" })}${field("appareil.annee", "Année de fabrication", { num: 1, ph: "2025" })}
       ${field("appareil.serie", "N° de série", { full: true, ph: "Sur la plaque" })}
       ${field("appareil.pFroid", "Puissance froid", { num: 1, unit: "kW" })}${field("appareil.pChaud", "Puissance chaud", { num: 1, unit: "kW" })}
       ${field("appareil.fluide", "Fluide", { ph: "R32, R290…" })}${field("appareil.charge", "Charge de fluide", { num: 1, unit: "kg" })}
       ${field("appareil.bruitFicheInt", "Bruit fiche (int.)", { num: 1, unit: "dB(A)", ph: "grande vitesse" })}${field("appareil.bruitFicheExt", "Bruit fiche (ext.)", { num: 1, unit: "dB(A)" })}</div>
      <div id="baseMatch">${baseMatchHTML()}</div>
      ${ai ? `<div class="row" style="margin-top:12px"><button class="btn" type="button" data-act="lookup">Trouver les points à vérifier pour ce modèle</button></div>` : ""}
      ${a.remarques ? `<p class="hint">${esc(a.remarques)}</p>` : ""}
      <div id="fluideNote">${fluideNote()}</div>
     </div>
    </div>

    <div class="step" id="st3"><div class="step-h"><span class="n">3</span><h3>Mesures</h3><span class="aside">sonomètre · thermomètre</span></div>
     <div class="card">
      <div class="meas">
       <label class="f"><span>Mode testé</span><div class="seg" role="group">${[["froid", "Froid"], ["chaud", "Chaud"]].map(([k, l]) => `<button type="button" class="${m.mode === k ? "on" : ""}" data-seg="mode" data-v="${k}" aria-pressed="${m.mode === k}">${l}</button>`).join("")}</div></label>
       ${field("mesures.tExt", "Temp. extérieure", { num: 1, unit: "°C" })}
       ${field("mesures.tReprise", "Temp. reprise (entrée d'air)", { num: 1, unit: "°C" })}${field("mesures.tSouffl", "Temp. soufflage (sortie)", { num: 1, unit: "°C" })}
       ${field("mesures.dbInt", "Bruit int. à 1 m", { num: 1, unit: "dB(A)" })}${field("mesures.dbExt", "Bruit ext. à 1 m", { num: 1, unit: "dB(A)" })}
      </div>
      <div class="subh">Chez le voisin (si plainte)</div>
      <div class="meas">
       <label class="f"><span>Période</span><div class="seg" role="group">${[["jour", "Jour"], ["nuit", "Nuit"]].map(([k, l]) => `<button type="button" class="${m.periode === k ? "on" : ""}" data-seg="periode" data-v="${k}" aria-pressed="${m.periode === k}">${l}</button>`).join("")}</div></label>
       ${field("mesures.puissW", "Puissance absorbée", { num: 1, unit: "W" })}
       ${field("mesures.dbAvec", "Bruit clim en marche", { num: 1, unit: "dB(A)" })}${field("mesures.dbSans", "Bruit clim arrêtée", { num: 1, unit: "dB(A)" })}
      </div>
      <div class="readouts" id="readouts">${measuresHTML()}</div>
     </div></div>

    <div class="step" id="st4"><div class="step-h"><span class="n">4</span><h3>Points de contrôle</h3><span class="aside" id="ptCount">${answered}/${pts.length}</span></div>
     ${answered < pts.length ? `<div class="fieldcta"><p><b>Mode terrain</b>Un point à la fois, gros boutons, l'appli passe toute seule au suivant.</p><button class="btn primary" type="button" data-act="field">${answered ? "Reprendre" : "Lancer"}</button></div>` : ""}
     ${groupsHTML}
</div>

    <div class="step" id="st5"><div class="step-h"><span class="n">5</span><h3>Rapport</h3></div>
     ${verdictHTML()}
     <div style="margin-top:12px">${missingHTML()}</div>
     <div class="card" style="margin-top:12px">
      ${field("conclusion", "Conclusion pour le client", { area: 1, full: 1, ph: "Ce que le client doit retenir et demander à l'installateur." })}
      ${ai ? `<div class="row" style="margin-top:10px"><button class="btn small" type="button" data-act="redige">Rédiger la conclusion avec l'IA</button></div>` : ""}
      <div class="ai-msg" id="aiMsg2"></div>
      <div class="row" style="margin-top:14px">
       <button class="btn primary big" type="button" data-act="docx" id="btnDocx"${P.canSaveFile() && !miss.length ? "" : " disabled"}>${miss.length ? "Rapport : il reste " + miss.length + " élément" + (miss.length > 1 ? "s" : "") : saveName}</button>
      </div>
      <p class="saved" id="savedLine">${savedLine()}</p>
     </div></div>`;
    $("#progSlot").innerHTML = progHTML();
  }
  function refreshLive() { // met à jour ce qui dépend des champs sans casser la saisie
    const r = $("#readouts"); if (r) r.innerHTML = measuresHTML();
    const s = $("#summary"); if (s) s.outerHTML = summaryHTML();
    const v = $("#verdict"); if (v) v.outerHTML = verdictHTML();
    const mi = $("#missing"); if (mi) mi.outerHTML = missingHTML();
    const g = $("#garantie"); if (g) g.innerHTML = S.chantier.datePose ? lexify(garantieTxt()) : "";
    const fn = $("#fluideNote"); if (fn) fn.innerHTML = fluideNote();
    const bm = $("#baseMatch"); if (bm) bm.innerHTML = baseMatchHTML();
    const miss = missingList(S); const b = $("#btnDocx");
    if (b) { const ok = P.canSaveFile() && !miss.length; b.disabled = !ok; b.textContent = miss.length ? "Rapport : il reste " + miss.length + " élément" + (miss.length > 1 ? "s" : "") : (P.mode === "site" && matchMedia("(pointer: coarse)").matches ? "Envoyer le rapport Word" : "Télécharger le rapport Word"); }
    $("#progSlot").innerHTML = progHTML();
  }
  function touch() {
    S.updatedAt = Date.now(); dirty = true; lsSet(); const l = $("#savedLine"); if (l) l.textContent = savedLine();
    if (P.store) { clearTimeout(saveTimer); saveTimer = setTimeout(() => persist(false), P.store.kind === "local" ? 600 : 1500); }
  }
  async function persist(manual) {
    if (!P.store) return; clearTimeout(saveTimer);
    try { S.savedAt = Date.now(); await P.store.put(P.store.kind === "local" ? JSON.parse(JSON.stringify(S)) : stripPhotos(S)); dirty = false; const l = $("#savedLine"); if (l) l.textContent = savedLine(); if (manual) toast("Contrôle enregistré"); }
    catch (e) { if (manual || P.store.kind === "local") toast(e && (e.code === "quota_exceeded" || e.name === "QuotaExceededError") ? "Espace plein : exporte puis supprime d'anciens contrôles" : "Enregistrement impossible, réessaie"); }
  }
  function goTo(id) {
    showView("ctrl", true); const el = document.getElementById(id); if (!el) return;
    const box = el.closest("label.f") || el;
    box.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
    box.classList.remove("flash"); void box.offsetWidth; box.classList.add("flash");
    if (el.matches("input,textarea")) setTimeout(() => el.focus({ preventScroll: true }), 350);
  }

  /* ---------- Mode terrain : un point à la fois ---------- */
  let FM = null;
  function openField() {
    const list = pointList(S); let i = list.findIndex(p => !(ptOf(S, p.key) || {}).s); if (i < 0) i = 0;
    FM = { i, done: false, opener: document.activeElement }; $("#fm").hidden = false; document.body.style.overflow = "hidden"; renderField();
  }
  function closeField() { FM && FM.opener && FM.opener.isConnected && FM.opener.focus({ preventScroll: true }); FM = null; $("#fm").hidden = true; document.body.style.overflow = ""; keepScroll(renderCtrl); }
  function nextOpen(from) { const list = pointList(S); for (let k = 1; k <= list.length; k++) { const j = (from + k) % list.length; if (!(ptOf(S, list[j].key) || {}).s) return j; } return -1; }
  function renderField() {
    const list = pointList(S); const total = list.length; const answered = list.filter(p => (ptOf(S, p.key) || {}).s).length; const el = $("#fm");
    const top = `<div class="fm-top"><div class="l"><button class="btn small ghost" type="button" data-fm="close">Fermer</button><span>${FM.done ? "Terminé" : "Point " + (FM.i + 1) + " / " + total} · ${total - answered} restant${total - answered > 1 ? "s" : ""}</span></div><div class="fm-bar" aria-hidden="true"><i style="width:${total ? answered / total * 100 : 0}%"></i></div></div>`;
    if (FM.done || !list.length) {
      const miss = missingList(S).filter(x => !x.key);
      el.innerHTML = top + `<div class="fm-body"><div class="fm-done"><svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="var(--ok)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M7.5 12.5l3 3 6-7"/></svg><span class="big">Tous les points sont faits</span><p class="hint" style="margin:0">${miss.length ? "Il reste " + miss.length + " info" + (miss.length > 1 ? "s" : "") + " à compléter : " + esc(miss.map(x => x.t.toLowerCase()).join(", ")) + "." : "Le rapport est prêt."}</p></div></div><div class="fm-nav"><button class="btn" type="button" data-fm="prev">Revoir</button><button class="btn primary" type="button" data-fm="report">${miss.length ? "Compléter" : "Voir le rapport"}</button></div>`;
      return;
    }
    const p = list[FM.i]; const v = ptOf(S, p.key) || {}; const st = v.s || ""; const used = new Set(); const pid = p.key.split(":")[1];
    el.innerHTML = top + `<div class="fm-body"><span class="g">${esc(p.g)}${p.maj ? " · point majeur" : ""}</span><h2 id="fmT">${lexify(p.t, used)}</h2>${p.d ? `<p class="d">${lexify(p.d, used)}</p>` : ""}
      <div class="fm-btns" role="group" aria-labelledby="fmT">
        <button type="button" class="ok${st === "ok" ? " on" : ""}" data-fmv="ok" aria-pressed="${st === "ok"}"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>OK</button>
        <button type="button" class="def${st === "def" ? " on" : ""}" data-fmv="def" aria-pressed="${st === "def"}"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M12 6v8M12 18h.01"/></svg>Défaut</button>
        <button type="button" class="na${st === "na" ? " on" : ""}" data-fmv="na" aria-pressed="${st === "na"}">Non applicable</button>
      </div>
      ${st === "def" ? `<label class="f"><span>Ce que tu as constaté</span><textarea class="i" id="fmNote" data-note="${p.key}" placeholder="Où, quoi, et ce qu'il faut refaire">${esc(v.note)}</textarea></label>
        ${p.spec ? "" : `<div class="thumbs">${(v.photos || []).map((ph, i) => `<div class="thumb"><img src="${esc(phSrc(ph))}" alt="Photo du défaut"><button type="button" data-delph="${pid}:${i}" aria-label="Retirer la photo">×</button></div>`).join("")}<button type="button" class="addph" data-addph="${pid}">+ Photo</button></div>`}` : ""}
      </div>
      <div class="fm-nav"><button class="btn" type="button" data-fm="prev"${FM.i === 0 ? " disabled" : ""}>Précédent</button><button class="btn${st ? " primary" : ""}" type="button" data-fm="next">${st ? "Suivant" : "Passer"}</button></div>`;
    if (st === "def" && !(v.note || "").trim()) setTimeout(() => { const n = $("#fmNote"); if (n) n.focus(); }, 60);
  }
  function fieldAdvance() { const list = pointList(S); const j = nextOpen(FM.i); if (j < 0) { FM.done = true; } else FM.i = j; renderField(); $(".fm-body") && ($(".fm-body").scrollTop = 0); void list; }

  /* ---------- Lexique : onglet et quiz du jour ---------- */
  let lexFilter = { q: "", lv: 0 }; let quizReveal = false;
  function dayKey() { return new Date().toISOString().slice(0, 10); }
  function quizOfDay() {
    const all = []; Object.entries(L.quiz).forEach(([sec, qs]) => qs.forEach((q, i) => all.push(Object.assign({ sec, key: sec + "-" + i }, q))));
    if (!all.length) return [];
    let x = Number(dayKey().replace(/-/g, "")) % 2147483647; const pick = [];
    while (pick.length < Math.min(3, all.length)) { x = (x * 48271) % 2147483647; const k = x % all.length; if (!pick.includes(k)) pick.push(k); }
    return pick.map(k => all[k]);
  }
  function quizState() { const st = lsGetJ("cc-quiz", null); return st && st.day === dayKey() ? st : { day: dayKey(), ans: [] }; }
  function quizHTML() {
    const qs = quizOfDay(); if (!qs.length) return ""; const st = quizState(); const n = st.ans.length;
    const dots = qs.map((q, i) => `<i class="${i < n ? (st.ans[i] === q.bonne ? "g" : "b") : i === n ? "c" : ""}"></i>`).join("");
    if (n >= qs.length && !quizReveal) {
      const score = qs.filter((q, i) => st.ans[i] === q.bonne).length; const last = qs[qs.length - 1];
      return `<section class="quiz" aria-labelledby="qzT"><span class="ey">Quiz du jour · terminé</span><div class="dots" aria-hidden="true">${dots}</div><h3 id="qzT">${score} bonne${score > 1 ? "s" : ""} réponse${score > 1 ? "s" : ""} sur ${qs.length}</h3><p class="res">${esc(L.astuces[last.sec] || "")}</p><p class="hint" style="margin:0">Trois nouvelles questions demain.</p><div class="row"><button class="btn small" type="button" data-quiz="again">Rejouer</button></div></section>`;
    }
    const qi = quizReveal ? n - 1 : n; const q = qs[qi]; const chosen = quizReveal ? st.ans[qi] : -1;
    return `<section class="quiz" aria-labelledby="qzT"><span class="ey">Quiz du jour · question ${qi + 1} / ${qs.length} · ${esc(L.sections[q.sec] || "")}</span><div class="dots" aria-hidden="true">${dots}</div><h3 id="qzT">${esc(q.q)}</h3>
      <div class="opts">${q.opts.map((o, i) => `<button type="button" data-quiz="${i}"${quizReveal ? " disabled" : ""} class="${quizReveal && i === q.bonne ? "good" : quizReveal && i === chosen ? "bad" : ""}">${esc(o)}</button>`).join("")}</div>
      ${quizReveal ? `<p class="res" role="status">${chosen === q.bonne ? "Bonne réponse." : "Pas tout à fait : la bonne réponse est « " + esc(q.opts[q.bonne]) + " »."}</p><div class="row"><button class="btn primary" type="button" data-quiz="next">${n >= qs.length ? "Voir mon score" : "Question suivante"}</button></div>` : ""}</section>`;
  }
  function renderLex() {
    const q = lexFilter.q.trim().toLowerCase(); const norm = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    const nq = norm(q);
    const list = L.termes.filter(t => (!lexFilter.lv || t.niveau === lexFilter.lv) && (!nq || norm([t.code, t.terme, t.alias || "", t.def].join(" ")).includes(nq)));
    const secs = Object.keys(L.sections).filter(k => list.some(t => t.section === k));
    const body = list.length ? secs.map(k => `<div class="lsec"><h4>${k} · ${esc(L.sections[k])}</h4>${list.filter(t => t.section === k).map(t => `<div class="term"><span class="code">${esc(t.code)}</span><b>${esc(t.terme)}<span class="lv" aria-label="niveau ${t.niveau}">${"●".repeat(t.niveau) + "○".repeat(3 - t.niveau)}</span></b><p>${esc(t.def)}</p>${t.chantier ? `<p>Sur le chantier : <em>${esc(t.chantier)}</em></p>` : ""}${t.climcheck ? `<p class="cc">Pour ton contrôle : ${esc(t.climcheck)}</p>` : ""}</div>`).join("")}</div>`).join("")
      : `<div class="hist-empty"><b>Aucun mot trouvé</b>Essaie un autre mot, ou note-le dans ton carnet : on l'ajoutera au lexique.</div>`;
    $("#lexList").innerHTML = body;
    $("#lexCount").textContent = `${L.termes.length} mots · tu en as ouvert ${seenTerms.size}`;
  }
  function renderLexView() {
    $("#viewLex").innerHTML = `<div class="step"><div class="step-h"><h3>Lexique de la clim</h3><span class="aside" id="lexCount"></span></div></div>
      <div id="schemaSlot"></div>
      <div id="quizSlot">${quizHTML()}</div>
      <div class="lexbar"><label class="f" for="lexQ"><span>Chercher un mot</span><input class="i" id="lexQ" type="search" placeholder="condensats, R32, évasement…" autocomplete="off" value="${esc(lexFilter.q)}"></label>
       <div class="chips" role="group" aria-label="Niveau">${[[0, "Tous"], [1, "●○○ Débutant"], [2, "●●○ Pro"], [3, "●●● Expert"]].map(([k, l]) => `<button type="button" data-lv="${k}" class="${lexFilter.lv === k ? "on" : ""}" aria-pressed="${lexFilter.lv === k}">${l}</button>`).join("")}</div></div>
      <div id="lexList"></div>`;
    if (window.CC_SCHEMA) window.CC_SCHEMA.mount($("#schemaSlot"), { openTerm, lexify: t => lexify(t), hasTerm: c => !!LX[c] });
    renderLex();
  }

  /* ---------- La base : appareils, fluides, règles (js/donnees.js) ---------- */
  const DB = window.CC_DATA || { modeles: [], fluides: [], pt: { tMin: -30, tMax: 60 }, regles: {} };
  const normRef = v => String(v || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  function matchModel(a) {
    const refs = [a.refInt, a.refExt].map(normRef).filter(r => r.length >= 5); if (!refs.length) return null;
    return DB.modeles.find(m => m.cles.some(k => refs.some(r => r.startsWith(k) || (r.length >= 7 && k.startsWith(r))))) || null;
  }
  const kw = n => n == null ? "–" : fmt(n, n % 1 ? 1 : 1);
  const dash = v => v == null || v === "" ? "–" : v;
  function lenBar(m) { // la longueur des liaisons en image : préchargé, puis charge en plus
    if (!m.lMax) return "";
    const W = 100, x = v => Math.max(0, Math.min(W, v / m.lMax * W));
    const pre = m.lSansCharge ? Math.min(m.lSansCharge, m.lMax) : null;
    return `<div class="lenbar" role="img" aria-label="Liaisons : ${m.lMin ? "de " + m.lMin + " " : ""}jusqu'à ${m.lMax} m${pre ? ", préchargé jusqu'à " + pre + " m" : ""}">
      <div class="lb-track">${m.lMin ? `<i class="lb-min" style="width:${x(m.lMin)}%"></i>` : ""}<i class="lb-pre" style="left:${x(m.lMin || 0)}%;width:${x((pre || m.lMax)) - x(m.lMin || 0)}%"></i>${pre && pre < m.lMax ? `<i class="lb-add" style="left:${x(pre)}%;width:${W - x(pre)}%"></i>` : ""}</div>
      <div class="lb-lab"><span>${m.lMin ? m.lMin + " m mini" : "0"}</span>${pre && pre < m.lMax ? `<span style="left:${x(pre)}%">${fmt(pre, pre % 1 ? 1 : 0)} m</span>` : ""}<span class="r">${m.lMax} m maxi</span></div>
      <div class="lb-leg"><span><i class="lb-pre"></i>déjà chargé</span>${pre && pre < m.lMax ? `<span><i class="lb-add"></i>${m.gParM ? "+ " + m.gParM + " g par mètre" : "charge en plus (notice)"}</span>` : ""}${m.deniv ? `<span>dénivelé ${m.deniv} m maxi</span>` : ""}</div></div>`;
  }
  function modelPoints(m) {
    const out = [];
    if (m.lMax) out.push({ titre: "Longueur des liaisons", detail: `${m.lMin ? "Entre " + m.lMin + " et " : "Au plus "}${m.lMax} m (fiche ${m.marque}).` });
    if (m.deniv) out.push({ titre: "Dénivelé entre les unités", detail: `${m.deniv} m au maximum entre l'unité intérieure et l'extérieure.` });
    if (m.lSansCharge && m.lMax && m.lSansCharge < m.lMax) out.push({ titre: "Charge complémentaire", detail: `Au-delà de ${fmt(m.lSansCharge, m.lSansCharge % 1 ? 1 : 0)} m de liaisons, ${m.gParM ? m.gParM + " g de fluide par mètre en plus" : "une charge en plus (voir la notice)"}, à inscrire sur l'étiquette.` });
    if (m.liq && m.gaz) out.push({ titre: "Diamètres des liaisons", detail: `Liquide ${m.liq}, gaz ${m.gaz}.` });
    if (m.type === "cassette") out.push({ titre: "Trappe et relevage des condensats", detail: "Trappe d'accès dans le faux plafond, pompe de relevage qui marche (test à l'eau)." });
    return out.map(p => Object.assign(p, { s: "", note: "" }));
  }
  function fillFromBase(m) {
    const a = S.appareil; const put = (k, v) => { if (v != null && v !== "" && !String(a[k] || "").trim()) a[k] = String(v); };
    put("marque", m.marque); put("gamme", m.gamme); put("refInt", m.refInt); put("refExt", m.refExt); put("type", m.type);
    put("pFroid", m.pFroid); put("pChaud", m.pChaud); put("fluide", m.fluide); put("charge", m.charge);
    put("bruitFicheInt", m.bruitInt ? m.bruitInt[1] : null); put("bruitFicheExt", m.bruitExt);
    a.source = "base"; a.baseId = m.id; if (m.note && !(a.remarques || "").includes(m.note)) a.remarques = ((a.remarques || "") + " " + m.note).trim();
    const seen = new Set(S.specifiques.map(p => p.titre.toLowerCase()));
    modelPoints(m).forEach(p => { if (!seen.has(p.titre.toLowerCase()) && S.specifiques.length < 12) S.specifiques.push(p); });
  }
  function baseMatchHTML() {
    const m = matchModel(S.appareil); if (!m) return "";
    const done = S.appareil.baseId === m.id;
    return `<div class="bmatch${done ? " done" : ""}"><div><span class="bm-k">${done ? "Rempli depuis la base" : "Trouvé dans la base"}</span><b>${esc(m.marque)} · ${esc(m.gamme)}</b><span class="bm-r">${esc(m.refInt)} / ${esc(m.refExt)} · ${kw(m.pFroid)} kW · ${esc(m.fluide)}</span></div>${done ? "" : `<button class="btn primary small" type="button" data-act="base-fill" data-id="${esc(m.id)}">Remplir</button>`}</div>`;
  }
  let base = { tab: "app", q: "", marque: "", open: "", fl: "R32", t: 7, pIn: "", charge: "" };
  function satP(f, t, dew) { const i = Math.round(t) - DB.pt.tMin; const a = dew && f.rosee ? f.rosee : f.bulle; return a && a[i] != null ? a[i] : null; }
  function satT(f, pAbs, dew) { const a = dew && f.rosee ? f.rosee : f.bulle; if (!a) return null; // interpolation dans la table
    for (let i = 1; i < a.length; i++) if (a[i] >= pAbs) { const k = (pAbs - a[i - 1]) / (a[i] - a[i - 1]); return DB.pt.tMin + i - 1 + k; } return null; }
  function baseAppHTML() {
    const q = normRef(base.q), qs = base.q.trim().toLowerCase();
    const marques = [...new Set(DB.modeles.map(m => m.marque))];
    const list = DB.modeles.filter(m => (!base.marque || m.marque === base.marque) && (!qs || [m.marque, m.gamme, m.type].join(" ").toLowerCase().includes(qs) || (q.length >= 3 && [m.refInt, m.refExt].some(r => normRef(r).includes(q)))));
    const row = m => { const open = base.open === m.id;
      const cell = (l, v) => `<div><span>${l}</span><b>${v}</b></div>`;
      return `<div class="mrow${open ? " open" : ""}"><button type="button" class="mr-h" data-bopen="${esc(m.id)}" aria-expanded="${open}"><span class="mr-l"><span class="mr-m">${esc(m.marque)}</span><b>${esc(m.gamme)}</b><span class="mr-r">${esc(m.refInt)} / ${esc(m.refExt)}</span></span><span class="mr-k">${kw(m.pFroid)}<small>kW</small></span></button>
      ${open ? `<div class="mr-d">${lenBar(m)}<div class="specs">
        ${cell("Froid / chaud", kw(m.pFroid) + " / " + kw(m.pChaud) + " kW")}${cell("Fluide", esc(m.fluide) + (m.charge ? " · " + fmt(m.charge, 2) + " kg" : ""))}
        ${cell("Bruit intérieur", m.bruitInt ? m.bruitInt[0] + " à " + m.bruitInt[1] + " dB(A)" : "–")}${cell("Bruit extérieur", m.bruitExt ? m.bruitExt + " dB(A)" : "–")}
        ${cell("SEER / SCOP", m.seer ? fmt(m.seer, 2).replace(/,?0+$/, "") + " / " + fmt(m.scop, 1) : "–")}${cell("Classe", dash(m.classe))}
        ${cell("Liaisons ⌀", m.liq ? esc(m.liq) + " · " + esc(m.gaz) : "–")}${cell("Type", esc(cap(m.type)))}
        ${cell("Dehors, froid", m.plageFroid ? esc(m.plageFroid) + " °C" : "–")}${cell("Dehors, chaud", m.plageChaud ? esc(m.plageChaud) + " °C" : "–")}</div>
        ${m.note ? `<p class="mr-note">${esc(m.note)}</p>` : ""}
        <div class="row"><button class="btn primary" type="button" data-act="base-use" data-id="${esc(m.id)}">Utiliser pour mon contrôle</button><a class="btn ghost small" href="${esc(m.source)}" target="_blank" rel="noopener">Fiche du fabricant</a></div></div>` : ""}</div>`; };
    return `<label class="f" for="baseQ"><span>Chercher un appareil</span><input class="i" id="baseQ" type="search" placeholder="FTXM25, Takao, cassette…" autocomplete="off" value="${esc(base.q)}"></label>
      <div class="chips" role="group" aria-label="Marque" style="margin-top:12px">${["", ...marques].map(k => `<button type="button" data-bmarque="${esc(k)}" class="${base.marque === k ? "on" : ""}" aria-pressed="${base.marque === k}">${k ? esc(k.replace(" Electric", "")) : "Toutes"}</button>`).join("")}</div>
      <div id="baseList">${list.length ? list.map(row).join("") : `<div class="hist-empty"><b>Pas encore dans la base</b>Note la référence : on l'ajoutera.</div>`}</div>`;
  }
  function ptHTML() {
    const f = DB.fluides.find(x => x.code === base.fl) || DB.fluides[0]; if (!f) return "";
    const t = base.t, pb = satP(f, t), pd = satP(f, t, true);
    const pin = num(base.pIn); const tb = pin != null ? satT(f, pin + 1.013) : null, td = pin != null && f.rosee ? satT(f, pin + 1.013, true) : null;
    const rel = v => v == null ? "–" : fmt(v - 1.013, 1);
    return `<div class="ptc"><div class="pt-big"><span class="pt-t">${t > 0 ? "+" : ""}${t} °C</span><span class="pt-eq">⇄</span><span class="pt-p">${rel(pb)}<small> bar</small></span></div>
      <p class="pt-sub">${f.rosee ? `bulle ${rel(pb)} · rosée ${rel(pd)} bar (mélange à glissement)` : `pression relative · ${fmt(pb, 1)} bar absolu`}</p>
      <input type="range" id="ptT" min="${DB.pt.tMin}" max="${DB.pt.tMax}" step="1" value="${t}" aria-label="Température de saturation">
      <div class="pt-sc"><span>${DB.pt.tMin} °C</span><span>0</span><span>+${DB.pt.tMax} °C</span></div>
      <label class="f" for="ptP" style="margin-top:14px"><span>Pression lue au manomètre</span><div class="unit"><input class="i" id="ptP" inputmode="decimal" placeholder="9,1" value="${esc(base.pIn)}"><em>bar</em></div></label>
      <p class="pt-res" id="ptRes">${pin == null ? "" : tb == null ? "Hors de la table" : `Le fluide s'évapore ou se condense à ${fmt(tb, 1)} °C${td != null ? " (rosée " + fmt(td, 1) + " °C)" : ""}`}</p></div>`;
  }
  function baseFluHTML() {
    const max = Math.max(...DB.fluides.map(f => f.prp));
    const f = DB.fluides.find(x => x.code === base.fl) || DB.fluides[0];
    return `<div class="chips" role="group" aria-label="Fluide">${DB.fluides.map(x => `<button type="button" data-bfl="${x.code}" class="${base.fl === x.code ? "on" : ""}" aria-pressed="${base.fl === x.code}">${x.code}</button>`).join("")}</div>
      <div id="ptSlot">${ptHTML()}</div>
      ${f ? `<div class="flc"><div class="fl-h"><b>${esc(f.nom)}</b><span class="fl-cl cl-${f.classe.replace(/\W/g, "")}">${f.classe}</span></div><p>${esc(f.usage)}</p><p class="mr-note">${esc(f.statut)}</p>
        <p class="fl-co2">1 kg = ${String(+(f.prp / 1000).toFixed(3)).replace(".", ",")} t éq. CO2</p></div>` : ""}
      <div class="subh">Impact climat (PRP)</div>
      <div class="prp">${DB.fluides.slice().sort((a, b) => b.prp - a.prp).map(x => `<div class="prp-r${x.code === base.fl ? " on" : ""}"><span>${x.code}</span><i style="width:${Math.max(.6, x.prp / max * 100)}%;background:${x.couleur}"></i><b>${x.prp.toLocaleString("fr-FR")}</b></div>`).join("")}</div>
      <p class="hint">PRP sur 100 ans (4e rapport du GIEC, celui du règlement F-gas). Tables pression-température calculées avec CoolProp.</p>`;
  }
  function fgasHTML() {
    const f = DB.fluides.find(x => x.code === base.fl) || DB.fluides[0]; const R = DB.regles;
    const ch = num(base.charge !== "" ? base.charge : S.appareil.charge);
    const t = ch != null && f ? ch * f.prp / 1000 : null;
    const lvl = t == null ? null : R.etancheite.find(r => t >= r.min && (r.max == null || t < r.max));
    const seuil = f && f.prp ? 5000 / f.prp : null;
    return `<div class="fgc"><div class="grid2"><label class="f" for="fgCh"><span>Charge de ${esc(f.code)}</span><div class="unit"><input class="i" id="fgCh" inputmode="decimal" placeholder="0,8" value="${esc(base.charge !== "" ? base.charge : S.appareil.charge || "")}"><em>kg</em></div></label>
      <div class="fg-t"><span>Équivalent CO2</span><b>${t == null ? "–" : fmt(t, t < 1 ? 2 : 1) + " t"}</b></div></div>
      <p class="fg-r" id="fgRes">${lvl ? esc(lvl.txt) : "Indique la charge (plaque de l'unité extérieure)."}</p>
      ${seuil && seuil < 1000 ? `<p class="hint">Avec du ${esc(f.code)}, le contrôle périodique commence à ${fmt(seuil, 1)} kg.</p>` : ""}</div>`;
  }
  function baseRegHTML() {
    const R = DB.regles; const y = new Date().getFullYear();
    const pose = S.chantier.datePose ? new Date(S.chantier.datePose + "T12:00:00") : null;
    const fin = n => { if (!pose || !n) return ""; const d = new Date(pose); d.setFullYear(d.getFullYear() + n); return `<span class="${d < new Date() ? "past" : ""}">${d < new Date() ? "fini le " : "jusqu'au "}${d.toLocaleDateString("fr-FR")}</span>`; };
    return `<div class="subh">Contrôle d'étanchéité</div>
      <div class="chips" role="group" aria-label="Fluide">${DB.fluides.filter(x => x.prp > 100).map(x => `<button type="button" data-bfl="${x.code}" class="${base.fl === x.code ? "on" : ""}" aria-pressed="${base.fl === x.code}">${x.code}</button>`).join("")}</div>
      <div id="fgSlot">${fgasHTML()}</div>
      <div class="ladder">${R.etancheite.map(r => `<div><b>${r.max == null ? r.min + " t et +" : r.min + " à " + r.max + " t"}</b><span>${r.freq ? "tous les " + r.freq + " mois" : "pas de contrôle"}</span></div>`).join("")}</div>
      <p class="hint">${esc(R.hermetique || "")}</p>
      <div class="subh">Le calendrier F-gas</div>
      <div class="tl">${(R.calendrier || []).map(c => `<div class="tl-i${c.an < y ? " past" : c.an <= y + 3 ? " soon" : ""}"><b>${c.an}</b><p>${esc(c.txt)}</p></div>`).join("")}</div>
      <p class="hint">${esc(R.entretien || "")}</p>
      <div class="subh">Les garanties${pose ? "" : ""}</div>
      ${(R.garanties || []).map(g => `<div class="rg"><b>${g.ans ? g.ans + " an" + (g.ans > 1 ? "s" : "") : "Marque"}</b><div><span class="rg-t">${esc(g.t)}</span>${fin(g.ans)}<p>${esc(g.d)}</p></div></div>`).join("")}
      <div class="subh">En France</div>
      ${(R.france || []).map(g => `<div class="rg"><b>·</b><div><span class="rg-t">${esc(g.t)}</span><p>${lexify(g.d)}</p></div></div>`).join("")}
      <div class="subh">Bruit chez le voisin</div><p class="rg-p">${lexify(R.bruit || "")}</p>
      <p class="hint">Sources : règlement (UE) 2024/573, Commission européenne, DREAL Occitanie, fiches des fabricants.</p>`;
  }
  function renderBase() {
    const el = $("#viewBase"); if (!el) return;
    const tabs = [["app", "Appareils"], ["flu", "Fluides"], ["reg", "Règles"]];
    el.innerHTML = `<div class="step"><div class="step-h"><h3>La base</h3><span class="aside">${DB.modeles.length} appareils · ${DB.fluides.length} fluides</span></div>
      <div class="seg bseg" role="group" aria-label="Rubrique">${tabs.map(([k, l]) => `<button type="button" data-btab="${k}" class="${base.tab === k ? "on" : ""}" aria-pressed="${base.tab === k}">${l}</button>`).join("")}</div>
      <div id="baseBody" style="margin-top:16px">${base.tab === "app" ? baseAppHTML() : base.tab === "flu" ? baseFluHTML() : baseRegHTML()}</div></div>`;
  }
  function renderBaseList() { const l = $("#baseList"); if (!l) return renderBase(); const tmp = document.createElement("div"); tmp.innerHTML = baseAppHTML(); l.replaceWith(tmp.querySelector("#baseList")); }

  /* ---------- Historique ---------- */
  let hist = { state: "idle", docs: [] };
  function showView(v, keep) {
    view = v; ["ctrl", "hist", "lex", "base"].forEach(k => { $("#view" + k[0].toUpperCase() + k.slice(1)).hidden = v !== k; $("#tab" + k[0].toUpperCase() + k.slice(1)).classList.toggle("on", v === k); $("#tab" + k[0].toUpperCase() + k.slice(1)).setAttribute("aria-pressed", v === k); });
    if (!keep) window.scrollTo(0, 0);
  }
  async function loadHist() {
    if (!P.store) { hist.state = "nodb"; renderHist(); return; }
    hist.state = "loading"; renderHist();
    let done = false; const timer = setTimeout(() => { if (!done) { hist.state = "timeout"; renderHist(); } }, 10000);
    try { hist.docs = await P.store.list(); done = true; clearTimeout(timer); hist.state = "ok"; }
    catch (e) { done = true; clearTimeout(timer); hist.state = "err"; }
    renderHist();
  }
  function aboutHTML() { return `<p class="about">${esc(BRAND.name)} ${esc(CFG.appVersion || "")}</p>`; }
  function renderHist() {
    const el = $("#viewHist"); const local = P.store && P.store.kind === "local";
    const head = `<div class="step"><div class="step-h"><h3>Contrôles enregistrés</h3><span class="aside">${hist.state === "ok" ? hist.docs.length : ""}</span></div>
      ${P.store ? `<div class="row"><button class="btn small" type="button" data-act="export"${P.canSaveFile() ? "" : " disabled"}>Exporter une sauvegarde</button>${local ? `<button class="btn small ghost" type="button" data-act="import">Importer</button>` : ""}</div>${local ? `<p class="hint">Tout est gardé sur ce téléphone. Exporte une sauvegarde de temps en temps (Fichiers, mail) : si tu changes de téléphone, tu l'importes.</p>` : ""}` : ""}</div>`;
    if (hist.state === "loading" || hist.state === "idle") { el.innerHTML = head + `<div class="hist-empty">Chargement…</div>` + aboutHTML(); return; }
    if (hist.state === "nodb") { el.innerHTML = head + `<div class="hist-empty"><b>Historique indisponible ici</b>Ton brouillon reste gardé sur ce téléphone.</div>` + aboutHTML(); return; }
    if (hist.state === "timeout" || hist.state === "err") { el.innerHTML = head + `<div class="hist-empty"><b>Historique pas chargé</b>Rouvre cet onglet dans un moment.</div>` + aboutHTML(); return; }
    if (!hist.docs.length) { el.innerHTML = head + `<div class="hist-empty"><b>Aucun contrôle pour l'instant</b></div>` + aboutHTML(); return; }
    el.innerHTML = head + hist.docs.map(d => { const y = synth(Object.assign(blank(), d)); const a = d.appareil || {};
      return `<div class="hcard"><div class="l1"><b>${esc(d.chantier?.client || "Sans nom")}</b><span class="pill ${y.v.st}">${y.v.t}</span></div>
      <div class="meta">${frDate(d.chantier?.date)} · ${esc([a.marque, a.refInt || a.refExt].filter(Boolean).join(" ") || "appareil ?")} · ${y.done}/${y.total} points · ${y.defs.length} défaut${y.defs.length > 1 ? "s" : ""}</div>
      <div class="row"><button class="btn small" type="button" data-open="${esc(d.id)}">Ouvrir</button><button class="btn small ghost danger" type="button" data-del="${esc(d.id)}">Supprimer</button></div></div>`; }).join("") + aboutHTML();
  }
  function openCtrl(id) { const d = hist.docs.find(x => x.id === id); if (!d) return; S = Object.assign(blank(), JSON.parse(JSON.stringify(d))); dirty = false; lsSet(); showView("ctrl"); renderCtrl(); toast("Contrôle ouvert"); }
  async function delCtrl(id) { try { await P.store.del(id); hist.docs = hist.docs.filter(x => x.id !== id); if (S.id === id) { S.savedAt = null; dirty = true; } renderHist(); toast("Contrôle supprimé"); } catch (e) { toast("Suppression impossible"); } }
  async function exportAll() {
    try { const docs = await P.store.list(); const blob = new Blob([JSON.stringify({ app: BRAND.name, version: CFG.appVersion, exportedAt: new Date().toISOString(), controles: docs })], { type: "application/json" });
      await P.saveFile(blob, BRAND.name.toLowerCase() + "-sauvegarde-" + today() + ".json"); toast("Sauvegarde prête"); }
    catch (e) { toast(e && e.code === "declined" ? "Sauvegarde annulée" : "Export impossible"); }
  }
  $("#fileImport").addEventListener("change", async e => {
    const f = e.target.files[0]; e.target.value = ""; if (!f || !P.store) return;
    try { const j = JSON.parse(await f.text()); const docs = Array.isArray(j.controles) ? j.controles : []; let n = 0;
      for (const d of docs) if (d && d.id && d.chantier) { await P.store.put(d); n++; }
      toast(n ? n + " contrôle" + (n > 1 ? "s" : "") + " importé" + (n > 1 ? "s" : "") : "Aucun contrôle dans ce fichier"); loadHist(); }
    catch (err) { toast("Ce fichier n'est pas une sauvegarde " + BRAND.name); }
  });

  /* ---------- IA : lecture de plaque, points du modèle, conclusion ---------- */
  function aiMsg(kind, txt, id = "aiMsg") { const e = document.getElementById(id); if (!e) return; e.className = "ai-msg show " + kind; e.textContent = txt; }
  function aiErr(err, id) { const c = err && err.code;
    const t = { not_granted: "Tu as refusé l'accès à l'IA. Saisis la référence à la main.", images_unavailable: "La lecture d'images n'est pas disponible ici. Saisis la référence à la main.", image_rejected: "Photo refusée (format ou taille). Reprends-la plus près, sans reflet.", invalid_json: "Réponse illisible de l'IA. Relance une fois ou saisis la référence.", rate_limited: "Limite d'utilisation de l'IA atteinte. Réessaie dans quelques minutes.", upstream_error: "L'IA ne répond pas pour l'instant. Réessaie dans un moment.", offline: "Pas de réseau : saisis la référence à la main, la photo est gardée." }[c];
    aiMsg("err", t || "Erreur de l'IA : " + ((err && err.message) || "inconnue"), id); }
  const SCHEMA = `{
 "lisible": true,
 "marque": "", "gamme": "", "type_unite": "intérieure | extérieure | inconnu",
 "reference_interieure": "", "reference_exterieure": "",
 "puissance_froid_kw": null, "puissance_chaud_kw": null,
 "fluide": "", "charge_kg": null, "numero_serie": "", "annee_fabrication": "",
 "type_appareil": "murale | cassette | gainable | console | plafonnier | unité extérieure | autre",
 "bruit_int_db": null, "bruit_ext_db": null,
 "confiance": "haute | moyenne | basse",
 "points_specifiques": [{"titre": "", "detail": ""}],
 "remarques": ""
}`;
  const RULES = `Règles :
- Recopie exactement ce qui est écrit sur la plaque (référence, fluide, charge, puissances). N'invente rien : mets null ou "" si tu ne sais pas.
- Si la plaque est celle d'une unité extérieure, déduis si possible la référence intérieure associée (et inversement), seulement si tu en es sûr.
- bruit_int_db : pression sonore de l'unité intérieure en grande vitesse (froid) d'après la fiche technique ; bruit_ext_db : pression sonore de l'unité extérieure en froid. Donne-les seulement si tu connais ce modèle, sinon null.
- points_specifiques : 4 à 6 points de pose propres à ce modèle ou à cette gamme (longueur min et max des liaisons, dénivelé max, charge complémentaire au-delà de quelle longueur, dégagements, particularités de la gamme, codes erreur fréquents). Titre court (6 mots max). Détail en une phrase avec les valeurs chiffrées. Termine chaque détail tiré de ta mémoire par « (à confirmer dans la notice d'installation) ».
- La plaque d'une unité intérieure (cassette, gainable, murale de gamme pro) indique souvent la charge vide (« - kg » ou « -t CO2 eq. ») : c'est normal, la charge est sur l'unité extérieure et l'installateur doit inscrire la charge totale sur l'étiquette. Dans ce cas, mets charge_kg à null, dis-le dans remarques et ajoute le point « Relever la charge sur l'unité extérieure ».
- Ajoute aussi aux points_specifiques ce que la plaque impose : fluide inflammable (R32 classe A2L, R290) → surface minimale de la pièce selon la charge ; indice IPX0 → unité à l'abri de l'eau ; cassette ou gainable → trappe d'accès, pompe de relevage, raccords de condensats dans le faux plafond.
- annee_fabrication : l'année écrite sur la plaque (MFG YEAR, date de fabrication), sinon "".
- type_appareil : un seul mot de la liste, en minuscules.
- remarques : une phrase utile pour le contrôleur (ex : gamme, année probable, point de vigilance), en français simple.
- Réponds uniquement avec le JSON, sans texte autour.`;
  function applyAI(r, merge) { if (!r || typeof r !== "object") return; const a = S.appareil;
    const put = (k, v) => { if (v !== null && v !== undefined && v !== "" && !(merge && a[k])) a[k] = String(v); };
    put("marque", r.marque); put("gamme", r.gamme); put("refInt", r.reference_interieure); put("refExt", r.reference_exterieure);
    put("pFroid", r.puissance_froid_kw); put("pChaud", r.puissance_chaud_kw); put("fluide", r.fluide); put("charge", r.charge_kg); put("serie", r.numero_serie); put("annee", r.annee_fabrication);
    if (r.type_appareil && !/\|/.test(r.type_appareil)) put("type", r.type_appareil);
    put("bruitFicheInt", r.bruit_int_db); put("bruitFicheExt", r.bruit_ext_db); if (!merge) a.confiance = r.confiance || ""; a.remarques = merge && a.remarques ? (a.remarques + " " + (r.remarques || "")).trim() : (r.remarques || ""); a.source = "ia";
    const pts = Array.isArray(r.points_specifiques) ? r.points_specifiques.filter(p => p && p.titre).map(p => ({ titre: String(p.titre), detail: String(p.detail || ""), s: "", note: "" })) : [];
    if (merge) { const seen = new Set(S.specifiques.map(p => p.titre.toLowerCase())); pts.forEach(p => { if (!seen.has(p.titre.toLowerCase()) && S.specifiques.length < 10) S.specifiques.push(p); }); }
    else if (pts.length) S.specifiques = pts.slice(0, 8);
  }
  async function readPlate(blob, merge) {
    if (!(P.ai && P.ai.img)) { aiMsg("ok", "Photo gardée pour le rapport. Saisis la référence ci-dessous."); return; }
    const scan = $("#scan"); scan && scan.classList.add("busy"); aiMsg("info", "Lecture de la plaque…" + (P.mode === "claude" ? " La première fois, la page te demande l'autorisation d'utiliser l'IA." : ""));
    try {
      const r = await P.ai.json(`Tu es un technicien frigoriste expert des climatiseurs vendus en France, résidentiels et tertiaires (Daikin, Mitsubishi Electric, Toshiba, Panasonic, Atlantic/Fujitsu, LG, Samsung, Hitachi, Gree…). Lis la plaque signalétique sur la photo (texte souvent en anglais : MODEL, SERIAL No., MFG YEAR, REFRIGERANT, INPUT) et remplis ce JSON :${merge ? "\nC'est la plaque de la deuxième unité du même système : remplis ce que tu lis sur cette plaque." : ""}\n${SCHEMA}\nSi la plaque est illisible (flou, reflet, coupée), mets "lisible": false et explique dans "remarques" comment reprendre la photo.\n${RULES}`, { images: [blob] });
      if (r && r.lisible === false) aiMsg("err", r.remarques || "Plaque illisible. Reprends la photo bien en face, sans reflet.");
      else { applyAI(r, merge); touch(); keepScroll(renderCtrl); aiMsg("ok", (merge ? "Deuxième plaque lue" : "Plaque lue") + (r && r.confiance ? " (confiance " + r.confiance + ")" : "") + ". Vérifie les champs : tu peux les corriger."); }
    } catch (err) { aiErr(err); } finally { const s = $("#scan"); s && s.classList.remove("busy"); }
  }
  async function lookupRef(btn) { const a = S.appareil;
    if (!a.refInt && !a.refExt && !a.marque) { aiMsg("err", "Indique au moins la marque et une référence."); return; }
    btn.disabled = true; aiMsg("info", "Recherche des points à vérifier pour ce modèle…");
    try { const r = await P.ai.json(`Tu es un technicien frigoriste expert des climatiseurs vendus en France. Voici ce qu'on sait de l'appareil : marque "${a.marque}", gamme "${a.gamme}", unité intérieure "${a.refInt}", unité extérieure "${a.refExt}", type "${a.type}", fluide "${a.fluide}". Complète ce JSON avec ce que tu sais de ce modèle (garde les valeurs déjà connues) :\n${SCHEMA}\n${RULES}`);
      applyAI(r, true); touch(); keepScroll(renderCtrl); aiMsg("ok", "Points du modèle ajoutés. Vérifie-les dans la notice."); }
    catch (err) { btn.disabled = false; aiErr(err); }
  }
  async function redige(btn) { const y = synth(S); btn.disabled = true; aiMsg("info", "Rédaction en cours…", "aiMsg2");
    const data = { client: S.chantier.client, installateur: S.chantier.installateur, date_pose: S.chantier.datePose, appareil: S.appareil.marque + " " + S.appareil.refInt + " / " + S.appareil.refExt, verdict: y.v.t,
      defauts: y.defs.map(d => ({ point: d.t, majeur: d.maj, observation: d.note })), mesures: y.ms.map(m => ({ mesure: m.label, valeur: m.v, statut: m.st, repere: m.ref })), garantie: garantieTxt() };
    try { const r = await P.ai.text(`Tu rédiges la conclusion d'un rapport de contrôle qualité d'une climatisation, pour le client (particulier). Contrôle visuel et mesures non invasives, sans ouverture du circuit frigorifique. Style : français simple, vouvoiement, phrases courtes, neutre et factuel, sans jargon inutile, sans dramatiser. 5 à 8 phrases maximum, sans titre ni liste à puces, sans Markdown. Dis ce qui va bien, ce qui doit être repris, ce que le client doit demander à l'installateur et avant quelle date (garantie). Si rien à reprendre, dis-le clairement. Données du contrôle (JSON) :\n${JSON.stringify(data)}`, { onText: ({ text }) => { const t = $("#f_conclusion"); if (t) t.value = text; } });
      S.conclusion = (r.text || "").trim(); const t = $("#f_conclusion"); if (t) t.value = S.conclusion; touch(); aiMsg("ok", "Conclusion rédigée. Relis-la et ajuste-la si besoin.", "aiMsg2"); }
    catch (err) { aiErr(err, "aiMsg2"); } finally { btn.disabled = false; }
  }

  /* ---------- Rapport Word ---------- */
  async function exportDocx(btn) {
    const miss = missingList(S); if (miss.length) { toast("Il reste " + miss.length + " élément" + (miss.length > 1 ? "s" : "")); goTo(miss[0].go); return; }
    btn.disabled = true; const old = btn.textContent; btn.textContent = "Préparation du rapport…";
    try { const blob = await window.CC_REPORT.build(S, { synth, visibleGroups, garantieFor: s => garantieTxt(s), frDate });
      const name = ("controle-clim-" + (S.chantier.client || "client") + "-" + (S.chantier.date || today())).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9-]+/g, "-").replace(/-+/g, "-").replace(/-$/, "") + ".docx";
      await P.saveFile(blob, name); toast(P.mode === "site" ? "Rapport prêt" : "Rapport téléchargé"); }
    catch (e) { const c = e && e.code; toast(e && e.message === "jszip" ? "Module Word pas chargé : recharge la page" : c === "declined" ? "Envoi annulé" : c === "extension_not_enabled" ? "Le format Word n'est pas disponible ici" : c === "rate_limited" ? "Trop de téléchargements, réessaie dans un moment" : "Rapport impossible à créer"); }
    finally { btn.disabled = false; btn.textContent = old; }
  }

  /* ---------- Événements ---------- */
  function keepScroll(fn) { const y = window.scrollY; fn(); window.scrollTo(0, y); }
  document.addEventListener("input", e => { const t = e.target;
    if (t.dataset.bind) { setPath(S, t.dataset.bind, t.value); if (t.dataset.bind === "chantier.technicien") lsSetJ("cc-tech", t.value); touch(); refreshLive(); }
    else if (t.dataset.note) { const pt = ptMut(t.dataset.note); pt.note = t.value; touch(); if (!FM) { const v = $("#verdict"); if (v) v.outerHTML = verdictHTML(); } const mi = $("#missing"); if (mi) mi.outerHTML = missingHTML(); $("#progSlot").innerHTML = progHTML(); }
    else if (t.id === "lexQ") { lexFilter.q = t.value; renderLex(); }
    else if (t.id === "baseQ") { base.q = t.value; renderBaseList(); }
    else if (t.id === "ptT") { base.t = +t.value; const sl = $("#ptSlot"); if (sl) { const v = t.value; const tmp = document.createElement("div"); tmp.innerHTML = ptHTML(); sl.querySelector(".pt-big").replaceWith(tmp.querySelector(".pt-big")); sl.querySelector(".pt-sub").replaceWith(tmp.querySelector(".pt-sub")); void v; } }
    else if (t.id === "ptP") { base.pIn = t.value; const tmp = document.createElement("div"); tmp.innerHTML = ptHTML(); const r = $("#ptRes"); if (r) r.replaceWith(tmp.querySelector("#ptRes")); }
    else if (t.id === "fgCh") { base.charge = t.value; const tmp = document.createElement("div"); tmp.innerHTML = fgasHTML(); ["#fgRes", ".fg-t"].forEach(q => { const o = document.querySelector("#fgSlot " + q), n = tmp.querySelector(q); if (o && n) o.replaceWith(n); }); }
  });
  document.addEventListener("change", e => { const t = e.target; if (t.dataset && (t.dataset.bind === "appareil.type" || t.dataset.bind === "appareil.fluide")) keepScroll(renderCtrl); });
  document.addEventListener("click", async e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.classList.contains("lx")) { e.preventDefault(); openTerm(b.dataset.lx, b); return; }
    if (b.dataset.tri) { const pt = ptMut(b.dataset.tri); const v = b.dataset.v; pt.s = pt.s === v ? "" : v; touch(); keepScroll(renderCtrl); if (pt.s === "def") { const n = document.querySelector(`[data-note="${b.dataset.tri}"]`); n && n.focus({ preventScroll: true }); } return; }
    if (b.dataset.fmv) { const list = pointList(S); const p = list[FM.i]; const pt = ptMut(p.key); const v = b.dataset.fmv; pt.s = v; touch(); if (navigator.vibrate) navigator.vibrate(12);
      if (v === "def") renderField(); else { renderField(); setTimeout(() => { if (FM && !FM.done) fieldAdvance(); }, 260); } return; }
    if (b.dataset.fm) { const a = b.dataset.fm;
      if (a === "close") closeField();
      if (a === "prev") { if (FM.done) { FM.done = false; FM.i = pointList(S).length - 1; } else FM.i = Math.max(0, FM.i - 1); renderField(); }
      if (a === "next") { const list = pointList(S); const cur = ptOf(S, list[FM.i].key) || {}; if (cur.s) fieldAdvance(); else { FM.i = (FM.i + 1) % list.length; renderField(); } }
      if (a === "report") { const miss = missingList(S); closeField(); goTo(miss.length ? miss[0].go : "st5"); }
      return; }
    if (b.dataset.seg) { S.mesures[b.dataset.seg] = b.dataset.v; touch(); keepScroll(renderCtrl); return; }
    if (b.dataset.addph) { pendingDefect = b.dataset.addph; $("#fileDefect").click(); return; }
    if (b.dataset.delph) { const [id, i] = b.dataset.delph.split(":"); S.points[id].photos.splice(+i, 1); touch(); if (FM) renderField(); else keepScroll(renderCtrl); return; }
    if (b.dataset.go) { goTo(b.dataset.go); return; }
    if (b.id === "prog") { const miss = missingList(S); goTo(miss.length ? miss[0].go : "st5"); return; }
    if (b.dataset.lv !== undefined) { lexFilter.lv = +b.dataset.lv; document.querySelectorAll("[data-lv]").forEach(x => { const on = +x.dataset.lv === lexFilter.lv; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); }); renderLex(); return; }
    if (b.dataset.btab) { base.tab = b.dataset.btab; renderBase(); return; }
    if (b.dataset.bmarque !== undefined) { base.marque = b.dataset.bmarque; renderBase(); return; }
    if (b.dataset.bopen) { base.open = base.open === b.dataset.bopen ? "" : b.dataset.bopen; renderBaseList(); const r = document.querySelector(`[data-bopen="${base.open}"]`); r && base.open && r.scrollIntoView({ block: "nearest" }); return; }
    if (b.dataset.bfl) { base.fl = b.dataset.bfl; renderBase(); return; }
    if (b.dataset.quiz !== undefined) { const v = b.dataset.quiz; const st = quizState();
      if (v === "again") { lsSetJ("cc-quiz", { day: dayKey(), ans: [] }); quizReveal = false; }
      else if (v === "next") { quizReveal = false; }
      else { st.ans.push(+v); lsSetJ("cc-quiz", st); quizReveal = true; }
      $("#quizSlot").innerHTML = quizHTML(); const f = $("#quizSlot button:not([disabled])"); f && f.focus({ preventScroll: true }); return; }
    const act = b.dataset.act;
    if (act === "start") { S = blank(); dirty = false; lsSet(); renderCtrl(); window.scrollTo(0, 0); toast("Nouveau contrôle prêt"); }
    if (act === "base-fill" || act === "base-use") { const m = DB.modeles.find(x => x.id === b.dataset.id); if (m) { if (act === "base-use") { if (S.appareil.baseId && S.appareil.baseId !== m.id) { ["marque", "gamme", "refInt", "refExt", "type", "pFroid", "pChaud", "fluide", "charge", "bruitFicheInt", "bruitFicheExt"].forEach(k => S.appareil[k] = ""); S.specifiques = S.specifiques.filter(p => p.s); } fillFromBase(m); touch(); showView("ctrl"); renderCtrl(); goTo("st2"); } else { fillFromBase(m); touch(); keepScroll(renderCtrl); } toast("Appareil rempli depuis la base"); } }
    if (act === "shoot") { plateSlot = 1; $("#filePlate").click(); }
    if (act === "pick") { plateSlot = 1; $("#filePlatePick").click(); }
    if (act === "shoot2") { plateSlot = 2; $("#filePlate").click(); }
    if (act === "pick2") { plateSlot = 2; $("#filePlatePick").click(); }
    if (act === "lookup") lookupRef(b);
    if (act === "redige") redige(b);
    if (act === "docx") exportDocx(b);
    if (act === "field") openField();
    if (act === "export") exportAll();
    if (act === "import") $("#fileImport").click();
    if (b.dataset.open) openCtrl(b.dataset.open);
    if (b.dataset.del) { if (b.dataset.armed) delCtrl(b.dataset.del); else { b.dataset.armed = "1"; b.textContent = "Confirmer la suppression"; setTimeout(() => { if (b.isConnected) { delete b.dataset.armed; b.textContent = "Supprimer"; } }, 4000); } }
  });
  document.addEventListener("keydown", e => { if (FM && e.key === "Escape" && !document.querySelector(".scrim")) closeField(); });
  const NEW_LABEL = $("#btnNew").innerHTML;
  $("#btnNew").addEventListener("click", () => { const b = $("#btnNew");
    const empty = !S.chantier.client && !Object.keys(S.points).length && !S.appareil.refInt;
    if (empty || b.dataset.armed || (P.store && !dirty && S.savedAt)) { delete b.dataset.armed; b.innerHTML = NEW_LABEL;
      S = blank(); dirty = false; lsSet(); showView("ctrl"); renderCtrl(); toast("Nouveau contrôle prêt"); }
    else { b.dataset.armed = "1"; b.textContent = P.store ? "Confirmer ?" : "Effacer le brouillon ?"; setTimeout(() => { delete b.dataset.armed; b.innerHTML = NEW_LABEL; }, 4000); }
  });
  $("#tabCtrl").addEventListener("click", () => showView("ctrl"));
  $("#tabHist").addEventListener("click", () => { if (dirty) persist(false); showView("hist"); loadHist(); });
  $("#tabLex").addEventListener("click", () => { showView("lex"); renderLexView(); });
  $("#tabBase").addEventListener("click", () => { showView("base"); renderBase(); });
  let pendingDefect = null;
  $("#fileDefect").addEventListener("change", async e => { const f = e.target.files[0]; e.target.value = ""; if (!f || !pendingDefect) return;
    const id = pendingDefect; pendingDefect = null; toast("Photo en cours d'ajout…");
    try { const ph = await downscale(f, 1280, .8); const st = await P.keepPhoto(ph, uid()); (S.points[id].photos || (S.points[id].photos = [])).push(st); touch(); if (FM) renderField(); else keepScroll(renderCtrl); toast("Photo ajoutée"); }
    catch (err) { toast("Impossible de lire cette photo"); }
  });
  let plateSlot = 1;
  async function onPlate(e) { const f = e.target.files[0]; e.target.value = ""; if (!f) return; const slot = plateSlot; plateSlot = 1;
    let ph; try { ph = await downscale(f, 1600, .85); } catch (err) { aiMsg("err", "Impossible de lire cette photo. Réessaie avec une autre."); return; }
    const key = slot === 2 && S.plate ? "plate2" : "plate";
    S[key] = { id: uid(), data: ph.data, w: ph.w, h: ph.h }; touch(); keepScroll(renderCtrl);
    P.keepPhoto(ph, S[key].id).then(st => { S[key] = st; lsSet(); touch(); });
    readPlate(ph.blob, key === "plate2");
  }
  $("#filePlate").addEventListener("change", onPlate); $("#filePlatePick").addEventListener("change", onPlate);

  /* ---------- Voix de la marque : CC_BRAND.voix remplace des textes entiers à l'affichage ----------
     Exemple dans brand.js : voix: { "Démarrer": "Je commence", "Défaut": "Pas bon" }. Sans voix, rien ne change. */
  (function voix() {
    const V = BRAND.voix; if (!V) return;
    const has = Object.prototype.hasOwnProperty;
    const fix = root => { if (!root) return; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
      while ((n = w.nextNode())) { const t = n.nodeValue.trim(); if (t && has.call(V, t)) n.nodeValue = n.nodeValue.replace(t, V[t]); } };
    fix(document.body);
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => fix(n.nodeType === 3 ? n.parentNode : n))))
      .observe(document.body, { childList: true, subtree: true });
  })();

  /* ---------- Marque dans l'en-tête ---------- */
  (function brandHeader() {
    const c = BRAND.colors || {}; $("#brandMark").innerHTML = BRAND.symbol(c.fg || "currentColor", c.accent || "currentColor");
    const [p1, p2] = BRAND.parts || [BRAND.name, ""]; $("#brandName").innerHTML = esc(p1) + (p2 ? `<span>${esc(p2)}</span>` : "");
    $("#brandTag").textContent = BRAND.tagline || "";
  })();

  /* ---------- Nouvelle version ----------
     platform.js prévient quand la nouvelle version est installée. On enregistre le contrôle puis on recharge.
     Si un champ est en cours de saisie, on attend la prochaine ouverture de l'appli pour ne rien couper. */
  let pendingUpdate = false;
  async function applyUpdate() {
    pendingUpdate = false; lsSet();
    try { if (dirty) await persist(false); } catch (e) { /* le brouillon reste dans le téléphone */ }
    location.reload();
  }
  window.addEventListener("cc-update", () => {
    const a = document.activeElement;
    if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) { pendingUpdate = true; return; }
    toast("Nouvelle version"); setTimeout(applyUpdate, 700);
  });
  document.addEventListener("visibilitychange", () => { if (pendingUpdate && document.visibilityState === "visible") applyUpdate(); });

  /* ---------- Démarrage ---------- */
  (async function boot() {
    const d = (() => { try { return JSON.parse(localStorage.getItem(LS) || "null"); } catch (e) { return null; } })();
    S = d && d.id && !d.example ? Object.assign(blank(), d) : blank();
    renderCtrl();
    await P.ready;
    if (P.store && d && d.id) { try { const all = await P.store.list(); const full = all.find(x => x.id === d.id); if (full && (full.updatedAt || 0) >= (S.updatedAt || 0)) S = Object.assign(blank(), full); } catch (e) { /* on garde le brouillon */ } }
    renderCtrl();
    window.__cc = { get S() { return S; }, synth, missingList, buildDocx: s => window.CC_REPORT.build(s, { synth, visibleGroups, garantieFor: x => garantieTxt(x), frDate }), openTerm, matchModel, data: DB };
  })();
})();
