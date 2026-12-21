-- Whitelisted member read API. Base journal/private_notes stays trainer-only.
begin;
create schema if not exists pacefit_private;
revoke all on schema pacefit_private from public,anon;
grant usage on schema pacefit_private to authenticated;
create or replace function pacefit_private.member_pt_reports(p_session_id uuid default null)
returns table(session_id uuid,trainer_id uuid,member_id uuid,session_at timestamptz,title text,duration_minutes integer,workout_items jsonb,lesson_summary text,next_steps text,updated_at timestamptz)
language sql stable security definer set search_path='' as $$
 select s.id,s.trainer_id,s.member_id,s.session_at,s.title,s.duration_minutes,j.workout_items,j.lesson_summary,j.next_steps,j.updated_at
 from public.trainer_class_sessions s join public.trainer_lesson_journals j on j.session_id=s.id and j.trainer_id=s.trainer_id and j.member_id=s.member_id
 where (select auth.uid()) is not null and s.member_id=(select auth.uid())
 and public.member_sharing_allowed((select auth.uid()))
 and exists(select 1 from public.trainer_member_links l where l.trainer_id=s.trainer_id and l.member_id=s.member_id and l.status='active')
 and s.status<>'cancelled' and s.session_type='PT' and j.lesson_completed=true
 and (p_session_id is null or s.id=p_session_id)
 order by s.session_at desc,s.id limit 100
$$;
revoke all on function pacefit_private.member_pt_reports(uuid) from public,anon;
grant execute on function pacefit_private.member_pt_reports(uuid) to authenticated;
create or replace function public.member_pt_reports(p_session_id uuid default null)
returns table(session_id uuid,trainer_id uuid,member_id uuid,session_at timestamptz,title text,duration_minutes integer,workout_items jsonb,lesson_summary text,next_steps text,updated_at timestamptz)
language sql stable security invoker set search_path='' as $$ select * from pacefit_private.member_pt_reports(p_session_id) $$;
revoke all on function public.member_pt_reports(uuid) from public,anon;
grant execute on function public.member_pt_reports(uuid) to authenticated;
-- Only finalized PT signed copies, not trainer-private photos/handwriting.
drop policy if exists "member reads own PT signed copies" on public.trainer_lesson_media;
create policy "member reads own PT signed copies" on public.trainer_lesson_media for select to authenticated using (
 member_id=(select auth.uid()) and status='ready' and kind='handwriting'
 and starts_with(file_name,'PACEFIT-PT-세션지-') and public.member_sharing_allowed(member_id)
 and exists(select 1 from public.trainer_member_links l where l.trainer_id=trainer_lesson_media.trainer_id and l.member_id=trainer_lesson_media.member_id and l.status='active')
 and exists(select 1 from public.trainer_class_sessions s where s.id=trainer_lesson_media.session_id and s.session_type='PT' and s.status<>'cancelled')
);
drop policy if exists "member downloads own PT signed copies" on storage.objects;
create policy "member downloads own PT signed copies" on storage.objects for select to authenticated using (
 bucket_id='trainer-class-media' and exists(select 1 from public.trainer_lesson_media m
 where m.object_path=name and m.member_id=(select auth.uid()) and m.status='ready' and m.kind='handwriting'
 and starts_with(m.file_name,'PACEFIT-PT-세션지-') and public.member_sharing_allowed(m.member_id)
 and exists(select 1 from public.trainer_member_links l where l.trainer_id=m.trainer_id and l.member_id=m.member_id and l.status='active'))
);
notify pgrst,'reload schema';
commit;

