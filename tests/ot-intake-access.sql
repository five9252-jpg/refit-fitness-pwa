begin;
insert into auth.users(id) values('d2222222-2222-4222-8222-222222222221'),('d2222222-2222-4222-8222-222222222222');
insert into public.trainer_profiles(user_id,display_name) values('d2222222-2222-4222-8222-222222222221','샘플 OT 검증 A'),('d2222222-2222-4222-8222-222222222222','샘플 OT 검증 B');
insert into public.ot_intake_links(trainer_id,token) values('d2222222-2222-4222-8222-222222222221','d3333333-3333-4333-8333-333333333331');
set local role anon;
do $$ begin
 if public.ot_intake_context('d3333333-3333-4333-8333-333333333331')->>'trainer_name'<>'샘플 OT 검증 A' then raise exception 'context failed';end if;
 begin perform * from public.ot_intakes;raise exception 'anon unexpectedly read table';exception when insufficient_privilege then null;end;
 begin perform public.ot_intake_submit('d3333333-3333-4333-8333-333333333331',gen_random_uuid(),'{"basic_consent":false}');raise exception 'missing consent accepted';exception when raise_exception then if sqlerrm='missing consent accepted' then raise;end if;end;
 perform public.ot_intake_submit('d3333333-3333-4333-8333-333333333331','d4444444-4444-4444-8444-444444444441','{"basic_consent":true,"consent_version":"ot-20261216-v1","name":"샘플 OT 회원","phone":"01000000000","goal":"샘플 체력","experience":"처음","frequency":"주 2회"}');
 perform public.ot_intake_submit('d3333333-3333-4333-8333-333333333331','d4444444-4444-4444-8444-444444444441','{"basic_consent":true,"consent_version":"ot-20261216-v1"}');
 begin perform public.ot_intake_submit('d3333333-3333-4333-8333-333333333331',gen_random_uuid(),'{"basic_consent":true,"consent_version":"ot-20261216-v1","name":"샘플","phone":"01000000001","goal":"목표","experience":"처음","frequency":"주 2회","health_note":"샘플 건강","health_consent":false}');raise exception 'health without consent accepted';exception when raise_exception then if sqlerrm='health without consent accepted' then raise;end if;end;
 begin perform public.ot_intake_submit('d3333333-3333-4333-8333-333333333331',gen_random_uuid(),'{"basic_consent":true,"consent_version":"ot-20261216-v1","name":"샘플","phone":"01000000000","goal":"목표","experience":"처음","frequency":"주 2회"}');raise exception 'quota ignored';exception when raise_exception then if sqlerrm='quota ignored' then raise;end if;end;
end $$;
reset role;
do $$ begin if (select count(*) from public.ot_intakes where request_id='d4444444-4444-4444-8444-444444444441')<>1 then raise exception 'duplicate';end if;end $$;
select set_config('request.jwt.claim.sub','d2222222-2222-4222-8222-222222222222',true);
set local role authenticated;
do $$ begin
 if exists(select 1 from public.ot_intakes where trainer_id='d2222222-2222-4222-8222-222222222221') then raise exception 'other trainer saw intake';end if;
 update public.ot_intake_links set enabled=false where trainer_id='d2222222-2222-4222-8222-222222222221';
end $$;
reset role;
select set_config('request.jwt.claim.sub','d2222222-2222-4222-8222-222222222221',true);
set local role authenticated;
do $$ declare rid uuid;v integer; begin
 select id into rid from public.ot_intakes where request_id='d4444444-4444-4444-8444-444444444441';
 if rid is null then raise exception 'owner cannot read';end if;
 v:=public.ot_intake_update(rid,1,'done','샘플 상담','샘플 개인운동');
 if v<>2 then raise exception 'update failed';end if;
 begin perform public.ot_intake_update(rid,1,'pt','','');raise exception 'stale update accepted';exception when raise_exception then if sqlerrm='stale update accepted' then raise;end if;end;
 update public.ot_intake_links set enabled=false where trainer_id='d2222222-2222-4222-8222-222222222221';
end $$;
reset role;
set local role anon;
do $$ begin if public.ot_intake_context('d3333333-3333-4333-8333-333333333331') is not null then raise exception 'disabled context';end if;end $$;
reset role;
select 'OT access, consent, retry, owner isolation, version conflict, stop: PASS (rolled back)' as verification;
rollback;
