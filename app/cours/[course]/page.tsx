import Link from "next/link";
import { notFound } from "next/navigation";
import CourseSidebar from "@/components/CourseSidebar";
import Header from "@/components/Header";
import { canAccessCourse } from "@/lib/access";
import { requireUser } from "@/lib/auth";
import { flatLessons, getCourse } from "@/lib/courses";
import { getCompletedLessons } from "@/lib/progress";

type Params = Promise<{ course: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const course = getCourse((await params).course);
  return { title: course?.title ?? "Formation" };
}

export default async function CoursePage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Promise<{ termine?: string }>;
}) {
  const user = await requireUser();
  const course = getCourse((await params).course);
  if (!course) notFound();
  if (!(await canAccessCourse(user, course.slug))) notFound();
  const { termine } = await searchParams;
  const done = await getCompletedLessons(course.slug);
  const lessons = flatLessons(course);
  const next = lessons.find((l) => !done.has(l.slug)) ?? lessons[0];

  return (
    <>
      <Header user={user} />
      <div className="player">
        <CourseSidebar course={course} done={done} />
        <main className="lesson">
          <div className="lesson-banner" style={{ "--accent": "#976A4E" } as React.CSSProperties}>
            <p className="label">Programme</p>
            <h1>{course.title}</h1>
            <p className="banner-sub">{course.subtitle}</p>
          </div>
          <div className="lesson-body">
            {termine && (
              <p className="notice">
                Vous avez terminé « {course.title} ». Vous pouvez revenir sur chaque leçon à tout moment.
              </p>
            )}
            <p>{course.description}</p>
            <ol className="outline">
              {course.chapters.map((chapter) => (
                <li key={chapter.title}>
                  <strong>{chapter.title}</strong>
                  <span className="muted"> · {chapter.lessons.map((l) => l.title).join(" · ")}</span>
                </li>
              ))}
            </ol>
            <Link className="cta" href={`/cours/${course.slug}/${next.slug}`}>
              {done.size === 0 ? "Commencer la formation" : "Reprendre"}
            </Link>
            {course.journal && (
              <p className="journal-link">
                <Link href={`/cours/${course.slug}/journal`}>Ouvrir le journal de 30 jours</Link>
              </p>
            )}
          </div>
        </main>
      </div>
    </>
  );
}
