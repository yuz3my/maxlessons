'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import Avatar from '@/components/Avatar';

type Props = {
  name: string;
  displayName: string;
  pronouns: string;
  bio: string;
  avatar: string | null;
  hasCustomAvatar: boolean;
  hasDiscordAvatar: boolean;
};

export default function ProfileForm(p: Props) {
  const router = useRouter();
  const [preview, setPreview] = useState<string | null>(p.avatar);
  const [remove, setRemove] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (f) { setPreview(URL.createObjectURL(f)); setRemove(false); }
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const fd = new FormData(e.currentTarget);
    if (remove) fd.set('remove_avatar', '1');
    try {
      const r = await fetch('/api/profile', { method: 'POST', body: fd });
      const j = await r.json();
      if (j.ok) { setMsg({ kind: 'ok', text: 'Profile saved ✦' }); router.refresh(); }
      else setMsg({ kind: 'err', text: j.error ?? 'Something went wrong.' });
    } catch {
      setMsg({ kind: 'err', text: 'No connection. Try again.' });
    }
    setBusy(false);
  }

  return (
    <form className="card stack" onSubmit={submit}>
      <span className="tape" />
      <div className="profile-head">
        <Avatar src={preview} name={p.name} size={84} />
        <div className="stack" style={{ gap: 8 }}>
          <label className="btn btn-ghost btn-small" style={{ margin: 0, cursor: 'pointer' }}>
            change picture
            <input type="file" name="avatar" accept="image/*" onChange={pick} hidden />
          </label>
          {p.hasCustomAvatar && !remove && (
            <button
              type="button"
              className="linklike small"
              onClick={() => { setRemove(true); setPreview(null); }}
            >
              {p.hasDiscordAvatar ? 'use my Discord picture' : 'remove picture'}
            </button>
          )}
        </div>
      </div>

      <div className="two-fields">
        <div>
          <label htmlFor="display_name">display name</label>
          <input id="display_name" name="display_name" className="input" maxLength={40} defaultValue={p.displayName} placeholder={p.name} />
        </div>
        <div>
          <label htmlFor="pronouns">pronouns</label>
          <input id="pronouns" name="pronouns" className="input" maxLength={30} defaultValue={p.pronouns} placeholder="e.g. she/her" />
        </div>
      </div>
      <div>
        <label htmlFor="bio">about you</label>
        <textarea id="bio" name="bio" maxLength={300} defaultValue={p.bio} style={{ minHeight: 100 }} placeholder="what do you want to make? ✦" />
      </div>
      {msg && <div className={`notice ${msg.kind}`}>{msg.text}</div>}
      <button className="btn btn-pink" disabled={busy}>{busy ? 'saving...' : 'save profile'}</button>
    </form>
  );
}
