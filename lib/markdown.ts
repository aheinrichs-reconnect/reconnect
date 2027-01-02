import { marked } from "marked";

/**
 * Markdown des leçons, avec deux blocs en plus :
 *
 * :::split          texte à gauche, image à droite
 * ...texte...
 * :::image
 * ![](image.png)
 * :::
 *
 * :::row            images côte à côte
 * ![](a.png) ![](b.png)
 * :::
 *
 * :::histoire Titre  encart « Une histoire pour changer de regard »
 * ...récit, lien, question...
 * :::
 *
 * :::pratique        encart « Ma pratique de la semaine » (titre facultatif)
 * ...
 * :::
 */
const ENCARTS: Record<string, string> = {
  histoire: "Une histoire pour changer de regard",
  pratique: "Ma pratique de la semaine",
};

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function renderLesson(source: string): string {
  const lines = source.split("\n");
  const out: string[] = [];
  let buffer: string[] = [];

  const flush = () => {
    if (buffer.length) out.push(md(buffer.join("\n")));
    buffer = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line === ":::split") {
      flush();
      const text: string[] = [];
      const media: string[] = [];
      let target = text;
      for (i++; i < lines.length && lines[i].trim() !== ":::"; i++) {
        if (lines[i].trim() === ":::image") target = media;
        else target.push(lines[i]);
      }
      out.push(
        `<div class="split"><div class="split-text">${md(text.join("\n"))}</div>` +
          `<div class="split-media">${md(media.join("\n"))}</div></div>`,
      );
    } else if (line === ":::row") {
      flush();
      const inner: string[] = [];
      for (i++; i < lines.length && lines[i].trim() !== ":::"; i++) inner.push(lines[i]);
      const images = inner.join(" ").match(/!\[[^\]]*\]\([^)]+\)/g) ?? [];
      out.push(`<div class="image-row">${images.map((img) => md(img)).join("")}</div>`);
    } else if (/^:::(histoire|pratique)(\s|$)/.test(line)) {
      flush();
      const kind = line.slice(3).split(/\s/)[0];
      const heading = line.slice(3 + kind.length).trim();
      const inner: string[] = [];
      for (i++; i < lines.length && lines[i].trim() !== ":::"; i++) inner.push(lines[i]);
      out.push(
        `<aside class="encart encart-${kind}"><p class="encart-label">${ENCARTS[kind]}</p>` +
          (heading ? `<h4>${escapeHtml(heading)}</h4>` : "") +
          `${md(inner.join("\n"))}</aside>`,
      );
    } else {
      buffer.push(lines[i]);
    }
  }
  flush();
  return out.join("\n");
}

function md(text: string): string {
  return (marked.parse(text, { async: false }) as string).replace(
    /<img /g,
    '<img loading="lazy" ',
  );
}
