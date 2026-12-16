import { isDemoMode } from "./supabase/config";
import { createSupabaseServer } from "./supabase/server";

export async function getCompletedLessons(courseSlug: string): Promise<Set<string>> {
  if (isDemoMode) return new Set();
  const supabase = await createSupabaseServer();
  const { data } = await supabase
    .from("lesson_progress")
    .select("lesson_slug")
    .eq("course_slug", courseSlug);
  return new Set((data ?? []).map((row) => row.lesson_slug as string));
}
