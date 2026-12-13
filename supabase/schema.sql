-- Max Commissions Lessons — rode tudo isso no SQL Editor do Supabase.

-- ── Perfis ─────────────────────────────────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  role text not null default 'student' check (role in ('student', 'teacher')),
  unlocked boolean not null default false,
  discord_id text,
  discord_name text,
  notify_discord boolean not null default false,
  display_name text,
  pronouns text,
  bio text,
  avatar_url text,
  discord_avatar text,
  roblox_user_id bigint,
  roblox_username text,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── Lessons ────────────────────────────────────────────
create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  summary text,
  body text,
  video_url text,
  cover_url text,
  video_path text,
  published boolean not null default true,
  author_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- ── Verificação de compra (frase na bio do Roblox) ─────
create table if not exists public.claims (
  id bigserial primary key,
  roblox_user_id bigint not null,
  roblox_username text not null,
  requester_key text not null,           -- "web:<uuid>" ou "discord:<id>"
  phrase text not null,
  created_at timestamptz not null default now(),
  unique (roblox_user_id, requester_key)
);

-- ── Códigos únicos (1 por conta do Roblox, uso único) ──
create table if not exists public.codes (
  code text primary key,
  roblox_user_id bigint not null unique,
  roblox_username text,
  issued_to text,
  created_at timestamptz not null default now(),
  used_by uuid references public.profiles(id) on delete set null,
  used_at timestamptz
);

-- ── Segurança (RLS) ────────────────────────────────────
-- Tudo que escreve passa pelas rotas da API (service role).
alter table public.profiles enable row level security;
alter table public.lessons  enable row level security;
alter table public.claims   enable row level security;
alter table public.codes    enable row level security;

drop policy if exists "ver o proprio perfil" on public.profiles;
create policy "ver o proprio perfil" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "lessons so pra quem desbloqueou" on public.lessons;
create policy "lessons so pra quem desbloqueou" on public.lessons
  for select using (
    exists (select 1 from public.profiles p
            where p.id = auth.uid() and (p.unlocked or p.role = 'teacher'))
  );
-- claims e codes: sem policy = ninguém acessa pelo navegador.

-- ── Capas das lessons ──────────────────────────────────
insert into storage.buckets (id, name, public)
values ('lesson-covers', 'lesson-covers', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

-- Vídeos protegidos: bucket PRIVADO
insert into storage.buckets (id, name, public)
values ('lesson-videos', 'lesson-videos', false)
on conflict (id) do update set public = false;

-- ── Depois que a Max criar a conta dela no site, rode: ─
-- update public.profiles set role = 'teacher' where email = 'EMAIL_DA_MAX@exemplo.com';

-- ── Permissões (projetos novos do Supabase não liberam tabelas novas sozinhos) ──
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant select on public.profiles, public.lessons to authenticated;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
