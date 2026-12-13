
alter table public.feedback replica identity full;

alter publication supabase_realtime add table public.feedback;
alter publication supabase_realtime add table public.alerts;
