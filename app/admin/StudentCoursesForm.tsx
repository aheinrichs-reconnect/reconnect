"use client";

import { useActionState } from "react";
import { setStudentCourses, type FormState } from "@/app/actions";

type Course = { slug: string; title: string };

export default function StudentCoursesForm({ id, courses, granted }: { id: string; courses: Course[]; granted: string[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(setStudentCourses, {});
  return (
    <form action={action} className="course-access">
      <input type="hidden" name="id" value={id} />
      {courses.map((c) => (
        <label key={c.slug} className="access-option">
          <input type="checkbox" name="courses" value={c.slug} defaultChecked={granted.includes(c.slug)} />
          {c.title}
        </label>
      ))}
      <button className="link-button" type="submit" disabled={pending}>{pending ? "Enregistrement…" : "Enregistrer"}</button>
      {state.ok && <span className="saved">{state.ok}</span>}
      {state.error && <p className="alert">{state.error}</p>}
    </form>
  );
}
