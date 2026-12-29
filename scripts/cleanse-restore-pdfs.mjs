// Génère les documents PDF de la formation Cleanse & Restore (nécessite Playwright + Chromium).
// Usage : node scripts/cleanse-restore-pdfs.mjs [dossier contenant Anton-Regular.ttf et Poppins-*.ttf]
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
const { chromium } = createRequire(import.meta.url)("playwright");
const root = path.join(import.meta.dirname, "..", "content", "courses", "cleanse-restore-30-jours");
const fonts = process.argv[2];
const font = (f) => `data:font/ttf;base64,${fs.readFileSync(path.join(fonts, f)).toString("base64")}`;
const css = `${fonts ? `@font-face{font-family:Anton;src:url(${font("Anton-Regular.ttf")})}
@font-face{font-family:Poppins;font-weight:400;src:url(${font("Poppins-Regular.ttf")})}
@font-face{font-family:Poppins;font-weight:600;src:url(${font("Poppins-SemiBold.ttf")})}` : ""}
@page{size:A4;margin:16mm 16mm 18mm}*{box-sizing:border-box}
body{font:400 10.5pt/1.55 Poppins,sans-serif;color:#1c1108;margin:0}
h1{font:400 27pt/1.15 Anton,sans-serif;margin:0 0 2mm}h2{font:600 13pt/1.3 Poppins;color:#976A4E;margin:6mm 0 2mm;break-after:avoid}
.k{font-size:8.5pt;font-weight:600;color:#976A4E;margin:0 0 1mm}.s{margin:0 0 5mm;color:#555}
ul,ol{margin:0 0 3mm;padding-left:5mm}li{margin-bottom:1mm}p{margin:0 0 2.5mm}
.box{border:1px solid #d9cabd;border-left:4px solid #C4704A;padding:4mm 5mm;margin:4mm 0;break-inside:avoid}.box p:last-child{margin:0}
table{width:100%;border-collapse:collapse;font-size:9.5pt}th,td{border:1px solid #d9cabd;padding:2mm 3mm;text-align:left;vertical-align:top}th{background:#ede6df;font-weight:600}tr{break-inside:avoid}
.line{border-bottom:1px solid #b9a698;height:8.5mm}.q{break-inside:avoid;margin-bottom:4mm}.q b{font-weight:600}
.two{display:grid;grid-template-columns:1fr 1fr;gap:8mm}.pb{break-before:page}`;
const foot = "ESONOVA · Cleanse &amp; Restore - 30 jours · version 1, décembre 2026";
const page = (k, t, s, body) => `<!doctype html><html lang="fr"><meta charset="utf-8"><title>${t}</title><style>${css}</style><p class="k">${k}</p><h1>${t}</h1><p class="s">${s}</p>${body}`;
const lines = (n) => '<div class="line"></div>'.repeat(n);
const journal = JSON.parse(fs.readFileSync(path.join(root, "journal.json"), "utf-8"));

const docs = {
  "aide-memoire-securite": page("Cleanse & Restore", "Aide-mémoire sécurité", "À garder près de vos produits, si vous en utilisez.", `
<h2>Avant de prendre un complément</h2><p>Demandez l'avis de votre médecin ou de votre pharmacien, en particulier dans ces situations :</p>
<ul style="columns:2"><li>médicament en cours, y compris une contraception</li><li>maladie ou suivi médical</li><li>grossesse, allaitement ou projet de grossesse</li><li>opération prévue</li><li>allergie ou intolérance</li><li>doute, quelle qu'en soit la raison</li></ul>
<p>Cette liste n'est pas complète. N'arrêtez et ne modifiez jamais un traitement de vous-même.</p>
<h2>Avec chaque produit</h2><ul><li>Lire l'étiquette de l'emballage que vous avez en main, elle passe avant une brochure.</li><li>Ne pas dépasser la quantité indiquée.</li><li>Vérifier les allergènes et les conditions de conservation.</li><li>Garder hors de portée des enfants.</li><li>Ne pas avaler de gouttes d'huile essentielle et ne pas en appliquer pure sur la peau.</li><li>Si deux documents se contredisent, poser la question avant de prendre le produit.</li></ul>
<div class="box"><p><b>Si vous ne vous sentez pas bien</b></p><p>1. Arrêtez le produit concerné. 2. Demandez conseil à un médecin ou à un pharmacien. 3. En cas de signe grave, comme une difficulté à respirer, un gonflement du visage ou une perte de connaissance, appelez les secours.</p><p>Douleur, diarrhée, vertige ou éruption ne sont pas des signes de « purification ».</p></div>
<h2>Numéros utiles en Suisse</h2><table><tr><th style="width:22mm">144</th><td>Urgence médicale, ambulance</td></tr><tr><th>145</th><td>Tox Info Suisse, 24 h sur 24. Depuis l'étranger : +41 44 251 51 51</td></tr><tr><th>112</th><td>Urgences dans l'Union européenne</td></tr></table>
<h2>Mes questions pour le pharmacien</h2>${lines(1)}
<p class="s" style="margin:3mm 0 0;font-size:8pt">Sources : OSAV (Compléments alimentaires), Tox Info Suisse (Urgence 145), Anses (Huiles essentielles, 17.12.2024). Consultées le 29.12.2026.</p>`),
  "comparatif-variantes": page("Cleanse & Restore", "Comparer les deux variantes", "Deux alternatives, jamais à cumuler. Ne rien choisir est aussi possible.", `
<table><tr><th style="width:36mm"></th><th>Avec VMG+</th><th>Avec LLV</th></tr>
<tr><th>Socle</th><td>VMG+, un seul produit</td><td>Microplex VMz et Alpha CRS+, deux produits</td></tr>
<tr><th>Format du socle</th><td>Poudre en sachets, à mélanger à une boisson froide</td><td>Capsules végétales</td></tr>
<tr><th>Contenu du socle</th><td>Vitamines, minéraux, poudres végétales, enzymes, souches probiotiques, huiles essentielles</td><td>Microplex VMz : vitamines, minéraux, légumes verts, enzymes. Alpha CRS+ : extraits de plantes, quercétine, coenzyme Q10</td></tr>
<tr><th>Allergènes signalés pour le socle</th><td>Herbe d'orge, céleri</td><td>Microplex VMz : soja et gluten. Alpha CRS+ : voir l'étiquette</td></tr>
<tr><th>Situations à discuter d'abord</th><td>Anticoagulants, hypothyroïdie, traitement thyroïdien ou antidiabétique, troubles biliaires, allergie aux astéracées, grossesse, allaitement</td><td>Anticoagulants, antidépresseurs, compléments de calcium ou de zinc, thé vert, grossesse, allaitement</td></tr>
<tr><th>Produits communs</th><td colspan="2">EO Mega+ en gélules souples (poisson), PB Restore, TerraZyme (soja, lait, blé), RevitaZen+, GX Assist (gélatine), DDR Prime en gélules souples</td></tr>
<tr><th>Option végane</th><td colspan="2">Un pack LLV végane figure au catalogue Europe. La composition d'une routine complète végane n'a pas été vérifiée.</td></tr></table>
<div class="box"><p><b>État de cette fiche : à valider</b></p><p>Elle repose sur des documents européens du fabricant. L'étiquette du produit vendu en Suisse fait référence. Aucune quantité n'est indiquée ici : suivez l'étiquette et demandez conseil à un professionnel de santé.</p></div>
<h2>Mes questions avant de choisir</h2><ul><li>Ai-je envie d'un complément, ou seulement d'une routine ?</li><li>Un ingrédient me pose-t-il problème ?</li><li>Est-ce que je prends déjà des vitamines ou des minéraux ?</li><li>Qu'en pense mon pharmacien ou mon médecin ?</li></ul>
<p class="s" style="font-size:8.5pt">Sources doTERRA Europe : brochure FR 121126 (2026), catalogue 2026/2027, fiches VMG+ (010425), Microplex VMz (290623), Alpha CRS+ (280623), EO Mega+ (010425), TerraZyme (081124) et GX Assist (070126). Consultées le 29.12.2026.</p>`),
  "journal-30-jours": page("Cleanse & Restore", "Mon journal de 30 jours", "Mon jour 1 : ______ / ______ / ____________ &nbsp; Des suggestions d'observation, pas des consignes de prise. Un jour vide n'est pas un échec.",
    journal.phases.map((p, i) => `<div class="${i ? "pb" : ""}"><h2>${p.title} · jours ${p.from} à ${p.to}</h2><p>${p.text}</p><table><tr><th style="width:13mm">Jour</th><th style="width:58mm">Intention</th><th style="width:13mm">Fait</th><th>Ma note</th></tr>${journal.days.slice(p.from - 1, p.to).map((d) => `<tr style="height:${i ? 19.5 : 17}mm"><td><b>${d.day}</b></td><td>${d.action}</td><td></td><td></td></tr>`).join("")}</table></div>`).join("")),
  "bilan-depart-et-fin": page("Cleanse & Restore", "Bilan de départ et de fin", "Pour vous seul(e). Ce n'est pas un bilan de santé, et il n'y a pas de score. Évitez d'y noter des informations médicales.", `
<h2>Mon point de départ · date : ____________</h2>
${["Ce qui m'amène ici", "Ce que j'aimerais observer d'ici 30 jours", "Ce que je ne veux pas m'imposer", "Mon énergie au fil de la journée", "Mon sommeil et mes réveils", "Mon confort au quotidien", "Ce qui me pèse, ce qui me fait du bien"].map((q) => `<div class="q"><b>${q}</b>${lines(2)}</div>`).join("")}
<div class="pb"><h2>Au jour 30 · date : ____________</h2>
${["Mon énergie au fil de la journée", "Mon sommeil et mes réveils", "Mon confort au quotidien", "Ce qui n'a pas changé, ou ce qui m'a gêné", "Ce que j'ai appris sur moi", "Les deux ou trois habitudes que je garde"].map((q) => `<div class="q"><b>${q}</b>${lines(2)}</div>`).join("")}
<div class="box"><p>Un changement ressenti ne dit pas d'où il vient. « Pas de différence » est une réponse valable. Si un inconfort persiste, parlez-en à un médecin ou à un pharmacien.</p></div></div>`),
};
const browser = await chromium.launch();
for (const [name, html] of Object.entries(docs)) {
  const p = await browser.newPage();
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: path.join(root, "fichiers", `${name}.pdf`), preferCSSPageSize: true, printBackground: true, displayHeaderFooter: true, headerTemplate: "<span></span>",
    footerTemplate: `<div style="font:7pt sans-serif;color:#666;width:100%;padding:0 16mm;display:flex;justify-content:space-between"><span>${foot}</span><span class="pageNumber"></span></div>` });
}
await browser.close();
