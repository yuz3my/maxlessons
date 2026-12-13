import { NextResponse } from 'next/server';
import { getSession } from '@/lib/session';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { normalizeCode } from '@/lib/codes';

export async function POST(req: Request) {
  const { user, profile } = await getSession();
  if (!user || !profile) return NextResponse.json({ ok: false, error: 'Log in first.' }, { status: 401 });
  if (profile.unlocked) return NextResponse.json({ ok: false, error: 'Your account is already unlocked ✦ hold on to that code.' }, { status: 400 });

  const { code } = await req.json().catch(() => ({}));
  const clean = normalizeCode(String(code ?? ''));
  if (!clean) return NextResponse.json({ ok: false, error: 'Paste your code.' }, { status: 400 });

  const db = supabaseAdmin();
  // "is used_by null" deixa isso atômico: dois cliques ao mesmo tempo não usam o código duas vezes.
  const { data: used } = await db
    .from('codes')
    .update({ used_by: user.id, used_at: new Date().toISOString() })
    .eq('code', clean)
    .is('used_by', null)
    .select('code, roblox_user_id, roblox_username')
    .maybeSingle();

  if (!used) {
    const { data: exists } = await db.from('codes').select('code').eq('code', clean).maybeSingle();
    return NextResponse.json(
      { ok: false, error: exists ? 'This code has already been used.' : 'Invalid code. Make sure you copied it exactly.' },
      { status: 400 },
    );
  }

  await db.from('profiles').update({
    unlocked: true,
    roblox_user_id: used.roblox_user_id,
    roblox_username: used.roblox_username,
  }).eq('id', user.id);
  return NextResponse.json({ ok: true });
}
