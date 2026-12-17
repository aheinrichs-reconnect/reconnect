"use client";

import { useActionState } from "react";
import { inviteStudent, type FormState } from "@/app/actions";

type Course = { slug: string; title: string };

export default function InviteForm({ courses }: { courses: Course[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(inviteStudent, {});
  return (
    <form action={action} className="form invite-form">
      <div className="inline-form">
        <label htmlFor="first_name" className="sr-only">Prénom</label>
        <input id="first_name" name="first_name" placeholder="Prénom" />
        <label htmlFor="last_name" className="sr-only">Nom</label>
        <input id="last_name" name="last_name" placeholder="Nom" />
      </div>
      <div className="inline-form">
        <label htmlFor="email" className="sr-only">E-mail de l&apos;élève</label>
        <input id="email" name="email" type="email" placeholder="email@exemple.ch" required />
        <button className="cta" type="submit" disabled={pending}>{pending ? "Envoi…" : "Inviter"}</button>
      </div>
      <fieldset className="course-access">
        <legend>Formations ouvertes</legend>
        {courses.map((c) => (
          <label key={c.slug} className="access-option">
            <input type="checkbox" name="courses" value={c.slug} />
            {c.title}
          </label>
        ))}
      </fieldset>
      {state.ok && <p className="notice">{state.ok}</p>}
      {state.error && <p className="alert">{state.error}</p>}
    </form>
  );
}
