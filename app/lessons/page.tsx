import Link from 'next/link';
import { getSession } from '@/lib/session';
import { supabaseAdmin } from '@/lib/supabase/admin';

type Lesson = { id: string; title: string; summary: string | null; cover_url: string | null; created_at: string };

const fmt = (d: string) => new Date(d).toLocaleDateString('en-US', { day: '2-digit', month: 'short' });

export default async function Lessons() {
  const { user, profile } = await getSession();
  const canSee = !!profile && (profile.unlocked || profile.role === 'teacher');

  // Títulos e capas aparecem pra todo mundo (como vitrine); o conteúdo só pra quem desbloqueou.
  const { data } = await supabaseAdmin()
    .from('lessons')
    .select('id,title,summary,cover_url,created_at')
    .eq('published', true)
    .order('created_at', { ascending: false });
  const lessons = (data ?? []) as Lesson[];

  return (
    <section className="container page">
      <span className="tag">{lessons.length} {lessons.length === 1 ? 'lesson' : 'lessons'}</span>
      <h1 className="title chrome">lessons</h1>

      {!canSee && (
        <div className="card banner">
          <div>
            <h2>everything&apos;s locked for now</h2>
            <p className="muted">
              {user ? 'Buy the gamepass and enter your code to open every lesson.' : 'Log in to buy or enter your code.'}
            </p>
          </div>
          <div className="row">
            <Link className="btn btn-pink" href="/buy">buy</Link>
            <Link className="btn btn-ghost" href="/unlock">i have a code</Link>
          </div>
        </div>
      )}

      {lessons.length === 0 ? (
        <div className="card empty">
          <p className="marker" style={{ fontSize: 26, color: 'var(--pink2)', margin: 0 }}>the first lesson is on its way ✦</p>
        </div>
      ) : (
        <div className="grid">
          {lessons.map((l) => {
            const inner = (
              <>
                <div className="cover" style={l.cover_url ? { backgroundImage: `url(${l.cover_url})` } : undefined} />
                <div className="body">
                  <div className="date">{fmt(l.created_at)}</div>
                  <h3>{l.title}</h3>
                  {l.summary && <p>{l.summary}</p>}
                </div>
              </>
            );
            return canSee ? (
              <Link key={l.id} href={`/lessons/${l.id}`} className="card lesson-card">{inner}</Link>
            ) : (
              <div key={l.id} className="card lesson-card locked">
                {inner}
                <span className="lock">🔒 locked</span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
