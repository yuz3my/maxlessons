import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { displayName, getSession } from '@/lib/session';
import ProtectedVideo from '@/components/ProtectedVideo';
import { supabaseAdmin } from '@/lib/supabase/admin';

function youtubeId(url: string) {
  const m = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/);
  return m?.[1] ?? null;
}

function Video({ url }: { url: string }) {
  const yt = youtubeId(url);
  if (yt) {
    return (
      <div className="video">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${yt}`}
          title="lesson video"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }
  if (/\.(mp4|webm|mov)(\?|$)/i.test(url)) {
    return <div className="video"><video src={url} controls playsInline /></div>;
  }
  return <p><a className="btn btn-chrome btn-small" href={url} target="_blank" rel="noreferrer">open the video ↗</a></p>;
}

// Texto simples: linha começando com "# " vira subtítulo; linha em branco separa parágrafos.
function Body({ text }: { text: string }) {
  return (
    <div className="prose">
      {text.split(/\n{2,}/).map((block, i) =>
        block.startsWith('# ') ? <h3 key={i}>{block.slice(2)}</h3> : <p key={i}>{block}</p>,
      )}
    </div>
  );
}

export default async function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user, profile } = await getSession();
  if (!user) redirect(`/login?next=/lessons/${id}`);
  if (!profile || !(profile.unlocked || profile.role === 'teacher')) redirect('/lessons');

  const db = supabaseAdmin();
  const { data: lesson } = await db.from('lessons').select('*').eq('id', id).maybeSingle();
  if (!lesson) notFound();

  // Link temporário (4h) do vídeo protegido: só quem abriu a página consegue, e expira.
  let protectedSrc: string | null = null;
  if (lesson.video_path) {
    const { data } = await db.storage.from('lesson-videos').createSignedUrl(lesson.video_path, 60 * 60 * 4);
    protectedSrc = data?.signedUrl ?? null;
  }
  const mark = [displayName(profile), profile.roblox_username ? `@${profile.roblox_username}` : null]
    .filter(Boolean).join(' · ');

  return (
    <article className="container narrow page lesson">
      <Link href="/lessons" className="back">← all lessons</Link>
      <h1 className="title chrome">{lesson.title}</h1>
      {lesson.summary && <p className="lead" style={{ marginTop: -8 }}>{lesson.summary}</p>}
      {protectedSrc && <ProtectedVideo src={protectedSrc} watermark={mark} />}
      {lesson.video_url ? <Video url={lesson.video_url} /> : !protectedSrc && lesson.cover_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="hero-img" src={lesson.cover_url} alt="" />
      )}
      {lesson.body && <Body text={lesson.body} />}
    </article>
  );
}
