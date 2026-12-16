import type { CurrentUser } from "./auth";
import { isAdmin } from "./auth";
import { getCourses } from "./courses";
import { createSupabaseServer } from "./supabase/server";

/** Formations ouvertes à l'utilisateur : toutes pour l'admin, celles qu'il lui a attribuées pour un élève. */
export async function getAllowedCourseSlugs(user: CurrentUser): Promise<Set<string>> {
  if (isAdmin(user)) return new Set(getCourses().map((c) => c.slug));
  const supabase = await createSupabaseServer();
  const { data } = await supabase.from("course_access").select("course_slug").eq("user_id", user.id);
  return new Set((data ?? []).map((row) => row.course_slug as string));
}

export async function canAccessCourse(user: CurrentUser, courseSlug: string): Promise<boolean> {
  return (await getAllowedCourseSlugs(user)).has(courseSlug);
}
