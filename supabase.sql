create table if not exists public.day100_progress (
  owner uuid primary key references auth.users(id) on delete cascade,
  revision bigint not null default 0,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.day100_progress enable row level security;
revoke all on public.day100_progress from public, anon, authenticated;
create or replace function public.day100_sync(expected bigint default null, snapshot jsonb default null)
returns jsonb language plpgsql security invoker set search_path = '' as $func$
declare uid uuid := auth.uid(); result jsonb;
begin
 if uid is null then raise exception 'Login required'; end if;
 insert into public.day100_progress(owner) values(uid) on conflict do nothing;
 if snapshot is not null then
   if jsonb_typeof(snapshot) <> 'object' or octet_length(snapshot::text)>5000000 then
     raise exception 'Invalid snapshot';
   end if;
   update public.day100_progress set revision=revision+1,payload=snapshot,updated_at=now()
    where owner=uid and revision=expected;
   if not found then return '{"conflict":true}'::jsonb; end if;
 end if;
 select jsonb_build_object('revision',revision,'payload',payload) into result
 from public.day100_progress where owner=uid;
 return result;
end; $func$;
revoke execute on function public.day100_sync(bigint,jsonb) from public,anon;
grant execute on function public.day100_sync(bigint,jsonb) to authenticated;
grant select, insert, update on public.day100_progress to authenticated;
drop policy if exists day100_own_progress on public.day100_progress;
create policy day100_own_progress on public.day100_progress for all to authenticated
 using (owner=(select auth.uid())) with check (owner=(select auth.uid()));
alter function public.day100_sync(bigint,jsonb) security invoker;

