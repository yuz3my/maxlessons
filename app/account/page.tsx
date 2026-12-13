import { redirect } from 'next/navigation';
import { avatarOf, displayName, getSession } from '@/lib/session';
import ProfileForm from './ProfileForm';
import Settings from './Settings';

export default async function Account() {
  const { user, profile, profileError } = await getSession();
  if (!user) redirect('/login?next=/account');

  if (!profile || profileError) {
    return (
      <section className="container narrow page" style={{ maxWidth: 620 }}>
        <h1 className="title chrome">your account</h1>
        <div className="notice err">
          You&apos;re logged in, but we couldn&apos;t load your profile. This is a site setup problem,
          not your account: check <b>SUPABASE_SERVICE_ROLE_KEY</b> in Vercel and make sure
          <b> supabase/schema.sql</b> was run in Supabase.
        </div>
      </section>
    );
  }

  return (
    <section className="container narrow page" style={{ maxWidth: 660 }}>
      <span className="tag">{profile.role === 'teacher' ? 'teacher' : profile.unlocked ? 'student ✦' : 'account'}</span>
      <h1 className="title chrome">your profile</h1>
      <div className="stack">
        <ProfileForm
          name={displayName(profile)}
          displayName={profile.display_name ?? ''}
          pronouns={profile.pronouns ?? ''}
          bio={profile.bio ?? ''}
          avatar={avatarOf(profile)}
          hasCustomAvatar={!!profile.avatar_url}
          hasDiscordAvatar={!!profile.discord_avatar}
        />
        <Settings
          email={user.email ?? null}
          unlocked={profile.unlocked}
          discordName={profile.discord_id ? profile.discord_name ?? 'connected' : null}
          robloxName={profile.roblox_username}
          notify={profile.notify_discord}
          discordInvite={process.env.NEXT_PUBLIC_DISCORD_INVITE ?? null}
        />
      </div>
    </section>
  );
}
