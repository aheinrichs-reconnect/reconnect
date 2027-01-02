import { redirect } from "next/navigation";
import Header from "@/components/Header";
import { isAdmin, isAdminEmail, requireUser } from "@/lib/auth";
import { getCourses } from "@/lib/courses";
import { isDemoMode } from "@/lib/supabase/config";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import InviteForm from "./InviteForm";
import StudentCoursesForm from "./StudentCoursesForm";
import CourseStatusForm from "./CourseStatusForm";
import TestEmailButton from "./TestEmailButton";
import StudentNameForm from "./StudentNameForm";
import DeleteStudentButton from "./DeleteStudentButton";
import { COURSE_STATUSES, getCourseStatuses } from "@/lib/access";

export const metadata = { title: "Élèves" };

export default async function AdminPage() {
  const user = await requireUser();
  if (!isAdmin(user)) redirect("/");

  const students = isDemoMode
    ? []
    : ((await createSupabaseAdmin().auth.admin.listUsers({ perPage: 1000 })).data?.users ?? []);
  const courses = getCourses().map((c) => ({ slug: c.slug, title: c.title }));
  const access = new Map<string, Set<string>>();
  const statuses = await getCourseStatuses();
  const requests = isDemoMode
    ? []
    : ((
        await createSupabaseAdmin()
          .from("course_interest")
          .select("id, email, course_slug, message, created_at")
          .order("created_at", { ascending: false })
          .limit(50)
      ).data ?? []);
  let accessError = "";
  if (!isDemoMode) {
    const { data, error } = await createSupabaseAdmin().from("course_access").select("user_id, course_slug");
    accessError = error?.message ?? "";
    for (const row of data ?? []) {
      if (!access.has(row.user_id)) access.set(row.user_id, new Set());
      access.get(row.user_id)!.add(row.course_slug);
    }
  }

  return (
    <>
      <Header user={user} />
      <main className="container narrow">
        <p className="label">Administration</p>
        <h1>Élèves</h1>
        <h2 className="admin-section">Formations</h2>
        <p className="muted">
          Publié : visible et accessible aux élèves qui y ont accès. Preview : visible par tous les élèves, sans
          accès. Draft : visible uniquement par vous.
        </p>
        <table className="students">
          <tbody>
            {courses.map((c) => (
              <tr key={c.slug}>
                <td>{c.title}</td>
                <td>
                  <CourseStatusForm
                    key={statuses.get(c.slug)}
                    slug={c.slug}
                    status={statuses.get(c.slug) ?? "published"}
                    options={COURSE_STATUSES}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <h2 className="admin-section">Demandes d&apos;information</h2>
        <TestEmailButton />
        {requests.length === 0 ? (
          <p className="muted">Aucune demande pour l&apos;instant.</p>
        ) : (
          <table className="students">
            <thead>
              <tr>
                <th>Date</th>
                <th>Élève</th>
                <th>Formation</th>
                <th>Message</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((r) => (
                <tr key={r.id}>
                  <td>{new Date(r.created_at).toLocaleDateString("fr-CH")}</td>
                  <td><a href={`mailto:${r.email}`}>{r.email}</a></td>
                  <td>{courses.find((c) => c.slug === r.course_slug)?.title ?? r.course_slug}</td>
                  <td className="request-message">{r.message || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <h2 className="admin-section">Inviter un élève</h2>
        <p className="muted">
          Invitez un élève par e-mail : il reçoit un lien pour se connecter et n&apos;accède qu&apos;aux formations cochées.
        </p>
        <InviteForm courses={courses} />
        {accessError && (
          <p className="alert">Lecture des accès impossible (Supabase) : {accessError}</p>
        )}
        {isDemoMode ? (
          <p className="notice">Mode démo : la liste des élèves apparaîtra une fois Supabase configuré.</p>
        ) : (
          <table className="students">
            <thead>
              <tr>
                <th>Élève</th>
                <th>Invité le</th>
                <th>Dernière connexion</th>
                <th>Formations</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id}>
                  <td>
                    <StudentNameForm
                      id={s.id}
                      firstName={String(s.user_metadata?.first_name ?? "")}
                      lastName={String(s.user_metadata?.last_name ?? "")}
                    />
                    {s.email}
                  </td>
                  <td>{new Date(s.created_at).toLocaleDateString("fr-CH")}</td>
                  <td>{s.last_sign_in_at ? new Date(s.last_sign_in_at).toLocaleDateString("fr-CH") : "Jamais"}</td>
                  <td>
                    {isAdminEmail(s.email) ? (
                      <span className="muted">Toutes (admin)</span>
                    ) : (
                      <StudentCoursesForm
                        key={[...(access.get(s.id) ?? [])].sort().join(",")}
                        id={s.id}
                        courses={courses}
                        granted={[...(access.get(s.id) ?? [])]}
                      />
                    )}
                  </td>
                  <td>
                    {!isAdminEmail(s.email) && (
                      <DeleteStudentButton
                        id={s.id}
                        email={s.email ?? ""}
                        name={[s.user_metadata?.first_name, s.user_metadata?.last_name].filter(Boolean).join(" ")}
                      />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </main>
    </>
  );
}
