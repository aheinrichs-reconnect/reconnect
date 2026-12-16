import { redirect } from "next/navigation";
import { isDemoMode } from "./supabase/config";
import { createSupabaseServer } from "./supabase/server";

export type CurrentUser = { id: string; email: string; demo: boolean };

export async function getCurrentUser(): Promise<CurrentUser | null> {
  if (isDemoMode) return { id: "demo", email: "demo@reconnect", demo: true };
  const supabase = await createSupabaseServer();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  return { id: data.user.id, email: data.user.email ?? "", demo: false };
}

export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/connexion");
  return user;
}

export function isAdmin(user: CurrentUser | null): boolean {
  if (!user) return false;
  if (user.demo) return true;
  const admins = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return admins.includes(user.email.toLowerCase());
}
