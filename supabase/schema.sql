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
