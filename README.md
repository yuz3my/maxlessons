# Max Commissions Lessons ✦

Site de lessons da Max: a pessoa compra o gamepass no Roblox, o site confere o inventário dela,
manda um código único por DM no Discord ou por email, e o código desbloqueia as lessons.
A Max tem um painel só dela pra postar lessons, e quem ligar os avisos recebe DM quando sai lesson nova.

O site é todo em inglês. Páginas: `/lessons`, `/buy`, `/unlock`, `/account`, `/dashboard`.

**Stack:** Next.js (Vercel) · Supabase (login + banco + capas) · bot do Discord na Discloud (pasta `discord-bot/`) · Resend (email)

---

## Como funciona a verificação

1. A pessoa entra no site (Discord ou email) e vai em **/buy** (ou usa `/claim` no Discord).
2. Digita o username do Roblox → o site gera uma frase tipo `max pink rain velvet`.
3. Ela cola a frase na **bio do Roblox** (prova que a conta é dela, então ninguém pega código usando o username de outra pessoa).
4. O site confere: frase na bio ✓ + gamepass no inventário ✓ + essa conta do Roblox ainda não pegou código ✓
5. Gera o código `MAX-XXXX-XXXX-XXXX` e manda por DM ou email (se os dois falharem, mostra na tela).
6. Em **/unlock** ela cola o código. Cada código funciona **uma vez só**, e cada conta do Roblox ganha **um código só**.

---

## Passo a passo pra colocar no ar

### 1. Supabase
1. Crie um projeto em [supabase.com](https://supabase.com).
2. **SQL Editor** → cole todo o `supabase/schema.sql` → Run.
3. **Authentication → Sign In / Providers**:
   - Email: ligado.
   - **Discord**: ligue e cole o Client ID e Client Secret do app do Discord (passo 2).
     Copie a *Callback URL* que o Supabase mostra.
   - Em **Authentication → Settings**, ligue **Allow manual linking** (pra quem entrou com email poder conectar o Discord depois).
4. **Authentication → URL Configuration**: Site URL = `https://SEU-SITE.vercel.app` e adicione `https://SEU-SITE.vercel.app/auth/callback` em Redirect URLs.
5. **Project Settings → API**: pegue a URL, a `anon key` e a `service_role key`.

### 2. Discord
Em [discord.com/developers/applications](https://discord.com/developers/applications) → New Application:
1. **OAuth2**: copie Client ID e Client Secret → cole no Supabase. Em Redirects, cole a Callback URL do Supabase.
2. **Bot**: Reset Token → copie (é o `DISCORD_BOT_TOKEN`).
3. Deixe **Interactions Endpoint URL** (em General Information) **vazio**, senão os comandos não chegam no bot.
4. Convide o bot pro servidor da Max: OAuth2 → URL Generator → marque `bot` + `applications.commands` → abra o link.
5. **Importante:** o bot só consegue mandar DM pra quem está num servidor com ele. Por isso o site mostra o convite do servidor.

### 3. Roblox (pode deixar pro final)
Enquanto `ROBLOX_GAMEPASS_ID` estiver vazio, o site funciona normal (login, painel, postar lessons, avisos),
mas a página /buy e o `/buy` do Discord mostram "sales open soon".
Pra testar uma lesson desbloqueada antes disso: `update public.profiles set unlocked = true where email = 'SEU_EMAIL';`

Pegue o número do gamepass no link dele: `roblox.com/game-pass/`**`12345678`**`/nome` → `ROBLOX_GAMEPASS_ID=12345678`.

### 4. Email (opcional, mas recomendado)
Crie conta no [resend.com](https://resend.com), verifique um domínio e gere uma API key.
Sem domínio próprio, o Resend só manda email pra você mesma, então nesse caso dá pra usar só o Discord
(se o email falhar, o código aparece na tela).

### 5. Vercel
1. Suba essa pasta pro GitHub e importe na [Vercel](https://vercel.com/new).
2. Em **Environment Variables**, cole tudo do `.env.example` preenchido.
3. Deploy.

### 6. Bot na Discloud
O bot (`/buy`, `/claim`, `/verify`) fica online na Discloud. O site continua mandando as DMs de lesson nova
usando o mesmo token, então essas funcionam mesmo se o bot estiver desligado.

1. Invente uma senha longa (ex.: gere em [passwordsgenerator.net](https://passwordsgenerator.net), 40+ caracteres).
   Coloque ela em `BOT_API_SECRET` nas variáveis da Vercel e faça redeploy.
2. Na pasta `discord-bot/`, renomeie `.env.example` para `.env` e preencha:
   o token do bot, o link do site e a **mesma** `BOT_API_SECRET`.
3. Selecione **os arquivos de dentro** da pasta (`index.js`, `package.json`, `discloud.config`, `.env`)
   e compacte em `.zip`. Não compacte a pasta em si e não inclua `node_modules`.
4. Na [Discloud](https://discloud.com), faça upload desse `.zip` (pelo painel do site ou pelo bot deles no Discord).
5. Quando aparecer `✦ online como ...` nos logs, os comandos já se registram sozinhos.
   Pode levar alguns minutos pra aparecerem no Discord.

### 7. Deixar a Max como professora
Depois que a Max criar a conta no site, rode no SQL Editor:
```sql
update public.profiles set role = 'teacher' where email = 'EMAIL_DA_MAX@exemplo.com';
```
Se ela entrou pelo Discord, é o email da conta do Discord dela. Aí aparece **max's dashboard** no menu.

---

## Rodar no computador
```bash
cp .env.example .env.local   # preencha
npm install
npm run dev                  # http://localhost:3000
```

## Se der problema
- **"O Roblox não respondeu"** direto na Vercel: troque `ROBLOX_DOMAIN=roproxy.com`.
- **"inventário privado"**: a pessoa precisa deixar o inventário visível pra Todos nas configurações de privacidade do Roblox.
- **Frase não encontrada**: o filtro do Roblox às vezes troca palavras por `###`. Clica em "change username" e gera outra frase.
- **Comandos não aparecem / "o aplicativo não respondeu"**: confira se o bot está online na Discloud e se a Interactions Endpoint URL está vazia.
- **"unauthorized" nos logs do bot**: a `BOT_API_SECRET` do bot e a da Vercel estão diferentes (ou faltou redeploy).
- **DM não chega**: a pessoa não está no servidor ou bloqueou DMs do servidor (Configurações do servidor → Privacidade → Mensagens diretas).

## Onde mexer
| O quê | Arquivo |
|---|---|
| Cores, fontes, chuva, fotos coladas | `app/globals.css` |
| Textos da página inicial | `app/page.tsx` |
| Mensagem da DM / email | `lib/messages.ts` |
| Regras da verificação | `lib/claim.ts` |
| Bot do Discord (Discloud) | `discord-bot/index.js` |
| Painel da Max | `app/dashboard/DashboardClient.tsx` |
