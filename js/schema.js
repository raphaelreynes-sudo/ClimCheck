/* ClimCheck · le schéma de la clim (onglet « Les mots »)
   Un split mural complet : l'unité intérieure en coupe, la traversée du mur, les liaisons, l'unité extérieure capot ouvert.
   Froid ou chaud : le fluide change de sens et de couleur. Chaque numéro ouvre une fiche, reliée au lexique.
   Les pressions sont calculées avec la table du R32 de js/donnees.js. Pour changer un texte : tableau PIECES ou CYCLE ci-dessous. */
(function () {
  "use strict";
  const C = { hpg: "#ec5b5f", hpl: "#e2c15e", bpm: "#86d3bb", bpv: "#cfe9df" };
  const ETAT = { hpg: "Gaz chaud · HP", hpl: "Liquide · HP", bpm: "Mélange froid · BP", bpv: "Gaz froid · BP" };
  // Conditions typiques (R32) : froid par 35 °C dehors et 26 °C dedans, chaud par 7 °C dehors et 20 °C dedans
  const COND = {
    froid: { evap: 7, cond: 45, reprise: 26, souffl: 14, ext: 35, rejet: 45 },
    chaud: { evap: 0, cond: 42, reprise: 20, souffl: 40, ext: 7, rejet: 2 }
  };
  function pRel(t) { // pression relative (bar) du R32 à saturation
    const D = window.CC_DATA; const f = D && D.fluides.find(x => x.code === "R32"); if (!f) return null;
    const i = Math.round(t - D.pt.tMin); return f.bulle[i] == null ? null : f.bulle[i] - 1.013;
  }
  const f1 = n => n == null ? "–" : n.toFixed(1).replace(".", ",");

  /* Les tubes : tracés dans le sens du froid ; « rev » = le sens s'inverse en chaud */
  const SEG = [
    { id: "dis", d: "M274,500V480H300V444H240V454", froid: "hpg", chaud: "hpg" },
    { id: "c", d: "M228,466V474H219V418H206", froid: "hpg", chaud: "bpv", rev: 1 },
    { id: "oc", d: "M206,418H44V622H206", froid: "g-oc-f", chaud: "g-oc-c", rev: 1, coil: 1 },
    { id: "ce", d: "M206,622H230", froid: "hpl", chaud: "bpm", rev: 1 },
    { id: "ev", d: "M230,622H304V590H312", froid: "bpm", chaud: "hpl", rev: 1 },
    { id: "lv", d: "M324,590H369V160L324,160L304,156H292", froid: "bpm", chaud: "hpl", rev: 1, sheath: 7 },
    { id: "inl", d: "M292,156H280L268,140L262,122", froid: "bpm", chaud: "hpl", rev: 1 },
    { id: "ic", d: "M262,122L245,78Q242,70 234,70L176,75Q167,76 165,86L160,140", froid: "g-ic-f", chaud: "g-ic-c", rev: 1, coil: 1 },
    { id: "ing", d: "M160,140V148Q160,152 166,152H268L284,163H292", froid: "bpv", chaud: "hpg", rev: 1, hidden: 1 },
    { id: "gl", d: "M292,163H304L324,167H359V560H326", froid: "bpv", chaud: "hpg", rev: 1, sheath: 9 },
    { id: "e", d: "M312,560H308V474H305A5,5 0 0 0 295,474H252V466", froid: "bpv", chaud: "hpg", rev: 1 },
    { id: "s1", d: "M240,466V482", froid: "bpv", chaud: "bpv" },
    { id: "s2", d: "M240,556V572H252", froid: "bpv", chaud: "bpv" }
  ];

  /* Les pièces : numéro, position du rond (x, y), point visé (tx, ty), texte, mot du lexique */
  const PIECES = [
    { k: "echi", x: 205, y: 60, tx: 205, ty: 72, z: "Unité intérieure", t: "Échangeur intérieur", lx: "ÉVAP",
      r: "Des tubes de cuivre serrés dans des ailettes d'alu. En froid, le fluide s'y évapore et prend la chaleur de la pièce : c'est l'évaporateur. En chaud, il devient le condenseur.",
      c: "Ailettes propres et droites, pas de givre en froid, pas de goutte qui tombe de la façade." },
    { k: "turb", x: 206, y: 126, tx: 206, ty: 126, z: "Unité intérieure", t: "Turbine", lx: "TURB",
      r: "Un long cylindre à petites pales qui aspire l'air par le dessus, le fait passer dans l'échangeur et le souffle par le bas.",
      c: "Aucun frottement ni vibration, à toutes les vitesses." },
    { k: "filt", x: 118, y: 86, tx: 150, ty: 98, z: "Unité intérieure", t: "Filtres", lx: "FILTRE",
      r: "Des grilles fines derrière la façade : elles arrêtent la poussière avant l'échangeur.",
      c: "Présents, propres, bien en place. Un filtre encrassé fait chuter le ΔT et monter le bruit." },
    { k: "volet", x: 150, y: 200, tx: 186, ty: 180, z: "Unité intérieure", t: "Volet de soufflage", lx: "VOLET",
      r: "La lame motorisée qui oriente l'air soufflé, vers le haut en froid et vers le bas en chaud.",
      c: "Il balaie sans à-coups et se referme quand la clim s'arrête." },
    { k: "bac", x: 118, y: 150, tx: 158, ty: 146, z: "Unité intérieure", t: "Bac à condensats", lx: "H₂O",
      r: "En froid, l'humidité de l'air se condense sur l'échangeur froid et coule dans ce bac, puis dans le tuyau d'évacuation.",
      c: "Test à l'eau : un verre versé dans le bac s'évacue sans déborder." },
    { k: "sonde", x: 284, y: 36, tx: 250, ty: 62, z: "Unité intérieure", t: "Sonde de reprise", lx: "SONDE",
      r: "Une petite thermistance dans l'air aspiré : l'appareil y lit la température de la pièce pour se régler.",
      c: "Prends ta température de reprise au même endroit, à l'entrée d'air, pour un ΔT juste." },
    { k: "flare", x: 272, y: 206, tx: 292, ty: 160, z: "Unité intérieure", t: "Raccords flare", lx: "FLARE",
      r: "Les écrous qui relient l'unité aux liaisons, sur un tube évasé. Serrés à la clé dynamométrique, au couple de la notice.",
      c: "Accessibles, sans trace d'huile ni de givre : l'huile est le signe d'une fuite." },
    { k: "mur", x: 314, y: 128, tx: 314, ty: 168, z: "Le mur", t: "Traversée du mur", lx: "LIAISONS",
      r: "Le trou où passent les liaisons, le câble et l'évacuation, dans un fourreau, avec une légère pente vers l'extérieur.",
      c: "Rebouché et étanche des deux côtés, pente vers dehors : sinon l'eau et l'air rentrent." },
    { k: "evac", x: 316, y: 296, tx: 332, ty: 296, z: "Le mur", t: "Évacuation des condensats", lx: "POMPE",
      r: "Le tuyau qui emmène l'eau du bac. Il descend toujours, sans contre-pente ni écrasement. S'il ne peut pas descendre, il faut une pompe de relevage.",
      c: "Pente continue, sortie visible, pas de goutte-à-goutte sur un passage ou chez le voisin." },
    { k: "liq", x: 369, y: 226, tx: 369, ty: 226, z: "Les liaisons", t: "Liaison liquide (petit tube)", lx: "LIAISONS",
      r: "Le petit tube de cuivre. En froid, il apporte à l'unité intérieure le fluide détendu, déjà froid. En chaud, il ramène le liquide sous haute pression.",
      c: "Isolé sur toute sa longueur, sans écrasement. Longueur et dénivelé dans les limites de la notice." },
    { k: "gaz", x: 359, y: 258, tx: 359, ty: 258, z: "Les liaisons", t: "Liaison gaz (gros tube)", lx: "ISO",
      r: "Le gros tube. En froid, il ramène le gaz froid vers le compresseur. En chaud, il apporte le gaz chaud sous haute pression à l'unité intérieure.",
      c: "Isolant continu, joints scotchés : sinon le tube condense et perd son énergie." },
    { k: "cable", x: 349, y: 290, tx: 349, ty: 290, z: "Les liaisons", t: "Câble de liaison", lx: null,
      r: "Le câble électrique qui alimente l'unité intérieure et fait dialoguer les deux cartes électroniques.",
      c: "Section conforme à la notice, protégé, bien serré au bornier des deux côtés." },
    { k: "goul", x: 389, y: 196, tx: 378, ty: 214, z: "Les liaisons", t: "Goulotte", lx: "GOUL.",
      r: "Le cache qui protège les liaisons et le câble le long de la façade.",
      c: "Fixée droite, couvercle clipsé, rien d'écrasé dessous." },
    { k: "comp", x: 274, y: 560, tx: 274, ty: 560, z: "Unité extérieure", t: "Compresseur", lx: "COMP",
      r: "Le cœur de la clim : il aspire le gaz froid à basse pression et le comprime. Il ressort très chaud, à haute pression. En Inverter, sa vitesse varie selon le besoin.",
      c: "Démarrage progressif, pas de cognement, intensité dans les valeurs de la notice." },
    { k: "v4v", x: 284, y: 461, tx: 244, ty: 460, z: "Unité extérieure", t: "Vanne 4 voies", lx: "V4V",
      r: "Elle inverse le chemin du fluide : c'est elle qui fait passer la clim du froid au chaud. On l'entend claquer au changement de mode.",
      c: "Le froid et le chaud marchent tous les deux." },
    { k: "eche", x: 44, y: 470, tx: 44, ty: 470, z: "Unité extérieure", t: "Échangeur extérieur", lx: "COND",
      r: "En froid, le gaz chaud s'y refroidit et redevient liquide : c'est le condenseur. En chaud, il devient l'évaporateur et peut givrer l'hiver (la clim dégivre alors toute seule).",
      c: "Ailettes dégagées, rien qui bloque l'air derrière ou devant l'unité." },
    { k: "helice", x: 124, y: 519, tx: 124, ty: 519, z: "Unité extérieure", t: "Ventilateur hélice", lx: "HÉLICE",
      r: "La grande hélice pousse l'air du dehors à travers l'échangeur extérieur.",
      c: "Tourne librement, grille en place, pas de bruit de frottement." },
    { k: "det", x: 226, y: 581, tx: 230, ty: 604, z: "Unité extérieure", t: "Détendeur électronique", lx: "DÉT",
      r: "Un petit robinet piloté par la carte : il fait chuter d'un coup la pression du liquide, qui ressort très froid.",
      c: "Pas visible au contrôle : un détendeur bloqué se voit au ΔT trop faible et au givre anormal." },
    { k: "vannes", x: 338, y: 616, tx: 320, ty: 578, z: "Unité extérieure", t: "Vannes de service", lx: "VANNES",
      r: "Les deux robinets de l'unité extérieure. La prise de pression sert à brancher le manomètre. Elles restent grandes ouvertes en service.",
      c: "Bouchons en place et serrés, pas de trace d'huile autour." },
    { k: "carte", x: 262, y: 421, tx: 262, ty: 421, z: "Unité extérieure", t: "Carte Inverter", lx: "INV",
      r: "L'électronique qui règle la vitesse du compresseur et du ventilateur. C'est elle qui affiche les codes erreur.",
      c: "Aucun code erreur à l'écran ou en voyant clignotant." },
    { k: "bout", x: 240, y: 520, tx: 240, ty: 520, z: "Unité extérieure", t: "Bouteille anti-coup de liquide", lx: "BOUT.",
      r: "Un petit réservoir juste avant le compresseur : il garde le liquide pour que le compresseur n'aspire que du gaz.",
      c: "Rien à contrôler à l'œil : elle protège le compresseur." },
    { k: "plots", x: 66, y: 646, tx: 66, ty: 636, z: "Unité extérieure", t: "Plots antivibratiles", lx: "PLOTS",
      r: "Les pieds en caoutchouc sous l'unité extérieure : les vibrations ne passent pas dans le support ni dans le mur.",
      c: "Présents sous chaque pied, unité de niveau, support solide." }
  ];
  const PI = {}; PIECES.forEach((p, i) => PI[p.k] = i);

  /* Le cycle en 4 temps */
  const CYCLE = {
    froid: [
      { t: "Compression", segs: ["dis"], pc: ["comp", "v4v"], v: c => `≈ ${f1(pRel(c.cond))} bar`,
        d: c => `Le compresseur aspire le gaz froid et le comprime : il ressort très chaud, à environ ${f1(pRel(c.cond))} bar. La vanne 4 voies l'envoie dehors.` },
      { t: "Condensation, dehors", segs: ["c", "oc"], pc: ["eche", "helice"], v: c => `≈ ${c.cond} °C`,
        d: c => `Dans l'échangeur extérieur, l'hélice souffle l'air du dehors (${c.ext} °C) : le gaz cède sa chaleur vers ${c.cond} °C et redevient liquide.` },
      { t: "Détente", segs: ["ce", "ev"], pc: ["det"], v: c => `≈ ${f1(pRel(c.evap))} bar`,
        d: c => `Le détendeur fait chuter la pression d'un coup, à environ ${f1(pRel(c.evap))} bar : le liquide devient un mélange très froid, vers ${c.evap} °C. Il part par le petit tube.` },
      { t: "Évaporation, dedans", segs: ["lv", "inl", "ic", "ing", "gl", "e", "s1", "s2"], pc: ["echi", "turb"], v: c => `${c.reprise} → ${c.souffl} °C`,
        d: c => `Dans l'unité intérieure, le fluide s'évapore en prenant la chaleur de la pièce : l'air passe de ${c.reprise} °C à ${c.souffl} °C. Le gaz froid repart au compresseur par le gros tube.` }
    ],
    chaud: [
      { t: "Compression", segs: ["dis"], pc: ["comp", "v4v"], v: c => `≈ ${f1(pRel(c.cond))} bar`,
        d: c => `Le compresseur comprime le gaz : il ressort très chaud, à environ ${f1(pRel(c.cond))} bar. La vanne 4 voies l'envoie cette fois vers l'intérieur, par le gros tube.` },
      { t: "Condensation, dedans", segs: ["e", "gl", "ing", "ic"], pc: ["echi", "turb"], v: c => `${c.reprise} → ${c.souffl} °C`,
        d: c => `Dans l'unité intérieure, le gaz chaud cède sa chaleur à la pièce et redevient liquide : l'air passe de ${c.reprise} °C à ${c.souffl} °C.` },
      { t: "Détente, dehors", segs: ["inl", "lv", "ev", "ce"], pc: ["det"], v: c => `≈ ${f1(pRel(c.evap))} bar`,
        d: c => `Le liquide revient par le petit tube jusqu'au détendeur, qui fait chuter sa pression à environ ${f1(pRel(c.evap))} bar : il devient très froid, vers ${c.evap} °C.` },
      { t: "Évaporation, dehors", segs: ["oc", "c", "s1", "s2"], pc: ["eche", "helice"], v: c => `${c.ext} °C dehors`,
        d: c => `Même à ${c.ext} °C, l'air du dehors est plus chaud que le fluide : l'échangeur extérieur lui prend sa chaleur, et le gaz repart au compresseur.` }
    ]
  };

  let st = { mode: "froid", vue: "pieces", sel: -1, step: 0 };
  let api = { openTerm: () => {}, lexify: t => String(t), hasTerm: () => false };
  let root = null;

  /* ---------- Dessin ---------- */
  const strokeOf = (s, m) => { const v = s[m]; return v.startsWith("g-") ? `url(#${v})` : C[v]; };
  function gauge(cx, cy, p, col) {
    const a0 = -225, a1 = 45, ang = a0 + (a1 - a0) * Math.max(0, Math.min(1, (p || 0) / 50));
    const pt = (a, r) => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)];
    let ticks = ""; for (let i = 0; i <= 10; i++) { const a = a0 + (a1 - a0) * i / 10; const [x1, y1] = pt(a, 13); const [x2, y2] = pt(a, i % 5 ? 11.5 : 10.5); ticks += `M${x1.toFixed(1)},${y1.toFixed(1)}L${x2.toFixed(1)},${y2.toFixed(1)}`; }
    const [nx, ny] = pt(ang, 11);
    return `<circle cx="${cx}" cy="${cy}" r="16" class="g-face"/><path d="${ticks}" class="g-tick"/><line x1="${cx}" y1="${cy}" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke="${col}" stroke-width="1.6" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="2" fill="${col}"/>`;
  }
  function svg() {
    const m = st.mode, c = COND[m]; const hot = m === "chaud";
    const act = st.vue === "cycle" ? new Set(CYCLE[m][st.step].segs) : null;
    const actP = st.vue === "cycle" ? new Set(CYCLE[m][st.step].pc) : null;
    const airIn = hot ? C.hpg : C.bpm;
    const bp = pRel(c.evap), hp = pRel(c.cond);
    const tubes = SEG.map(s => {
      const cls = "seg" + (s.rev && hot ? " rev" : "") + (act ? (act.has(s.id) ? " on" : " off") : "") + (s.hidden ? " hid" : "");
      const col = strokeOf(s, m);
      return `<g class="${cls}" data-seg="${s.id}">${s.sheath ? `<path d="${s.d}" class="sheath" stroke-width="${s.sheath}"/>` : ""}${s.coil ? `<path d="${s.d}" class="coil"/><path d="${s.d}" class="fins"/>` : ""}<path d="${s.d}" class="core" stroke="${col}"/><path d="${s.d}" class="flow"/></g>`;
    }).join("");
    const pins = PIECES.map((p, i) => { const on = st.sel === i || (actP && actP.has(p.k));
      const lead = (p.tx !== p.x || p.ty !== p.y) ? `<line x1="${p.x}" y1="${p.y}" x2="${p.tx}" y2="${p.ty}" class="lead"/><circle cx="${p.tx}" cy="${p.ty}" r="1.8" class="lead-dot"/>` : "";
      return `<g class="pin${on ? " on" : ""}" data-pin="${i}" role="button" tabindex="0" aria-label="${i + 1}. ${p.t}">${lead}${on ? `<circle cx="${p.tx}" cy="${p.ty}" r="15" class="ring"/>` : ""}<circle cx="${p.x}" cy="${p.y}" r="15" class="hit"/><circle cx="${p.x}" cy="${p.y}" r="8.5" class="dot"/><text x="${p.x}" y="${p.y + 3}" class="num">${i + 1}</text></g>`; }).join("");
    let blades = ""; for (let i = 0; i < 18; i++) { const a = i * 20 * Math.PI / 180; const x1 = 206 + 11 * Math.cos(a), y1 = 126 + 11 * Math.sin(a), x2 = 206 + 18.5 * Math.cos(a + .35), y2 = 126 + 18.5 * Math.sin(a + .35); blades += `M${x1.toFixed(1)},${y1.toFixed(1)}L${x2.toFixed(1)},${y2.toFixed(1)}`; }
    let fins = ""; for (let x = 44; x <= 206; x += 4) fins += `M${x},420V620`;
    let grille = ""; [74, 60, 46, 32].forEach(r => grille += `<circle cx="124" cy="519" r="${r}"/>`);
    let mortar = ""; for (let y = 352; y < 652; y += 14) mortar += `M0,${y}H400`;
    let hatch = ""; for (let y = -20; y < 340; y += 7) hatch += `M304,${y + 20}L324,${y}`;
    let ground = ""; for (let x = -10; x < 410; x += 8) ground += `M${x},668L${x + 10},654`;
    let grid = ""; for (let x = 190; x <= 290; x += 8) grid += `M${x},52.5V56`;
    const blade = a => `<path d="M124,519C116,497 120,470 138,458C152,451 162,462 156,478C150,494 136,507 124,519Z" transform="rotate(${a} 124 519)"/>`;
    return `<svg viewBox="0 0 400 680" class="sch-svg mode-${m}${act ? " cyc" : ""}" role="img" aria-label="Schéma d'une clim split en mode ${m} : unité intérieure en coupe, liaisons, unité extérieure">
<defs>
 <linearGradient id="g-oc-f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.hpg}"/><stop offset="1" stop-color="${C.hpl}"/></linearGradient>
 <linearGradient id="g-oc-c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.bpv}"/><stop offset="1" stop-color="${C.bpm}"/></linearGradient>
 <linearGradient id="g-ic-f" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="${C.bpm}"/><stop offset="1" stop-color="${C.bpv}"/></linearGradient>
 <linearGradient id="g-ic-c" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="${C.hpl}"/><stop offset="1" stop-color="${C.hpg}"/></linearGradient>
 <marker id="arIn" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L8,4L0,8z" fill="#9d978b"/></marker>
 <marker id="arOut" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L8,4L0,8z" fill="${airIn}"/></marker>
</defs>
<rect x="0" y="0" width="400" height="336" class="z-in"/>
<rect x="0" y="336" width="400" height="318" class="z-out"/><path d="${mortar}" class="mortar"/>
<rect x="0" y="654" width="400" height="26" class="z-sol"/><path d="${ground}" class="hatch"/><line x1="0" y1="654" x2="400" y2="654" class="sol"/>
<text x="16" y="22" class="zl">DANS LA PIÈCE · UNITÉ INTÉRIEURE EN COUPE</text>
<text x="16" y="356" class="zl">DEHORS · UNITÉ EXTÉRIEURE OUVERTE</text>

<!-- Le mur et sa traversée -->
<rect x="304" y="0" width="20" height="336" class="wall"/><path d="${hatch}" class="hatch"/>
<path d="M304,151L324,155L324,186L304,182Z" class="hole"/><path d="M304,151L324,155M304,182L324,186" class="sleeve"/>

<!-- Air de la pièce -->
<g class="air-in">${[186, 226, 266].map(x => `<path d="M${x},28V45" marker-end="url(#arIn)"/>`).join("")}</g>
<text x="16" y="40" class="lab">reprise</text><text x="16" y="58" class="val">${c.reprise} °C</text>
<g class="air-out" stroke="${airIn}">${["M172,186C160,204 138,218 112,226", "M190,190C184,214 168,236 144,250", "M206,186C206,212 196,240 178,262"].map(d => `<path d="${d}" marker-end="url(#arOut)"/>`).join("")}</g>
<text x="16" y="250" class="lab">soufflage</text><text x="16" y="268" class="val" fill="${airIn}">≈ ${c.souffl} °C</text>
<text x="16" y="286" class="lab">ΔT ≈ ${Math.abs(c.reprise - c.souffl)} °C</text>

<!-- Unité intérieure en coupe -->
<rect x="298" y="58" width="5" height="100" class="plate"/>
<path d="M298,52H186C160,52 146,66 144,90L142,128C141,146 148,158 160,164L176,172H298Z" class="body"/>
<path d="${grid}" class="grid"/>
<path d="M290,58H188C166,58 153,70 151,92L150,118" class="filter"/>
<path d="M232,108C250,124 244,160 222,172M184,138C186,150 180,160 170,166" class="volute"/>
<g class="spin turb"><circle cx="206" cy="126" r="18.5" class="fan-ring"/><path d="${blades}" class="fan-bl"/><circle cx="206" cy="126" r="3" class="hub"/></g>
<path d="M152,140V148H178V143" class="tray"/>
<circle cx="250" cy="62" r="2.6" class="sensor"/><path d="M250,64.6V70" class="wire"/>
<rect x="281" y="132" width="11" height="9" rx="1.5" class="bornier"/>
<path d="M222,172H298V52H186C160,52 146,66 144,90L142,128C141,146 148,158 160,164" class="shell"/>
<path d="M166,172Q186,184 212,178" class="flap"/>

<!-- Câble et évacuation -->
<path d="M290,141V165Q290,169 296,169H304L324,173H349V420H310" class="cable"/>
<path d="M170,148Q176,158 190,160H280Q286,160 286,170V176" class="drain hid"/><path d="M286,176H304L324,180H332V318" class="drain"/><path d="M332,180V318" class="drip"/>
<path d="M332,318V328" class="drain" marker-end="url(#arIn)"/>

<!-- Goulotte -->
<rect x="340" y="186" width="38" height="224" rx="3" class="goul"/>

<!-- Manomètres -->
${gauge(32, 384, bp, C.bpm)}<text x="54" y="380" class="lab">BP</text><text x="54" y="395" class="val sm">${f1(bp)} bar · ${c.evap} °C</text>
${gauge(160, 384, hp, C.hpg)}<text x="182" y="380" class="lab">HP</text><text x="182" y="395" class="val sm">${f1(hp)} bar · ${c.cond} °C</text>
<text x="330" y="356" class="lab sm" text-anchor="end">R32 · valeurs typiques</text>

<!-- Unité extérieure, capot ouvert -->
<rect x="30" y="404" width="282" height="228" rx="6" class="body"/>
<path d="${fins}" class="ofins"/>
<line x1="214" y1="408" x2="214" y2="628" class="part"/>
<rect x="222" y="410" width="74" height="22" rx="2" class="board"/><path d="M228,413V429M232,413V429M236,413V429M240,413V429M244,413V429" class="board-l"/><rect x="254" y="415" width="14" height="10" rx="1" class="chip"/><rect x="274" y="415" width="16" height="10" rx="1" class="chip"/>
<rect x="298" y="414" width="12" height="12" rx="1.5" class="bornier"/>
<rect x="232" y="480" width="16" height="78" rx="8" class="acc"/>
<rect x="252" y="500" width="44" height="114" rx="20" class="compr"/><path d="M252,532H296M252,584H296" class="compr-l"/>
<rect x="222" y="454" width="40" height="12" rx="6" class="v4"/><rect x="262" y="452" width="9" height="16" rx="1.5" class="v4-coil"/>
<path d="${hot ? "M240,454.5Q251,458 252,465.5M228,465.5Q234,459 240,465.5" : "M240,454.5Q229,458 228,465.5M252,465.5Q246,459 240,465.5"}" class="v4-in"/>
<rect x="224" y="596" width="12" height="22" rx="2" class="eev"/><rect x="222" y="588" width="16" height="10" rx="2" class="eev-c"/>
<rect x="312" y="553" width="14" height="14" rx="2" class="valve"/><rect x="312" y="584" width="12" height="12" rx="2" class="valve"/><path d="M319,553V547M316,547H322" class="port"/>
<g class="air-o">${[470, 519, 568].map(y => `<path d="M2,${y}H26" marker-end="url(#arIn)"/>`).join("")}</g>
<text x="4" y="458" class="lab sm">${c.ext} °C</text>

${tubes}

<g class="spin helice">${blade(0)}${blade(120)}${blade(240)}</g>
<g class="grille">${grille}<path d="M124,445V593M50,519H198"/></g><circle cx="124" cy="519" r="9" class="hub2"/>
<rect x="84" y="598" width="80" height="15" rx="7.5" class="tag"/><text x="124" y="609" class="tag-t" text-anchor="middle">air ${hot ? "refroidi" : "réchauffé"} ≈ ${c.rejet} °C</text>
<rect x="54" y="632" width="22" height="8" rx="2" class="plot"/><rect x="264" y="632" width="22" height="8" rx="2" class="plot"/>
<rect x="34" y="640" width="272" height="14" class="dalle"/>

${pins}
</svg>`;
  }

  /* ---------- Fiche sous le schéma ---------- */
  function card() {
    const m = st.mode, c = COND[m];
    if (st.vue === "cycle") {
      const S = CYCLE[m][st.step];
      return `<div class="sch-card"><div class="sch-ch"><span class="sch-n">${st.step + 1}</span><div><h4>${S.t}</h4><span class="sch-v">${S.v(c)}</span></div></div>
        <p>${api.lexify(S.d(c))}</p>
        <div class="sch-nav"><button class="btn small" type="button" data-sch-step="-1"${st.step ? "" : " disabled"} aria-label="Étape précédente">‹</button><span class="sch-dots">${CYCLE[m].map((_, i) => `<i class="${i === st.step ? "on" : ""}"></i>`).join("")}</span><button class="btn small" type="button" data-sch-step="1" aria-label="Étape suivante">${st.step < 3 ? "›" : "↺"}</button></div></div>`;
    }
    if (st.sel < 0) return `<div class="sch-card sch-hint"><p>Touche un numéro.</p></div>`;
    const p = PIECES[st.sel];
    const lx = p.lx && api.hasTerm(p.lx) ? `<button class="btn small" type="button" data-sch-term="${p.lx}">Le mot dans le lexique</button>` : "";
    return `<div class="sch-card"><div class="sch-ch"><span class="sch-n">${st.sel + 1}</span><div><h4>${p.t}</h4><span class="sch-z">${p.z}</span></div></div>
      <p>${api.lexify(p.r)}</p><p class="sch-ctl"><b>À contrôler</b>${api.lexify(p.c)}</p>
      <div class="sch-nav"><button class="btn small" type="button" data-sch-pin="${(st.sel + PIECES.length - 1) % PIECES.length}" aria-label="Pièce précédente">‹</button>${lx}<button class="btn small" type="button" data-sch-pin="${(st.sel + 1) % PIECES.length}" aria-label="Pièce suivante">›</button></div></div>`;
  }
  function legend() {
    return `<div class="sch-leg">${Object.keys(C).map(k => `<span><i style="background:${C[k]}"></i>${ETAT[k]}</span>`).join("")}</div>`;
  }
  function html() {
    const segBtn = (key, v, l) => `<button type="button" class="${st[key] === v ? "on" : ""}" data-sch-${key}="${v}" aria-pressed="${st[key] === v}">${l}</button>`;
    return `<section class="sch" aria-labelledby="schT"><div class="sch-h"><h3 id="schT">La clim, pièce par pièce</h3></div>
      <div class="sch-ctrls"><div class="seg sch-seg" role="group" aria-label="Mode">${segBtn("mode", "froid", "Froid")}${segBtn("mode", "chaud", "Chaud")}</div>
      <div class="seg sch-seg" role="group" aria-label="Vue">${segBtn("vue", "pieces", "Les pièces")}${segBtn("vue", "cycle", "Le cycle")}</div></div>
      <div class="sch-fig" id="schFig">${svg()}</div>
      ${legend()}
      <div id="schCard">${card()}</div>
      <details class="sch-all"><summary>Les ${PIECES.length} pièces</summary><div class="sch-list">${PIECES.map((p, i) => `<button type="button" data-sch-pin="${i}"><b>${i + 1}</b>${p.t}</button>`).join("")}</div></details>
    </section>`;
  }
  function redraw(keepCard) {
    if (!root) return;
    const fig = root.querySelector("#schFig"); if (fig) fig.innerHTML = svg();
    root.querySelectorAll("[data-sch-mode]").forEach(b => { const on = b.dataset.schMode === st.mode; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    root.querySelectorAll("[data-sch-vue]").forEach(b => { const on = b.dataset.schVue === st.vue; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    if (!keepCard) { const cd = root.querySelector("#schCard"); if (cd) cd.innerHTML = card(); }
  }
  function pick(i, focusCard) {
    st.vue = "pieces"; st.sel = st.sel === i && !focusCard ? -1 : i; redraw();
    if (focusCard) { const cd = root.querySelector("#schCard"); cd && cd.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
  }
  function onClick(e) {
    const pin = e.target.closest("[data-pin]"); if (pin) { pick(+pin.dataset.pin); return; }
    const b = e.target.closest("button"); if (!b || !root.contains(b)) return;
    if (b.dataset.schMode) { st.mode = b.dataset.schMode; if (st.vue === "cycle") st.step = 0; redraw(); return; }
    if (b.dataset.schVue) { st.vue = b.dataset.schVue; st.step = 0; if (st.vue === "cycle") st.sel = -1; redraw(); return; }
    if (b.dataset.schStep) { const n = st.step + +b.dataset.schStep; st.step = n > 3 ? 0 : Math.max(0, n); redraw(); return; }
    if (b.dataset.schPin) { const d = b.closest("details"); pick(+b.dataset.schPin, !!d || true); if (d) d.open = false; return; }
    if (b.dataset.schTerm) { api.openTerm(b.dataset.schTerm, b); }
  }
  function onKey(e) { const pin = e.target.closest && e.target.closest("[data-pin]"); if (pin && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pick(+pin.dataset.pin); const again = root.querySelector(`[data-pin="${pin.dataset.pin}"]`); again && again.focus(); } }

  window.CC_SCHEMA = {
    count: PIECES.length,
    mount(el, a) {
      if (!el) return; api = Object.assign(api, a || {}); root = el; el.innerHTML = html();
      if (!el._sch) { el.addEventListener("click", onClick); el.addEventListener("keydown", onKey); el._sch = 1; }
    },
    state: () => Object.assign({}, st)
  };
})();
