-- Atomic, caller-scoped schedule import. Existing table RLS remains authoritative.
create or replace function public.pacefit_schedule_owner_lock() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if TG_OP='UPDATE' and old.trainer_id<>new.trainer_id then
    perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(least(old.trainer_id,new.trainer_id)::text,261221));
    perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(greatest(old.trainer_id,new.trainer_id)::text,261221));
  else
    perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(new.trainer_id::text,261221));
  end if;
  return new;
end $$;
revoke all on function public.pacefit_schedule_owner_lock() from public,anon,authenticated;
create trigger pacefit_import_owner_lock before insert or update on public.trainer_class_sessions for each row execute function public.pacefit_schedule_owner_lock();
create trigger pacefit_import_owner_lock before insert or update on public.trainer_client_lessons for each row execute function public.pacefit_schedule_owner_lock();

create or replace function public.import_trainer_schedules(p_owner uuid,p_rows jsonb) returns jsonb
language plpgsql security invoker set search_path = '' as $$
declare
  actor uuid:=auth.uid(); j jsonb; rid uuid; mid uuid; k text; at_time timestamptz; mins integer; typ text; caption text; oldrow record; result jsonb:='[]'::jsonb; pos integer:=0;
begin
  if actor is null or p_owner is distinct from actor then raise exception '계정이 변경됐어요. 다시 로그인해 확인해주세요.' using errcode='42501';end if;
  if jsonb_typeof(p_rows) is distinct from 'array' or jsonb_array_length(p_rows)<1 or jsonb_array_length(p_rows)>100 or octet_length(p_rows::text)>120000 then raise exception '한 번에 1~100개의 수업을 등록할 수 있어요.';end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(actor::text,261221));
  for j in select value from jsonb_array_elements(p_rows) loop
    pos:=pos+1;
    begin
      rid:=(j->>'id')::uuid;mid:=(j->>'member_id')::uuid;k:=j->>'member_kind';mins:=(j->>'duration')::integer;typ:=j->>'type';caption:=btrim(j->>'title');
      if (j->>'date')!~'^[0-9]{4}-[0-9]{2}-[0-9]{2}$' or (j->>'time')!~'^([01][0-9]|2[0-3]):[0-5][0-9]$' then raise exception 'invalid import date';end if;
      at_time:=((j->>'date')||'T'||(j->>'time')||':00+09:00')::timestamptz;
    exception when others then raise exception '선택한 %번째 행의 날짜·시간·회원 정보를 확인해주세요.',pos;end;
    if rid is null or mid is null or k is null or k not in ('linked','direct') or at_time is null or at_time<'2000-01-01T00:00:00+09:00'::timestamptz or at_time>='2101-01-01T00:00:00+09:00'::timestamptz or mins is null or mins<5 or mins>240 or typ is null or typ not in ('PT','OT') or caption is null or char_length(caption)<1 or char_length(caption)>80 then raise exception '선택한 %번째 행의 수업 정보를 확인해주세요.',pos;end if;
    if k='linked' and mins not in (25,30,50,60,90) then raise exception '선택한 %번째 행: 연결 회원 수업은 25·30·50·60·90분을 선택해주세요.',pos;end if;
    if k='direct' then
      perform 1 from public.trainer_clients where id=mid and trainer_id=actor;
      if not found then raise exception '선택한 %번째 행의 직접 등록 회원을 확인해주세요.',pos using errcode='42501';end if;
    else
      perform 1 from public.trainer_member_links where trainer_id=actor and member_id=mid and status='active' and public.member_sharing_allowed(mid);
      if not found then raise exception '선택한 %번째 행의 회원 연결·공유 권한을 확인해주세요.',pos using errcode='42501';end if;
    end if;
    select * into oldrow from (
      select 'linked'::text as kind,id,member_id as member,session_at as at,duration_minutes as duration,session_type as type,title,status from public.trainer_class_sessions where trainer_id=actor and id=rid
      union all select 'direct',id,client_id,scheduled_at,duration_minutes,session_type,title,schedule_status from public.trainer_client_lessons where trainer_id=actor and id=rid
    ) a limit 1;
    if found then
      if oldrow.kind=k and oldrow.member=mid and oldrow.at=at_time and oldrow.duration=mins and oldrow.type=typ and oldrow.title=caption and oldrow.status<>'cancelled' then
        result:=result||jsonb_build_array(jsonb_build_object('row_id',rid,'session_id',oldrow.id,'status','already','kind',k));continue;
      end if;
      raise exception '선택한 %번째 행은 이미 처리된 요청과 내용이 달라요. 시간표에서 확인해주세요.',pos;
    end if;
    select * into oldrow from (
      select 'linked'::text as kind,id,member_id as member,session_at as at,duration_minutes as duration,session_type as type,title,status from public.trainer_class_sessions where trainer_id=actor and status<>'cancelled' and session_at=at_time
      union all select 'direct',id,client_id,scheduled_at,duration_minutes,session_type,title,schedule_status from public.trainer_client_lessons where trainer_id=actor and schedule_status<>'cancelled' and scheduled_at=at_time
    ) a where kind=k and member=mid and duration=mins and type=typ and title=caption limit 1;
    if found then result:=result||jsonb_build_array(jsonb_build_object('row_id',rid,'session_id',oldrow.id,'status','already','kind',k));continue;end if;
    if exists(select 1 from public.trainer_class_sessions where trainer_id=actor and status<>'cancelled' and session_at<at_time+mins*interval '1 minute' and session_at+duration_minutes*interval '1 minute'>at_time)
      or exists(select 1 from public.trainer_client_lessons where trainer_id=actor and schedule_status<>'cancelled' and scheduled_at<at_time+mins*interval '1 minute' and scheduled_at+duration_minutes*interval '1 minute'>at_time) then raise exception '선택한 %번째 행이 다른 수업과 시간이 겹쳐요. 시간을 수정하거나 선택에서 제외해주세요.',pos;end if;
    if k='linked' then
      insert into public.trainer_class_sessions(id,trainer_id,member_id,session_at,duration_minutes,session_type,title,status,is_fixed) values(rid,actor,mid,at_time,mins,typ,caption,'scheduled',false);
    else
      insert into public.trainer_client_lessons(id,trainer_id,client_id,lesson_date,scheduled_at,duration_minutes,session_type,title,schedule_status,is_fixed,journal_saved_at) values(rid,actor,mid,(at_time at time zone 'Asia/Seoul')::date,at_time,mins,typ,caption,'scheduled',false,null);
    end if;
    result:=result||jsonb_build_array(jsonb_build_object('row_id',rid,'session_id',rid,'status','created','kind',k));
  end loop;
  return result;
end $$;
revoke all on function public.import_trainer_schedules(uuid,jsonb) from public,anon;
grant execute on function public.import_trainer_schedules(uuid,jsonb) to authenticated;

