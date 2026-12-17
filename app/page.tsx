import Link from "next/link";
import Header from "@/components/Header";
import InterestButton from "@/components/InterestButton";
import ProgressBar from "@/components/ProgressBar";
import { COURSE_STATUSES, getAllowedCourseSlugs, getCourseStatuses } from "@/lib/access";
import { isAdmin, requireUser } from "@/lib/auth";
import { flatLessons, getCourses } from "@/lib/courses";
import { getCompletedLessons } from "@/lib/progress";

export default async function Home() {
  const user = await requireUser();
  const admin = isAdmin(user);
  const statuses = await getCourseStatuses();
  const allowed = await getAllowedCourseSlugs(user);
  // Élève : formations ouvertes + formations en preview (visibles, non accessibles).
  // Admin : tout, avec le statut affiché.
  const visible = getCourses().filter(
    (c) => admin || allowed.has(c.slug) || statuses.get(c.slug) === "preview",
  );
  const courses = await Promise.all(
    visible.map(async (course) => {
      const lessons = flatLessons(course);
      const done = await getCompletedLessons(course.slug);
      const next = lessons.find((l) => !done.has(l.slug)) ?? lessons[0];
      return {
        course,
        total: lessons.length,
        done: lessons.filter((l) => done.has(l.slug)).length,
        next,
        status: statuses.get(course.slug) ?? "published",
        open: allowed.has(course.slug),
      };
    }),
  );

  return (
    <>
      <Header user={user} />
      <section className="hero">
        <p className="label">Programme RECONNECT</p>
        <h1>{user.firstName ? `Bonjour ${user.firstName}` : "Vos formations"}</h1>
        <p className="hero-tagline">Choisir sa prochaine étape. Pas la subir.</p>
      </section>
      <main className="container">
        {courses.filter((c) => c.open).length === 0 && !admin && (
          <p className="notice">
            Aucune formation ne vous est encore ouverte. Alexandre vous donnera accès très bientôt.
          </p>
        )}
        <div className="course-grid">
          {courses.map(({ course, total, done, next, status, open }) => (
            <article key={course.slug} className={`course-card${open ? "" : " locked"}`}>
              {(status === "preview" || (admin && status === "draft")) && (
                <span className={`cover-badge ${status}`}>
                  {COURSE_STATUSES.find((s) => s.value === status)?.label}
                </span>
              )}
              {course.cover && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={course.cover} alt="" className="course-cover" />
              )}
              <div className="course-card-body">
                <p className="label">
                  {course.chapters.length} chapitres · {total} leçons
                </p>
                <h2>{course.title}</h2>
                <p className="muted">{course.subtitle}</p>
                <p>{course.description}</p>
                {open ? (
                  <>
                <ProgressBar done={done} total={total} />
                <div className="card-actions">
                  <Link className="cta" href={`/cours/${course.slug}/${next.slug}`}>
                    {done === 0 ? "Commencer" : done === total ? "Revoir" : "Continuer"}
                  </Link>
                  <Link className="secondary-link" href={`/cours/${course.slug}`}>Voir le programme</Link>
                </div>
                  </>
                ) : (
                  <InterestButton slug={course.slug} title={course.title} />
                )}
              </div>
            </article>
          ))}
        </div>
      </main>
    </>
  );
}
