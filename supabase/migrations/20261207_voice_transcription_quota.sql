create table if not exists public.voice_transcription_usage (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create index if not exists voice_transcription_usage_user_time_idx
  on public.voice_transcription_usage (user_id, created_at desc);

alter table public.voice_transcription_usage enable row level security;
revoke all on public.voice_transcription_usage from anon, authenticated;
revoke all on sequence public.voice_transcription_usage_id_seq from anon, authenticated;

create or replace function public.consume_voice_transcription_quota(p_user_id uuid)
returns boolean
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  last_hour integer;
  last_day integer;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 0));
  select count(*) filter (where created_at > now() - interval '1 hour'), count(*)
    into last_hour, last_day
    from public.voice_transcription_usage
    where user_id = p_user_id and created_at > now() - interval '24 hours';
  if last_hour >= 5 or last_day >= 20 then return false; end if;
  insert into public.voice_transcription_usage (user_id) values (p_user_id);
  return true;
end;
$$;

revoke all on function public.consume_voice_transcription_quota(uuid) from public, anon, authenticated;
grant execute on function public.consume_voice_transcription_quota(uuid) to service_role;
