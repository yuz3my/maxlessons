'use client';

import { useState } from 'react';

export default function RedeemForm() {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      const r = await fetch('/api/redeem', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) });
      const j = await r.json();
      if (j.ok) window.location.href = '/lessons';
      else setErr(j.error ?? 'Something went wrong.');
    } catch {
      setErr('No connection. Try again.');
    }
    setBusy(false);
  }

  return (
    <form className="card stack" onSubmit={submit}>
      <span className="tape" />
      <div>
        <label htmlFor="code">your code</label>
        <input
          id="code"
          className="input"
          style={{ fontFamily: "'Bowlby One', sans-serif", letterSpacing: '.06em', fontSize: 20, textTransform: 'uppercase' }}
          placeholder="MAX-XXXX-XXXX-XXXX"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          required
          autoComplete="off"
        />
      </div>
      {err && <div className="notice err">{err}</div>}
      <button className="btn btn-pink" disabled={busy}>{busy ? '...' : 'unlock the lessons'}</button>
    </form>
  );
}
