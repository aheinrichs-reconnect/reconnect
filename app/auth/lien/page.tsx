"use client";

import { useEffect, useState } from "react";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createSupabaseBrowser } from "@/lib/supabase/client";

/**
 * Arrivée depuis un lien reçu par e-mail. Accepte les trois formes de liens Supabase :
 * jetons dans le fragment (#access_token, modèles par défaut d'invitation),
 * ?code (connexion PKCE) et ?token_hash (modèles personnalisés).
 */
export default function EmailLinkPage() {
  const [failed, setFailed] = useState(false);
  const [detail, setDetail] = useState("");

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const hash = new URLSearchParams(window.location.hash.slice(1));

    const run = async () => {
      const supabase = createSupabaseBrowser();
      const accessToken = hash.get("access_token");
      const refreshToken = hash.get("refresh_token");
      const code = query.get("code");
      const tokenHash = query.get("token_hash");
      const type = query.get("type") as EmailOtpType | null;

      if (accessToken && refreshToken) {
        return !(await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken })).error;
      }
      if (code) return !(await supabase.auth.exchangeCodeForSession(code)).error;
      if (tokenHash && type) return !(await supabase.auth.verifyOtp({ token_hash: tokenHash, type })).error;
      return false;
    };

    const linkError = hash.get("error_description") ?? query.get("error_description");
    if (linkError) {
      setDetail(linkError);
      setFailed(true);
      return;
    }
    run()
      .then((ok) => {
        if (ok) window.location.replace("/");
        else setFailed(true);
      })
      .catch((e: unknown) => {
        setDetail(e instanceof Error ? e.message : String(e));
        setFailed(true);
      });
  }, []);

  return (
    <main className="login">
      <p className="label">Espace élèves</p>
      {failed ? (
        <>
          <h1>Lien expiré</h1>
          <p className="muted">Ce lien n&apos;est plus valable. Demandez un nouveau lien de connexion.</p>
          {detail && <p className="muted" style={{ fontSize: 13 }}>Détail : {detail}</p>}
          <a className="cta" href="/connexion">Se connecter</a>
        </>
      ) : (
        <h1>Connexion…</h1>
      )}
    </main>
  );
}
