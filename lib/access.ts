import type { CurrentUser } from "./auth";
import { isAdmin } from "./auth";
import { getCourses } from "./courses";
import { isDemoMode } from "./supabase/config";
import { createSupabaseServer } from "./supabase/server";

export type CourseStatus = "published" | "preview" | "draft";
export const COURSE_STATUSES: { value: CourseStatus; label: string }[] = [
  { value: "published", label: "Publié" },
  { value: "preview", label: "Preview" },
  { value: "draft", label: "Draft" },
];

/** Statut de chaque formation (table course_status). Sans ligne : defaultStatus, sinon publiée. */
export async function getCourseStatuses(): Promise<Map<string, CourseStatus>> {
  const map = new Map<string, CourseStatus>(
    getCourses().map((c) => [c.slug, c.defaultStatus ?? "published"]),
  );
  if (isDemoMode) return map;
  const supabase = await createSupabaseServer();
  const { data } = await supabase.from("course_status").select("course_slug, status");
  for (const row of data ?? []) {
    if (map.has(row.course_slug) && ["published", "preview", "draft"].includes(row.status)) {
      map.set(row.course_slug, row.status as CourseStatus);
    }
  }
  return map;
}

/**
 * Formations accessibles : toutes pour l'admin ; pour un élève, celles qu'il a reçues
 * et qui sont publiées.
 */
export async function getAllowedCourseSlugs(user: CurrentUser): Promise<Set<string>> {
  if (isAdmin(user)) return new Set(getCourses().map((c) => c.slug));
  const statuses = await getCourseStatuses();
  const supabase = await createSupabaseServer();
  const { data } = await supabase.from("course_access").select("course_slug").eq("user_id", user.id);
  return new Set(
    (data ?? []).map((row) => row.course_slug as string).filter((slug) => statuses.get(slug) === "published"),
  );
}

export async function canAccessCourse(user: CurrentUser, courseSlug: string): Promise<boolean> {
  return (await getAllowedCourseSlugs(user)).has(courseSlug);
}
