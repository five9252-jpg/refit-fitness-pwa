-- Direct lesson rows can also be scheduled. Existing journals keep their IDs and ink.
begin;
alter table public.trainer_client_lessons
 add column scheduled_at timestamptz,
 add column schedule_status text not null default 'scheduled' check(schedule_status in ('scheduled','completed','cancelled')),
 add column is_fixed boolean not null default false,
 add column journal_saved_at timestamptz;
update public.trainer_client_lessons set journal_saved_at=updated_at,schedule_status='completed';
alter table public.trainer_client_lessons add constraint direct_lesson_schedule_date check(scheduled_at is null or lesson_date=(scheduled_at at time zone 'Asia/Seoul')::date);
create index trainer_client_lessons_schedule_idx on public.trainer_client_lessons(trainer_id,scheduled_at) where scheduled_at is not null;
-- RLS and composite (client_id,trainer_id) FK remain unchanged: owner only.
commit;

