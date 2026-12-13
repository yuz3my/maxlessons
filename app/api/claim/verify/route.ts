import { NextResponse } from 'next/server';
import { getSession } from '@/lib/session';
import { verifyClaim } from '@/lib/claim';
import { sendDM } from '@/lib/discord';
import { sendEmail } from '@/lib/email';
import { codeDM, codeEmail } from '@/lib/messages';

export async function POST(req: Request) {
  const { user, profile } = await getSession();
  if (!user || !profile) return NextResponse.json({ ok: false, error: 'Log in first.' }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const username = String(body.username ?? '').trim();
  const delivery = body.delivery === 'discord' ? 'discord' : 'email';

  const res = await verifyClaim(username, `web:${user.id}`, `web:${user.id}`);
  if (!res.ok) return NextResponse.json(res, { status: 400 });

  // Entrega o código por DM ou email. Se nada funcionar, mostra na tela.
  let sentVia: 'discord' | 'email' | null = null;
  if (delivery === 'discord' && profile.discord_id) {
    if (await sendDM(profile.discord_id, codeDM(res.code, res.robloxName))) sentVia = 'discord';
  }
  if (!sentVia && user.email) {
    if (await sendEmail(user.email, 'Your Max Commissions Lessons code ✦', codeEmail(res.code, res.robloxName))) {
      sentVia = 'email';
    }
  }

  return NextResponse.json({
    ok: true,
    sentVia,
    sentTo: sentVia === 'email' ? user.email : sentVia === 'discord' ? profile.discord_name : null,
    code: sentVia ? undefined : res.code,
  });
}
