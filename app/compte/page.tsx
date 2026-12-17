import Header from "@/components/Header";
import { requireUser } from "@/lib/auth";
import PasswordForm from "./PasswordForm";
import ProfileForm from "./ProfileForm";

export const metadata = { title: "Mon compte" };

export default async function AccountPage() {
  const user = await requireUser();
  return (
    <>
      <Header user={user} />
      <main className="login">
        <p className="label">Mon compte</p>
        <h1>Mes informations</h1>
        <p className="muted">Connecté avec {user.email}.</p>
        <ProfileForm firstName={user.firstName} lastName={user.lastName} />
        <h2 className="admin-section">Mot de passe</h2>
        <p className="muted">
          Définissez un mot de passe pour vous connecter sans attendre de lien par
          e-mail.
        </p>
        <PasswordForm />
      </main>
    </>
  );
}
