
create extension if not exists pg_trgm with schema extensions;

create schema if not exists private;

create table public.hospitals (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  city text not null,
  district text,
  is_public boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.departments (
  id uuid primary key default gen_random_uuid(),
  hospital_id uuid not null references public.hospitals (id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);
create index departments_hospital_id_idx on public.departments (hospital_id);

create table public.places (
  id uuid primary key default gen_random_uuid(),
  department_id uuid not null references public.departments (id) on delete cascade,
  name text not null,
  template text not null check (template in ('ward', 'reception', 'queue', 'lab', 'general')),
  created_at timestamptz not null default now()
);
create index places_department_id_idx on public.places (department_id);

create table public.staff (
  id uuid primary key default gen_random_uuid(),
  hospital_id uuid not null references public.hospitals (id) on delete cascade,
  department_id uuid references public.departments (id) on delete set null,
  full_name text not null,
  position text not null,
  user_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create index staff_hospital_id_idx on public.staff (hospital_id);
create index staff_department_id_idx on public.staff (department_id);
create index staff_user_id_idx on public.staff (user_id);

create table public.qr_codes (
  id uuid primary key default gen_random_uuid(),
  token text not null unique,
  kind text not null check (kind in ('place', 'staff')),
  place_id uuid references public.places (id) on delete cascade,
  staff_id uuid references public.staff (id) on delete cascade,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  check ((kind = 'place' and place_id is not null) or (kind = 'staff' and staff_id is not null))
);
create index qr_codes_place_id_idx on public.qr_codes (place_id);
create index qr_codes_staff_id_idx on public.qr_codes (staff_id);

create table public.feedback (
  id uuid primary key default gen_random_uuid(),
  hospital_id uuid not null references public.hospitals (id) on delete cascade,
  qr_id uuid not null references public.qr_codes (id),
  place_id uuid references public.places (id) on delete set null,
  staff_id uuid references public.staff (id) on delete set null,
  rating smallint not null check (rating between 1 and 5),
  language text not null,
  transcript text not null,
  analysis jsonb not null,
  analysis_source text not null check (analysis_source in ('ai', 'fallback')),
  status text not null default 'new' check (status in ('new', 'in_progress', 'resolved')),
  oath_accepted boolean not null check (oath_accepted),
  counted boolean not null default false,
  quarantined boolean not null default false,
  quarantine_reason text,
  device_id_hash text not null,
  ip_hash text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  published_at timestamptz
);
create index feedback_hospital_created_idx on public.feedback (hospital_id, created_at desc);
create index feedback_staff_created_idx on public.feedback (staff_id, created_at desc);
create index feedback_qr_created_idx on public.feedback (qr_id, created_at desc);
create index feedback_device_idx on public.feedback (device_id_hash);
create index feedback_place_id_idx on public.feedback (place_id);

create table public.feedback_messages (
  id uuid primary key default gen_random_uuid(),
  feedback_id uuid not null references public.feedback (id) on delete cascade,
  role text not null check (role in ('patient', 'ai')),
  content text not null,
  position smallint not null,
  created_at timestamptz not null default now()
);
create index feedback_messages_feedback_idx on public.feedback_messages (feedback_id, position);

create table public.replies (
  id uuid primary key default gen_random_uuid(),
  feedback_id uuid not null references public.feedback (id) on delete cascade,
  author_id uuid not null references auth.users (id),
  text text not null,
  created_at timestamptz not null default now()
);
create index replies_feedback_id_idx on public.replies (feedback_id);
create index replies_author_id_idx on public.replies (author_id);

create or replace function private.touch_updated_at() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger feedback_touch_updated_at
  before update on public.feedback
  for each row execute function private.touch_updated_at();

create table public.staff_rating (
  staff_id uuid primary key references public.staff (id) on delete cascade,
  rating numeric(2, 1),
  counted_total int not null default 0,
  negative_30d int not null default 0,
  updated_at timestamptz not null default now()
);

create table public.alerts (
  id uuid primary key default gen_random_uuid(),
  hospital_id uuid not null references public.hospitals (id) on delete cascade,
  to_role text not null check (to_role in ('doctor', 'chief', 'director')),
  staff_id uuid references public.staff (id) on delete cascade,
  kind text not null,
  payload jsonb not null default '{}',
  delivered_at timestamptz,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index alerts_hospital_role_idx on public.alerts (hospital_id, to_role, created_at desc);
create index alerts_staff_id_idx on public.alerts (staff_id);

create table public.hospital_settings (
  hospital_id uuid primary key references public.hospitals (id) on delete cascade,
  chief_threshold int not null default 5,
  director_threshold int not null default 15
);

create table public.hospital_summaries (
  hospital_id uuid primary key references public.hospitals (id) on delete cascade,
  summary jsonb not null,
  updated_at timestamptz not null default now()
);

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  hospital_name text not null,
  contact_name text not null,
  phone text,
  email text,
  message text,
  created_at timestamptz not null default now()
);

create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  hospital_id uuid not null references public.hospitals (id) on delete cascade,
  role text not null check (role in ('doctor', 'chief', 'director')),
  staff_id uuid references public.staff (id) on delete set null
);
create index profiles_hospital_id_idx on public.profiles (hospital_id);
create index profiles_staff_id_idx on public.profiles (staff_id);
