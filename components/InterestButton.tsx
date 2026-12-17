"use client";

import { useActionState, useRef } from "react";
import { requestCourseInfo, type FormState } from "@/app/actions";

export default function InterestButton({ slug, title }: { slug: string; title: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, action, pending] = useActionState<FormState, FormData>(requestCourseInfo, {});
  return (
    <>
      <div className="card-actions">
        <button type="button" className="cta" onClick={() => dialog.current?.showModal()}>
          En savoir plus
        </button>
      </div>
      <dialog ref={dialog} className="interest-dialog" aria-labelledby={`interest-${slug}`}>
        <p className="label">Bientôt disponible</p>
        <h2 id={`interest-${slug}`}>{title}</h2>
        {state.ok ? (
          <>
            <p className="notice">{state.ok}</p>
            <button type="button" className="cta" onClick={() => dialog.current?.close()}>Fermer</button>
          </>
        ) : (
          <form action={action} className="form">
            <input type="hidden" name="slug" value={slug} />
            <p className="muted">
              Cette formation vous intéresse ? Laissez un message à Alexandre : il vous recontactera par e-mail.
            </p>
            <label htmlFor={`message-${slug}`}>Votre message (facultatif)</label>
            <textarea id={`message-${slug}`} name="message" rows={5} maxLength={2000}
              placeholder="Ce qui vous intéresse, vos questions…" />
            {state.error && <p className="alert">{state.error}</p>}
            <div className="card-actions">
              <button className="cta" type="submit" disabled={pending}>{pending ? "Envoi…" : "Envoyer"}</button>
              <button type="button" className="link-button" onClick={() => dialog.current?.close()}>Annuler</button>
            </div>
          </form>
        )}
      </dialog>
    </>
  );
}
