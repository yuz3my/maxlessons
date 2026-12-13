import { redirect } from 'next/navigation';
import Avatar from '@/components/Avatar';
import { avatarOf, displayName, getSession, type Profile } from '@/lib/session';
import { supabaseAdmin } from '@/lib/supabase/admin';
import DashboardClient from './DashboardClient';

const fmt = (d: string | null) =>
  d ? new Date(d).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

export default async function Dashboard() {
  const { profile } = await getSession();
  if (profile?.role !== 'teacher') redirect('/');

  const db = supabaseAdmin();
  const [lessons, students, codes] = await Promise.all([
    db.from('lessons').select('id,title,created_at').order('created_at', { ascending: false }),
    db.from('profiles').select('*').eq('unlocked', true).order('created_at', { ascending: false }),
    db.from('codes').select('used_by,used_at,roblox_user_id,roblox_username'),
  ]);

  // Quando cada aluna desbloqueou (e o Roblox dela, caso o perfil seja antigo)
  const byUser = new Map((codes.data ?? []).filter((c) => c.used_by).map((c) => [c.used_by as string, c]));
  const list = (students.data ?? []) as Profile[];
  const alerts = list.filter((s) => s.notify_discord && s.discord_id).length;

  return (
    <section className="container page">
      <span className="tag">only max can see this</span>
      <h1 className="title chrome">max&apos;s dashboard</h1>
      <div className="stats">
        <div className="card stat"><b>{list.length}</b><span className="muted">unlocked students</span></div>
        <div className="card stat"><b>{codes.data?.length ?? 0}</b><span className="muted">codes issued</span></div>
        <div className="card stat"><b>{alerts}</b><span className="muted">get discord alerts</span></div>
      </div>

      <DashboardClient lessons={(lessons.data ?? []) as { id: string; title: string; created_at: string }[]} />

      <div className="card" style={{ marginTop: 22 }}>
        <h3 style={{ marginTop: 0 }}>your students</h3>
        {list.length === 0 ? (
          <p className="muted">No students yet.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th>student</th><th>roblox</th><th>discord</th><th>unlocked</th><th>alerts</th></tr>
              </thead>
              <tbody>
                {list.map((s) => {
                  const c = byUser.get(s.id);
                  const rbxId = s.roblox_user_id ?? c?.roblox_user_id ?? null;
                  const rbxName = s.roblox_username ?? c?.roblox_username ?? null;
                  return (
                    <tr key={s.id}>
                      <td>
                        <div className="who">
                          <Avatar src={avatarOf(s)} name={displayName(s)} size={36} />
                          <div>
                            <b>{displayName(s)}</b>
                            {s.pronouns && <span className="muted small"> · {s.pronouns}</span>}
                            {s.bio && <div className="muted small clamp">{s.bio}</div>}
                          </div>
                        </div>
                      </td>
                      <td>
                        {rbxName ? (
                          <a href={`https://www.roblox.com/users/${rbxId}/profile`} target="_blank" rel="noreferrer">@{rbxName} ↗</a>
                        ) : <span className="muted">—</span>}
                      </td>
                      <td>
                        {s.discord_id ? (
                          <a href={`https://discord.com/users/${s.discord_id}`} target="_blank" rel="noreferrer">
                            {s.discord_name ?? 'open'} ↗
                            <div className="muted small mono">{s.discord_id}</div>
                          </a>
                        ) : <span className="muted">not connected</span>}
                      </td>
                      <td className="muted small">{fmt(c?.used_at ?? null)}</td>
                      <td>{s.notify_discord && s.discord_id ? '✦ on' : <span className="muted">off</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
