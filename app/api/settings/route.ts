import { NextResponse } from 'next/server';
import { getSession } from '@/lib/session';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { sendDM } from '@/lib/discord';

export async function POST(req: Request) {
  const { user, profile } = await getSession();
  if (!user || !profile) return NextResponse.json({ ok: false, error: 'Log in first.' }, { status: 401 });

  const { notify_discord } = await req.json().catch(() => ({}));
  const on = notify_discord === true;
  if (on && !profile.discord_id) {
    return NextResponse.json({ ok: false, error: 'Connect your Discord first.' }, { status: 400 });
  }

  // Ao ligar, manda uma DM de teste: se falhar, a pessoa provavelmente não está no servidor.
  let dmWorks: boolean | null = null;
  if (on && !profile.notify_discord) {
    dmWorks = await sendDM(profile.discord_id!, {
      content: "✦ Alerts are on! I'll message you here whenever Max posts a new lesson.",
    });
  }

  await supabaseAdmin().from('profiles').update({ notify_discord: on }).eq('id', user.id);
  return NextResponse.json({ ok: true, dmWorks });
}
