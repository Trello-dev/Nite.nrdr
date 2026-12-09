-- NITE.NRDR: schema inicial. Execute no SQL Editor do Supabase.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.news_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null default '',
  source_url text,
  published boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.creator_links (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  url text not null,
  platform text not null default 'TikTok',
  created_at timestamptz not null default now()
);

create table if not exists public.user_favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  item_type text not null,
  item_key text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, item_type, item_key)
);

alter table public.profiles enable row level security;
alter table public.news_posts enable row level security;
alter table public.creator_links enable row level security;
alter table public.user_favorites enable row level security;

grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.news_posts to authenticated;
grant select, insert, update, delete on public.creator_links to authenticated;
grant select, insert, delete on public.user_favorites to authenticated;

create policy "profiles_select_own" on public.profiles for select to authenticated
  using ((select auth.uid()) = id);
create policy "profiles_insert_own" on public.profiles for insert to authenticated
  with check ((select auth.uid()) = id);
create policy "profiles_update_own" on public.profiles for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "news_read_published_or_admin" on public.news_posts for select to authenticated
  using (published = true or (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
create policy "news_admin_insert" on public.news_posts for insert to authenticated
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
create policy "news_admin_update" on public.news_posts for update to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
create policy "news_admin_delete" on public.news_posts for delete to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "creator_links_read" on public.creator_links for select to authenticated using (true);
create policy "creator_links_admin_insert" on public.creator_links for insert to authenticated
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
create policy "creator_links_admin_update" on public.creator_links for update to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
create policy "creator_links_admin_delete" on public.creator_links for delete to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "favorites_select_own" on public.user_favorites for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "favorites_insert_own" on public.user_favorites for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "favorites_delete_own" on public.user_favorites for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Depois que sua conta Google fizer o primeiro login, substitua UUID_DO_ADMIN pelo auth.users.id
-- e execute no SQL Editor. Isso usa app_metadata, nunca user_metadata.
-- update auth.users
-- set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
-- where id = 'UUID_DO_ADMIN';


-- Biblioteca pública de Assets: visitantes leem; apenas app_metadata.role = 'admin' gerencia.
create table if not exists public.assets (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  category text not null default 'Outros'
    check (category in ('Fundos', 'Ícones', 'Elementos', 'Modelos', 'Outros')),
  file_name text not null,
  file_ext text not null
    check (lower(file_ext) in ('ppl', 'png', 'jpg', 'jpeg')),
  object_path text not null unique,
  content_type text not null,
  file_size bigint not null default 0 check (file_size >= 0),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.assets enable row level security;
grant select on public.assets to anon, authenticated;
grant insert, update, delete on public.assets to authenticated;

drop policy if exists "assets_public_read" on public.assets;
create policy "assets_public_read" on public.assets
  for select to anon, authenticated using (true);
drop policy if exists "assets_admin_insert" on public.assets;
create policy "assets_admin_insert" on public.assets
  for insert to authenticated
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
drop policy if exists "assets_admin_update" on public.assets;
create policy "assets_admin_update" on public.assets
  for update to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
drop policy if exists "assets_admin_delete" on public.assets;
create policy "assets_admin_delete" on public.assets
  for delete to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('nite-assets', 'nite-assets', true, 52428800,
  array['image/png', 'image/jpeg', 'application/octet-stream']::text[])
on conflict (id) do update
set name = excluded.name, public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "nite_assets_admin_insert" on storage.objects;
create policy "nite_assets_admin_insert" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'nite-assets'
    and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );
drop policy if exists "nite_assets_admin_select" on storage.objects;
create policy "nite_assets_admin_select" on storage.objects
  for select to authenticated using (
    bucket_id = 'nite-assets'
    and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );
drop policy if exists "nite_assets_admin_update" on storage.objects;
create policy "nite_assets_admin_update" on storage.objects
  for update to authenticated using (
    bucket_id = 'nite-assets'
    and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  ) with check (
    bucket_id = 'nite-assets'
    and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );
drop policy if exists "nite_assets_admin_delete" on storage.objects;
create policy "nite_assets_admin_delete" on storage.objects
  for delete to authenticated using (
    bucket_id = 'nite-assets'
    and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );


-- Permissões finais de conteúdo público e administração.
-- Visitantes recebem somente leitura; operações de escrita passam por RLS.
revoke all privileges on table public.assets, public.creator_links, public.news_posts from anon;
grant select on table public.assets, public.creator_links, public.news_posts to anon;
revoke truncate, references, trigger on table public.assets, public.creator_links, public.news_posts from authenticated;
grant select, insert, update, delete on table public.assets, public.creator_links, public.news_posts to authenticated;

drop policy if exists "creator_links_read" on public.creator_links;
drop policy if exists "creator_links_public_read" on public.creator_links;
create policy "creator_links_public_read" on public.creator_links
  for select to anon, authenticated using (true);

drop policy if exists "news_read_published_or_admin" on public.news_posts;
create policy "news_read_published_or_admin" on public.news_posts
  for select to anon, authenticated
  using (
    published = true
    or (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );
