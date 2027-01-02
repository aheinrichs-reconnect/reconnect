// Génère les fiches PDF du Challenge Hiver (nécessite Playwright + Chromium).
// Usage : node scripts/challenge-hiver-pdfs.mjs [dossier contenant Anton-Regular.ttf et Poppins-*.ttf]
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
const { chromium } = createRequire(import.meta.url)("playwright");
const out = path.join(import.meta.dirname, "..", "content", "courses", "challenge-hiver", "fichiers");
const fonts = process.argv[2];
const face = (name, weight, file) =>
  `@font-face{font-family:${name};font-weight:${weight};src:url(data:font/ttf;base64,${fs.readFileSync(path.join(fonts, file)).toString("base64")})}`;
const css = `${fonts ? face("Anton", 400, "Anton-Regular.ttf") + face("Poppins", 400, "Poppins-Regular.ttf") + face("Poppins", 600, "Poppins-SemiBold.ttf") : ""}
@page{size:A4;margin:16mm 16mm 18mm}*{box-sizing:border-box}
body{font:400 10.5pt/1.55 Poppins,sans-serif;color:#1c1108;margin:0}
h1{font:400 27pt/1.15 Anton,sans-serif;margin:0 0 2mm}h2{font:600 13pt/1.3 Poppins,sans-serif;color:#976A4E;margin:7mm 0 2mm;break-after:avoid}
.k{font-size:8.5pt;font-weight:600;color:#976A4E;margin:0 0 1mm}.s{margin:0 0 5mm;color:#555}p{margin:0 0 2.5mm}
table{width:100%;border-collapse:collapse;font-size:9.5pt;margin-bottom:5mm}th,td{border:1px solid #d9cabd;padding:2mm 3mm;text-align:left;vertical-align:top}th{background:#ede6df;font-weight:600}tr{break-inside:avoid}
.line{border-bottom:1px solid #b9a698;height:8.5mm}.q{break-inside:avoid;margin-bottom:4mm}.pb{break-before:page}
.box{border:1px solid #d9cabd;border-left:4px solid #C4704A;padding:4mm 5mm;margin:5mm 0;break-inside:avoid}.box p:last-child{margin:0}
.two{display:grid;grid-template-columns:1fr 1fr;gap:6mm}.card{border:1px solid #d9cabd;border-top:4px solid var(--c);padding:4mm 5mm;min-height:72mm}.card b{font-size:13pt}
ul{margin:0 0 3mm;padding:0;list-style:none}li{margin-bottom:1.5mm}li::before{content:"";display:inline-block;width:3.2mm;height:3.2mm;border:1px solid #976A4E;margin-right:2.5mm;vertical-align:-.4mm}`;
const page = (t, s, body) => `<!doctype html><html lang="fr"><meta charset="utf-8"><title>${t}</title><style>${css}</style><p class="k">ESONOVA · Challenge Hiver</p><h1>${t}</h1><p class="s">${s}</p>${body}`;
const q = (t, n = 2) => `<div class="q"><b>${t}</b>${'<div class="line"></div>'.repeat(n)}</div>`;
const list = (items) => `<ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul>`;
const rows = (labels, cols, h) => labels.map((l) => `<tr style="height:${h}mm"><th>${l}</th>${"<td></td>".repeat(cols)}</tr>`).join("");
const box = (t) => `<div class="box"><p>${t}</p></div>`;
const themes = ["Énergie au fil de la journée", "Présence : quand suis-je vraiment là ?", "Relation aux repas", "Mouvement ordinaire", "Récupération et réveils", "Autonomie : sais-je quoi faire quand ça se dérègle ?"];

// Le cercle de la vie et ses explications sont repris tels quels de la leçon « Mon point de départ ».
const depart = fs.readFileSync(path.join(out, "..", "lessons", "mon-point-de-depart.md"), "utf8");
const cercle = depart.match(/<svg[\s\S]*?<\/svg>/)[0];
const domaines = [...depart.matchAll(/^\| \*\*(.+?)\*\* \| (.+?) \|$/gm)].map(([, nom, texte]) => `<tr><th style="width:44mm">${nom}</th><td>${texte}</td></tr>`).join("");
const colonnes = (items, h) => `<table><tr>${items.map(([t, s]) => `<th style="width:${100 / items.length}%">${t}<br><span style="font-weight:400">${s}</span></th>`).join("")}</tr><tr style="height:${h}mm">${"<td></td>".repeat(items.length)}</tr></table>`;

const docs = {
  "carnet-de-route": page("Mon carnet de route", "30 jours, à partir d'un lundi. Pour vous seul(e) : ni poids, ni information médicale, ni comparaison.", `
<h2>Mon point de départ</h2>${themes.map((t) => q(t)).join("")}
<div class="pb"><h2 style="margin-top:0">Mon cercle de la vie</h2><p>Pour chaque domaine, une note de 1 à 10 selon vos attentes et vos valeurs. Une première couleur aujourd'hui, une autre au jour 29.</p><div style="width:150mm;margin:0 auto 6mm">${cercle}</div>${q("Que me dit ce cercle ? Quels domaines sont alignés avec mes valeurs ?")}${q("À quel domaine aimerais-je accorder plus d'attention pendant ces 30 jours ?", 1)}</div>
<div class="pb"><h2 style="margin-top:0">Les huit domaines, en quelques mots</h2><table>${domaines}</table>
<h2>Mon bilan énergétique, au jour 7</h2>${colonnes([["Ce qui m'a donné de l'énergie", "Personnes, activités, repos"], ["Ce qui en a consommé", "Situations, habitudes, pensées"]], 45)}${q("Un petit changement pour la préserver", 1)}</div>
<div class="pb"><h2 style="margin-top:0">Mon intention</h2>${q("Pendant ces 30 jours, j'aimerais…")}${q("Je lirai ma leçon…", 1)}${q("Les jours où tout déborde, je ferai seulement…", 1)}
<h2>Ce que je souhaite préserver</h2>${q("Dans ma vie personnelle, je tiens à…")}${q("Ce qui m'indiquera que j'en fais trop", 1)}
<h2>Ce qui me fait déjà du bien, et que je garde</h2>${'<div class="line"></div>'.repeat(2)}
<h2>Ce qui ne changera pas pendant ces 30 jours</h2>${'<div class="line"></div>'.repeat(2)}
${box("Un jour manqué ne se compense pas. Reprenez au jour en cours.")}</div>
${[["Semaine 1 · Observer", "Ce que j'ai découvert"], ["Semaine 2 · Réguler", "Ce qui m'a aidé(e) à revenir à l'équilibre"], ["Semaine 3 · Consolider", "Une situation difficile, et ce que je prévois"], ["Semaine 4 · Pérenniser", "Le plan que je teste le mois prochain"]].map(([t, a], i) => `<div class="${i % 2 ? "" : "pb"}"><h2 ${i % 2 ? "" : 'style="margin-top:0"'}>${t}</h2>${q(a)}${q("Facile :", 1)}${q("Difficile :", 1)}${q("Le geste que je garde :", 1)}${q("Notes libres", 3)}</div>`).join("")}
<div class="pb"><h2 style="margin-top:0">Mon bilan des 30 jours</h2><table><tr><th style="width:48mm"></th><th>Au départ</th><th>Aujourd'hui</th></tr>${rows(themes, 2, 21)}</table>${q("Ce qui n'a pas changé", 1)}${q("Ce dont je suis fier ou fière, et que personne n'a forcément remarqué", 1)}${colonnes([["Continuer", "Ce qui fonctionne déjà"], ["Arrêter", "Ce qui ne me sert plus"], ["Commencer", "Ce que j'aimerais introduire"]], 22)}</div>
<div class="pb"><h2 style="margin-top:0">Mon plan pour les 30 prochains jours</h2><table><tr><th style="width:28mm"></th><th>L'habitude</th><th>Après quoi ?</th><th>Version minimale</th></tr>${rows(["1", "2", "3, si j'en ai envie"], 3, 22)}</table>
<h2>Mon système de soutien</h2>${colonnes([["Les personnes", "Qui peut m'encourager ?"], ["Les apprentissages", "Que mieux connaître ?"], ["Mon environnement", "Que simplifier ?"], ["Mes habitudes", "Laquelle aide les autres ?"]], 28)}${q("Si j'arrête pendant dix jours, je reprends par…")}${q("Je regarde où j'en suis le…", 1)}
${box("L'essentiel n'est pas de ne jamais s'arrêter. C'est de savoir revenir.")}</div>`),
  "mes-menus": page("Mes menus", "Pour les jours 16 et 23. Des idées à combiner, sans grammage ni aliment interdit.", `
<h2>Ce que nous aimons à la maison</h2>${'<div class="line"></div>'.repeat(3)}
<h2>Mes bases à combiner</h2><table><tr><th>Légumes et fruits</th><th>Féculents</th><th>Protéines</th><th>Bonnes graisses, saveurs</th></tr>
<tr><td>Courge, chou, poireau, carotte, betterave, pomme, agrumes</td><td>Pain, pommes de terre, riz, pâtes, orge, polenta</td><td>Lentilles, pois chiches, œufs, tofu, poisson, volaille, viande, fromage</td><td>Huile de colza ou d'olive, noix, graines, herbes, épices</td></tr><tr style="height:52mm"><td></td><td></td><td></td><td></td></tr></table>
<h2>Mes deux filets pour les imprévus</h2>${q("Mon repas de placard", 1)}${q("Ma solution quand je ne cuisine pas", 1)}
<div class="pb"><h2 style="margin-top:0">Trois jours, avec un repas laissé libre</h2><table><tr><th style="width:26mm"></th><th>Matin</th><th>Midi</th><th>Soir</th><th>Si j'ai faim entre-deux</th></tr>${rows(["Jour 1", "Jour 2", "Jour 3"], 4, 29)}</table>
<h2>Ma liste de courses, après un tour des placards</h2><table><tr><th>Frais</th><th>Épicerie</th><th>Surgelés, autres</th></tr><tr style="height:74mm"><td></td><td></td><td></td></tr></table>
${box("Adaptez les quantités à votre faim et à votre activité. Besoin particulier, allergie ou maladie : demandez conseil à un professionnel de santé.")}</div>`),
  "mon-mouvement": page("Mon mouvement", "Pour les jours 10 et 24. Ni pas, ni minutes, ni intensité à atteindre.", `
<h2>Mes occasions quotidiennes</h2><p>Cochez deux ou trois idées qui vous conviennent, pas davantage.</p><div class="two">${list(["Me lever après un appel", "Téléphoner debout", "Mobiliser épaules et dos, assis ou debout", "Aller voir un collègue", "Marcher pendant une réunion"])}${list(["Descendre un arrêt plus tôt", "Prendre l'escalier, si cela me convient", "Danser sur une chanson", "Faire le tour du quartier", "Autre : ______________________"])}</div>
<h2>Mes déclencheurs</h2><table><tr><th>Quand…</th><th>Alors…</th><th>Version minimale</th></tr><tr><td>je raccroche le téléphone</td><td>je me lève et j'étire les bras</td><td>je fais un cercle d'épaules</td></tr>${"<tr style='height:15mm'><td></td><td></td><td></td></tr>".repeat(3)}</table>
${box("Douleur, vertige, essoufflement inhabituel : arrêtez-vous. Douleur dans la poitrine, difficulté à respirer ou malaise : appelez le 144.")}
<div class="pb"><h2 style="margin-top:0">Ma semaine</h2><p>Une seule ligne remplie suffit. Prévoyez aussi le repos.</p><table><tr><th style="width:26mm"></th><th>Ce que j'ai envie de faire</th><th>Version courte</th><th>Avec qui ?</th></tr>${rows(["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"], 3, 17)}</table>
<h2>Trois formes complémentaires</h2><table><tr><th>Endurance</th><th>Renforcement</th><th>Mobilité</th></tr><tr><td>Marche rapide, vélo, natation, danse</td><td>Se lever d'une chaise, porter, pousser contre un mur</td><td>Rotations, étirements doux, yoga accessible</td></tr></table>${q("Celle qui me manque, et comment l'essayer en douceur")}</div>`),
  "ma-carte-des-quatre-piliers": page("Ma carte des quatre piliers", "Pour les jours 5 et 26. Partez d'une vraie journée, puis tracez des flèches entre les cases.", `
<div class="two">${[["Mental", "Présence, pensées, tension", "#976A4E"], ["Nutrition", "Repas, faim, plaisir", "#6e8d82"], ["Mouvement", "Gestes, pauses, temps assis", "#C4704A"], ["Sommeil et récupération", "Réveil, repos, soirée", "#D4A017"]].map(([t, d, c]) => `<div class="card" style="--c:${c}"><b>${t}</b><p class="s">${d}</p></div>`).join("")}</div>
<h2>Mon levier le plus accessible</h2><p>« Quand je ____________________________, le reste est plus facile. »</p>
<div class="pb"><h2 style="margin-top:0">Ma page de prévention</h2>${q("Mes habitudes socles, deux suffisent")}${q("Mes signaux d'alerte, ceux qui me disent de ralentir")}${q("Mon geste quand la tension monte, moins de deux minutes", 1)}${q("Une personne à appeler, un lieu, une activité")}
<table><tr><th style="width:52mm">Mon médecin</th><td></td></tr><tr><th>Ma pharmacie</th><td></td></tr><tr><th>Un autre professionnel de confiance</th><td></td></tr><tr><th>Un rendez-vous que je repousse</th><td></td></tr></table>
<div class="box"><p><b>Demander un avis fait partie du plan</b></p><p>Symptôme nouveau, intense ou qui dure, moral bas, angoisse, fatigue persistante, doute : parlez-en à un professionnel de santé.</p><p><b>144</b> urgence médicale · <b>143</b> La Main Tendue, 24 h sur 24 · <b>145</b> Tox Info Suisse</p></div></div>`),
};
const browser = await chromium.launch();
for (const [name, html] of Object.entries(docs)) {
  const p = await browser.newPage();
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: path.join(out, `${name}.pdf`), preferCSSPageSize: true, printBackground: true, displayHeaderFooter: true, headerTemplate: "<span></span>",
    footerTemplate: `<div style="font:7pt sans-serif;color:#666;width:100%;padding:0 16mm;display:flex;justify-content:space-between"><span>ESONOVA · Challenge Hiver · version 1</span><span class="pageNumber"></span></div>` });
}
await browser.close();
