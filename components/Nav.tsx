import Link from 'next/link';
import { getSession } from '@/lib/session';

export default async function Nav() {
  const { user, profile } = await getSession();
  return (
    <header className="nav">
      <Link href="/" className="logo">
        <span className="chrome">MAX</span>
        <span className="logo-sub">commissions lessons</span>
      </Link>
      <nav className="nav-links">
        <Link href="/lessons">lessons</Link>
        <Link href="/buy">buy</Link>
        <Link href="/unlock">code</Link>
        {profile?.role === 'teacher' && <Link href="/dashboard" className="pill">max&apos;s dashboard</Link>}
        {user ? (
          <>
            <Link href="/account">account</Link>
            <form action="/auth/signout" method="post">
              <button className="linklike">log out</button>
            </form>
          </>
        ) : (
          <Link href="/login" className="pill">log in</Link>
        )}
      </nav>
    </header>
  );
}
