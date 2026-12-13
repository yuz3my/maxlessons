import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';
import { syncProfile } from '@/lib/session';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  const nextParam = url.searchParams.get('next') ?? '/lessons';
  const next = nextParam.startsWith('/') && !nextParam.startsWith('//') ? nextParam : '/lessons';

  const fail = (msg: string) => {
    const to = new URL('/login', url.origin);
    to.searchParams.set('error', msg);
    return NextResponse.redirect(to);
  };

  // Supabase/Discord mandaram um erro de volta
  const oauthError = url.searchParams.get('error_description') ?? url.searchParams.get('error');
  if (oauthError) return fail(oauthError);
  if (!code) return fail('No login code came back. Try again.');

  const sb = await supabaseServer();
  const { data, error } = await sb.auth.exchangeCodeForSession(code);
  if (error) return fail(error.message);
  if (data.user) await syncProfile(data.user);

  return NextResponse.redirect(new URL(next, url.origin));
}
