import { redirect } from "next/navigation";
import Header from "@/components/Header";
import { getCurrentUser } from "@/lib/auth";
import LoginForm from "./LoginForm";

export const metadata = { title: "Connexion" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ erreur?: string }>;
}) {
  const user = await getCurrentUser();
  if (user && !user.demo) redirect("/");
  const { erreur } = await searchParams;

  return (
    <>
      <Header user={null} />
      <main className="login">
        <p className="label">Espace élèves</p>
        <h1>Connexion</h1>
        <p className="muted">
          Connectez-vous avec votre e-mail et votre mot de passe, ou recevez un lien de connexion par e-mail.
        </p>
        {erreur && <p className="alert">Ce lien n&apos;est plus valable. Demandez-en un nouveau ci-dessous.</p>}
        <LoginForm />
      </main>
    </>
  );
}
