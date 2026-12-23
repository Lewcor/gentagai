-- Free AI visibility scan: one row per scan, plus caps enforced in the database
-- so parallel requests can't slip past them. Safe to run more than once.
create table if not exists public.visibility_scans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  month text not null,
  site text not null,
  business text not null,
  town text not null,
  questions jsonb not null,
  results jsonb not null default '{}'::jsonb,
  asks_used int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists visibility_scans_user_month on public.visibility_scans (user_id, month);
create index if not exists visibility_scans_month on public.visibility_scans (month);
-- No policies on purpose: only the server (service role) reads or writes.
alter table public.visibility_scans enable row level security;

create or replace function public.start_visibility_scan(
  p_user uuid, p_month text, p_site text, p_business text, p_town text, p_questions jsonb, p_user_cap int
) returns uuid language plpgsql security definer set search_path = public as $$
declare new_id uuid;
begin
  perform pg_advisory_xact_lock(hashtext('visibility'));
  if (select count(*) from visibility_scans where user_id = p_user and month = p_month) >= p_user_cap then
    return null;
  end if;
  insert into visibility_scans (user_id, month, site, business, town, questions)
  values (p_user, p_month, p_site, p_business, p_town, p_questions) returning id into new_id;
  return new_id;
end $$;

-- Claims one paid search. Returns 'ok', 'scan_limit', 'global_limit' or 'missing'.
-- A scan gets 8 tries for its 5 questions, so a failed one can be retried.
create or replace function public.claim_visibility_ask(
  p_scan uuid, p_user uuid, p_global_cap int
) returns text language plpgsql security definer set search_path = public as $$
declare used int;
begin
  perform pg_advisory_xact_lock(hashtext('visibility'));
  select asks_used into used from visibility_scans where id = p_scan and user_id = p_user;
  if not found then return 'missing'; end if;
  if used >= 8 then return 'scan_limit'; end if;
  if (select coalesce(sum(asks_used), 0) from visibility_scans where created_at >= date_trunc('month', now())) >= p_global_cap then
    return 'global_limit';
  end if;
  update visibility_scans set asks_used = asks_used + 1 where id = p_scan;
  return 'ok';
end $$;

-- Saves one answer without overwriting the others.
create or replace function public.save_visibility_result(p_scan uuid, p_index int, p_result jsonb)
returns void language sql security definer set search_path = public as $$
  update visibility_scans set results = jsonb_set(results, array[p_index::text], p_result) where id = p_scan;
$$;

revoke all on function public.start_visibility_scan(uuid,text,text,text,text,jsonb,int) from public, anon, authenticated;
revoke all on function public.claim_visibility_ask(uuid,uuid,int) from public, anon, authenticated;
revoke all on function public.save_visibility_result(uuid,int,jsonb) from public, anon, authenticated;
grant execute on function public.start_visibility_scan(uuid,text,text,text,text,jsonb,int) to service_role;
grant execute on function public.claim_visibility_ask(uuid,uuid,int) to service_role;
grant execute on function public.save_visibility_result(uuid,int,jsonb) to service_role;
