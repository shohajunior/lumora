
create table public.rate_events (
  id bigint generated always as identity primary key,
  key text not null,
  created_at timestamptz not null default now()
);
create index rate_events_key_created_idx on public.rate_events (key, created_at desc);
alter table public.rate_events enable row level security;

create or replace function public.check_rate_limits(p_rules jsonb, p_record boolean)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  r record;
  cnt int;
  oldest timestamptz;
  retry int;
begin
  for r in
    select distinct x ->> 'key' as key from jsonb_array_elements(p_rules) x order by 1
  loop
    perform pg_advisory_xact_lock(hashtext(r.key));
  end loop;

  for r in
    select x ->> 'key' as key, (x ->> 'max')::int as max_n, (x ->> 'window_seconds')::int as win
    from jsonb_array_elements(p_rules) x
  loop
    select count(*), min(created_at) into cnt, oldest
    from public.rate_events
    where key = r.key and created_at > now() - make_interval(secs => r.win);

    if cnt >= r.max_n then
      retry := greatest(1, ceil(extract(epoch from (oldest + make_interval(secs => r.win) - now())))::int);
      return jsonb_build_object('allowed', false, 'key', r.key, 'retry_after_seconds', retry);
    end if;
  end loop;

  if p_record then
    insert into public.rate_events (key)
    select distinct x ->> 'key' from jsonb_array_elements(p_rules) x;

    delete from public.rate_events
    where created_at < now() - interval '2 days'
      and key in (select x ->> 'key' from jsonb_array_elements(p_rules) x);
  end if;

  return jsonb_build_object('allowed', true);
end;
$$;

revoke all on function public.check_rate_limits(jsonb, boolean) from public, anon, authenticated;
grant execute on function public.check_rate_limits(jsonb, boolean) to service_role;
