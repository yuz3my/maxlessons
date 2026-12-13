-- Rode isso UMA vez no SQL Editor (atualização: perfis personalizáveis + Roblox/Discord pra Max).

alter table public.profiles
  add column if not exists display_name text,
  add column if not exists pronouns text,
  add column if not exists bio text,
  add column if not exists avatar_url text,
  add column if not exists discord_avatar text,
  add column if not exists roblox_user_id bigint,
  add column if not exists roblox_username text;

-- Fotos de perfil
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

-- Quem já usou código ganha a conta do Roblox ligada ao perfil
update public.profiles p
set roblox_user_id = c.roblox_user_id, roblox_username = c.roblox_username
from public.codes c
where c.used_by = p.id and p.roblox_user_id is null;
