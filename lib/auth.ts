import { redirect } from "next/navigation";
import { isDemoMode } from "./supabase/config";
import { createSupabaseServer } from "./supabase/server";

export type CurrentUser = { id: string; email: string; firstName: string; lastName: string; demo: boolean };

/** Prénom + nom, ou l'e-mail à défaut. */
export function displayName(user: CurrentUser): string {
  return [user.firstName, user.lastName].filter(Boolean).join(" ") || user.email;
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  if (isDemoMode) return { id: "demo", email: "demo@reconnect", firstName: "", lastName: "", demo: true };
  const supabase = await createSupabaseServer();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const meta = data.user.user_metadata ?? {};
  return {
    id: data.user.id,
    email: data.user.email ?? "",
    firstName: String(meta.first_name ?? "").trim(),
    lastName: String(meta.last_name ?? "").trim(),
    demo: false,
  };
}

export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/connexion");
  return user;
}

export function isAdmin(user: CurrentUser | null): boolean {
  if (!user) return false;
  if (user.demo) return true;
  // Tolère les saisies approximatives dans Vercel : "ADMIN_EMAILS=…", guillemets,
  // séparateurs virgule / point-virgule / espaces / retours à la ligne.
  const admins = (process.env.ADMIN_EMAILS ?? "")
    .replace(/^\s*ADMIN_EMAILS\s*=/i, "")
    .split(/[\s,;]+/)
    .map((e) => e.replace(/["'`]/g, "").trim().toLowerCase())
    .filter((e) => e.includes("@"));
  return admins.includes((user.email ?? "").trim().toLowerCase());
}
