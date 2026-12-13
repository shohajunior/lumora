
create or replace view public.public_feedback as
  select
    f.id,
    f.hospital_id,
    f.rating,
    f.analysis ->> 'category' as category,
    f.analysis -> 'translations' as summary,
    f.created_at
  from public.feedback f
  join public.hospitals h on h.id = f.hospital_id
  where h.is_public
    and f.published_at is not null
    and f.counted
    and not f.quarantined
    and f.deleted_at is null
    and f.analysis ->> 'category' <> 'informal_payment'
    and f.analysis ->> 'urgency' <> 'critical';

drop policy feedback_select on public.feedback;
create policy feedback_select on public.feedback for select to authenticated
  using (
    hospital_id = (select private.my_hospital_id())
    and (select private.my_role()) in ('chief', 'director')
  );

revoke select on public.feedback from authenticated;
grant select (
  id, hospital_id, qr_id, place_id, staff_id, rating, language, transcript, analysis,
  analysis_source, status, counted, quarantined, quarantine_reason,
  created_at, updated_at, deleted_at, published_at
) on public.feedback to authenticated;

create view public.doctor_feedback as
  select
    f.id,
    f.rating,
    f.analysis ->> 'category' as category,
    f.analysis -> 'translations' as summary,
    f.status,
    date_trunc('day', f.created_at) as day
  from public.feedback f
  where (select private.my_role()) = 'doctor'
    and f.staff_id = (select private.my_staff_id())
    and f.hospital_id = (select private.my_hospital_id())
    and f.counted
    and not f.quarantined
    and f.deleted_at is null;
revoke all on public.doctor_feedback from anon, authenticated;
grant select on public.doctor_feedback to authenticated;

drop policy hospital_summaries_select on public.hospital_summaries;
create policy hospital_summaries_select on public.hospital_summaries for select to authenticated
  using (
    hospital_id = (select private.my_hospital_id())
    and (select private.my_role()) in ('chief', 'director')
  );
