import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';
import { syncProfile } from '@/lib/session';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  const nextParam = url.searchParams.get('next') ?? '/lessons';
  const next = nextParam.startsWith('/') && !nextParam.startsWith('//') ? nextParam : '/lessons';

  if (code) {
    const sb = await supabaseServer();
    const { data } = await sb.auth.exchangeCodeForSession(code);
    if (data.user) await syncProfile(data.user);
  }
  return NextResponse.redirect(new URL(next, url.origin));
}
