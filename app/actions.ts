"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canAccessCourse } from "@/lib/access";
import { getCurrentUser, isAdmin, isAdminEmail } from "@/lib/auth";
import { findLesson, getCourse, getCourses } from "@/lib/courses";
import { missingMailConfig, notifyAdmin } from "@/lib/mail";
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
  if (!(await canAccessCourse(user, courseSlug))) redirect("/");

  if (!isDemoMode) {
    // Écriture côté serveur (clé service) : l'élève est déjà vérifié ci-dessus.
    const { error } = await createSupabaseAdmin()
      .from("lesson_progress")
      .upsert(
        { user_id: user.id, course_slug: courseSlug, lesson_slug: lessonSlug },
        { onConflict: "user_id,course_slug,lesson_slug", ignoreDuplicates: true },
      );
    if (error) console.error("Progression non enregistrée :", error.message);
    revalidatePath(`/cours/${courseSlug}`, "layout");
  }

  if (found.lesson.optional) redirect(found.next ? `/cours/${courseSlug}/${found.next.slug}` : `/cours/${courseSlug}`);
  redirect(found.next && !found.last ? `/cours/${courseSlug}/${found.next.slug}` : `/cours/${courseSlug}?termine=1`);
}

export type FormState = { ok?: string; error?: string };

export async function login(state: FormState, formData: FormData): Promise<FormState> {
  const password = String(formData.get("password") ?? "");
  // Sans mot de passe saisi, on envoie un lien de connexion.
  if (formData.get("mode") === "password" && password) {
    const email = String(formData.get("email") ?? "").trim().toLowerCase();
    if (isDemoMode) return { ok: "Mode démo : aucune connexion n'est nécessaire." };
    const supabase = await createSupabaseServer();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: "E-mail ou mot de passe incorrect." };
    redirect("/");
  }
  return sendLoginLink(state, formData);
}

export async function setPassword(_: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) redirect("/connexion");
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (password.length < 8) return { error: "Le mot de passe doit contenir au moins 8 caractères." };
  if (password !== confirm) return { error: "Les deux mots de passe ne correspondent pas." };
  if (isDemoMode) return { error: "Mode démo : configurez Supabase pour définir un mot de passe." };
  const supabase = await createSupabaseServer();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: `Impossible d'enregistrer le mot de passe : ${error.message}` };
  return { ok: "Mot de passe enregistré. Vous pouvez maintenant vous connecter avec votre e-mail et ce mot de passe." };
}

async function sendLoginLink(_: FormState, formData: FormData): Promise<FormState> {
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
  const firstName = String(formData.get("first_name") ?? "").trim().slice(0, 80);
  const lastName = String(formData.get("last_name") ?? "").trim().slice(0, 80);
  const { data, error } = await admin.auth.admin.inviteUserByEmail(email, {
    redirectTo: `${siteUrl()}/auth/lien`,
    data: { first_name: firstName, last_name: lastName },
  });
  if (error) return { error: `Invitation impossible : ${error.message}` };
  const courses = validCourseSlugs(formData.getAll("courses"));
  if (data.user && courses.length) {
    const { error: accessErr } = await admin
      .from("course_access")
      .upsert(courses.map((course_slug) => ({ user_id: data.user.id, course_slug })));
    if (accessErr) return { error: `Invitation envoyée à ${email}, mais formations non enregistrées. ${accessError(accessErr.message)}` };
  }
  revalidatePath("/admin");
  return { ok: `Invitation envoyée à ${email}.` };
}

/** Supprime définitivement le compte d'un élève ; ses accès et sa progression partent avec (cascade SQL). */
export async function removeStudent(_: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!isAdmin(user)) return { error: "Accès réservé." };
  if (isDemoMode) return { error: "Mode démo : configurez Supabase." };
  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "Élève introuvable." };
  const admin = createSupabaseAdmin();
  const { data, error: getError } = await admin.auth.admin.getUserById(id);
  if (getError) return { error: `Élève introuvable : ${getError.message}` };
  if (id === user?.id || isAdminEmail(data.user?.email)) {
    return { error: "Un compte administrateur ne peut pas être supprimé ici." };
  }
  const { error } = await admin.auth.admin.deleteUser(id);
  if (error) return { error: `Suppression impossible (Supabase) : ${error.message}` };
  revalidatePath("/admin");
  return { ok: "Élève supprimé." };
}

function validCourseSlugs(values: FormDataEntryValue[]): string[] {
  const known = new Set(getCourses().map((c) => c.slug));
  return [...new Set(values.map(String))].filter((slug) => known.has(slug));
}

/** Enregistre la liste complète des formations ouvertes à un élève. */
export async function setStudentCourses(_: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!isAdmin(user)) return { error: "Accès réservé." };
  if (isDemoMode) return { error: "Mode démo : configurez Supabase." };
  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "Élève introuvable." };
  const courses = validCourseSlugs(formData.getAll("courses"));
  const admin = createSupabaseAdmin();
  const del = await admin.from("course_access").delete().eq("user_id", id);
  if (del.error) return { error: accessError(del.error.message) };
  if (courses.length) {
    const ins = await admin.from("course_access").insert(courses.map((course_slug) => ({ user_id: id, course_slug })));
    if (ins.error) return { error: accessError(ins.error.message) };
  }
  revalidatePath("/admin");
  return { ok: "Enregistré." };
}

function accessError(message: string) {
  return `Enregistrement impossible (Supabase) : ${message}`;
}

/** Change le statut d'une formation : publiée, preview ou draft. */
export async function setCourseStatus(_: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!isAdmin(user)) return { error: "Accès réservé." };
  if (isDemoMode) return { error: "Mode démo : configurez Supabase." };
  const slug = String(formData.get("slug") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!validCourseSlugs([slug]).length || !["published", "preview", "draft"].includes(status)) {
    return { error: "Valeur invalide." };
  }
  const { error } = await createSupabaseAdmin()
    .from("course_status")
    .upsert({ course_slug: slug, status, updated_at: new Date().toISOString() });
  if (error) return { error: `Enregistrement impossible (Supabase) : ${error.message}` };
  revalidatePath("/", "layout");
  return { ok: "Enregistré." };
}

/** Un élève demande des informations sur une formation en preview. */
export async function requestCourseInfo(_: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Veuillez vous reconnecter." };
  const slug = String(formData.get("slug") ?? "");
  if (!validCourseSlugs([slug]).length) return { error: "Formation introuvable." };
  const message = String(formData.get("message") ?? "").trim().slice(0, 2000);
  if (isDemoMode) return { ok: "Mode démo : demande non enregistrée." };
  const { error } = await createSupabaseAdmin()
    .from("course_interest")
    .insert({ user_id: user.id, email: user.email, course_slug: slug, message });
  if (error) return { error: `Envoi impossible (Supabase) : ${error.message}` };
  const title = getCourse(slug)?.title ?? slug;
  try {
    await notifyAdmin(
      `Demande d'information : ${title}`,
      `${user.email} s'intéresse à la formation « ${title} ».\n\nMessage :\n${message || "(aucun message)"}\n\nToutes les demandes : ${siteUrl()}/admin`,
      user.email,
    );
  } catch (e) {
    console.error("Notification e-mail impossible", e);
  }
  revalidatePath("/admin");
  return { ok: "Merci ! Votre demande a bien été envoyée. Alexandre vous recontactera." };
}

/** Envoie un e-mail de test à l'admin et renvoie le résultat exact. */
export async function sendTestEmail(_: FormState): Promise<FormState> {
  const user = await getCurrentUser();
  if (!isAdmin(user)) return { error: "Accès réservé." };
  const missing = missingMailConfig();
  if (missing.length) return { error: `Variables manquantes dans Vercel : ${missing.join(", ")} (puis Redeploy).` };
  try {
    await notifyAdmin("Test RECONNECT", "Les notifications e-mail fonctionnent.");
    return { ok: "E-mail de test envoyé. Vérifiez votre boîte (et les spams)." };
  } catch (e) {
    return { error: `Envoi impossible : ${e instanceof Error ? e.message : String(e)}` };
  }
}

/** Prénom et nom de la personne connectée (métadonnées Supabase). */
export async function updateProfile(_: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Veuillez vous reconnecter." };
  if (isDemoMode) return { error: "Mode démo : configurez Supabase." };
  const first_name = String(formData.get("first_name") ?? "").trim().slice(0, 80);
  const last_name = String(formData.get("last_name") ?? "").trim().slice(0, 80);
  const supabase = await createSupabaseServer();
  const { error } = await supabase.auth.updateUser({ data: { first_name, last_name } });
  if (error) return { error: `Enregistrement impossible : ${error.message}` };
  revalidatePath("/", "layout");
  return { ok: "Enregistré." };
}

/** L'admin modifie le prénom et le nom d'un élève. */
export async function setStudentName(_: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!isAdmin(user)) return { error: "Accès réservé." };
  if (isDemoMode) return { error: "Mode démo : configurez Supabase." };
  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "Élève introuvable." };
  const first_name = String(formData.get("first_name") ?? "").trim().slice(0, 80);
  const last_name = String(formData.get("last_name") ?? "").trim().slice(0, 80);
  const admin = createSupabaseAdmin();
  const { data: existing, error: getError } = await admin.auth.admin.getUserById(id);
  if (getError) return { error: `Élève introuvable : ${getError.message}` };
  const { error } = await admin.auth.admin.updateUserById(id, {
    user_metadata: { ...(existing.user?.user_metadata ?? {}), first_name, last_name },
  });
  if (error) return { error: `Enregistrement impossible : ${error.message}` };
  revalidatePath("/", "layout");
  return { ok: "Enregistré." };
}
