create table public.weekly_reports (
  hospital_id uuid not null references public.hospitals (id) on delete cascade,
  lang text not null check (lang in ('uz', 'ru', 'en')),
  report jsonb not null,
  generated_by uuid references auth.users (id) on delete set null,
  generated_at timestamptz not null default now(),
  primary key (hospital_id, lang)
);

create index weekly_reports_generated_by_idx on public.weekly_reports (generated_by);

alter table public.weekly_reports enable row level security;
revoke all on public.weekly_reports from anon, authenticated;
