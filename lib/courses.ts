import fs from "node:fs";
import path from "node:path";
import { expandProducts } from "./products";

/**
 * Point à valider avant publication, visible par l'admin seul.
 * blocking : le contenu de la leçon reste masqué aux élèves tant que « review » n'est pas retiré.
 */
export type Review = { blocking: boolean; note: string };

/** optional : leçon facultative, hors du calcul de progression et du bouton « Continuer ». */
export type Lesson = { review?: Review; optional?: boolean } & (
  | { slug: string; title: string; type: "text" }
  | { slug: string; title: string; type: "pdf"; pdf: string; preview?: string[] }
);

export type Chapter = { title: string; lessons: Lesson[] };

export type Course = {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  cover?: string;
  /** Statut tant que l'admin n'en a pas choisi un (published par défaut). */
  defaultStatus?: "published" | "preview" | "draft";
  /** Journal de 30 jours, décrit dans journal.json. */
  journal?: boolean;
  /** Formation complémentaire : lien affiché sur la page du programme, aux seules personnes qui y ont accès. */
  companion?: { course: string; text: string };
  /** Documents du dossier fichiers/, servis après contrôle de l'accès à la formation. */
  files?: { name: string; blocking: boolean }[];
  chapters: Chapter[];
};

const COURSES_DIR = path.join(process.cwd(), "content", "courses");

export function getCourses(): Course[] {
  if (!fs.existsSync(COURSES_DIR)) return [];
  return fs
    .readdirSync(COURSES_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => getCourse(d.name))
    .filter((c): c is Course => c !== null);
}

export function getCourse(slug: string): Course | null {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  const file = path.join(COURSES_DIR, slug, "course.json");
  if (!fs.existsSync(file)) return null;
  return JSON.parse(fs.readFileSync(file, "utf-8")) as Course;
}

export function flatLessons(course: Course) {
  return course.chapters.flatMap((chapter, chapterIndex) =>
    chapter.lessons.map((lesson) => ({ ...lesson, chapter, chapterIndex })),
  );
}

/** Leçons comptées dans la progression (toutes, sauf celles marquées « optional »). */
export function requiredLessons(course: Course) {
  return flatLessons(course).filter((l) => !l.optional);
}

/** Leçon à proposer pour reprendre la formation. */
export function resumeLesson(course: Course, done: Set<string>) {
  return requiredLessons(course).find((l) => !done.has(l.slug)) ?? flatLessons(course)[0];
}

export function findLesson(course: Course, lessonSlug: string) {
  const lessons = flatLessons(course);
  const index = lessons.findIndex((l) => l.slug === lessonSlug);
  if (index === -1) return null;
  return {
    lesson: lessons[index],
    previous: lessons[index - 1] ?? null,
    next: lessons[index + 1] ?? null,
    index,
    total: lessons.length,
    // Dernière leçon du parcours principal : la suite ne contient que du facultatif.
    last: !lessons[index].optional && lessons.slice(index + 1).every((l) => l.optional),
  };
}

export function getLessonMarkdown(courseSlug: string, lessonSlug: string): string {
  if (!/^[a-z0-9-]+$/.test(courseSlug) || !/^[a-z0-9-]+$/.test(lessonSlug)) return "";
  const file = path.join(COURSES_DIR, courseSlug, "lessons", `${lessonSlug}.md`);
  return fs.existsSync(file) ? expandProducts(courseSlug, fs.readFileSync(file, "utf-8")) : "";
}

/** Remplace les liens vers des documents non validés par une mention, pour ne pas proposer de lien mort. */
export function hideBlockedFiles(course: Course, markdown: string): string {
  return (course.files ?? [])
    .filter((f) => f.blocking)
    .reduce(
      (md, f) =>
        md.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (link, text, href) =>
          href.endsWith(`/fichiers/${f.name}`) ? `${text} : en cours de validation` : link,
        ),
      markdown,
    );
}

export type JournalConfig = {
  /** Premier jour proposé : "monday" pour le prochain lundi, sinon la date du jour. */
  start?: "monday";
  /** Texte d'introduction, sinon celui de Cleanse & Restore. */
  intro?: string;
  phases: { title: string; from: number; to: number; text: string }[];
  variants: string[];
  days: { day: number; action: string; lesson?: string; lessonTitle?: string }[];
};

export function getJournal(course: Course): JournalConfig | null {
  if (!course.journal) return null;
  return JSON.parse(fs.readFileSync(path.join(COURSES_DIR, course.slug, "journal.json"), "utf-8"));
}

/** Contenu d'un document déclaré dans course.json, ou null. */
export function readCourseFile(course: Course, name: string): Buffer | null {
  if (!course.files?.some((f) => f.name === name)) return null;
  const file = path.join(COURSES_DIR, course.slug, "fichiers", name);
  return fs.existsSync(file) ? fs.readFileSync(file) : null;
}
