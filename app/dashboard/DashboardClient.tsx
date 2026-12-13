'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';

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
      const r = await fetch('/api/lessons', { method: 'POST', body: fd });
      const j = await r.json();
      if (j.ok) {
        form.current?.reset();
        setMsg({ kind: 'ok', text: notify ? 'Lesson posted! Discord alerts are going out ✦' : 'Lesson posted ✦' });
        router.refresh();
      } else {
        setMsg({ kind: 'err', text: j.error ?? 'Something went wrong.' });
      }
    } catch {
      setMsg({ kind: 'err', text: 'No connection. Try again.' });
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
          <label htmlFor="video_url">video link (unlisted YouTube, or .mp4)</label>
          <input id="video_url" name="video_url" className="input" type="url" placeholder="https://youtu.be/..." />
        </div>
        <div>
          <label htmlFor="cover">cover (image up to 5 MB)</label>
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
