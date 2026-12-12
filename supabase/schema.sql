-- =====================================================================
--  Portfolio — Raounek Akremi
--  Schema + Row Level Security + Storage policies for Supabase (PostgreSQL)
--
--  HOW TO RUN: Supabase Dashboard → SQL Editor → paste this whole file → Run.
--  It is idempotent: you can run it again after an update.
--  Then run supabase/seed.sql (content from your CV) and make-admin.sql.
-- =====================================================================

-- ---------- helpers ----------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------- admin allow-list -------------------------------------------
-- Being logged in is NOT enough to edit content: the user id must be in this
-- table. Rows are added manually from the SQL editor (see make-admin.sql);
-- there is no API to add an admin, hence no way to self-register as one.
create table if not exists public.admin_users (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;

create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated, service_role;

drop policy if exists "admin_users: read own row" on public.admin_users;
create policy "admin_users: read own row" on public.admin_users
  for select to authenticated using (user_id = auth.uid());

-- ---------- profile (single row) ---------------------------------------
create table if not exists public.profile (
  id            smallint primary key default 1 check (id = 1),
  full_name     text not null check (char_length(full_name) between 1 and 120),
  title_fr      text not null check (char_length(title_fr) <= 200),
  title_en      text not null check (char_length(title_en) <= 200),
  headline_fr   text check (char_length(headline_fr) <= 200),
  headline_en   text check (char_length(headline_en) <= 200),
  intro_fr      text check (char_length(intro_fr) <= 1200),
  intro_en      text check (char_length(intro_en) <= 1200),
  about_fr      text check (char_length(about_fr) <= 6000),
  about_en      text check (char_length(about_en) <= 6000),
  objective_fr  text check (char_length(objective_fr) <= 600),
  objective_en  text check (char_length(objective_en) <= 600),
  roles_fr      text[] not null default '{}',
  roles_en      text[] not null default '{}',
  highlights_fr text[] not null default '{}',   -- "value|label"
  highlights_en text[] not null default '{}',
  email         text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone         text check (char_length(phone) <= 40),
  location_fr   text check (char_length(location_fr) <= 120),
  location_en   text check (char_length(location_en) <= 120),
  linkedin_url  text check (linkedin_url ~* '^https?://'),
  github_url    text check (github_url ~* '^https?://'),
  photo_path    text check (char_length(photo_path) <= 300),
  cv_path       text check (char_length(cv_path) <= 300),
  updated_at    timestamptz not null default now()
);

-- ---------- section titles / visibility --------------------------------
create table if not exists public.site_sections (
  key         text primary key check (key in
              ('about','experience','projects','skills','education','certifications','contact')),
  visible     boolean not null default true,
  sort_order  int not null default 0,
  eyebrow_fr  text check (char_length(eyebrow_fr) <= 60),
  eyebrow_en  text check (char_length(eyebrow_en) <= 60),
  title_fr    text not null check (char_length(title_fr) <= 200),
  title_en    text not null check (char_length(title_en) <= 200),
  subtitle_fr text check (char_length(subtitle_fr) <= 500),
  subtitle_en text check (char_length(subtitle_en) <= 500),
  updated_at  timestamptz not null default now()
);

-- ---------- skills -------------------------------------------------------
create table if not exists public.skill_categories (
  id         uuid primary key default gen_random_uuid(),
  key        text not null unique check (key ~ '^[a-z0-9-]{2,40}$'),
  name_fr    text not null check (char_length(name_fr) <= 80),
  name_en    text not null check (char_length(name_en) <= 80),
  icon       text check (char_length(icon) <= 30),
  sort_order int not null default 0,
  published  boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.skills (
  id          uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.skill_categories (id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 80),
  icon_slug   text check (icon_slug ~ '^[a-z0-9]{1,40}$'),   -- simple-icons slug
  sort_order  int not null default 0,
  published   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists skills_category_idx on public.skills (category_id, sort_order);

-- ---------- experiences ----------------------------------------------------
create table if not exists public.experiences (
  id                  uuid primary key default gen_random_uuid(),
  company             text not null check (char_length(company) between 1 and 120),
  company_url         text check (company_url ~* '^https?://'),
  position_fr         text not null check (char_length(position_fr) <= 200),
  position_en         text not null check (char_length(position_en) <= 200),
  location            text check (char_length(location) <= 120),
  start_date          date not null,
  end_date            date,
  is_current          boolean not null default false,
  summary_fr          text check (char_length(summary_fr) <= 800),
  summary_en          text check (char_length(summary_en) <= 800),
  responsibilities_fr text[] not null default '{}',
  responsibilities_en text[] not null default '{}',
  achievements_fr     text[] not null default '{}',
  achievements_en     text[] not null default '{}',
  technologies        text[] not null default '{}',
  sort_order          int not null default 0,
  published           boolean not null default true,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  check (end_date is null or end_date >= start_date)
);

-- ---------- education ------------------------------------------------------
create table if not exists public.education (
  id             uuid primary key default gen_random_uuid(),
  institution    text not null check (char_length(institution) between 1 and 160),
  location       text check (char_length(location) <= 120),
  degree_fr      text not null check (char_length(degree_fr) <= 240),
  degree_en      text not null check (char_length(degree_en) <= 240),
  start_year     int check (start_year between 1980 and 2100),
  end_year       int check (end_year between 1980 and 2100),
  is_current     boolean not null default false,
  description_fr text check (char_length(description_fr) <= 800),
  description_en text check (char_length(description_en) <= 800),
  sort_order     int not null default 0,
  published      boolean not null default true,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- ---------- certifications, awards & participations -------------------------
create table if not exists public.certifications (
  id             uuid primary key default gen_random_uuid(),
  kind           text not null default 'certification'
                 check (kind in ('certification','award','participation')),
  title_fr       text not null check (char_length(title_fr) <= 240),
  title_en       text not null check (char_length(title_en) <= 240),
  issuer         text check (char_length(issuer) <= 160),
  year           int check (year between 1980 and 2100),
  description_fr text check (char_length(description_fr) <= 600),
  description_en text check (char_length(description_en) <= 600),
  file_path      text check (char_length(file_path) <= 300),  -- certificate image / PDF in storage
  sort_order     int not null default 0,
  published      boolean not null default true,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- ---------- spoken languages ---------------------------------------------------
create table if not exists public.languages (
  id         uuid primary key default gen_random_uuid(),
  name_fr    text not null check (char_length(name_fr) <= 60),
  name_en    text not null check (char_length(name_en) <= 60),
  level_fr   text not null check (char_length(level_fr) <= 60),
  level_en   text not null check (char_length(level_en) <= 60),
  sort_order int not null default 0,
  published  boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- projects ----------------------------------------------------------------
create table if not exists public.projects (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  name            text not null check (char_length(name) between 1 and 140),
  categories      text[] not null default '{}'
                  check (categories <@ array['ai','data-science','nlp','computer-vision','web','embedded']),
  kind_fr         text check (char_length(kind_fr) <= 160),
  kind_en         text check (char_length(kind_en) <= 160),
  status_fr       text check (char_length(status_fr) <= 60),
  status_en       text check (char_length(status_en) <= 60),
  summary_fr      text not null check (char_length(summary_fr) <= 600),
  summary_en      text not null check (char_length(summary_en) <= 600),
  problem_fr      text check (char_length(problem_fr) <= 1500),
  problem_en      text check (char_length(problem_en) <= 1500),
  solution_fr     text check (char_length(solution_fr) <= 2000),
  solution_en     text check (char_length(solution_en) <= 2000),
  contribution_fr text check (char_length(contribution_fr) <= 2000),
  contribution_en text check (char_length(contribution_en) <= 2000),
  highlights_fr   text[] not null default '{}',
  highlights_en   text[] not null default '{}',
  technologies    text[] not null default '{}',
  github_url      text check (github_url ~* '^https?://'),
  demo_url        text check (demo_url ~* '^https?://'),
  video_url       text check (video_url ~* '^https?://'),
  video_path      text check (char_length(video_path) <= 300),
  cover_path      text check (char_length(cover_path) <= 300),
  images          text[] not null default '{}',
  sort_order      int not null default 0,
  published       boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
-- (upgrade of an existing database) video columns
alter table public.projects add column if not exists video_url  text check (video_url ~* '^https?://');
alter table public.projects add column if not exists video_path text check (char_length(video_path) <= 300);
create index if not exists projects_order_idx on public.projects (sort_order);

-- ---------- contact messages ---------------------------------------------------------
-- Written ONLY by the server (service role) after validation + spam checks.
-- Anonymous visitors have NO policy on this table: they can neither read nor write it directly.
create table if not exists public.messages (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  name         text not null check (char_length(name) between 2 and 120),
  email        text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254),
  company      text check (char_length(company) <= 160),
  subject      text not null check (char_length(subject) between 3 and 200),
  message      text not null check (char_length(message) between 10 and 5000),
  is_read      boolean not null default false,
  lang         text check (lang in ('fr','en')),
  client_token text not null unique check (char_length(client_token) between 16 and 100), -- idempotency key
  ip_hash      text,                      -- salted hash, never the raw IP
  email_status text not null default 'pending' check (email_status in ('pending','sent','failed','skipped')),
  email_error  text check (char_length(email_error) <= 500),
  emailed_at   timestamptz
);
create index if not exists messages_created_idx on public.messages (created_at desc);
create index if not exists messages_iphash_idx on public.messages (ip_hash, created_at desc);

-- ---------- updated_at triggers -----------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['profile','site_sections','skill_categories','skills','experiences',
                           'education','certifications','languages','projects']
  loop
    execute format('drop trigger if exists trg_%1$s_updated on public.%1$s', t);
    execute format('create trigger trg_%1$s_updated before update on public.%1$s
                    for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

-- ---------- Row Level Security ----------------------------------------------------------------
-- Public (anon + authenticated visitors): READ-ONLY, published rows only.
-- Admin (listed in admin_users): full access.
do $$
declare t text;
begin
  foreach t in array array['profile','site_sections','skill_categories','skills','experiences',
                           'education','certifications','languages','projects','messages']
  loop
    execute format('alter table public.%I enable row level security', t);
  end loop;

  -- tables that have a "published" flag
  foreach t in array array['skill_categories','skills','experiences','education',
                           'certifications','languages','projects']
  loop
    execute format('drop policy if exists "public read published" on public.%I', t);
    execute format('create policy "public read published" on public.%I
                    for select to anon, authenticated using (published or public.is_admin())', t);
  end loop;

  -- profile & site_sections are always public (visibility is handled in the app / section flag)
  foreach t in array array['profile','site_sections']
  loop
    execute format('drop policy if exists "public read" on public.%I', t);
    execute format('create policy "public read" on public.%I
                    for select to anon, authenticated using (true)', t);
  end loop;

  -- admin write policies on every content table
  foreach t in array array['profile','site_sections','skill_categories','skills','experiences',
                           'education','certifications','languages','projects']
  loop
    execute format('drop policy if exists "admin insert" on public.%I', t);
    execute format('drop policy if exists "admin update" on public.%I', t);
    execute format('drop policy if exists "admin delete" on public.%I', t);
    execute format('create policy "admin insert" on public.%I for insert to authenticated
                    with check (public.is_admin())', t);
    execute format('create policy "admin update" on public.%I for update to authenticated
                    using (public.is_admin()) with check (public.is_admin())', t);
    execute format('create policy "admin delete" on public.%I for delete to authenticated
                    using (public.is_admin())', t);
  end loop;
end $$;

-- messages: admin only (read / mark read / delete). No insert policy: inserts go through the server (service role bypasses RLS).
drop policy if exists "admin read messages"   on public.messages;
drop policy if exists "admin update messages" on public.messages;
drop policy if exists "admin delete messages" on public.messages;
create policy "admin read messages"   on public.messages for select to authenticated using (public.is_admin());
create policy "admin update messages" on public.messages for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "admin delete messages" on public.messages for delete to authenticated using (public.is_admin());

-- Explicit privileges (newer Supabase projects no longer grant them automatically to the API roles).
-- RLS above still decides which rows are visible / writable.
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant select on all tables in schema public to anon;
grant usage, select on all sequences in schema public to authenticated, service_role;

-- Defence in depth: remove default table privileges the API roles should never have.
revoke all on public.messages, public.admin_users from anon;
revoke insert, update, delete, truncate on
  public.profile, public.site_sections, public.skill_categories, public.skills, public.experiences,
  public.education, public.certifications, public.languages, public.projects from anon;
revoke truncate on public.messages, public.admin_users from authenticated;

-- ---------- Storage -------------------------------------------------------------------------------
-- One public bucket (files are meant to be seen by visitors: photo, CV, project images).
-- Limits are enforced by Supabase itself: 50 MB max (Free plan ceiling; images/PDF are limited to 10 MB by the app),
-- images + PDF + MP4/WebM only (no SVG: avoids script injection).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio', 'portfolio', true, 52428800,
        array['image/jpeg','image/png','image/webp','image/avif','application/pdf','video/mp4','video/webm'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "portfolio admin read"   on storage.objects;
drop policy if exists "portfolio admin insert" on storage.objects;
drop policy if exists "portfolio admin update" on storage.objects;
drop policy if exists "portfolio admin delete" on storage.objects;
-- Public files are served through the public URL (no policy needed). Policies below only
-- control who can LIST / UPLOAD / REPLACE / DELETE through the API: the admin only.
create policy "portfolio admin read"   on storage.objects for select to authenticated
  using (bucket_id = 'portfolio' and public.is_admin());
create policy "portfolio admin insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'portfolio' and public.is_admin());
create policy "portfolio admin update" on storage.objects for update to authenticated
  using (bucket_id = 'portfolio' and public.is_admin())
  with check (bucket_id = 'portfolio' and public.is_admin());
create policy "portfolio admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'portfolio' and public.is_admin());
