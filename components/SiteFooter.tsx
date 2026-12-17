import { displayName, getCurrentUser } from "@/lib/auth";

/** Pied de page discret : personne connectée. */
export default async function SiteFooter() {
  const user = await getCurrentUser();
  if (!user || user.demo) return null;
  const name = displayName(user);
  return (
    <footer className="site-footer">
      Connecté en tant que {name}
      {name !== user.email && <> · {user.email}</>}
    </footer>
  );
}
