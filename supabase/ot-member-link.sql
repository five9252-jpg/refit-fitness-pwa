-- Member-approved OT association. Original intake retention and consent are unchanged.
create table public.ot_member_connections (
 id uuid primary key default gen_random_uuid(),
 intake_id uuid not null unique references public.ot_intakes(id) on delete cascade,
 trainer_id uuid not null references public.trainer_profiles(user_id) on delete cascade,
 member_id uuid not null references auth.users(id) on delete cascade,
 status text not null default 'pending' check(status in ('pending','approved','declined','revoked')),
 version integer not null default 1,
 requested_at timestamptz not null default now(), responded_at timestamptz,
 consent_version text, check(trainer_id<>member_id)
);
create index ot_connection_member on public.ot_member_connections(member_id,status);
alter table public.ot_member_connections enable row level security;
revoke all on public.ot_member_connections from public,anon,authenticated;
-- All access goes through bounded RPCs, not direct table reads.
create policy ot_connection_read on public.ot_member_connections for select to authenticated
 using ((trainer_id=(select auth.uid()) or member_id=(select auth.uid())) and exists(
 select 1 from public.trainer_member_links l where l.trainer_id=ot_member_connections.trainer_id and l.member_id=ot_member_connections.member_id and l.status='active'));

create function public.ot_connection_request(target_intake uuid,target_member uuid) returns uuid
language plpgsql security definer set search_path='' as $$
declare rec public.ot_intakes; prior public.ot_member_connections; result uuid;
begin
 if auth.uid() is null then raise exception '로그인이 필요합니다.'; end if;
 select * into rec from public.ot_intakes where id=target_intake and trainer_id=auth.uid() and expires_at>now() for update;
 if not found then raise exception '접근할 수 없거나 만료된 문진입니다.'; end if;
 if not exists(select 1 from public.trainer_member_links where trainer_id=auth.uid() and member_id=target_member and status='active') then raise exception '연결된 회원을 선택해주세요.'; end if;
 select * into prior from public.ot_member_connections where intake_id=target_intake;
 if prior.status in ('pending','approved') then raise exception '기존 연결 요청을 취소하거나 연결을 해제한 뒤 다시 요청해주세요.'; end if;
 insert into public.ot_member_connections(intake_id,trainer_id,member_id) values(target_intake,auth.uid(),target_member)
 on conflict(intake_id) do update set id=gen_random_uuid(),member_id=excluded.member_id,status='pending',version=ot_member_connections.version+1,requested_at=now(),responded_at=null,consent_version=null returning id into result;
 return result;
end $$;

create function public.ot_connection_respond(connection_id uuid,expected_version integer,decision text) returns text
language plpgsql security definer set search_path='' as $$
declare rec public.ot_member_connections; final_status text;
begin
 if auth.uid() is null then raise exception '로그인이 필요합니다.'; end if;
 select * into rec from public.ot_member_connections where id=connection_id for update;
 if not found or rec.version<>expected_version then raise exception '요청 상태가 변경됐어요. 새로고침해주세요.'; end if;
 if decision='revoke' and auth.uid() in (rec.member_id,rec.trainer_id) then final_status:='revoked';
 elsif auth.uid()=rec.member_id and rec.status='pending' and decision in ('approve','decline') then
 final_status:=case decision when 'approve' then 'approved' else 'declined' end;
 else raise exception '이 요청을 처리할 수 없습니다.'; end if;
 if not exists(select 1 from public.ot_intakes where id=rec.intake_id and expires_at>now()) or not exists(select 1 from public.trainer_member_links where trainer_id=rec.trainer_id and member_id=rec.member_id and status='active') then raise exception '만료되었거나 트레이너 연결이 해제됐어요.'; end if;
 update public.ot_member_connections set status=final_status,version=version+1,responded_at=now(),consent_version=case when final_status='approved' then 'ot-connect-20261217-v1' else consent_version end where id=connection_id;
 return final_status;
end $$;

-- Pending list contains metadata only: never expose someone else's answers on a mistaken request.
create function public.ot_connection_list() returns jsonb
language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('id',c.id,'intake_id',c.intake_id,'trainer_id',c.trainer_id,'member_id',c.member_id,'status',c.status,'version',c.version,'submitted_at',i.created_at,'expires_at',i.expires_at,'trainer_name',p.display_name) order by c.requested_at desc),'[]'::jsonb)
 from public.ot_member_connections c join public.ot_intakes i on i.id=c.intake_id join public.trainer_profiles p on p.user_id=c.trainer_id
 where (c.member_id=auth.uid() or c.trainer_id=auth.uid()) and i.expires_at>now() and exists(select 1 from public.trainer_member_links l where l.trainer_id=c.trainer_id and l.member_id=c.member_id and l.status='active');
$$;

create function public.ot_connection_detail(target_intake uuid) returns jsonb
language sql stable security definer set search_path='' as $$
 select jsonb_build_object('id',i.id,'name',i.name,'goal',i.goal,'experience',i.experience,'frequency',i.frequency,'difficulty',i.difficulty,'health_note',case when i.health_consent then i.health_note else '' end,'health_consent',i.health_consent,'first_plan',i.first_plan,'created_at',i.created_at,'expires_at',i.expires_at)
 from public.ot_intakes i where i.id=target_intake and i.expires_at>now() and exists(
 select 1 from public.ot_member_connections c join public.trainer_member_links l on l.trainer_id=c.trainer_id and l.member_id=c.member_id
 where c.intake_id=i.id and c.status='approved' and l.status='active' and auth.uid() in(c.member_id,c.trainer_id));
$$;
revoke all on function public.ot_connection_request(uuid,uuid),public.ot_connection_respond(uuid,integer,text),public.ot_connection_list(),public.ot_connection_detail(uuid) from public,anon;
grant execute on function public.ot_connection_request(uuid,uuid),public.ot_connection_respond(uuid,integer,text),public.ot_connection_list(),public.ot_connection_detail(uuid) to authenticated;