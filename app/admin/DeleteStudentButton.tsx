"use client";

import { useActionState, useRef } from "react";
import { removeStudent, type FormState } from "@/app/actions";

export default function DeleteStudentButton({ id, email, name }: { id: string; email: string; name: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, action, pending] = useActionState<FormState, FormData>(removeStudent, {});
  return (
    <>
      <button
        type="button"
        className="link-button danger"
        aria-label={`Supprimer ${name || email}`}
        onClick={() => dialog.current?.showModal()}
      >
        Supprimer
      </button>
      <dialog ref={dialog} className="interest-dialog delete-dialog" aria-labelledby={`delete-${id}`}>
        <p className="label">Suppression définitive</p>
        <h2 id={`delete-${id}`}>Supprimer cet élève ?</h2>
        <form action={action} className="form">
          <input type="hidden" name="id" value={id} />
          <p>
            {name && <><strong>{name}</strong><br /></>}
            {email}
          </p>
          <p className="muted">
            Son compte, ses accès aux formations et sa progression seront effacés. Cette action est irréversible.
          </p>
          {state.error && <p className="alert">{state.error}</p>}
          <div className="card-actions">
            <button type="button" className="link-button" autoFocus onClick={() => dialog.current?.close()}>Annuler</button>
            <button className="cta" type="submit" disabled={pending}>{pending ? "Suppression…" : "Supprimer"}</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
