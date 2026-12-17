import Image from "next/image";
import Link from "next/link";
import type { CurrentUser } from "@/lib/auth";
import { displayName, isAdmin } from "@/lib/auth";

export default function Header({ user }: { user: CurrentUser | null }) {
  return (
    <header className="site-header">
      <Link href="/" className="brand">
        <Image src="/brand/lotus.png" alt="" width={36} height={36} priority />
        <span>RECONNECT</span>
      </Link>
      {user && (
        <nav className="site-nav">
          <Link href="/">Mes formations</Link>
          {isAdmin(user) && <Link href="/admin">Élèves</Link>}
          {!user.demo && <Link href="/compte">Mon compte</Link>}
          {!user.demo && user.email && (
            <span className="user-email" title={user.email}>{displayName(user)}</span>
          )}
          {user.demo ? (
            <span className="demo-badge">Mode démo</span>
          ) : (
            <form action="/auth/deconnexion" method="post">
              <button type="submit" className="link-button">Se déconnecter</button>
            </form>
          )}
        </nav>
      )}
    </header>
  );
}
