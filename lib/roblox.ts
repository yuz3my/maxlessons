// Chamadas públicas da API do Roblox.
// ROBLOX_DOMAIN permite trocar para um proxy (ex.: roproxy.com) se o Roblox bloquear a Vercel.
const domain = () => process.env.ROBLOX_DOMAIN || 'roblox.com';
const api = (sub: string) => `https://${sub}.${domain()}`;

export type RobloxUser = { id: number; name: string; displayName: string };

export async function resolveUsername(username: string): Promise<RobloxUser | null> {
  const r = await fetch(`${api('users')}/v1/usernames/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ usernames: [username], excludeBannedUsers: true }),
    cache: 'no-store',
  });
  if (!r.ok) throw new Error(`roblox_users_${r.status}`);
  const j = await r.json();
  const u = j?.data?.[0];
  return u ? { id: Number(u.id), name: String(u.name), displayName: String(u.displayName) } : null;
}

export async function getProfileDescription(userId: number): Promise<string> {
  const r = await fetch(`${api('users')}/v1/users/${userId}`, { cache: 'no-store' });
  if (!r.ok) throw new Error(`roblox_profile_${r.status}`);
  const j = await r.json();
  return String(j?.description ?? '');
}

/** Olha o inventário da pessoa e diz se ela tem o gamepass. */
export async function checkGamepass(
  userId: number,
  gamepassId: string,
): Promise<'owned' | 'not_owned' | 'private'> {
  const r = await fetch(
    `${api('inventory')}/v1/users/${userId}/items/GamePass/${gamepassId}`,
    { cache: 'no-store' },
  );
  if (r.status === 403) return 'private';
  if (!r.ok) throw new Error(`roblox_inventory_${r.status}`);
  const j = await r.json();
  return Array.isArray(j?.data) && j.data.length > 0 ? 'owned' : 'not_owned';
}
