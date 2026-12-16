import Header from "@/components/Header";
import { requireUser } from "@/lib/auth";
import PasswordForm from "./PasswordForm";

export const metadata = { title: "Mon compte" };

export default async function AccountPage() {
  const user = await requireUser();
  return (
    <>
      <Header user={user} />
      <main className="login">
        <p className="label">Mon compte</p>
        <h1>Mot de passe</h1>
        <p className="muted">
          Connecté en tant que {user.email}. Définissez un mot de passe pour vous connecter sans attendre de lien par
          e-mail.
        </p>
        <PasswordForm />
      </main>
    </>
  );
}
