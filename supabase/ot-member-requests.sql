-- Member-specific one-use intake capability. Answers keep the existing 90-day retention.
create schema if not exists pacefit_private;
revoke all on schema pacefit_private from public,anon,authenticated;
create table public.ot_member_requests (
 id uuid primary key default gen_random_uuid(),trainer_id uuid not null references public.trainer_profiles(user_id) on delete cascade,
 target_kind text not null check(target_kind in ('direct','linked')),target_id uuid not null,
 token uuid not null unique default gen_random_uuid(),created_at timestamptz not null default now(),expires_at timestamptz not null default now()+interval '90 days',
 copied_at timestamptz,shared_at timestamptz,submitted_at timestamptz,confirmed_at timestamptz,
 submission_id uuid,intake_id uuid references public.ot_intakes(id) on delete set null,
 unique(trainer_id,target_kind,target_id)
);
create index ot_member_requests_intake_idx on public.ot_member_requests(intake_id);
alter table public.ot_member_requests enable row level security;
revoke all on public.ot_member_requests from public,anon,authenticated;
create table public.ot_trainer_intro (
 trainer_id uuid primary key references public.trainer_profiles(user_id) on delete cascade,seen_at timestamptz not null default now()
);
alter table public.ot_trainer_intro enable row level security;
revoke all on public.ot_trainer_intro from public,anon,authenticated;

create function pacefit_private.ot_target_exists(k text,t uuid,o uuid) returns boolean language sql stable set search_path='' as $$
 select (k='direct' and exists(select 1 from public.trainer_clients where id=t and trainer_id=o))
 or (k='linked' and exists(select 1 from public.trainer_member_links where trainer_id=o and member_id=t and status='active'));
$$;
revoke all on function pacefit_private.ot_target_exists(text,uuid,uuid) from public,anon,authenticated;

create function public.ot_member_intro_claim() returns boolean language plpgsql security definer set search_path='' as $$
 declare n integer;
 begin
 if auth.uid() is null or not exists(select 1 from public.trainer_profiles where user_id=auth.uid()) then raise exception '트레이너 로그인이 필요합니다.'; end if;
 insert into public.ot_trainer_intro(trainer_id) values(auth.uid()) on conflict do nothing;
 get diagnostics n=row_count;return n=1;
 end $$;
revoke all on function public.ot_member_intro_claim() from public,anon;
grant execute on function public.ot_member_intro_claim() to authenticated;

create function public.ot_member_request_state(target_kind text,target_id uuid,action text default 'view') returns jsonb
language plpgsql security definer set search_path='' as $$
declare r public.ot_member_requests; a jsonb; owner_id uuid:=auth.uid();
begin
 if owner_id is null or not pacefit_private.ot_target_exists(target_kind,target_id,owner_id) then raise exception '내 담당 회원만 확인할 수 있어요.'; end if;
 if action not in ('view','prepare','copied','shared','confirm','reset') then raise exception '요청을 확인해주세요.'; end if;
 if action='prepare' then
 insert into public.ot_member_requests(trainer_id,target_kind,target_id) values(owner_id,target_kind,target_id) on conflict do nothing;
 end if;
 select * into r from public.ot_member_requests m where m.trainer_id=owner_id and m.target_kind=ot_member_request_state.target_kind and m.target_id=ot_member_request_state.target_id for update;
 if not found then return jsonb_build_object('status','not_sent'); end if;
 if action in ('copied','shared') then
 if r.submitted_at is not null or r.expires_at<=now() then raise exception '문진표 상태가 바뀌었어요. 다시 확인해주세요.'; end if;
 update public.ot_member_requests set copied_at=case when action='copied' then coalesce(copied_at,now()) else copied_at end,shared_at=case when action='shared' then coalesce(shared_at,now()) else shared_at end where id=r.id returning * into r;
 elsif action='confirm' then
 if r.intake_id is null or not exists(select 1 from public.ot_intakes where id=r.intake_id and trainer_id=owner_id and expires_at>now()) then raise exception '확인할 문진 답변이 없어요.'; end if;
 update public.ot_member_requests set confirmed_at=coalesce(confirmed_at,now()) where id=r.id returning * into r;
 elsif action='reset' then
 if r.confirmed_at is not null then raise exception '연결된 문진은 다시 발급할 수 없어요.'; end if;
 update public.ot_member_requests set token=gen_random_uuid(),expires_at=now()+interval '90 days',copied_at=null,shared_at=null,submitted_at=null,submission_id=null,intake_id=null where id=r.id returning * into r;
 end if;
 if r.intake_id is not null then
 select jsonb_build_object('name',i.name,'goal',i.goal,'experience',i.experience,'frequency',i.frequency,'difficulty',i.difficulty,'health_note',case when i.health_consent then i.health_note else '' end,'health_consent',i.health_consent,'preparation',i.preparation,'created_at',i.created_at,'expires_at',i.expires_at) into a
 from public.ot_intakes i where i.id=r.intake_id and i.trainer_id=owner_id and i.expires_at>now();
 end if;
 return jsonb_build_object('status',case when r.confirmed_at is not null and a is not null then 'confirmed' when r.submitted_at is not null and a is not null then 'submitted' when r.submitted_at is not null then 'retention_ended' when r.expires_at<=now() then 'expired' when r.shared_at is not null then 'shared' when r.copied_at is not null then 'copied' else 'ready' end,
 'token',case when r.submitted_at is null and r.expires_at>now() then r.token else null end,'copied_at',r.copied_at,'shared_at',r.shared_at,'submitted_at',r.submitted_at,'confirmed_at',r.confirmed_at,'answers',a);
end $$;
revoke all on function public.ot_member_request_state(text,uuid,text) from public,anon;
grant execute on function public.ot_member_request_state(text,uuid,text) to authenticated;

create function public.ot_member_intake_context(link_token uuid) returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('trainer_name',p.display_name,'member_specific',true)
 from public.ot_member_requests r join public.trainer_profiles p on p.user_id=r.trainer_id
 where r.token=link_token and r.submitted_at is null and r.expires_at>now() and pacefit_private.ot_target_exists(r.target_kind,r.target_id,r.trainer_id);
$$;
revoke all on function public.ot_member_intake_context(uuid) from public;
grant execute on function public.ot_member_intake_context(uuid) to anon,authenticated;

create or replace function public.ot_member_intake_submit(link_token uuid, submission_id uuid, answers jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare owner_id uuid; phone_value text; health_ok boolean; prep jsonb; req public.ot_member_requests; new_intake uuid;
begin
 if answers is null or jsonb_typeof(answers)<>'object' or octet_length(answers::text)>12000
 or answers->>'basic_consent' is distinct from 'true'
 or coalesce(answers->>'consent_version','') not in ('ot-20261216-v1','ot-20261217-v2')
 or coalesce(answers->>'website','')<>'' or submission_id is null then
 raise exception '입력 내용과 필수 동의를 확인해주세요.';
 end if;
 prep:=coalesce(answers->'preparation','{}'::jsonb);
 if jsonb_typeof(prep)<>'object' or octet_length(prep::text)>5000 then raise exception '추가 내용을 확인해주세요.'; end if;
 if exists(select 1 from jsonb_object_keys(prep) k where k not in ('session_minutes','learn_exercises','learn_other','trainer_message')) then raise exception '추가 항목을 확인해주세요.'; end if;
 if answers->>'consent_version'='ot-20261217-v2' and not (prep ? 'session_minutes') then raise exception '운동 가능한 시간을 확인해주세요.'; end if;
 if prep ? 'session_minutes' and (jsonb_typeof(prep->'session_minutes')<>'string' or prep->>'session_minutes' not in ('20분','40분','60분 이상','아직 모름')) then raise exception '운동 가능한 시간을 확인해주세요.'; end if;
 if prep ? 'learn_exercises' then
 if jsonb_typeof(prep->'learn_exercises')<>'array' then raise exception '배우고 싶은 운동을 확인해주세요.'; end if;
 if jsonb_array_length(prep->'learn_exercises')>20 or exists(select 1 from jsonb_array_elements(prep->'learn_exercises') x where jsonb_typeof(x)<>'string' or length(x#>>'{}') not between 1 and 80) then raise exception '운동은 최대20개, 이름은80자 이내로 선택해주세요.'; end if; end if;
 if prep ? 'learn_other' and (jsonb_typeof(prep->'learn_other')<>'string' or length(prep->>'learn_other')>160) then raise exception '직접 입력한 운동은160자 이내로 적어주세요.'; end if;
 if prep ? 'trainer_message' and (jsonb_typeof(prep->'trainer_message')<>'string' or length(prep->>'trainer_message')>300) then raise exception '미리 할 말은300자 이내로 적어주세요.'; end if;
 select * into req from public.ot_member_requests where token=link_token for update;
 if not found or not pacefit_private.ot_target_exists(req.target_kind,req.target_id,req.trainer_id) then raise exception '사용할 수 없는 문진 링크입니다.'; end if;
 if req.submitted_at is not null then
 if req.submission_id=submission_id then return jsonb_build_object('accepted',true); end if;
 raise exception '이미 제출한 문진표입니다. 담당 트레이너에게 확인해주세요.'; end if;
 if req.expires_at<=now() then raise exception '만료된 문진 링크입니다.'; end if;
 owner_id:=req.trainer_id;
 perform pg_advisory_xact_lock(hashtextextended(owner_id::text,0));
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
 insert into public.ot_intakes(request_id,trainer_id,name,phone,goal,experience,frequency,difficulty,health_note,health_consent,preparation,consent_version)
 values(submission_id,owner_id,btrim(coalesce(answers->>'name','')),phone_value,btrim(coalesce(answers->>'goal','')),
 coalesce(answers->>'experience',''),coalesce(answers->>'frequency',''),coalesce(answers->>'difficulty',''),
 case when health_ok then coalesce(answers->>'health_note','') else '' end,health_ok,prep,answers->>'consent_version') returning id into new_intake;
 update public.ot_member_requests set intake_id=new_intake,submission_id=ot_member_intake_submit.submission_id,submitted_at=now() where id=req.id;
 return jsonb_build_object('accepted',true);
end $$;
revoke all on function public.ot_member_intake_submit(uuid,uuid,jsonb) from public;
grant execute on function public.ot_member_intake_submit(uuid,uuid,jsonb) to anon,authenticated;

