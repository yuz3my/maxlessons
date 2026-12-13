// Bot do Max Commissions Lessons — roda na Discloud.
// Comandos: /buy, /claim, /verify. A verificação de verdade acontece no site (rota /api/bot).

import {
  ActivityType, Client, EmbedBuilder, Events, GatewayIntentBits, MessageFlags,
} from 'discord.js';

try { process.loadEnvFile(); } catch { /* na Discloud as variáveis podem vir do painel */ }

const { DISCORD_BOT_TOKEN, SITE_URL, BOT_API_SECRET } = process.env;
if (!DISCORD_BOT_TOKEN || !SITE_URL || !BOT_API_SECRET) {
  console.error('Faltou DISCORD_BOT_TOKEN, SITE_URL ou BOT_API_SECRET no .env');
  process.exit(1);
}

const site = SITE_URL.replace(/\/$/, '');
const PINK = 0xff2e88;
const ephemeral = { flags: MessageFlags.Ephemeral };

const usernameOpt = [{ type: 3, name: 'username', description: 'Your Roblox username', required: true }];
const commands = [
  { name: 'buy', description: 'How to buy Max Commissions Lessons' },
  { name: 'claim', description: 'Start verifying your Roblox purchase', options: usernameOpt },
  { name: 'verify', description: 'Check your purchase and get your code by DM', options: usernameOpt },
];

async function api(body) {
  try {
    const r = await fetch(`${site}/api/bot`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-bot-secret': BOT_API_SECRET },
      body: JSON.stringify(body),
    });
    return await r.json();
  } catch {
    return { ok: false, error: "The site isn't responding right now. Try again in a bit." };
  }
}

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once(Events.ClientReady, async (c) => {
  await c.application.commands.set(commands); // registra os comandos sozinho
  c.user.setActivity('max commissions lessons ✦', { type: ActivityType.Watching });
  console.log(`✦ online como ${c.user.tag}`);
});

client.on(Events.InteractionCreate, async (i) => {
  if (!i.isChatInputCommand()) return;

  try {
    if (i.commandName === 'buy') {
      const info = await api({ action: 'info' });
      if (!info.ok) return i.reply({ ...ephemeral, content: `✖ ${info.error}` });
      if (!info.open) {
        return i.reply({ ...ephemeral, content: '**Max Commissions Lessons ✦**\n\nSales open soon! Check back later.' });
      }
      return i.reply({
        ...ephemeral,
        content:
          '**Max Commissions Lessons ✦**\n\n' +
          `1. Buy the gamepass: ${info.gamepassUrl}\n` +
          '2. Use `/claim` with your Roblox username\n' +
          '3. Paste the phrase into your Roblox bio and use `/verify`\n' +
          `4. Get your code by DM and unlock at ${site}/unlock`,
      });
    }

    if (i.commandName === 'claim' || i.commandName === 'verify') {
      await i.deferReply(ephemeral);
      const username = i.options.getString('username', true).trim();
      const r = await api({ action: i.commandName, username, discordId: i.user.id });
      if (!r.ok) return i.editReply(`✖ ${r.error}`);

      if (i.commandName === 'claim') {
        return i.editReply(
          `**Almost there ✦**\n\n1. Paste this phrase into the bio (About) of the Roblox profile **${r.robloxName}**:\n` +
          `\`\`\`${r.phrase}\`\`\`\n` +
          '2. Make your inventory public (Settings → Privacy).\n' +
          `3. Use \`/verify username:${r.robloxName}\`.`,
        );
      }

      const embed = new EmbedBuilder()
        .setTitle('your code is here ✦')
        .setColor(PINK)
        .setDescription(
          `Purchase confirmed for **${r.robloxName}** on Roblox.\n\n` +
          `Your code:\n\`\`\`${r.code}\`\`\`\n` +
          `Enter it at ${site}/unlock. It only works once, so don't share it.`,
        )
        .setFooter({ text: 'Max Commissions Lessons' });

      try {
        await i.user.send({ embeds: [embed] });
        return i.editReply('✦ Purchase confirmed! Your code is in your DMs. You can remove the phrase from your bio now.');
      } catch {
        return i.editReply(
          `✦ Purchase confirmed! I couldn't DM you, so here it is (only you can see this):\n\`\`\`${r.code}\`\`\`\nEnter it at ${site}/unlock`,
        );
      }
    }
  } catch (err) {
    console.error(err);
    const msg = { ...ephemeral, content: '✖ Something went wrong. Try again.' };
    if (i.deferred || i.replied) await i.editReply(msg.content).catch(() => {});
    else await i.reply(msg).catch(() => {});
  }
});

client.login(DISCORD_BOT_TOKEN);
