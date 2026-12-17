"use client";

import { useActionState } from "react";
import { setCourseStatus, type FormState } from "@/app/actions";

type Option = { value: string; label: string };

export default function CourseStatusForm({ slug, status, options }: { slug: string; status: string; options: Option[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(setCourseStatus, {});
  return (
    <form action={action} className="status-form">
      <input type="hidden" name="slug" value={slug} />
      <select name="status" defaultValue={status} aria-label="Statut">
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      <button className="link-button" type="submit" disabled={pending}>{pending ? "Enregistrement…" : "Enregistrer"}</button>
      {state.ok && <span className="saved">{state.ok}</span>}
      {state.error && <p className="alert">{state.error}</p>}
    </form>
  );
}
