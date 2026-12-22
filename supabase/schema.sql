-- HearthStream schema for Supabase (PostgreSQL).
-- Run once in the Supabase SQL editor. Safe to re-run.

-- Profiles: one row per auth user, holds the display name and role.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  role text not null default 'viewer' check (role in ('viewer', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(name) between 1 and 40),
  created_at timestamptz not null default now()
);

create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 100),
  description text not null default '',
  category_id uuid references public.categories (id) on delete set null,
  status text not null default 'draft' check (status in ('draft', 'published')),
  featured boolean not null default false,
  source text not null check (source in ('stream', 'url', 'local')),
  stream_uid text,
  source_url text,
  local_file text,
  cover_path text,
  duration_seconds numeric,
  ready boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.favorites (
  user_id uuid not null references auth.users (id) on delete cascade,
  video_id uuid not null references public.videos (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, video_id)
);

create table if not exists public.watch_history (
  user_id uuid not null references auth.users (id) on delete cascade,
  video_id uuid not null references public.videos (id) on delete cascade,
  position_seconds numeric not null default 0,
  duration_seconds numeric not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, video_id)
);

create table if not exists public.settings (
  id int primary key default 1 check (id = 1),
  library_name text not null default 'My video library'
);
insert into public.settings (id) values (1) on conflict do nothing;

-- Create a profile automatically when someone signs up.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'name', new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- Lets signed-in people delete their own account from the mobile app. Their
-- profile, favorites and history go with it. The only admin can't be deleted.
create or replace function public.delete_my_account()
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'Not signed in.';
  end if;
  if public.is_admin() and (select count(*) from public.profiles where role = 'admin') = 1 then
    raise exception 'You are the only admin. Make someone else an admin first.';
  end if;
  delete from auth.users where id = auth.uid();
end $$;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- Row level security
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.videos enable row level security;
alter table public.favorites enable row level security;
alter table public.watch_history enable row level security;
alter table public.settings enable row level security;

drop policy if exists "profiles: read own or admin" on public.profiles;
create policy "profiles: read own or admin" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());
drop policy if exists "profiles: update own name" on public.profiles;
create policy "profiles: update own name" on public.profiles
  for update to authenticated using (id = auth.uid())
  with check (id = auth.uid() and role = (select role from public.profiles where id = auth.uid()));

drop policy if exists "categories: read" on public.categories;
create policy "categories: read" on public.categories
  for select to authenticated using (true);
drop policy if exists "categories: admin write" on public.categories;
create policy "categories: admin write" on public.categories
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "videos: read published or admin" on public.videos;
create policy "videos: read published or admin" on public.videos
  for select to authenticated using ((status = 'published' and ready) or public.is_admin());
drop policy if exists "videos: admin write" on public.videos;
create policy "videos: admin write" on public.videos
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "favorites: own" on public.favorites;
create policy "favorites: own" on public.favorites
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "history: own" on public.watch_history;
create policy "history: own" on public.watch_history
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "history: admin read" on public.watch_history;
create policy "history: admin read" on public.watch_history
  for select to authenticated using (public.is_admin());

drop policy if exists "settings: read" on public.settings;
create policy "settings: read" on public.settings
  for select to authenticated using (true);
drop policy if exists "settings: admin update" on public.settings;
create policy "settings: admin update" on public.settings
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- Private bucket for cover images. Signed URLs are created on the server.
insert into storage.buckets (id, name, public) values ('covers', 'covers', false)
on conflict (id) do nothing;

drop policy if exists "covers: signed-in read" on storage.objects;
create policy "covers: signed-in read" on storage.objects
  for select to authenticated using (bucket_id = 'covers');
drop policy if exists "covers: admin write" on storage.objects;
create policy "covers: admin write" on storage.objects
  for all to authenticated using (bucket_id = 'covers' and public.is_admin())
  with check (bucket_id = 'covers' and public.is_admin());

-- After your first sign-up, make yourself the admin:
--   update public.profiles set role = 'admin'
--   where id = (select id from auth.users where email = 'you@example.com');
