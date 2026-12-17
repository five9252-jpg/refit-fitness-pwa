-- Direct clients are not auth.users. Data stays owned by its trainer.
begin;
create table public.trainer_clients (
 id uuid primary key default gen_random_uuid(),
 trainer_id uuid not null references public.trainer_profiles(user_id) on delete cascade,
 name text not null check(char_length(btrim(name)) between 1 and 60),
 kind text not null check(kind in ('OT','PT')),
 contact text not null default '' check(char_length(contact)<=40),
 goal text not null default '' check(char_length(goal)<=500),
 notes text not null default '' check(char_length(notes)<=1000),
 recording_acknowledged boolean not null check(recording_acknowledged),
 created_at timestamptz not null default now(),updated_at timestamptz not null default now(),
 unique(id,trainer_id)
);
create table public.trainer_client_lessons (
 id uuid primary key default gen_random_uuid(),trainer_id uuid not null,
 client_id uuid not null,lesson_date date not null,session_type text not null check(session_type in ('OT','PT')),
 duration_minutes smallint not null check(duration_minutes between 5 and 240),
 title text not null check(char_length(title) between 1 and 80),
 workout_items jsonb not null default '[]' check(jsonb_typeof(workout_items)='array' and jsonb_array_length(workout_items)<=30 and octet_length(workout_items::text)<=120000),
 summary text not null default '' check(char_length(summary)<=2000),
 next_steps text not null default '' check(char_length(next_steps)<=1000),
 private_notes text not null default '' check(char_length(private_notes)<=2000),
 ink_pages jsonb not null default '[]' check(jsonb_typeof(ink_pages)='array' and jsonb_array_length(ink_pages)<=8 and octet_length(ink_pages::text)<=650000),
 created_at timestamptz not null default now(),updated_at timestamptz not null default now(),
 foreign key(client_id,trainer_id) references public.trainer_clients(id,trainer_id) on delete cascade
);
create index trainer_clients_owner_name_idx on public.trainer_clients(trainer_id,name);
create index trainer_client_lessons_owner_date_idx on public.trainer_client_lessons(trainer_id,client_id,lesson_date desc,created_at desc);
alter table public.trainer_clients enable row level security;
alter table public.trainer_client_lessons enable row level security;
revoke all on public.trainer_clients,public.trainer_client_lessons from public,anon,authenticated;
grant select,insert,update on public.trainer_clients,public.trainer_client_lessons to authenticated;
create policy trainer_clients_read_own on public.trainer_clients for select to authenticated using ((select auth.uid())=trainer_id);
create policy trainer_clients_insert_own on public.trainer_clients for insert to authenticated with check ((select auth.uid())=trainer_id);
create policy trainer_clients_update_own on public.trainer_clients for update to authenticated using ((select auth.uid())=trainer_id) with check ((select auth.uid())=trainer_id);
create policy trainer_client_lessons_read_own on public.trainer_client_lessons for select to authenticated using ((select auth.uid())=trainer_id);
create policy trainer_client_lessons_insert_own on public.trainer_client_lessons for insert to authenticated with check ((select auth.uid())=trainer_id);
create policy trainer_client_lessons_update_own on public.trainer_client_lessons for update to authenticated using ((select auth.uid())=trainer_id) with check ((select auth.uid())=trainer_id);
commit;
