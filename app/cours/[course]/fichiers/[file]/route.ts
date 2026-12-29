import { canAccessCourse } from "@/lib/access";
import { getCurrentUser, isAdmin } from "@/lib/auth";
import { getCourse, readCourseFile } from "@/lib/courses";

/** Documents d'une formation : réservés aux élèves qui y ont accès, contrairement au dossier public/. */
export async function GET(_: Request, { params }: { params: Promise<{ course: string; file: string }> }) {
  const { course: slug, file: name } = await params;
  const user = await getCurrentUser();
  const course = getCourse(slug);
  const notFound = () => new Response("Document introuvable.", { status: 404 });
  if (!user || !course || !(await canAccessCourse(user, slug))) return notFound();
  if (course.files?.find((f) => f.name === name)?.blocking && !isAdmin(user)) return notFound();
  const content = readCourseFile(course, name);
  if (!content) return notFound();
  return new Response(new Uint8Array(content), {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `inline; filename="${name}"`,
      "cache-control": "private, no-store",
    },
  });
}
