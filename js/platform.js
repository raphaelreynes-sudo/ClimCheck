/* ClimCheck · plateforme
   Où l'appli enregistre les contrôles, comment elle remet un fichier, comment elle parle à l'IA.
   Deux cas, même code :
   - "site"   : l'appli autonome (ton adresse, écran d'accueil). Tout reste sur le téléphone (IndexedDB).
   - "claude" : la même appli ouverte dans claude.ai (base de données, IA et téléchargement de la page). */
(function () {
  "use strict";
  const inClaude = !!(window.claude && typeof window.claude.use === "function");
  const P = window.CC_PLATFORM = { mode: inClaude ? "claude" : "site", store: null, ai: null, cloud: false };

  async function use(n) { try { return inClaude ? await window.claude.use(n) : null; } catch (e) { return null; } }

  /* Mises à jour de l'appli installée (écran d'accueil).
     L'iPhone ne relance pas l'appli quand on revient dessus : on demande donc la nouvelle version
     à l'ouverture, au retour dans l'appli et toutes les 30 min. Quand elle est là, app.js recharge
     la page (après avoir enregistré le contrôle) : évènement "cc-update". */
  function swUpdates() {
    const sw = navigator.serviceWorker; let ctrl = sw.controller, reg = null, last = 0;
    const check = () => { if (reg && Date.now() - last > 15000) { last = Date.now(); reg.update().catch(() => {}); } };
    sw.register("sw.js", { updateViaCache: "none" }).then(r => { reg = r; last = Date.now(); }).catch(() => {});
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") check(); });
    window.addEventListener("pageshow", check); window.addEventListener("online", check);
    setInterval(check, 30 * 60 * 1000);
    sw.addEventListener("controllerchange", () => {
      const prev = ctrl; ctrl = sw.controller;
      if (prev) window.dispatchEvent(new CustomEvent("cc-update")); // première installation : rien à recharger
    });
  }

  /* ---------- Stockage sur le téléphone (IndexedDB) ---------- */
  function openIdb() {
    return new Promise((res, rej) => {
      if (!("indexedDB" in window)) { rej(new Error("idb")); return; }
      const r = indexedDB.open("climcheck", 1);
      r.onupgradeneeded = () => { const db = r.result; if (!db.objectStoreNames.contains("controles")) db.createObjectStore("controles", { keyPath: "id" }); };
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  }
  function run(db, mode, fn) {
    return new Promise((res, rej) => {
      const t = db.transaction("controles", mode); const req = fn(t.objectStore("controles"));
      t.oncomplete = () => res(req ? req.result : undefined); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
    });
  }
  async function localStore() {
    const db = await openIdb();
    return {
      kind: "local",
      list: async () => ((await run(db, "readonly", s => s.getAll())) || []).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)),
      put: doc => run(db, "readwrite", s => s.put(doc)),
      del: id => run(db, "readwrite", s => s.delete(id))
    };
  }

  /* ---------- Stockage dans claude.ai ---------- */
  function cloudStore(db, uid) {
    const col = () => db.collection("data/users/" + uid + "/climcheck/controles");
    return {
      kind: "cloud",
      list: async () => { const q = await col().orderBy("updatedAt", "desc").limit(100).get(); return q.docs.map(d => d.data()).filter(Boolean); },
      put: doc => col().doc(doc.id).set(doc),
      del: id => col().doc(id).delete()
    };
  }

  /* ---------- Remettre un fichier (rapport, sauvegarde) ---------- */
  let downloads = null;
  P.saveFile = async function (blob, filename) {
    if (inClaude) {
      if (!downloads) throw { code: "unavailable" };
      return downloads.save({ filename, data: blob });
    }
    const file = new File([blob], filename, { type: blob.type });
    const touch = window.matchMedia && matchMedia("(pointer: coarse)").matches;
    if (touch && navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: filename }); return; }
      catch (e) { if (e && e.name === "AbortError") throw { code: "declined" }; }
    }
    const a = document.createElement("a"); const url = URL.createObjectURL(blob);
    a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };
  P.canSaveFile = () => !inClaude || !!downloads;

  /* ---------- Garder une photo ---------- */
  let assets = null;
  P.keepPhoto = async function (ph, id) {
    if (assets) { try { const a = await assets.upload(ph.blob); return { id: a.id, url: a.url, data: ph.data, w: ph.w, h: ph.h }; } catch (e) { /* on garde la photo dans le contrôle */ } }
    return { id, data: ph.data, w: ph.w, h: ph.h };
  };

  /* ---------- IA ---------- */
  const blobToB64 = b => new Promise(r => { const f = new FileReader(); f.onload = () => r(String(f.result).split(",")[1]); f.readAsDataURL(b); });
  function endpointAI(url) {
    async function call(body) {
      let r;
      try { r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }); }
      catch (e) { throw { code: "offline", message: "Pas de réseau" }; }
      if (r.status === 429) throw { code: "rate_limited" };
      if (!r.ok) throw { code: "upstream_error" };
      return r.json();
    }
    return {
      img: true, maxBytes: 4.5e6,
      json: async (prompt, o = {}) => { const images = o.images ? await Promise.all(o.images.map(blobToB64)) : []; const j = await call({ kind: "json", prompt, images }); if (!j || j.json === undefined) throw { code: "invalid_json" }; return j.json; },
      text: async (prompt, o = {}) => { const j = await call({ kind: "text", prompt }); const text = (j && j.text) || ""; if (o.onText) o.onText({ text }); return { text }; }
    };
  }

  P.ready = (async () => {
    if (inClaude) {
      const [sample, db, user, dl, as] = await Promise.all([use("sample"), use("db"), use("user"), use("downloads"), use("assets")]);
      downloads = dl; assets = as;
      if (sample) {
        let lim = null; try { const l = await sample.limits(); lim = l && l.images ? l.images : null; } catch (e) { lim = null; }
        P.ai = { img: !!lim, maxBytes: lim && lim.maxInputBytes, json: (p, o) => sample.json(p, Object.assign({ modelTier: "default" }, o)), text: (p, o) => sample(p, Object.assign({ modelTier: "default" }, o)) };
      }
      if (db && user) { try { const uid = await user.id(); if (uid) { P.store = cloudStore(db, uid); P.cloud = true; } } catch (e) { /* pas d'historique */ } }
    } else {
      try { P.store = await localStore(); } catch (e) { P.store = null; }
      const url = window.CC_CONFIG && window.CC_CONFIG.aiEndpoint;
      if (url) P.ai = endpointAI(url);
      if ("serviceWorker" in navigator && location.protocol === "https:") swUpdates();
    }
    return P;
  })();
})();
