-- GoCampus — Supabase schema. Run this whole file in Supabase Dashboard → SQL Editor.
-- Created for GoCampus by Gokula Priyan.

create extension if not exists pgcrypto;

-- 1. profiles -------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text, email text, college text, department text,
  year_of_study text, preferred_language text default 'en', avatar_url text,
  created_at timestamptz default now(), updated_at timestamptz default now()
);

-- 2. notes (public academic resources, owner-managed) ----------------------
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete set null,
  title text not null, subject text, department text, semester text,
  storage_path text, is_public boolean default true,
  created_at timestamptz default now()
);

-- 3. question_papers --------------------------------------------------------
create table if not exists public.question_papers (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete set null,
  title text not null, subject text, department text, semester text, exam_year text,
  storage_path text, is_public boolean default true,
  created_at timestamptz default now()
);

-- 4. study_tasks (private) --------------------------------------------------
create table if not exists public.study_tasks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null, subject text, due_date date, is_done boolean default false,
  created_at timestamptz default now()
);

-- 5. exam_schedule (private) ------------------------------------------------
create table if not exists public.exam_schedule (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  subject text not null, exam_date date not null, notes text,
  created_at timestamptz default now()
);

-- 6. bookmarks (private) ----------------------------------------------------
create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  resource_type text not null, resource_id text not null,
  created_at timestamptz default now(),
  unique (owner_id, resource_type, resource_id)
);

-- 7. chat_history (private, GoSan AI) ---------------------------------------
create table if not exists public.chat_history (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text, messages jsonb not null default '[]'::jsonb, language text default 'en',
  created_at timestamptz default now(), updated_at timestamptz default now()
);

-- 8. campus_announcements (public read) -------------------------------------
create table if not exists public.campus_announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null, body text, category text default 'Announcements',
  college text, published_at timestamptz default now()
);

-- Row Level Security ---------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.notes enable row level security;
alter table public.question_papers enable row level security;
alter table public.study_tasks enable row level security;
alter table public.exam_schedule enable row level security;
alter table public.bookmarks enable row level security;
alter table public.chat_history enable row level security;
alter table public.campus_announcements enable row level security;

-- profiles: own row only
drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles for all
  using (auth.uid() = id) with check (auth.uid() = id);

-- notes / question papers: public read, owner write
drop policy if exists "public read notes" on public.notes;
create policy "public read notes" on public.notes for select using (is_public or auth.uid() = owner_id);
drop policy if exists "owner write notes" on public.notes;
create policy "owner write notes" on public.notes for insert with check (auth.uid() = owner_id);
drop policy if exists "owner modify notes" on public.notes;
create policy "owner modify notes" on public.notes for update using (auth.uid() = owner_id);
drop policy if exists "owner delete notes" on public.notes;
create policy "owner delete notes" on public.notes for delete using (auth.uid() = owner_id);

drop policy if exists "public read papers" on public.question_papers;
create policy "public read papers" on public.question_papers for select using (is_public or auth.uid() = owner_id);
drop policy if exists "owner write papers" on public.question_papers;
create policy "owner write papers" on public.question_papers for insert with check (auth.uid() = owner_id);
drop policy if exists "owner modify papers" on public.question_papers;
create policy "owner modify papers" on public.question_papers for update using (auth.uid() = owner_id);
drop policy if exists "owner delete papers" on public.question_papers;
create policy "owner delete papers" on public.question_papers for delete using (auth.uid() = owner_id);

-- private tables: owner only (study_tasks, exam_schedule, bookmarks, chat_history)
do $$
declare t text;
begin
  foreach t in array array['study_tasks','exam_schedule','bookmarks','chat_history'] loop
    execute format('drop policy if exists "owner only" on public.%I', t);
    execute format('create policy "owner only" on public.%I for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id)', t);
  end loop;
end $$;

-- announcements: everyone can read; writes via dashboard/service role only
drop policy if exists "public read announcements" on public.campus_announcements;
create policy "public read announcements" on public.campus_announcements for select using (true);

-- Auto-create profile on signup ---------------------------------------------
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, email, college, department, year_of_study, preferred_language)
  values (new.id,
    new.raw_user_meta_data->>'full_name', new.email,
    new.raw_user_meta_data->>'college', new.raw_user_meta_data->>'department',
    new.raw_user_meta_data->>'year_of_study',
    coalesce(new.raw_user_meta_data->>'preferred_language', 'en'))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Storage buckets -------------------------------------------------------------
insert into storage.buckets (id, name, public) values
  ('notes', 'notes', true),
  ('question-papers', 'question-papers', true),
  ('avatars', 'avatars', true)
on conflict (id) do nothing;

-- Storage policies: public read; signed-in users upload into their own folder
drop policy if exists "public read files" on storage.objects;
create policy "public read files" on storage.objects for select
  using (bucket_id in ('notes','question-papers','avatars'));

drop policy if exists "own folder upload" on storage.objects;
create policy "own folder upload" on storage.objects for insert to authenticated
  with check (bucket_id in ('notes','question-papers','avatars')
              and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "own folder modify" on storage.objects;
create policy "own folder modify" on storage.objects for update to authenticated
  using ((storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "own folder delete" on storage.objects;
create policy "own folder delete" on storage.objects for delete to authenticated
  using ((storage.foldername(name))[1] = auth.uid()::text);
