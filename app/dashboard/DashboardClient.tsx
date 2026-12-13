'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { supabaseBrowser } from '@/lib/supabase/client';

type L = { id: string; title: string; created_at: string };

export default function DashboardClient({ lessons }: { lessons: L[] }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const fd = new FormData(e.currentTarget);
    const notify = fd.get('notify') === 'on';
    try {
      // Vídeo protegido: sobe direto pro Supabase e manda só o caminho pro site
      const video = fd.get('video');
      fd.delete('video');
      if (video instanceof File && video.size > 0) {
        setMsg({ kind: 'ok', text: 'Uploading video... keep this tab open ✦' });
        const u = await fetch('/api/lessons/upload-url', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ filename: video.name }),
        }).then((r) => r.json());
        if (!u.ok) throw new Error(u.error);
        const { error } = await supabaseBrowser().storage.from('lesson-videos').uploadToSignedUrl(u.path, u.token, video, { contentType: video.type });
        if (error) throw new Error(error.message.includes('size') || error.message.includes('large')
          ? 'The video is too big for your Supabase plan (free plan: 50 MB per file).'
          : `Video upload failed: ${error.message}`);
        fd.set('video_path', u.path);
      }
      const r = await fetch('/api/lessons', { method: 'POST', body: fd });
      const j = await r.json();
      if (j.ok) {
        form.current?.reset();
        setMsg({ kind: 'ok', text: notify ? 'Lesson posted! Discord alerts are going out ✦' : 'Lesson posted ✦' });
        router.refresh();
      } else {
        setMsg({ kind: 'err', text: j.error ?? 'Something went wrong.' });
      }
    } catch (err) {
      setMsg({ kind: 'err', text: err instanceof Error && err.message ? err.message : 'No connection. Try again.' });
    }
    setBusy(false);
  }

  async function remove(id: string, title: string) {
    if (!window.confirm(`Delete "${title}"? This can't be undone.`)) return;
    await fetch(`/api/lessons?id=${id}`, { method: 'DELETE' });
    router.refresh();
  }

  return (
    <div className="two-col">
      <form ref={form} className="card stack" onSubmit={submit}>
        <span className="tape" />
        <h2 style={{ margin: 0, fontFamily: "'Bowlby One', sans-serif", fontWeight: 400 }}>new lesson</h2>
        <div>
          <label htmlFor="title">title</label>
          <input id="title" name="title" className="input" required maxLength={120} placeholder="e.g. modeling a puffer jacket" />
        </div>
        <div>
          <label htmlFor="summary">summary (shows on the card and in the alert)</label>
          <input id="summary" name="summary" className="input" maxLength={240} />
        </div>
        <div>
          <label htmlFor="video">protected video (can&apos;t be downloaded, watermarked with the student&apos;s name)</label>
          <input id="video" name="video" className="input" type="file" accept="video/mp4,video/webm,video/quicktime" />
          <p className="muted small" style={{ margin: '6px 0 0' }}>.mp4 works best. Free Supabase plan: up to 50 MB per video.</p>
        </div>
        <div>
          <label htmlFor="video_url">or a video link (unlisted YouTube). Easier to download.</label>
          <input id="video_url" name="video_url" className="input" type="url" placeholder="https://youtu.be/..." />
        </div>
        <div>
          <label htmlFor="cover">cover (image up to 4 MB)</label>
          <input id="cover" name="cover" className="input" type="file" accept="image/*" />
        </div>
        <div>
          <label htmlFor="body">content</label>
          <textarea
            id="body"
            name="body"
            placeholder={'Write the lesson here.\n\nLeave a blank line between paragraphs.\n\n# Start a line with # to make it a heading'}
          />
        </div>
        <label className="switch">
          <input type="checkbox" name="notify" defaultChecked />
          notify students on Discord
        </label>
        {msg && <div className={`notice ${msg.kind}`}>{msg.text}</div>}
        <button className="btn btn-pink" disabled={busy}>{busy ? 'posting...' : 'post lesson'}</button>
      </form>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>your lessons</h3>
        {lessons.length === 0 && <p className="muted">None yet.</p>}
        {lessons.map((l) => (
          <div key={l.id} className="list-row">
            <Link href={`/lessons/${l.id}`} style={{ textDecoration: 'none' }}>{l.title}</Link>
            <button className="linklike small" onClick={() => remove(l.id, l.title)}>delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}
