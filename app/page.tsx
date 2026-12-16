import Link from "next/link";
import Header from "@/components/Header";
import ProgressBar from "@/components/ProgressBar";
import { canAccessCourse } from "@/lib/access";
import { requireUser } from "@/lib/auth";
import { flatLessons, getCourses } from "@/lib/courses";
import { getCompletedLessons } from "@/lib/progress";

export default async function Home() {
  const user = await requireUser();
  const allowed = await Promise.all(getCourses().map(async (c) => ((await canAccessCourse(user, c.slug)) ? c : null)));
  const courses = await Promise.all(
    allowed.filter((c) => c !== null).map(async (course) => {
      const lessons = flatLessons(course);
      const done = await getCompletedLessons(course.slug);
      const next = lessons.find((l) => !done.has(l.slug)) ?? lessons[0];
      return { course, total: lessons.length, done: lessons.filter((l) => done.has(l.slug)).length, next };
    }),
  );

  return (
    <>
      <Header user={user} />
      <section className="hero">
        <p className="label">Programme RECONNECT</p>
        <h1>Vos formations</h1>
        <p className="hero-tagline">Choisir sa prochaine étape. Pas la subir.</p>
      </section>
      <main className="container">
        {courses.length === 0 && (
          <p className="notice">
            Aucune formation ne vous est encore ouverte. Alexandre vous donnera accès très bientôt.
          </p>
        )}
        <div className="course-grid">
          {courses.map(({ course, total, done, next }) => (
            <article key={course.slug} className="course-card">
              {course.cover && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={course.cover} alt="" className="course-cover" />
              )}
              <div className="course-card-body">
                <p className="label">{course.chapters.length} chapitres · {total} leçons</p>
                <h2>{course.title}</h2>
                <p className="muted">{course.subtitle}</p>
                <p>{course.description}</p>
                <ProgressBar done={done} total={total} />
                <div className="card-actions">
                  <Link className="cta" href={`/cours/${course.slug}/${next.slug}`}>
                    {done === 0 ? "Commencer" : done === total ? "Revoir" : "Continuer"}
                  </Link>
                  <Link className="secondary-link" href={`/cours/${course.slug}`}>Voir le programme</Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </main>
    </>
  );
}
