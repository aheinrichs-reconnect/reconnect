import { getCurrentUser } from "./auth";
import { isDemoMode } from "./supabase/config";
import { createSupabaseAdmin } from "./supabase/server";

export async function getCompletedLessons(courseSlug: string): Promise<Set<string>> {
  if (isDemoMode) return new Set();
  const user = await getCurrentUser();
  if (!user) return new Set();
  const { data, error } = await createSupabaseAdmin()
    .from("lesson_progress")
    .select("lesson_slug")
    .eq("user_id", user.id)
    .eq("course_slug", courseSlug);
  if (error) console.error("Progression illisible :", error.message);
  return new Set((data ?? []).map((row) => row.lesson_slug as string));
}
