"use client";

export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  return (
    <html lang="fr">
      <body style={{ fontFamily: "sans-serif", padding: 40, background: "#f7f3ee", color: "#1c1108" }}>
        <h1>Un problème est survenu</h1>
        <p>Rechargez la page. Si le problème continue, transmettez ce détail à Alexandre :</p>
        <pre style={{ whiteSpace: "pre-wrap", fontSize: 13 }}>{error.message || error.digest}</pre>
      </body>
    </html>
  );
}
