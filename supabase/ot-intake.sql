-- Guest OT intake: public capability permits context/submit only, never reads.
create table public.ot_intake_links (
 trainer_id uuid primary key references public.trainer_profiles(user_id) on delete cascade,
 token uuid not null unique default gen_random_uuid(), enabled boolean not null default true,
 updated_at timestamptz not null default now()
);
create table public.ot_intakes (
 id uuid primary key default gen_random_uuid(), request_id uuid not null unique,
 trainer_id uuid not null references public.trainer_profiles(user_id) on delete cascade,
 name text not null check(length(name) between 1 and 40),
 phone text not null check(phone ~ '^[0-9]{9,15}$'),
 goal text not null check(length(goal) between 1 and 500),
 experience text not null check(experience in ('처음','6개월 미만','6개월 이상')),
 frequency text not null check(frequency in ('주 1회','주 2회','주 3회 이상','아직 모름')),
 difficulty text not null default '' check(length(difficulty)<=500),
 health_note text not null default '' check(length(health_note)<=500),
 health_consent boolean not null default false,
 consent_version text not null default 'ot-20261216-v1',
 consent_at timestamptz not null default now(), created_at timestamptz not null default now(),
 expires_at timestamptz not null default now()+interval '90 days',
 status text not null default 'new' check(status in ('new','scheduled','done','followup','pt')),
 trainer_note text not null default '' check(length(trainer_note)<=2000),
 first_plan text not null default '' check(length(first_plan)<=2000),
 version integer not null default 1,
 check(health_consent or health_note='')
);
create index ot_intakes_owner_date on public.ot_intakes(trainer_id,created_at desc);
create index ot_intakes_expiry on public.ot_intakes(expires_at);
alter table public.ot_intake_links enable row level security;
alter table public.ot_intakes enable row level security;
revoke all on public.ot_intake_links,public.ot_intakes from public,anon,authenticated;
grant select,insert,update on public.ot_intake_links to authenticated;
grant select,delete on public.ot_intakes to authenticated;
create policy ot_link_owner on public.ot_intake_links for all to authenticated
 using(trainer_id=(select auth.uid())) with check(trainer_id=(select auth.uid()));
create policy ot_intake_read on public.ot_intakes for select to authenticated
 using(trainer_id=(select auth.uid()) and expires_at>now());
create policy ot_intake_delete on public.ot_intakes for delete to authenticated
 using(trainer_id=(select auth.uid()));

-- Deliberately narrow public RPCs: random capability authorizes only recipient
-- name lookup and validated submission. No user-supplied owner or timestamps.
create function public.ot_intake_context(link_token uuid) returns jsonb
language sql stable security definer set search_path='' as $$
 select jsonb_build_object('trainer_name',p.display_name)
 from public.ot_intake_links l join public.trainer_profiles p on p.user_id=l.trainer_id
 where l.token=link_token and l.enabled;
$$;
revoke all on function public.ot_intake_context(uuid) from public;
grant execute on function public.ot_intake_context(uuid) to anon,authenticated;

create function public.ot_intake_submit(link_token uuid, submission_id uuid, answers jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare owner_id uuid; phone_value text; health_ok boolean;
begin
 if answers is null or jsonb_typeof(answers)<>'object' or octet_length(answers::text)>12000
 or answers->>'basic_consent' is distinct from 'true'
 or answers->>'consent_version' is distinct from 'ot-20261216-v1'
 or coalesce(answers->>'website','')<>'' or submission_id is null then
 raise exception '입력 내용과 필수 동의를 확인해주세요.';
 end if;
 select trainer_id into owner_id from public.ot_intake_links where token=link_token and enabled for update;
 if owner_id is null then raise exception '사용할 수 없는 문진 링크입니다.'; end if;
 -- Locking the link serializes quotas and retries for this recipient.
 if exists(select 1 from public.ot_intakes where request_id=submission_id and trainer_id=owner_id) then
 return jsonb_build_object('accepted',true); end if;
 phone_value:=regexp_replace(coalesce(answers->>'phone',''),'[^0-9]','','g');
 if phone_value !~ '^[0-9]{9,15}$' then raise exception '연락처를 확인해주세요.'; end if;
 if (select count(*) from public.ot_intakes where trainer_id=owner_id and created_at>now()-interval '1 day')>=100
 or exists(select 1 from public.ot_intakes where trainer_id=owner_id and phone=phone_value and created_at>now()-interval '1 hour') then
 raise exception '지금은 추가 제출이 어렵습니다. 이미 제출했다면 담당 트레이너에게 확인해주세요.';
 end if;
 health_ok:=coalesce(answers->>'health_consent','false')='true';
 if not health_ok and coalesce(answers->>'health_note','')<>'' then raise exception '건강 정보 동의를 확인해주세요.'; end if;
 insert into public.ot_intakes(request_id,trainer_id,name,phone,goal,experience,frequency,difficulty,health_note,health_consent)
 values(submission_id,owner_id,btrim(coalesce(answers->>'name','')),phone_value,btrim(coalesce(answers->>'goal','')),
 coalesce(answers->>'experience',''),coalesce(answers->>'frequency',''),coalesce(answers->>'difficulty',''),
 case when health_ok then coalesce(answers->>'health_note','') else '' end,health_ok);
 return jsonb_build_object('accepted',true);
end $$;
revoke all on function public.ot_intake_submit(uuid,uuid,jsonb) from public;
grant execute on function public.ot_intake_submit(uuid,uuid,jsonb) to anon,authenticated;

create function public.ot_intake_update(intake_id uuid, expected_version integer, next_status text, note text, plan text) returns integer
language plpgsql security definer set search_path='' as $$
declare next_version integer;
begin
 if auth.uid() is null then raise exception '로그인이 필요합니다.'; end if;
 update public.ot_intakes set status=next_status,trainer_note=note,first_plan=plan,version=version+1
 where id=intake_id and trainer_id=auth.uid() and version=expected_version and expires_at>now()
 returning version into next_version;
 if next_version is null then raise exception '다른 곳에서 수정했거나 접근할 수 없습니다. 새로고침해주세요.'; end if;
 return next_version;
end $$;
revoke all on function public.ot_intake_update(uuid,integer,text,text,text) from public,anon;
grant execute on function public.ot_intake_update(uuid,integer,text,text,text) to authenticated;

-- Daily expiry deletion, including sensitive optional answers and trainer notes.
do $$ begin
 if not exists(select 1 from pg_extension where extname='pg_cron') then
 raise exception 'pg_cron is required for the promised 90 day retention'; end if;
 perform cron.schedule('pacefit-ot-expiry','17 18 * * *','delete from public.ot_intakes where expires_at <= now()');
end $$;
