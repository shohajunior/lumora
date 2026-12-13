alter table public.hospitals add column pro_until timestamptz;

create table public.hospital_profiles (
  hospital_id uuid primary key references public.hospitals (id) on delete cascade,
  about text not null default '' check (char_length(about) <= 600),
  phone text not null default '' check (char_length(phone) <= 24),
  hours text not null default '' check (char_length(hours) <= 80),
  booking_url text not null default '' check (booking_url = '' or booking_url like 'https://%'),
  photo_url text not null default '' check (photo_url = '' or photo_url like 'https://%'),
  services jsonb not null default '[]'::jsonb check (jsonb_typeof(services) = 'array' and jsonb_array_length(services) <= 8),
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now()
);

create index hospital_profiles_updated_by_idx on public.hospital_profiles (updated_by);

alter table public.hospital_profiles enable row level security;
revoke all on public.hospital_profiles from anon, authenticated;
