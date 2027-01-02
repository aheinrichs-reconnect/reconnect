import Link from "next/link";
import { notFound } from "next/navigation";
import { completeLesson } from "@/app/actions";
import CourseSidebar from "@/components/CourseSidebar";
import Header from "@/components/Header";
import { canAccessCourse } from "@/lib/access";
import { isAdmin, requireUser } from "@/lib/auth";
import { findLesson, getCourse, getLessonMarkdown, hideBlockedFiles } from "@/lib/courses";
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

  const { lesson, previous, next, last, index, total } = found;
  const done = await getCompletedLessons(course.slug);
  const admin = isAdmin(user);
  const markdown = lesson.type === "text" ? getLessonMarkdown(course.slug, lesson.slug) : "";
  const pending = Boolean(lesson.review?.blocking) && !admin;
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
            {admin && lesson.review && (
              <p className="review-note">
                <strong>
                  {lesson.review.blocking ? "Bloque la publication, masqué aux élèves" : "À compléter ou à confirmer"}
                </strong>
                {lesson.review.note} (Note visible par vous seul.)
              </p>
            )}
            {pending ? (
              <p className="notice">
                Cette leçon est en cours de validation. Vous pouvez continuer le parcours, elle sera ajoutée dès que
                son contenu aura été vérifié.
              </p>
            ) : lesson.type === "pdf" ? (
              <div className="pdf-lesson">
                <p>
                  Téléchargez la fiche, remplissez-la, et gardez-la à portée de main pour la suite du
                  programme.
                </p>
                <div className="pdf-actions">
                  <a className="cta" href={lesson.pdf} download>Télécharger la fiche</a>
                  <a className="secondary-link" href={lesson.pdf} target="_blank" rel="noopener">
                    Ouvrir dans un nouvel onglet
                  </a>
                </div>
                {lesson.preview?.length ? (
                  <div className="pdf-preview">
                    {lesson.preview.map((src, i) => (
                      <a key={src} href={lesson.pdf} target="_blank" rel="noopener">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={src} alt={`${lesson.title}, page ${i + 1}`} loading={i === 0 ? "eager" : "lazy"} />
                      </a>
                    ))}
                  </div>
                ) : (
                  <iframe src={lesson.pdf} title={lesson.title} className="pdf-frame" />
                )}
              </div>
            ) : (
              <div
                className="prose"
                dangerouslySetInnerHTML={{ __html: renderLesson(admin ? markdown : hideBlockedFiles(course, markdown)) }}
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
                {lesson.optional
                  ? next
                    ? "Annexe suivante"
                    : "Retour au sommaire"
                  : next && !last
                    ? "Terminer et continuer"
                    : "Terminer la formation"}
              </button>
            </form>
          </footer>
        </main>
      </div>
    </>
  );
}
