begin;
create schema if not exists ko0986;
revoke all on schema ko0986 from public,anon,authenticated;
create table if not exists ko0986.votes(
 isbn text not null check(isbn ~ '^97[89][0-9]{10}$'),
 voter uuid not null references auth.users(id) on delete cascade,
 quarters smallint not null check(quarters between 1 and 20),
 primary key(isbn,voter)
);
alter table ko0986.votes enable row level security;
revoke all on ko0986.votes from public,anon,authenticated;
create or replace function public.ko_rating(p_isbn text,p_quarters integer default null)
returns jsonb language plpgsql security definer set search_path='' as $fn$
declare who uuid := auth.uid();
begin
 if who is null or not exists(select 1 from auth.users where id=who and email is not null) then
  raise exception 'Login required';
 end if;
 if p_isbn is null or p_isbn !~ '^97[89][0-9]{10}$' then raise exception 'Invalid ISBN'; end if;
 if (select sum(substr(p_isbn,i,1)::int * case when i%2=0 then 3 else 1 end) from generate_series(1,13) i)%10<>0 then raise exception 'Invalid checksum'; end if;
 if p_quarters=0 then
  delete from ko0986.votes where voter=who and isbn=p_isbn;
 elsif p_quarters between 1 and 20 then
  insert into ko0986.votes(isbn,voter,quarters) values(p_isbn,who,p_quarters)
  on conflict(isbn,voter) do update set quarters=excluded.quarters;
 elsif p_quarters is not null then raise exception 'Invalid rating';
 end if;
 return (select jsonb_build_object('average',round(avg(quarters)/4,2),'count',count(*),'mine',max(quarters) filter(where voter=who)) from ko0986.votes where isbn=p_isbn);
end;
$fn$;
revoke all on function public.ko_rating(text,integer) from public,anon,authenticated;
grant execute on function public.ko_rating(text,integer) to authenticated;
commit;
