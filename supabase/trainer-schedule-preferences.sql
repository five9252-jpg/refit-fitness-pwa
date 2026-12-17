-- Account-owned UI preferences, independent of member data and lesson settings.
begin;
create table if not exists public.trainer_schedule_preferences (
 trainer_id uuid primary key references public.trainer_profiles(user_id) on delete cascade,
 start_hour smallint not null check(start_hour between 0 and 23),
 end_hour smallint not null check(end_hour between 1 and 24 and end_hour > start_hour),
 updated_at timestamptz not null default now()
);
alter table public.trainer_schedule_preferences enable row level security;
revoke all on public.trainer_schedule_preferences from public,anon,authenticated;
grant select,insert,update on public.trainer_schedule_preferences to authenticated;
create policy trainer_schedule_preferences_read_self on public.trainer_schedule_preferences for select to authenticated using ((select auth.uid())=trainer_id);
create policy trainer_schedule_preferences_insert_self on public.trainer_schedule_preferences for insert to authenticated with check ((select auth.uid())=trainer_id);
create policy trainer_schedule_preferences_update_self on public.trainer_schedule_preferences for update to authenticated using ((select auth.uid())=trainer_id) with check ((select auth.uid())=trainer_id);
commit;

