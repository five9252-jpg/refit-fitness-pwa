-- Existing inbox intake can also be assigned to an unsigned direct client.
create unique index ot_member_requests_one_intake on public.ot_member_requests(intake_id) where intake_id is not null;
create function public.ot_direct_intake_link(target_intake uuid,target_client uuid default null,confirm_match boolean default false) returns jsonb
language plpgsql security definer set search_path='' as $$
declare owner_id uuid:=auth.uid();i public.ot_intakes;r public.ot_member_requests;c public.trainer_clients;other public.ot_member_requests;
begin
 if owner_id is null then raise exception '로그인이 필요합니다.';end if;
 select * into i from public.ot_intakes where id=target_intake and trainer_id=owner_id and expires_at>now() for update;
 if not found then raise exception '접근할 수 없거나 만료된 문진입니다.';end if;
 select * into r from public.ot_member_requests where intake_id=target_intake and trainer_id=owner_id;
 if target_client is null then
 return case when r.id is null then jsonb_build_object('linked',false) else jsonb_build_object('linked',r.confirmed_at is not null,'target_kind',r.target_kind,'target_id',r.target_id,'name',case when r.target_kind='direct' then (select name from public.trainer_clients where id=r.target_id and trainer_id=owner_id) else null end) end;
 end if;
 if confirm_match is distinct from true then raise exception '작성자 이름과 연락처를 확인해주세요.';end if;
 select * into c from public.trainer_clients where id=target_client and trainer_id=owner_id;
 if not found then raise exception '내 직접 등록 회원을 선택해주세요.';end if;
 if exists(select 1 from public.ot_member_connections where intake_id=target_intake and status in ('pending','approved')) then raise exception '가입 회원 연결 요청 또는 연결이 있어요. 먼저 상태를 확인해주세요.';end if;
 if r.id is not null and (r.target_kind<>'direct' or r.target_id<>target_client) then raise exception '이미 다른 회원 전용 문진이에요.';end if;
 insert into public.ot_member_requests(trainer_id,target_kind,target_id) values(owner_id,'direct',target_client) on conflict do nothing;
 select * into other from public.ot_member_requests where trainer_id=owner_id and target_kind='direct' and target_id=target_client for update;
 if other.submitted_at is not null and other.intake_id is distinct from target_intake then raise exception '이 회원에게 이미 문진표가 있어요. 회원 상세에서 먼저 확인해주세요.';end if;
 update public.ot_member_requests set intake_id=target_intake,submission_id=i.request_id,submitted_at=i.created_at,confirmed_at=coalesce(confirmed_at,now()) where id=other.id;
 return jsonb_build_object('linked',true,'target_kind','direct','target_id',target_client,'name',c.name);
end $$;
revoke all on function public.ot_direct_intake_link(uuid,uuid,boolean) from public,anon;
grant execute on function public.ot_direct_intake_link(uuid,uuid,boolean) to authenticated;
create or replace function public.ot_connection_request(target_intake uuid,target_member uuid) returns uuid
language plpgsql security definer set search_path='' as $$
declare rec public.ot_intakes; prior public.ot_member_connections; result uuid;
begin
 if auth.uid() is null then raise exception '로그인이 필요합니다.'; end if;
 select * into rec from public.ot_intakes where id=target_intake and trainer_id=auth.uid() and expires_at>now() for update;
 if not found then raise exception '접근할 수 없거나 만료된 문진입니다.'; end if;
 if exists(select 1 from public.ot_member_requests where intake_id=target_intake and target_kind='direct') then raise exception '직접 등록 회원의 문진표입니다. 해당 회원 상세에서 확인해주세요.'; end if;
 if not exists(select 1 from public.trainer_member_links where trainer_id=auth.uid() and member_id=target_member and status='active') then raise exception '연결된 회원을 선택해주세요.'; end if;
 select * into prior from public.ot_member_connections where intake_id=target_intake;
 if prior.status in ('pending','approved') then raise exception '기존 연결 요청을 취소하거나 연결을 해제한 뒤 다시 요청해주세요.'; end if;
 insert into public.ot_member_connections(intake_id,trainer_id,member_id) values(target_intake,auth.uid(),target_member)
 on conflict(intake_id) do update set id=gen_random_uuid(),member_id=excluded.member_id,status='pending',version=ot_member_connections.version+1,requested_at=now(),responded_at=null,consent_version=null returning id into result;
 return result;
end $$;


revoke all on function public.ot_connection_request(uuid,uuid) from public,anon;
grant execute on function public.ot_connection_request(uuid,uuid) to authenticated;
