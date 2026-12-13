import Link from 'next/link';
import { avatarOf, displayName, getSession } from '@/lib/session';
import Avatar from './Avatar';

export default async function Nav() {
  const { user, profile } = await getSession();
  const name = profile ? displayName(profile) : user?.email?.split('@')[0] ?? '';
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
            <Link href="/account" className="nav-user" title="your profile">
              <Avatar src={avatarOf(profile)} name={name} size={30} />
              <span>{name}</span>
            </Link>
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
