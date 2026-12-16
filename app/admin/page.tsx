import { redirect } from "next/navigation";
import { removeStudent } from "@/app/actions";
import Header from "@/components/Header";
import { isAdmin, requireUser } from "@/lib/auth";
import { isDemoMode } from "@/lib/supabase/config";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import InviteForm from "./InviteForm";

export const metadata = { title: "Élèves" };

export default async function AdminPage() {
  const user = await requireUser();
  if (!isAdmin(user)) redirect("/");

  const students = isDemoMode
    ? []
    : ((await createSupabaseAdmin().auth.admin.listUsers({ perPage: 1000 })).data?.users ?? []);

  return (
    <>
      <Header user={user} />
      <main className="container narrow">
        <p className="label">Administration</p>
        <h1>Élèves</h1>
        <p className="muted">
          Invitez un élève par e-mail : il reçoit un lien pour se connecter et accède à toutes les formations.
        </p>
        <InviteForm />
        {isDemoMode ? (
          <p className="notice">Mode démo : la liste des élèves apparaîtra une fois Supabase configuré.</p>
        ) : (
          <table className="students">
            <thead>
              <tr>
                <th>E-mail</th>
                <th>Invité le</th>
                <th>Dernière connexion</th>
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
