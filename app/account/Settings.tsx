'use client';

import Link from 'next/link';
import { useState } from 'react';
import { supabaseBrowser } from '@/lib/supabase/client';

type Props = {
  email: string | null;
  unlocked: boolean;
  discordName: string | null;
  robloxName: string | null;
  notify: boolean;
  discordInvite: string | null;
};

export default function Settings({ email, unlocked, discordName, robloxName, notify, discordInvite }: Props) {
  const [on, setOn] = useState(notify);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  async function linkDiscord() {
    const { error } = await supabaseBrowser().auth.linkIdentity({
      provider: 'discord',
      options: { redirectTo: `${location.origin}/auth/callback?next=/account`, scopes: 'identify email' },
    });
    if (error) setMsg({ kind: 'err', text: "Couldn't connect Discord right now." });
  }

  async function toggle(next: boolean) {
    setBusy(true);
    setMsg(null);
    const r = await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ notify_discord: next }),
    });
    const j = await r.json().catch(() => ({ ok: false }));
    if (j.ok) {
      setOn(next);
      if (next && j.dmWorks === false) {
        setMsg({ kind: 'err', text: "Turned on, but we couldn't DM you. Join Max's server and allow DMs from server members." });
      } else if (next) {
        setMsg({ kind: 'ok', text: 'Done! We sent you a test DM.' });
      }
    } else {
      setMsg({ kind: 'err', text: j.error ?? 'Something went wrong.' });
    }
    setBusy(false);
  }

  return (
    <div className="stack">
      <div className="card">
        <div className="list-row"><span className="muted">email</span><b>{email ?? '—'}</b></div>
        <div className="list-row">
          <span className="muted">lessons</span>
          {unlocked ? <b style={{ color: 'var(--acid)' }}>unlocked ✦</b> : <Link href="/buy" className="btn btn-pink btn-small">unlock</Link>}
        </div>
        <div className="list-row">
          <span className="muted">roblox</span>
          <b>{robloxName ?? <span className="muted small">linked when you redeem your code</span>}</b>
        </div>
        <div className="list-row">
          <span className="muted">discord</span>
          {discordName ? <b>{discordName}</b> : <button className="btn btn-discord btn-small" style={{ width: 'auto' }} onClick={linkDiscord}>connect discord</button>}
        </div>
      </div>

      <div className="card stack">
        <h3 style={{ margin: 0 }}>new lesson alerts</h3>
        <label className="switch">
          <input type="checkbox" checked={on} disabled={!discordName || busy} onChange={(e) => toggle(e.target.checked)} />
          DM me on Discord when Max posts a new lesson
        </label>
        {!discordName && <p className="muted small" style={{ margin: 0 }}>Connect your Discord to turn this on.</p>}
        {discordInvite && (
          <p className="muted small" style={{ margin: 0 }}>
            You need to be in <a href={discordInvite} target="_blank" rel="noreferrer" style={{ color: 'var(--pink2)' }}>Max&apos;s server</a> to get the DMs.
          </p>
        )}
        {msg && <div className={`notice ${msg.kind}`}>{msg.text}</div>}
      </div>
    </div>
  );
}
