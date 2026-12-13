import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import { supabaseAdmin } from '@/lib/supabase/admin';
import DashboardClient from './DashboardClient';

export default async function Dashboard() {
  const { profile } = await getSession();
  if (profile?.role !== 'teacher') redirect('/');

  const db = supabaseAdmin();
  const [lessons, students, codes, notify] = await Promise.all([
    db.from('lessons').select('id,title,created_at').order('created_at', { ascending: false }),
    db.from('profiles').select('id', { count: 'exact', head: true }).eq('unlocked', true),
    db.from('codes').select('code', { count: 'exact', head: true }),
    db.from('profiles').select('id', { count: 'exact', head: true }).eq('unlocked', true).eq('notify_discord', true),
  ]);

  return (
    <section className="container page">
      <span className="tag">only max can see this</span>
      <h1 className="title chrome">max&apos;s dashboard</h1>
      <div className="stats">
        <div className="card stat"><b>{students.count ?? 0}</b><span className="muted">unlocked students</span></div>
        <div className="card stat"><b>{codes.count ?? 0}</b><span className="muted">codes issued</span></div>
        <div className="card stat"><b>{notify.count ?? 0}</b><span className="muted">get discord alerts</span></div>
      </div>
      <DashboardClient lessons={(lessons.data ?? []) as { id: string; title: string; created_at: string }[]} />
    </section>
  );
}
