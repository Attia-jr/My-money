-- My money: run this once in Supabase > SQL Editor > New query > Run
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade default auth.uid(),
  data jsonb not null default '{}'::jsonb,
  sms_token text not null unique default encode(gen_random_bytes(18), 'hex'),
  updated_at timestamptz not null default now()
);
create table if not exists public.tx (
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  id text not null,
  data jsonb not null,
  primary key (user_id, id)
);
create table if not exists public.inbox (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.tx enable row level security;
alter table public.inbox enable row level security;

drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "own tx" on public.tx;
create policy "own tx" on public.tx for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "own inbox" on public.inbox;
create policy "own inbox" on public.inbox for select to authenticated using (user_id = auth.uid());
drop policy if exists "own inbox delete" on public.inbox;
create policy "own inbox delete" on public.inbox for delete to authenticated using (user_id = auth.uid());

-- the iPhone automation calls this with the personal token; it can only add a message
create or replace function public.add_sms(token text, body text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare uid uuid;
begin
  select user_id into uid from profiles where sms_token = regexp_replace(lower(coalesce(token, '')), '[^0-9a-f]', '', 'g');
  if uid is null then return 'unknown token'; end if;
  if body is null or length(body) < 5 then return 'empty'; end if;
  insert into inbox(user_id, body) values (uid, left(body, 2000));
  return 'saved';
end $$;
revoke all on function public.add_sms(text, text) from public;
grant execute on function public.add_sms(text, text) to anon, authenticated;

create or replace function public.new_sms_token()
returns text language plpgsql security definer set search_path = public, extensions as $$
declare t text := encode(gen_random_bytes(18), 'hex');
begin
  update profiles set sms_token = t where user_id = auth.uid();
  return t;
end $$;
revoke all on function public.new_sms_token() from public, anon;
grant execute on function public.new_sms_token() to authenticated;

-- newer Supabase projects do not open new tables to the app automatically
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.profiles, public.tx to authenticated;
grant select, delete on public.inbox to authenticated;
grant usage, select on sequence public.inbox_id_seq to authenticated;

-- Dashboard (dash.html): company summary pushed daily from the laptop, readable only by its owner
create table if not exists public.company_summary (
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  company text not null,
  data jsonb not null default '{}'::jsonb,
  push_token text not null unique default encode(gen_random_bytes(18), 'hex'),
  updated_at timestamptz not null default now(),
  primary key (user_id, company)
);
alter table public.company_summary enable row level security;
drop policy if exists "own company summary" on public.company_summary;
create policy "own company summary" on public.company_summary for select to authenticated using (user_id = auth.uid());
revoke all on public.company_summary from anon, authenticated;
grant select (user_id, company, data, updated_at) on public.company_summary to authenticated;

-- the laptop's daily job calls this with the push token; it can only replace that one summary
create or replace function public.put_company_summary(token text, payload jsonb)
returns text language plpgsql security definer set search_path = public, extensions as $$
begin
  if payload is null or jsonb_typeof(payload) <> 'object' or length(payload::text) > 500000 then return 'bad payload'; end if;
  update company_summary set data = payload, updated_at = now()
   where push_token = regexp_replace(lower(coalesce(token, '')), '[^0-9a-f]', '', 'g');
  if not found then return 'unknown token'; end if;
  return 'saved';
end $$;
revoke all on function public.put_company_summary(text, jsonb) from public;
grant execute on function public.put_company_summary(text, jsonb) to anon, authenticated;

-- Agents tab (dash.html + api/agent.js): each agent's instructions, readable only by its owner
create table if not exists public.agents (
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  slug text not null,
  name text not null,
  role text not null default '',
  system_prompt text not null,
  sort int not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, slug)
);
alter table public.agents enable row level security;
drop policy if exists "own agents" on public.agents;
create policy "own agents" on public.agents for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
revoke all on public.agents from anon;
grant select, insert, update, delete on public.agents to authenticated;

-- Refresh button (dash.html): the owner requests a pull; the laptop watcher takes the request with its push token
alter table public.company_summary add column if not exists refresh_requested_at timestamptz;
grant select (refresh_requested_at) on public.company_summary to authenticated;
create or replace function public.request_company_refresh()
returns timestamptz language plpgsql security definer set search_path = public as $$
declare t timestamptz := now();
begin
  update company_summary set refresh_requested_at = t where user_id = auth.uid();
  if not found then return null; end if;
  return t;
end $$;
revoke all on function public.request_company_refresh() from public, anon;
grant execute on function public.request_company_refresh() to authenticated;
create or replace function public.take_company_refresh(token text)
returns boolean language plpgsql security definer set search_path = public as $$
declare hit boolean;
begin
  update company_summary set refresh_requested_at = null
   where push_token = regexp_replace(lower(coalesce(token, '')), '[^0-9a-f]', '', 'g') and refresh_requested_at is not null
   returning true into hit;
  return coalesce(hit, false);
end $$;
revoke all on function public.take_company_refresh(text) from public;
grant execute on function public.take_company_refresh(text) to anon, authenticated;
