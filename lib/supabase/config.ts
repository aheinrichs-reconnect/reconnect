export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** Sans Supabase configuré, le site tourne en mode démo : pas de connexion, pas de progression enregistrée. */
export const isDemoMode = !supabaseUrl || !supabaseAnonKey;
