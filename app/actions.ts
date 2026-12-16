"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser, isAdmin } from "@/lib/auth";
import { findLesson, getCourse } from "@/lib/courses";
import { isDemoMode } from "@/lib/supabase/config";
import { createSupabaseAdmin, createSupabaseServer } from "@/lib/supabase/server";

const siteUrl = () =>
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export async function completeLesson(courseSlug: string, lessonSlug: string) {
  const user = await getCurrentUser();
  if (!user) redirect("/connexion");
  const course = getCourse(courseSlug);
  const found = course && findLesson(course, lessonSlug);
  if (!course || !found) redirect("/");

  if (!isDemoMode) {
    const supabase = await createSupabaseServer();
    await supabase
      .from("lesson_progress")
      .upsert({ user_id: user.id, course_slug: courseSlug, lesson_slug: lessonSlug });
    revalidatePath(`/cours/${courseSlug}`, "layout");
  }

  redirect(found.next ? `/cours/${courseSlug}/${found.next.slug}` : `/cours/${courseSlug}?termine=1`);
}

export type FormState = { ok?: string; error?: string };

export async function sendLoginLink(_: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Adresse e-mail invalide." };
  if (isDemoMode) return { ok: "Mode démo : aucune connexion n'est nécessaire." };

  const supabase = await createSupabaseServer();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    // Accès sur invitation uniquement : pas de création de compte ici.
    options: { shouldCreateUser: false, emailRedirectTo: `${siteUrl()}/auth/lien` },
  });
  // Même message que l'adresse soit connue ou non, pour ne pas révéler la liste des élèves.
  if (error && error.status !== 400 && error.status !== 422) {
    return { error: "L'envoi a échoué. Réessayez dans quelques minutes." };
  }
  return { ok: "Si cette adresse a accès à RECONNECT, un lien de connexion vient de lui être envoyé." };
}

export async function inviteStudent(_: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!isAdmin(user)) return { error: "Accès réservé." };
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Adresse e-mail invalide." };
  if (isDemoMode) return { error: "Mode démo : configurez Supabase pour inviter des élèves." };

  const admin = createSupabaseAdmin();
  const { error } = await admin.auth.admin.inviteUserByEmail(email, {
    redirectTo: `${siteUrl()}/auth/lien`,
  });
  if (error) return { error: `Invitation impossible : ${error.message}` };
  revalidatePath("/admin");
  return { ok: `Invitation envoyée à ${email}.` };
}

export async function removeStudent(formData: FormData) {
  const user = await getCurrentUser();
  if (!isAdmin(user) || isDemoMode) return;
  const id = String(formData.get("id") ?? "");
  if (!id || id === user?.id) return;
  await createSupabaseAdmin().auth.admin.deleteUser(id);
  revalidatePath("/admin");
}
