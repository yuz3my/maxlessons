import type { User } from '@supabase/supabase-js';
import { supabaseServer } from './supabase/server';
import { supabaseAdmin } from './supabase/admin';

export type Profile = {
  id: string;
  email: string | null;
  role: 'student' | 'teacher';
  unlocked: boolean;
  discord_id: string | null;
  discord_name: string | null;
  notify_discord: boolean;
};

export function discordFromUser(user: User) {
  const idt = user.identities?.find((i) => i.provider === 'discord');
  if (!idt) return null;
  const d = (idt.identity_data ?? {}) as Record<string, any>;
  return {
    id: String(d.provider_id ?? d.sub ?? idt.id),
    name: (d.custom_claims?.global_name ?? d.full_name ?? d.name ?? null) as string | null,
  };
}

/** Cria o perfil (se faltar) e guarda o ID do Discord da pessoa, se ela tiver conectado. */
export async function syncProfile(user: User) {
  const db = supabaseAdmin();
  await db.from('profiles').upsert({ id: user.id, email: user.email ?? null }, { onConflict: 'id', ignoreDuplicates: true });
  const d = discordFromUser(user);
  if (d) await db.from('profiles').update({ discord_id: d.id, discord_name: d.name }).eq('id', user.id);
}

export async function getSession(): Promise<{ user: User | null; profile: Profile | null }> {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return { user: null, profile: null };

  const db = supabaseAdmin();
  let { data: profile } = await db.from('profiles').select('*').eq('id', user.id).maybeSingle();
  if (!profile || (!profile.discord_id && discordFromUser(user))) {
    await syncProfile(user);
    ({ data: profile } = await db.from('profiles').select('*').eq('id', user.id).maybeSingle());
  }
  return { user, profile: (profile as Profile) ?? null };
}
