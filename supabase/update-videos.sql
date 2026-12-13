-- Rode UMA vez no SQL Editor: vídeos protegidos.
alter table public.lessons add column if not exists video_path text;

-- Bucket PRIVADO (public = false): só abre com link temporário gerado pelo site.
insert into storage.buckets (id, name, public)
values ('lesson-videos', 'lesson-videos', false)
on conflict (id) do update set public = false;
