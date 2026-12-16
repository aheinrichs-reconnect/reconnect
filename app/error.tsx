"use client";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="login">
      <p className="label">Espace élèves</p>
      <h1>Un problème est survenu</h1>
      <p className="muted">Rechargez la page. Si le problème continue, transmettez ce détail à Alexandre :</p>
      <p className="alert" style={{ fontSize: 13 }}>{error.message || error.digest}</p>
      <button className="cta" onClick={reset}>Réessayer</button>
    </main>
  );
}
