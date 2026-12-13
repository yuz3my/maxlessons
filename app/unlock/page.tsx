import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import RedeemForm from './RedeemForm';

export default async function Unlock() {
  const { user, profile } = await getSession();
  if (!user) redirect('/login?next=/unlock');

  return (
    <section className="container narrow page" style={{ maxWidth: 560 }}>
      <span className="tag">one-time code</span>
      <h1 className="title chrome">unlock</h1>
      {profile?.unlocked ? (
        <div className="notice ok">Your account is already unlocked ✦ <Link href="/lessons">go to the lessons</Link></div>
      ) : (
        <>
          <RedeemForm />
          <p className="muted small" style={{ marginTop: 18 }}>
            Don&apos;t have a code yet? <Link href="/buy">Buy and verify here</Link>.
          </p>
        </>
      )}
    </section>
  );
}
