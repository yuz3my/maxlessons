const API = 'https://discord.com/api/v10';

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function bot(path: string, init: RequestInit = {}, retry = true): Promise<Response> {
  const r = await fetch(API + path, {
    ...init,
    headers: {
      Authorization: `Bot ${process.env.DISCORD_BOT_TOKEN}`,
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
  });
  if (r.status === 429 && retry) {
    const j = (await r.json().catch(() => ({}))) as { retry_after?: number };
    await sleep((j.retry_after ?? 1) * 1000);
    return bot(path, init, false);
  }
  return r;
}

/** Manda DM. A pessoa precisa estar em algum servidor com o bot e aceitar DMs desse servidor. */
export async function sendDM(userId: string, message: object): Promise<boolean> {
  if (!process.env.DISCORD_BOT_TOKEN) return false;
  try {
    const ch = await bot('/users/@me/channels', {
      method: 'POST',
      body: JSON.stringify({ recipient_id: userId }),
    });
    if (!ch.ok) return false;
    const { id } = (await ch.json()) as { id: string };
    const m = await bot(`/channels/${id}/messages`, { method: 'POST', body: JSON.stringify(message) });
    return m.ok;
  } catch {
    return false;
  }
}
