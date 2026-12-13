alter table public.feedback add column entry text not null default 'qr' check (entry in ('qr', 'web'));
grant select (entry) on public.feedback to authenticated;
