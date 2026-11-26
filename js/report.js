/* ClimCheck · rapport Word (.docx) fabriqué dans le téléphone, sans serveur.
   CC_REPORT.build(controle, aides) renvoie un fichier Word. Les couleurs viennent de CC_BRAND.report. */
(function () {
  "use strict";
  const X = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const B = () => (window.CC_BRAND && window.CC_BRAND.report) || {};
  const C = { ok: "1E9E62", warn: "B07800", bad: "D6334A", grey: "5B6B82", okBg: "E3F6EC", warnBg: "FFF4D6", badBg: "FDE4E7", line: "D5DDE8", head: "EEF3F9" };

  function run(t, o = {}) {
    const pr = [o.b ? "<w:b/>" : "", o.i ? "<w:i/>" : "", o.color ? `<w:color w:val="${o.color}"/>` : "", o.sz ? `<w:sz w:val="${o.sz}"/><w:szCs w:val="${o.sz}"/>` : "", o.font ? `<w:rFonts w:ascii="${o.font}" w:hAnsi="${o.font}"/>` : "", o.spacing ? `<w:spacing w:val="${o.spacing}"/>` : ""].join("");
    return String(t ?? "").split("\n").map((l, i) => (i ? "<w:r><w:br/></w:r>" : "") + `<w:r>${pr ? `<w:rPr>${pr}</w:rPr>` : ""}<w:t xml:space="preserve">${X(l)}</w:t></w:r>`).join("");
  }
  function par(content, o = {}) {
    const pp = [o.keep ? "<w:keepNext/>" : "", `<w:spacing w:before="${o.before ?? 0}" w:after="${o.after ?? 80}"/>`, o.align ? `<w:jc w:val="${o.align}"/>` : ""].join("");
    return `<w:p><w:pPr>${pp}</w:pPr>${typeof content === "string" && content.startsWith("<w:r") ? content : run(content, o)}</w:p>`;
  }
  function h2(t) { return `<w:p><w:pPr><w:keepNext/><w:spacing w:before="280" w:after="100"/><w:pBdr><w:bottom w:val="single" w:sz="8" w:space="2" w:color="${B().rule || "1BA7BD"}"/></w:pBdr></w:pPr>${run(t, { b: 1, sz: 26, color: B().title || "0B1B33", font: B().font })}</w:p>`; }
  function cell(content, { w, fill, bold, color, align } = {}) {
    return `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${fill ? `<w:shd w:val="clear" w:color="auto" w:fill="${fill}"/>` : ""}<w:tcMar><w:top w:w="70" w:type="dxa"/><w:bottom w:w="70" w:type="dxa"/><w:left w:w="110" w:type="dxa"/><w:right w:w="110" w:type="dxa"/></w:tcMar><w:vAlign w:val="center"/></w:tcPr>
    <w:p><w:pPr><w:spacing w:before="0" w:after="0"/>${align ? `<w:jc w:val="${align}"/>` : ""}</w:pPr>${content && content.startsWith && content.startsWith("<w:r") ? content : run(content, { b: bold, color, sz: 19 })}</w:p></w:tc>`;
  }
  function table(widths, rows, { header = true, borders = true } = {}) {
    const b = borders ? `<w:tblBorders><w:top w:val="single" w:sz="4" w:color="${C.line}"/><w:bottom w:val="single" w:sz="4" w:color="${C.line}"/><w:insideH w:val="single" w:sz="4" w:color="${C.line}"/><w:left w:val="nil"/><w:right w:val="nil"/><w:insideV w:val="nil"/></w:tblBorders>` : `<w:tblBorders><w:top w:val="nil"/><w:bottom w:val="nil"/><w:left w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/></w:tblBorders>`;
    return `<w:tbl><w:tblPr><w:tblW w:w="${widths.reduce((a, c) => a + c, 0)}" w:type="dxa"/><w:tblLayout w:type="fixed"/>${b}</w:tblPr><w:tblGrid>${widths.map(w => `<w:gridCol w:w="${w}"/>`).join("")}</w:tblGrid>
    ${rows.map((r, ri) => `<w:tr>${ri === 0 && header ? '<w:trPr><w:tblHeader/><w:cantSplit/></w:trPr>' : '<w:trPr><w:cantSplit/></w:trPr>'}${r.map((c, ci) => cell(c.t ?? c, { w: widths[ci], fill: c.fill ?? (ri === 0 && header ? C.head : null), bold: c.b ?? (ri === 0 && header), color: c.color ?? (ri === 0 && header ? C.grey : null), align: c.align })).join("")}</w:tr>`).join("")}</w:tbl>`;
  }
  const ST = { ok: { t: "OK", fill: C.okBg, color: C.ok }, def: { t: "Défaut", fill: C.badBg, color: C.bad }, na: { t: "N/A", fill: "F1F3F6", color: C.grey }, "": { t: "Non vérifié", fill: "F7F8FA", color: C.grey }, warn: { t: "À surveiller", fill: C.warnBg, color: C.warn }, bad: { t: "Hors repère", fill: C.badBg, color: C.bad } };
  const stCell = k => { const s = ST[k] || ST[""]; return { t: s.t, fill: s.fill, color: s.color, b: 1, align: "center" }; };
  let imgN = 0;
  function imgXML(rid, w, h, maxW = 2.9) {
    const emuW = Math.round(maxW * 914400), emuH = Math.round(emuW * h / w); const id = ++imgN;
    return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${emuW}" cy="${emuH}"/><wp:docPr id="${id}" name="Photo ${id}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${id}" name="photo${id}.jpg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${emuW}" cy="${emuH}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
  }
  async function photoBytes(ph) {
    if (ph.data) { const bin = atob(ph.data.split(",")[1]); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
    if (ph.url) { const r = await fetch(ph.url); if (!r.ok) throw new Error("photo"); return new Uint8Array(await r.arrayBuffer()); }
    throw new Error("photo");
  }

  async function build(s, H) {
    if (!window.JSZip) throw new Error("jszip");
    const BR = B(); const brandName = (window.CC_BRAND && window.CC_BRAND.name) || "ClimCheck";
    imgN = 0; const zip = new JSZip(); const media = []; const y = H.synth(s); const a = s.appareil, c = s.chantier;
    async function addImg(ph, maxW) {
      try { const bytes = await photoBytes(ph); const rid = "rIdImg" + (media.length + 1); media.push({ rid, name: "image" + (media.length + 1) + ".jpg", bytes }); return par(imgXML(rid, ph.w || 4, ph.h || 3, maxW), { after: 60 }); }
      catch (e) { return par("(photo indisponible)", { i: 1, color: C.grey, sz: 18 }); }
    }
    const W = 9638; const vCol = { ok: C.ok, warn: C.warn, bad: C.bad, na: C.grey }[y.v.st]; const vFill = { ok: C.okBg, warn: C.warnBg, bad: C.badBg, na: "F1F3F6" }[y.v.st];
    let body = "";
    body += `<w:tbl><w:tblPr><w:tblW w:w="${W}" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblBorders><w:top w:val="nil"/><w:bottom w:val="nil"/><w:left w:val="nil"/><w:right w:val="nil"/></w:tblBorders></w:tblPr><w:tblGrid><w:gridCol w:w="${W}"/></w:tblGrid><w:tr><w:tc><w:tcPr><w:tcW w:w="${W}" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="${BR.band || "0B1B33"}"/><w:tcMar><w:top w:w="260" w:type="dxa"/><w:bottom w:w="260" w:type="dxa"/><w:left w:w="300" w:type="dxa"/><w:right w:w="300" w:type="dxa"/></w:tcMar></w:tcPr>
     <w:p><w:pPr><w:spacing w:after="40"/></w:pPr>${run(brandName.toUpperCase() + "  ·  CONTRÔLE QUALITÉ APRÈS POSE", { b: 1, sz: 18, color: BR.bandAccent || "7FE3F0", spacing: 40 })}</w:p>
     <w:p><w:pPr><w:spacing w:after="60"/></w:pPr>${run("Rapport de contrôle d'une climatisation", { b: 1, sz: 36, color: BR.bandText || "FFFFFF", font: BR.font })}</w:p>
     <w:p><w:pPr><w:spacing w:after="0"/></w:pPr>${run([c.client, c.adresse].filter(Boolean).join(" · ") || "Client non renseigné", { sz: 20, color: "C9D6EA" })}</w:p></w:tc></w:tr></w:tbl>`;
    body += par("", { after: 120 });
    body += table([W], [[{ t: `<w:r><w:rPr><w:b/><w:color w:val="${vCol}"/><w:sz w:val="30"/></w:rPr><w:t xml:space="preserve">${X(y.v.t.toUpperCase())}</w:t></w:r><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:br/><w:t xml:space="preserve">${X(y.v.d)}  ${y.done}/${y.total} points contrôlés, ${y.defs.length} défaut${y.defs.length > 1 ? "s" : ""}.</w:t></w:r>`, fill: vFill }]], { header: false, borders: false });
    body += h2("Chantier");
    body += table([2600, W - 2600], [["Client", c.client || "–"], ["Adresse", c.adresse || "–"], ["Installateur", c.installateur || "–"], ["Date de pose", H.frDate(c.datePose)], ["Date du contrôle", H.frDate(c.date)], ["Garantie", H.garantieFor(s) || "–"]].map(([k, v]) => [{ t: k, b: 1, color: C.grey }, v]), { header: false });
    body += h2("Appareil");
    body += table([2600, W - 2600], [["Marque / gamme", [a.marque, a.gamme].filter(Boolean).join(" – ") || "–"], ["Unité intérieure", a.refInt || "–"], ["Unité extérieure", a.refExt || "–"], ["Type d'unité", a.type || "–"], ["Année de fabrication", a.annee || "–"], ["Puissance", ((a.pFroid ? a.pFroid + " kW froid" : "") + (a.pChaud ? " / " + a.pChaud + " kW chaud" : "")) || "–"], ["Fluide / charge", [a.fluide, a.charge ? a.charge + " kg" : ""].filter(Boolean).join(" – ") || "–"], ["N° de série", a.serie || "–"]].map(([k, v]) => [{ t: k, b: 1, color: C.grey }, v]), { header: false });
    if (s.plate) { body += par("Plaque signalétique", { b: 1, sz: 18, color: C.grey, before: 120, after: 40, keep: 1 }); body += await addImg(s.plate, 2.6); }
    if (s.plate2) { body += par("Plaque de l'autre unité", { b: 1, sz: 18, color: C.grey, before: 120, after: 40, keep: 1 }); body += await addImg(s.plate2, 2.6); }
    if (y.ms.length) {
      body += h2("Mesures");
      body += table([2900, 1500, 3638, 1600], [["Mesure", "Valeur", "Repère", "Résultat"], ...y.ms.map(m => [m.label, { t: m.v, b: 1 }, m.ref, stCell(m.st === "ok" ? "ok" : m.st === "na" ? "na" : m.st)])]);
      body += par(`Conditions : mode ${s.mesures.mode}${s.mesures.tExt ? ", " + s.mesures.tExt + " °C dehors" : ""}. Mesures au sonomètre à 1 m des unités, température à la reprise et au soufflage.`, { sz: 17, color: C.grey, before: 60 });
    }
    body += h2("Points de contrôle");
    for (const g of H.visibleGroups(s)) {
      body += par(g.name, { b: 1, sz: 21, color: BR.title || "0B1B33", before: 140, after: 60, keep: 1 });
      body += table([4300, 1500, W - 5800], [["Point", "Résultat", "Observation"], ...g.items.map(it => { const p = s.points[it.id] || {}; return [(it.maj ? "★ " : "") + it.t, stCell(p.s || ""), p.note || ""]; })]);
    }
    if (s.specifiques.length) {
      body += par("Spécifique au modèle", { b: 1, sz: 21, color: BR.title || "0B1B33", before: 140, after: 60, keep: 1 });
      body += table([4300, 1500, W - 5800], [["Point", "Résultat", "Observation"], ...s.specifiques.map(sp => [sp.titre + (sp.detail ? "\n" + sp.detail : ""), stCell(sp.s || ""), sp.note || ""])]);
    }
    body += par("★ point important : un défaut sur ce point rend l'installation non conforme.", { sz: 16, color: C.grey, before: 60 });
    if (y.defs.length) {
      body += h2("Défauts constatés");
      for (const [i, d] of y.defs.entries()) {
        body += par(`<w:r><w:rPr><w:b/><w:color w:val="${d.maj ? C.bad : C.warn}"/></w:rPr><w:t xml:space="preserve">${i + 1}. ${X(d.t)}</w:t></w:r><w:r><w:rPr><w:color w:val="${C.grey}"/><w:sz w:val="18"/></w:rPr><w:t xml:space="preserve">  ${X(d.g)}${d.maj ? " · majeur" : " · mineur"}</w:t></w:r>`, { before: 120, after: 40, keep: 1 });
        if (d.note) body += par(d.note, { sz: 20, after: 60 });
        for (const ph of d.photos || []) body += await addImg(ph, 2.9);
      }
    }
    body += h2("Conclusion");
    body += par(s.conclusion || "(à compléter)", { sz: 21, after: 120 });
    body += par("Contrôle visuel et mesures non invasives, réalisés sans ouverture du circuit frigorifique. Les repères de mesure sont indicatifs ; les valeurs de la notice du fabricant font foi. Ce rapport décrit l'état constaté le jour du contrôle.", { sz: 16, color: C.grey, before: 200 });
    body += table([W / 2, W / 2], [[{ t: "Contrôlé par : " + (c.technicien || "") + "\nSignature :\n\n", b: 0 }, { t: "Le client\nSignature :\n\n", b: 0 }]], { header: false, borders: false });
    const font = BR.font || "Segoe UI";
    const doc = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><w:body>${body}<w:sectPr><w:footerReference w:type="default" r:id="rIdFoot"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1000" w:right="1134" w:bottom="1000" w:left="1134" w:header="500" w:footer="500" w:gutter="0"/></w:sectPr></w:body></w:document>`;
    const footer = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p><w:pPr><w:jc w:val="right"/></w:pPr>${run(brandName + " · rapport du " + H.frDate(c.date) + (s.checklistVersion ? " · check-list " + s.checklistVersion : "") + " · page ", { sz: 16, color: C.grey })}<w:r><w:rPr><w:sz w:val="16"/><w:color w:val="${C.grey}"/></w:rPr><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:rPr><w:sz w:val="16"/><w:color w:val="${C.grey}"/></w:rPr><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:rPr><w:sz w:val="16"/><w:color w:val="${C.grey}"/></w:rPr><w:fldChar w:fldCharType="end"/></w:r></w:p></w:ftr>`;
    const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="${font}" w:hAnsi="${font}" w:cs="${font}" w:eastAsia="${font}"/><w:sz w:val="20"/><w:szCs w:val="20"/><w:color w:val="1D2A3D"/><w:lang w:val="fr-FR"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="80" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style></w:styles>`;
    zip.file("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/></Types>`);
    zip.file("_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`);
    zip.file("word/_rels/document.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rIdFoot" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>${media.map(m => `<Relationship Id="${m.rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/${m.name}"/>`).join("")}</Relationships>`);
    zip.file("word/document.xml", doc); zip.file("word/styles.xml", styles); zip.file("word/footer1.xml", footer);
    media.forEach(m => zip.file("word/media/" + m.name, m.bytes));
    return zip.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
  }
  window.CC_REPORT = { build };
})();
