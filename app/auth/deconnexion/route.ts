import { NextResponse, type NextRequest } from "next/server";
import { isDemoMode } from "@/lib/supabase/config";
import { createSupabaseServer } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  if (!isDemoMode) await (await createSupabaseServer()).auth.signOut();
  return NextResponse.redirect(`${request.nextUrl.origin}/connexion`, { status: 303 });
}
