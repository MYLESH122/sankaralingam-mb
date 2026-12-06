-- ============================================================================
-- Full-Stack Portfolio Website - Supabase PostgreSQL Schema & Security Setup
-- ============================================================================
-- Run this entire script inside your Supabase Dashboard -> SQL Editor -> New Query.
-- It is safe to re-run (idempotent) and sets up:
--   1. All portfolio tables (including Admin Users, Profile, Projects, Skills,
--      Achievements, Education, Experience, Research, Contact Messages, Settings)
--   2. Automatic updated_at timestamps
--   3. Row Level Security (RLS) policies protecting private data
--   4. Supabase Storage bucket ("portfolio-media") + Storage RLS policies
--   5. Initial portfolio content preserved from the existing frontend
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- Helper: auto-update "updated_at" timestamp on row update
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 1. Admin Users (linked to Supabase Auth users)
-- ----------------------------------------------------------------------------
create table if not exists public.admin_users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text not null default 'Administrator',
  role text not null default 'admin',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_admin_users_updated_at on public.admin_users;
create trigger trg_admin_users_updated_at
  before update on public.admin_users
  for each row execute function public.set_updated_at();

-- Helper function to check if the current Supabase Auth user is an active admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where id = auth.uid()
      and is_active = true
  );
$$;

-- ----------------------------------------------------------------------------
-- 2. Profile Information (single-row portfolio owner profile + resume metadata)
-- ----------------------------------------------------------------------------
create table if not exists public.profile_info (
  id integer primary key default 1 check (id = 1),
  name text not null default 'Sankaralingam',
  title text not null default '',
  college text not null default '',
  department text not null default '',
  year text not null default '',
  graduation text not null default '',
  cgpa text not null default '',
  location text not null default '',
  intro text not null default '',
  about text not null default '',
  email text not null default '',
  phone text not null default '',
  linkedin text not null default '',
  github text not null default '',
  profile_image_url text,
  profile_image_path text,
  resume_url text,
  resume_path text,
  resume_name text not null default '',
  resume_updated_at text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_profile_info_updated_at on public.profile_info;
create trigger trg_profile_info_updated_at
  before update on public.profile_info
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. Projects
-- ----------------------------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default '',
  status text not null default '',
  tech text[] not null default '{}',
  description text not null default '',
  github_url text not null default '',
  demo_url text not null default '',
  docs_url text not null default '',
  image_url text,
  image_path text,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. Skills
-- ----------------------------------------------------------------------------
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  category text not null default 'General',
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_skills_updated_at on public.skills;
create trigger trg_skills_updated_at
  before update on public.skills
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 5. Achievements & Certificates
-- ----------------------------------------------------------------------------
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'Awards',
  event text not null default '',
  date text not null default '',
  description text not null default '',
  file_url text,
  file_path text,
  file_name text not null default '',
  file_type text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_achievements_updated_at on public.achievements;
create trigger trg_achievements_updated_at
  before update on public.achievements
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 6. Education
-- ----------------------------------------------------------------------------
create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  institution text not null,
  period text not null default '',
  details text not null default '',
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_education_updated_at on public.education;
create trigger trg_education_updated_at
  before update on public.education
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 7. Experience
-- ----------------------------------------------------------------------------
create table if not exists public.experience (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  organisation text not null default '',
  period text not null default '',
  description text not null default '',
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_experience_updated_at on public.experience;
create trigger trg_experience_updated_at
  before update on public.experience
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 8. Research & Publications (preserves existing frontend Research section)
-- ----------------------------------------------------------------------------
create table if not exists public.research_publications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  venue text not null default '',
  date text not null default '',
  url text not null default '',
  description text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_research_updated_at on public.research_publications;
create trigger trg_research_updated_at
  before update on public.research_publications
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 9. Contact Messages (private — admin read only)
-- ----------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  sender_name text not null,
  sender_email text not null,
  subject text not null default 'Portfolio Enquiry',
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 10. Website Settings (single-row configuration)
-- ----------------------------------------------------------------------------
create table if not exists public.website_settings (
  id integer primary key default 1 check (id = 1),
  site_title text not null default 'Sankaralingam | Biomedical Engineering Portfolio',
  site_description text not null default 'Editable professional portfolio of Sankaralingam, Biomedical Engineering student.',
  brand_name text not null default 'SANKARALINGAM',
  hero_eyebrow text not null default 'Biomedical Engineering • AI • Healthcare Technology',
  footer_text text not null default 'Personal portfolio.',
  default_theme text not null default 'light' check (default_theme in ('light', 'dark')),
  contact_form_enabled boolean not null default true,
  show_certifications boolean not null default true,
  show_research boolean not null default true,
  show_experience boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_website_settings_updated_at on public.website_settings;
create trigger trg_website_settings_updated_at
  before update on public.website_settings
  for each row execute function public.set_updated_at();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================

alter table public.admin_users enable row level security;
alter table public.profile_info enable row level security;
alter table public.projects enable row level security;
alter table public.skills enable row level security;
alter table public.achievements enable row level security;
alter table public.education enable row level security;
alter table public.experience enable row level security;
alter table public.research_publications enable row level security;
alter table public.contact_messages enable row level security;
alter table public.website_settings enable row level security;

-- admin_users: Strictly private. Only active admins can view; service_role manages.
drop policy if exists "Admins can read own admin record" on public.admin_users;
create policy "Admins can read own admin record"
  on public.admin_users for select
  to authenticated
  using (id = auth.uid() and is_active = true);

-- Public read + Admin write policies for portfolio content tables
drop policy if exists "Public can read profile_info" on public.profile_info;
create policy "Public can read profile_info"
  on public.profile_info for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can manage profile_info" on public.profile_info;
create policy "Admins can manage profile_info"
  on public.profile_info for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Public can read projects" on public.projects;
create policy "Public can read projects"
  on public.projects for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can manage projects" on public.projects;
create policy "Admins can manage projects"
  on public.projects for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Public can read skills" on public.skills;
create policy "Public can read skills"
  on public.skills for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can manage skills" on public.skills;
create policy "Admins can manage skills"
  on public.skills for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Public can read achievements" on public.achievements;
create policy "Public can read achievements"
  on public.achievements for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can manage achievements" on public.achievements;
create policy "Admins can manage achievements"
  on public.achievements for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Public can read education" on public.education;
create policy "Public can read education"
  on public.education for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can manage education" on public.education;
create policy "Admins can manage education"
  on public.education for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Public can read experience" on public.experience;
create policy "Public can read experience"
  on public.experience for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can manage experience" on public.experience;
create policy "Admins can manage experience"
  on public.experience for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Public can read research_publications" on public.research_publications;
create policy "Public can read research_publications"
  on public.research_publications for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can manage research_publications" on public.research_publications;
create policy "Admins can manage research_publications"
  on public.research_publications for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Public can read website_settings" on public.website_settings;
create policy "Public can read website_settings"
  on public.website_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can manage website_settings" on public.website_settings;
create policy "Admins can manage website_settings"
  on public.website_settings for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- contact_messages: Anyone can submit, ONLY admins can read/update/delete
drop policy if exists "Anyone can submit contact_messages" on public.contact_messages;
create policy "Anyone can submit contact_messages"
  on public.contact_messages for insert
  to anon, authenticated
  with check (
    length(trim(sender_name)) > 0
    and length(trim(sender_email)) > 0
    and length(trim(message)) > 0
  );

drop policy if exists "Admins can read contact_messages" on public.contact_messages;
create policy "Admins can read contact_messages"
  on public.contact_messages for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can update contact_messages" on public.contact_messages;
create policy "Admins can update contact_messages"
  on public.contact_messages for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete contact_messages" on public.contact_messages;
create policy "Admins can delete contact_messages"
  on public.contact_messages for delete
  to authenticated
  using (public.is_admin());

-- ============================================================================
-- SUPABASE STORAGE BUCKET & POLICIES
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-media',
  'portfolio-media',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view portfolio media" on storage.objects;
create policy "Public can view portfolio media"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'portfolio-media');

drop policy if exists "Admins can upload portfolio media" on storage.objects;
create policy "Admins can upload portfolio media"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'portfolio-media' and public.is_admin());

drop policy if exists "Admins can update portfolio media" on storage.objects;
create policy "Admins can update portfolio media"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'portfolio-media' and public.is_admin());

drop policy if exists "Admins can delete portfolio media" on storage.objects;
create policy "Admins can delete portfolio media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'portfolio-media' and public.is_admin());

-- ============================================================================
-- INITIAL SEED DATA (Preserves existing frontend portfolio content)
-- ============================================================================

insert into public.profile_info (
  id, name, title, college, department, year, graduation, cgpa, location, intro, about
)
values (
  1,
  'Sankaralingam',
  'Biomedical Engineering Student | AI & Healthcare Technology Enthusiast',
  'Shree Venkateshwara Hi-Tech Engineering College',
  'Biomedical Engineering',
  '2nd Year',
  '2029',
  '7.54',
  'Erode, Tamil Nadu, India',
  'I am a Biomedical Engineering student interested in building practical technology that connects healthcare, engineering and artificial intelligence.',
  'I am a second-year Biomedical Engineering student at Shree Venkateshwara Hi-Tech Engineering College. I am interested in biomedical systems, AI-based healthcare solutions and technology development. I enjoy learning new tools and turning ideas into working prototypes.'
)
on conflict (id) do nothing;

insert into public.website_settings (id)
values (1)
on conflict (id) do nothing;

insert into public.education (title, institution, period, details, display_order)
select 'Bachelor of Engineering – Biomedical Engineering',
       'Shree Venkateshwara Hi-Tech Engineering College',
       '2024–2029',
       '2nd Year | CGPA: 7.54',
       1
where not exists (select 1 from public.education);

insert into public.skills (name, category, display_order)
values
  ('Biomedical Engineering', 'Core', 1),
  ('HTML & CSS', 'Web', 2),
  ('Artificial Intelligence', 'AI / ML', 3),
  ('UI/UX Design', 'Design', 4),
  ('Basic Programming', 'Programming', 5)
on conflict (name) do nothing;

insert into public.projects (title, category, status, tech, description, display_order)
select * from (
  values
    ('NEUROVOICE AI', 'BME / AI / BCI', 'Concept / Development', array['EEG','AI','Python','BCI'], 'A non-invasive brain-computer interface concept exploring trained brain-signal responses to support assistive communication.', 1),
    ('RED LENS AI', 'Healthcare AI', 'Prototype concept', array['Computer Vision','AI','OpenCV'], 'A concept for accessible, non-invasive anaemia screening support using image analysis and sensor-based measurements.', 2),
    ('SMART AMBULANCE RAPID RESPONSE', 'Healthcare / IoT', 'Prototype concept', array['IoT','GPS','Web'], 'A rapid-response coordination concept for ambulance tracking and emergency information sharing.', 3),
    ('DRIVEGUARD AI', 'AI / Driver Safety', 'Prototype concept', array['Computer Vision','AI','Web'], 'A driver-safety concept using camera-based monitoring and alerts to identify signs of drowsiness.', 4),
    ('AI HAND REHABILITATION SYSTEM', 'BME / Rehabilitation', 'Prototype concept', array['OpenCV','MediaPipe','3D'], 'A rehabilitation concept for tracking hand movements and visualising bilateral movement exercises.', 5)
) as seed(title, category, status, tech, description, display_order)
where not exists (select 1 from public.projects);
