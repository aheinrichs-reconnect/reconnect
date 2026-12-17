"use client";

import { useActionState } from "react";
import { sendTestEmail, type FormState } from "@/app/actions";

export default function TestEmailButton() {
  const [state, action, pending] = useActionState<FormState>(sendTestEmail, {});
  return (
    <form action={action} className="status-form">
      <button className="link-button" type="submit" disabled={pending}>
        {pending ? "Envoi…" : "Envoyer un e-mail de test"}
      </button>
      {state.ok && <span className="saved">{state.ok}</span>}
      {state.error && <p className="alert">{state.error}</p>}
    </form>
  );
}
