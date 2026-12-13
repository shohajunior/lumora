
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;

create or replace function private.my_hospital_id() returns uuid
language sql stable security definer set search_path = ''
as $$ select hospital_id from public.profiles where user_id = (select auth.uid()) $$;

create or replace function private.my_role() returns text
language sql stable security definer set search_path = ''
as $$ select role from public.profiles where user_id = (select auth.uid()) $$;

create or replace function private.my_staff_id() returns uuid
language sql stable security definer set search_path = ''
as $$ select staff_id from public.profiles where user_id = (select auth.uid()) $$;

revoke all on function private.my_hospital_id(), private.my_role(), private.my_staff_id() from public;
grant usage on schema private to authenticated;
grant execute on function private.my_hospital_id(), private.my_role(), private.my_staff_id() to authenticated;

alter table public.hospitals enable row level security;
alter table public.departments enable row level security;
alter table public.places enable row level security;
alter table public.staff enable row level security;
alter table public.qr_codes enable row level security;
alter table public.feedback enable row level security;
alter table public.feedback_messages enable row level security;
alter table public.replies enable row level security;
alter table public.staff_rating enable row level security;
alter table public.alerts enable row level security;
alter table public.hospital_settings enable row level security;
alter table public.hospital_summaries enable row level security;
alter table public.leads enable row level security;
alter table public.profiles enable row level security;

grant select on public.hospitals, public.departments, public.places, public.staff,
  public.qr_codes, public.feedback, public.feedback_messages, public.replies,
  public.staff_rating, public.alerts, public.hospital_settings,
  public.hospital_summaries, public.profiles to authenticated;

create policy hospitals_select on public.hospitals for select to authenticated
  using (id = (select private.my_hospital_id()));

create policy departments_select on public.departments for select to authenticated
  using (hospital_id = (select private.my_hospital_id()));

create policy places_select on public.places for select to authenticated
  using (exists (
    select 1 from public.departments d
    where d.id = places.department_id and d.hospital_id = (select private.my_hospital_id())
  ));

create policy staff_select on public.staff for select to authenticated
  using (hospital_id = (select private.my_hospital_id()));

create policy qr_codes_select on public.qr_codes for select to authenticated
  using (
    (place_id is not null and exists (
      select 1 from public.places p join public.departments d on d.id = p.department_id
      where p.id = qr_codes.place_id and d.hospital_id = (select private.my_hospital_id())
    ))
    or (staff_id is not null and exists (
      select 1 from public.staff s
      where s.id = qr_codes.staff_id and s.hospital_id = (select private.my_hospital_id())
    ))
  );

create policy hospital_settings_select on public.hospital_settings for select to authenticated
  using (hospital_id = (select private.my_hospital_id()));

create policy hospital_summaries_select on public.hospital_summaries for select to authenticated
  using (hospital_id = (select private.my_hospital_id()));

create policy profiles_select on public.profiles for select to authenticated
  using (user_id = (select auth.uid()));

create policy feedback_select on public.feedback for select to authenticated
  using (
    hospital_id = (select private.my_hospital_id())
    and (
      (select private.my_role()) in ('chief', 'director')
      or (
        (select private.my_role()) = 'doctor'
        and staff_id = (select private.my_staff_id())
        and counted
        and deleted_at is null
      )
    )
  );

grant update (status) on public.feedback to authenticated;
create policy feedback_update_status on public.feedback for update to authenticated
  using (hospital_id = (select private.my_hospital_id()) and (select private.my_role()) in ('chief', 'director'))
  with check (hospital_id = (select private.my_hospital_id()) and (select private.my_role()) in ('chief', 'director'));

create policy feedback_messages_select on public.feedback_messages for select to authenticated
  using (exists (
    select 1 from public.feedback f
    where f.id = feedback_messages.feedback_id
      and f.hospital_id = (select private.my_hospital_id())
      and (select private.my_role()) in ('chief', 'director')
  ));

grant insert on public.replies to authenticated;
create policy replies_select on public.replies for select to authenticated
  using (exists (
    select 1 from public.feedback f
    where f.id = replies.feedback_id
      and f.hospital_id = (select private.my_hospital_id())
      and (select private.my_role()) in ('chief', 'director')
  ));
create policy replies_insert on public.replies for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and exists (
      select 1 from public.feedback f
      where f.id = replies.feedback_id
        and f.hospital_id = (select private.my_hospital_id())
        and (select private.my_role()) in ('chief', 'director')
    )
  );

create policy staff_rating_select on public.staff_rating for select to authenticated
  using (exists (
    select 1 from public.staff s
    where s.id = staff_rating.staff_id
      and s.hospital_id = (select private.my_hospital_id())
      and ((select private.my_role()) in ('chief', 'director') or s.id = (select private.my_staff_id()))
  ));

grant update (read_at) on public.alerts to authenticated;
create policy alerts_select on public.alerts for select to authenticated
  using (
    hospital_id = (select private.my_hospital_id())
    and to_role = (select private.my_role())
    and (to_role <> 'doctor' or staff_id = (select private.my_staff_id()))
  );
create policy alerts_update_read on public.alerts for update to authenticated
  using (
    hospital_id = (select private.my_hospital_id())
    and to_role = (select private.my_role())
    and (to_role <> 'doctor' or staff_id = (select private.my_staff_id()))
  )
  with check (
    hospital_id = (select private.my_hospital_id())
    and to_role = (select private.my_role())
  );


create view public.public_hospitals as
  select id, slug, name, city, district
  from public.hospitals
  where is_public;

create view public.public_feedback as
  select
    id,
    hospital_id,
    rating,
    analysis ->> 'category' as category,
    analysis -> 'translations' as summary,
    created_at
  from public.feedback
  where published_at is not null
    and counted
    and deleted_at is null
    and analysis ->> 'category' <> 'informal_payment'
    and analysis ->> 'urgency' <> 'critical';

grant select on public.public_hospitals, public.public_feedback to anon, authenticated;
