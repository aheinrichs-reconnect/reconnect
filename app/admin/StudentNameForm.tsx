"use client";

import { useActionState } from "react";
import { setStudentName, type FormState } from "@/app/actions";

export default function StudentNameForm({ id, firstName, lastName }: { id: string; firstName: string; lastName: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(setStudentName, {});
  return (
    <form action={action} className="name-form">
      <input type="hidden" name="id" value={id} />
      <input name="first_name" defaultValue={firstName} placeholder="Prénom" aria-label="Prénom" />
      <input name="last_name" defaultValue={lastName} placeholder="Nom" aria-label="Nom" />
      <button className="link-button" type="submit" disabled={pending}>{pending ? "…" : "Enregistrer"}</button>
      {state.ok && <span className="saved">{state.ok}</span>}
      {state.error && <p className="alert">{state.error}</p>}
    </form>
  );
}
