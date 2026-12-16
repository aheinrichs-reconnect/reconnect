import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isDemoMode, isMisconfigured, supabaseAnonKey, supabaseUrl } from "@/lib/supabase/config";

const PUBLIC_PATHS = ["/connexion", "/auth"];

export async function middleware(request: NextRequest) {
  if (isMisconfigured) {
    return new NextResponse("Site en cours de configuration.", {
      status: 503,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }
  if (isDemoMode) return NextResponse.next();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (toSet) => {
        toSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data } = await supabase.auth.getUser();
  const isPublic = PUBLIC_PATHS.some((p) => request.nextUrl.pathname.startsWith(p));
  if (!data.user && !isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = "/connexion";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return response;
}

export const config = {
  // Les fichiers des cours (images, PDF) sont protégés aussi ; seuls la marque et les fichiers Next restent publics.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|brand/).*)"],
};
