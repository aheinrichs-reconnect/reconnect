/** Couleurs de la charte RECONNECT, attribuées aux chapitres à tour de rôle. */
const CHAPTER_COLORS = ["#976A4E", "#6e8d82", "#C4704A", "#D4A017"];

export function chapterColor(index: number): string {
  return CHAPTER_COLORS[index % CHAPTER_COLORS.length];
}
