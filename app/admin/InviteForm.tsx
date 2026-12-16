"use client";

import { useActionState } from "react";
import { inviteStudent, type FormState } from "@/app/actions";

export default function InviteForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(inviteStudent, {});
  return (
    <form action={action} className="form inline-form">
      <label htmlFor="email" className="sr-only">E-mail de l&apos;élève</label>
      <input id="email" name="email" type="email" placeholder="email@exemple.ch" required />
      <button className="cta" type="submit" disabled={pending}>{pending ? "Envoi…" : "Inviter"}</button>
      {state.ok && <p className="notice">{state.ok}</p>}
      {state.error && <p className="alert">{state.error}</p>}
    </form>
  );
}
