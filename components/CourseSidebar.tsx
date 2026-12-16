import Link from "next/link";
import ProgressBar from "@/components/ProgressBar";
import type { Course } from "@/lib/courses";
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
  const total = course.chapters.reduce((n, c) => n + c.lessons.length, 0);
  const doneCount = course.chapters.flatMap((c) => c.lessons).filter((l) => done.has(l.slug)).length;
  return (
    <aside className="sidebar">
      <Link href="/" className="back-link">← Mes formations</Link>
      <h2 className="sidebar-title">{course.title}</h2>
      <ProgressBar done={doneCount} total={total} />
      <nav>
        {course.chapters.map((chapter, i) => {
          const chapterDone = chapter.lessons.filter((l) => done.has(l.slug)).length;
          return (
            <div key={chapter.title} className="chapter" style={{ "--accent": chapterColor(i) } as React.CSSProperties}>
              <div className="chapter-head">
                <span>{chapter.title}</span>
                <span className="chapter-count">{chapterDone} / {chapter.lessons.length}</span>
              </div>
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
                        <small>{lesson.type === "pdf" ? "Fiche PDF" : "Texte"}</small>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
