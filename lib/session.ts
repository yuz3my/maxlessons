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
  discord_avatar: string | null;
  notify_discord: boolean;
  display_name: string | null;
  pronouns: string | null;
  bio: string | null;
  avatar_url: string | null;
  roblox_user_id: number | null;
  roblox_username: string | null;
  created_at: string;
};

/** Nome pra mostrar: o que a pessoa escolheu → nome do Discord → começo do email. */
export function displayName(p: Pick<Profile, 'display_name' | 'discord_name' | 'email'> | null) {
  return p?.display_name || p?.discord_name || p?.email?.split('@')[0] || 'student';
}

/** Foto: a que a pessoa subiu → a do Discord. */
export function avatarOf(p: Pick<Profile, 'avatar_url' | 'discord_avatar'> | null) {
  return p?.avatar_url || p?.discord_avatar || null;
}

export function discordFromUser(user: User) {
  const idt = user.identities?.find((i) => i.provider === 'discord');
  if (!idt) return null;
  const d = (idt.identity_data ?? {}) as Record<string, any>;
  return {
    id: String(d.provider_id ?? d.sub ?? idt.id),
    name: (d.custom_claims?.global_name ?? d.full_name ?? d.name ?? null) as string | null,
    avatar: (d.avatar_url ?? d.picture ?? null) as string | null,
  };
}

// IDs do Discord de quem vira professora ao entrar (TEACHER_DISCORD_IDS="123,456").
function isTeacherDiscord(id: string | null | undefined) {
  if (!id) return false;
  return (process.env.TEACHER_DISCORD_IDS ?? '').split(',').map((s) => s.trim()).filter(Boolean).includes(id);
}

/** Cria o perfil (se faltar) e guarda os dados do Discord da pessoa, se ela tiver conectado. */
export async function syncProfile(user: User) {
  const db = supabaseAdmin();
  await db.from('profiles').upsert({ id: user.id, email: user.email ?? null }, { onConflict: 'id', ignoreDuplicates: true });
  const d = discordFromUser(user);
  if (d) {
    await db.from('profiles').update({
      discord_id: d.id,
      discord_name: d.name,
      discord_avatar: d.avatar,
      ...(isTeacherDiscord(d.id) ? { role: 'teacher' } : {}),
    }).eq('id', user.id);
  }
}

/**
 * profileError = true quando a pessoa está logada mas o perfil não carregou
 * (normalmente SUPABASE_SERVICE_ROLE_KEY errada ou schema.sql não rodado).
 */
export async function getSession(): Promise<{ user: User | null; profile: Profile | null; profileError: boolean }> {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return { user: null, profile: null, profileError: false };

  const db = supabaseAdmin();
  let { data: profile, error } = await db.from('profiles').select('*').eq('id', user.id).maybeSingle();
  if (error) {
    console.error('profile load failed:', error.message);
    return { user, profile: null, profileError: true };
  }

  const d = discordFromUser(user);
  const needsSync =
    !profile ||
    (d && (profile.discord_id !== d.id || profile.discord_avatar !== d.avatar)) ||
    (profile.role !== 'teacher' && isTeacherDiscord(d?.id));
  if (needsSync) {
    await syncProfile(user);
    ({ data: profile, error } = await db.from('profiles').select('*').eq('id', user.id).maybeSingle());
  }
  return { user, profile: (profile as Profile) ?? null, profileError: !!error || !profile };
}
