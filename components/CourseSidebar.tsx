import Link from "next/link";
import ProgressBar from "@/components/ProgressBar";
import { requiredLessons, type Course } from "@/lib/courses";
import { chapterColor } from "@/lib/theme";

export default function CourseSidebar({
  course,
  done,
  current,
}: {
  course: Course;
  done: Set<string>;
  current?: string;
}) {
  const required = requiredLessons(course);
  const total = required.length;
  const doneCount = required.filter((l) => done.has(l.slug)).length;
  return (
    <aside className="sidebar">
      <Link href="/" className="back-link">← Mes formations</Link>
      <h2 className="sidebar-title">{course.title}</h2>
      <ProgressBar done={doneCount} total={total} />
      {course.journal && (
        <Link
          href={`/cours/${course.slug}/journal`}
          className={`lesson-link sidebar-journal${current === "journal" ? " active" : ""}`}
          aria-current={current === "journal" ? "page" : undefined}
        >
          Journal de 30 jours
        </Link>
      )}
      <nav>
        {course.chapters.map((chapter, i) => {
          const chapterDone = chapter.lessons.filter((l) => done.has(l.slug)).length;
          // Ouvert : le chapitre de la leçon en cours (ou le premier sur la page du programme).
          const open = current && current !== "journal" ? chapter.lessons.some((l) => l.slug === current) : i === 0;
          return (
            <details
              key={chapter.title}
              className="chapter"
              open={open}
              style={{ "--accent": chapterColor(i) } as React.CSSProperties}
            >
              <summary className="chapter-head">
                <span className="chapter-toggle" aria-hidden>›</span>
                <span className="chapter-name">{chapter.title}</span>
                <span className="chapter-count">{chapterDone} / {chapter.lessons.length}</span>
              </summary>
              <ul>
                {chapter.lessons.map((lesson) => (
                  <li key={lesson.slug}>
                    <Link
                      href={`/cours/${course.slug}/${lesson.slug}`}
                      className={`lesson-link${lesson.slug === current ? " active" : ""}`}
                      aria-current={lesson.slug === current ? "page" : undefined}
                    >
                      <span className={`check${done.has(lesson.slug) ? " done" : ""}`} aria-hidden>
                        {done.has(lesson.slug) ? "✓" : ""}
                      </span>
                      <span>
                        {lesson.title}
                        <small>
                          {lesson.type === "pdf" ? "Fiche PDF" : "Texte"}
                          {lesson.optional ? " · facultatif" : ""}
                        </small>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          );
        })}
      </nav>
    </aside>
  );
}
