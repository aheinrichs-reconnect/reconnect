"use client";

import { useActionState } from "react";
import { updateProfile, type FormState } from "@/app/actions";

export default function ProfileForm({ firstName, lastName }: { firstName: string; lastName: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateProfile, {});
  return (
    <form action={action} className="form">
      <label htmlFor="first_name">Prénom</label>
      <input id="first_name" name="first_name" autoComplete="given-name" defaultValue={firstName} required />
      <label htmlFor="last_name">Nom</label>
      <input id="last_name" name="last_name" autoComplete="family-name" defaultValue={lastName} />
      <button className="cta" type="submit" disabled={pending}>{pending ? "Enregistrement…" : "Enregistrer"}</button>
      {state.ok && <p className="notice">{state.ok}</p>}
      {state.error && <p className="alert">{state.error}</p>}
    </form>
  );
}
