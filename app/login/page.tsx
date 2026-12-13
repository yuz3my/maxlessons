'use client';

import { useEffect, useState } from 'react';
import { supabaseBrowser } from '@/lib/supabase/client';

function nextPath() {
  const n = new URLSearchParams(window.location.search).get('next') ?? '/lessons';
  return n.startsWith('/') && !n.startsWith('//') ? n : '/lessons';
}

export default function Login() {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // Mostra o erro que voltou do login com Discord
  useEffect(() => {
    const e = new URLSearchParams(window.location.search).get('error');
    if (e) setMsg({ kind: 'err', text: `Login failed: ${e}` });
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const sb = supabaseBrowser();
    const next = nextPath();
    if (mode === 'login') {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) setMsg({ kind: 'err', text: 'Wrong email or password.' });
      else window.location.href = next;
    } else {
      const { data, error } = await sb.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
      });
      if (error) setMsg({ kind: 'err', text: error.message });
      else if (data.session) window.location.href = next;
      else setMsg({ kind: 'ok', text: 'Account created! Check your email to confirm it, then log in here.' });
    }
    setBusy(false);
  }

  async function discord() {
    await supabaseBrowser().auth.signInWithOAuth({
      provider: 'discord',
      options: {
        redirectTo: `${location.origin}/auth/callback?next=${encodeURIComponent(nextPath())}`,
        scopes: 'identify email',
      },
    });
  }

  return (
    <section className="container narrow page" style={{ maxWidth: 460 }}>
      <span className="tag">{mode === 'login' ? 'welcome back' : 'new here?'}</span>
      <h1 className="title chrome">{mode === 'login' ? 'log in' : 'sign up'}</h1>

      <div className="card stack">
        <button className="btn btn-discord" onClick={discord} type="button">continue with discord</button>
        <p className="muted small" style={{ margin: 0 }}>
          With Discord you get your code and new-lesson alerts by DM.
        </p>
        <div className="divider">or with email</div>
        <form className="stack" onSubmit={submit}>
          <div>
            <label htmlFor="email">email</label>
            <input id="email" className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label htmlFor="pw">password</label>
            <input id="pw" className="input" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          {msg && <div className={`notice ${msg.kind}`}>{msg.text}</div>}
          <button className="btn btn-pink full" disabled={busy}>{busy ? '...' : mode === 'login' ? 'log in' : 'create account'}</button>
        </form>
        <button className="linklike" type="button" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setMsg(null); }}>
          {mode === 'login' ? "don't have an account? sign up" : 'already have an account? log in'}
        </button>
      </div>
    </section>
  );
}
