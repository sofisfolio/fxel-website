-- Applied to Supabase project fxel-website (mgbvqbojxenukwpouzhz) as "init_fxel_content".

create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

create table public.case_studies (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  tagline text,
  summary text,
  category text,
  body text,
  cover_url text,
  pdf_url text,
  video_url text,
  website_url text,
  industries text[] not null default '{}',
  services text[] not null default '{}',
  tech_stack text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft','published')),
  published_at timestamptz,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text,
  category text,
  author text,
  body text,
  cover_url text,
  meta_description text,
  keywords text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft','published')),
  published_at timestamptz,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  department text,
  location text,
  employment_type text,
  description text,
  apply_url text,
  closes_at date,
  status text not null default 'draft' check (status in ('draft','published')),
  published_at timestamptz,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  quote text not null,
  person_name text not null,
  role text,
  company text,
  status text not null default 'draft' check (status in ('draft','published')),
  published_at timestamptz,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  company text,
  service text,
  message text,
  source text,
  status text not null default 'new' check (status in ('new','contacted','qualified','won','lost','spam')),
  created_at timestamptz not null default now()
);

alter table public.case_studies enable row level security;
alter table public.blog_posts enable row level security;
alter table public.jobs enable row level security;
alter table public.testimonials enable row level security;
alter table public.leads enable row level security;

-- Public can read published items whose publish time has passed (or has no time set). Admins read everything.
create policy "public read published case studies" on public.case_studies for select
  using ((status = 'published' and (published_at is null or published_at <= now())) or public.is_admin());
create policy "public read published blog posts" on public.blog_posts for select
  using ((status = 'published' and (published_at is null or published_at <= now())) or public.is_admin());
create policy "public read published jobs" on public.jobs for select
  using ((status = 'published' and (published_at is null or published_at <= now())) or public.is_admin());
create policy "public read published testimonials" on public.testimonials for select
  using ((status = 'published' and (published_at is null or published_at <= now())) or public.is_admin());

-- Only admins can create, change or delete content.
create policy "admins write case studies" on public.case_studies for all
  using (public.is_admin()) with check (public.is_admin());
create policy "admins write blog posts" on public.blog_posts for all
  using (public.is_admin()) with check (public.is_admin());
create policy "admins write jobs" on public.jobs for all
  using (public.is_admin()) with check (public.is_admin());
create policy "admins write testimonials" on public.testimonials for all
  using (public.is_admin()) with check (public.is_admin());

-- Website visitors can submit enquiries; only admins can read or change them.
create policy "anyone can submit a lead" on public.leads for insert
  to anon, authenticated with check (true);
create policy "admins manage leads" on public.leads for all
  using (public.is_admin()) with check (public.is_admin());

create policy "admins read admins" on public.admins for select
  using (public.is_admin());

create index on public.blog_posts (published_at desc);
create index on public.case_studies (sort_order);
create index on public.jobs (published_at desc);
create index on public.leads (created_at desc);
