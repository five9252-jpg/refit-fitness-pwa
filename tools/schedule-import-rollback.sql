begin;
create temp table import_test_ids as select gen_random_uuid() trainer,gen_random_uuid() member,gen_random_uuid() stranger,gen_random_uuid() client,gen_random_uuid() direct_session,gen_random_uuid() linked_session;
grant select on import_test_ids to authenticated;
insert into auth.users(id) select trainer from import_test_ids union all select member from import_test_ids union all select stranger from import_test_ids;
insert into public.trainer_profiles(user_id,display_name) select trainer,'SYNTHETIC IMPORT TEST' from import_test_ids;
insert into public.trainer_clients(id,trainer_id,name,kind,recording_acknowledged) select client,trainer,'SYNTHETIC IMPORT TEST','OT',true from import_test_ids;
insert into public.trainer_member_links(trainer_id,member_id,status) select trainer,member,'active' from import_test_ids;
insert into public.consent_events(user_id,notice_version,basic_data_accepted,exercise_data_accepted,operator_name,contact_email,retention_text) select member,'SYNTHETIC',true,true,'SYNTHETIC','test@example.invalid','ROLLBACK TEST' from import_test_ids;
select set_config('request.jwt.claims',json_build_object('sub',trainer,'role','authenticated')::text,true) from import_test_ids;
set local role authenticated;
do $$ declare t record; p jsonb; r jsonb; n int; bad boolean; begin
select * into t from import_test_ids;
p:=jsonb_build_array(jsonb_build_object('id',t.direct_session,'member_id',t.client,'member_kind','direct','date','2030-01-01','time','10:00','duration',50,'type','OT','title','SYNTHETIC'),jsonb_build_object('id',t.linked_session,'member_id',t.member,'member_kind','linked','date','2030-01-01','time','11:00','duration',50,'type','PT','title','SYNTHETIC'));
r:=public.import_trainer_schedules(t.trainer,p);assert jsonb_array_length(r)=2 and r->0->>'status'='created' and r->1->>'status'='created','mixed insert';
r:=public.import_trainer_schedules(t.trainer,p);assert r->0->>'status'='already' and r->1->>'status'='already','replay';
r:=public.import_trainer_schedules(t.trainer,jsonb_build_array((p->0)||jsonb_build_object('id',gen_random_uuid())));assert r->0->>'status'='already','natural duplicate';
assert (select journal_saved_at is null and workout_items='[]'::jsonb and schedule_status='scheduled' from public.trainer_client_lessons where id=t.direct_session),'not journal';
bad:=false;begin perform public.import_trainer_schedules(t.stranger,p);exception when insufficient_privilege then bad:=true;end;assert bad,'owner mismatch';
bad:=false;begin perform public.import_trainer_schedules(t.trainer,jsonb_build_array((p->0)||jsonb_build_object('title','changed')));exception when raise_exception then bad:=true;end;assert bad,'id mismatch';
bad:=false;begin perform public.import_trainer_schedules(t.trainer,jsonb_build_array((p->0)||jsonb_build_object('id',gen_random_uuid(),'time','12:00'),(p->1)||jsonb_build_object('id',gen_random_uuid(),'time','10:10')));exception when raise_exception then bad:=true;end;assert bad,'overlap rejected';
assert (select count(*)=1 from public.trainer_client_lessons where trainer_id=t.trainer),'batch rolled back direct';assert (select count(*)=1 from public.trainer_class_sessions where trainer_id=t.trainer),'batch rolled back linked';
bad:=false;begin perform public.import_trainer_schedules(t.trainer,jsonb_build_array((p->0)||jsonb_build_object('id',gen_random_uuid(),'member_id',t.stranger,'time','12:00')));exception when insufficient_privilege then bad:=true;end;assert bad,'other client denied';
update public.trainer_class_sessions set title='SYNTHETIC UPDATED' where id=t.linked_session;assert found,'existing update trigger';
perform set_config('request.jwt.claims',json_build_object('sub',t.stranger,'role','authenticated')::text,true);assert (select count(*)=0 from public.trainer_client_lessons where id=t.direct_session),'other owner hidden';
end $$;
reset role;
select not has_function_privilege('anon','public.import_trainer_schedules(uuid,jsonb)','execute') as anon_denied,not p.prosecdef as invoker,p.proconfig as config,'12 synthetic assertions passed; transaction rolled back' as result from pg_proc p where p.oid='public.import_trainer_schedules(uuid,jsonb)'::regprocedure;
rollback;

