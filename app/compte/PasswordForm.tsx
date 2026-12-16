"use client";

import { useActionState } from "react";
import { setPassword, type FormState } from "@/app/actions";

export default function PasswordForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(setPassword, {});
  return (
    <form action={action} className="form">
      <label htmlFor="password">Nouveau mot de passe (8 caractères minimum)</label>
      <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />
      <label htmlFor="confirm">Confirmer le mot de passe</label>
      <input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={8} required />
      <button className="cta" type="submit" disabled={pending}>{pending ? "Enregistrement…" : "Enregistrer"}</button>
      {state.ok && <p className="notice">{state.ok}</p>}
      {state.error && <p className="alert">{state.error}</p>}
    </form>
  );
}
