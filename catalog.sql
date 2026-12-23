-- Public content only. Existing day100_progress and Auth records are not modified.
create schema day100_private;
revoke all on schema day100_private from public,anon,authenticated;
grant usage on schema day100_private to authenticated;
create table day100_private.admin_roles(email text primary key check(email=lower(email)));
alter table day100_private.admin_roles enable row level security;
create policy no_client_access on day100_private.admin_roles for all to anon,authenticated using (false) with check (false);
revoke all on day100_private.admin_roles from public,anon,authenticated;
create function day100_private.is_admin() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select from auth.users u join day100_private.admin_roles a on lower(u.email)=a.email
 where u.id=(select auth.uid()) and u.email_confirmed_at is not null and u.deleted_at is null
 and u.confirmation_sent_at is not null and u.email_confirmed_at>=u.confirmation_sent_at
 and not u.is_anonymous and (u.banned_until is null or u.banned_until<now()))
$$;
create table day100_private.version(id int primary key check(id=1),rev int not null);
insert into day100_private.version values(1,0);
create table day100_private.subjects(id int primary key check(id between 0 and 6),name text unique not null);
create table day100_private.chapters(id int primary key,subject int not null references day100_private.subjects,title text not null check(trim(title)<>''), unique(subject,title));
create table day100_private.points(id int primary key check(id between 0 and 1000000),chapter int not null references day100_private.chapters,position int not null,name text unique not null check(trim(name)<>''),note text not null check(trim(note)<>''),unique(chapter,position));
create table day100_private.lessons(id int primary key references day100_private.points,body jsonb not null check(body ?& array['title','text','rule','code','trap','example','frames'] and jsonb_array_length(body->'frames')>0));
create table day100_private.questions(
 id int primary key,point int references day100_private.points,slot int not null check(slot>=0),subject text not null,
 prompt text not null check(trim(prompt)<>''),choices text[] not null,answer int not null,reason text not null check(trim(reason)<>''),
 level text not null,year int check(year between 1900 and 2100),
 check(cardinality(choices) between 3 and 4 and answer>=0 and answer<cardinality(choices)),
 check(point is not null or cardinality(choices)=4),
 unique nulls not distinct(point,slot)
);
create unique index day100_unique_prompt on day100_private.questions(lower(btrim(prompt)));
create table day100_private.words(id int primary key,word text unique not null,meaning text not null,example text not null);
revoke all on all tables in schema day100_private from public,anon,authenticated;
grant usage on schema day100_private to anon;
do $$
declare t text;
begin
 foreach t in array array['version','subjects','chapters','points','lessons','questions','words'] loop
  execute format('alter table day100_private.%I enable row level security',t);
  execute format('create policy published on day100_private.%I for select to anon,authenticated using (true)',t);
  execute format('grant select on day100_private.%I to anon,authenticated',t);
 end loop;
end $$;

create function public.day100_catalog(known int default -1) returns jsonb
language sql stable security invoker set search_path='' as $$
 select case when rev=known or rev=0 then jsonb_build_object('rev',rev) else jsonb_build_object(
 'rev',rev,
 'subjects',(select jsonb_agg(r order by id) from day100_private.subjects r),
 'chapters',(select jsonb_agg(r order by id) from day100_private.chapters r),
 'points',(select jsonb_agg(r order by id) from day100_private.points r),
 'lessons',(select jsonb_agg(r order by id) from day100_private.lessons r),
 'questions',(select jsonb_agg(r order by id) from day100_private.questions r),
 'words',(select jsonb_agg(r order by id) from day100_private.words r)
 ) end from day100_private.version where id=1
$$;
revoke all on function public.day100_catalog(int) from public;
grant execute on function public.day100_catalog(int) to anon,authenticated;

-- The only writers are the database owner and this checked transaction.
create function day100_private.publish(expected int,patch jsonb) returns int
language plpgsql security definer set search_path='' as $$
declare result int;
begin
 if not day100_private.is_admin() then raise insufficient_privilege; end if;
 update day100_private.version set rev=rev+1 where id=1 and rev=expected returning rev into result;
 if not found then raise exception 'STALE_REVISION'; end if;
 insert into day100_private.subjects select * from jsonb_populate_recordset(null::day100_private.subjects,patch->'subjects')
 on conflict(id) do update set name=excluded.name;
 insert into day100_private.chapters select * from jsonb_populate_recordset(null::day100_private.chapters,patch->'chapters')
 on conflict(id) do update set title=excluded.title;
 insert into day100_private.points select * from jsonb_populate_recordset(null::day100_private.points,patch->'points')
 on conflict(id) do update set name=excluded.name,note=excluded.note;
 insert into day100_private.lessons select * from jsonb_populate_recordset(null::day100_private.lessons,patch->'lessons')
 on conflict(id) do update set body=excluded.body;
 if exists(select from jsonb_populate_recordset(null::day100_private.questions,patch->'questions') q
 join day100_private.questions o using(id) where q.point is distinct from o.point or q.slot<>o.slot) then
  raise exception 'IMMUTABLE_QUESTION_ID';
 end if;
 insert into day100_private.questions select * from jsonb_populate_recordset(null::day100_private.questions,patch->'questions')
 on conflict(id) do update set subject=excluded.subject,prompt=excluded.prompt,choices=excluded.choices,answer=excluded.answer,
 reason=excluded.reason,level=excluded.level,year=excluded.year;
 insert into day100_private.words select * from jsonb_populate_recordset(null::day100_private.words,patch->'words')
 on conflict(id) do update set meaning=excluded.meaning,example=excluded.example;
 if exists(select from day100_private.points p where not exists(select from day100_private.questions q where q.point=p.id and q.slot=0))
 or exists(select from day100_private.questions group by point having max(slot)+1<>count(*)) then
  raise exception 'INCOMPLETE_QUESTIONS';
 end if;
 return result;
end $$;
create function day100_private.overview() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not day100_private.is_admin() then raise insufficient_privilege; end if;
 return jsonb_build_object('total',(select count(*) from auth.users where deleted_at is null),
 'active',(select count(*) from public.day100_progress where updated_at>now()-interval '24 hours'),
 'accounts',(select coalesce(jsonb_agg(u),'[]') from (select email,created_at,email_confirmed_at is not null as verified,last_sign_in_at
 from auth.users where deleted_at is null order by created_at desc limit 100) u));
end $$;
revoke all on all functions in schema day100_private from public,anon,authenticated;
grant execute on all functions in schema day100_private to authenticated;
create function public.day100_publish(expected int,patch jsonb) returns int language sql security invoker set search_path='' as $$
 select day100_private.publish(expected,patch)
$$;
create function public.day100_overview() returns jsonb language sql stable security invoker set search_path='' as $$
 select day100_private.overview()
$$;
revoke all on function public.day100_publish(int,jsonb),public.day100_overview() from public,anon;
grant execute on function public.day100_publish(int,jsonb),public.day100_overview() to authenticated;
