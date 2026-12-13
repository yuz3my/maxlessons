'use client';

import Link from 'next/link';
import { useState } from 'react';

type Props = {
  gamepassUrl: string;
  discordName: string | null;
  email: string | null;
  discordInvite: string | null;
};

type Done = { sentVia: 'discord' | 'email' | null; sentTo?: string | null; code?: string };

export default function ClaimFlow({ gamepassUrl, discordName, email, discordInvite }: Props) {
  const [username, setUsername] = useState('');
  const [phrase, setPhrase] = useState<string | null>(null);
  const [robloxName, setRobloxName] = useState('');
  const [delivery, setDelivery] = useState<'discord' | 'email'>(discordName ? 'discord' : 'email');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState<Done | null>(null);
  const [copied, setCopied] = useState(false);

  async function post(url: string, body: object) {
    setBusy(true);
    setErr(null);
    try {
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const j = await r.json();
      if (!j.ok) setErr(j.error ?? 'Something went wrong.');
      return j;
    } catch {
      setErr('No connection. Try again.');
      return { ok: false };
    } finally {
      setBusy(false);
    }
  }

  async function start(e: React.FormEvent) {
    e.preventDefault();
    const j = await post('/api/claim/start', { username });
    if (j.ok) { setPhrase(j.phrase); setRobloxName(j.robloxName); }
  }

  async function verify() {
    const j = await post('/api/claim/verify', { username: robloxName, delivery });
    if (j.ok) setDone(j);
  }

  async function copy() {
    if (!phrase) return;
    await navigator.clipboard.writeText(phrase).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  if (done) {
    return (
      <div className="card stack">
        <span className="tape" />
        <h2 className="title chrome" style={{ fontSize: 40, margin: 0 }}>purchase confirmed ✦</h2>
        {done.sentVia === 'discord' && <p>Your code is in your Discord DMs ({done.sentTo}). You can remove the phrase from your Roblox bio now.</p>}
        {done.sentVia === 'email' && <p>Your code was sent to <b>{done.sentTo}</b>. Check your spam folder too. You can remove the phrase from your Roblox bio now.</p>}
        {!done.sentVia && done.code && (
          <>
            <p>We couldn&apos;t send it by DM or email, so here it is. Keep it safe, it only works once:</p>
            <div className="code-box">{done.code}</div>
          </>
        )}
        <Link className="btn btn-pink" href="/unlock">enter my code</Link>
      </div>
    );
  }

  return (
    <div className="stack">
      <div className={`card flow-step ${phrase ? 'done' : ''}`}>
        <div className="flow-n">1</div>
        <div className="flow-body">
          <h3>buy the gamepass on Roblox</h3>
          <p className="muted">Use the same Roblox account you&apos;ll verify with.</p>
          <a className="btn btn-chrome btn-small" href={gamepassUrl} target="_blank" rel="noreferrer">open the gamepass ↗</a>
        </div>
      </div>

      <div className={`card flow-step ${phrase ? 'done' : ''}`}>
        <div className="flow-n">2</div>
        <div className="flow-body">
          <h3>what&apos;s your Roblox username?</h3>
          <form className="row" onSubmit={start}>
            <input
              className="input"
              style={{ flex: 1, minWidth: 180 }}
              placeholder="e.g. yuz3my"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              disabled={!!phrase}
            />
            {!phrase && <button className="btn btn-pink" disabled={busy || !username.trim()}>{busy ? '...' : 'continue'}</button>}
          </form>
          {phrase && (
            <button className="linklike small" style={{ marginTop: 8 }} onClick={() => { setPhrase(null); setErr(null); }}>
              change username
            </button>
          )}
        </div>
      </div>

      {phrase && (
        <div className="card flow-step">
          <div className="flow-n">3</div>
          <div className="flow-body">
            <h3>prove that <b>{robloxName}</b> is yours</h3>
            <p className="muted" style={{ margin: 0 }}>Paste this phrase into your Roblox profile bio:</p>
            <div className="phrase">{phrase}</div>
            <button className="btn btn-ghost btn-small" onClick={copy}>{copied ? 'copied ✓' : 'copy phrase'}</button>
            <ol className="howto">
              <li>On Roblox, open your profile → <b>About</b> → edit.</li>
              <li>Paste the phrase and save. You can delete it once you get your code.</li>
              <li>Make your inventory public: Settings → Privacy → &quot;Who can see my inventory?&quot; → Everyone.</li>
            </ol>

            <p style={{ margin: '18px 0 0', fontWeight: 700 }}>where should we send your code?</p>
            <div className="choice">
              <label className={`${delivery === 'discord' ? 'on' : ''} ${!discordName ? 'off' : ''}`}>
                <input type="radio" name="d" disabled={!discordName} checked={delivery === 'discord'} onChange={() => setDelivery('discord')} />
                Discord DM {discordName ? `(${discordName})` : ''}
              </label>
              <label className={delivery === 'email' ? 'on' : ''}>
                <input type="radio" name="d" checked={delivery === 'email'} onChange={() => setDelivery('email')} />
                email {email ? `(${email})` : ''}
              </label>
            </div>
            {!discordName && (
              <p className="muted small">To get it by DM, connect your Discord in <Link href="/account">account</Link>.</p>
            )}
            {discordName && delivery === 'discord' && discordInvite && (
              <p className="muted small">
                The bot can only DM you if you&apos;re in <a href={discordInvite} target="_blank" rel="noreferrer">Max&apos;s server</a>.
              </p>
            )}
            <button className="btn btn-pink" onClick={verify} disabled={busy}>{busy ? 'checking...' : 'verify purchase'}</button>
          </div>
        </div>
      )}

      {err && <div className="notice err">{err}</div>}
    </div>
  );
}
