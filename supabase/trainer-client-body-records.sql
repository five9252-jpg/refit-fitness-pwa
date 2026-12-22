-- Trainer-owned measurements for unsigned/direct OT/PT clients.
create table public.trainer_client_body_records (
 id uuid primary key default gen_random_uuid(),trainer_id uuid not null,client_id uuid not null,
 measured_on date not null check(measured_on between date '1900-01-01' and (now() at time zone 'Asia/Seoul')::date),
 weight numeric(5,1) check(weight between 20 and 300),skeletal_muscle numeric(5,1) check(skeletal_muscle between 0 and 200),
 body_fat_percent numeric(4,1) check(body_fat_percent between 0 and 100),body_fat_mass numeric(5,1) check(body_fat_mass between 0 and 300),bmr integer check(bmr between 500 and 4000),
 note text not null default '' check(char_length(note)<=500),
 image_data text not null default '' check(image_data='' or (char_length(image_data)<=240000 and image_data ~ '^data:image/jpeg;base64,/9j/[A-Za-z0-9+/]*={0,2}$')),
 has_photo boolean generated always as (image_data<>'') stored,
 health_storage_consent boolean not null check(health_storage_consent),consent_version text not null default 'direct-body-20261222-v1' check(consent_version='direct-body-20261222-v1'),consented_at timestamptz not null default now(),
 created_at timestamptz not null default now(),updated_at timestamptz not null default now(),
 foreign key(client_id,trainer_id) references public.trainer_clients(id,trainer_id) on delete cascade,
 check(weight is not null or skeletal_muscle is not null or body_fat_percent is not null or body_fat_mass is not null or bmr is not null or image_data<>''),
 check(weight is null or skeletal_muscle is null or skeletal_muscle<=weight),check(weight is null or body_fat_mass is null or body_fat_mass<=weight)
);
create index direct_body_owner_client_date on public.trainer_client_body_records(trainer_id,client_id,measured_on desc,created_at desc);
create index direct_body_client_fk on public.trainer_client_body_records(client_id,trainer_id);
alter table public.trainer_client_body_records enable row level security;
revoke all on public.trainer_client_body_records from public,anon,authenticated;
grant select,insert,update,delete on public.trainer_client_body_records to authenticated;
create policy direct_body_select on public.trainer_client_body_records for select to authenticated using(trainer_id=(select auth.uid()));
create policy direct_body_insert on public.trainer_client_body_records for insert to authenticated with check(trainer_id=(select auth.uid()));
create policy direct_body_update on public.trainer_client_body_records for update to authenticated using(trainer_id=(select auth.uid())) with check(trainer_id=(select auth.uid()));
create policy direct_body_delete on public.trainer_client_body_records for delete to authenticated using(trainer_id=(select auth.uid()));
create function pacefit_private.direct_body_guard() returns trigger language plpgsql set search_path='' as $$
begin
 if tg_op='UPDATE' and (new.client_id<>old.client_id or new.trainer_id<>old.trainer_id or new.id<>old.id) then raise exception '다른 회원으로 기록을 옮길 수 없어요.';end if;
 if tg_op='INSERT' then new.consented_at:=now();new.created_at:=now();else new.consented_at:=old.consented_at;new.created_at:=old.created_at;end if;
 new.updated_at:=clock_timestamp();return new;
end $$;
revoke all on function pacefit_private.direct_body_guard() from public,anon,authenticated;
create trigger direct_body_guard before insert or update on public.trainer_client_body_records for each row execute function pacefit_private.direct_body_guard();
