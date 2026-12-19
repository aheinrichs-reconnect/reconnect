import fs from "node:fs";
import path from "node:path";

export type Lesson =
  | { slug: string; title: string; type: "text" }
  | { slug: string; title: string; type: "pdf"; pdf: string; preview?: string[] };

export type Chapter = { title: string; lessons: Lesson[] };

export type Course = {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  cover?: string;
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
  };
}

export function getLessonMarkdown(courseSlug: string, lessonSlug: string): string {
  if (!/^[a-z0-9-]+$/.test(courseSlug) || !/^[a-z0-9-]+$/.test(lessonSlug)) return "";
  const file = path.join(COURSES_DIR, courseSlug, "lessons", `${lessonSlug}.md`);
  return fs.existsSync(file) ? fs.readFileSync(file, "utf-8") : "";
}
