import { notFound } from "next/navigation";
import CourseSidebar from "@/components/CourseSidebar";
import Header from "@/components/Header";
import { canAccessCourse } from "@/lib/access";
import { requireUser } from "@/lib/auth";
import { getCourse, getJournal } from "@/lib/courses";
import { getCompletedLessons } from "@/lib/progress";
import Journal from "./Journal";

export const metadata = { title: "Journal de 30 jours" };

export default async function JournalPage({ params }: { params: Promise<{ course: string }> }) {
  const user = await requireUser();
  const course = getCourse((await params).course);
  const journal = course && getJournal(course);
  if (!course || !journal) notFound();
  if (!(await canAccessCourse(user, course.slug))) notFound();

  return (
    <>
      <Header user={user} />
      <div className="player">
        <CourseSidebar course={course} done={await getCompletedLessons(course.slug)} current="journal" />
        <main className="lesson">
          <div className="lesson-banner" style={{ "--accent": "#6e8d82" } as React.CSSProperties}>
            <p className="label">{course.title}</p>
            <h1>Journal de 30 jours</h1>
            <p className="banner-sub">Facultatif, à partir de la date que vous choisissez</p>
          </div>
          <div className="lesson-body">
            <p>
              {journal.intro ??
                "Une petite intention par jour, pour observer vos habitudes. Ce ne sont pas des consignes de prise de produits, et un jour sans note n'est pas un échec."}
            </p>
            <Journal courseSlug={course.slug} storageKey={`reconnect:journal:${course.slug}:${user.id}`} config={journal} />
          </div>
        </main>
      </div>
    </>
  );
}
