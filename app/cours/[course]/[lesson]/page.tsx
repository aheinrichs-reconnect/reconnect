import Link from "next/link";
import { notFound } from "next/navigation";
import { completeLesson } from "@/app/actions";
import CourseSidebar from "@/components/CourseSidebar";
import Header from "@/components/Header";
import { canAccessCourse } from "@/lib/access";
import { requireUser } from "@/lib/auth";
import { findLesson, getCourse, getLessonMarkdown } from "@/lib/courses";
import { renderLesson } from "@/lib/markdown";
import { getCompletedLessons } from "@/lib/progress";
import { chapterColor } from "@/lib/theme";

type Params = Promise<{ course: string; lesson: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { course: c, lesson: l } = await params;
  const course = getCourse(c);
  const found = course && findLesson(course, l);
  return { title: found ? found.lesson.title : "Leçon" };
}

export default async function LessonPage({ params }: { params: Params }) {
  const user = await requireUser();
  const { course: courseSlug, lesson: lessonSlug } = await params;
  const course = getCourse(courseSlug);
  const found = course && findLesson(course, lessonSlug);
  if (!course || !found) notFound();
  if (!(await canAccessCourse(user, course.slug))) notFound();

  const { lesson, previous, next, index, total } = found;
  const done = await getCompletedLessons(course.slug);
  const complete = completeLesson.bind(null, course.slug, lesson.slug);

  return (
    <>
      <Header user={user} />
      <div className="player">
        <CourseSidebar course={course} done={done} current={lesson.slug} />
        <main className="lesson">
          <div className="lesson-banner" style={{ "--accent": chapterColor(lesson.chapterIndex) } as React.CSSProperties}>
            <p className="label">
              {course.title} · {lesson.chapter.title}
            </p>
            <h1>{lesson.title}</h1>
            <p className="banner-sub">Leçon {index + 1} sur {total}</p>
          </div>

          <article className="lesson-body">
            {lesson.type === "pdf" ? (
              <div className="pdf-lesson">
                <p>
                  Téléchargez la fiche, remplissez-la, et gardez-la à portée de main pour la suite du
                  programme.
                </p>
                <a className="cta" href={lesson.pdf} download>Télécharger la fiche</a>
                <iframe src={lesson.pdf} title={lesson.title} className="pdf-frame" />
              </div>
            ) : (
              <div
                className="prose"
                dangerouslySetInnerHTML={{ __html: renderLesson(getLessonMarkdown(course.slug, lesson.slug)) }}
              />
            )}
          </article>

          <footer className="lesson-footer">
            {previous ? (
              <Link className="secondary-link" href={`/cours/${course.slug}/${previous.slug}`}>
                ← {previous.title}
              </Link>
            ) : (
              <span />
            )}
            <form action={complete}>
              <button className="cta" type="submit">
                {next ? "Terminer et continuer" : "Terminer la formation"}
              </button>
            </form>
          </footer>
        </main>
      </div>
    </>
  );
}
