import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import ClaimFlow from './ClaimFlow';

export default async function Buy() {
  const { user, profile } = await getSession();
  if (!user) redirect('/login?next=/buy');

  return (
    <section className="container narrow page">
      <span className="tag">step by step</span>
      <h1 className="title chrome">get the lessons</h1>
      {!process.env.ROBLOX_GAMEPASS_ID ? (
        <div className="card empty">
          <p className="marker" style={{ fontSize: 26, color: 'var(--pink2)', margin: '0 0 8px' }}>sales open soon ✦</p>
          <p className="muted" style={{ margin: 0 }}>The gamepass isn&apos;t out yet. Check back soon!</p>
        </div>
      ) : profile?.unlocked ? (
        <div className="notice ok">
          Your account is already unlocked ✦ <Link href="/lessons">go to the lessons</Link>
        </div>
      ) : (
        <ClaimFlow
          gamepassUrl={process.env.NEXT_PUBLIC_GAMEPASS_URL ?? '#'}
          discordName={profile?.discord_id ? profile.discord_name ?? 'your Discord' : null}
          email={user.email ?? null}
          discordInvite={process.env.NEXT_PUBLIC_DISCORD_INVITE ?? null}
        />
      )}
    </section>
  );
}
