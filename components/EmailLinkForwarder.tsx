"use client";

import { useEffect } from "react";

/**
 * Les liens par défaut de Supabase (invitation envoyée depuis le tableau de bord) arrivent sur
 * l'adresse du site avec les jetons dans le fragment (#access_token=… ou #error=…).
 * Le fragment n'atteint jamais le serveur : on le transmet ici à la page qui ouvre la session.
 */
export default function EmailLinkForwarder() {
  useEffect(() => {
    const hash = window.location.hash;
    if (window.location.pathname === "/auth/lien") return;
    if (/[#&](access_token|error_code|error)=/.test(hash)) {
      window.location.replace(`/auth/lien${hash}`);
    }
  }, []);
  return null;
}
