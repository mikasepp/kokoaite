-- Kokoaite 0.9.9.2. Run the entire script in Supabase SQL Editor.
begin;
create schema if not exists ko11_private;
revoke all on schema ko11_private from public,anon,authenticated;
create table if not exists ko11_private.member(
 account uuid primary key references auth.users(id) on delete cascade,
 alias uuid unique not null default gen_random_uuid(),
 joined date not null default current_date, last_seen date not null default current_date
);
alter table ko11_private.member add column if not exists opted date;
create table if not exists ko11_private.daily(
 person uuid references ko11_private.member(alias) on delete cascade,
 day date, ver text, feature text, outcome text, n int, ms bigint,
 primary key(day,ver,feature,outcome,person)
);
create table if not exists ko11_private.costs(
 month date, category text, estimate boolean, amount numeric(12,2),
 primary key(month,category,estimate)
);
alter table ko11_private.member enable row level security;
alter table ko11_private.daily enable row level security;
alter table ko11_private.costs enable row level security;
revoke all on all tables in schema ko11_private from public,anon,authenticated;
create or replace function ko11_private.cleanup() returns void language sql set search_path='' as $clean$
 delete from ko11_private.daily where day<=current_date-90;
 delete from ko11_private.member where last_seen<=current_date-90;
$clean$;
revoke all on function ko11_private.cleanup() from public,anon,authenticated;
create or replace function public.ko11(op text, payload jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path='' as $report$
declare
 who uuid:=auth.uid(); pid uuid; item jsonb; f text; o text; v text; span int; ending date; result jsonb;
begin
 if who is null then raise exception 'Login required';end if;
 if op='erase' then delete from ko11_private.member where account=who; return 'true';end if;
 if op='track' then
  if payload->>'consent' is distinct from 'small-v1' or coalesce(payload->>'version','') !~ '^[0-9]{1,4}([.][0-9]{1,4}){2,3}$' or payload->>'version'='0.9.8.11' or jsonb_array_length(payload->'data')>50 or octet_length(payload::text)>10000 then raise exception 'Invalid batch';end if;
  insert into ko11_private.member as m(account,opted) values(who,current_date) on conflict(account) do update set last_seen=current_date,opted=coalesce(m.opted,current_date) returning alias into pid;
  for item in select value from jsonb_array_elements(payload->'data') loop
   f:=item->>0;o:=item->>1;
   if f is null or o is null or f!~'^(apple|print|borrowed|fiction|visit|add|edit|journal|inventory|cvBatch|cvSingle|grImport|stats|spines|covers|rooms|help98|feedback|series|scan|fill97|prices|ocr|spine|cover|finna|google|openlibrary|gutendex|publisher|community|lookup|error|device|browser|os|language|unit|currency|books|shelves|read|audio|ebook|owned|decor|lean|pages|rating|storage|run|first|session|photo|isbn|dimensions|imported|saved|price|load|feedbackType|bookLanguage|genre|format|coverFi|coverOther)$'
   or o!~'^(request|ok|error|empty|started|accepted|adjusted|whole|auto|edited|small|medium|large|mobile|tablet|desktop|chrome|safari|samsung|firefox|edge|other|android|ios|windows|mac|fi|en|metric|imperial|EUR|GBP|USD|SEK|NOK|DKK|CAD|AUD|NZD|CHF|JPY|PLN|count|bug|idea|print|audio|ebook|fantasy|fiction|crime|romance|nonfiction|manga|missing|slow|cancel|cover|spine)$' then continue;end if;
   insert into ko11_private.daily values(pid,current_date,payload->>'version',f,o,least(10000000,greatest(0,coalesce((item->>2)::int,1))),least(600000,greatest(0,(item->>3)::int)))
   on conflict(day,ver,feature,outcome,person) do update set
    n=case when excluded.outcome='count' then excluded.n else least(100000000,ko11_private.daily.n+excluded.n) end,
    ms=ko11_private.daily.ms+excluded.ms;
  end loop;
  return 'true';
 end if;
 if public.ko_pilot('role','','other')::text is distinct from 'true' then raise exception 'Admin required';end if;
 if op='cost' then
  if payload->>'category' not in ('db','storage','api','ai','mail','other') or (payload->>'amount')::numeric not between 0 and 99999999 then raise exception 'Invalid cost';end if;
  insert into ko11_private.costs values(((payload->>'month')||'-01')::date,payload->>'category',(payload->>'estimate')::boolean,(payload->>'amount')::numeric)
  on conflict(month,category,estimate) do update set amount=excluded.amount;
  return 'true';
 end if;
 if op is distinct from 'report' then raise exception 'Unknown operation';end if;
 span:=least(90,greatest(1,(payload->>'days')::int));ending:=current_date-case when payload->>'previous'='yes' then span else 0 end;
 v:=nullif(payload->>'version','');
 with base as (
 select d.* from ko11_private.daily d where ver<>'0.9.8.11' and day between ending-span+1 and ending and day>current_date-90 and (v is null or ver=v)
 ), snapshots as (
 select distinct on(person,feature) * from base where outcome='count' order by person,feature,day desc
 ), totals as (
 select feature,outcome,count(distinct person) users,sum(n) uses,round(sum(ms)/nullif(sum(n),0)) latency
 from (select * from base where outcome<>'count' union all select * from snapshots) z
 group by feature,outcome
 ), active as (
 select k,count(distinct person) users from base cross join (values(1),(7),(30),(90)) a(k) where feature='visit' and day>ending-k and k<=span group by k
 ), retention as (
 select k,count(*) cohort,count(d.person) retained from ko11_private.member m cross join(values(1),(7),(30)) a(k)
 left join (select distinct day,person from base where feature='visit') d on d.person=m.alias and d.day=m.opted+k
 where m.opted between ending-span+1 and ending-k group by k
 ), trend as (select day,count(distinct person) users from base where feature='visit' group by day)
 select jsonb_build_object('end',ending,'complete',ending-span+1>current_date-90,
 'versions',(select jsonb_agg(distinct ver) from ko11_private.daily where ver<>'0.9.8.11' and day>current_date-90),
 'accounts',(select count(opted) from ko11_private.member),
 'new',(select count(*) from ko11_private.member where opted between ending-span+1 and ending),
 'rows',(select jsonb_agg(t order by feature,outcome) from totals t),'active',(select jsonb_agg(t order by k) from active t),
 'retention',(select jsonb_agg(t order by k) from retention t),'trend',(select jsonb_agg(t order by day) from trend t),
 'costs',(select jsonb_agg(t order by month desc) from ko11_private.costs t where month=date_trunc('month',ending)::date)) into result;
 return result;
end;
$report$;
revoke all on function public.ko11(text,jsonb) from public,anon,authenticated;
grant execute on function public.ko11(text,jsonb) to authenticated;
create extension if not exists pg_cron;
select cron.schedule('kokoaite-cleanup11','12 0 * * *','select ko11_private.cleanup()');
commit;

-- Read-only verification after commit.
select '0.9.9.2' as versio,
  to_regprocedure('public.ko11(text,jsonb)') is not null
  and to_regclass('ko11_private.daily') is not null
  and to_regclass('ko11_private.member') is not null
  and to_regclass('ko11_private.costs') is not null as analytiikka,
  exists(select 1 from cron.job where jobname='kokoaite-cleanup11' and active) as siivous;
