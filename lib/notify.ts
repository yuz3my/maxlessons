import { supabaseAdmin } from './supabase/admin';
import { sendDM, sleep } from './discord';
import { lessonDM, type LessonLite } from './messages';

/** Manda DM pra todo mundo que desbloqueou e ligou as notificações. */
export async function notifyNewLesson(lesson: LessonLite) {
  const { data } = await supabaseAdmin()
    .from('profiles')
    .select('discord_id')
    .eq('notify_discord', true)
    .eq('unlocked', true)
    .not('discord_id', 'is', null);

  let sent = 0;
  for (const p of data ?? []) {
    if (await sendDM(p.discord_id as string, lessonDM(lesson))) sent++;
    await sleep(300); // devagar pra não tomar rate limit do Discord
  }
  return sent;
}
