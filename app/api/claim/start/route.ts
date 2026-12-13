import { NextResponse } from 'next/server';
import { getSession } from '@/lib/session';
import { startClaim } from '@/lib/claim';

export async function POST(req: Request) {
  const { user } = await getSession();
  if (!user) return NextResponse.json({ ok: false, error: 'Log in first.' }, { status: 401 });

  const { username } = await req.json().catch(() => ({}));
  const res = await startClaim(String(username ?? '').trim(), `web:${user.id}`);
  return NextResponse.json(res, { status: res.ok ? 200 : 400 });
}
