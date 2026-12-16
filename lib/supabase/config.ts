// Tolère une URL collée depuis la page « Data API » (avec /rest/v1/) ou avec espaces.
export const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "")
  .trim()
  .replace(/\/rest\/v1\/?$/, "")
  .replace(/\/+$/, "");
export const supabaseAnonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

/**
 * Sans Supabase, le site tourne en mode démo (pas de connexion, progression non enregistrée),
 * sauf en production : là, il refuse de servir les cours plutôt que de les rendre publics.
 */
export const isDemoMode = !isSupabaseConfigured && process.env.VERCEL_ENV !== "production";
export const isMisconfigured = !isSupabaseConfigured && !isDemoMode;
