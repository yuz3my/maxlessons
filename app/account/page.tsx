import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import Settings from './Settings';

export default async function Account() {
  const { user, profile } = await getSession();
  if (!user || !profile) redirect('/login?next=/account');

  return (
    <section className="container narrow page" style={{ maxWidth: 620 }}>
      <span className="tag">{profile.role === 'teacher' ? 'teacher' : profile.unlocked ? 'student ✦' : 'account'}</span>
      <h1 className="title chrome">your account</h1>
      <Settings
        email={user.email ?? null}
        unlocked={profile.unlocked}
        discordName={profile.discord_id ? profile.discord_name ?? 'connected' : null}
        notify={profile.notify_discord}
        discordInvite={process.env.NEXT_PUBLIC_DISCORD_INVITE ?? null}
      />
    </section>
  );
}
