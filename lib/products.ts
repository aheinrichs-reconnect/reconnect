import fs from "node:fs";
import path from "node:path";

type Source = { titre: string; url?: string; version: string; consulte?: string };
type Product = {
  nom: string;
  photo?: string;
  categorie: string;
  format: string;
  composition: string;
  precautions: string[];
  limites: string;
  inconnu: string;
  marche: string;
  statut: "verifie" | "a-valider";
  validePar: string;
  maj: string;
  sources: Source[];
};

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * Remplace chaque ligne « :::produit <id> » par la fiche décrite dans produits.json.
 * Les fiches sont centralisées : une évolution du catalogue se corrige à un seul endroit.
 */
export function expandProducts(courseSlug: string, source: string): string {
  if (!source.includes(":::produit ")) return source;
  const file = path.join(process.cwd(), "content", "courses", courseSlug, "produits.json");
  const products = JSON.parse(fs.readFileSync(file, "utf-8")) as Record<string, Product>;
  return source.replace(/^:::produit ([a-z0-9-]+)[ \t]*$/gm, (_, id: string) => {
    const p = products[id];
    if (!p) throw new Error(`Fiche produit inconnue : ${id}`);
    return renderProduct(p);
  });
}

// Sans ligne vide : le Markdown garde ainsi le bloc HTML intact.
function renderProduct(p: Product): string {
  const verified = p.statut === "verifie";
  const sources = p.sources
    .map((s) => {
      const title = s.url
        ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.titre)}</a>`
        : esc(s.titre);
      return `<li>${title}, version ${esc(s.version)}${s.consulte ? ` (consulté le ${esc(s.consulte)})` : ""}</li>`;
    })
    .join("");
  return [
    `<section class="product-card">`,
    `<div class="product-head"><h4>${esc(p.nom)}</h4><span class="product-status ${p.statut}">${verified ? "Vérifié" : "À valider"}</span></div>`,
    `<p class="muted">${esc(p.categorie)}</p>`,
    p.photo ? `<img class="product-photo" src="${esc(p.photo)}" alt="${esc(p.nom)}">` : "",
    `<dl>`,
    `<dt>Format</dt><dd>${esc(p.format)}</dd>`,
    `<dt>Composition</dt><dd>${esc(p.composition)}</dd>`,
    `<dt>Précautions</dt><dd><ul>${p.precautions.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></dd>`,
    `<dt>Limites des preuves</dt><dd>${esc(p.limites)}</dd>`,
    p.inconnu ? `<dt>À confirmer</dt><dd>${esc(p.inconnu)}</dd>` : "",
    `<dt>Marché</dt><dd>${esc(p.marche)}</dd>`,
    `</dl>`,
    `<details><summary>Sources et versions</summary><ul>${sources}</ul>`,
    `<p>Fiche mise à jour le ${esc(p.maj.split("-").reverse().join("."))}.${p.validePar ? ` Validée par ${esc(p.validePar)}.` : ""}</p></details>`,
    `</section>`,
  ]
    .filter(Boolean)
    .join("\n");
}
