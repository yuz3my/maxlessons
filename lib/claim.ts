import { supabaseAdmin } from './supabase/admin';
import { checkGamepass, getProfileDescription, resolveUsername, type RobloxUser } from './roblox';
import { generateCode, generatePhrase } from './codes';

type Fail = { ok: false; error: string };
export type StartResult = { ok: true; phrase: string; robloxName: string } | Fail;
export type VerifyResult = { ok: true; code: string; robloxName: string } | Fail;

const fail = (error: string): Fail => ({ ok: false, error });
const USERNAME_RE = /^[A-Za-z0-9_]{3,20}$/;

async function lookup(username: string): Promise<RobloxUser | Fail> {
  if (!USERNAME_RE.test(username)) return fail("That doesn't look like a valid Roblox username.");
  try {
    const user = await resolveUsername(username);
    return user ?? fail("Couldn't find that user on Roblox. Make sure you typed the username, not the display name.");
  } catch {
    return fail("Roblox isn't responding right now. Try again in a few seconds.");
  }
}

async function alreadyRedeemed(robloxId: number) {
  const { data } = await supabaseAdmin()
    .from('codes').select('code').eq('roblox_user_id', robloxId).maybeSingle();
  return !!data;
}

/**
 * Passo 1: gera uma frase que a pessoa cola na bio do Roblox.
 * Isso prova que a conta é dela (ninguém consegue pegar o código usando o username de outra pessoa).
 * requesterKey = "web:<id do usuário>" ou "discord:<id do discord>".
 */
export async function startClaim(username: string, requesterKey: string): Promise<StartResult> {
  if (!process.env.ROBLOX_GAMEPASS_ID) return fail("Sales aren't open yet. Check back soon!");
  const user = await lookup(username);
  if ('ok' in user) return user;
  if (await alreadyRedeemed(user.id)) return fail('This Roblox account has already claimed a code.');

  const db = supabaseAdmin();
  const { data: existing } = await db
    .from('claims').select('phrase')
    .eq('roblox_user_id', user.id).eq('requester_key', requesterKey).maybeSingle();

  const phrase: string = existing?.phrase ?? generatePhrase();
  const { error } = await db.from('claims').upsert(
    { roblox_user_id: user.id, roblox_username: user.name, requester_key: requesterKey, phrase },
    { onConflict: 'roblox_user_id,requester_key' },
  );
  if (error) return fail("Couldn't save right now. Try again.");
  return { ok: true, phrase, robloxName: user.name };
}

/** Passo 2: confere a frase na bio + o gamepass no inventário e gera o código único. */
export async function verifyClaim(
  username: string,
  requesterKey: string,
  issuedTo: string,
): Promise<VerifyResult> {
  if (!process.env.ROBLOX_GAMEPASS_ID) return fail("Sales aren't open yet. Check back soon!");
  const user = await lookup(username);
  if ('ok' in user) return user;

  const db = supabaseAdmin();
  const { data: claim } = await db
    .from('claims').select('phrase')
    .eq('roblox_user_id', user.id).eq('requester_key', requesterKey).maybeSingle();
  if (!claim) return fail('Generate your verification phrase first (step 2).');
  if (await alreadyRedeemed(user.id)) return fail('This Roblox account has already claimed a code.');

  try {
    const bio = (await getProfileDescription(user.id)).toLowerCase();
    if (!bio.includes(String(claim.phrase).toLowerCase())) {
      return fail(
        `Couldn't find the phrase "${claim.phrase}" in your Roblox profile bio (About). ` +
        'Save your bio and wait a few seconds before trying again.',
      );
    }

    const status = await checkGamepass(user.id, process.env.ROBLOX_GAMEPASS_ID!);
    if (status === 'private') {
      return fail(
        'Your Roblox inventory is private. Go to Settings → Privacy → ' +
        '"Who can see my inventory?" → Everyone, then try again.',
      );
    }
    if (status === 'not_owned') {
      return fail("The gamepass isn't in your inventory yet. If you just bought it, give it a minute.");
    }
  } catch {
    return fail("Roblox isn't responding right now. Try again in a few seconds.");
  }

  for (let i = 0; i < 3; i++) {
    const code = generateCode();
    const { error } = await db.from('codes').insert({
      code, roblox_user_id: user.id, roblox_username: user.name, issued_to: issuedTo,
    });
    if (!error) {
      await db.from('claims').delete().eq('roblox_user_id', user.id);
      return { ok: true, code, robloxName: user.name };
    }
    if (error.code === '23505' && error.message.includes('roblox_user_id')) {
      return fail('This Roblox account has already claimed a code.');
    }
  }
  return fail("Couldn't generate your code. Try again.");
}
