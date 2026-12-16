"use client";

import { useActionState } from "react";
import { sendLoginLink, type FormState } from "@/app/actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(sendLoginLink, {});
  return (
    <form action={action} className="form">
      <label htmlFor="email">Adresse e-mail</label>
      <input id="email" name="email" type="email" autoComplete="email" required />
      <button className="cta" type="submit" disabled={pending}>
        {pending ? "Envoi…" : "Recevoir mon lien"}
      </button>
      {state.ok && <p className="notice">{state.ok}</p>}
      {state.error && <p className="alert">{state.error}</p>}
    </form>
  );
}
