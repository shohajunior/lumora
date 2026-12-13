-- Moderator: checks the suspicious (quarantined) reviews of one hospital and approves or rejects them.
-- A moderator sees only quarantined reviews and no ratings, reports, settings, alerts or replies.
-- Accounts are created by MedOvoz: insert a profiles row with role 'moderator' (see scripts/create-demo-users.mjs).
alter table public.profiles drop constraint profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('doctor', 'chief', 'director', 'moderator'));

-- Who decided and when. Written only by the API (service key); never granted to the client.
alter table public.feedback
  add column quarantine_decided_by uuid references auth.users (id) on delete set null,
  add column quarantine_decided_at timestamptz;
create index feedback_quarantine_decided_by_idx on public.feedback (quarantine_decided_by);

drop policy feedback_select on public.feedback;
create policy feedback_select on public.feedback for select to authenticated
  using (
    hospital_id = (select private.my_hospital_id())
    and (
      (select private.my_role()) in ('chief', 'director')
      or (
        (select private.my_role()) = 'moderator'
        and quarantined
        and deleted_at is null
      )
      or (
        (select private.my_role()) = 'doctor'
        and staff_id = (select private.my_staff_id())
        and counted
        and deleted_at is null
      )
    )
  );
