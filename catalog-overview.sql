-- Only aggregate first attempts on public questions. User-imported items and unparseable history are excluded.
create function day100_private.as_object(s text) returns jsonb language plpgsql immutable security invoker set search_path='' as $$
declare v jsonb;
begin
 v:=s::jsonb;
 if jsonb_typeof(v)='object' then return v; end if;
 return '{}'::jsonb;
exception when data_exception then return '{}'::jsonb;
end $$;
revoke all on function day100_private.as_object(text) from public,anon,authenticated;
create function day100_private.accuracy() returns jsonb language sql stable security invoker set search_path='' as $$
 with source as materialized (
  select day100_private.as_object(payload->>'dayStars1') as stars,day100_private.as_object(payload->>'dayQuiz')->'days' as days
  from public.day100_progress
 ), attempts as (
  select s.name as subject,coalesce(x.r#>>'{first,ok}',case when x.r->>'tries'='1' then x.r->>'ok' end) as ok
  from source, lateral jsonb_each(stars) a
  join day100_private.points p on p.id::text=a.key
  join day100_private.chapters c on c.id=p.chapter
  join day100_private.subjects s on s.id=c.subject
  cross join lateral jsonb_each(case when jsonb_typeof(a.value->'parts')='object' then a.value->'parts' else jsonb_build_object('0',a.value) end) x(k,r)
  join day100_private.questions q on q.point=p.id and q.slot::text=x.k
  union all
  select case q.subject when '数学' then '数学二' when '英语' then '英语二' else q.subject end,
   ((r->>'a')=coalesce(r->>'solution',q.answer::text))::text
  from source, lateral jsonb_each(case when jsonb_typeof(days)='object' then days else '{}'::jsonb end) d
  cross join lateral jsonb_array_elements(case when jsonb_typeof(d.value)='array' then d.value else '[]'::jsonb end) arr(r)
  join day100_private.questions q on q.point is null and (case when q.slot<30 then q.slot else -q.id end)::text=r->>'id'
  where r->>'a' in ('0','1','2','3')
 )
 select coalesce(jsonb_agg(t),'[]'::jsonb) from (
  select subject,count(*) as total,count(*) filter(where ok='true') as correct from attempts
  where ok in ('true','false') group by subject order by subject
 ) t
$$;
revoke all on function day100_private.accuracy() from public,anon,authenticated;
create or replace function day100_private.overview() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not day100_private.is_admin() then raise insufficient_privilege; end if;
 return jsonb_build_object('performance',day100_private.accuracy(),'total',(select count(*) from auth.users where deleted_at is null),
 'active',(select count(*) from public.day100_progress where updated_at>now()-interval '24 hours'),
 'accounts',(select coalesce(jsonb_agg(u),'[]') from (select email,created_at,email_confirmed_at is not null as verified,last_sign_in_at
 from auth.users where deleted_at is null order by created_at desc limit 100) u));
end $$;
