revoke select on public.feedback_messages from authenticated;
drop policy if exists feedback_messages_select on public.feedback_messages;

drop policy staff_rating_select on public.staff_rating;
create policy staff_rating_select on public.staff_rating for select to authenticated
  using (exists (
    select 1 from public.staff s
    where s.id = staff_rating.staff_id
      and s.hospital_id = (select private.my_hospital_id())
      and (select private.my_role()) in ('chief', 'director')
  ));
