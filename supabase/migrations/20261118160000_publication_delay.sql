drop view public.public_feedback;
create view public.public_feedback as
  select
    f.hospital_id,
    f.rating,
    f.analysis ->> 'category' as category,
    f.analysis -> 'translations' as summary,
    date_trunc('day', f.created_at) as day
  from public.feedback f
  join public.hospitals h on h.id = f.hospital_id
  where h.is_public
    and f.published_at is not null
    and f.published_at <= now()
    and f.counted
    and not f.quarantined
    and f.deleted_at is null
    and f.analysis ->> 'category' <> 'informal_payment'
    and f.analysis ->> 'urgency' <> 'critical';
revoke all on public.public_feedback from public;
grant select on public.public_feedback to anon, authenticated;

drop view public.doctor_feedback;
create view public.doctor_feedback as
  select
    f.id,
    f.rating,
    f.analysis ->> 'category' as category,
    f.analysis -> 'translations' as summary,
    f.status,
    date_trunc('day', f.created_at) as day,
    exists (
      select 1 from public.replies r
      where r.feedback_id = f.id and r.author_id = (select auth.uid())
    ) as replied
  from public.feedback f
  where (select private.my_role()) = 'doctor'
    and f.staff_id = (select private.my_staff_id())
    and f.hospital_id = (select private.my_hospital_id())
    and f.created_at <= now() - interval '24 hours'
    and f.counted
    and not f.quarantined
    and f.deleted_at is null
    and f.analysis ->> 'category' <> 'informal_payment'
    and f.analysis ->> 'urgency' <> 'critical';
revoke all on public.doctor_feedback from public, anon, authenticated;
grant select on public.doctor_feedback to authenticated;
