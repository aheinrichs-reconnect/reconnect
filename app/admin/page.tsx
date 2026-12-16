import { redirect } from "next/navigation";
import { removeStudent } from "@/app/actions";
import Header from "@/components/Header";
import { isAdmin, requireUser } from "@/lib/auth";
import { getCourses } from "@/lib/courses";
import { isDemoMode } from "@/lib/supabase/config";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import InviteForm from "./InviteForm";
import StudentCoursesForm from "./StudentCoursesForm";

export const metadata = { title: "Élèves" };

export default async function AdminPage() {
  const user = await requireUser();
  if (!isAdmin(user)) redirect("/");

  const students = isDemoMode
    ? []
    : ((await createSupabaseAdmin().auth.admin.listUsers({ perPage: 1000 })).data?.users ?? []);
  const courses = getCourses().map((c) => ({ slug: c.slug, title: c.title }));
  const access = new Map<string, Set<string>>();
  let accessTableMissing = false;
  if (!isDemoMode) {
    const { data, error } = await createSupabaseAdmin().from("course_access").select("user_id, course_slug");
    accessTableMissing = !!error;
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
        <p className="muted">
          Invitez un élève par e-mail : il reçoit un lien pour se connecter et n&apos;accède qu&apos;aux formations cochées.
        </p>
        <InviteForm courses={courses} />
        {accessTableMissing && (
          <p className="alert">
            La table course_access n&apos;existe pas encore dans Supabase : les formations cochées ne peuvent pas être
            enregistrées. Exécutez le SQL dans Supabase (SQL Editor), puis rechargez cette page.
          </p>
        )}
        {isDemoMode ? (
          <p className="notice">Mode démo : la liste des élèves apparaîtra une fois Supabase configuré.</p>
        ) : (
          <table className="students">
            <thead>
              <tr>
                <th>E-mail</th>
                <th>Invité le</th>
                <th>Dernière connexion</th>
                <th>Formations</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id}>
                  <td>{s.email}</td>
                  <td>{new Date(s.created_at).toLocaleDateString("fr-CH")}</td>
                  <td>{s.last_sign_in_at ? new Date(s.last_sign_in_at).toLocaleDateString("fr-CH") : "Jamais"}</td>
                  <td>
                    {s.id === user.id ? (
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
                    {s.id !== user.id && (
                      <form action={removeStudent}>
                        <input type="hidden" name="id" value={s.id} />
                        <button className="link-button danger" type="submit">Retirer l&apos;accès</button>
                      </form>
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
