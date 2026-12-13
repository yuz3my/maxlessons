import { NextResponse } from 'next/server';
import { timingSafeEqual } from 'crypto';
import { startClaim, verifyClaim } from '@/lib/claim';

// O bot da Discloud chama essa rota pra fazer as verificações.
// Ela só responde se o bot mandar a senha certa (BOT_API_SECRET).

function authorized(req: Request) {
  const secret = process.env.BOT_API_SECRET ?? '';
  const sent = req.headers.get('x-bot-secret') ?? '';
  if (!secret || sent.length !== secret.length) return false;
  return timingSafeEqual(Buffer.from(sent), Buffer.from(secret));
}

export async function POST(req: Request) {
  if (!authorized(req)) return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });

  const b = await req.json().catch(() => ({}));
  const discordId = String(b.discordId ?? '');
  const username = String(b.username ?? '').trim();
  const key = `discord:${discordId}`;

  switch (b.action) {
    case 'info':
      return NextResponse.json({
        ok: true,
        open: !!process.env.ROBLOX_GAMEPASS_ID,
        gamepassUrl: process.env.NEXT_PUBLIC_GAMEPASS_URL ?? null,
        siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? null,
      });
    case 'claim':
      if (!/^\d+$/.test(discordId)) break;
      return NextResponse.json(await startClaim(username, key));
    case 'verify':
      if (!/^\d+$/.test(discordId)) break;
      return NextResponse.json(await verifyClaim(username, key, key));
  }
  return NextResponse.json({ ok: false, error: 'bad request' }, { status: 400 });
}
