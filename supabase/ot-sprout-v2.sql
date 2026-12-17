alter table public.ot_intakes add column if not exists preparation jsonb not null default '{}'::jsonb check(jsonb_typeof(preparation)='object' and octet_length(preparation::text)<=5000);
create or replace function public.ot_intake_submit(link_token uuid, submission_id uuid, answers jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare owner_id uuid; phone_value text; health_ok boolean; prep jsonb;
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
 insert into public.ot_intakes(request_id,trainer_id,name,phone,goal,experience,frequency,difficulty,health_note,health_consent,preparation,consent_version)
 values(submission_id,owner_id,btrim(coalesce(answers->>'name','')),phone_value,btrim(coalesce(answers->>'goal','')),
 coalesce(answers->>'experience',''),coalesce(answers->>'frequency',''),coalesce(answers->>'difficulty',''),
 case when health_ok then coalesce(answers->>'health_note','') else '' end,health_ok,prep,answers->>'consent_version');
 return jsonb_build_object('accepted',true);
end $$;
revoke all on function public.ot_intake_submit(uuid,uuid,jsonb) from public;
grant execute on function public.ot_intake_submit(uuid,uuid,jsonb) to anon,authenticated;

create or replace function public.ot_connection_detail(target_intake uuid) returns jsonb
language sql stable security definer set search_path='' as $$
 select jsonb_build_object('preparation',i.preparation,'id',i.id,'name',i.name,'goal',i.goal,'experience',i.experience,'frequency',i.frequency,'difficulty',i.difficulty,'health_note',case when i.health_consent then i.health_note else '' end,'health_consent',i.health_consent,'first_plan',i.first_plan,'created_at',i.created_at,'expires_at',i.expires_at)
 from public.ot_intakes i where i.id=target_intake and i.expires_at>now() and exists(
 select 1 from public.ot_member_connections c join public.trainer_member_links l on l.trainer_id=c.trainer_id and l.member_id=c.member_id
 where c.intake_id=i.id and c.status='approved' and l.status='active' and auth.uid() in(c.member_id,c.trainer_id));
$$;