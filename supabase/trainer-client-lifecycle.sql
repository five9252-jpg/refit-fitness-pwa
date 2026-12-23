begin;
alter table public.trainer_clients add column member_state text not null default 'active' check(member_state in ('active','archived','deleted'));
alter table public.trainer_clients add column state_changed_at timestamptz;
create index trainer_clients_owner_state_name_idx on public.trainer_clients(trainer_id,member_state,name);
create or replace function public.trainer_client_lifecycle(p_client uuid,p_action text default 'review',p_version timestamptz default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare owner_id uuid:=auth.uid(); c public.trainer_clients; lessons bigint; body_records bigint; questionnaires bigint; target text;
begin
 if owner_id is null then raise exception '로그인이 필요해요.' using errcode='42501';end if;
 if p_action not in ('review','archive','delete','restore') then raise exception '지원하지 않는 작업이에요.';end if;
 select * into c from public.trainer_clients where id=p_client and trainer_id=owner_id for update;
 if not found then raise exception '내 직접 등록 회원을 다시 선택해주세요.' using errcode='42501';end if;
 select count(*) into lessons from public.trainer_client_lessons where trainer_id=owner_id and client_id=p_client;
 select count(*) into body_records from public.trainer_client_body_records where trainer_id=owner_id and client_id=p_client;
 select count(*) into questionnaires from public.ot_member_requests where trainer_id=owner_id and target_kind='direct' and target_id=p_client;
 if p_action<>'review' then
  if p_version is null or p_version is distinct from c.updated_at then raise exception '다른 화면에서 회원 정보가 바뀌었어요. 다시 열어 확인해주세요.' using errcode='40001';end if;
  if p_action='delete' and lessons+body_records+questionnaires>0 then raise exception '일정·수업일지·신체 기록·문진표가 남아 있어요. 삭제 대신 보관해주세요.' using errcode='P0001';end if;
  target:=case p_action when 'archive' then 'archived' when 'delete' then 'deleted' else 'active' end;
  update public.trainer_clients set member_state=target,state_changed_at=clock_timestamp(),updated_at=greatest(clock_timestamp(),c.updated_at+interval '1 microsecond') where id=p_client and trainer_id=owner_id returning * into c;
 end if;
 return jsonb_build_object('id',c.id,'name',c.name,'kind',c.kind,'updated_at',c.updated_at,'member_state',c.member_state,'lessons',lessons,'body_records',body_records,'questionnaires',questionnaires,'can_delete',lessons+body_records+questionnaires=0);
end $$;
revoke all on function public.trainer_client_lifecycle(uuid,text,timestamptz) from public,anon;
grant execute on function public.trainer_client_lifecycle(uuid,text,timestamptz) to authenticated;
comment on function public.trainer_client_lifecycle(uuid,text,timestamptz) is 'Owner-scoped reversible directory removal. Never deletes clients or historical records.';
commit;
