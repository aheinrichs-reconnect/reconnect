"use client";

import { useActionState } from "react";
import { login, type FormState } from "@/app/actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(login, {});
  return (
    <form action={action} className="form">
      <label htmlFor="email">Adresse e-mail</label>
      <input id="email" name="email" type="email" autoComplete="email" required />
      <label htmlFor="password">Mot de passe</label>
      <input id="password" name="password" type="password" autoComplete="current-password" />
      <button className="cta" type="submit" name="mode" value="password" disabled={pending}>
        {pending ? "Connexion…" : "Se connecter"}
      </button>
      <button className="link-button secondary-link" type="submit" name="mode" value="link" disabled={pending}>
        Pas de mot de passe ? Recevoir un lien de connexion par e-mail
      </button>
      {state.ok && <p className="notice">{state.ok}</p>}
      {state.error && <p className="alert">{state.error}</p>}
    </form>
  );
}
